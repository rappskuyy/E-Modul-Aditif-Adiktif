// Laporan yang enak dibaca: satu baris satu data, judul kolom memakai bahasa biasa.
// Dipakai untuk unduhan CSV guru dan untuk isi Google Sheets, sehingga keduanya selalu sama.
import { semua, satu, jawabanDari, pemilikMurid, peranKelas } from './db.js';
import * as K from './konten.js';
import * as R from './rekap.js';
import { ringkas } from '../bersama/ringkas.js';

const z = (n) => String(n).padStart(2, '0');
export const jam = (ms) => { if (!ms) return ''; const d = new Date(ms); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`; };
export const namaP = (p) => ({ PRE: 'Pretest', POST: 'Posttest', AWAL: 'Angket awal', AKHIR: 'Angket akhir' }[p] || 'LKPD ' + p);
const bulat = (x, n = 1) => x === null || x === undefined ? '' : Math.round(x * 10 ** n) / 10 ** n;
const menit = (d) => bulat((d || 0) / 60);
const LKPD = ['1', '2', '3', '4'], TES = ['PRE', 'POST'], SEMUA = [...LKPD, ...TES];
const muridDi = (kelas) => semua("SELECT * FROM pengguna WHERE peran = 'murid' ORDER BY kelas, kelompok, nama").filter((m) => !kelas || m.kelas === kelas);
const pilihP = (p, daftar) => p ? daftar.filter((x) => x === p) : daftar;
const ID = ['Nama', 'Kelas', 'Kelompok'], id = (m) => [m.nama, m.kelas, m.kelompok];
export const PERAN = { eksperimen: 'Eksperimen', pembanding: 'Pembanding', ujicoba: 'Uji coba' };
const peran = (m) => PERAN[peranKelas(m.kelas)] ?? 'Belum diatur';
const kemajuan = (m, p) => satu('SELECT * FROM kemajuan WHERE id_murid = ? AND pertemuan = ?', m.id, p);

/** Satu blok jawaban menjadi pasangan [pertanyaan, jawaban]. Tabel dipecah: satu baris tabel menjadi satu baris laporan. */
function pecah(r) {
  const h = [];
  if (r.isi) r.isi.forEach((b, i) => {
    if (r.kolom[0] === 'Bagian' || r.kolom[0] === 'Langkah') h.push([`${r.label}: ${b[0]}`, b[1]]);
    else h.push([`${r.label}, baris ${i + 1}`, r.kolom.map((k, n) => [k, b[n]]).filter(([, v]) => v !== null && v !== undefined && v !== '').map(([k, v]) => `${k}: ${v}`).join('; ')]);
  });
  else if (r.teks) h.push([r.label, r.teks]);
  if (r.berkas?.length) h.push([`${r.label} (berkas)`, r.berkas.map((f) => f.nama).join('; ')]);
  return h;
}
function jawaban({ kelas, p }) {
  const baris = [], murid = muridDi(kelas);
  const isi = (kunci, kepala, pt, nilai, milik) => {
    for (const { b, layar } of K.blokDari(K.lkpd(pt))) {
      if (!b.id || !milik.includes(b.milik)) continue;
      const r = ringkas(b, nilai); if (!r) continue;
      pecah(r).forEach(([tanya, jwb], i) => baris.push({ id: `${kunci}|${pt}|${b.id}|${i}`, isi: [namaP(pt), ...kepala, layar, tanya, jwb] }));
    }
    if (milik.includes('murid') && nilai['refleksi.skor']) {
      baris.push({ id: `${kunci}|${pt}|refleksi|1`, isi: [namaP(pt), ...kepala, 5, 'Seberapa fokus aku hari ini? (1–5)', nilai['refleksi.skor']] });
      baris.push({ id: `${kunci}|${pt}|refleksi|2`, isi: [namaP(pt), ...kepala, 5, 'Apa yang paling mengganggu fokusku?', [...(nilai['refleksi.gangguan'] || []).filter((g) => g !== 'lainnya'), nilai['refleksi.lainnya']].filter(Boolean).join(', ')] });
      if (nilai['refleksi.tanggapan']) baris.push({ id: `${kunci}|${pt}|refleksi|3`, isi: [namaP(pt), ...kepala, 5, 'Apakah itu sesuai dengan penilaianmu?', nilai['refleksi.tanggapan']] });
      if (nilai['refleksi.rencana']) baris.push({ id: `${kunci}|${pt}|refleksi|4`, isi: [namaP(pt), ...kepala, 5, 'Rencanaku supaya lebih fokus', nilai['refleksi.rencana']] });
    }
  };
  const kelompok = [...new Map(murid.filter((m) => m.kelompok).map((m) => [`${m.kelas}|${m.kelompok}`, m])).values()];
  for (const pt of pilihP(p, LKPD)) {
    for (const g of kelompok) isi(`k:${g.kelas}|${g.kelompok}`, ['Kelompok', `Kelompok ${g.kelompok}`, g.kelas, g.kelompok], pt, jawabanDari(`k:${g.kelas}|${g.kelompok}`, pt), ['kelompok']);
    for (const kl of new Set(murid.map((m) => m.kelas))) isi(`a:${kl}`, ['Kelompok ahli', 'Kelompok ahli', kl, ''], pt, jawabanDari(`a:${kl}`, pt), ['ahli']);
    for (const m of murid) isi(`m:${m.id}`, ['Murid', ...id(m)], pt, { ...(m.kelompok ? {} : jawabanDari(`k:${m.kelas}|mandiri-${m.id}`, pt)), ...jawabanDari(pemilikMurid(m), pt) }, m.kelompok ? ['murid'] : ['murid', 'kelompok']);
  }
  return { kolom: ['LKPD', 'Diisi oleh', ...ID, 'Layar', 'Pertanyaan', 'Jawaban'], baris };
}
function nilai({ kelas, p }) {
  return { kolom: ['LKPD', ...ID, 'Aspek', 'Kriteria', 'Skor (1–3)'], baris: pilihP(p, LKPD).flatMap((pt) => muridDi(kelas).flatMap((m) => {
    const n = R.nilaiLkpd(m, pt);
    return n.dinilai ? K.dok('rubrik')[pt].kriteria.map((k) => ({ id: `${m.id}|${pt}|${k.id}`, isi: [namaP(pt), ...id(m), k.aspek, k.nama, n.skor[k.id] ?? ''] })) : [];
  })) };
}
function rekap({ kelas }) {
  const murid = muridDi(kelas), tes = new Map(R.rekapTes(murid).map((t) => [t.id, t]));
  return { kolom: [...ID, 'Peran kelas', ...LKPD.flatMap((p) => [`LKPD ${p}`, `Nilai LKPD ${p}`]), 'Nilai pretest', 'Nilai posttest', 'N-gain', 'Kategori N-gain', 'Angket awal', 'Angket akhir', 'Penurunan angket'], baris: murid.map((m) => {
    const t = tes.get(m.id), [q] = R.rekapAngket([m]);
    return { id: String(m.id), isi: [...id(m), peran(m), ...LKPD.flatMap((p) => { const k = kemajuan(m, p); return [k ? k.selesai ? 'Selesai' : `Layar ${k.layar}` : 'Belum mulai', bulat(R.nilaiLkpd(m, p).nilai)]; }), bulat(t.pre?.nilai), bulat(t.post?.nilai), bulat(t.g, 2), t.kategori || '', q.awal?.total ?? '', q.akhir?.total ?? '', q.penurunan ?? ''] };
  }) };
}
function skorTes({ kelas, p }) {
  const ind = K.dok('tes').indikator;
  return { kolom: ['Tes', ...ID, 'Peran kelas', 'Bentuk', ...K.butirTes().map((_, i) => `Soal ${i + 1}`), ...ind.map((x, i) => `Indikator ${i + 1}: ${x}`), 'Skor total', 'Nilai'], baris: pilihP(p, TES).flatMap((j) => muridDi(kelas).flatMap((m) => {
    const t = satu('SELECT * FROM tes WHERE id_murid = ? AND jenis = ? AND selesai IS NOT NULL', m.id, j); if (!t) return [];
    const s = R.skorMurid(m.id, j, t.bentuk);
    return { id: `${m.id}|${j}`, isi: [namaP(j), ...id(m), peran(m), t.bentuk, ...s.butir.map((x) => x ?? ''), ...s.indikator.map((x) => x ?? ''), s.total ?? '', bulat(s.nilai)] };
  })) };
}
function jawabanTes({ kelas, p }) {
  return { kolom: ['Tes', ...ID, 'Nomor', 'Pertanyaan', 'Jawaban', 'Skor'], baris: pilihP(p, TES).flatMap((j) => muridDi(kelas).flatMap((m) => {
    const t = satu('SELECT * FROM tes WHERE id_murid = ? AND jenis = ?', m.id, j); if (!t) return [];
    const jw = jawabanDari(pemilikMurid(m), j), s = R.skorMurid(m.id, j, t.bentuk);
    return K.butirTes().map((n, i) => ({ id: `${m.id}|${j}|${n}`, isi: [namaP(j), ...id(m), i + 1, K.dok('tes').bentuk[t.bentuk][n - 1].soal, jw['s' + n] || '', s.butir[i] ?? ''] }));
  })) };
}
function angket({ kelas, p }) {
  const dim = K.dok('angket').dimensi;
  return { kolom: ['Angket', ...ID, 'Peran kelas', ...Array.from({ length: 16 }, (_, i) => `Butir ${i + 1}`), ...dim, 'Skor total', 'Kategori'], baris: pilihP(p, ['AWAL', 'AKHIR']).flatMap((j) => muridDi(kelas).flatMap((m) => {
    const s = R.skorAngket(m.id, j);
    return s ? [{ id: `${m.id}|${j}`, isi: [namaP(j), ...id(m), peran(m), ...s.butir.map((x) => x ?? ''), ...s.dimensi, s.total, s.kategori] }] : [];
  })) };
}
function fokus({ kelas, p, tanpaPembanding }) {
  return { kolom: ['Pertemuan', ...ID, 'Peran kelas', 'Mulai', 'Keluar halaman (kali)', 'Lama keluar (menit)', 'Keluar berizin (kali)', 'Lama berizin (menit)', 'Tidak aktif (kali)', 'Lama tidak aktif (menit)', 'Checkpoint benar di percobaan pertama', 'Jeda terstruktur (menit)', 'Keluar layar penuh (kali)', 'Lama di luar layar penuh (menit)', 'Alat pengembang terdeteksi (kali)', 'Pintasan diblok (kali)', 'Penilaian diri (1–5)', 'Sumber gangguan', 'Rencana perbaikan'], baris: pilihP(p, SEMUA).flatMap((pt) => muridDi(kelas).filter((m) => !tanpaPembanding || peranKelas(m.kelas) !== 'pembanding').flatMap((m) => {
    const w = satu('SELECT MIN(waktu_mulai) w FROM log WHERE id_murid = ? AND pertemuan = ?', m.id, pt).w; if (!w) return [];
    const f = R.rekapFokus(m, pt);
    return { id: `${m.id}|${pt}`, isi: [namaP(pt), ...id(m), peran(m), jam(w), f.keluar_kali, menit(f.keluar_detik), f.berizin_kali, menit(f.berizin_detik), f.idle_kali, menit(f.idle_detik), LKPD.includes(pt) ? `${f.checkpoint_benar} dari ${f.checkpoint_dijawab}` : '', menit(f.jeda_terstruktur_detik), f.penuh_kali, menit(f.penuh_detik), f.alat_kali, f.pintasan_kali, f.refleksi_skor ?? '', [...f.gangguan.filter((g) => g !== 'lainnya'), f.gangguan_lain].filter(Boolean).join(', '), f.rencana] };
  })) };
}
export const LAPORAN = {
  rekap: { nama: 'Rekap nilai', buat: rekap }, jawaban: { nama: 'Jawaban LKPD', buat: jawaban }, nilai: { nama: 'Nilai LKPD', buat: nilai },
  tes: { nama: 'Skor tes', buat: skorTes }, jawabantes: { nama: 'Jawaban tes', buat: jawabanTes }, angket: { nama: 'Angket', buat: angket }, fokus: { nama: 'Rekap fokus', buat: fokus }
};
/** Teks satu sel: tanpa baris baru, supaya setiap data tetap satu baris saat dibuka di Excel. */
export const rapikan = (v) => typeof v === 'string' ? v.replace(/\s*[\r\n]+\s*/g, ' / ').replace(/\t/g, ' ').trim() : v;
export function susun(jenis, saring = {}) {
  const l = LAPORAN[jenis].buat(saring);
  return { nama: LAPORAN[jenis].nama, kolom: l.kolom, baris: l.baris.map((b) => ({ id: b.id, isi: b.isi.map(rapikan) })) };
}
export const lembarMurid = () => ({ nama: 'Murid', kolom: ['Kode', ...ID, 'Nama pengguna', 'Persetujuan orang tua'], baris: muridDi().map((m) => ({ id: String(m.id), isi: [m.kode, ...id(m), m.username, { belum: 'Belum ada', setuju: 'Setuju', tidak: 'Tidak setuju' }[m.persetujuan]] })) });
export function lembarLog(sejakId, maks) {
  const nama = new Map(muridDi().map((m) => [m.id, m]));
  const r = semua('SELECT * FROM log WHERE id > ? ORDER BY id LIMIT ?', sejakId, maks);
  return { nama: 'Log', kolom: ['Kode', 'Nama', 'Kelas', 'Kelompok', 'Pertemuan', 'Layar', 'Peristiwa', 'Waktu mulai', 'Durasi (detik)', 'Keterangan'], akhir: r.at(-1)?.id ?? sejakId,
    baris: r.map((l) => ({ id: `${l.id}-${l.waktu_mulai}`, isi: [nama.get(l.id_murid)?.kode ?? '', nama.get(l.id_murid)?.nama ?? '', l.kelas, l.kelompok, namaP(l.pertemuan), l.layar, l.jenis_peristiwa, jam(l.waktu_mulai), l.durasi_detik ?? '', l.keterangan ?? ''].map(rapikan) })) };
}
