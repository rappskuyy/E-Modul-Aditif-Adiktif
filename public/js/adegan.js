import { html, useState, useEffect, bolehGerak } from '/js/inti.js';
/*
 * Simulasi kasus: cerita setiap kasus diperagakan dalam beberapa babak bergambar.
 * Diputar sekali lalu berhenti di babak terakhir supaya tidak terus bergerak saat murid membaca.
 * Mengikuti tombol "Hentikan animasi" dan pengaturan "kurangi gerakan" di perangkat.
 * Elemen beranimasi tidak pernah memakai atribut transform, karena animasi CSS menimpanya.
 */
const T = '#1B1533', KULIT = '#E9B58E', HURUF = 'Bricolage, sans-serif';
const geser = (x, y, s = 1, r = 0) => `translate(${x} ${y})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}`;
const Latar = ({ w = '#fff' }) => html`<rect width="320" height="240" fill=${w} />`;

/** Teks beberapa baris. */
const Tulis = ({ x, y, baris, uk = 11, warna = T, tebal = 700, rata = 'middle', jarak = 1.3 }) => html`<text x=${x} y=${y} font-family=${HURUF} font-size=${uk} font-weight=${tebal} fill=${warna} text-anchor=${rata} stroke="none">${baris.map((b, i) => html`<tspan x=${x} dy=${i ? uk * jarak : 0}>${b}</tspan>`)}</text>`;
/** Balon ucapan. ekor: dua titik di tepi balon lalu ujungnya. */
const Balon = ({ x, y, w, h, ekor, baris, uk = 11, kelas = 'ad-pop', t = '.5s' }) => html`<g class=${kelas} style=${`--t:${t}`} stroke=${T} stroke-width="2.5" stroke-linejoin="round">
  <path d=${`M${ekor[0]}L${ekor[2]}L${ekor[1]}`} fill="#fff" /><rect x=${x} y=${y} width=${w} height=${h} rx="12" fill="#fff" /><path d=${`M${ekor[0]}L${ekor[2]}L${ekor[1]}Z`} fill="#fff" stroke="none" />
  <${Tulis} x=${x + w / 2} y=${y + (h - (baris.length - 1) * uk * 1.3) / 2 + uk * .36} baris=${baris} uk=${uk} /></g>`;
/** Balon pikiran. */
const Pikir = ({ cx, cy, rx, ry, ke, children }) => html`<g class="ad-pop" style="--t:.4s" stroke=${T} stroke-width="2.5" fill="#fff">${ke.map(([x, y, r]) => html`<circle cx=${x} cy=${y} r=${r} />`)}<ellipse cx=${cx} cy=${cy} rx=${rx} ry=${ry} />${children}</g>`;
const Bintang = ({ x, y, r = 6, warna = '#FFC94A' }) => html`<path d=${`M${x} ${y - r}Q${x + r * .2} ${y - r * .2} ${x + r} ${y}Q${x + r * .2} ${y + r * .2} ${x} ${y + r}Q${x - r * .2} ${y + r * .2} ${x - r} ${y}Q${x - r * .2} ${y - r * .2} ${x} ${y - r}Z`} fill=${warna} stroke="none" />`;
const Larang = ({ x, y, r = 24 }) => html`<g class="ad-denyut"><circle cx=${x} cy=${y} r=${r} fill="none" stroke="#E5484D" stroke-width="5" /><path d=${`M${x - r * .7} ${y + r * .7}L${x + r * .7} ${y - r * .7}`} stroke="#E5484D" stroke-width="5" /></g>`;
const Jam = ({ x, y, r = 18 }) => html`<g stroke=${T} stroke-width="3" stroke-linecap="round"><circle cx=${x} cy=${y} r=${r} fill="#fff" />${[0, 1, 2, 3].map((i) => html`<path d=${`M${x + Math.sin(i * Math.PI / 2) * (r - 3)} ${y - Math.cos(i * Math.PI / 2) * (r - 3)}l${Math.sin(i * Math.PI / 2) * -3} ${Math.cos(i * Math.PI / 2) * 3}`} stroke-width="2" />`)}
  <line class="ad-jarum-lambat" x1=${x} y1=${y} x2=${x} y2=${y - r * .48} /><line class="ad-jarum-cepat" x1=${x} y1=${y} x2=${x} y2=${y - r * .74} stroke-width="2.4" /><circle cx=${x} cy=${y} r="2.4" fill=${T} /></g>`;
