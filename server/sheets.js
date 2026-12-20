// Menyimpan data ke Google Sheets milik guru/peneliti lewat skrip kecil (google-sheets.gs) di spreadsheet itu.
// Laptop server tetap memegang salinan kerja, sehingga kelas jalan terus saat internet putus.
// Hanya baris yang berubah yang dikirim. Sandi, PIN, dan foto tidak pernah dikirim.
import { readFileSync } from 'node:fs';
import { createHash, randomBytes } from 'node:crypto';
import { db, satu, semua, jalan, transaksi, simpanPengaturan } from './db.js';
import { LAPORAN, susun, lembarMurid, lembarLog } from './laporan.js';

db.exec('CREATE TABLE IF NOT EXISTS sinkron (lembar TEXT, id TEXT, sidik TEXT NOT NULL, PRIMARY KEY (lembar, id))');
const ambil = (k) => { const r = satu('SELECT nilai FROM pengaturan WHERE kunci = ?', k); return r ? JSON.parse(r.nilai) : null; };
const kunci = () => { let k = ambil('sheets_kunci'); if (!k) simpanPengaturan('sheets_kunci', k = randomBytes(24).toString('hex')); return k; };
const NASKAH = readFileSync(new URL('./google-sheets.gs', import.meta.url), 'utf8');
export const skrip = () => NASKAH.replace('__KUNCI__', kunci());
const ALAMAT = /^https:\/\/script\.google\.com\/(a\/macros\/[\w.-]+|macros)\/s\/[\w-]+\/exec$/;
const sah = (u) => ALAMAT.test(u) || (process.env.EMODUL_UJI_SHEETS === '1' && /^http:\/\/127\.0\.0\.1:\d+\//.test(u));

const keadaan = { terakhir: null, galat: null, berjalan: false, gagal: 0 };
export const aktif = () => !!ambil('sheets_url');
export const status = () => ({ aktif: aktif(), url: ambil('sheets_url'), buku: ambil('sheets_buku'), terakhir: keadaan.terakhir, galat: keadaan.galat, berjalan: keadaan.berjalan, skrip: skrip() });

// Teks berawalan = + - @ diberi tanda petik supaya tidak dijalankan sebagai rumus.
const sel = (v) => typeof v === 'string' && /^[=+\-@']/.test(v) ? "'" + v : v ?? '';
async function kirim(url, lembar) {
  let t;
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ kunci: kunci(), lembar }), signal: AbortSignal.timeout(90000) });
    t = await r.text();
  } catch { throw new Error('Google Sheets tidak bisa dihubungi. Periksa koneksi internet laptop ini.'); }
  let d; try { d = JSON.parse(t); } catch { throw new Error('Google belum mengizinkan akses. Pastikan deployment memakai "Jalankan sebagai: Saya" dan "Yang memiliki akses: Siapa saja".'); }
  if (!d.ok) throw new Error(d.galat || 'Google Sheets menolak data.');
  return d;
}
/** Mengirim semua yang berubah. Aman dipanggil kapan saja; kiriman yang gagal diulang pada putaran berikutnya. */
export async function sinkronkan() {
  const url = ambil('sheets_url');
  if (!url || keadaan.berjalan) return;
  keadaan.berjalan = true;
  try {
    for (const l of [lembarMurid(), ...Object.keys(LAPORAN).map((j) => susun(j))]) {
      const lama = new Map(semua('SELECT id, sidik FROM sinkron WHERE lembar = ?', l.nama).map((x) => [x.id, x.sidik])), ada = new Set(), ubah = [];
      for (const b of l.baris) { const s = createHash('sha1').update(JSON.stringify([l.kolom.length, b.isi])).digest('base64'); ada.add(b.id); if (lama.get(b.id) !== s) ubah.push({ ...b, s }); }
      const hapus = [...lama.keys()].filter((i) => !ada.has(i));
      for (let i = 0; i < Math.max(ubah.length, hapus.length ? 1 : 0); i += 300) {
        const potong = ubah.slice(i, i + 300), buang = i ? [] : hapus;
        await kirim(url, [{ nama: l.nama, kolom: l.kolom, baris: potong.map((b) => [b.id, ...b.isi.map(sel)]), hapus: buang }]);
        transaksi(() => { for (const b of potong) jalan('INSERT INTO sinkron VALUES (?,?,?) ON CONFLICT (lembar, id) DO UPDATE SET sidik = excluded.sidik', l.nama, b.id, b.s); for (const x of buang) jalan('DELETE FROM sinkron WHERE lembar = ? AND id = ?', l.nama, x); });
      }
    }
    for (;;) {
      const l = lembarLog(Number(satu("SELECT sidik FROM sinkron WHERE lembar = '*log'")?.sidik || 0), 500);
      if (!l.baris.length) break;
      await kirim(url, [{ nama: l.nama, kolom: l.kolom, baris: l.baris.map((b) => [b.id, ...b.isi.map(sel)]), tambahSaja: true }]);
      jalan("INSERT INTO sinkron VALUES ('*log','akhir',?) ON CONFLICT (lembar, id) DO UPDATE SET sidik = excluded.sidik", String(l.akhir));
    }
    Object.assign(keadaan, { terakhir: Date.now(), galat: null, gagal: 0 });
  } catch (e) { keadaan.galat = e.message; keadaan.gagal++; } finally { keadaan.berjalan = false; }
}
/** Melupakan catatan kiriman tanpa menyentuh isi spreadsheet. */
export const lupakan = () => db.exec('DELETE FROM sinkron');
export async function hubungkan(url) {
  if (!sah(url)) throw new Error('Alamatnya harus berawalan https://script.google.com/macros/s/ dan berakhiran /exec.');
  const d = await kirim(url, []);
  if (url !== ambil('sheets_url')) lupakan();
  simpanPengaturan('sheets_url', url); simpanPengaturan('sheets_buku', { nama: d.nama, url: d.url });
  keadaan.galat = null; sinkronkan();
}
export function putuskan() { jalan("DELETE FROM pengaturan WHERE kunci IN ('sheets_url','sheets_buku')"); lupakan(); Object.assign(keadaan, { terakhir: null, galat: null, gagal: 0 }); }
/** Berjalan tiap 20 detik. Saat gagal berulang, jedanya diperpanjang sampai 5 menit. */
export function mulaiSinkron() {
  const putar = async () => { await sinkronkan(); setTimeout(putar, Math.min(20000 * 2 ** Math.min(keadaan.gagal, 4), 300000)).unref(); };
  setTimeout(putar, 5000).unref();
}
