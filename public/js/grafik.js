import { html, des } from '/js/inti.js';
import { baris, terisi } from '/bersama/ringkas.js';

/** Batang mendatar satu warna. Nilai selalu tertulis, jadi grafik terbaca tanpa warna maupun hover. */
export function Batang({ data, satuan = '', format = (v) => v, maks }) {
  const m = maks || Math.max(1, ...data.map((d) => d[1] || 0));
  const ruang = (Math.max(...data.map((d) => String(format(d[1])).length), 1) * .56 + .8).toFixed(1); // tempat untuk angka di ujung batang
  return html`<div class="batang">${data.map(([n, v]) => html`<span>${n}</span><span class="rel" title=${`${n}: ${format(v)} ${satuan}`}>${v > 0 && html`<i style=${`width:calc((100% - ${ruang}rem) * ${(v / m).toFixed(4)})`}></i>`}<span class="angka">${format(v)}</span></span>`)}</div>`;
}

/** Grafik LKPD 1: satu panel per produk dengan skala yang sama supaya bisa dibandingkan. */
export function GrafikAditif({ blokTabel, nilai, label }) {
  const { id, produk, golongan } = blokTabel;
  const per = new Map();
  for (const r of baris(nilai, id)) {
    const g = nilai[`${id}.${r}.golongan`], p = nilai[`${id}.${r}.produk`];
    if (!g || !p || !terisi(nilai[`${id}.${r}.nama`])) continue;
    if (!per.has(p)) per.set(p, {});
    per.get(p)[g] = (per.get(p)[g] || 0) + 1;
  }
  if (!per.size) return html`<div class="kosong"><h3>Grafik belum terbentuk</h3><p>Isi produk, nama bahan, dan golongan di Tabel 1. Grafiknya muncul otomatis di sini.</p></div>`;
  const maks = Math.max(...[...per.values()].flatMap((x) => Object.values(x)));
  return html`<section class="tumpuk" style="gap:.75rem"><h3 class="label" style="font-family:var(--isi);font-size:1rem">${label}</h3><div class="grafik">${baris(nilai, produk).filter((p) => per.has(p)).map((p) => {
    const d = golongan.map((g) => [g, per.get(p)[g] || 0]).filter((x) => x[1]);
    return html`<figure><figcaption>${nilai[`${produk}.${p}.nama`] || 'Produk tanpa nama'}: ${d.reduce((a, x) => a + x[1], 0)} zat</figcaption><${Batang} data=${d} satuan="zat aditif" maks=${maks} /></figure>`;
  })}</div></section>`;
}

/** Perbandingan pretest dan posttest: dua batang per baris, warna tetap untuk tiap tes. */
export function PrePost({ data, maks, satuan = '', label = ['Pretest', 'Posttest'] }) {
  return html`<div class="tumpuk" style="gap:.9rem"><div class="legenda"><span><i style="background:#6A45F0"></i>${label[0]}</span><span><i style="background:#EB6A1F"></i>${label[1]}</span></div>
    ${data.map(([n, a, b]) => html`<div><div class="kecil" style="font-weight:600">${n}</div>${[[a, '#6A45F0', label[0]], [b, '#EB6A1F', label[1]]].map(([v, w, t]) => html`<div class="jajar" style="gap:.5rem;flex-wrap:nowrap;height:20px" title=${`${n}, ${t}: ${des(v)} ${satuan}`}><span class="batang-dua" style=${`height:14px;border-radius:0 4px 4px 0;background:${w};width:${v === null ? 0 : v / maks * 82}%`}></span><span class="kecil angka">${des(v)}</span></div>`)}</div>`)}</div>`;
}