const Jendela = ({ x, y, w = 86, h = 66, kaca, children }) => html`<g stroke=${T} stroke-width="3"><rect x=${x} y=${y} width=${w} height=${h} rx="6" fill=${kaca} />${children}<path d=${`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} /><rect x=${x} y=${y} width=${w} height=${h} rx="6" fill="none" /></g>`;
const Meja = ({ y = 176, warna = '#B98560', garis = '#8F6243', dari = -4, sampai = 324 }) => html`<g stroke=${T} stroke-width="3"><rect x=${dari} y=${y} width=${sampai - dari} height=${244 - y} fill=${warna} /><path d=${`M${dari} ${y + 9}H${sampai}`} stroke=${garis} stroke-width="2" /></g>`;
const Matahari = ({ x, y, r = 13 }) => html`<g><g class="ad-putar-pelan">${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return html`<path d=${`M${x + Math.cos(a) * (r + 4)} ${y + Math.sin(a) * (r + 4)}L${x + Math.cos(a) * (r + 10)} ${y + Math.sin(a) * (r + 10)}`} stroke="#FFB020" stroke-width="3.5" stroke-linecap="round" />`; })}</g><circle cx=${x} cy=${y} r=${r} fill="#FFC94A" stroke=${T} stroke-width="2.5" /></g>`;
const Awan = ({ x, y, s = 1 }) => html`<path d=${`M${x} ${y}h${44 * s}a${10 * s} ${10 * s} 0 0 0-${8 * s}-${15 * s}a${14 * s} ${14 * s} 0 0 0-${26 * s}-${4 * s}a${10 * s} ${10 * s} 0 0 0-${10 * s} ${19 * s}z`} fill="#fff" stroke=${T} stroke-width="2.5" stroke-linejoin="round" />`;

/* ---------- tokoh ---------- */
const RAMBUT = {
  pendek: 'M-31 4C-34-26-16-37 2-36C22-35 35-23 31 4C28-8 21-15 13-16C6-8-10-9-18-17C-24-11-28-5-31 4Z',
  jabrik: 'M-31 3L-35-13L-26-17L-29-31L-16-27L-12-40L-2-31L6-42L12-30L25-36L22-23L35-19L31 3C26-9 16-16 0-16C-14-16-26-9-31 3Z',
  ikal: 'M-32 6C-40-8-30-34-10-36C-2-44 16-42 22-34C36-30 38-12 32 6C28-6 20-12 10-14C2-8-14-8-22-14C-28-8-30-2-32 6Z'
};
function Mata({ jenis, cx, l, s }) {
  const dalam = cx - s * 6, luar = cx + s * 6;
  if (jenis === 'lebar') return html`<circle cx=${cx} cy="3" r="6.2" fill="#fff" stroke-width="2.4" /><circle cx=${cx + l} cy="3.4" r="2.6" fill=${T} stroke="none" /><path d=${`M${luar - s * 1.5} 1l${-s * 2} 1.2M${luar - s * 1.6} 5l${-s * 2} -1`} stroke="#E5484D" stroke-width="1.1" />`;
  if (jenis === 'kaget') return html`<circle cx=${cx} cy="3" r="5.4" fill="#fff" stroke-width="2.4" /><circle cx=${cx + l} cy="3" r="1.9" fill=${T} stroke="none" />`;
  if (jenis === 'sayu') return html`<path d=${`M${cx - 4.5} 3a4.5 3.4 0 0 0 9 0z`} fill=${T} stroke="none" /><path d=${`M${cx - 6.5} 2.6h13`} stroke-width="3" />`;
  if (jenis === 'pejam') return html`<path d=${`M${cx - 6} 4q6 4 12 0`} fill="none" />`;
  if (jenis === 'senang') return html`<path d=${`M${cx - 6} 5q6-8 12 0`} fill="none" />`;
  return html`<circle cx=${cx + l} cy="3" r="3.7" fill=${T} stroke="none" />`;
}
function Alis({ jenis, cx, s }) {
  const dalam = cx - s * 6, luar = cx + s * 6;
  const d = { sedih: `M${luar} -8L${dalam} -13`, serius: `M${luar} -13L${dalam} -8`, naik: `M${cx - 6} -13q6-4 12 0`, ragu: s < 0 ? `M${cx - 6} -9q6-3 12 0` : `M${cx - 6} -14q6-4 12 0` }[jenis] || `M${cx - 6} -9q6-3 12 0`;
  return html`<path d=${d} fill="none" stroke-width="2.6" />`;
}
const MULUT = { senyum: html`<path d="M-7 13q7 8 14 0" fill="none" />`, tawa: html`<path d="M-9 12q9 13 18 0z" fill="#8A2E3F" />`, datar: html`<path d="M-6 16h12" />`, sedih: html`<path d="M-7 19q7-7 14 0" fill="none" />`, o: html`<ellipse cy="16" rx="3.4" ry="4.4" fill="#8A2E3F" />`, ragu: html`<path d="M-7 16q3.5-3 7 0t7 0" fill="none" />` };

/** Tokoh setengah badan. Titik (0,0) adalah pusat kepala; garis meja ada di y=96. */
function Anak({ x, y, s = 1, kulit = KULIT, rambut = '#2B2140', gaya = 'pendek', kerudung = '#7C5CFF', baju = '#5A35E8', kerah = 'kemeja', nomor, mata = 'buka', alis = 'biasa', mulut = 'senyum', lirik = 0, lelah, pipi = true, miring = 0, children }) {
  const muka = html`${[-1, 1].map((s) => html`<${Mata} jenis=${mata} cx=${s * 11} l=${lirik} s=${s} /><${Alis} jenis=${alis} cx=${s * 11} s=${s} />${lelah && html`<path d=${`M${s * 11 - 5} 10q5 3 10 0`} stroke="#A792D9" stroke-width="2" fill="none" />`}`)}
    ${pipi && html`<circle cx="-19" cy="11" r="5" fill="#FF9DB5" opacity=".55" stroke="none" /><circle cx="19" cy="11" r="5" fill="#FF9DB5" opacity=".55" stroke="none" />`}${MULUT[mulut]}`;
  const kepala = gaya === 'kerudung'
    ? html`<path d="M-36 6C-38-30-20-42 0-42C20-42 38-30 36 6C36 26 44 40 48 58C20 68-20 68-48 58C-44 40-36 26-36 6Z" fill=${kerudung} /><ellipse cy="4" rx="24" ry="27" fill=${kulit} />${muka}<path d="M-25 1C-24-27 24-27 25 1C18-15-18-15-25 1Z" fill=${kerudung} />`
    : html`<circle cx="-30" cy="4" r="6.5" fill=${kulit} /><circle cx="30" cy="4" r="6.5" fill=${kulit} /><circle r="30" fill=${kulit} />${muka}<path d=${RAMBUT[gaya]} fill=${rambut} />`;
  return html`<g transform=${geser(x, y, s)} stroke=${T} stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <rect x="-7" y="20" width="14" height="24" rx="4" fill=${kulit} />
    <path d="M-40 100C-41 58-28 41 0 41C28 41 41 58 40 100Z" fill=${baju} />
    ${kerah === 'kemeja' && html`<path d="M-13 42L0 55L13 42" fill="#fff" /><path d="M0 55V100" stroke-width="2" />`}${kerah === 'tudung' && html`<path d="M-24 44q24 16 48 0" fill="none" /><path d="M-6 54v14M6 54v14" stroke-width="2" />`}
    ${nomor && html`<${Tulis} x=${0} y=${84} baris=${[nomor]} uk=${20} warna="#fff" tebal=${800} />`}
    <g transform=${miring ? `rotate(${miring} 0 28)` : ''}>${kepala}</g>${children}</g>`;
}
/** Lengan dua ruas: bahu, siku, tangan (koordinat tokoh). */
const Lengan = ({ t, baju = '#5A35E8', kulit = KULIT }) => {
  const d = `M${t[0]}L${t[1]}L${t[2]}`, [hx, hy] = t[2].split(' ');
  return html`<g><path d=${d} fill="none" stroke=${T} stroke-width="14" /><path d=${d} fill="none" stroke=${baju} stroke-width="8.5" /><circle cx=${hx} cy=${hy} r="6.5" fill=${kulit} stroke=${T} stroke-width="3" /></g>`;
};

/* ---------- benda ---------- */
const Gelas = ({ x, y, ke = 'kanan', kosong }) => html`<g transform=${geser(x, y)} stroke=${T} stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
  <path d=${ke === 'kiri' ? 'M-2-4L-11-10' : 'M3-4L7-15'} stroke="#EB6A1F" stroke-width="3.5" />
  <path d="M-9 0h18l-2.4 24a3 3 0 0 1-3 2.6h-7.2a3 3 0 0 1-3-2.6z" fill="#DDF1FF" />
  ${!kosong && html`<path d="M-8.2 9h16.4l-1.5 14.6a2.6 2.6 0 0 1-2.6 2.2h-8.2a2.6 2.6 0 0 1-2.6-2.2z" fill="#B98560" stroke="none" /><path d="M-8.2 9h16.4l-.4 4c-5 3-11-2-15.6 1z" fill="#F3DDC6" stroke="none" />`}
  <rect x="-10.5" y="-4" width="21" height="4" rx="1" fill="#fff" /><rect x="-5" y="12" width="10" height="7" rx="2" fill="#FFC94A" stroke-width="1.5" /></g>`;
const Kaleng = ({ x, y }) => html`<g transform=${geser(x, y)} stroke=${T} stroke-width="2.5" stroke-linejoin="round"><rect x="-10" y="0" width="20" height="34" rx="3" fill="#5A35E8" /><path d="M-8-4h16l2 4h-20z" fill="#CDBEFF" /><path d="M1 7l-7 11h5l-2 9 8-12h-5z" fill="#FFC94A" stroke-width="1.5" /></g>`;
/** Botol minuman, titik (0,0) di tengah botol. */
const Botol = ({ x, y, s = 1, r = 0, warna = '#2F7BFF', kilap = '#8FC0FF', label = ['0%', 'GULA'] }) => html`<g transform=${geser(x, y, s, r)} stroke=${T} stroke-width="2.5" stroke-linejoin="round">
  <rect x="-5" y="-27" width="10" height="7" rx="2" fill="#EB6A1F" /><path d="M-4-20h8v4c0 3 6 5 6 11v27a4 4 0 0 1-4 4h-12a4 4 0 0 1-4-4V-5c0-6 6-8 6-11z" fill=${warna} />
  <path d="M-6.5-3v8" stroke=${kilap} stroke-width="2.5" stroke-linecap="round" />
  ${label && html`<rect x="-10" y="4" width="20" height="16" fill="#fff" stroke-width="1.5" /><${Tulis} x=${0} y=${11} baris=${label} uk=${label[0].length > 3 ? 4.4 : 7} jarak=${label[0].length > 3 ? 1.25 : .85} tebal=${800} />`}</g>`;
const Buku = ({ x, y, goyang }) => html`<g stroke=${T} stroke-width="2.5" stroke-linejoin="round"><path d=${`M${x} ${y - 10}L${x - 32} ${y - 14}L${x - 36} ${y + 2}L${x} ${y + 4}Z`} fill="#fff" /><path d=${`M${x} ${y - 10}L${x + 32} ${y - 14}L${x + 36} ${y + 2}L${x} ${y + 4}Z`} fill="#fff" />
  ${[0, 1, 2].map((i) => html`<path class=${goyang ? 'ad-goyang' : ''} style=${`--i:${i}`} d=${`M${x - 28 + i * .8} ${y - 9 + i * 4}l22 1.2M${x + 6} ${y - 8 + i * 4}l22-1.2`} stroke="#8A80AD" stroke-width="1.8" />`)}</g>`;
const Vape = ({ x, y, r = 0 }) => html`<g transform=${geser(x, y, 1, r)} stroke=${T} stroke-width="2" stroke-linejoin="round"><rect x="-4" y="-22" width="8" height="8" rx="2" fill="#3A2F63" /><rect x="-7" y="-15" width="14" height="32" rx="4" fill="#5A35E8" /><rect x="-4" y="-11" width="8" height="10" rx="2" fill="#FFB347" /></g>`;
const Tangan = ({ x, y, s = 1, r = 0, noda }) => html`<g transform=${geser(x, y, s, r)} stroke=${T} stroke-width="2.5" stroke-linejoin="round"><path d="M40-12H8v24h32" fill="#fff" /><path d="M8-12C-4-12-12-7-12 0s8 12 20 12z" fill=${KULIT} /><path d="M-8-6c-6-1-10 2-10 5" fill="none" />
  ${noda && html`<g class="ad-pop" style="--t:1.2s"><circle cx="-8" cy="-3" r="3.2" fill="#E5484D" stroke="none" /><circle cx="-3" cy="5" r="2.6" fill="#E5484D" stroke="none" /><circle cx="-10" cy="4" r="1.8" fill="#E5484D" stroke="none" /></g>`}</g>`;
const Lalat = ({ x, y }) => html`<g><ellipse class="ad-sayap" cx=${x - 3} cy=${y - 4} rx="4" ry="5" fill="#E8F4FF" stroke=${T} stroke-width="1.2" /><ellipse class="ad-sayap" cx=${x + 3} cy=${y - 4} rx="4" ry="5" fill="#E8F4FF" stroke=${T} stroke-width="1.2" /><ellipse cx=${x} cy=${y} rx="5" ry="3.6" fill="#2B2140" /></g>`;
const Keripik = ({ x, y, w = '#FF5FA2' }) => html`<g stroke=${T} stroke-width="2"><ellipse cx=${x} cy=${y} rx="15" ry="6" fill=${w} /><ellipse cx=${x - 5} cy=${y - 1} rx="4" ry="1.6" fill="#FF2E7E" stroke="none" /><ellipse cx=${x + 6} cy=${y + 1} rx="3" ry="1.3" fill="#FFC2DC" stroke="none" /></g>`;

/* ---------- adegan ---------- */
const MALAM = '#2D2860', BIRU = '#3E8BFF';
const fajar = [
  { teks: 'Pekan ujian: Fajar begadang. Setiap hari ia minum satu kaleng minuman energi dan dua gelas kopi susu.', lama: 7000, gambar: () => html`<${Latar} w=${MALAM} />
    <${Jendela} x=${18} y=${20} kaca="#1E1A48"><circle cx="80" cy="38" r="10" fill="#FFE9A8" stroke="none" /><circle cx="85" cy="34" r="9" fill="#1E1A48" stroke="none" />${[[32, 34], [50, 70], [62, 30], [94, 72], [36, 76]].map(([a, b], i) => html`<g class="ad-kedip" style=${`--i:${i}`}><${Bintang} x=${a} y=${b} r=${3.4} warna="#FFF3D1" /></g>`)}<//>
    <${Jam} x=${268} y=${42} /><${Tulis} x=${268} y=${76} baris=${['pukul 01.00']} uk=${10} warna="#CDBEFF" />
    <${Anak} x=${160} y=${82} gaya="jabrik" baju=${BIRU} kerah="tudung" mata="lebar" mulut="datar" lelah>
      <${Lengan} t=${['-28 50', '-40 80', '-16 92']} baju=${BIRU} />
      <g class="ad-pose-1"><${Gelas} x=${42} y=${70} /><${Lengan} t=${['28 50', '40 76', '33 88']} baju=${BIRU} /></g>
      <g class="ad-pose-2"><${Gelas} x=${34} y=${46} /><${Lengan} t=${['28 50', '42 72', '26 60']} baju=${BIRU} /></g>
      <g class="ad-pose-3"><${Gelas} x=${13} y=${24} ke="kiri" /><${Lengan} t=${['28 50', '-6 60', '4 38']} baju=${BIRU} /></g><//>
    <path d="M206 104L176 178H300L262 104Z" fill="#FFE9A8" opacity=".16" />
    <${Meja} /><${Buku} x=${150} y=${186} /><${Kaleng} x=${246} y=${144} /><${Gelas} x=${92} y=${152} kosong /><${Gelas} x=${66} y=${152} kosong />
    <g stroke=${T} stroke-width="3" stroke-linejoin="round"><path d="M290 180V124L262 102" fill="none" stroke-width="4" /><path d="M242 98l22-14 12 18z" fill="#FFC94A" /></g>` },
  { teks: 'Ujian selesai. Fajar langsung berhenti minum kopi dan minuman energi.', lama: 5000, gambar: () => html`<${Latar} w="#E3F2FF" />
    <${Jendela} x=${18} y=${20} kaca="#BDE3FF"><${Matahari} x=${44} y=${42} r=${11} /><${Awan} x=${64} y=${76} s=${.7} /><//>
    <g stroke=${T} stroke-width="3"><rect x="222" y="18" width="80" height="72" rx="6" fill="#fff" /><path d="M222 38h80" /><rect x="222" y="18" width="80" height="20" rx="6" fill="#EB6A1F" /><${Tulis} x=${262} y=${32} baris=${['UJIAN']} uk=${11} warna="#fff" tebal=${800} />
      <g class="ad-stempel"><rect x="232" y="50" width="60" height="26" rx="5" fill="none" stroke="#2E9E5B" stroke-width="3" /><${Tulis} x=${262} y=${67} baris=${['SELESAI']} uk=${10.5} warna="#2E9E5B" tebal=${800} /></g></g>
    <${Anak} x=${160} y=${82} gaya="jabrik" baju=${BIRU} kerah="tudung" mata="senang" mulut="senyum">
      <${Lengan} t=${['-28 50', '-40 80', '-20 92']} baju=${BIRU} /><${Lengan} t=${['28 50', '40 80', '20 92']} baju=${BIRU} /><//>
    <${Meja} /><${Gelas} x=${236} y=${150} kosong /><${Kaleng} x=${262} y=${143} /><${Larang} x=${249} y=${158} r=${26} />` },
  { teks: 'Sehari kemudian: kepala Fajar sakit, badannya lemas, dan ia sulit berkonsentrasi.', lama: 6000, gambar: () => html`<${Latar} w="#E9E3F4" />
    <g transform="translate(158 42) scale(1 .38)"><g class="ad-orbit"><circle r="40" fill="none" />${[[40, 0], [-40, 0], [0, 40], [0, -40]].map(([a, b]) => html`<${Bintang} x=${a} y=${b} r=${9} />`)}</g></g>
    ${[[98, 66, 1], [104, 92, -1]].map(([a, b], i) => html`<path class="ad-denyut" style=${`--i:${i}`} d=${`M${a} ${b}l9-5-2 9 9-4`} stroke="#E5484D" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" />`)}
    <g stroke=${T} stroke-width="2.5"><rect x="52" y="118" width="30" height="15" rx="3" fill="#fff" /><rect x="82" y="122" width="4" height="7" rx="1" fill=${T} /><rect class="ad-kedip" x="55" y="121" width="7" height="9" rx="1" fill="#E5484D" stroke="none" /></g>
    <${Anak} x=${160} y=${84} gaya="jabrik" baju=${BIRU} kerah="tudung" mata="sayu" alis="sedih" mulut="sedih" lelah pipi=${false} miring=${-10}>
      <${Lengan} t=${['28 50', '42 84', '16 94']} baju=${BIRU} /><${Lengan} t=${['-28 50', '-36 90', '-27 24']} baju=${BIRU} /><//>
    <${Meja} warna="#A98568" /><${Buku} x=${196} y=${188} goyang />
    <${Balon} x=${186} y=${10} w=${126} h=${56} ekor=${['204 66', '222 66', '186 84']} baris=${['"Kayaknya aku nggak', 'bisa melek tanpa', 'kopi."']} uk=${10.5} t="1.2s" />` }
];

const SERAGAM = '#FFFFFF', KULIT_RAKA = '#D9A27A';
const raka = [
  { teks: 'Sepulang sekolah, Raka membeli minuman botol berwarna biru terang bertuliskan "0% Gula".', lama: 5500, gambar: () => html`<${Latar} w="#CFEAFF" /><${Matahari} x=${36} y=${34} /><${Awan} x=${86} y=${44} /><${Awan} x=${126} y=${24} s=${.6} />
    <g stroke=${T} stroke-width="3"><rect x="180" y="58" width="150" height="190" fill="#FFE3B3" />${Array.from({ length: 6 }, (_, i) => html`<path d=${`M${172 + i * 26} 50h26v18a13 10 0 0 1-26 0z`} fill=${i % 2 ? '#fff' : '#EB6A1F'} />`)}
      <rect x="214" y="90" width="90" height="160" rx="8" fill="#DDF1FF" />${[132, 176].map((y) => html`<path d=${`M214 ${y}h90`} />`)}</g>
    ${[[230, 116, '#2F7BFF'], [252, 116, '#FF9F1C'], [274, 116, '#2F7BFF'], [292, 116, '#4CC38A'], [232, 160, '#FF9F1C'], [256, 160, '#2F7BFF'], [280, 160, '#4CC38A']].map(([a, b, w]) => html`<${Botol} x=${a} y=${b} s=${.42} warna=${w} label=${null} />`)}
    <${Anak} x=${104} y=${122} s=${1.25} kulit=${KULIT_RAKA} baju=${SERAGAM}><path d="M-24 46L28 100" stroke="#5A35E8" stroke-width="7" />
      <${Lengan} t=${['-28 50', '-38 80', '-36 104']} baju=${SERAGAM} kulit=${KULIT_RAKA} />
      <g class="ad-angguk"><${Botol} x=${46} y=${6} s=${1.05} /><${Lengan} t=${['28 50', '50 74', '38 34']} baju=${SERAGAM} kulit=${KULIT_RAKA} /></g><//>` },
  { teks: 'Ternyata rasanya sangat manis. Raka bingung: katanya tidak ada gulanya?', lama: 7000, gambar: () => html`<${Latar} w="#E6F2FF" />
    ${[[60, 60], [262, 70], [240, 168], [72, 170]].map(([a, b], i) => html`<g class="ad-letup" style=${`--t:${i * .12}s`}><${Bintang} x=${a} y=${b} r=${10} warna=${i % 2 ? '#FF8DB9' : '#FFC94A'} /></g>`)}
    <${Anak} x=${150} y=${124} s=${1.25} kulit=${KULIT_RAKA} baju=${SERAGAM} mata="kaget" alis="naik" mulut="o"><path d="M-24 46L28 100" stroke="#5A35E8" stroke-width="7" />
      <${Lengan} t=${['-28 50', '-38 80', '-36 104']} baju=${SERAGAM} kulit=${KULIT_RAKA} />
      <g class="ad-pose-1"><${Botol} x=${42} y=${58} /><${Lengan} t=${['28 50', '46 84', '33 82']} baju=${SERAGAM} kulit=${KULIT_RAKA} /></g>
      <g class="ad-pose-2"><${Botol} x=${30} y=${40} r=${-45} /><${Lengan} t=${['28 50', '50 66', '36 48']} baju=${SERAGAM} kulit=${KULIT_RAKA} /></g>
      <g class="ad-pose-3"><${Botol} x=${19} y=${1} r=${-130} /><${Lengan} t=${['28 50', '50 30', '32 -6']} baju=${SERAGAM} kulit=${KULIT_RAKA} /></g><//>
    <${Balon} kelas="ad-letup" x=${206} y=${14} w=${104} h=${36} ekor=${['216 50', '232 50', '196 70']} baris=${['Manis banget!']} uk=${12} />` },
  { teks: 'Raka membalik botol dan membaca komposisinya. Dari mana rasa manis dan warna birunya?', lama: 6500, gambar: () => html`<${Latar} w="#E6F2FF" />
    ${['?', '?', '?'].map((q, i) => html`<g class="ad-melayang" style=${`--i:${i}`}><${Tulis} x=${40 + i * 30} y=${40 - (i % 2) * 14} baris=${[q]} uk=${24} warna=${['#5A35E8', '#EB6A1F', '#2F7BFF'][i]} tebal=${800} /></g>`)}
    <${Anak} x=${76} y=${132} s=${1.12} kulit=${KULIT_RAKA} baju=${SERAGAM} alis="ragu" mulut="ragu" lirik=${2.5}><path d="M-24 46L28 100" stroke="#5A35E8" stroke-width="7" />
      <${Lengan} t=${['28 50', '50 74', '50 52']} baju=${SERAGAM} kulit=${KULIT_RAKA} /><${Botol} x=${56} y=${40} label=${null} /><//>
    <g stroke=${T} stroke-width="2.5"><rect x="146" y="16" width="162" height="208" rx="10" fill="#FFFEFA" /><path d="M156 44h142" /></g>
    <rect class="ad-pindai" x="152" y="52" width="150" height="15" rx="3" fill="#FFC94A" opacity=".4" />
    <${Tulis} x=${227} y=${36} baris=${['Komposisi']} uk=${13} tebal=${800} />
    <${Tulis} x=${156} y=${63} rata="start" tebal=${600} uk=${9.3} jarak=${1.52} baris=${['air, pengatur keasaman asam', 'sitrat (INS 330), pemanis', 'buatan sukralosa (INS 955)', 'dan asesulfam-K (INS 950),', 'perisa sintetis blueberry,', 'pengawet natrium benzoat', '(INS 211), pewarna sintetis', 'biru berlian FCF (INS 133).']} />` }
];

