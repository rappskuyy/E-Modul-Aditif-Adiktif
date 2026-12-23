import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';

process.env.EMODUL_DB = ':memory:'; process.env.EMODUL_UJI_SHEETS = '1'; process.env.HOST = '127.0.0.1'; process.env.PORT = '0';
process.env.PORT = String(34000 + process.pid % 2000);
const { server } = await import('../server/index.js');
const D = await import('../server/db.js'), K = await import('../server/konten.js'), R = await import('../server/rekap.js'), A = await import('../server/api.js');
if (!server.listening) await once(server, 'listening');
const dasar = `http://127.0.0.1:${server.address().port}`;
const sebagai = (kue = '') => async (metode, jalur, isi) => {
  const r = await fetch(dasar + '/api' + jalur, { method: metode, headers: { cookie: kue, ...(isi instanceof Buffer ? {} : { 'content-type': 'application/json' }) }, body: isi === undefined ? undefined : isi instanceof Buffer ? isi : JSON.stringify(isi) });
  const t = await r.text(); let d; try { d = JSON.parse(t); } catch { d = t; }
  return { s: r.status, d, kue: r.headers.get('set-cookie')?.split(';')[0] };
};
const masuk = async (username, sandi) => sebagai((await sebagai()('POST', '/masuk', { username, sandi })).kue);
let pen, guru, akun, m1, m2, m5;
before(async () => {
  const r = await sebagai()('POST', '/siapkan', { nama: 'Peneliti Uji', username: 'penelitiuji', sandi: 'sandi-uji-1' });
  assert.equal(r.s, 200); pen = sebagai(r.kue);
  assert.equal((await sebagai()('POST', '/siapkan', { nama: 'X', username: 'xxx', sandi: 'sandi-uji-1' })).s, 409);
  await pen('POST', '/peneliti/staf', { nama: 'Guru Uji', username: 'guruuji', sandi: 'sandi-uji-2', peran: 'guru' }); guru = await masuk('guruuji', 'sandi-uji-2');
  akun = (await guru('POST', '/guru/impor', { teks: 'Nama,Kelas,Kelompok\nUji Satu,IX A,1\nUji Dua;IX A;1\nUji Tiga\tIX A\t2\nUji Empat,IX A,2\nUji Lima,IX B,1\n,IX A,1\nUji Satu,IX A,1' })).d;
  assert.equal(akun.hasil.length, 5); assert.equal(akun.lewat.length, 2);
  m1 = await masuk(akun.hasil[0].username, akun.hasil[0].pin); m2 = await masuk(akun.hasil[1].username, akun.hasil[1].pin); m5 = await masuk(akun.hasil[2].username, akun.hasil[2].pin);
});
after(() => server.close());
/** Menandai LKPD selesai langsung di basis data, untuk menyiapkan urutan. */
const tuntas = (n, ...ps) => ps.forEach((p) => D.jalan('INSERT INTO kemajuan (id_murid, pertemuan, layar, layar_maks, mulai, terakhir, selesai) VALUES (?,?,5,5,1,1,1) ON CONFLICT (id_murid, pertemuan) DO UPDATE SET selesai = 1', id(n).id, p));
const batal = (n, ...ps) => ps.forEach((p) => D.jalan('UPDATE kemajuan SET selesai = NULL WHERE id_murid = ? AND pertemuan = ?', id(n).id, p));
const id = (n) => D.satu('SELECT * FROM pengguna WHERE nama = ?', n);

test('hak akses tiap peran', async () => {
  for (const j of ['/guru/kelas', '/guru/langsung?kelas=IX%20A&p=1', '/peneliti/pengaturan', '/peneliti/ekspor?jenis=log']) assert.equal((await m1('GET', j)).s, 403, j);
  for (const j of ['/peneliti/pengaturan', '/peneliti/ekspor?jenis=log', '/peneliti/naskah/lkpd1']) assert.equal((await guru('GET', j)).s, 403, j);
  assert.equal((await sebagai()('GET', '/beranda')).s, 401);
});

test('LKPD tertutup sampai guru membuka, dan LKPD 1 butuh halaman penjelasan', async () => {
  assert.equal((await m1('GET', '/lkpd/1')).s, 423);
  assert.equal((await guru('POST', '/guru/sesi', { kelas: 'IX A', pertemuan: '1', aksi: 'mulai' })).s, 409);
  for (const k of ['IX A', 'IX B']) assert.equal((await guru('POST', '/guru/peran-kelas', { kelas: k, peran: 'eksperimen' })).s, 200);
  await guru('POST', '/guru/sesi', { kelas: 'IX A', pertemuan: '1', aksi: 'mulai' });
  assert.equal((await m1('GET', '/lkpd/1')).s, 428);
  for (const m of [m1, m2, m5]) { await m('POST', '/paham', {}); assert.equal((await m('GET', '/lkpd/1')).s, 200); }
});

