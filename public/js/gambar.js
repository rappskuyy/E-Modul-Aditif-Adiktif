import { html } from '/js/inti.js';
// Ilustrasi digambar sebagai SVG supaya tetap tajam dan bisa dipakai tanpa internet.
const T = '#1B1533';

const Botol = ({ x = 0, y = 0, s = 1 }) => html`<g transform=${`translate(${x} ${y}) scale(${s})`} stroke=${T} stroke-width="3" stroke-linejoin="round">
  <rect x="34" y="0" width="36" height="20" rx="5" fill="#EB6A1F" />
  <path d="M38 20h28v16c0 12 24 18 24 42v132a14 14 0 0 1-14 14H28a14 14 0 0 1-14-14V78c0-24 24-30 24-42z" fill="#DDF1FF" />
  <clipPath id="isi-botol"><path d="M15.500 60h73v150a12.500 12.500 0 0 1-12.500 12.500H28A12.500 12.500 0 0 1 15.500 210z" /></clipPath>
  <g clip-path="url(#isi-botol)" stroke="none"><path class="ombak" d="M-40 74q10-7 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0V226H-40z" fill="#3E8BFF" />${[[30, 4], [46, 3], [62, 5], [78, 3]].map(([x, r], i) => html`<circle class="buih" style=${`--i:${i}`} cx=${x} cy=${205 - i % 2 * 8} r=${r} fill="#A9D2FF" />`)}</g>
  <path d="M24 84v108" stroke="#A9D2FF" stroke-width="6" stroke-linecap="round" />
  <rect x="14" y="104" width="76" height="78" fill="#fff" />
  <path d="M14 104h76v20H14z" fill="#FFC94A" />
  <path d="M24 136h56M24 147h44M24 158h52M24 169h34" stroke-width="3.500" stroke-linecap="round" stroke="#8A80AD" />
</g>`;
const Bungkus = ({ x, y, s = 1 }) => html`<g transform=${`translate(${x} ${y}) scale(${s})`} stroke=${T} stroke-width="3" stroke-linejoin="round">
  <path d="M6 12c20 5 88 5 108 0-6 40-6 96 0 136-20-5-88-5-108 0 6-40 6-96 0-136z" fill="#FFB347" />
  <path d="M6 12l4-10 10 7 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-7 4 10c-20 5-88 5-108 0zM6 148l4 10 10-7 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 7 4-10c-20-5-88-5-108 0z" fill="#EB6A1F" />
  <circle cx="60" cy="74" r="34" fill="#FFF3D1" />
  <path d="M40 84c6-22 34-22 40 0-8 8-32 8-40 0z" fill="#EB6A1F" /><path d="M50 78l4 6M60 74v8M70 78l-4 6" stroke-linecap="round" />
  <path d="M30 124h60" stroke-linecap="round" stroke-width="5" stroke="#fff" />
</g>`;
const KODE = [['pewarna', 102], ['pengawet', 211], ['pemanis', 951], ['penguat rasa', 621]];
const Lup = ({ x, y, s = 1, banyak }) => html`<g transform=${`translate(${x} ${y}) scale(${s})`}>
  <path d="M112 112l52 56" stroke=${T} stroke-width="24" stroke-linecap="round" /><path d="M120 121l43 46" stroke="#FFC94A" stroke-width="16" stroke-linecap="round" />
  <circle cx="66" cy="66" r="62" fill="#fff" stroke=${T} stroke-width="4" /><circle cx="66" cy="66" r="52" fill="#F8F6FF" stroke=${T} stroke-width="2.500" />
  ${(banyak ? KODE : KODE.slice(0, 1)).map(([n, k], i) => html`<g class=${banyak ? 'kode' : ''} style=${`--i:${i}`} opacity=${i ? 0 : 1}><text x="66" y="52" text-anchor="middle" font-family="Bricolage, sans-serif" font-weight="700" font-size="15" fill="#5F5878">${n}</text>
  <text x="66" y="80" text-anchor="middle" font-family="Bricolage, sans-serif" font-weight="800" font-size="27" fill=${T}>INS ${k}</text></g>`)}
  <rect x="38" y="90" width="56" height="8" rx="4" fill="#FFC94A" />
</g>`;
const Sinar = ({ cx, cy, n = 11, dari = -172, sampai = -8, r1, r2, w = 13, warna }) => html`<g class="sinar" fill=${warna}>${Array.from({ length: n }, (_, i) => {
  const a = (dari + (sampai - dari) * i / (n - 1)) * Math.PI / 180, b = w * Math.PI / 360, t = (r, s) => `${(cx + r * Math.cos(a + s)).toFixed(1)} ${(cy + r * Math.sin(a + s)).toFixed(1)}`;
  return html`<path style=${`--i:${i}`} d=${`M${t(r1, -b * .55)}L${t(r2, -b)}L${t(r2, b)}L${t(r1, b * .55)}z`} />`;
})}</g>`;
const Kunyit = ({ x, y, putar = 0, warna }) => html`<g transform=${`translate(${x} ${y}) rotate(${putar})`} stroke=${T} stroke-width="3"><rect width="30" height="84" rx="5" fill="#FFC94A" /><path class=${warna === '#B5452C' ? 'reaksi' : ''} d="M1.500 40h27v37a4 4 0 0 1-4 4h-19a4 4 0 0 1-4-4z" fill=${warna} stroke="none" /><rect width="30" height="84" rx="5" fill="none" /></g>`;

