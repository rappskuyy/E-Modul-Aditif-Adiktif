import { randomBytes } from 'node:crypto';
import { writeFileSync, createReadStream, existsSync } from 'node:fs';
import { join } from 'node:path';
import * as D from './db.js';
import * as K from './konten.js';
import * as R from './rekap.js';
import { kartuKomitmen } from './pdf.js';
import { LAPORAN, susun, jam, namaP as namaPertemuan } from './laporan.js';
import * as S from './sheets.js';
import { ringkas } from '../bersama/ringkas.js';

const { satu, semua, jalan, transaksi, catat } = D;
export class Galat extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }
const tolak = (kode, pesan) => { throw new Galat(kode, pesan); };
const rute = [];
const r = (metode, pola, peran, fn) => rute.push({ metode, re: new RegExp('^' + pola.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), peran, fn });
const STAF = ['guru', 'peneliti'], MURID = ['murid'], SEMUA = ['murid', 'guru', 'peneliti'], PENELITI = ['peneliti'];
const PERTEMUAN = ['1', '2', '3', '4', 'PRE', 'POST'], SESI = [...PERTEMUAN, 'AWAL', 'AKHIR'];
const teks = (v, n = 200) => String(v ?? '').trim().slice(0, n);
const cekP = (p, d = ['1', '2', '3', '4']) => d.includes(String(p)) ? String(p) : tolak(404, 'Pertemuan tidak ditemukan.');
const polos = (u) => ({ id: u.id, kode: u.kode, nama: u.nama, username: u.username, peran: u.peran, kelas: u.kelas, kelompok: u.kelompok, persetujuan: u.persetujuan, paham_privasi: !!u.paham_privasi, ...(u.peran === 'murid' ? { fitur: D.berfitur(u.kelas) } : {}) });
const sesiKelas = (kelas, p) => satu('SELECT * FROM sesi WHERE kelas = ? AND pertemuan = ?', kelas, String(p)) || { kelas, pertemuan: String(p), terbuka: 0, mulai: null, selesai: null };
const kemajuan = (u, p) => satu('SELECT * FROM kemajuan WHERE id_murid = ? AND pertemuan = ?', u.id, String(p));
const wajibBuka = (u, p) => { if (!sesiKelas(u.kelas, p).terbuka) tolak(423, 'Bagian ini belum dibuka atau sudah ditutup guru.'); };
/** LKPD dikerjakan berurutan: LKPD berikutnya terkunci sampai yang sebelumnya selesai. */
const syaratLkpd = (u, p) => p > 1 && !kemajuan(u, p - 1)?.selesai ? Number(p) - 1 : null;
/** Syarat mengubah isian: terbuka, urutannya terpenuhi, dan belum diselesaikan. LKPD yang sudah selesai hanya bisa dibaca. */
const wajibBisaIsi = (u, p) => {
  if (kemajuan(u, p)?.selesai) tolak(409, 'LKPD ini sudah selesai. Kamu bisa membacanya lagi, tetapi tidak bisa mengubahnya.');
  wajibBuka(u, p); const s = syaratLkpd(u, p); if (s) tolak(423, `Selesaikan LKPD ${s} dulu untuk membuka LKPD ini.`);
};
const muridKelas = (kelas) => semua("SELECT * FROM pengguna WHERE peran = 'murid' AND kelas = ? ORDER BY kelompok, nama", kelas);

/* Keadaan langsung disimpan di memori karena hanya dipakai dasbor. */
const hadir = new Map();
const tandai = (u, o) => hadir.set(u.id, { ...(hadir.get(u.id) || { keadaan: 'aktif', sejak: Date.now() }), ...o, terakhir: Date.now() });

/* ================= umum ================= */
// Hanya di mode contoh: masuk sekali klik ke akun rekaan, tanpa mengetik PIN.
const CONTOH = [['bagas', 'Murid (sudah sampai LKPD 3)'], ['alya', 'Murid (belum membaca penjelasan)'], ['mira', 'Murid kelas pembanding (tanpa fitur fokus)'], ['guru', 'Guru'], ['peneliti', 'Peneliti/admin']];
r('POST', '/api/masuk-contoh', null, ({ isi, res }) => {
  const u = process.env.EMODUL_DEMO && CONTOH.some(([x]) => x === isi.username) && satu('SELECT id FROM pengguna WHERE username = ?', isi.username);
  return u ? masuk(u.id, res) : tolak(404, 'Alamat tidak ditemukan.');
});
r('GET', '/api/publik', null, () => ({
  siap: !!satu("SELECT 1 FROM pengguna WHERE peran != 'murid'"), demo: !!process.env.EMODUL_DEMO, sheets: S.aktif(), contoh: process.env.EMODUL_DEMO ? CONTOH.map(([username, label]) => ({ username, label })) : [],
  jumlahSoal: K.butirTes().length,
  lkpd: [1, 2, 3, 4].map((p) => { const { id, judul, pertemuan, ringkas: s } = K.lkpd(p); return { id, judul, pertemuan, ringkas: s }; })
}));
const masuk = (id, jawab) => {
  const token = randomBytes(32).toString('hex');
  jalan('DELETE FROM login WHERE dibuat < ?', Date.now() - 12 * 36e5);
  jalan('INSERT INTO login VALUES (?,?,?)', token, id, Date.now());
  jawab.setHeader('Set-Cookie', `emodul=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200`);
  return { pengguna: polos(satu('SELECT * FROM pengguna WHERE id = ?', id)) };
};
r('POST', '/api/siapkan', null, ({ isi, lokal, res }) => {
  if (satu("SELECT 1 FROM pengguna WHERE peran != 'murid'")) tolak(409, 'Akun pertama sudah dibuat. Silakan masuk.');
  if (!lokal) tolak(403, 'Akun pertama hanya bisa dibuat dari laptop yang menjalankan server.');
  const nama = teks(isi.nama), username = teks(isi.username, 40);
  if (!nama || !/^[\w.@-]{3,40}$/.test(username) || String(isi.sandi || '').length < 8) tolak(400, 'Isi nama, nama pengguna (minimal 3 huruf tanpa spasi), dan kata sandi minimal 8 karakter.');
  return masuk(D.buatPengguna({ nama, username, sandi: String(isi.sandi), peran: 'peneliti' }), res);
});
const gagal = new Map();
const PALSU = D.acakSandi('x');
r('POST', '/api/masuk', null, ({ isi, res }) => {
  const un = teks(isi.username, 40).toLowerCase(), g = gagal.get(un);
  if (g && g.n >= 8 && Date.now() - g.t < 3e5) tolak(429, 'Terlalu banyak percobaan. Tunggu 5 menit atau minta bantuan guru.');
  const u = satu('SELECT * FROM pengguna WHERE username = ?', un);
  const cocok = D.cocokSandi(String(isi.sandi || ''), u?.sandi || PALSU);
  if (!u || !cocok) { if (gagal.size > 5000) gagal.clear(); gagal.set(un, { n: (g && Date.now() - g.t < 3e5 ? g.n : 0) + 1, t: Date.now() }); tolak(401, 'Nama pengguna atau PIN belum cocok. Periksa lagi kartu loginmu.'); }
  gagal.delete(un);
  return masuk(u.id, res);
});
r('POST', '/api/keluar', SEMUA, ({ u, token, res }) => { jalan('DELETE FROM login WHERE token = ?', token); hadir.delete(u.id); res.setHeader('Set-Cookie', 'emodul=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0'); return {}; });
r('GET', '/api/aku', SEMUA, ({ u }) => ({ pengguna: polos(u) }));