test('kunci checkpoint tidak pernah dikirim, jawaban pertama dan percobaan tercatat', async () => {
  const t = JSON.stringify((await m1('GET', '/lkpd/1')).d.naskah); assert.ok(!t.includes('"kunci"'));
  assert.deepEqual((await m1('POST', '/lkpd/1/checkpoint', { layar: 1, pilih: 'a' })).d.benar, false);
  assert.equal((await m1('POST', '/lkpd/1/checkpoint', { layar: 1, pilih: 'b' })).d.benar, true);
  assert.deepEqual({ ...D.satu('SELECT jawaban_pertama j, benar_pertama b, percobaan p, lulus l FROM checkpoint WHERE id_murid = ?', id('Uji Satu').id) }, { j: 'a', b: 0, p: 2, l: 1 });
});

test('kunci checkpoint sesuai spesifikasi', () => {
  assert.deepEqual([[1, 1], [1, 3], [2, 3], [3, 3], [4, 3]].map(([p, l]) => K.checkpointDi(p, l).kunci), ['b', 'c', 'b', 'b', 'b']);
  for (const p of [1, 2, 3, 4]) { assert.equal(K.lkpd(p).layar.length, 6); assert.deepEqual([0, 1, 2, 3, 4, 5].filter((l) => K.checkpointDi(p, l)), [1, 3]); }
});

test('isian kelompok dibagi ke anggota, isian pribadi tidak', async () => {
  assert.equal((await m1('POST', '/lkpd/1/simpan', { isi: { 'tabel1.r1._': 1, 'tabel1.r1.nama': 'Tartrazin', dugaan: 'rahasia' } })).s, 200);
  await m2('POST', '/lkpd/1/simpan', { isi: { 'tabel1.r1.golongan': 'Pewarna' } });
  const j = (await m2('GET', '/lkpd/1')).d.jawaban; assert.equal(j.kelompok['tabel1.r1.nama'], 'Tartrazin'); assert.equal(j.kelompok['tabel1.r1.golongan'], 'Pewarna'); assert.equal(j.murid.dugaan, undefined);
  assert.equal((await m5('GET', '/lkpd/1')).d.jawaban.kelompok['tabel1.r1.nama'], undefined);
  assert.equal((await m1('POST', '/lkpd/1/simpan', { isi: { 'refleksi.skor': 5 } })).s, 400);
});

test('log: jam server, pasangan durasi, berizin terpisah, dan kiriman ulang tidak ganda', async () => {
  const u = id('Uji Satu'), kirim = (p) => m1('POST', '/peristiwa', { peristiwa: p });
  const e = [{ cid: 'a1', p: '1', layar: 0, jenis: 'keluar_halaman', umur: 80000 }, { cid: 'a2', p: '1', layar: 0, jenis: 'kembali_halaman', umur: 0 }];
  await kirim(e); await kirim(e);
  await kirim([{ cid: 'b1', p: '1', layar: 0, jenis: 'keluar_berizin', umur: 30000, ket: 'Badan POM' }, { cid: 'b2', p: '1', layar: 0, jenis: 'kembali_halaman', umur: 10000 }, { cid: 'c1', p: '1', layar: 0, jenis: 'idle_mulai', umur: 120000 }, { cid: 'c2', p: '1', layar: 0, jenis: 'idle_selesai', umur: 0 }, { cid: 'x', p: '1', layar: 0, jenis: 'checkpoint', umur: 0 }]);
  const f = R.rekapFokus(u, '1');
  assert.deepEqual([f.keluar_kali, f.keluar_detik, f.berizin_kali, f.berizin_detik, f.idle_kali, f.idle_detik], [1, 80, 1, 20, 1, 120]);
  assert.ok(Math.abs(D.satu("SELECT waktu_mulai w FROM log WHERE cid LIKE '%:a2'").w - Date.now()) < 3000);
});

test('log tidak bisa diubah atau dihapus', () => {
  assert.throws(() => D.jalan('UPDATE log SET durasi_detik = 0'), /tidak boleh diubah/); assert.throws(() => D.jalan('DELETE FROM log'), /tidak boleh dihapus/);
});

test('data fokus baru terlihat setelah murid menilai dirinya, dan penilaian terkunci', async () => {
  assert.equal((await m1('GET', '/fokus')).d.fokus[0].data, null);
  assert.equal((await m1('POST', '/lkpd/1/refleksi', { skor: 3, gangguan: ['teman'] })).d.data.keluar_kali, 1);
  await m1('POST', '/lkpd/1/refleksi', { skor: 5, gangguan: ['gim'] });
  assert.equal((await m1('GET', '/fokus')).d.fokus[0].data.refleksi_skor, 3);
});

test('jigsaw: hanya bidang sendiri yang bisa diisi, semua bisa membaca', async () => {
  await guru('POST', '/guru/sesi', { kelas: 'IX A', pertemuan: '3', aksi: 'mulai' });
  assert.equal((await m1('GET', '/lkpd/3')).s, 423); tuntas('Uji Satu', '1', '2'); tuntas('Uji Tiga', '1', '2'); assert.equal((await m1('GET', '/lkpd/3')).s, 200);
  await m1('POST', '/lkpd/3/simpan', { isi: { bidang: 'A. Nikotin' } });
  assert.equal((await m1('POST', '/lkpd/3/simpan', { isi: { 'rantai.A.masuk': 'Dihirup' } })).s, 200); assert.equal((await m1('POST', '/lkpd/3/simpan', { isi: { 'rantai.B.masuk': 'x' } })).s, 403);
  assert.equal((await m5('GET', '/lkpd/3')).d.jawaban.ahli['rantai.A.masuk'], 'Dihirup'); batal('Uji Satu', '1', '2'); batal('Uji Tiga', '1', '2');
});

