import { semua, satu, jawabanDari, pemilikMurid, pemilikKelompok } from './db.js';
import { alokasi, dok, butirTes } from './konten.js';

/* ---------- fokus: selalu dihitung dari log mentah ---------- */
export function waktuLayar(idMurid, p, sekarang = Date.now()) {
  const w = {};
  let buka = null;
  for (const r of semua("SELECT layar, jenis_peristiwa j, waktu_mulai, durasi_detik d FROM log WHERE id_murid = ? AND pertemuan = ? AND jenis_peristiwa IN ('masuk_layar','keluar_layar') ORDER BY id", idMurid, String(p))) {
    if (r.j === 'keluar_layar') { w[r.layar] = (w[r.layar] || 0) + (r.d || 0); buka = null; } else buka = r;
  }
  if (buka && sekarang) w[buka.layar] = (w[buka.layar] || 0) + Math.max(0, (sekarang - buka.waktu_mulai) / 1000);
  return w;
}
/** Jumlah kejadian penjaga lembar kerja pada satu pertemuan atau tes. */
export function hitungPenjaga(id, p) {
  const n = Object.fromEntries(semua("SELECT jenis_peristiwa j, COUNT(*) n FROM log WHERE id_murid = ? AND pertemuan = ? AND jenis_peristiwa IN ('keluar_layar_penuh', 'alat_pengembang', 'pintasan_diblok') GROUP BY jenis_peristiwa", id, String(p)).map((x) => [x.j, x.n]));
  return { penuh: n.keluar_layar_penuh || 0, alat: n.alat_pengembang || 0, pintasan: n.pintasan_diblok || 0 };
}
export function rekapFokus(u, p, { sampai = null } = {}) {
  const r = { keluar_kali: 0, keluar_detik: 0, berizin_kali: 0, berizin_detik: 0, idle_kali: 0, idle_detik: 0, kartu_detik: 0, jeda_detik: 0, jeda_terstruktur_detik: 0, penuh_kali: 0, penuh_detik: 0, alat_kali: 0, pintasan_kali: 0 };
  for (const e of semua('SELECT jenis_peristiwa j, durasi_detik d, keterangan k FROM log WHERE id_murid = ? AND pertemuan = ? AND waktu_mulai <= ? ORDER BY id', u.id, String(p), sampai ?? Number.MAX_SAFE_INTEGER)) {
    const d = e.d || 0;
    if (e.j === 'keluar_halaman') r.keluar_kali++;
    else if (e.j === 'keluar_berizin') r.berizin_kali++;
    else if (e.j === 'kembali_halaman') { if (e.k?.startsWith('berizin')) r.berizin_detik += d; else r.keluar_detik += d; }
    else if (e.j === 'idle_mulai') r.idle_kali++;
    else if (e.j === 'idle_selesai') r.idle_detik += d;
    else if (e.j === 'tutup_kartu_info') r.kartu_detik += d;
    else if (e.j === 'jeda_praktikum') r.jeda_detik += d;
    else if (e.j === 'jeda_terstruktur') r.jeda_terstruktur_detik += d;
    else if (e.j === 'keluar_layar_penuh') r.penuh_kali++;
    else if (e.j === 'kembali_layar_penuh') r.penuh_detik += d;
    else if (e.j === 'alat_pengembang') r.alat_kali++;
    else if (e.j === 'pintasan_diblok') r.pintasan_kali++;
  }
  for (const k of Object.keys(r)) r[k] = Math.round(r[k]);
  const cp = semua('SELECT benar_pertama, percobaan FROM checkpoint WHERE id_murid = ? AND pertemuan = ?', u.id, String(p));
  r.checkpoint_benar = cp.reduce((a, c) => a + c.benar_pertama, 0);
  r.checkpoint_dijawab = cp.length;
  const j = jawabanDari(pemilikMurid(u), p);
  r.refleksi_skor = j['refleksi.skor'] ?? null;
  r.gangguan = j['refleksi.gangguan'] ?? [];
  r.gangguan_lain = j['refleksi.lainnya'] ?? '';
  r.rencana = j['refleksi.rencana'] ?? '';
  r.mulai = satu('SELECT mulai FROM kemajuan WHERE id_murid = ? AND pertemuan = ?', u.id, String(p))?.mulai ?? null;
  if (/^[1-4]$/.test(String(p))) {
    const w = waktuLayar(u.id, p, 0), a = alokasi(p);
    r.layar = a.map((m, i) => ({ detik: Math.round(w[i] || 0), selisih: w[i] === undefined ? null : Math.round(w[i] - m * 60) }));
  }
  return r;
}

/** Nilai rubrik satu murid: skor kelompok berlaku untuk semua anggotanya. Nilai = skor ÷ 21 × 100 bila semua kriteria terisi. */
export function nilaiLkpd(u, p) {
  const ada = {}, kr = dok('rubrik')[p].kriteria;
  for (const pm of [pemilikKelompok(u), pemilikMurid(u)]) for (const r of semua('SELECT kriteria, skor FROM nilai WHERE pemilik = ? AND pertemuan = ?', pm, String(p))) ada[r.kriteria] = r.skor;
  const skor = Object.fromEntries(kr.filter((k) => ada[k.id] !== undefined).map((k) => [k.id, ada[k.id]])), dinilai = Object.keys(skor).length;
  const total = dinilai === kr.length ? Object.values(skor).reduce((a, b) => a + b, 0) : null;
  return { skor, dinilai, dari: kr.length, total, nilai: total === null ? null : total / (kr.length * 3) * 100 };
}