const empat = [
  { teks: 'Kasus A: bakso tetap kenyal dan tidak basi walau sudah tiga hari di suhu ruang. Harganya jauh lebih murah.', lama: 6500, gambar: () => html`<${Latar} w="#FFF1D6" />
    <g stroke=${T} stroke-width="3"><rect x="18" y="20" width="70" height="74" rx="6" fill="#fff" /><rect x="18" y="20" width="70" height="20" rx="6" fill="#EB6A1F" /><${Tulis} x=${53} y=${34} baris=${['HARI KE']} uk=${9.5} warna="#fff" tebal=${800} /></g>
    ${['1', '2', '3'].map((n, i) => html`<g class=${`ad-hari ad-hari-${i + 1}`}><${Tulis} x=${53} y=${82} baris=${[n]} uk=${36} tebal=${800} /></g>`)}
    <g stroke=${T} stroke-width="3"><path d="M272 26v64" stroke-width="12" stroke-linecap="round" /><path d="M272 26v64" stroke="#fff" stroke-width="6" stroke-linecap="round" /><path d="M272 58v32" stroke="#E5484D" stroke-width="6" stroke-linecap="round" /><circle cx="272" cy="96" r="9" fill="#E5484D" /></g>
    <${Tulis} x=${272} y=${122} baris=${['suhu ruang']} uk=${10} />
    <path d="M210 0v28" stroke=${T} stroke-width="2" /><g stroke=${T} stroke-width="2.5"><path d="M178 28h60l10 14-10 14h-60z" fill="#B4E33D" /></g><${Tulis} x=${208} y=${47} baris=${['Rp5.000']} uk=${12} tebal=${800} />
    <${Meja} y=${180} warna="#F3B562" garis="#D99A43" />
    <g stroke=${T} stroke-width="3" stroke-linejoin="round">${[[124, 140], [152, 132], [180, 140], [138, 120], [168, 118]].map(([a, b], i) => html`<g class="ad-kenyal" style=${`--i:${i}`}><circle cx=${a} cy=${b} r="17" fill=${i % 2 ? '#D2AB90' : '#C49A7E'} /><path d=${`M${a - 7} ${b - 6}q4-4 9-2`} stroke="#E9CDB8" stroke-width="2.5" fill="none" /></g>`)}
      <path d="M92 142c4 44 30 52 60 52s56-8 60-52z" fill="#fff" /><path d="M104 160c28 12 68 12 96 0" fill="none" stroke="#5A35E8" stroke-width="5" /></g>` },
  { teks: 'Kasus B: Kirana (45 kg) minum 3 botol minuman "rendah kalori" setiap hari. Tiap botol mengandung siklamat 200 mg.', lama: 7000, gambar: () => html`<${Latar} w="#FFE6CC" />
    <g stroke=${T} stroke-width="2.5"><rect x="12" y="14" width="64" height="30" rx="15" fill="#fff" /></g><${Tulis} x=${44} y=${34} baris=${['45 kg']} uk=${13} tebal=${800} />
    <${Anak} x=${84} y=${128} s=${1.2} gaya="kerudung" kerudung="#FF8DB9" baju="#FFFFFF" kerah="none" kulit="#F2C4A0">
      <${Lengan} t=${['28 50', '44 80', '30 70']} baju="#FFFFFF" kulit="#F2C4A0" /><${Botol} x=${38} y=${66} s=${.85} warna="#FF9F1C" kilap="#FFD08A" label=${['rendah', 'kalori']} /><//>
    <${Meja} y=${186} dari=${160} warna="#F3B562" garis="#D99A43" />
    ${[196, 236, 276].map((a, i) => html`<g class="ad-muncul" style=${`--i:${i}`}><${Botol} x=${a} y=${152} s=${1.15} warna="#FF9F1C" kilap="#FFD08A" label=${['rendah', 'kalori']} /></g>`)}
    <g stroke=${T} stroke-width="2.5"><rect x="176" y="22" width="128" height="58" rx="12" fill="#fff" /></g>
    <${Tulis} x=${240} y=${44} baris=${['3 botol setiap hari', 'siklamat 200 mg/botol']} uk=${10.5} jarak=${1.5} />` },
  { teks: 'Kasus C: kerupuk berwarna merah muda menyala, warnanya tidak merata, dan meninggalkan bekas merah di tangan.', lama: 6000, gambar: () => html`<${Latar} w="#FDE7EF" />
    <${Meja} y=${182} warna="#E9C08F" garis="#C99A5F" />
    <g stroke=${T} stroke-width="3" stroke-linejoin="round"><rect x="34" y="56" width="120" height="128" rx="16" fill="#EAF6FF" /><rect x="40" y="38" width="108" height="20" rx="6" fill="#EB6A1F" /></g>
    ${[[66, 168, '#FF5FA2'], [100, 170, '#FF3D8B'], [130, 168, '#FF8DC1'], [80, 154, '#FF3D8B'], [116, 152, '#FF5FA2'], [62, 138, '#FF8DC1'], [96, 136, '#FF5FA2'], [128, 138, '#FF3D8B'], [80, 120, '#FF5FA2'], [114, 118, '#FF8DC1'], [96, 102, '#FF3D8B']].map(([a, b, w]) => html`<${Keripik} x=${a} y=${b} w=${w} />`)}
    <rect x="44" y="66" width="12" height="100" rx="6" fill="#fff" opacity=".6" />
    ${[0, 1, 2, 3].map((i) => html`<g class="ad-kedip" style=${`--i:${i}`}><${Bintang} x=${[186, 300, 196, 292][i]} y=${[60, 70, 140, 150][i]} r=${7} warna="#FF5FA2" /></g>`)}
    <g class="ad-angguk"><${Keripik} x=${206} y=${104} /><${Tangan} x=${232} y=${112} s=${1.6} noda /></g>
    <g class="ad-pop" style="--t:1.6s"><${Tulis} x=${252} y=${206} baris=${['bekas merah!']} uk=${11} warna="#B42345" /></g>` },
  { teks: 'Kasus D: tahu di lapak pasar tidak dihinggapi lalat, teksturnya kaku, dan baunya menyengat walau dijual sejak pagi tanpa pendingin.', lama: 7000, gambar: () => html`<${Latar} w="#E6F6D9" />
    <g class="ad-lintas"><${Matahari} x=${30} y=${34} /></g>
    <g stroke=${T} stroke-width="2.5"><rect x="214" y="58" width="96" height="30" rx="15" fill="#fff" /><path d="M232 64v18M224 68l16 10M224 78l16-10" stroke="#3E8BFF" stroke-width="2" /><path d="M222 82l20-20" stroke="#E5484D" stroke-width="3" /></g>
    <${Tulis} x=${276} y=${77} baris=${['tanpa es']} uk=${10.5} />
    ${[0, 1, 2].map((i) => html`<path class="ad-uap" style=${`--i:${i}`} d=${`M${130 + i * 26} 108q-6-8 0-14t0-14`} fill="none" stroke="#9BBF5A" stroke-width="3" stroke-linecap="round" />`)}
    <g class="ad-lalat-1"><${Lalat} x=${40} y=${110} /></g><g class="ad-lalat-2"><${Lalat} x=${290} y=${126} /></g>
    <${Meja} y=${150} warna="#C49A7E" />
    <g stroke=${T} stroke-width="2.5" stroke-linejoin="round"><rect x="86" y="132" width="148" height="18" rx="4" fill="#9AA5B1" />${[[96, 112], [126, 112], [156, 112], [186, 112], [111, 96], [141, 96], [171, 96]].map(([a, b]) => html`<rect x=${a} y=${b} width="28" height="20" rx="3" fill="#FFF3C4" />`)}</g>` }
];