test('unggahan: jenis diperiksa dan kelompok lain tidak bisa membuka', async () => {
  const png = Buffer.from('89504e470d0a1a0a00', 'hex');
  assert.equal((await m1('POST', '/unggah?p=1&kolom=produk.r1.foto&nama=a.png', Buffer.from('<svg onload=alert(1)>'))).s, 415);
  const b = (await m1('POST', '/unggah?p=1&kolom=produk.r1.foto&nama=a.png', png)).d.nilai.berkas;
  assert.equal((await m2('GET', '/berkas/' + b)).s, 200); assert.equal((await m5('GET', '/berkas/' + b)).s, 404);
});

test('tes: susunan soal, tanpa kunci, bentuk A dan B, waktu habis mengunci jawaban', async () => {
  const t = K.dok('tes');
  for (const b of ['A', 'B']) { const s = t.bentuk[b]; assert.equal(s.length, 15); for (const i of [1, 2, 3, 4, 5]) assert.equal(s.filter((q) => q.indikator === i).length, 3); assert.deepEqual(['C4', 'C5', 'C6'].map((l) => s.filter((q) => q.level === l).length), [8, 5, 2]); assert.deepEqual(s.map((q, i) => q.tabel ? i + 1 : 0).filter(Boolean), [5, 8]); }
  for (const j of ['PRE', 'POST']) { await guru('POST', '/guru/sesi', { kelas: 'IX A', pertemuan: j, aksi: 'buka' }); await m1('POST', `/tes/${j}/mulai`, {}); }
  const d = (await m1('GET', '/tes/PRE')).d; assert.equal(d.soal.length, 10); assert.deepEqual(d.soal.map((q) => q.n), [1, 2, 4, 5, 7, 9, 10, 11, 14, 15]); assert.ok(!/kunci|indikator|"level"/.test(JSON.stringify(d))); assert.ok(d.sisa <= 80 * 60000 && d.sisa > 79 * 60000);
  assert.equal((await m1('POST', '/tes/PRE/simpan', { isi: { s1: 'jawab' }, nomor: 1 })).s, 200);
  assert.equal((await guru('POST', '/guru/skor', { id: id('Uji Satu').id, jenis: 'PRE', nomor: 1, skor: 2 })).s, 409);
  D.jalan("UPDATE tes SET mulai = mulai - 5000000 WHERE jenis = 'PRE'"); assert.equal((await m1('POST', '/tes/PRE/simpan', { isi: { s1: 'terlambat' }, nomor: 1 })).s, 423);
  await m1('POST', '/tes/POST/kumpul', {}); assert.equal((await guru('POST', '/guru/bentuk', { jenis: 'POST', bentuk: 'A' })).s, 409);
});

test('skor, nilai, N-gain, kategori, dan reliabilitas', async () => {
  const u = id('Uji Satu').id;
  assert.equal((await guru('POST', '/guru/skor', { id: u, jenis: 'PRE', nomor: 3, skor: 1 })).s, 400);
  for (const n of K.butirTes()) { await guru('POST', '/guru/skor', { id: u, jenis: 'PRE', nomor: n, skor: 1 }); await guru('POST', '/guru/skor', { id: u, jenis: 'POST', nomor: n, skor: 3 }); }
  const r = (await guru('GET', '/guru/rekap-tes?kelas=IX%20A')).d.murid.find((m) => m.id === u);
  assert.equal(r.pre.total, 10); assert.equal(r.pre.nilai, 25); assert.equal(r.post.total, 30); assert.equal(r.post.indikator[0], 6); assert.ok(Math.abs(r.g - 20 / 30) < 1e-9); assert.equal(r.kategori, 'sedang');
  assert.deepEqual([0.7, 0.3, 0.29].map(R.kategori), ['tinggi', 'sedang', 'rendah']); assert.equal(R.ngain(60, 60, 60), null);
  assert.equal(R.reliabilitas([[0, 0], [2, 2], [4, 4]]).kappa, 1); assert.equal((await guru('POST', '/guru/skor', { id: u, jenis: 'PRE', nomor: 1, skor: 2, penilai: 2 })).s, 403);
});