/* ---------- tes ---------- */
export const ngain = (pre, post, maks) => (pre === null || post === null || maks === pre) ? null : (post - pre) / (maks - pre);
export const kategori = (g) => g === null ? null : g >= 0.7 ? 'tinggi' : g >= 0.3 ? 'sedang' : 'rendah';

/** Skor maksimal mengikuti banyaknya butir yang dipakai. */
export function maksTes() {
  const b = butirTes(), soal = dok('tes').bentuk.A;
  return { total: b.length * 4, indikator: [1, 2, 3, 4, 5].map((i) => b.filter((n) => soal[n - 1].indikator === i).length * 4) };
}
export function skorMurid(idMurid, jenis, bentuk, penilai = 1) {
  const b = butirTes(), ada = new Map(semua('SELECT nomor, skor FROM skor WHERE id_murid = ? AND jenis = ? AND penilai = ?', idMurid, jenis, penilai).map((r) => [r.nomor, r.skor]));
  const s = b.map((n) => ada.get(n) ?? null), soal = b.map((n) => dok('tes').bentuk[bentuk][n - 1]), maks = maksTes();
  const jumlah = (f) => { const i = soal.map((q, n) => f(q) ? n : -1).filter((n) => n >= 0); return i.length && i.every((n) => s[n] !== null) ? i.reduce((a, n) => a + s[n], 0) : null; };
  const total = s.every((x) => x !== null) ? s.reduce((a, c) => a + c, 0) : null;
  return { butir: s, dinilai: s.filter((x) => x !== null).length, total, nilai: total === null ? null : total / maks.total * 100,
    indikator: [1, 2, 3, 4, 5].map((i) => jumlah((q) => q.indikator === i)), level: { C4: jumlah((q) => q.level === 'C4'), C5: jumlah((q) => q.level === 'C5'), C6: jumlah((q) => q.level === 'C6') } };
}
export function rekapTes(murid) {
  const maks = maksTes(), bentuk = Object.fromEntries(semua('SELECT id_murid, jenis, bentuk FROM tes').map((t) => [t.id_murid + t.jenis, t.bentuk]));
  return murid.map((m) => {
    const pre = bentuk[m.id + 'PRE'] ? { bentuk: bentuk[m.id + 'PRE'], ...skorMurid(m.id, 'PRE', bentuk[m.id + 'PRE']) } : null;
    const post = bentuk[m.id + 'POST'] ? { bentuk: bentuk[m.id + 'POST'], ...skorMurid(m.id, 'POST', bentuk[m.id + 'POST']) } : null;
    const g = ngain(pre?.total ?? null, post?.total ?? null, maks.total);
    return { id: m.id, kode: m.kode, nama: m.nama, kelompok: m.kelompok, pre, post, g, kategori: kategori(g),
      gIndikator: [0, 1, 2, 3, 4].map((i) => ngain(pre?.indikator[i] ?? null, post?.indikator[i] ?? null, maks.indikator[i])) };
  });
}

/* ---------- angket digital distraction ---------- */
/** Rentang skor 16–64 menurut Lampiran 1. Skor lebih tinggi berarti digital distraction lebih tinggi. */
export const kategoriAngket = (t) => t === null ? null : t >= 52 ? 'sangat tinggi' : t >= 40 ? 'tinggi' : t >= 28 ? 'rendah' : 'sangat rendah';
export function skorAngket(idMurid, jenis) {
  if (!satu('SELECT 1 FROM angket WHERE id_murid = ? AND jenis = ? AND selesai IS NOT NULL', idMurid, jenis)) return null;
  const j = jawabanDari(`m:${idMurid}`, jenis), butir = Array.from({ length: 16 }, (_, i) => j['a' + (i + 1)] ?? null), jml = (x) => x.reduce((a, c) => a + (c ?? 0), 0);
  return { butir, total: jml(butir), dimensi: [0, 1, 2, 3].map((d) => jml(butir.slice(d * 4, d * 4 + 4))), kategori: kategoriAngket(jml(butir)) };
}
/** Penurunan = skor awal dikurangi skor akhir, sesuai hipotesis H2. */
export const rekapAngket = (murid) => murid.map((m) => { const awal = skorAngket(m.id, 'AWAL'), akhir = skorAngket(m.id, 'AKHIR'); return { id: m.id, nama: m.nama, kelompok: m.kelompok, awal, akhir, penurunan: awal && akhir ? awal.total - akhir.total : null }; });
/** Reliabilitas antarpenilai: persen sepakat dan kappa berbobot kuadrat untuk skor 0–4. */
export function reliabilitas(pasangan) {
  const n = pasangan.length;
  if (!n) return { n: 0, sepakat: null, kappa: null };
  const K = 5, O = Array.from({ length: K }, () => Array(K).fill(0));
  for (const [a, b] of pasangan) O[a][b]++;
  const brs = O.map((r) => r.reduce((x, y) => x + y, 0)), kol = O[0].map((_, j) => O.reduce((x, r) => x + r[j], 0));
  let atas = 0, bawah = 0, sama = 0;
  for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) {
    const w = (i - j) ** 2 / (K - 1) ** 2;
    atas += w * O[i][j]; bawah += w * brs[i] * kol[j] / n;
    if (i === j) sama += O[i][j];
  }
  return { n, sepakat: sama / n, kappa: bawah === 0 ? null : 1 - atas / bawah };
}
