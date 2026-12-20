import { html, useState, useEffect, useRef, useCallback } from '/vendor/preact.js';
export { html, useState, useEffect, useRef, useCallback };
export { useMemo, render } from '/vendor/preact.js';

export class GalatApi extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }
export async function api(jalur, isi, metode) {
  let res;
  try {
    res = await fetch('/api' + jalur, { method: metode || (isi === undefined ? 'GET' : 'POST'), headers: isi === undefined ? {} : { 'Content-Type': 'application/json' }, body: isi === undefined ? undefined : JSON.stringify(isi), keepalive: isi !== undefined && JSON.stringify(isi).length < 50000 });
  } catch { throw new GalatApi(0, 'Koneksi terputus. Jawabanmu disimpan di laptop dan dikirim saat koneksi pulih.'); }
  const d = await res.json().catch(() => ({}));
  if (res.status === 401 && jalur !== '/masuk' && jalur !== '/aku') dispatchEvent(new Event('sesi-habis'));
  if (!res.ok) throw new GalatApi(res.status, d.galat || 'Terjadi kesalahan. Coba lagi.');
  return d;
}

const JALUR = {
  jeda: 'M9 6v12M15 6v12', putar: 'M8 5l11 7-11 7z', rumah: 'M3 11l9-8 9 8M5 9.500V20h14V9.500M10 20v-6h4v6', buku: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19a2 2 0 0 1 2-2h14', panah: 'M5 12h14M13 6l6 6-6 6', kembali: 'M19 12H5M11 6l-6 6 6 6', mata: 'M2 12s3.500-7 10-7 10 7 10 7-3.500 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  tim: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.800 3.500 5.500', jam: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2', cek: 'M5 12.500l4.500 4.500L19 7', silang: 'M6 6l12 12M18 6L6 18', tambah: 'M12 5v14M5 12h14', hapus: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13', grafik: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6', kunci: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
  keluar: 'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10', sumber: 'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14', penuh: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', unggah: 'M12 16V4M7 9l5-5 5 5M4 16v4h16v-4', unduh: 'M12 4v12M7 11l5 5 5-5M4 20h16', tes: 'M7 3h10v18H7zM10 8h4M10 12h4M10 16h2', luar: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01', awas: 'M12 4l9 16H3zM12 10v4M12 17v.01', labu: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.800 3h10.400a2 2 0 0 0 1.800-3l-5-9V3M7.500 15h9', atur: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM8 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', pena: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', layar: 'M3 5h18v11H3zM8 20h8M12 16v4', perisai: 'M12 3l8 3v6c0 4.500-3.300 7.800-8 9-4.700-1.200-8-4.500-8-9V6z', target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', cetak: 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z'
};
export const Ikon = ({ n, ...p }) => html`<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true" ...${p}><path pathLength="1" d=${JALUR[n]} /></svg>`;