test('ekspor: hanya yang setuju, kode anonim konsisten, skema log sesuai, rumus Excel dinetralkan', async () => {
  assert.equal(A.dataEkspor({ jenis: 'log' }).length, 0);
  await guru('POST', `/guru/murid/${id('Uji Satu').id}`, { persetujuan: 'setuju' });
  const log = A.dataEkspor({ jenis: 'log' }), tes = A.dataEkspor({ jenis: 'tes' }), fokus = A.dataEkspor({ jenis: 'fokus' }), jw = A.dataEkspor({ jenis: 'jawaban' });
  assert.deepEqual(Object.keys(log[0]), ['id_murid', 'kelas', 'kelompok', 'pertemuan', 'layar', 'jenis_peristiwa', 'waktu_mulai', 'durasi_detik', 'keterangan']);
  assert.equal(new Set([...log, ...tes, ...fokus].map((x) => x.id_murid)).size, 1); assert.ok(!JSON.stringify([log, tes, fokus, jw]).includes('Uji Satu')); assert.ok(log.some((l) => l.pertemuan === 'LKPD 1'));
  assert.ok(!jw.some((j) => j.kolom === 'tabel1.r1.golongan')); // diisi murid tanpa persetujuan
  assert.equal(A.dataEkspor({ jenis: 'log', kelas: 'IX B' }).length, 0); assert.equal(A.dataEkspor({ jenis: 'log', sampai: 1 }).length, 0);
  assert.ok(A.keCsv([{ a: '=1+1', b: 'x,"y"' }]).endsWith('\'=1+1,"x,""y"""'));
  const c = await pen('GET', '/peneliti/ekspor?jenis=log&format=csv'); assert.equal(c.s, 200); assert.equal((await pen('GET', '/peneliti/ekspor?jenis=fokus&format=json')).d[0].id_murid, log[0].id_murid);
});

test('parameter divalidasi dan naskah hanya boleh berubah teksnya', async () => {
  assert.equal((await pen('POST', '/peneliti/pengaturan', { idle_detik: 1 })).s, 400); assert.equal((await pen('POST', '/peneliti/pengaturan', { idle_detik: 90 })).s, 200); assert.equal((await m1('GET', '/lkpd/1')).d.pengaturan.idle, 90);
  const n = (await pen('GET', '/peneliti/naskah/lkpd1')).d.isi; n.judul = 'Judul Baru'; assert.equal((await pen('POST', '/peneliti/naskah/lkpd1', { isi: n, status: 'final' })).s, 200); assert.equal(K.lkpd(1).judul, 'Judul Baru');
  n.layar.pop(); assert.equal((await pen('POST', '/peneliti/naskah/lkpd1', { isi: n })).s, 400);
});

test('sesi diakhiri menutup peristiwa yang menggantung dan mengunci isian', async () => {
  await m2('POST', '/peristiwa', { peristiwa: [{ cid: 'z1', p: '1', layar: 0, jenis: 'keluar_halaman', umur: 5000 }] });
  await guru('POST', '/guru/sesi', { kelas: 'IX A', pertemuan: '1', aksi: 'akhiri' }); const u = id('Uji Dua');
  assert.equal(D.terbukaUntuk(u.id, '1', 'kembali_halaman'), undefined); assert.equal(D.terbukaUntuk(u.id, '1', 'keluar_layar'), undefined); assert.equal((await m2('POST', '/lkpd/1/simpan', { isi: { dugaan: 'x' } })).s, 423);
});

test('komentar karya kelompok lain dan kartu komitmen PDF', async () => {
  await guru('POST', '/guru/sesi', { kelas: 'IX A', pertemuan: '4', aksi: 'mulai' }); for (const n of ['Uji Satu', 'Uji Tiga']) tuntas(n, '1', '2', '3'); await m1('GET', '/lkpd/4'); await m5('GET', '/lkpd/4'); await m5('POST', '/lkpd/4/simpan', { isi: { dilema: 'Dilema 1: Dimas', 'karya.s1': 'Nggak, makasih.' } });
  const g = (await m1('GET', '/lkpd/4/galeri')).d.karya; assert.equal(g.length, 1); assert.equal(g[0].kelompok, '2');
  assert.equal((await m1('POST', '/lkpd/4/komentar', { kelompok: '1', teks: 'a', skor: [1, 2, 3] })).s, 400); assert.equal((await m1('POST', '/lkpd/4/komentar', { kelompok: '2', teks: 'Bagus', skor: [1, 2, 4] })).s, 400); assert.equal((await m1('POST', '/lkpd/4/komentar', { kelompok: '2', teks: 'Bagus', skor: [3, 2, 3] })).s, 200);
  assert.equal((await m5('GET', '/lkpd/4/galeri')).d.untukKami[0].dari, '1'); assert.ok(String((await m1('GET', '/komitmen.pdf')).d).startsWith('%PDF'));
});