const JERSEY = '#EB6A1F';
const dimas = [
  { teks: 'Sabtu sore, Dimas nongkrong bersama teman-teman satu tim futsal.', lama: 5000, gambar: () => html`<${Latar} w="#FFD0A1" /><circle cx="160" cy="150" r="54" fill="#FFAA6B" />
    <g stroke="#fff" stroke-width="5" fill="none"><path d="M40 160V70h240v90" /></g><g stroke="#fff" stroke-width="1" opacity=".7">${Array.from({ length: 11 }, (_, i) => html`<path d=${`M${60 + i * 20} 72v88`} />`)}${[90, 110, 130, 150].map((y) => html`<path d=${`M42 ${y}h236`} />`)}</g>
    <rect y="158" width="320" height="82" fill="#6BBF59" />
    <${Anak} x=${66} y=${146} s=${.92} baju=${JERSEY} kerah="none" gaya="ikal" kulit="#C98B62" mata="senang" mulut="tawa" nomor="4" />
    <${Anak} x=${254} y=${146} s=${.92} baju=${JERSEY} kerah="none" kulit="#F0C6A2" rambut="#5A3A28" mata="senang" mulut="tawa" nomor="9" />
    <${Anak} x=${160} y=${138} s=${1.02} baju=${BIRU} kerah="none" kulit="#DDA27C" mata="senang" mulut="tawa" nomor="7" />
    <g class="ad-pantul"><circle cx="300" cy="216" r="12" fill="#fff" stroke=${T} stroke-width="2.5" /><path d="M300 210l5 4-2 6h-6l-2-6z" fill=${T} /></g>` },
  { teks: 'Seorang teman menyodorkan vape rasa mangga: "Cobain sekali doang, Dim. Nggak bakal kecanduan. Yang lain juga udah nyoba."', lama: 7000, gambar: () => html`<${Latar} w="#FFD0A1" /><circle cx="160" cy="150" r="54" fill="#FFAA6B" />
    <rect y="158" width="320" height="82" fill="#6BBF59" />
    <${Anak} x=${66} y=${146} s=${.92} baju=${JERSEY} kerah="none" gaya="ikal" kulit="#C98B62" mulut="senyum" lirik=${3} nomor="4" />
    <${Anak} x=${160} y=${138} s=${1.02} baju=${BIRU} kerah="none" kulit="#DDA27C" mata="kaget" alis="naik" mulut="o" nomor="7" />
    <${Anak} x=${254} y=${146} s=${.92} baju=${JERSEY} kerah="none" kulit="#F0C6A2" rambut="#5A3A28" mulut="senyum" lirik=${-3} nomor="9">
      <g class="ad-sodor"><${Lengan} t=${['-28 50', '-52 70', '-72 50']} baju=${JERSEY} kulit="#F0C6A2" /><${Vape} x=${-78} y=${42} r=${-20} /></g><//>
    <${Balon} x=${176} y=${8} w=${136} h=${58} ekor=${['258 66', '276 66', '262 96']} baris=${['"Cobain sekali doang,', 'Dim. Nggak bakal', 'kecanduan."']} uk=${10.5} t=".9s" />` },
  { teks: 'Semua mata melihat ke arah Dimas. Ia tidak ingin dianggap cupu, tetapi ia juga ingat apa yang dipelajarinya tentang nikotin.', lama: 7000, gambar: () => html`<${Latar} w="#F7BE8E" /><circle cx="160" cy="150" r="54" fill="#F39A5E" />
    <rect y="158" width="320" height="82" fill="#5DAA4D" />
    <${Anak} x=${66} y=${146} s=${.92} baju=${JERSEY} kerah="none" gaya="ikal" kulit="#C98B62" mulut="datar" lirik=${3} nomor="4" />
    <${Anak} x=${254} y=${146} s=${.92} baju=${JERSEY} kerah="none" kulit="#F0C6A2" rambut="#5A3A28" mulut="datar" lirik=${-3} nomor="9">
      <${Lengan} t=${['-28 50', '-52 70', '-72 50']} baju=${JERSEY} kulit="#F0C6A2" /><${Vape} x=${-78} y=${42} r=${-20} /><//>
    <${Anak} x=${160} y=${138} s=${1.02} baju=${BIRU} kerah="none" kulit="#DDA27C" alis="ragu" mulut="ragu" nomor="7" />
    <path class="ad-tetes" d="M196 112q4 6 0 9q-4-3 0-9z" fill="#7CC6FF" stroke=${T} stroke-width="1.5" />
    <${Pikir} cx=${160} cy=${40} rx=${92} ry=${30} ke=${[[150, 96, 4], [144, 84, 6.5]]}><path d="M160 16v48" stroke-dasharray="4 4" stroke-width="2" />
      <${Tulis} x=${116} y=${36} baris=${['Nanti dibilang', 'cupu...']} uk=${10.5} /><${Tulis} x=${204} y=${36} baris=${['Tapi nikotin', 'itu...']} uk=${10.5} /><//>` }
];

