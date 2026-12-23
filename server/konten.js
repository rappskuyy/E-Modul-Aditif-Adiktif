import lkpd1 from '../konten/lkpd1.js';
import lkpd2 from '../konten/lkpd2.js';
import lkpd3 from '../konten/lkpd3.js';
import lkpd4 from '../konten/lkpd4.js';
import kartu from '../konten/kartu.js';
import tes from '../konten/tes.js';
import rubrik from '../konten/rubrik.js';
import panduan from '../konten/panduan.js';
import angket from '../konten/angket.js';
import { satu, jalan, semua, pengaturan } from './db.js';

const BAWAAN = { lkpd1, lkpd2, lkpd3, lkpd4, kartu, panduan, tes, angket, rubrik };
export const DOKUMEN = { lkpd1: 'LKPD 1', lkpd2: 'LKPD 2', lkpd3: 'LKPD 3', lkpd4: 'LKPD 4', kartu: 'Kartu Info', panduan: 'Panduan', tes: 'Tes critical thinking', angket: 'Angket', rubrik: 'Rubrik penilaian LKPD' };
const tembolok = new Map();

export function dok(nama) {
  if (!tembolok.has(nama)) {
    const r = satu('SELECT isi FROM naskah WHERE dok = ?', nama);
    tembolok.set(nama, r?.isi ? JSON.parse(r.isi) : BAWAAN[nama]);
  }
  return tembolok.get(nama);
}
export const statusNaskah = () => {
  const s = Object.fromEntries(Object.keys(BAWAAN).map((d) => [d, 'final']));
  for (const r of semua('SELECT dok, status FROM naskah')) s[r.dok] = r.status;
  return s;
};
/** Bentuk data harus tetap sama. Hanya teks dan angka yang boleh berubah. */
export function bentukSama(a, b) {
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => bentukSama(x, b[i]));
  if (a && typeof a === 'object') return !!b && typeof b === 'object' && !Array.isArray(b) && Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => k in b && bentukSama(a[k], b[k]));
  return typeof a === typeof b;
}
export function simpanNaskah(nama, isi, status) {
  if (isi && !bentukSama(BAWAAN[nama], isi)) return false;
  jalan('INSERT INTO naskah VALUES (?,?,?) ON CONFLICT (dok) DO UPDATE SET isi = COALESCE(excluded.isi, isi), status = excluded.status', nama, isi ? JSON.stringify(isi) : null, status);
  tembolok.delete(nama);
  return true;
}
export function kembalikanNaskah(nama) { jalan('DELETE FROM naskah WHERE dok = ?', nama); tembolok.delete(nama); }

export const lkpd = (p) => dok('lkpd' + p);
export const alokasi = (p) => { const a = pengaturan().alokasi[p] || []; return lkpd(p).layar.map((l, i) => a[i] ?? l.menit); };

export function* blokDari(isi) { for (const [i, l] of isi.layar.entries()) for (const [j, t] of l.tugas.entries()) for (const b of t.blok) yield { b, layar: i, tugas: j }; }
export function milikKolom(p, kolom) {
  const id = kolom.split('.')[0];
  for (const { b } of blokDari(lkpd(p))) if (b.id === id) return b.t === 'centang' ? 'murid' : (b.milik || null);
  return null;
}
export const checkpointDi = (p, layar) => { for (const x of blokDari(lkpd(p))) if (x.layar === layar && x.b.t === 'checkpoint') return x.b; };

const KHUSUS_FITUR = new Set(['refleksi', 'lintas', 'refleksilintas']);
/** Naskah untuk murid: kunci dan petunjuk checkpoint tidak ikut dikirim. Tanpa fitur, bagian refleksi fokus ditiadakan. */
export function lkpdMurid(p, fitur = true) {
  const s = structuredClone(lkpd(p));
  if (!fitur) for (const l of s.layar) l.tugas = l.tugas.map((t) => ({ ...t, blok: t.blok.filter((b) => !KHUSUS_FITUR.has(b.t) && !KHUSUS_FITUR.has(b.id)) })).filter((t) => t.blok.length);
  for (const { b } of blokDari(s)) if (b.t === 'checkpoint') { delete b.kunci; delete b.petunjuk; }
  const a = alokasi(p);
  s.layar.forEach((l, i) => { l.menit = a[i]; });
  return s;
}
/** Nomor butir instrumen yang dipakai, urut dari kecil. */
export const butirTes = () => pengaturan().butir_tes;
export function tesMurid(bentuk) {
  const t = dok('tes');
  // n = nomor butir di instrumen, dipakai sebagai kunci simpan. Murid melihat nomor urut 1 dan seterusnya.
  return { soal: butirTes().map((n) => { const { stimulus, daftar, abjad, tabel, soal } = t.bentuk[bentuk][n - 1]; return { n, stimulus, daftar, abjad, tabel, soal }; }) };
}