test('LKPD terkunci berurutan dan yang selesai hanya bisa dibaca', async () => {
  const a = (await guru('POST', '/guru/impor', { teks: 'Uji Enam,IX C,1' })).d.hasil[0], m = await masuk(a.username, a.pin);
  await guru('POST', '/guru/peran-kelas', { kelas: 'IX C', peran: 'eksperimen' });
  for (const p of ['1', '2']) await guru('POST', '/guru/sesi', { kelas: 'IX C', pertemuan: p, aksi: 'mulai' });
  await m('POST', '/paham', {}); await m('GET', '/lkpd/1');
  const l = (await m('GET', '/beranda')).d.lkpd; assert.deepEqual(l.map((x) => x.syarat), [null, 1, 2, 3]);
  for (const x of [await m('GET', '/lkpd/2'), await m('POST', '/lkpd/2/simpan', { isi: { dugaan: 'x' } }), await m('POST', '/lkpd/2/checkpoint', { layar: 1, pilih: 'b' })]) assert.equal(x.s, 423);
  await m('POST', '/lkpd/1/simpan', { isi: { dugaan: 'asli' } }); await m('POST', '/lkpd/1/checkpoint', { layar: 1, pilih: 'b' }); await m('POST', '/lkpd/1/checkpoint', { layar: 3, pilih: 'c' });
  await m('POST', '/lkpd/1/refleksi', { skor: 4, gangguan: ['tidak ada'] }); assert.equal((await m('POST', '/lkpd/1/selesai', {})).s, 200);
  assert.equal((await m('GET', '/lkpd/2')).s, 200);
  await guru('POST', '/guru/sesi', { kelas: 'IX C', pertemuan: '1', aksi: 'tutup' });
  const b = await m('GET', '/lkpd/1'); assert.equal(b.s, 200); assert.equal(b.d.kemajuan.selesai, true); assert.equal(b.d.jawaban.murid.dugaan, 'asli');
  assert.equal((await m('POST', '/lkpd/1/refleksi', {})).d.data.refleksi_skor, 4);
  for (const x of [await m('POST', '/lkpd/1/simpan', { isi: { dugaan: 'diubah' } }), await m('POST', '/lkpd/1/tanggapan', { teks: 'x' }), await m('POST', '/unggah?p=1&kolom=produk.r1.foto&nama=a.png', Buffer.from('89504e470d0a1a0a00', 'hex'))]) assert.equal(x.s, 409);
  assert.equal((await m('GET', '/lkpd/1')).d.jawaban.murid.dugaan, 'asli');
});

test('simpulan kelompok sudah tidak ada dan rubrik berjumlah 21', async () => {
  assert.ok(![...K.blokDari(K.lkpd(1))].some(({ b }) => b.t === 'rumpang' || /simpulan/i.test(b.label || '')));
  const u = id('Uji Satu'); for (const p of ['1', '2', '3', '4']) assert.equal(K.dok('rubrik')[p].kriteria.length, 7);
  for (const k of K.dok('rubrik')['1'].kriteria) assert.equal((await guru('POST', '/guru/nilai', { p: '1', pemilik: k.untuk === 'murid' ? `m:${u.id}` : 'k:IX A|1', kriteria: k.id, skor: 2 })).s, 200);
  assert.deepEqual([R.nilaiLkpd(u, '1').total, Math.round(R.nilaiLkpd(u, '1').nilai)], [14, 67]); assert.equal((await guru('POST', '/guru/nilai', { p: '1', pemilik: `m:${u.id}`, kriteria: 'r2', skor: 4 })).s, 400);
});

test('CSV guru: judul kolom jelas, satu baris satu data, tanpa baris baru di dalam sel', async () => {
  D.tulisJawaban(D.pemilikMurid(id('Uji Satu')), '1', 'analisis1', 'baris satu\nbaris "dua", lanjut', id('Uji Satu').id);
  for (const j of ['rekap', 'jawaban', 'nilai', 'tes', 'jawabantes', 'fokus']) {
    const c = (await guru('GET', `/guru/unduh?jenis=${j}&kelas=IX%20A`)).d.replace(/^\uFEFF/, '').split('\r\n'), n = c[0].split(',').length;
    assert.ok(c.length > 1, j); assert.ok(c[0].includes('Nama,Kelas,Kelompok'), j);
    for (const b of c) assert.equal(b.replace(/"(?:[^"]|"")*"/g, 'x').split(',').length, n, j + ': ' + b);
  }
  const jw = (await guru('GET', '/guru/unduh?jenis=jawaban&kelas=IX%20A&p=1')).d; assert.ok(jw.includes('"baris satu / baris ""dua"", lanjut"')); assert.ok(!/tabel1\.|\._/.test(jw)); assert.ok(jw.includes('Nama bahan: Tartrazin'));
  assert.ok((await guru('GET', '/guru/unduh?jenis=rekap&kelas=IX%20A&pemisah=titikkoma')).d.includes('66,7')); assert.equal((await m1('GET', '/guru/unduh?jenis=rekap')).s, 403); assert.equal((await guru('GET', '/guru/unduh?jenis=log')).s, 400);
});