/* ================= murid ================= */
const fokusMurid = (u) => !D.berfitur(u.kelas) ? [] : [1, 2, 3, 4].map((p) => {
  // Data fokus baru terlihat setelah murid menilai dirinya sendiri.
  const kunci = satu("SELECT waktu FROM jawaban WHERE pemilik = ? AND pertemuan = ? AND kolom = 'refleksi.skor'", D.pemilikMurid(u), String(p));
  return { p, judul: K.lkpd(p).judul, data: kunci ? R.rekapFokus(u, p) : null };
});
r('GET', '/api/beranda', MURID, ({ u }) => ({
  waktu: Date.now(),
  pengguna: polos(u),
  lkpd: [1, 2, 3, 4].map((p) => {
    const s = sesiKelas(u.kelas, p), k = satu('SELECT * FROM kemajuan WHERE id_murid = ? AND pertemuan = ?', u.id, String(p)), n = K.lkpd(p);
    return { p, judul: n.judul, pertemuan: n.pertemuan, ringkas: n.ringkas, menit: K.alokasi(p).reduce((a, b) => a + b, 0), terbuka: !!s.terbuka, syarat: syaratLkpd(u, p), layar: k?.layar ?? null, namaLayar: n.layar[k?.layar ?? 0].nama, selesaiLayar: k?.selesai ? 6 : (k?.layar_maks ?? 0), selesai: !!k?.selesai, mulai: !!k };
  }),
  tes: ['PRE', 'POST'].map((j) => { const t = satu('SELECT * FROM tes WHERE id_murid = ? AND jenis = ?', u.id, j); return { jenis: j, terbuka: !!sesiKelas(u.kelas, j).terbuka, mulai: !!t, selesai: !!t?.selesai }; }),
  kelompok: u.kelompok ? semua("SELECT nama FROM pengguna WHERE peran = 'murid' AND kelas = ? AND kelompok = ? AND id != ? ORDER BY nama", u.kelas, u.kelompok, u.id).map((x) => x.nama) : [],
  checkpoint: satu('SELECT COUNT(*) n, COALESCE(SUM(benar_pertama),0) b FROM checkpoint WHERE id_murid = ?', u.id),
  angket: ['AWAL', 'AKHIR'].map((j) => ({ jenis: j, terbuka: !!sesiKelas(u.kelas, j).terbuka, selesai: !!satu('SELECT 1 FROM angket WHERE id_murid = ? AND jenis = ? AND selesai IS NOT NULL', u.id, j) })),
  fokus: fokusMurid(u), tesMenit: D.pengaturan().tes_menit, jumlahSoal: K.butirTes().length
}));
r('POST', '/api/paham', MURID, ({ u }) => { jalan('UPDATE pengguna SET paham_privasi = 1 WHERE id = ?', u.id); return {}; });
r('GET', '/api/fokus', MURID, ({ u }) => ({ fokus: fokusMurid(u) }));
/* Panduan: rangkuman satu LKPD baru terbuka setelah LKPD itu selesai, supaya tidak mendahului penyelidikan. */
r('GET', '/api/panduan', MURID, ({ u }) => {
  const d = K.dok('panduan'), fitur = D.berfitur(u.kelas);
  return { identitas: d.identitas, capaian: d.capaian, penggunaan: d.penggunaan, fitur: fitur ? d.fitur : [], catatanFitur: d.catatanFitur, glosarium: d.glosarium,
    lkpd: ['1', '2', '3', '4'].map((p) => { const n = K.lkpd(p); return { p, judul: n.judul, tujuan: [...K.blokDari(n)].find(({ b }) => b.t === 'daftar' && b.judul === 'Tujuan pembelajaran')?.b.isi[0] ?? n.layar[0].tugas[0].blok.find((b) => b.t === 'daftar').isi[0], rangkuman: kemajuan(u, p)?.selesai ? d.rangkuman[p] : null }; }) };
});

/* ---------- angket digital distraction ---------- */
const cekA = (j) => cekP(j, ['AWAL', 'AKHIR']);
const angketku = (u, j) => satu('SELECT * FROM angket WHERE id_murid = ? AND jenis = ?', u.id, j);
r('GET', '/api/angket/:j', MURID, ({ u, a }) => {
  const j = cekA(a.j), d = K.dok('angket'); if (angketku(u, j)?.selesai) return { status: 'selesai' };
  wajibBuka(u, j); if (!angketku(u, j)) jalan('INSERT INTO angket VALUES (?,?,?,NULL)', u.id, j, Date.now());
  return { status: 'berjalan', judul: d.judul, petunjuk: d.petunjuk, skala: d.skala, butir: d.butir, jawaban: D.jawabanDari(D.pemilikMurid(u), j) };
});
const simpanAngket = (u, j, isi) => { for (const [k, v] of Object.entries(isi || {})) if (/^a([1-9]|1[0-6])$/.test(k) && [1, 2, 3, 4].includes(v)) D.tulisJawaban(D.pemilikMurid(u), j, k, v, u.id); };
r('POST', '/api/angket/:j', MURID, ({ u, a, isi }) => {
  const j = cekA(a.j), t = angketku(u, j); if (t?.selesai) tolak(409, 'Angket ini sudah dikumpulkan.');
  wajibBuka(u, j); if (!t) tolak(400, 'Buka angketnya dulu.');
  transaksi(() => {
    simpanAngket(u, j, isi.isi); if (!isi.kumpul) return;
    const jw = D.jawabanDari(D.pemilikMurid(u), j), kurang = Array.from({ length: 16 }, (_, i) => i + 1).filter((n) => !jw['a' + n]);
    if (kurang.length) tolak(400, `Pernyataan yang belum dijawab: ${kurang.join(', ')}.`);
    jalan('UPDATE angket SET selesai = ? WHERE id_murid = ? AND jenis = ?', Date.now(), u.id, j);
  });
  return {};
});

const isiLkpd = (u, p, sejak = 0) => ({ waktu: Date.now() - 50, murid: sejak ? {} : D.jawabanDari(D.pemilikMurid(u), p), kelompok: D.jawabanDari(D.pemilikKelompok(u), p, sejak), ahli: D.jawabanDari(D.pemilikAhli(u), p, sejak) });
r('GET', '/api/lkpd/:p', MURID, ({ u, a }) => {
  // LKPD yang sudah selesai selalu bisa dibaca lagi, juga setelah guru menutupnya.
  const p = cekP(a.p); if (!kemajuan(u, p)?.selesai) wajibBisaIsi(u, p);
  if (p === '1' && !u.paham_privasi) tolak(428, 'Baca dulu penjelasan pencatatan data.');
  let k = kemajuan(u, p);
  // Tab pernah ditutup: peristiwa yang menggantung ditutup memakai waktu terakhir murid terlihat.
  if (k?.terakhir && Date.now() - k.terakhir > 60000) {
    D.tutupTerbuka(u, p, k.terakhir, 'halaman ditutup', ['idle_selesai', 'tutup_kartu_info', 'keluar_layar']);
    // Murid yang menutup tab dianggap keluar sampai ia membuka lagi, paling lama 2 jam.
    const b = D.terbukaUntuk(u.id, p, 'kembali_halaman'); if (b) catat(u, p, b.layar, 'kembali_halaman', { waktu: Math.min(Date.now(), b.waktu_mulai + 72e5), ket: 'halaman ditutup' });
  }
  else if (k) D.tutupTerbuka(u, p, Date.now(), 'halaman dimuat ulang', ['kembali_halaman', 'idle_selesai', 'tutup_kartu_info']);
  if (!k) { jalan('INSERT INTO kemajuan (id_murid, pertemuan, mulai, terakhir) VALUES (?,?,?,?)', u.id, p, Date.now(), Date.now()); k = kemajuan(u, p); }
  if (!k.selesai && !D.terbukaUntuk(u.id, p, 'keluar_layar')) catat(u, p, k.layar, 'masuk_layar');
  jalan('UPDATE kemajuan SET terakhir = ? WHERE id_murid = ? AND pertemuan = ?', Date.now(), u.id, p);
  tandai(u, { p, layar: k.layar, tugas: '', keadaan: 'aktif', sejak: Date.now() });
  const set = D.pengaturan(), kt = K.dok('kartu');
  const cp = {}; for (const c of semua('SELECT * FROM checkpoint WHERE id_murid = ? AND pertemuan = ?', u.id, p)) cp[c.layar] = { percobaan: c.percobaan, lulus: !!c.lulus };
  const fitur = D.berfitur(u.kelas);
  return { fitur, naskah: K.lkpdMurid(p, fitur), kartu: K.lkpd(p).kartu.map((id) => ({ id, ...kt[id] })), jawaban: isiLkpd(u, p), kemajuan: { layar: k.layar, tugas: k.tugas, maks: k.layar_maks, selesai: !!k.selesai }, waktuLayar: R.waktuLayar(u.id, p), checkpoint: cp,
    pengaturan: { idle: set.idle_detik, idlePraktikum: set.idle_praktikum_detik, jeda: set.jeda_maks_menit, peringatan: set.peringatan_menit, simpan: set.simpan_detik, layarPenuh: set.layar_penuh, jedaPresentasi: set.jeda_presentasi, jedaTerstruktur: fitur ? set.jeda_terstruktur_menit : 0, blur: set.catat_blur, jagaLayar: set.layar_penuh && set.kunci_layar, cegah: set.cegah_inspect } };
});
r('GET', '/api/lkpd/:p/sinkron', MURID, ({ u, a, kueri }) => { const p = cekP(a.p); return { terbuka: !!sesiKelas(u.kelas, p).terbuka, jawaban: isiLkpd(u, p, Number(kueri.get('sejak')) || 1) }; });
r('POST', '/api/lkpd/:p/simpan', MURID, ({ u, a, isi }) => {
  const p = cekP(a.p); wajibBisaIsi(u, p);
  const ent = Object.entries(isi.isi || {});
  if (ent.length > 400) tolak(413, 'Terlalu banyak isian sekaligus.');
  const bidang = D.jawabanDari(D.pemilikMurid(u), p).bidang?.[0];
  transaksi(() => {
    for (const [kolom, nilai] of ent) {
      if (!/^[\w.]{1,80}$/.test(kolom) || JSON.stringify(nilai ?? null).length > 12000) tolak(400, 'Isian tidak dikenali atau terlalu panjang.');
      const milik = K.milikKolom(p, kolom);
      if (!milik) tolak(400, 'Isian tidak dikenali.');
      if (milik === 'ahli' && kolom.split('.')[1] !== bidang) tolak(403, 'Rantai ini milik bidang ahli lain.');
      D.tulisJawaban(D.pemilikDari(u, milik), p, kolom, nilai, u.id);
    }
    if (ent.length) catat(u, p, kemajuan(u, p)?.layar ?? 0, 'simpan', { ket: isi.sebab === 'pindah' ? 'pindah layar' : 'otomatis' });
  });
  return {};
});
r('POST', '/api/lkpd/:p/checkpoint', MURID, ({ u, a, isi }) => {
  const p = cekP(a.p); wajibBisaIsi(u, p);
  const layar = Number(isi.layar), c = K.checkpointDi(p, layar), pilih = String(isi.pilih);
  if (!c || !(pilih in c.opsi)) tolak(400, 'Checkpoint tidak ditemukan.');
  const lama = satu('SELECT * FROM checkpoint WHERE id_murid = ? AND pertemuan = ? AND layar = ?', u.id, p, layar), benar = pilih === c.kunci;
  if (lama?.lulus) return { benar: true, percobaan: lama.percobaan };
  if (!lama) jalan('INSERT INTO checkpoint VALUES (?,?,?,?,?,1,?)', u.id, p, layar, pilih, +benar, +benar);
  else jalan('UPDATE checkpoint SET percobaan = percobaan + 1, lulus = ? WHERE id_murid = ? AND pertemuan = ? AND layar = ?', +benar, u.id, p, layar);
  const n = (lama?.percobaan || 0) + 1;
  catat(u, p, layar, 'checkpoint', { ket: `percobaan ${n}: ${pilih} (${benar ? 'benar' : 'salah'})` });
  return { benar, percobaan: n, petunjuk: benar ? null : c.petunjuk };
});
const GANGGUAN = ['notifikasi', 'tab atau aplikasi lain', 'teman', 'gim', 'tidak ada', 'lainnya'];
r('POST', '/api/lkpd/:p/refleksi', MURID, ({ u, a, isi }) => {
  const p = cekP(a.p);
  const pm = D.pemilikMurid(u), ada = D.jawabanDari(pm, p)['refleksi.skor'];
  if (!D.berfitur(u.kelas)) tolak(403, 'Bagian ini tidak dipakai di kelasmu.');
  if (ada == null) {
    wajibBisaIsi(u, p);
    const skor = Number(isi.skor), g = (isi.gangguan || []).filter((x) => GANGGUAN.includes(x));
    if (!(Number.isInteger(skor) && skor >= 1 && skor <= 5) || !g.length) tolak(400, 'Pilih skor fokus dan sumber gangguan dulu.');
    transaksi(() => { D.tulisJawaban(pm, p, 'refleksi.gangguan', g, u.id); D.tulisJawaban(pm, p, 'refleksi.lainnya', teks(isi.lainnya), u.id); D.tulisJawaban(pm, p, 'refleksi.skor', skor, u.id); });
  }
  return { data: R.rekapFokus(u, p) };
});
r('POST', '/api/lkpd/:p/tanggapan', MURID, ({ u, a, isi }) => { const p = cekP(a.p); wajibBisaIsi(u, p); for (const [k, v] of [['tanggapan', isi.teks], ['rencana', isi.rencana]]) if (v !== undefined) D.tulisJawaban(D.pemilikMurid(u), p, 'refleksi.' + k, teks(v, 2000), u.id); return {}; });
r('POST', '/api/lkpd/:p/selesai', MURID, ({ u, a }) => {
  const p = cekP(a.p); if (kemajuan(u, p)?.selesai) return {}; wajibBisaIsi(u, p);
  const lulus = satu('SELECT COUNT(*) n FROM checkpoint WHERE id_murid = ? AND pertemuan = ? AND lulus = 1', u.id, p).n;
  if (lulus < 2) tolak(400, 'Selesaikan dulu kedua checkpoint.');
  if (D.berfitur(u.kelas) && D.jawabanDari(D.pemilikMurid(u), p)['refleksi.skor'] == null) tolak(400, 'Selesaikan dulu refleksi fokus.');
  D.tutupTerbuka(u, p, Date.now(), 'LKPD selesai');
  jalan('UPDATE kemajuan SET selesai = COALESCE(selesai, ?), layar_maks = 5 WHERE id_murid = ? AND pertemuan = ?', Date.now(), u.id, p);
  hadir.delete(u.id);
  return {};
});