const nisa = [
  { teks: 'Nisa, bendahara kelas, harus membeli konsumsi class meeting untuk 30 orang dengan uang kas terbatas.', lama: 5500, gambar: () => html`<${Latar} w="#E8F4FF" />
    <g class="ad-angguk"><g stroke=${T} stroke-width="2.5"><rect x="186" y="22" width="120" height="150" rx="8" fill="#fff" /><path d="M200 60h92M200 86h92M200 112h92" stroke="#D9D1F2" /></g>
      <${Tulis} x=${246} y=${44} baris=${['Konsumsi']} uk=${12} tebal=${800} /><${Tulis} x=${202} y=${78} rata="start" baris=${['30 orang', 'Uang kas:', 'terbatas']} uk=${11} jarak=${2.2} tebal=${600} /></g>
    ${[0, 1].map((i) => html`<circle cx=${226 + i * 22} cy="200" r="10" fill="#FFC94A" stroke=${T} stroke-width="2.5" />`)}
    <${Anak} x=${100} y=${124} s=${1.22} gaya="kerudung" kerudung="#2E9E5B" baju="#FFFFFF" kerah="none" kulit="#E2A982" alis="ragu" mulut="datar" lirik=${3}>
      <${Lengan} t=${['28 50', '50 80', '40 64']} baju="#FFFFFF" kulit="#E2A982" /><rect x="36" y="54" width="22" height="16" rx="3" fill="#5A35E8" /><//>` },
  { teks: 'Pilihan termurah di pasar: jajanan merah dan kuning mencolok tanpa nomor izin edar. Beberapa teman mendesak.', lama: 7000, gambar: () => html`<${Latar} w="#FFF4D6" />
    <${Meja} y=${150} warna="#C49A7E" />
    <g stroke=${T} stroke-width="2.5" stroke-linejoin="round">${[[34, '#FF3B30'], [76, '#FFD60A'], [118, '#FF5E3A'], [160, '#FFE14D']].map(([a, w], i) => html`<g class="ad-muncul" style=${`--i:${i * .4}`}><path d=${`M${a} 104l4-5 4 5 4-5 4 5 4-5 4 5 4-5 4 5 4-5v46h-36z`} fill=${w} /><circle cx=${a + 18} cy="126" r="7" fill="#fff" opacity=".7" stroke="none" /></g>`)}</g>
    <g class="ad-goyang"><g stroke=${T} stroke-width="2.5"><rect x="50" y="62" width="104" height="26" rx="6" fill="#fff" /></g><${Tulis} x=${102} y=${80} baris=${['tanpa izin edar']} uk=${11} warna="#B42345" /></g>
    <${Balon} x=${8} y=${8} w=${168} h=${42} ekor=${['30 50', '48 50', '14 70']} baris=${['"Udah, beli yang murah aja,', 'yang penting banyak."']} uk=${10.5} t=".9s" />
    <${Anak} x=${258} y=${136} s=${1.02} gaya="kerudung" kerudung="#2E9E5B" baju="#FFFFFF" kerah="none" kulit="#E2A982" alis="ragu" mulut="ragu" lirik=${-3} />` }
];