/** Tiruan kecil Google Sheets: cukup untuk menjalankan server/google-sheets.gs yang asli. */
function sheetsTiruan(naskah) {
  const buku = {};
  const lembar = (nama) => { const d = []; let kolom = 26; return { d, getMaxColumns: () => kolom, insertColumnsAfter: (_, n) => { kolom += n; }, getLastRow: () => d.length, getMaxRows: () => 1e6, setFrozenRows() {}, hideColumns() {}, deleteRow: (r) => d.splice(r - 1, 1),
    getRange: (r, c, h, w) => ({ getDisplayValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => String(d[r - 1 + i]?.[c - 1 + j] ?? ''))), setValues(v) { assert.equal(v.length, h); v.forEach((b, i) => { assert.equal(b.length, w); d[r - 1 + i] = b; }); return this; }, setFontWeight() { return this; }, setBackground() { return this; } }) }; };
  const ss = { getSheetByName: (n) => buku[n], insertSheet: (n) => (buku[n] = lembar(n)), getName: () => 'Data Uji', getUrl: () => 'https://docs.google.com/spreadsheets/d/uji' };
  const doPost = new Function('LockService', 'SpreadsheetApp', 'ContentService', naskah + '; return doPost;')({ getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, { getActiveSpreadsheet: () => ss, flush() {} }, { createTextOutput: (t) => ({ setMimeType: () => t }), MimeType: {} });
  return { buku, doPost };
}
test('Google Sheets: hanya perubahan yang dikirim, kunci diperiksa, sandi tidak ikut, putus lalu pulih', async () => {
  const { createServer } = await import('node:http'), S = await import('../server/sheets.js');
  const t = sheetsTiruan((await pen('GET', '/peneliti/sheets')).d.skrip); let kirim = 0, mati = false, mentah = '';
  const g = createServer((q, r) => { let b = ''; q.on('data', (x) => { b += x; }); q.on('end', () => { if (mati) return r.end('<html>masuk</html>'); const d = JSON.parse(b); if (d.lembar.length) kirim++; mentah += b; r.end(t.doPost({ postData: { contents: b } })); }); });
  g.listen(0, '127.0.0.1'); await once(g, 'listening'); const url = `http://127.0.0.1:${g.address().port}/x`;
  assert.equal((await guru('GET', '/peneliti/sheets')).s, 403); assert.equal((await pen('POST', '/peneliti/sheets', { aksi: 'hubungkan', url: 'https://contoh.com/exec' })).s, 400);
  assert.equal((await pen('POST', '/peneliti/sheets', { aksi: 'hubungkan', url })).s, 200); while (S.status().berjalan) await new Promise((y) => setTimeout(y, 20));
  assert.equal(S.status().galat, null); for (const n of ['Murid', 'Rekap nilai', 'Jawaban LKPD', 'Nilai LKPD', 'Skor tes', 'Jawaban tes', 'Rekap fokus', 'Log']) assert.ok(t.buku[n].d.length > 1, n);
  assert.equal(t.buku.Log.d.length - 1, D.satu('SELECT COUNT(*) n FROM log').n); assert.equal(t.buku.Murid.d.length - 1, D.satu("SELECT COUNT(*) n FROM pengguna WHERE peran = 'murid'").n);
  for (const u of D.semua('SELECT sandi FROM pengguna')) assert.ok(!mentah.includes(u.sandi)); for (const a of akun.hasil) assert.ok(!mentah.includes(`"${a.pin}"`));
  kirim = 0; await S.sinkronkan(); assert.equal(kirim, 0);
  await guru('POST', `/guru/murid/${id('Uji Dua').id}`, { nama: '=Uji Dua' }); mati = true; await S.sinkronkan(); assert.match(S.status().galat, /belum mengizinkan/);
  mati = false; await S.sinkronkan(); assert.equal(S.status().galat, null); const b = t.buku.Murid.d.filter((x) => String(x[2]).includes('Uji Dua')); assert.equal(b.length, 1); assert.equal(b[0][2], "'=Uji Dua");
  assert.match(JSON.parse(t.doPost({ postData: { contents: JSON.stringify({ kunci: 'salah', lembar: [] }) } })).galat, /Kunci/);
  await pen('POST', '/peneliti/sheets', { aksi: 'putuskan' }); assert.equal(S.status().aktif, false); g.close();
});

test('masuk tanpa PIN tidak ada di luar mode contoh', async () => {
  assert.equal((await sebagai()('POST', '/masuk-contoh', { username: 'guruuji' })).s, 404); assert.deepEqual((await sebagai()('GET', '/publik')).d.contoh, []);
});

