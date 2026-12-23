import { html, Ikon } from '/js/inti.js';
/*
 * Penjaga lembar kerja murid (LKPD dan tes), berlaku sama di kelas eksperimen dan pembanding.
 * - Pintasan alat pengembang (F12, Ctrl+Shift+I/J/C/K, Ctrl+U), simpan, cetak, dan klik kanan diblok.
 * - Alat pengembang yang terbuka dideteksi karena halaman berhenti di pernyataan debugger (hanya terjadi
 *   bila alat pengembang terbuka). Pekerjaan ditutup sampai panel ditutup. Ukuran jendela sengaja tidak
 *   dipakai sebagai tanda, karena panel samping browser dan perbesaran tampilan memicu alarm palsu.
 * - Keluar dari layar penuh (Esc, F11, pindah tab) menutup pekerjaan sampai murid kembali ke layar penuh.
 * Semua kejadian dicatat ke log. Browser tidak bisa dikunci sepenuhnya dari dalam halaman web,
 * jadi untuk ujian yang ketat pakai juga kebijakan browser di laptop murid (lihat README).
 */
const ESC = ['Escape'];
export const masukPenuh = async () => {
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch { return; }
  try { await navigator.keyboard?.lock?.(ESC); } catch { /* Keyboard Lock hanya ada di Chromium dengan HTTPS atau localhost */ }
};
function pintasan(e) {
  const k = (e.key || '').toLowerCase(), c = e.ctrlKey || e.metaKey;
  if (k === 'f12') return 'F12';
  if (c && (e.shiftKey || e.altKey) && ['i', 'j', 'c', 'k'].includes(k)) return `${e.metaKey ? 'Cmd' : 'Ctrl'}+${e.shiftKey ? 'Shift' : 'Alt'}+${k.toUpperCase()}`;
  if (c && ['u', 's', 'p'].includes(k)) return `${e.metaKey ? 'Cmd' : 'Ctrl'}+${k.toUpperCase()}`;
  return null;
}

export class Penjaga {
  constructor({ catat, ubah, kunciLayar = true, cegah = true, tes = false, izin = () => false }) {
    Object.assign(this, { catat, ubah, cegah, tes, izin });
    this.kunciLayar = kunciLayar && !!document.fullscreenEnabled;
    this.penuh = !!document.fullscreenElement; this.alat = false; this.aktif = false; this.jeda = {};
    const L = [];
    if (cegah) {
      L.push([window, 'keydown', (e) => { const p = pintasan(e); if (p) { e.preventDefault(); e.stopImmediatePropagation(); this.#lapor(p); } }, true]);
      L.push([document, 'contextmenu', (e) => { if (e.target.closest?.('textarea, input')) return; e.preventDefault(); this.#lapor('klik kanan'); }]);
      L.push([document, 'dragstart', (e) => { if (e.target.tagName === 'IMG') e.preventDefault(); }]);
      if (tes) for (const j of ['copy', 'cut', 'paste']) L.push([document, j, (e) => { e.preventDefault(); this.#lapor(j === 'paste' ? 'tempel' : 'salin'); }]);
    }
    L.push([document, 'fullscreenchange', () => this.#gantiPenuh()]);
    for (const [o, e, f, c] of L) o.addEventListener(e, f, !!c);
    this.lepas = () => { for (const [o, e, f, c] of L) o.removeEventListener(e, f, !!c); clearInterval(this.jam); try { navigator.keyboard?.unlock?.(); } catch { /* tidak didukung */ } };
    if (cegah) { this.jam = setInterval(() => this.#periksa(), 1000); setTimeout(() => this.#periksa(), 300); }
  }
  /** Pekerjaan ditutup bila alat pengembang terbuka, atau layar penuh ditinggalkan setelah lembar kerja dimulai. */
  // Jeda singkat setelah mulai memberi waktu browser masuk layar penuh, supaya tirai tidak berkedip.
  get terkunci() { return this.alat || (this.aktif && Date.now() - this.sejak > 900 && this.kunciLayar && !this.penuh); }
  get aman() { return { penuh: !this.kunciLayar || this.penuh, alat: this.alat }; }
  mulai() { if (this.aktif) return; this.aktif = true; this.sejak = Date.now(); this.ubah(); }
  async masuk() {
    // Browser yang menolak layar penuh (misalnya tampilan di dalam aplikasi lain) tidak boleh membuat murid terkunci.
    const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
    try { await Promise.race([document.documentElement.requestFullscreen({ navigationUI: 'hide' }), tunggu(1500)]); } catch { /* diperiksa di bawah */ }
    await tunggu(300);
    if (!document.fullscreenElement) { this.kunciLayar = false; this.catat('pintasan_diblok', { ket: 'layar penuh tidak didukung browser' }); this.ubah(); return; }
    try { await navigator.keyboard?.lock?.(ESC); } catch { /* tidak didukung */ }
  }
  #gantiPenuh() {
    const p = !!document.fullscreenElement;
    if (p === this.penuh) return;
    this.penuh = p;
    if (this.aktif && this.kunciLayar) this.catat(p ? 'kembali_layar_penuh' : 'keluar_layar_penuh', { ket: !p && this.izin() ? 'membuka sumber' : null });
    if (p) navigator.keyboard?.lock?.(ESC).catch(() => {});
    this.ubah();
  }
  #periksa() {
    const t = performance.now();
    // eslint-disable-next-line no-debugger
    debugger; // Hanya berhenti di sini bila alat pengembang terbuka.
    const buka = performance.now() - t > 120;
    if (buka === this.alat) return;
    this.alat = buka;
    if (buka) this.catat('alat_pengembang', { ket: 'halaman dihentikan' });
    this.ubah();
  }
  #lapor(ket) {
    const kini = Date.now(); if ((this.jeda[ket] || 0) > kini) return;
    this.jeda[ket] = kini + 5000; this.catat('pintasan_diblok', { ket });
  }
}

/** Tirai yang menutup lembar kerja selama penjaga mengunci. */
export function TiraiKunci({ j }) {
  if (!j?.terkunci) return null;
  return html`<div class="tirai tirai-kunci" role="alertdialog" aria-modal="true" aria-labelledby="kunci-judul" aria-describedby="kunci-isi"><div class="dialog" style="text-align:center;justify-items:center">
    <${Ikon} n=${j.alat ? 'info' : 'penuh'} style="width:2.6rem;height:2.6rem;color:var(--ungu)" />
    <h2 id="kunci-judul" style="font-size:1.5rem">${j.alat ? 'Tutup alat pengembang dulu' : 'Kembali ke layar penuh'}</h2>
    <p id="kunci-isi">${j.alat ? 'Alat pengembang (Inspect) sedang terbuka. Tutup panel itu, lalu tunggu sebentar. Kejadian ini tercatat.' : 'Lembar kerja ini dikerjakan di layar penuh. Jawabanmu aman dan sudah tersimpan. Kejadian ini tercatat.'}</p>
    ${!j.alat && html`<button class="tbl tbl-utama" autofocus onClick=${() => j.masuk()}>Lanjutkan di layar penuh<${Ikon} n="penuh" /></button>`}</div></div>`;
}