/* Log dari browser. Browser hanya mengirim "berapa lama lalu", jam yang dicatat selalu jam server. */
r('POST', '/api/peristiwa', MURID, ({ u, isi }) => {
  const kini = Date.now(), daftar = Array.isArray(isi.peristiwa) ? isi.peristiwa.slice(0, 500) : [];
  transaksi(() => {
    for (const e of daftar) {
      const p = String(e.p), layar = Number(e.layar);
      if (!PERTEMUAN.includes(p) || !D.JENIS.includes(e.jenis) || ['checkpoint', 'simpan'].includes(e.jenis) || !Number.isInteger(layar) || layar < 0 || layar > 15) continue;
      const waktu = kini - Math.min(Math.max(0, Number(e.umur) || 0), 864e5);
      const ket = e.ket == null ? null : teks(e.ket, 200);
      let durasi = null;
      const jeda = e.jenis.startsWith('jeda_');
      if (jeda && ket === 'selesai') {
        const m = satu("SELECT waktu_mulai w, keterangan k FROM log WHERE id_murid = ? AND pertemuan = ? AND jenis_peristiwa = ? ORDER BY id DESC LIMIT 1", u.id, p, e.jenis);
        if (!m || m.k === 'selesai') continue;
        durasi = (waktu - m.w) / 1000;
      }
      if (e.jenis === 'masuk_layar' && D.terbukaUntuk(u.id, p, 'keluar_layar')) catat(u, p, layar, 'keluar_layar', { waktu });
      if (!catat(u, p, layar, e.jenis, { waktu, ket, cid: e.cid ? `${u.id}:${teks(e.cid, 60)}` : null, durasi })) continue;
      if (e.jenis === 'masuk_layar' && p.length === 1) jalan('UPDATE kemajuan SET layar = ?, tugas = 0, layar_maks = MAX(layar_maks, ?) WHERE id_murid = ? AND pertemuan = ?', Math.min(layar, 5), Math.min(layar, 5), u.id, p);
      const keadaan = { keluar_halaman: 'keluar', keluar_berizin: 'berizin', idle_mulai: 'idle', kembali_halaman: 'aktif', idle_selesai: 'aktif', masuk_layar: 'aktif' }[e.jenis] || (jeda ? (ket === 'selesai' ? 'aktif' : e.jenis === 'jeda_praktikum' ? 'praktikum' : 'jeda') : null);
      if (keadaan) tandai(u, { p, layar, keadaan, sejak: waktu });
    }
  });
  return { waktu: kini };
});
r('POST', '/api/detak', MURID, ({ u, isi }) => {
  const p = cekP(isi.p, PERTEMUAN), layar = Number(isi.layar) || 0, h = hadir.get(u.id);
  const keadaan = ['aktif', 'idle', 'praktikum', 'jeda', 'keluar', 'berizin'].includes(isi.keadaan) ? isi.keadaan : 'aktif';
  tandai(u, { p, layar, tugas: teks(isi.tugas, 80), sisa: Number(isi.sisa) || 0, keadaan, sejak: h?.keadaan === keadaan ? h.sejak : Date.now(), aman: { penuh: isi.aman?.penuh !== false, alat: !!isi.aman?.alat } });
  if (p.length === 1) jalan('UPDATE kemajuan SET terakhir = ?, tugas = ? WHERE id_murid = ? AND pertemuan = ?', Date.now(), Number(isi.nomorTugas) || 0, u.id, p);
  return { terbuka: !!sesiKelas(u.kelas, p).terbuka };
});