test('kelas pembanding: isi sama, tanpa refleksi, pengingat, dan ringkasan guru; log tetap direkam', async () => {
  const a = (await guru('POST', '/guru/impor', { teks: 'Banding Satu,IX P,1\nBanding Dua,IX P,1' })).d.hasil, m = await masuk(a[0].username, a[0].pin), u = id('Banding Satu');
  await guru('POST', '/guru/peran-kelas', { kelas: 'IX P', peran: 'pembanding' }); await guru('POST', '/guru/sesi', { kelas: 'IX P', pertemuan: '1', aksi: 'mulai' }); await m('POST', '/paham', {});
  assert.equal((await m('GET', '/aku')).d.pengguna.fitur, false);
  const d = (await m('GET', '/lkpd/1')).d, blok = d.naskah.layar.flatMap((l) => l.tugas.flatMap((t) => t.blok.map((b) => b.t)));
  assert.equal(d.fitur, false); assert.equal(d.pengaturan.jedaTerstruktur, 0); assert.ok(!blok.includes('refleksi'));
  const eks = K.lkpdMurid(1, true).layar.flatMap((l) => l.tugas.flatMap((t) => t.blok.filter((b) => b.t !== 'refleksi').map((b) => b.id || b.t)));
  assert.deepEqual(d.naskah.layar.flatMap((l) => l.tugas.flatMap((t) => t.blok.map((b) => b.id || b.t))), eks);
  assert.equal((await m('POST', '/lkpd/1/refleksi', { skor: 3, gangguan: ['teman'] })).s, 403); assert.deepEqual((await m('GET', '/fokus')).d.fokus, []);
  await m('POST', '/peristiwa', { peristiwa: [{ cid: 'p1', p: '1', layar: 0, jenis: 'keluar_halaman', umur: 5000 }] });
  const l = (await guru('GET', '/guru/langsung?kelas=IX%20P&p=1')).d; assert.equal(l.fitur, false); assert.equal(l.murid.find((x) => x.id === u.id).keadaan, 'aktif');
  assert.equal(D.satu("SELECT COUNT(*) n FROM log WHERE id_murid = ? AND jenis_peristiwa = 'keluar_halaman'", u.id).n, 1);
  assert.equal((await guru('GET', '/guru/rekap-fokus?kelas=IX%20P&p=1')).d.mati, true);
  await m('POST', '/peristiwa', { peristiwa: [{ cid: 'p2', p: '1', layar: 0, jenis: 'kembali_halaman', umur: 0 }] });
  assert.ok(!(await guru('GET', '/guru/unduh?jenis=fokus&kelas=IX%20P')).d.includes('Banding Satu')); assert.ok((await pen('GET', '/guru/unduh?jenis=fokus&kelas=IX%20P')).d.includes('Pembanding'));
  tuntas('Banding Satu', '1'); D.jalan('UPDATE kemajuan SET selesai = NULL WHERE id_murid = ? AND pertemuan = ?', u.id, '1');
  for (const l2 of [1, 3]) { const c = K.checkpointDi(1, l2); await m('POST', '/lkpd/1/checkpoint', { layar: l2, pilih: c.kunci }); }
  assert.equal((await m('POST', '/lkpd/1/selesai', {})).s, 200);
  assert.equal((await guru('POST', '/guru/peran-kelas', { kelas: 'IX P', peran: 'eksperimen' })).s, 409); assert.equal((await guru('POST', '/guru/peran-kelas', { kelas: 'IX P', peran: 'pembanding' })).s, 200);
});

test('jeda terstruktur tercatat dengan durasinya dan tidak dihitung sebagai keluar halaman', async () => {
  const u = D.satu('SELECT * FROM pengguna WHERE username = ?', akun.hasil[1].username), kirim = (e) => m2('POST', '/peristiwa', { peristiwa: e });
  await guru('POST', '/guru/sesi', { kelas: 'IX A', pertemuan: '2', aksi: 'buka' });
  await kirim([{ cid: 'j1', p: '2', layar: 3, jenis: 'jeda_terstruktur', ket: 'mulai', umur: 65000 }, { cid: 'j2', p: '2', layar: 3, jenis: 'jeda_terstruktur', ket: 'selesai', umur: 0 }]);
  const f = R.rekapFokus(u, '2'); assert.ok(Math.abs(f.jeda_terstruktur_detik - 65) <= 1); assert.equal(f.keluar_kali, 0);
  assert.equal((await m1('GET', '/lkpd/1')).d.pengaturan.jedaTerstruktur, 1);
});

test('angket digital distraction: 16 butir 1–4, wajib lengkap, skor tidak dikirim ke murid, penurunan dihitung', async () => {
  const u = id('Uji Tiga');
  assert.equal((await m5('GET', '/angket/AWAL')).s, 423);
  for (const j of ['AWAL', 'AKHIR']) await guru('POST', '/guru/sesi', { kelas: 'IX A', pertemuan: j, aksi: 'buka' });
  const d = (await m5('GET', '/angket/AWAL')).d; assert.equal(d.butir.length, 16); assert.deepEqual(d.skala, ['Tidak pernah', 'Jarang', 'Sering', 'Selalu']); assert.ok(!JSON.stringify(d).includes('Impulsivitas'));
  await m5('POST', '/angket/AWAL', { isi: { a1: 4, a2: 9, a99: 1 } }); assert.equal((await m5('POST', '/angket/AWAL', { kumpul: true })).s, 400);
  await m5('POST', '/angket/AWAL', { isi: Object.fromEntries(Array.from({ length: 16 }, (_, i) => ['a' + (i + 1), 3])), kumpul: true });
  assert.equal((await m5('GET', '/angket/AWAL')).d.status, 'selesai'); assert.equal((await m5('POST', '/angket/AWAL', { isi: { a1: 1 } })).s, 409);
  await m5('GET', '/angket/AKHIR'); await m5('POST', '/angket/AKHIR', { isi: Object.fromEntries(Array.from({ length: 16 }, (_, i) => ['a' + (i + 1), i < 8 ? 1 : 2])), kumpul: true });
  const [x] = R.rekapAngket([u]); assert.deepEqual([x.awal.total, x.awal.kategori, x.akhir.total, x.akhir.dimensi, x.penurunan], [48, 'tinggi', 24, [4, 4, 8, 8], 24]);
  assert.deepEqual([16, 27, 28, 39, 40, 51, 52, 64].map(R.kategoriAngket), ['sangat rendah', 'sangat rendah', 'rendah', 'rendah', 'tinggi', 'tinggi', 'sangat tinggi', 'sangat tinggi']);
  assert.equal((await guru('GET', '/guru/angket?kelas=IX%20A')).d.murid.find((m) => m.id === u.id).penurunan, 24);
  assert.ok((await guru('GET', '/guru/unduh?jenis=angket&kelas=IX%20A')).d.includes('Regulasi Emosi'));
  await guru('POST', `/guru/murid/${u.id}`, { persetujuan: 'setuju' }); assert.equal(A.dataEkspor({ jenis: 'angket' }).find((r) => r.awal_total === 48).penurunan, 24);
});