export const ADEGAN = { kopi: fajar, botol: raka, mangkuk: empat, simpang: dimas, belanja: nisa };

const IK = { putar: 'M8 5v14l11-7z', jeda: 'M7 5h3v14H7zM14 5h3v14h-3z', ulang: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4' };
const Ik = ({ n }) => html`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill=${n === 'ulang' ? 'none' : 'currentColor'} stroke=${n === 'ulang' ? 'currentColor' : 'none'} stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d=${IK[n]} /></svg>`;

/** Simulasi bergambar untuk satu kasus. */
export function Adegan({ nama }) {
  const babak = ADEGAN[nama], [i, setI] = useState(0), [jalan, setJalan] = useState(bolehGerak), [usai, setUsai] = useState(false);
  useEffect(() => {
    if (!jalan) return;
    const t = setTimeout(() => { if (i < babak.length - 1) setI(i + 1); else { setJalan(false); setUsai(true); } }, babak[i].lama);
    return () => clearTimeout(t);
  }, [i, jalan]);
  const putar = () => { if (jalan) return setJalan(false); if (usai || i === babak.length - 1) { setI(0); setUsai(false); } setJalan(true); };
  const ke = (n) => { setJalan(false); setUsai(n === babak.length - 1); setI(n); };
  const b = babak[i];
  return html`<figure class=${`adegan ${jalan ? '' : 'diam'}`}>
    <svg key=${i} class="ad-babak" viewBox="0 0 320 240" role="img" aria-label=${b.teks}>${b.gambar()}</svg>
    <figcaption aria-live="polite"><span class="adegan-ke">${i + 1}/${babak.length}</span> ${b.teks}</figcaption>
    <div class="adegan-kaki"><button type="button" class="adegan-tbl" aria-label=${jalan ? 'Jeda simulasi' : usai ? 'Putar ulang simulasi' : 'Putar simulasi'} title=${jalan ? 'Jeda' : usai ? 'Putar ulang' : 'Putar'} onClick=${putar}><${Ik} n=${jalan ? 'jeda' : usai ? 'ulang' : 'putar'} /></button>
      <div class="adegan-titik" role="group" aria-label="Pilih babak">${babak.map((_, n) => html`<button type="button" aria-label=${`Babak ${n + 1}`} aria-current=${n === i ? 'step' : undefined} onClick=${() => ke(n)}></button>`)}</div>
      ${jalan && html`<span class="adegan-batang" key=${`b${i}`} style=${`--lama:${b.lama}ms`}></span>`}</div></figure>`;
}