/* Karya kelompok lain hanya terbuka untuk gallery walk (LKPD 2) dan penilaian antarteman (LKPD 4). */
const blokSumber = { 2: 'laporan', 4: 'karya' };
const semuaBlok = (p) => [...K.blokDari(K.lkpd(p))].map((x) => x.b);
r('GET', '/api/lkpd/:p/galeri', MURID, ({ u, a }) => {
  const p = cekP(a.p, ['2', '4']), b = semuaBlok(p).find((x) => x.t === blokSumber[p]), aku = D.pemilikKelompok(u);
  const kel = semua("SELECT DISTINCT kelompok FROM pengguna WHERE peran = 'murid' AND kelas = ? AND kelompok != '' ORDER BY kelompok", u.kelas);
  const karya = kel.map(({ kelompok }) => ({ kelompok, pemilik: `k:${u.kelas}|${kelompok}` })).filter((k) => k.pemilik !== aku)
    .map((k) => ({ kelompok: k.kelompok, isi: ringkas(b, D.jawabanDari(k.pemilik, p)), komentarku: satu('SELECT teks, skor FROM komentar WHERE pertemuan = ? AND untuk = ? AND oleh = ? ORDER BY id DESC LIMIT 1', p, k.pemilik, u.id) || null }))
    .filter((k) => k.isi.isi || k.isi.berkas?.length);
  return { karya, untukKami: semua('SELECT dari, teks, skor FROM komentar WHERE pertemuan = ? AND untuk = ? ORDER BY id', p, aku).map((k) => ({ dari: k.dari.split('|')[1], teks: k.teks, skor: k.skor && JSON.parse(k.skor) })) };
});
r('POST', '/api/lkpd/:p/komentar', MURID, ({ u, a, isi }) => {
  const p = cekP(a.p, ['2', '4']); wajibBisaIsi(u, p);
  const kel = teks(isi.kelompok, 40), t = teks(isi.teks, 1000), untuk = `k:${u.kelas}|${kel}`;
  if (untuk === D.pemilikKelompok(u) || !satu("SELECT 1 FROM pengguna WHERE peran = 'murid' AND kelas = ? AND kelompok = ?", u.kelas, kel)) tolak(400, 'Pilih kelompok lain.');
  if (!t) tolak(400, p === '2' ? 'Tulis komentarmu dulu.' : 'Tulis satu saran dulu.');
  let skor = null;
  if (p === '4') { skor = (isi.skor || []).map(Number); if (skor.length !== 3 || !skor.every((s) => [1, 2, 3].includes(s))) tolak(400, 'Isi skor 1–3 untuk ketiga kriteria.'); }
  transaksi(() => { jalan('DELETE FROM komentar WHERE pertemuan = ? AND untuk = ? AND oleh = ?', p, untuk, u.id); jalan('INSERT INTO komentar (pertemuan, kelas, dari, untuk, oleh, teks, skor, waktu) VALUES (?,?,?,?,?,?,?,?)', p, u.kelas, D.pemilikKelompok(u), untuk, u.id, t, skor && JSON.stringify(skor), Date.now()); });
  return {};
});
const ringkasPertemuan = (p, nilai, milik) => semuaBlok(p).filter((b) => b.id && milik.includes(b.milik)).map((b) => ringkas(b, nilai)).filter((x) => x && (x.teks || x.isi || x.berkas?.length));
r('GET', '/api/bukti', MURID, ({ u }) => ({ bukti: [1, 2, 3].map((p) => ({ p, judul: K.lkpd(p).judul, isi: ringkasPertemuan(p, D.jawabanDari(D.pemilikKelompok(u), p), ['kelompok']) })) }));

/* ---------- berkas ---------- */
const TANDA = [['image/jpeg', 'ffd8ff'], ['image/png', '89504e47'], ['image/webp', '52494646'], ['application/pdf', '25504446']];
r('POST', '/api/unggah', MURID, ({ u, mentah, kueri }) => {
  const p = cekP(kueri.get('p')); wajibBisaIsi(u, p);
  const kolom = kueri.get('kolom') || '', milik = K.milikKolom(p, kolom);
  if (milik !== 'kelompok' || !/^[\w.]{1,80}$/.test(kolom)) tolak(400, 'Tempat unggahan tidak dikenali.');
  const mime = TANDA.find(([, h]) => mentah.subarray(0, h.length / 2).toString('hex') === h)?.[0];
  if (!mime) tolak(415, 'Pakai foto JPG, PNG, WebP, atau berkas PDF.');
  const id = randomBytes(16).toString('hex'), nama = teks(kueri.get('nama'), 80) || 'berkas';
  writeFileSync(join(D.DIR_UNGGAHAN, id), mentah);
  const nilai = { berkas: id, nama, mime }, pemilik = D.pemilikDari(u, milik);
  jalan('INSERT INTO berkas VALUES (?,?,?,?,?,?,?,?)', id, pemilik, u.kelas, p, kolom, nama, mime, Date.now());
  D.tulisJawaban(pemilik, p, kolom, nilai, u.id);
  return { nilai };
});
r('GET', '/api/berkas/:id', SEMUA, ({ u, a, res }) => {
  const b = satu('SELECT * FROM berkas WHERE id = ?', a.id);
  const boleh = b && (u.peran !== 'murid' || b.pemilik === D.pemilikKelompok(u) || (b.kelas === u.kelas && b.kolom === 'karya.poster'));
  const jalur = boleh && join(D.DIR_UNGGAHAN, b.id);
  if (!boleh || !existsSync(jalur)) tolak(404, 'Berkas tidak ditemukan.');
  res.writeHead(200, { 'Content-Type': b.mime, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, max-age=86400', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" });
  createReadStream(jalur).pipe(res);
});
r('GET', '/api/komitmen.pdf', MURID, ({ u, res }) => {
  const b = semuaBlok(4).find((x) => x.t === 'komitmen'), j = D.jawabanDari(D.pemilikMurid(u), 4);
  const pdf = kartuKomitmen({ nama: u.nama, kelas: u.kelas, tanggal: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }), pembuka: b.pembuka, penutup: b.penutup, isi: b.isi.map((x) => ({ label: x.label, teks: j[`${b.id}.${x.id}`] || '' })) });
  res.writeHead(200, { 'Content-Type': 'application/pdf', 'Content-Disposition': 'attachment; filename="kartu-komitmen.pdf"', 'Content-Length': pdf.length }); res.end(pdf);
});

/* ---------- tes untuk murid ---------- */
const cekJ = (j) => cekP(j, ['PRE', 'POST']);
const batasTes = (t) => t.mulai + D.pengaturan().tes_menit * 60000;
const tutupBilaHabis = (u, t) => {
  if (t && !t.selesai && Date.now() > batasTes(t) + 30000) { jalan('UPDATE tes SET selesai = ? WHERE id_murid = ? AND jenis = ?', batasTes(t), u.id, t.jenis); D.tutupTerbuka(u, t.jenis, batasTes(t), 'waktu habis'); t.selesai = batasTes(t); }
  return t;
};
const tesku = (u, j) => tutupBilaHabis(u, satu('SELECT * FROM tes WHERE id_murid = ? AND jenis = ?', u.id, j));
r('GET', '/api/tes/:j', MURID, ({ u, a }) => {
  const j = cekJ(a.j), t = tesku(u, j), set = D.pengaturan();
  if (t?.selesai) return { status: 'selesai' };
  wajibBuka(u, j);
  if (!t) return { status: 'belum', petunjuk: K.dok('tes').petunjuk, menit: set.tes_menit, jumlah: K.butirTes().length };
  D.tutupTerbuka(u, j, Date.now(), 'halaman dimuat ulang', ['kembali_halaman']);
  return { status: 'berjalan', sisa: Math.max(0, batasTes(t) - Date.now()), simpan: set.simpan_detik, blur: set.catat_blur, jagaLayar: set.kunci_layar, cegah: set.cegah_inspect, jawaban: D.jawabanDari(D.pemilikMurid(u), j), ...K.tesMurid(t.bentuk) };
});
r('POST', '/api/tes/:j/mulai', MURID, ({ u, a }) => {
  const j = cekJ(a.j); wajibBuka(u, j);
  if (!tesku(u, j)) jalan('INSERT INTO tes VALUES (?,?,?,?,NULL)', u.id, j, D.pengaturan()[j === 'PRE' ? 'bentuk_pre' : 'bentuk_post'], Date.now());
  return {};
});
r('POST', '/api/tes/:j/simpan', MURID, ({ u, a, isi }) => {
  const j = cekJ(a.j), t = tesku(u, j);
  if (!t || t.selesai) tolak(423, 'Tes sudah selesai. Jawaban terakhir yang tersimpan tetap aman.');
  const ent = Object.entries(isi.isi || {}).filter(([k, v]) => /^s([1-9]|1[0-5])$/.test(k) && typeof v === 'string');
  transaksi(() => { for (const [k, v] of ent) D.tulisJawaban(D.pemilikMurid(u), j, k, v.slice(0, 8000), u.id); if (ent.length) catat(u, j, Number(isi.nomor) || 1, 'simpan', { ket: 'otomatis' }); });
  return {};
});
r('POST', '/api/tes/:j/kumpul', MURID, ({ u, a }) => {
  const j = cekJ(a.j), t = tesku(u, j);
  if (!t) tolak(400, 'Tes belum dimulai.');
  if (!t.selesai) { D.tutupTerbuka(u, j, Date.now(), 'dikumpulkan'); jalan('UPDATE tes SET selesai = ? WHERE id_murid = ? AND jenis = ?', Date.now(), u.id, j); }
  hadir.delete(u.id);
  return {};
});

