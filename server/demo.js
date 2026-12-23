// Mode contoh: basis data terpisah berisi kelas rekaan, hanya bisa dibuka dari laptop ini.
// Akun contoh (bukan akun sungguhan): guru / contoh-guru, peneliti / contoh-peneliti,
// murid kelas eksperimen IX Fraxinetum: alya, bagas, citra, damar, eka, fikri, gita, hafiz, intan, joko, kirana, lutfi.
// murid kelas pembanding IX Seljuk: mira, nanda, oki, putri, rafa, salsa. PIN semua murid: 123456
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rmSync, mkdirSync } from 'node:fs';

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
mkdirSync(DATA, { recursive: true });
for (const e of ['', '-wal', '-shm']) rmSync(join(DATA, 'contoh.db' + e), { force: true });
rmSync(join(DATA, 'unggahan-demo'), { recursive: true, force: true });
process.env.EMODUL_DB = join(DATA, 'contoh.db'); process.env.EMODUL_DEMO = '1'; process.env.HOST ||= '127.0.0.1';

const D = await import('./db.js'), K = await import('./konten.js');
let benih = 7; const acak = (a, b) => { benih = (benih * 16807) % 2147483647; return a + benih % (b - a + 1); };
const guru = D.buatPengguna({ nama: 'Guru Contoh', username: 'guru', sandi: 'contoh-guru', peran: 'guru' });
D.buatPengguna({ nama: 'Peneliti Contoh', username: 'peneliti', sandi: 'contoh-peneliti', peran: 'peneliti' });
const EKS = 'IX Fraxinetum', PEM = 'IX Seljuk';
const murid = [['Alya Contoh', 'alya'], ['Bagas Contoh', 'bagas'], ['Citra Contoh', 'citra'], ['Damar Contoh', 'damar'], ['Eka Contoh', 'eka'], ['Fikri Contoh', 'fikri'], ['Gita Contoh', 'gita'], ['Hafiz Contoh', 'hafiz'], ['Intan Contoh', 'intan'], ['Joko Contoh', 'joko'], ['Kirana Contoh', 'kirana'], ['Lutfi Contoh', 'lutfi']].map(([nama, username], i) =>
  D.satu('SELECT * FROM pengguna WHERE id = ?', D.buatPengguna({ nama, username, sandi: '123456', peran: 'murid', kelas: EKS, kelompok: String(1 + Math.floor(i / 4)), persetujuan: i === 11 ? 'belum' : 'setuju' })));
const pembanding = [['Mira Contoh', 'mira'], ['Nanda Contoh', 'nanda'], ['Oki Contoh', 'oki'], ['Putri Contoh', 'putri'], ['Rafa Contoh', 'rafa'], ['Salsa Contoh', 'salsa']].map(([nama, username], i) =>
  D.satu('SELECT * FROM pengguna WHERE id = ?', D.buatPengguna({ nama, username, sandi: '123456', peran: 'murid', kelas: PEM, kelompok: String(1 + Math.floor(i / 3)), persetujuan: 'setuju' })));
D.jalan('INSERT INTO kelas VALUES (?,?), (?,?)', EKS, 'eksperimen', PEM, 'pembanding');
const HARI = 864e5, tulis = (m, milik, p, o, w) => { for (const [k, v] of Object.entries(o)) D.tulisJawaban(D.pemilikDari(m, milik), p, k, v, m.id, w); };