test('butir tes diatur peneliti: jumlah per indikator harus sama dan terkunci setelah tes dimulai', async () => {
  assert.equal((await pen('POST', '/peneliti/pengaturan', { butir_tes: [1, 2, 4] })).s, 400);
  assert.equal((await pen('POST', '/peneliti/pengaturan', { butir_tes: [1, 4, 7, 10, 13] })).s, 409);
  assert.equal((await pen('POST', '/peneliti/pengaturan', { butir_tes: [15, 14, 11, 10, 9, 7, 5, 4, 2, 1] })).s, 200); assert.deepEqual(K.butirTes(), [1, 2, 4, 5, 7, 9, 10, 11, 14, 15]);
  const k = (await pen('GET', '/peneliti/pengaturan')).d.kisi; assert.equal(k.butir.length, 15); assert.equal(k.butir[6].sub, 'Membuat dan mempertimbangkan deduksi');
  assert.equal((await pen('GET', '/peneliti/banding')).d.grup.length, 2);
});

test('panduan: rangkuman terbuka setelah LKPD selesai, fitur hanya untuk kelas eksperimen', async () => {
  const d = (await m5('GET', '/panduan')).d; assert.equal(d.lkpd.length, 4); assert.equal(d.lkpd[3].rangkuman, null); assert.equal(d.fitur.length, 5); assert.ok(d.lkpd[0].tujuan.startsWith('Melalui penyelidikan label'));
  tuntas('Uji Tiga', '4'); assert.ok((await m5('GET', '/panduan')).d.lkpd[3].rangkuman.length > 0); batal('Uji Tiga', '4');
  const b = (await guru('POST', '/guru/murid/' + id('Banding Dua').id + '/pin', {})).d, mb = await masuk(b.username, b.pin); assert.deepEqual((await mb('GET', '/panduan')).d.fitur, []);
});

test('penjaga lembar kerja: kejadian tercatat, keluar layar penuh berpasangan, dan tampil di pemantauan guru', async () => {
  const u = id('Uji Tiga');
  await m5('POST', '/peristiwa', { peristiwa: [
    { cid: 'g1', p: '3', layar: 1, jenis: 'keluar_layar_penuh', umur: 30000 }, { cid: 'g2', p: '3', layar: 1, jenis: 'kembali_layar_penuh', umur: 10000 },
    { cid: 'g3', p: '3', layar: 1, jenis: 'alat_pengembang', ket: 'halaman dihentikan', umur: 0 }, { cid: 'g4', p: '3', layar: 1, jenis: 'pintasan_diblok', ket: 'F12', umur: 0 }] });
  const f = R.rekapFokus(u, '3'); assert.deepEqual([f.penuh_kali, Math.round(f.penuh_detik / 10), f.alat_kali, f.pintasan_kali, f.keluar_kali], [1, 2, 1, 1, 0]);
  await m5('POST', '/detak', { p: '3', layar: 1, keadaan: 'aktif', aman: { penuh: false, alat: true } });
  const x = (await guru('GET', '/guru/langsung?kelas=IX%20A&p=3')).d.murid.find((m) => m.id === u.id);
  assert.deepEqual(x.aman, { kini: { penuh: false, alat: true }, penuh: 1, alat: 1, pintasan: 1 });
  const set = (await m1('GET', '/lkpd/1')).d.pengaturan; assert.equal(set.jagaLayar, true); assert.equal(set.cegah, true);
  assert.equal((await pen('POST', '/peneliti/pengaturan', { cegah_inspect: 'ya' })).s, 400);
  await pen('POST', '/peneliti/pengaturan', { cegah_inspect: false, kunci_layar: false });
  const set2 = (await m1('GET', '/lkpd/1')).d.pengaturan; assert.deepEqual([set2.cegah, set2.jagaLayar], [false, false]);
  await pen('POST', '/peneliti/pengaturan', { cegah_inspect: true, kunci_layar: true });
  assert.ok((await guru('GET', '/guru/unduh?jenis=fokus&kelas=IX%20A')).d.includes('Alat pengembang terdeteksi (kali)'));
});