/* ================= guru ================= */
r('GET', '/api/guru/kelas', STAF, () => ({
  kelas: semua("SELECT kelas, COUNT(*) jumlah, SUM(persetujuan = 'setuju') setuju FROM pengguna WHERE peran = 'murid' GROUP BY kelas ORDER BY kelas").map((k) => ({ ...k, peran: D.peranKelas(k.kelas) })),
  lkpd: [1, 2, 3, 4].map((p) => ({ p: String(p), judul: K.lkpd(p).judul, layar: K.lkpd(p).layar.map((l) => l.nama) })), naskah: K.statusNaskah(), penilaiKedua: D.pengaturan().penilai_kedua
}));
r('POST', '/api/guru/peran-kelas', STAF, ({ isi }) => {
  const kelas = teks(isi.kelas, 40), peran = String(isi.peran), lama = D.peranKelas(kelas), m = muridKelas(kelas);
  if (!m.length || !['eksperimen', 'pembanding', 'ujicoba'].includes(peran)) tolak(400, 'Peran kelas tidak dikenali.');
  // Versi e-modul tidak boleh berganti di tengah penelitian.
  if (lama && (lama === 'pembanding') !== (peran === 'pembanding') && m.some((x) => satu("SELECT 1 FROM kemajuan WHERE id_murid = ? LIMIT 1", x.id))) tolak(409, 'Kelas ini sudah mulai mengerjakan LKPD, jadi versi e-modulnya tidak bisa diganti.');
  jalan('INSERT INTO kelas VALUES (?,?) ON CONFLICT (nama) DO UPDATE SET peran = excluded.peran', kelas, peran); return {};
});
r('GET', '/api/guru/angket', STAF, ({ kueri }) => {
  const murid = R.rekapAngket(muridKelas(kueri.get('kelas') || '')), rata = (f) => { const x = murid.map(f).filter((v) => v !== null && v !== undefined); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : null; };
  return { murid, dimensi: K.dok('angket').dimensi, kelas: { awal: rata((m) => m.awal?.total), akhir: rata((m) => m.akhir?.total), penurunan: rata((m) => m.penurunan), dimensiAwal: [0, 1, 2, 3].map((i) => rata((m) => m.awal?.dimensi[i])), dimensiAkhir: [0, 1, 2, 3].map((i) => rata((m) => m.akhir?.dimensi[i])) } };
});
r('GET', '/api/guru/murid', STAF, ({ kueri }) => ({ murid: muridKelas(kueri.get('kelas') || '').map(polos) }));
r('POST', '/api/guru/impor', STAF, ({ isi }) => {
  const hasil = [], lewat = [];
  transaksi(() => {
    for (const b of String(isi.teks || '').split(/\r?\n/)) {
      if (!b.trim()) continue;
      const [nama, kelas, kelompok] = b.split(/[;,\t]/).map((x) => teks(x, 80).replace(/^"|"$/g, ''));
      if (nama.toLowerCase() === 'nama' && /kelas/i.test(kelas || '')) continue;
      if (!nama || !kelas || kelas.includes('|') || kelompok?.includes('|')) { lewat.push({ baris: b, sebab: 'Nama atau kelas kosong' }); continue; }
      if (satu("SELECT 1 FROM pengguna WHERE peran = 'murid' AND nama = ? AND kelas = ?", nama, kelas)) { lewat.push({ baris: b, sebab: 'Sudah terdaftar' }); continue; }
      if (hasil.length >= 200) { lewat.push({ baris: b, sebab: 'Maksimal 200 murid sekali impor' }); continue; }
      const pin = D.pinBaru(), username = D.usernameBebas(nama);
      D.buatPengguna({ nama, username, sandi: pin, peran: 'murid', kelas, kelompok: kelompok || '' });
      hasil.push({ nama, kelas, kelompok: kelompok || '', username, pin });
    }
  });
  return { hasil, lewat };
});
const muridId = (id) => satu("SELECT * FROM pengguna WHERE id = ? AND peran = 'murid'", Number(id)) || tolak(404, 'Murid tidak ditemukan.');
r('POST', '/api/guru/murid/:id', STAF, ({ a, isi }) => {
  const m = muridId(a.id);
  if (isi.kelompok !== undefined) jalan('UPDATE pengguna SET kelompok = ? WHERE id = ?', teks(isi.kelompok, 20).replaceAll('|', ''), m.id);
  if (['belum', 'setuju', 'tidak'].includes(isi.persetujuan)) jalan('UPDATE pengguna SET persetujuan = ? WHERE id = ?', isi.persetujuan, m.id);
  if (teks(isi.nama)) jalan('UPDATE pengguna SET nama = ? WHERE id = ?', teks(isi.nama, 80), m.id);
  return { murid: polos(muridId(m.id)) };
});
r('POST', '/api/guru/murid/:id/pin', STAF, ({ a }) => {
  const m = muridId(a.id), pin = D.pinBaru();
  jalan('UPDATE pengguna SET sandi = ? WHERE id = ?', D.acakSandi(pin), m.id); jalan('DELETE FROM login WHERE id_pengguna = ?', m.id); gagal.delete(m.username.toLowerCase());
  return { nama: m.nama, kelas: m.kelas, kelompok: m.kelompok, username: m.username, pin };
});
r('DELETE', '/api/guru/murid/:id', STAF, ({ a }) => {
  const m = muridId(a.id);
  if (satu('SELECT 1 FROM log WHERE id_murid = ? LIMIT 1', m.id)) tolak(409, 'Murid ini sudah punya log belajar, jadi akunnya tidak bisa dihapus.');
  jalan('DELETE FROM pengguna WHERE id = ?', m.id); return {};
});
r('GET', '/api/guru/sesi', STAF, ({ kueri }) => ({ sesi: SESI.map((p) => sesiKelas(kueri.get('kelas') || '', p)), bentuk: { PRE: D.pengaturan().bentuk_pre, POST: D.pengaturan().bentuk_post } }));
r('POST', '/api/guru/sesi', STAF, ({ isi }) => {
  const kelas = teks(isi.kelas, 40), p = cekP(isi.pertemuan, SESI), s = sesiKelas(kelas, p), kini = Date.now();
  if (!muridKelas(kelas).length) tolak(404, 'Kelas ini belum punya murid.');
  if (p.length === 1 && ['buka', 'mulai'].includes(isi.aksi) && !D.peranKelas(kelas)) tolak(409, 'Tentukan dulu peran kelas ini di menu Sesi dan LKPD: eksperimen, pembanding, atau uji coba.');
  if (isi.aksi === 'buka') s.terbuka = 1;
  else if (isi.aksi === 'tutup') s.terbuka = 0;
  else if (isi.aksi === 'mulai') Object.assign(s, { terbuka: 1, mulai: kini, selesai: null });
  else if (isi.aksi === 'akhiri') Object.assign(s, { terbuka: 0, selesai: kini });
  else tolak(400, 'Perintah tidak dikenali.');
  jalan('INSERT INTO sesi VALUES (?,?,?,?,?) ON CONFLICT (kelas, pertemuan) DO UPDATE SET terbuka = excluded.terbuka, mulai = excluded.mulai, selesai = excluded.selesai', kelas, p, s.terbuka, s.mulai, s.selesai);
  if (!s.terbuka) transaksi(() => { for (const m of muridKelas(kelas)) { const k = p.length === 1 ? kemajuan(m, p) : null; D.tutupTerbuka(m, p, k?.terakhir && kini - k.terakhir > 60000 ? k.terakhir : kini, 'sesi ditutup'); if (hadir.get(m.id)?.p === p) hadir.delete(m.id); } });
  return { sesi: sesiKelas(kelas, p) };
});
r('POST', '/api/guru/bentuk', STAF, ({ isi }) => {
  const j = cekJ(isi.jenis), boleh = j === 'PRE' ? ['A'] : ['A', 'B'];
  if (!boleh.includes(isi.bentuk)) tolak(400, 'Bentuk tes tidak tersedia.');
  if (satu('SELECT 1 FROM tes WHERE jenis = ? LIMIT 1', j)) tolak(409, 'Tes ini sudah mulai dikerjakan, jadi bentuknya tidak bisa diganti.');
  D.simpanPengaturan(j === 'PRE' ? 'bentuk_pre' : 'bentuk_post', isi.bentuk); return {};
});
r('GET', '/api/guru/langsung', STAF, ({ kueri }) => {
  const kelas = kueri.get('kelas') || '', p = cekP(kueri.get('p'), PERTEMUAN), kini = Date.now(), alok = p.length === 1 ? K.alokasi(p) : null, fitur = D.berfitur(kelas);
  return { waktu: kini, fitur, sesi: sesiKelas(kelas, p), murid: muridKelas(kelas).map((m) => {
    const h = hadir.get(m.id), sini = h?.p === p, k = p.length === 1 ? kemajuan(m, p) : null, t = p.length > 1 ? satu('SELECT * FROM tes WHERE id_murid = ? AND jenis = ?', m.id, p) : null;
    // Tab di latar belakang mengirim detak lebih jarang, jadi batas "luring" dilonggarkan untuk murid yang sedang keluar halaman.
    const hidup = sini && kini - h.terakhir < (['keluar', 'berizin'].includes(h.keadaan) ? 900000 : 45000);
    const selesai = !!(k?.selesai || t?.selesai);
    // Ringkasan fokus tidak aktif di kelas pembanding: guru hanya melihat siapa yang terhubung.
    const keadaan = hidup ? (fitur || h.keadaan === 'praktikum' ? h.keadaan : 'aktif') : selesai ? 'selesai' : 'luring';
    const layar = sini ? h.layar : k?.layar ?? null;
    const cp = p.length === 1 && layar !== null ? satu('SELECT * FROM checkpoint WHERE id_murid = ? AND pertemuan = ? AND layar = ?', m.id, p, layar) : null;
    return { id: m.id, nama: m.nama, kelompok: m.kelompok, keadaan, sejak: hidup && keadaan === h.keadaan ? h.sejak : null, layar, tugas: hidup ? h.tugas : '', sisa: alok && layar !== null && !selesai && k ? Math.round(alok[layar] * 60 - (R.waktuLayar(m.id, p, hidup ? kini : 0)[layar] || 0)) : null,
      checkpoint: cp && !cp.benar_pertama ? { percobaan: cp.percobaan, lulus: !!cp.lulus, pertama: cp.jawaban_pertama } : null,
      // Penjaga lembar kerja berlaku sama di kedua kelas, jadi peringatannya tampil untuk keduanya.
      aman: { kini: hidup ? h.aman ?? null : null, ...R.hitungPenjaga(m.id, p) } };
  }) };
});
r('GET', '/api/guru/jawaban', STAF, ({ kueri }) => {
  const kelas = kueri.get('kelas') || '', p = cekP(kueri.get('p')), kelompok = kueri.get('kelompok') || '';
  const anggota = muridKelas(kelas).filter((m) => m.kelompok === kelompok), pk = `k:${kelas}|${kelompok}`, rub = K.dok('rubrik')[p];
  const nilai = (pm) => Object.fromEntries(semua('SELECT kriteria, skor FROM nilai WHERE pemilik = ? AND pertemuan = ?', pm, p).map((x) => [x.kriteria, x.skor]));
  const kom = (dari) => semua('SELECT untuk, teks, skor FROM komentar WHERE pertemuan = ? AND oleh = ?', p, dari).map((x) => ({ label: `Komentar untuk kelompok ${x.untuk.split('|')[1]}`, teks: x.teks + (x.skor ? ` (skor ${JSON.parse(x.skor).join(', ')})` : '') }));
  const ahli = ringkasPertemuan(p, D.jawabanDari(`a:${kelas}`, p), ['ahli']);
  return { rubrik: rub, kelompok: { pemilik: pk, isi: kelompok ? [...ringkasPertemuan(p, D.jawabanDari(pk, p), ['kelompok']), ...ahli] : [], nilai: nilai(pk) },
    murid: anggota.map((m) => { const j = D.jawabanDari(D.pemilikMurid(m), p); return { id: m.id, nama: m.nama, pemilik: D.pemilikMurid(m), nilai: nilai(D.pemilikMurid(m)), hasil: R.nilaiLkpd(m, p), selesai: !!kemajuan(m, p)?.selesai,
      isi: [...ringkasPertemuan(p, kelompok ? j : { ...D.jawabanDari(D.pemilikKelompok(m), p), ...j }, kelompok ? ['murid'] : ['murid', 'kelompok']), ...kom(m.id)] }; }) };
});
r('POST', '/api/guru/nilai', STAF, ({ u, isi }) => {
  const p = cekP(isi.p), skor = isi.skor === null ? null : Number(isi.skor), pemilik = String(isi.pemilik), untuk = pemilik.startsWith('k:') ? 'kelompok' : 'murid';
  // Murid tanpa kelompok dinilai sendiri untuk semua kriteria.
  const sendiri = untuk === 'murid' && !satu('SELECT kelompok FROM pengguna WHERE id = ?', Number(pemilik.slice(2)))?.kelompok;
  if (!K.dok('rubrik')[p].kriteria.some((k) => k.id === isi.kriteria && (k.untuk === untuk || sendiri)) || !/^(k:.+\|.+|m:\d+)$/.test(pemilik) || !(skor === null || [1, 2, 3].includes(skor))) tolak(400, 'Skor tidak valid.');
  if (skor === null) jalan('DELETE FROM nilai WHERE pemilik = ? AND pertemuan = ? AND kriteria = ?', pemilik, p, isi.kriteria);
  else jalan('INSERT INTO nilai VALUES (?,?,?,?,?,?) ON CONFLICT (pemilik, pertemuan, kriteria) DO UPDATE SET skor = excluded.skor, oleh = excluded.oleh, waktu = excluded.waktu', pemilik, p, isi.kriteria, skor, u.id, Date.now());
  return {};
});
r('GET', '/api/guru/rekap-fokus', STAF, ({ kueri }) => {
  const p = cekP(kueri.get('p'), PERTEMUAN), kel = new Map();
  if (!D.berfitur(kueri.get('kelas') || '')) return { mati: true };
  const ikut = muridKelas(kueri.get('kelas') || '').filter((m) => satu('SELECT 1 FROM log WHERE id_murid = ? AND pertemuan = ? LIMIT 1', m.id, p));
  for (const m of ikut) { const k = m.kelompok || 'Tanpa kelompok'; if (!kel.has(k)) kel.set(k, []); kel.get(k).push(R.rekapFokus(m, p)); }
  const rata = (d) => { const f = (k) => d.length ? d.reduce((a, x) => a + x[k], 0) / d.length : 0; return { n: d.length, keluar_kali: f('keluar_kali'), keluar_detik: f('keluar_detik'), berizin_detik: f('berizin_detik'), idle_kali: f('idle_kali'), idle_detik: f('idle_detik') }; };
  return { kelas: rata([...kel.values()].flat()), kelompok: [...kel].map(([nama, d]) => ({ nama, ...rata(d) })) };
});
r('GET', '/api/guru/tes', STAF, ({ u, kueri }) => {
  const j = cekJ(kueri.get('jenis')), penilai = kueri.get('penilai') === '2' ? 2 : 1, t = K.dok('tes');
  const murid = muridKelas(kueri.get('kelas') || '').map((m) => {
    const x = tutupBilaHabis(m, satu('SELECT * FROM tes WHERE id_murid = ? AND jenis = ?', m.id, j));
    if (!x) return null;
    return { id: m.id, nama: m.nama, bentuk: x.bentuk, selesai: !!x.selesai, jawaban: D.jawabanDari(D.pemilikMurid(m), j), skor: R.skorMurid(m.id, j, x.bentuk, penilai).butir };
  }).filter(Boolean);
  return { murid, butir: K.butirTes(), rubrik: t.rubrik, indikator: t.indikator, bentuk: t.bentuk };
});
r('POST', '/api/guru/skor', STAF, ({ u, isi }) => {
  const j = cekJ(isi.jenis), m = muridId(isi.id), n = Number(isi.nomor), s = Number(isi.skor), pn = isi.penilai === 2 ? 2 : 1;
  if (!K.butirTes().includes(n) || ![0, 1, 2, 3, 4].includes(s)) tolak(400, 'Skor harus 0 sampai 4.');
  if (pn === 2 && !D.pengaturan().penilai_kedua) tolak(403, 'Penilai kedua belum diaktifkan peneliti.');
  if (!satu('SELECT 1 FROM tes WHERE id_murid = ? AND jenis = ? AND selesai IS NOT NULL', m.id, j)) tolak(409, 'Murid ini belum mengumpulkan tes.');
  jalan('INSERT INTO skor VALUES (?,?,?,?,?,?,?) ON CONFLICT (id_murid, jenis, nomor, penilai) DO UPDATE SET skor = excluded.skor, oleh = excluded.oleh, waktu = excluded.waktu', m.id, j, n, pn, s, u.id, Date.now());
  return {};
});
r('GET', '/api/guru/rekap-tes', STAF, ({ kueri }) => {
  const murid = R.rekapTes(muridKelas(kueri.get('kelas') || '')), id = new Set(murid.map((m) => m.id));
  const rata = (f) => { const x = murid.map(f).filter((v) => v !== null && v !== undefined); return x.length ? x.reduce((a, b) => a + b, 0) / x.length : null; };
  const i5 = [0, 1, 2, 3, 4], g = rata((m) => m.g);
  const pas = semua('SELECT a.id_murid, a.skor x, b.skor y FROM skor a JOIN skor b ON a.id_murid = b.id_murid AND a.jenis = b.jenis AND a.nomor = b.nomor WHERE a.penilai = 1 AND b.penilai = 2').filter((x) => id.has(x.id_murid)).map((x) => [x.x, x.y]);
  return { murid, maks: R.maksTes(), jumlah: K.butirTes().length, indikator: K.dok('tes').indikator, kelas: { pre: rata((m) => m.pre?.nilai), post: rata((m) => m.post?.nilai), g, kategori: R.kategori(g), gIndikator: i5.map((i) => rata((m) => m.gIndikator[i])), preInd: i5.map((i) => rata((m) => m.pre?.indikator[i])), postInd: i5.map((i) => rata((m) => m.post?.indikator[i])),
    level: ['C4', 'C5', 'C6'].map((l) => ({ l, soal: K.butirTes().filter((n) => K.dok('tes').bentuk.A[n - 1].level === l).length, pre: rata((m) => m.pre?.level[l]), post: rata((m) => m.post?.level[l]) })) }, reliabilitas: R.reliabilitas(pas) };
});