const ISIAN = {
  1: { dugaan: 'Mungkin ada pemanis selain gula.', dugaan2: 'Dari pewarna yang ditambahkan.', dugaan3: 'Belum tentu, tergantung jumlah dan jenisnya.', analisis1: 'Minuman serbuk, karena ada tiga zat sintetis di Tabel 1.', analisis2: 'Natrium benzoat supaya awet. Tanpa itu produk lebih cepat rusak.', analisis3: 'Sukralosa dan asesulfam-K memberi rasa manis, biru berlian FCF memberi warna biru.', analisis4: 'Tidak setuju. Yang menentukan adalah jenis, jumlah, dan izinnya.', banding: 'Dugaanku tentang pemanis benar. Yang berubah: sintetis tidak selalu berbahaya.', refleksi1: 'Membaca komposisi sebelum membeli.' },
  2: { dugaan: 'Kasus D, karena baunya menyengat. Perlu diuji untuk memastikan.', adi1: '11 × 45 = 495 mg per hari.', adi2: '3 × 200 = 600 mg, melebihi batas aman.', adi3: 'Dua botol. Tetap perlu mempertimbangkan sumber lain.', adi4: '11 × 48 = 528 mg per hari.', analisis1: 'Hasil laboratorium, karena mengukur zatnya langsung.', analisis2: 'Tidak cukup. Bakso bisa kenyal karena bahan lain.', analisis3: 'Siklamat diizinkan dengan batas, rhodamin B dilarang.', keterbatasan: 'Hanya indikasi awal. Perlu uji laboratorium.', banding: 'Ternyata beberapa kasus sama-sama berbahaya.' }
};
/** Memainkan satu pertemuan lengkap lewat fungsi log yang sama dengan server sungguhan. */
function pertemuan(p, mulai, daftar = murid, kelas = EKS) {
  const alok = K.alokasi(p), fitur = kelas === EKS; let akhir = mulai;
  for (const m of daftar) {
    let w = mulai + acak(5, 90) * 1000;
    D.jalan('INSERT INTO kemajuan (id_murid, pertemuan, layar, layar_maks, mulai, terakhir, selesai) VALUES (?,?,5,5,?,?,?)', m.id, p, w, w, w);
    for (let l = 0; l < 6; l++) {
      D.catat(m, p, l, 'masuk_layar', { waktu: w });
      const lamaLayar = alok[l] * 60 + acak(-100, 130), n = acak(0, 5) > (fitur ? 3 : 2) ? 1 : 0; let t = w + 40000;
      if (n) { D.catat(m, p, l, 'keluar_halaman', { waktu: t }); t += acak(12, 85) * 1000; D.catat(m, p, l, 'kembali_halaman', { waktu: t }); t += 5000; }
      if (l === 3) { D.catat(m, p, l, 'buka_kartu_info', { waktu: t, ket: p === '2' ? 'Kartu Info 2' : 'Kartu Info 1' }); t += acak(60, 220) * 1000; D.catat(m, p, l, 'tutup_kartu_info', { waktu: t }); if (acak(0, 2) === 0) { D.catat(m, p, l, 'idle_mulai', { waktu: t }); t += acak(125, 260) * 1000; D.catat(m, p, l, 'idle_selesai', { waktu: t }); } }
      if (l === 1 || l === 3) { const c = K.checkpointDi(p, l), tepat = acak(0, 3) > 0, salah = Object.keys(c.opsi).find((k) => k !== c.kunci); t += 4000; D.catat(m, p, l, 'checkpoint', { waktu: t, ket: `percobaan 1: ${tepat ? c.kunci : salah} (${tepat ? 'benar' : 'salah'})` }); if (!tepat) D.catat(m, p, l, 'checkpoint', { waktu: t + 9000, ket: `percobaan 2: ${c.kunci} (benar)` }); D.jalan('INSERT INTO checkpoint VALUES (?,?,?,?,?,?,1)', m.id, p, l, tepat ? c.kunci : salah, +tepat, tepat ? 1 : 2); }
      w = Math.max(w + lamaLayar * 1000, t + 10000); D.catat(m, p, l, 'keluar_layar', { waktu: w });
      if (fitur && (l === 3 || l === 4)) { D.catat(m, p, l, 'jeda_terstruktur', { waktu: w, ket: 'mulai' }); w += 62000; D.catat(m, p, l, 'jeda_terstruktur', { waktu: w, ket: 'selesai', durasi: 62 }); }
    }
    tulis(m, 'murid', p, { ...ISIAN[p], ...(fitur ? { 'refleksi.skor': acak(2, 5), 'refleksi.gangguan': [['teman', 'notifikasi', 'tidak ada', 'tab atau aplikasi lain'][acak(0, 3)]], 'refleksi.tanggapan': 'Cukup sesuai dengan perkiraanku.', 'refleksi.rencana': 'Menutup tab lain sebelum mulai.' } : {}) }, w);
    D.jalan('UPDATE kemajuan SET selesai = ?, terakhir = ? WHERE id_murid = ? AND pertemuan = ?', w, w, m.id, p); akhir = Math.max(akhir, w);
  }
  D.jalan('INSERT INTO sesi VALUES (?,?,0,?,?)', kelas, p, mulai, akhir);
}
const awal = new Date(Date.now() - 14 * HARI).setHours(8, 0, 0, 0);
D.transaksi(() => {
  D.jalan('UPDATE pengguna SET paham_privasi = 1 WHERE username != ?', 'alya');
  pertemuan('1', awal + 2 * HARI); pertemuan('2', awal + 7 * HARI); pertemuan('1', awal + 3 * HARI, pembanding, PEM); pertemuan('2', awal + 8 * HARI, pembanding, PEM);
  const bahan = [['Tartrazin', '102', 'Pewarna', 'Memberi warna kuning', 'Sintetis'], ['Natrium benzoat', '211', 'Pengawet', 'Menghambat mikroba', 'Sintetis'], ['Aspartam', '951', 'Pemanis', 'Memberi rasa manis', 'Sintetis'], ['Asam sitrat', '330', 'Pengatur keasaman', 'Memberi rasa asam', 'Alami'], ['MSG', '621', 'Penguat rasa', 'Memperkuat rasa gurih', 'Sintetis'], ['Biru berlian FCF', '133', 'Pewarna', 'Memberi warna biru', 'Sintetis'], ['Siklamat', '952', 'Pemanis', 'Memberi rasa manis', 'Sintetis']];
  for (let k = 0; k < 3; k++) {
    const m = murid[k * 4], w = awal + 2 * HARI + 36e5;
    const o = { pertanyaan: 'Golongan zat aditif apa yang paling banyak dipakai di jajanan kami?' };
    ['Minuman serbuk', 'Keripik pedas', 'Permen buah'].forEach((n, i) => { o[`produk.r${i}._`] = i + 1; o[`produk.r${i}.nama`] = n; });
    bahan.slice(0, 5 + k).forEach((b, i) => { o[`tabel1.r${i}._`] = i + 1; o[`tabel1.r${i}.produk`] = 'r' + [0, 0, 2, 2, 1, 0, 0][i]; ['nama', 'ins', 'golongan', 'fungsi', 'asal'].forEach((s, j) => { o[`tabel1.r${i}.${s}`] = b[j]; }); });
    tulis(m, 'kelompok', '1', o, w);
    tulis(m, 'kelompok', '2', { kasus: ['A. Bakso', 'B. Minuman jeruk', 'D. Tahu'][k], 'laporan.produk': ['Bakso', 'Minuman jeruk', 'Tahu'][k], 'laporan.bukti1': 'Kertas kunyit pada sampel dibandingkan dengan kedua kontrol.', 'laporan.bukti2': 'Data laboratorium untuk kasus kami.', 'laporan.keputusan': ['Tidak layak', 'Layak dengan batasan', 'Tidak layak'][k], 'laporan.alasan': 'Kedua bukti menunjukkan arah yang sama.', 'laporan.saran': 'Periksa label dan izin edar sebelum membeli.', pertanyaan: 'Apakah produk kami layak dimakan?', bukti: 'Hasil uji, data laboratorium, dan hitungan ADI.' }, w + 5 * HARI);
    for (const p of ['1', '2']) for (const r of K.dok('rubrik')[p].kriteria) if (r.untuk === 'kelompok') D.jalan('INSERT INTO nilai VALUES (?,?,?,?,?,?)', D.pemilikKelompok(m), p, r.id, acak(2, 3), guru, w); else for (const x of murid.slice(k * 4, k * 4 + 4)) D.jalan('INSERT INTO nilai VALUES (?,?,?,?,?,?)', D.pemilikMurid(x), p, r.id, acak(1, 3), guru, w);
  }
  const jawab = ['Perlu dilihat bahan lain dan jumlah yang dikonsumsi, bukan hanya klaim di kemasan.', 'Harus ada pembanding supaya hasilnya bisa dipercaya.', 'Sampelnya sedikit, jadi belum bisa berlaku untuk semua.'];
  for (const [j, dasar, geser] of [['PRE', 1, 0], ['POST', 2, 10 * HARI]]) for (const [daftar, kelas] of [[murid, EKS], [pembanding, PEM]]) {
    for (const m of daftar) { const w = awal + geser; D.jalan('INSERT INTO tes VALUES (?,?,?,?,?)', m.id, j, j === 'PRE' ? 'A' : 'B', w, w + 62 * 60000); for (const n of K.butirTes()) { D.tulisJawaban(D.pemilikMurid(m), j, 's' + n, jawab[(n + m.id) % 3], m.id, w); D.jalan('INSERT INTO skor VALUES (?,?,?,1,?,?,?)', m.id, j, n, Math.min(4, dasar - (kelas === PEM && j === 'POST' ? acak(0, 1) : 0) + acak(0, 2)), guru, w + HARI); } }
    D.jalan('INSERT INTO sesi VALUES (?,?,0,?,?)', kelas, j, awal + geser, awal + geser + 80 * 60000);
  }
  // Angket digital distraction awal dan akhir. Skor kelas eksperimen turun lebih banyak (data rekaan).
  for (const [j, geser] of [['AWAL', -HARI / 2], ['AKHIR', 10 * HARI + 36e5]]) for (const [daftar, kelas] of [[murid, EKS], [pembanding, PEM]]) {
    for (const m of daftar) { const w = awal + geser; D.jalan('INSERT INTO angket VALUES (?,?,?,?)', m.id, j, w, w + 6e5); for (let n = 1; n <= 16; n++) D.tulisJawaban(D.pemilikMurid(m), j, 'a' + n, Math.max(1, Math.min(4, 2 + acak(0, 2) - (j === 'AKHIR' ? (kelas === EKS ? acak(0, 2) : acak(0, 1)) : 0))), m.id, w); }
    D.jalan('INSERT INTO sesi VALUES (?,?,0,?,?)', kelas, j, awal + geser, awal + geser + 9e5);
  }
  for (const kelas of [EKS, PEM]) { D.jalan('INSERT INTO sesi VALUES (?,?,1,?,NULL)', kelas, '3', Date.now()); D.jalan('INSERT INTO sesi VALUES (?,?,1,NULL,NULL)', kelas, '4'); }
});
D.jalan("UPDATE sesi SET terbuka = 1 WHERE pertemuan = '1'");
console.log('Mode contoh. Akun contoh tertulis di bagian atas berkas server/demo.js.');
await import('./index.js');