export const IlusHero = () => html`<svg class="ilus-hero" viewBox="0 0 560 420" role="img" aria-label="Botol minuman biru, bungkus keripik, kertas uji kunyit, dan kaca pembesar yang memperlihatkan kode INS">
  <${Sinar} cx=${280} cy=${372} r1=${196} r2=${322} warna="#B4E33D" />
  <path class="kubah" d="M74 372a206 206 0 0 1 412 0z" fill="#CDBEFF" />
  <g class="jatuh" style="--i:0"><${Bungkus} x="104" y="180" s="1.24" /></g><g class="jatuh" style="--i:1"><${Botol} x="226" y="82" s="1.32" /></g><g class="jatuh" style="--i:2"><${Kunyit} x="392" y="272" putar="8" warna="#B5452C" /></g><g class="jatuh" style="--i:3"><${Kunyit} x="440" y="280" putar="17" warna="#FFDD85" /></g>
  <g class="jatuh" style="--i:4"><g class="lup-ikut"><g class="ayun"><${Lup} x="322" y="70" s="1.02" banyak /></g></g></g>
  <path d="M22 378h516" stroke=${T} stroke-width="6" stroke-linecap="round" />
</svg>`;

const latar = (c) => html`<rect width="320" height="220" fill=${c} />`;
const bingkai = (isi, judul) => html`<svg viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label=${judul}>${isi}</svg>`;
export const Sampul = {
  1: () => bingkai(html`${latar('#DCD2FF')}<circle cx="236" cy="216" r="126" fill="#C3B1FF" /><${Bungkus} x="44" y="68" s=".92" /><${Botol} x="140" y="26" s=".82" /><${Lup} x="212" y="86" s=".58" />`, 'Bungkus keripik, botol minuman, dan kaca pembesar'),
  2: () => bingkai(html`${latar('#FFE9B8')}<circle cx="80" cy="30" r="90" fill="#FFDD8F" /><${Mangkuk} x="62" y="76" /><${Kunyit} x="236" y="50" putar="10" warna="#B5452C" /><${Kunyit} x="272" y="104" putar="20" warna="#FFDD85" />`, 'Semangkuk bakso dan dua kertas uji kunyit'),
  3: () => bingkai(html`${latar('#FFD3E4')}<circle cx="70" cy="206" r="120" fill="#FFBDD6" /><${Vape} x="126" y="42" />`, 'Vape yang mengeluarkan aerosol'),
  4: () => bingkai(html`${latar('#DFF3A6')}<circle cx="160" cy="236" r="128" fill="#C6E76B" /><${Simpang} x="76" y="22" />`, 'Papan penunjuk dua arah')
};
function Mangkuk({ x, y, s = 1 }) {
  return html`<g transform=${`translate(${x} ${y}) scale(${s})`} stroke=${T} stroke-width="3" stroke-linejoin="round">
    ${[[52, -2], [84, -6], [116, -2]].map(([a, b], i) => html`<path class="asap" style=${`--i:${i}`} d=${`M${a} ${b}c-8-10 8-16 0-28`} fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" />`)}
    <ellipse cx="84" cy="34" rx="82" ry="22" fill="#EB6A1F" /><circle cx="50" cy="24" r="20" fill="#C49A7E" /><circle cx="92" cy="18" r="22" fill="#D2AB90" /><circle cx="128" cy="28" r="17" fill="#C49A7E" />
    <path d="M62 38c14 6 36 6 52-2" stroke="#FFE9B8" stroke-width="6" fill="none" stroke-linecap="round" />
    <path d="M2 34c4 58 36 80 82 80s78-22 82-80c-24 22-140 22-164 0z" fill="#fff" /><path d="M16 62c30 18 106 18 136 0" fill="none" stroke="#5A35E8" stroke-width="6" /><path d="M54 114h60l-5 12H59z" fill="#fff" />
  </g>`;
}
function Vape({ x, y, s = 1 }) {
  return html`<g transform=${`translate(${x} ${y}) scale(${s})`} stroke=${T} stroke-width="3" stroke-linejoin="round">
    <g fill="#fff" stroke="none">${[[72, 8, 20], [102, -4, 26], [136, 8, 20], [108, 16, 20]].map(([a, b, r], i) => html`<circle class="uap" style=${`--i:${i}`} cx=${a} cy=${b} r=${r} />`)}</g>
    <path d="M20 36V14c0-8 24-8 24 0v22" fill="#3A2F63" /><rect x="4" y="36" width="56" height="130" rx="12" fill="#5A35E8" /><rect x="14" y="48" width="36" height="46" rx="6" fill="#DDF1FF" /><path d="M14 70c8-5 14 4 22 1s10-3 14-1v18a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#FF8DB9" stroke="none" /><rect x="14" y="48" width="36" height="46" rx="6" fill="none" /><circle cx="32" cy="120" r="10" fill="#FFC94A" /><path d="M22 146h20" stroke="#CDBEFF" stroke-width="5" stroke-linecap="round" />
  </g>`;
}
function Simpang({ x, y, s = 1 }) {
  return html`<g transform=${`translate(${x} ${y}) scale(${s})`} stroke=${T} stroke-width="3" stroke-linejoin="round">
    <rect x="76" y="0" width="16" height="188" rx="5" fill="#C49A7E" /><g class="papan"><path d="M30 22h112l26 22-26 22H30z" fill="#FFC94A" /><path d="M58 44h50M98 34l12 10-12 10" fill="none" stroke-width="5" stroke-linecap="round" /></g>
    <g class="papan papan-2"><path d="M138 80H26L0 102l26 22h112z" fill="#5A35E8" /><path d="M110 102H60M70 92l-12 10 12 10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" /></g>
  </g>`;
}
const Kopi = ({ x, y, s = 1 }) => html`<g transform=${`translate(${x} ${y}) scale(${s})`} stroke=${T} stroke-width="3" stroke-linejoin="round">
  <path d="M62-22l-8 52" stroke="#EB6A1F" stroke-width="9" stroke-linecap="round" /><path d="M14 34h84l-10 112a10 10 0 0 1-10 9H34a10 10 0 0 1-10-9z" fill="#DDF1FF" /><path d="M18 62h76l-7 82a9 9 0 0 1-9 8H34a9 9 0 0 1-9-8z" fill="#B98560" stroke="none" /><path d="M18 62h76l-2 24c-20 12-52-10-72 4z" fill="#F3DDC6" stroke="none" />
  <path d="M8 20h96v14H8z" fill="#fff" /><rect x="34" y="98" width="44" height="26" rx="6" fill="#FFC94A" />
  <rect x="122" y="38" width="62" height="117" rx="10" fill="#5A35E8" /><path d="M128 30h50l6 12h-62z" fill="#CDBEFF" /><path d="M158 62l-20 34h14l-6 28 22-36h-14z" fill="#FFC94A" />
</g>`;
const kopi = () => bingkai(html`${latar('#FFE3CC')}<circle cx="236" cy="206" r="112" fill="#FFCFA8" /><${Kopi} x="62" y="46" />`, 'Segelas kopi susu dan sekaleng minuman energi');
export const GambarKasus = { kopi, botol: Sampul[1], mangkuk: Sampul[2], vape: Sampul[3], simpang: Sampul[4] };

/** Bingkai bergelombang seperti bunga, berisi suasana meja penyelidikan. */
export function Bunga() {
  const n = 10, R = 168, r = 62;
  return html`<svg viewBox="0 0 480 480" role="img" aria-label="Kertas uji kunyit, mangkuk bakso, dan botol minuman di meja penyelidikan">
    <defs><clipPath id="bunga"><circle cx="240" cy="240" r="172" />${Array.from({ length: n }, (_, i) => html`<circle cx=${240 + R * Math.cos(i * 2 * Math.PI / n)} cy=${240 + R * Math.sin(i * 2 * Math.PI / n)} r=${r} />`)}</clipPath></defs>
    <g clip-path="url(#bunga)"><rect width="480" height="480" fill="#CDBEFF" /><circle cx="330" cy="130" r="120" fill="#DCD2FF" /><rect y="330" width="480" height="150" fill="#FFC94A" /><path d="M0 330h480" stroke=${T} stroke-width="4" />
      <${Botol} x="300" y="96" s="1.16" /><${Mangkuk} x="62" y="226" s="1.3" /><${Kunyit} x="126" y="364" putar="-12" warna="#B5452C" /><${Kunyit} x="186" y="372" putar="4" warna="#FFF3D1" /><${Lup} x="262" y="290" s=".8" />
    </g></svg>`;
}