/* ================= peneliti ================= */
r('GET', '/api/peneliti/pengaturan', PENELITI, () => ({ pengaturan: D.pengaturan(), alokasi: Object.fromEntries([1, 2, 3, 4].map((p) => [p, K.alokasi(p)])), layar: K.lkpd(1).layar.map((l) => l.nama), kisi: { indikator: K.dok('tes').indikator, butir: K.dok('tes').bentuk.A.map(({ indikator, sub, level }) => ({ indikator, sub, level })) }, staf: semua("SELECT id, nama, username, peran FROM pengguna WHERE peran != 'murid' ORDER BY id") }));
const BATAS = { idle_detik: [15, 1800], idle_praktikum_detik: [15, 1800], jeda_maks_menit: [1, 60], peringatan_menit: [0, 30], simpan_detik: [5, 300], tes_menit: [5, 240], jeda_terstruktur_menit: [0, 15] };
r('POST', '/api/peneliti/pengaturan', PENELITI, ({ isi }) => {
  for (const [k, v] of Object.entries(isi)) {
    if (BATAS[k]) { if (!(Number.isFinite(v) && v >= BATAS[k][0] && v <= BATAS[k][1])) tolak(400, `Nilai harus antara ${BATAS[k][0]} dan ${BATAS[k][1]}.`); }
    else if (['layar_penuh', 'kunci_layar', 'cegah_inspect', 'jeda_presentasi', 'penilai_kedua', 'catat_blur'].includes(k)) { if (typeof v !== 'boolean') tolak(400, 'Pengaturan tidak valid.'); }
    else if (k === 'alokasi') { if (![1, 2, 3, 4].every((p) => Array.isArray(v[p]) && v[p].length === 6 && v[p].every((x) => Number.isFinite(x) && x >= 1 && x <= 240))) tolak(400, 'Alokasi waktu harus antara 1 dan 240 menit.'); }
    else if (k === 'butir_tes') {
      const per = (i) => Array.isArray(v) ? v.filter((n) => K.dok('tes').bentuk.A[n - 1]?.indikator === i).length : 0;
      if (!Array.isArray(v) || new Set(v).size !== v.length || !v.every((n) => Number.isInteger(n) && n >= 1 && n <= 15) || !per(1) || ![2, 3, 4, 5].every((i) => per(i) === per(1))) tolak(400, 'Pilih jumlah butir yang sama untuk setiap indikator, minimal satu.');
      isi[k] = [...v].sort((a, b) => a - b);
      if (String(isi[k]) !== String(K.butirTes()) && satu('SELECT 1 FROM tes LIMIT 1')) tolak(409, 'Tes sudah mulai dikerjakan, jadi butirnya tidak bisa diganti.');
    }
    else tolak(400, 'Pengaturan tidak dikenali.');
  }
  for (const [k, v] of Object.entries(isi)) D.simpanPengaturan(k, v);
  return {};
});
r('POST', '/api/peneliti/staf', PENELITI, ({ isi }) => {
  const nama = teks(isi.nama, 80), username = teks(isi.username, 40), peran = isi.peran === 'peneliti' ? 'peneliti' : 'guru';
  if (!nama || !/^[\w.@-]{3,40}$/.test(username) || String(isi.sandi || '').length < 8) tolak(400, 'Isi nama, nama pengguna (minimal 3 huruf tanpa spasi), dan kata sandi minimal 8 karakter.');
  if (satu('SELECT 1 FROM pengguna WHERE username = ?', username)) tolak(409, 'Nama pengguna sudah dipakai.');
  D.buatPengguna({ nama, username, sandi: String(isi.sandi), peran }); return {};
});
r('GET', '/api/peneliti/naskah/:d', PENELITI, ({ a }) => (a.d in K.DOKUMEN ? { dok: a.d, nama: K.DOKUMEN[a.d], isi: K.dok(a.d), status: K.statusNaskah()[a.d], daftar: K.DOKUMEN, semuaStatus: K.statusNaskah() } : tolak(404, 'Naskah tidak ditemukan.')));
r('POST', '/api/peneliti/naskah/:d', PENELITI, ({ a, isi }) => {
  if (!(a.d in K.DOKUMEN)) tolak(404, 'Naskah tidak ditemukan.');
  if (!K.simpanNaskah(a.d, isi.isi, isi.status === 'final' ? 'final' : 'draf')) tolak(400, 'Susunan naskah berubah. Hanya isi teksnya yang boleh diganti.');
  return {};
});
r('DELETE', '/api/peneliti/naskah/:d', PENELITI, ({ a }) => { if (!(a.d in K.DOKUMEN)) tolak(404, 'Naskah tidak ditemukan.'); K.kembalikanNaskah(a.d); return {}; });