/* ---------- gerak ---------- */
const akarHalaman = document.documentElement;
try { if (localStorage.getItem('emodul-gerak') === 'mati') akarHalaman.dataset.gerak = 'mati'; } catch { /* tanpa penyimpanan: gerak menyala */ }
export const bolehGerak = () => akarHalaman.dataset.gerak !== 'mati' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Menghentikan semua animasi di perangkat ini. Pilihannya diingat. */
export function TombolGerak({ teks }) {
  const [mati, set] = useState(akarHalaman.dataset.gerak === 'mati'), label = mati ? 'Jalankan animasi' : 'Hentikan animasi';
  const klik = () => { if (mati) delete akarHalaman.dataset.gerak; else akarHalaman.dataset.gerak = 'mati'; try { localStorage.setItem('emodul-gerak', mati ? 'nyala' : 'mati'); } catch { /* berlaku sampai halaman ditutup */ } set(!mati); };
  return teks ? html`<button type="button" class="tbl tbl-teks tbl-gerak" style="justify-content:flex-start" onClick=${klik}><${Ikon} n=${mati ? 'putar' : 'jeda'} />${label}</button>` : html`<button type="button" class="bulat tombol-gerak" aria-label=${label} title=${label} onClick=${klik}><${Ikon} n=${mati ? 'putar' : 'jeda'} /></button>`;
}
/** Bagian bertanda data-muncul dianimasikan saat digulir ke layar. Ilustrasi .hidup dijeda saat tidak terlihat. */
export function useGerakGulir(ref, dep) {
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) return;
    const muncul = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { e.target.classList.replace('tunggu', 'tampil'); muncul.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });
    const hidup = new IntersectionObserver((l) => { for (const e of l) e.target.classList.toggle('jeda', !e.isIntersecting); });
    if (bolehGerak()) for (const e of ref.current.querySelectorAll('[data-muncul]:not(.tampil)')) if (e.classList.contains('tunggu') || e.getBoundingClientRect().top > innerHeight * .88) { e.classList.add('tunggu'); muncul.observe(e); }
    for (const e of ref.current.querySelectorAll('.hidup')) hidup.observe(e);
    return () => { muncul.disconnect(); hidup.disconnect(); };
  }, [dep]);
}
/** Kertas warna-warni sekali semburan, dipakai saat satu LKPD selesai. */
export function rayakan() {
  if (!bolehGerak()) return;
  const warna = ['#FFC94A', '#B4E33D', '#5A35E8', '#EB6A1F', '#FFB3D1'];
  for (let i = 0; i < 60; i++) {
    const k = document.createElement('i'), kiri = i % 2, x0 = kiri ? innerWidth * .08 : innerWidth * .92, jauh = (kiri ? 1 : -1) * (80 + Math.random() * innerWidth * .42), tinggi = innerHeight * (.35 + Math.random() * .45), y0 = innerHeight + 10;
    k.className = 'kertas'; k.setAttribute('aria-hidden', 'true'); Object.assign(k.style, { width: 7 + Math.random() * 7 + 'px', height: 10 + Math.random() * 8 + 'px', background: warna[i % 5], borderRadius: i % 3 ? '2px' : '50%' }); document.body.append(k);
    const p = Math.random() * 720 - 360;
    k.animate([{ transform: `translate(${x0}px,${y0}px)`, easing: 'cubic-bezier(.15,.7,.4,1)' }, { transform: `translate(${x0 + jauh * .75}px,${y0 - tinggi}px) rotate(${p}deg)`, opacity: 1, offset: .4, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${x0 + jauh}px,${y0 - tinggi * .15}px) rotate(${p * 2.5}deg)`, opacity: 0 }], { duration: 1700 + Math.random() * 900, delay: Math.random() * 180, fill: 'both' }).onfinish = () => k.remove();
  }
}

/* ---------- navigasi ---------- */
export function pergi(ke, ganti) { history[ganti ? 'replaceState' : 'pushState'](null, '', ke); dispatchEvent(new PopStateEvent('popstate')); scrollTo(0, 0); }
export const Taut = ({ ke, children, ...p }) => html`<a href=${ke} ...${p} onClick=${(e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); pergi(ke); }}>${children}</a>`;

/* ---------- umpan balik ---------- */
let pasang = () => {};
export const toast = (t) => pasang(t);
export function WadahToast() {
  const [t, set] = useState(null);
  useEffect(() => { let j; pasang = (x) => { clearTimeout(j); set(x); j = setTimeout(() => set(null), 4200); }; return () => clearTimeout(j); }, []);
  return html`<div role="status" aria-live="polite">${t && html`<div class="toast">${t}</div>`}</div>`;
}
export function Dialog({ judul, children, tutup, lebar, kelas = '' }) {
  const ref = useRef();
  useEffect(() => {
    const lama = document.activeElement; ref.current.focus();
    const k = (e) => {
      if (e.key === 'Escape' && tutup) tutup();
      if (e.key === 'Tab') { const f = [...ref.current.querySelectorAll('button:not(:disabled),a[href],input,select,textarea')]; if (!f.length) return; const a = document.activeElement; if (e.shiftKey && (a === f[0] || a === ref.current)) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); } }
    };
    addEventListener('keydown', k); return () => { removeEventListener('keydown', k); lama?.focus?.(); };
  }, []);
  return html`<div class="tirai"><div class=${`dialog ${lebar ? 'dialog-lebar' : ''} ${kelas}`} role="dialog" aria-modal="true" aria-label=${judul} tabindex="-1" ref=${ref}><h2 style="font-size:1.5rem">${judul}</h2>${children}</div></div>`;
}
/** Konfirmasi dua langkah: tombol membuka dialog, dialog menjalankan aksi. */
export function Konfirmasi({ judul, isi, aksi, kerja, kelas = 'tbl tbl-garis', tombol, mati, bahaya }) {
  const [buka, set] = useState(false);
  return html`<button class=${kelas} disabled=${mati} onClick=${() => set(true)}>${tombol}</button>${buka && html`<${Dialog} judul=${judul} tutup=${() => set(false)}><p>${isi}</p><div class="jajar"><button class=${`tbl ${bahaya ? 'tbl-bahaya' : 'tbl-utama'}`} onClick=${() => { set(false); kerja(); }}>${aksi}</button><button class="tbl tbl-teks" onClick=${() => set(false)}>Batal</button></div><//>`}`;
}
export const Muat = () => html`<p class="redup" role="status" style="padding:3rem 0;text-align:center">Memuat…</p>`;
export const Gagal = ({ pesan, ulang }) => html`<div class="kosong"><h3>Belum bisa dibuka</h3><p>${pesan}</p>${ulang && html`<button class="tbl tbl-garis" onClick=${ulang}>Coba lagi</button>`}</div>`;
export const Pesan = ({ jenis = '', ikon = 'info', children }) => html`<div class=${`pesan ${jenis && 'pesan-' + jenis}`} role=${jenis === 'salah' ? 'alert' : undefined}><${Ikon} n=${ikon} /><div>${children}</div></div>`;

/** Mengambil data dan (opsional) menyegarkannya otomatis setiap tiapMs. */
export function useData(jalur, tiapMs) {
  const [s, set] = useState({}); const kini = useRef(jalur); kini.current = jalur;
  const muat = useCallback(async () => {
    if (!jalur) return;
    try { const data = await api(jalur); if (kini.current === jalur) set({ data, jalur }); } catch (e) { if (kini.current === jalur) set((x) => ({ ...(x.jalur === jalur ? x : {}), galat: e.message, jalur })); }
  }, [jalur]);
  useEffect(() => { muat(); if (!tiapMs) return; const i = setInterval(muat, tiapMs); return () => clearInterval(i); }, [muat, tiapMs]);
  return { data: s.jalur === jalur ? s.data : undefined, galat: s.jalur === jalur ? s.galat : undefined, muat };
}

/** Jam berjalan dan tanggal hari ini. Memakai jam server bila tersedia, supaya sama di semua laptop. */
export function Jam({ waktu }) {
  const [, gambar] = useState(0), geser = useRef(0), dari = useRef(null);
  if (waktu && dari.current !== waktu) { dari.current = waktu; const g = waktu - Date.now(); if (Math.abs(g - geser.current) > 2000) geser.current = g; }
  useEffect(() => { const i = setInterval(() => gambar((n) => n + 1), 1000); return () => clearInterval(i); }, []);
  const t = new Date(Date.now() + geser.current);
  return html`<div class="jam"><${Ikon} n="jam" /><div><strong class="angka">${t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).replaceAll('.', ':')}</strong><span>${t.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></div></div>`;
}
/** Bacaan satu soal tes: paragraf, daftar (a, b, c atau butir), dan tabel. */
export const Bacaan = ({ s }) => html`<div class="tumpuk soal" style="gap:.75rem">${s.stimulus.split('\n').map((p) => html`<p>${p}</p>`)}${s.daftar && html`<ol class=${s.abjad ? 'abjad' : 'poin'}>${s.daftar.map((x) => html`<li><span>${x}</span></li>`)}</ol>`}${s.tabel && html`<div class="gulir"><table><thead><tr>${s.tabel.kolom.map((k) => html`<th scope="col">${k}</th>`)}</tr></thead><tbody>${s.tabel.baris.map((r) => html`<tr>${r.map((x) => html`<td>${x}</td>`)}</tr>`)}</tbody></table></div>`}</div>`;

/* ---------- format ---------- */
export const lama = (d) => { d = Math.round(d || 0); const j = Math.floor(d / 3600), m = Math.floor(d % 3600 / 60), s = d % 60; return [j && `${j} jam`, m && `${m} menit`, (s || (!j && !m)) && `${s} detik`].filter(Boolean).slice(0, 2).join(' '); };
export const mmss = (d) => { d = Math.max(0, Math.round(d)); const j = Math.floor(d / 3600), z = (n) => String(n).padStart(2, '0'); return (j ? j + ':' + z(Math.floor(d % 3600 / 60)) : String(Math.floor(d / 60))) + ':' + z(d % 60); };
export const des = (x, n = 1) => x === null || x === undefined ? '–' : x.toLocaleString('id-ID', { maximumFractionDigits: n, minimumFractionDigits: n === 2 ? 2 : 0 });
export const inisial = (n) => n.split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase();

export const Merek = () => html`<${Taut} ke="/" class="merek"><img src="/ikon.svg" alt="" width="38" height="38" /><span>E-Modul Aditif<br />dan Adiktif</span><//>`;
export const Grup = ({ label, nilai, atur, opsi, mini, mati }) => html`<div class=${`skala ${mini ? 'skala-mini' : ''}`} role="radiogroup" aria-label=${label}>${opsi.map((o) => html`<button type="button" role="radio" disabled=${mati} aria-checked=${nilai === o} onClick=${() => atur(o)}>${o}</button>`)}</div>`;
