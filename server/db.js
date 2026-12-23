import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes, randomInt, scryptSync, timingSafeEqual } from 'node:crypto';

const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..');
export const BERKAS_DB = process.env.EMODUL_DB || join(AKAR, 'data', 'emodul.db');
export const DIR_UNGGAHAN = join(dirname(BERKAS_DB === ':memory:' ? join(AKAR, 'data', 'x') : BERKAS_DB), process.env.EMODUL_DEMO ? 'unggahan-demo' : 'unggahan');
mkdirSync(DIR_UNGGAHAN, { recursive: true });

export const db = new DatabaseSync(BERKAS_DB);
db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS pengguna (
  id INTEGER PRIMARY KEY, kode TEXT UNIQUE, kode_anon TEXT UNIQUE, nama TEXT NOT NULL, username TEXT UNIQUE NOT NULL COLLATE NOCASE,
  sandi TEXT NOT NULL, peran TEXT NOT NULL CHECK (peran IN ('murid','guru','peneliti')),
  kelas TEXT NOT NULL DEFAULT '', kelompok TEXT NOT NULL DEFAULT '',
  persetujuan TEXT NOT NULL DEFAULT 'belum' CHECK (persetujuan IN ('belum','setuju','tidak')), paham_privasi INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS login (token TEXT PRIMARY KEY, id_pengguna INTEGER NOT NULL REFERENCES pengguna(id) ON DELETE CASCADE, dibuat INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sesi (kelas TEXT, pertemuan TEXT, terbuka INTEGER NOT NULL DEFAULT 0, mulai INTEGER, selesai INTEGER, PRIMARY KEY (kelas, pertemuan));
CREATE TABLE IF NOT EXISTS kemajuan (id_murid INTEGER REFERENCES pengguna(id) ON DELETE CASCADE, pertemuan TEXT, layar INTEGER NOT NULL DEFAULT 0, tugas INTEGER NOT NULL DEFAULT 0, layar_maks INTEGER NOT NULL DEFAULT 0, mulai INTEGER, terakhir INTEGER, selesai INTEGER, PRIMARY KEY (id_murid, pertemuan));
CREATE TABLE IF NOT EXISTS jawaban (pemilik TEXT, pertemuan TEXT, kolom TEXT, nilai TEXT NOT NULL, waktu INTEGER NOT NULL, oleh INTEGER, PRIMARY KEY (pemilik, pertemuan, kolom));
CREATE TABLE IF NOT EXISTS checkpoint (id_murid INTEGER REFERENCES pengguna(id) ON DELETE CASCADE, pertemuan TEXT, layar INTEGER, jawaban_pertama TEXT, benar_pertama INTEGER, percobaan INTEGER, lulus INTEGER, PRIMARY KEY (id_murid, pertemuan, layar));
CREATE TABLE IF NOT EXISTS log (id INTEGER PRIMARY KEY, cid TEXT UNIQUE, id_murid INTEGER NOT NULL, kelas TEXT NOT NULL, kelompok TEXT NOT NULL, pertemuan TEXT NOT NULL, layar INTEGER NOT NULL, jenis_peristiwa TEXT NOT NULL, waktu_mulai INTEGER NOT NULL, durasi_detik REAL, keterangan TEXT);
CREATE INDEX IF NOT EXISTS log_murid ON log (id_murid, pertemuan, id);
CREATE TABLE IF NOT EXISTS komentar (id INTEGER PRIMARY KEY, pertemuan TEXT, kelas TEXT, dari TEXT, untuk TEXT, oleh INTEGER, teks TEXT, skor TEXT, waktu INTEGER);
CREATE TABLE IF NOT EXISTS nilai (pemilik TEXT, pertemuan TEXT, kriteria TEXT, skor INTEGER, oleh INTEGER, waktu INTEGER, PRIMARY KEY (pemilik, pertemuan, kriteria));
CREATE TABLE IF NOT EXISTS tes (id_murid INTEGER REFERENCES pengguna(id) ON DELETE CASCADE, jenis TEXT, bentuk TEXT, mulai INTEGER, selesai INTEGER, PRIMARY KEY (id_murid, jenis));
CREATE TABLE IF NOT EXISTS kelas (nama TEXT PRIMARY KEY, peran TEXT NOT NULL CHECK (peran IN ('eksperimen','pembanding','ujicoba')));
CREATE TABLE IF NOT EXISTS angket (id_murid INTEGER REFERENCES pengguna(id) ON DELETE CASCADE, jenis TEXT, mulai INTEGER, selesai INTEGER, PRIMARY KEY (id_murid, jenis));
CREATE TABLE IF NOT EXISTS skor (id_murid INTEGER REFERENCES pengguna(id) ON DELETE CASCADE, jenis TEXT, nomor INTEGER, penilai INTEGER, skor INTEGER CHECK (skor BETWEEN 0 AND 4), oleh INTEGER, waktu INTEGER, PRIMARY KEY (id_murid, jenis, nomor, penilai));
CREATE TABLE IF NOT EXISTS pengaturan (kunci TEXT PRIMARY KEY, nilai TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS naskah (dok TEXT PRIMARY KEY, isi TEXT, status TEXT NOT NULL DEFAULT 'draf');
CREATE TABLE IF NOT EXISTS berkas (id TEXT PRIMARY KEY, pemilik TEXT, kelas TEXT, pertemuan TEXT, kolom TEXT, nama TEXT, mime TEXT, waktu INTEGER);
`);
// Log mentah hanya bisa ditambah. Siapa pun, termasuk guru, tidak bisa mengubahnya.
const PENJAGA = `
CREATE TRIGGER IF NOT EXISTS log_tetap BEFORE UPDATE ON log BEGIN SELECT RAISE(ABORT, 'Log tidak boleh diubah'); END;
CREATE TRIGGER IF NOT EXISTS log_utuh BEFORE DELETE ON log BEGIN SELECT RAISE(ABORT, 'Log tidak boleh dihapus'); END;`;
db.exec(PENJAGA);

const siap = new Map();
const q = (sql) => { let s = siap.get(sql); if (!s) siap.set(sql, s = db.prepare(sql)); return s; };
export const satu = (sql, ...a) => q(sql).get(...a);
export const semua = (sql, ...a) => q(sql).all(...a);
export const jalan = (sql, ...a) => q(sql).run(...a);
export function transaksi(fn) {
  db.exec('BEGIN');
  try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
}

/* ---------- akun ---------- */
export function acakSandi(s) { const g = randomBytes(16); return g.toString('hex') + ':' + scryptSync(s, g, 32).toString('hex'); }
export function cocokSandi(s, simpan) {
  const [g, h] = simpan.split(':');
  return timingSafeEqual(scryptSync(s, Buffer.from(g, 'hex'), 32), Buffer.from(h, 'hex'));
}
export const pinBaru = () => String(randomInt(0, 1e6)).padStart(6, '0');
const HURUF = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const kodeAcak = () => { let k; do { k = 'R-' + Array.from({ length: 6 }, () => HURUF[randomInt(HURUF.length)]).join(''); } while (satu('SELECT 1 FROM pengguna WHERE kode_anon = ?', k)); return k; };

export function buatPengguna({ nama, username, sandi, peran, kelas = '', kelompok = '', persetujuan = 'belum' }) {
  const r = jalan('INSERT INTO pengguna (kode_anon, nama, username, sandi, peran, kelas, kelompok, persetujuan) VALUES (?,?,?,?,?,?,?,?)',
    kodeAcak(), nama, username, acakSandi(sandi), peran, kelas, kelompok, persetujuan);
  const id = Number(r.lastInsertRowid);
  jalan('UPDATE pengguna SET kode = ? WHERE id = ?', (peran === 'murid' ? 'M' : 'G') + String(id).padStart(3, '0'), id);
  return id;
}
export function usernameBebas(nama) {
  const dasar = (nama.normalize('NFD').replace(/[^a-zA-Z ]/g, '').trim().split(/\s+/)[0] || 'murid').toLowerCase().slice(0, 14);
  let u; do { u = dasar + randomInt(10, 1000); } while (satu('SELECT 1 FROM pengguna WHERE username = ?', u));
  return u;
}

/* ---------- pengaturan ---------- */
export const BAWAAN = {
  idle_detik: 120, idle_praktikum_detik: 180, jeda_maks_menit: 15, peringatan_menit: 2, simpan_detik: 30,
  layar_penuh: true, kunci_layar: true, cegah_inspect: true, jeda_presentasi: false, alokasi: {}, tes_menit: 80, bentuk_pre: 'A', bentuk_post: 'B', penilai_kedua: false,
  // Jeda terstruktur setelah Layar 3 dan 4. Pencatat fokus memakai Page Visibility API saja kecuali catat_blur dinyalakan.
  jeda_terstruktur_menit: 1, catat_blur: false,
  // 10 butir, dua per indikator Ennis, sesuai Tabel 3.14 proposal. Nomor menunjuk urutan butir di instrumen (15 butir).
  butir_tes: [1, 2, 4, 5, 7, 9, 10, 11, 14, 15]
};
export function pengaturan() {
  const p = { ...BAWAAN };
  for (const r of semua('SELECT kunci, nilai FROM pengaturan')) if (r.kunci in p) p[r.kunci] = JSON.parse(r.nilai);
  return p;
}
export const simpanPengaturan = (k, v) => jalan('INSERT INTO pengaturan VALUES (?,?) ON CONFLICT (kunci) DO UPDATE SET nilai = excluded.nilai', k, JSON.stringify(v));

/* ---------- versi e-modul ---------- */
export const peranKelas = (kelas) => satu('SELECT peran FROM kelas WHERE nama = ?', kelas)?.peran ?? null;
/** Kelas pembanding memakai e-modul yang sama tanpa pengingat, jeda, refleksi, dan ringkasan guru. Log tetap direkam. */
export const berfitur = (kelas) => peranKelas(kelas) !== 'pembanding';

/* ---------- pemilik jawaban ---------- */
export const pemilikKelompok = (u) => `k:${u.kelas}|${u.kelompok || 'mandiri-' + u.id}`;
export const pemilikAhli = (u) => `a:${u.kelas}`;
export const pemilikMurid = (u) => `m:${u.id}`;
export const pemilikDari = (u, milik) => milik === 'kelompok' ? pemilikKelompok(u) : milik === 'ahli' ? pemilikAhli(u) : pemilikMurid(u);

export function jawabanDari(pemilik, p, sejak = 0) {
  const o = {};
  for (const r of semua('SELECT kolom, nilai FROM jawaban WHERE pemilik = ? AND pertemuan = ? AND waktu > ?', pemilik, String(p), sejak)) o[r.kolom] = JSON.parse(r.nilai);
  return o;
}
export function tulisJawaban(pemilik, p, kolom, nilai, oleh, waktu = Date.now()) {
  // Nilai kosong disimpan sebagai null supaya penghapusan ikut tersinkron ke anggota kelompok lain.
  jalan('INSERT INTO jawaban VALUES (?,?,?,?,?,?) ON CONFLICT (pemilik, pertemuan, kolom) DO UPDATE SET nilai = excluded.nilai, waktu = excluded.waktu, oleh = excluded.oleh',
    pemilik, String(p), kolom, JSON.stringify(nilai ?? null), waktu, oleh);
}

/* ---------- log ---------- */
export const JENIS = ['masuk_layar', 'keluar_layar', 'keluar_halaman', 'kembali_halaman', 'keluar_berizin', 'idle_mulai', 'idle_selesai', 'jeda_praktikum', 'jeda_terstruktur', 'buka_kartu_info', 'tutup_kartu_info', 'checkpoint', 'simpan', 'keluar_layar_penuh', 'kembali_layar_penuh', 'alat_pengembang', 'pintasan_diblok'];
const PASANGAN = { keluar_layar: ['masuk_layar'], kembali_halaman: ['keluar_halaman', 'keluar_berizin'], idle_selesai: ['idle_mulai'], tutup_kartu_info: ['buka_kartu_info'], kembali_layar_penuh: ['keluar_layar_penuh'] };

/** Peristiwa pembuka terakhir yang belum ditutup, atau undefined. */
export function terbukaUntuk(idMurid, p, jenisTutup) {
  const buka = PASANGAN[jenisTutup];
  const r = satu(`SELECT * FROM log WHERE id_murid = ? AND pertemuan = ? AND jenis_peristiwa IN (${[...buka, jenisTutup].map(() => '?').join(',')}) ORDER BY id DESC LIMIT 1`, idMurid, String(p), ...buka, jenisTutup);
  return r && r.jenis_peristiwa !== jenisTutup ? r : undefined;
}
/** Menambah satu baris log. waktu adalah jam server. Durasi dihitung server dari pasangan peristiwanya. */
export function catat(u, p, layar, jenis, { waktu = Date.now(), ket = null, cid = null, durasi = null } = {}) {
  if (cid && satu('SELECT 1 FROM log WHERE cid = ?', cid)) return false;
  if (PASANGAN[jenis]) {
    const b = terbukaUntuk(u.id, p, jenis);
    if (!b) return false;
    durasi = Math.max(0, (waktu - b.waktu_mulai) / 1000);
    layar = b.layar;
    if (jenis === 'kembali_halaman') ket = (b.jenis_peristiwa === 'keluar_berizin' ? 'berizin' : 'biasa') + (ket ? ': ' + ket : '');
    if (jenis === 'tutup_kartu_info') ket = b.keterangan;
  }
  jalan('INSERT INTO log (cid, id_murid, kelas, kelompok, pertemuan, layar, jenis_peristiwa, waktu_mulai, durasi_detik, keterangan) VALUES (?,?,?,?,?,?,?,?,?,?)',
    cid, u.id, u.kelas, u.kelompok, String(p), layar, jenis, Math.round(waktu), durasi === null ? null : Math.round(durasi * 10) / 10, ket);
  return true;
}
/** Menutup semua peristiwa yang masih terbuka, misalnya saat sesi diakhiri atau tab pernah ditutup. */
export function tutupTerbuka(u, p, waktu, ket, jenis = ['kembali_halaman', 'idle_selesai', 'tutup_kartu_info', 'keluar_layar']) {
  for (const j of jenis) { const b = terbukaUntuk(u.id, p, j); if (b) catat(u, p, b.layar, j, { waktu: Math.max(waktu, b.waktu_mulai), ket }); }
}
/** Menghapus data penelitian setelah penelitian selesai. Akun dan naskah tetap ada. */
export function hapusDataPenelitian() {
  db.exec('DROP TRIGGER log_utuh');
  try { transaksi(() => { for (const t of ['log', 'jawaban', 'checkpoint', 'kemajuan', 'komentar', 'nilai', 'tes', 'angket', 'skor', 'berkas', 'sesi']) db.exec(`DELETE FROM ${t}`); }); } finally { db.exec(PENJAGA); }
}