const namaP = (p) => p.length === 1 ? 'LKPD ' + p : p;
const bulat = (x, n = 2) => x === null || x === undefined ? null : Math.round(x * 10 ** n) / 10 ** n;
export function dataEkspor({ jenis, kelas = '', pertemuan = '', dari = 0, sampai = Number.MAX_SAFE_INTEGER, anonim = true }) {
  const murid = semua("SELECT * FROM pengguna WHERE peran = 'murid' AND persetujuan = 'setuju' ORDER BY id").filter((m) => !kelas || m.kelas === kelas), peta = new Map(murid.map((m) => [m.id, m]));
  const jati = (m) => anonim ? { id_murid: m.kode_anon } : { id_murid: m.kode, nama: m.nama }, peran = (m) => ({ peran_kelas: D.peranKelas(m.kelas) ?? '' });
  const psn = pertemuan ? [pertemuan] : PERTEMUAN, dalam = (t) => t >= dari && t <= sampai;
  if (jenis === 'log') return semua('SELECT * FROM log WHERE waktu_mulai BETWEEN ? AND ? ORDER BY id', dari, sampai).filter((l) => peta.has(l.id_murid) && psn.includes(l.pertemuan))
    .map((l) => ({ ...jati(peta.get(l.id_murid)), kelas: l.kelas, kelompok: l.kelompok, pertemuan: namaP(l.pertemuan), layar: l.layar, jenis_peristiwa: l.jenis_peristiwa, waktu_mulai: jam(l.waktu_mulai), durasi_detik: l.durasi_detik, keterangan: l.keterangan }));
  if (jenis === 'fokus') return murid.flatMap((m) => psn.map((p) => {
    const w = satu('SELECT MIN(waktu_mulai) w FROM log WHERE id_murid = ? AND pertemuan = ?', m.id, p).w;
    if (!w || !dalam(w)) return null;
    const f = R.rekapFokus(m, p);
    return { ...jati(m), kelas: m.kelas, ...peran(m), kelompok: m.kelompok, pertemuan: namaP(p), mulai: jam(w), keluar_halaman_kali: f.keluar_kali, keluar_halaman_detik: f.keluar_detik, keluar_berizin_kali: f.berizin_kali, keluar_berizin_detik: f.berizin_detik, idle_kali: f.idle_kali, idle_detik: f.idle_detik, jeda_praktikum_detik: f.jeda_detik, jeda_terstruktur_detik: f.jeda_terstruktur_detik, keluar_layar_penuh_kali: f.penuh_kali, keluar_layar_penuh_detik: f.penuh_detik, alat_pengembang_kali: f.alat_kali, pintasan_diblok_kali: f.pintasan_kali, kartu_info_detik: f.kartu_detik,
      ...Object.fromEntries([0, 1, 2, 3, 4, 5].flatMap((i) => [[`layar_${i}_detik`, f.layar?.[i].detik ?? null], [`layar_${i}_selisih_detik`, f.layar?.[i].selisih ?? null]])), checkpoint_benar_pertama: f.checkpoint_benar, checkpoint_dijawab: f.checkpoint_dijawab, refleksi_fokus: f.refleksi_skor, sumber_gangguan: [...f.gangguan, f.gangguan_lain].filter(Boolean).join('; '), rencana_perbaikan: f.rencana };
  }).filter(Boolean));
  if (jenis === 'jawaban') {
    const kl = new Set(murid.map((m) => m.kelas));
    return semua('SELECT * FROM jawaban WHERE waktu BETWEEN ? AND ? ORDER BY pertemuan, pemilik, kolom', dari, sampai).filter((j) => psn.includes(j.pertemuan) && j.nilai !== 'null').map((j) => {
      const [t, sisa] = [j.pemilik[0], j.pemilik.slice(2)], m = t === 'm' ? peta.get(Number(sisa)) : null;
      // Jawaban bersama hanya ikut bila pengisi terakhirnya punya persetujuan.
      if (t === 'm' ? !m : !(peta.has(j.oleh) && kl.has(sisa.split('|')[0]))) return null;
      const v = JSON.parse(j.nilai), n = v?.berkas ? `berkas:${v.berkas}` : typeof v === 'object' ? JSON.stringify(v) : v;
      return { pemilik: { m: 'murid', k: 'kelompok', a: 'kelompok ahli' }[t], ...(m ? jati(m) : anonim ? { id_murid: '' } : { id_murid: '', nama: '' }), kelas: m?.kelas ?? sisa.split('|')[0], kelompok: m?.kelompok ?? sisa.split('|')[1] ?? '', pertemuan: namaP(j.pertemuan), kolom: j.kolom, jawaban: n, waktu_simpan: jam(j.waktu) };
    }).filter(Boolean);
  }
  if (jenis === 'nilai') return semua('SELECT * FROM nilai WHERE waktu BETWEEN ? AND ? ORDER BY pertemuan, pemilik', dari, sampai).filter((x) => psn.includes(x.pertemuan)).flatMap((x) => {
    const t = x.pemilik.slice(2), pemilik = x.pemilik[0] === 'm' ? [peta.get(Number(t))] : murid.filter((m) => m.kelas === t.split('|')[0] && m.kelompok === t.split('|')[1]);
    return pemilik.filter(Boolean).map((m) => ({ ...jati(m), kelas: m.kelas, kelompok: m.kelompok, pertemuan: namaP(x.pertemuan), kriteria: K.dok('rubrik')[x.pertemuan].kriteria.find((k) => k.id === x.kriteria)?.nama ?? x.kriteria, dinilai_sebagai: x.pemilik[0] === 'm' ? 'murid' : 'kelompok', skor: x.skor }));
  });
  if (jenis === 'tes') {
    const ikut = murid.filter((m) => { const t = semua('SELECT mulai, jenis FROM tes WHERE id_murid = ?', m.id); return t.some((x) => dalam(x.mulai) && (!pertemuan || x.jenis === pertemuan)); });
    return R.rekapTes(ikut).map((x) => { const m = peta.get(x.id), bag = (n, s) => ({ [`bentuk_${n}`]: s?.bentuk ?? null, [`skor_${n}`]: s?.total ?? null, [`nilai_${n}`]: bulat(s?.nilai), ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`${n}_indikator_${i + 1}`, s?.indikator[i] ?? null])), ...Object.fromEntries(K.butirTes().map((_, i) => [`${n}_soal_${i + 1}`, s?.butir[i] ?? null])) });
      return { ...jati(m), kelas: m.kelas, ...peran(m), kelompok: m.kelompok, ...bag('pre', x.pre), ...bag('post', x.post), ngain: bulat(x.g, 3), kategori_ngain: x.kategori, ...Object.fromEntries(x.gIndikator.map((g, i) => [`ngain_indikator_${i + 1}`, bulat(g, 3)])) }; });
  }
  if (jenis === 'angket') return murid.flatMap((m) => {
    const t = semua('SELECT * FROM angket WHERE id_murid = ? AND selesai IS NOT NULL', m.id).filter((x) => dalam(x.selesai)); if (!t.length) return [];
    const [x] = R.rekapAngket([m]), bag = (n, s) => ({ ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`${n}_butir_${i + 1}`, s?.butir[i] ?? null])), ...Object.fromEntries([0, 1, 2, 3].map((i) => [`${n}_dimensi_${i + 1}`, s?.dimensi[i] ?? null])), [`${n}_total`]: s?.total ?? null, [`${n}_kategori`]: s?.kategori ?? null });
    return { ...jati(m), kelas: m.kelas, ...peran(m), kelompok: m.kelompok, ...bag('awal', x.awal), ...bag('akhir', x.akhir), penurunan: x.penurunan };
  });
  tolak(400, 'Jenis ekspor tidak dikenali.');
}
export function keCsv(data, pemisah = ',') {
  if (!data.length) return '﻿';
  const kol = [...new Set(data.flatMap((d) => Object.keys(d)))];
  // Teks berawalan = + - @ diberi tanda petik supaya tidak dijalankan sebagai rumus oleh Excel.
  const sel = (v) => { if (v === null || v === undefined) return ''; let s = typeof v === 'number' ? (pemisah === ';' ? String(v).replace('.', ',') : String(v)) : String(v); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return s.includes(pemisah) || /["\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
  return '﻿' + [kol.join(pemisah), ...data.map((d) => kol.map((k) => sel(d[k])).join(pemisah))].join('\r\n');
}
r('GET', '/api/peneliti/ekspor', PENELITI, ({ kueri, res }) => {
  const tgl = (k, akhir) => { const v = kueri.get(k); if (!v) return undefined; const t = new Date(v + (akhir ? 'T23:59:59.999' : 'T00:00:00')).getTime(); return Number.isNaN(t) ? tolak(400, 'Tanggal tidak valid.') : t; };
  const jenis = kueri.get('jenis'), p = kueri.get('p') || '';
  if (p) cekP(p, PERTEMUAN);
  const data = dataEkspor({ jenis, kelas: kueri.get('kelas') || '', pertemuan: p, dari: tgl('dari'), sampai: tgl('sampai', true), anonim: kueri.get('anonim') !== '0' });
  if (kueri.get('hitung')) return { baris: data.length, kolom: data[0] ? Object.keys(data[0]) : [], contoh: data.slice(0, 5) };
  const json = kueri.get('format') === 'json', nama = `${jenis}${p ? '-' + p : ''}${kueri.get('anonim') !== '0' ? '-anonim' : ''}.${json ? 'json' : 'csv'}`;
  res.writeHead(200, { 'Content-Type': json ? 'application/json; charset=utf-8' : 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${nama}"` });
  res.end(json ? JSON.stringify(data, null, 2) : keCsv(data, kueri.get('pemisah') === 'titikkoma' ? ';' : ','));
});
/* Unduhan CSV untuk guru: kolom berbahasa biasa, satu baris satu data. */
r('GET', '/api/guru/unduh', STAF, ({ u, kueri, res }) => {
  const jenis = kueri.get('jenis'), kelas = kueri.get('kelas') || '', p = kueri.get('p') || '';
  if (!Object.hasOwn(LAPORAN, jenis)) tolak(400, 'Jenis laporan tidak dikenali.');
  if (p) cekP(p, SESI);
  const l = susun(jenis, { kelas, p, tanpaPembanding: u.peran === 'guru' });
  if (kueri.get('hitung')) return { nama: l.nama, kolom: l.kolom, baris: l.baris.length, contoh: l.baris.slice(0, 8).map((b) => b.isi) };
  const csv = keCsv(l.baris.map((b) => Object.fromEntries(l.kolom.map((k, i) => [k, b.isi[i]]))), kueri.get('pemisah') === 'titikkoma' ? ';' : ',');
  const nama = [l.nama, kelas, p && namaPertemuan(p)].filter(Boolean).join(' - ').replace(/[^\w .-]/g, '_');
  res.writeHead(200, { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${nama}.csv"` }); res.end(csv);
});

/* Perbandingan eksperimen dan pembanding: ringkasan deskriptif. Uji statistik dikerjakan di perangkat lunak statistik. */
r('GET', '/api/peneliti/banding', PENELITI, () => {
  const ring = (x) => { const v = x.filter((n) => n !== null && n !== undefined), n = v.length, r = n ? v.reduce((a, b) => a + b, 0) / n : null; return { n, rerata: r, sb: n > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - r) ** 2, 0) / (n - 1)) : null }; };
  return { grup: ['eksperimen', 'pembanding'].map((peran) => {
    const m = semua("SELECT * FROM pengguna WHERE peran = 'murid' AND persetujuan = 'setuju'").filter((x) => D.peranKelas(x.kelas) === peran), t = R.rekapTes(m), q = R.rekapAngket(m);
    const g = ring(t.map((x) => x.g));
    return { peran, kelas: [...new Set(m.map((x) => x.kelas))], n: m.length, pre: ring(t.map((x) => x.pre?.nilai)), post: ring(t.map((x) => x.post?.nilai)), g, kategori: R.kategori(g.rerata), awal: ring(q.map((x) => x.awal?.total)), akhir: ring(q.map((x) => x.akhir?.total)), penurunan: ring(q.map((x) => x.penurunan)),
      log: ['1', '2', '3', '4'].map((p) => { const f = m.filter((x) => satu('SELECT 1 FROM log WHERE id_murid = ? AND pertemuan = ? LIMIT 1', x.id, p)).map((x) => R.rekapFokus(x, p)); return { p, kali: ring(f.map((x) => x.keluar_kali)), menit: ring(f.map((x) => x.keluar_detik / 60)) }; }) };
  }) };
});

/* ---------- Google Sheets ---------- */
r('GET', '/api/peneliti/sheets', PENELITI, () => S.status());
r('POST', '/api/peneliti/sheets', PENELITI, async ({ isi }) => {
  try {
    if (isi.aksi === 'hubungkan') await S.hubungkan(teks(isi.url, 400));
    else if (isi.aksi === 'kirim') { await S.sinkronkan(); }
    else if (isi.aksi === 'ulang') { S.lupakan(); S.sinkronkan(); }
    else if (isi.aksi === 'putuskan') S.putuskan();
    else throw new Error('Perintah tidak dikenali.');
  } catch (e) { tolak(400, e.message); }
  return S.status();
});
r('POST', '/api/peneliti/hapus-data', PENELITI, ({ isi }) => { if (isi.konfirmasi !== 'HAPUS') tolak(400, 'Ketik HAPUS untuk melanjutkan.'); D.hapusDataPenelitian(); S.lupakan(); hadir.clear(); return {}; });

/* ================= pengantar ================= */
export function cari(metode, jalur) { for (const x of rute) { const m = x.metode === metode && x.re.exec(jalur); if (m) return { ...x, a: Object.fromEntries(Object.entries(m.groups || {}).map(([k, v]) => [k, decodeURIComponent(v)])) }; } }
export const penggunaDari = (token) => token ? satu('SELECT p.* FROM login l JOIN pengguna p ON p.id = l.id_pengguna WHERE l.token = ? AND l.dibuat > ?', token, Date.now() - 12 * 36e5) : null;
