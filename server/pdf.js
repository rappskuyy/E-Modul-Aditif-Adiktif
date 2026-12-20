// Pembuat PDF satu halaman A4 untuk Kartu Komitmen, tanpa pustaka tambahan.
const LEBAR = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const KHUSUS = { '–': 150, '—': 151, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '…': 133 };
// Huruf bertanda di luar Latin-1 (misalnya ā dan ḥ) ditulis dengan huruf dasarnya.
const bita = (s) => [...s].map((c) => { const d = c.codePointAt(0) < 256 ? c : c.normalize('NFD')[0]; return KHUSUS[c] ?? (d.codePointAt(0) < 256 ? d.codePointAt(0) : 63); });
const lebar = (s, u, tebal) => bita(s).reduce((a, b) => a + (LEBAR[b - 32] ?? 556), 0) / 1000 * u * (tebal ? 1.06 : 1);
const aman = (s) => bita(s).map((b) => b === 40 || b === 41 || b === 92 ? '\\' + String.fromCharCode(b) : b < 32 ? ' ' : b > 126 ? '\\' + b.toString(8).padStart(3, '0') : String.fromCharCode(b)).join('');

function bungkus(teks, maks, u, tebal) {
  const hasil = [];
  for (const par of String(teks || '').split(/\r?\n/)) {
    let b = '';
    for (let kata of par.split(/\s+/)) {
      while (lebar(kata, u, tebal) > maks) { let n = kata.length; while (lebar(kata.slice(0, n), u, tebal) > maks) n--; if (b) { hasil.push(b); b = ''; } hasil.push(kata.slice(0, n)); kata = kata.slice(n); }
      const coba = b ? b + ' ' + kata : kata;
      if (lebar(coba, u, tebal) > maks) { hasil.push(b); b = kata; } else b = coba;
    }
    hasil.push(b);
  }
  return hasil;
}
const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ');

export function kartuKomitmen({ nama, kelas, isi, tanggal, pembuka = '', penutup = '' }) {
  const op = [];
  const kotak = (x, y, w, h, warna) => op.push(`${rgb(warna)} rg ${x} ${y} ${w} ${h} re f`);
  const garis = (x1, y1, x2, y2) => op.push(`${rgb('#8A80AD')} RG 0.8 w ${x1} ${y1} m ${x2} ${y2} l S`);
  const tulis = (s, x, y, u, { tebal = false, warna = '#1B1533' } = {}) => op.push(`BT ${rgb(warna)} rg /${tebal ? 'F2' : 'F1'} ${u} Tf ${x} ${y} Td (${aman(s)}) Tj ET`);
  kotak(0, 702, 595, 140, '#5A35E8');
  kotak(48, 730, 6, 72, '#FFC94A');
  tulis('Kartu Komitmen Pribadi', 68, 772, 27, { tebal: true, warna: '#FFFFFF' });
  tulis('E-Modul Zat Aditif dan Adiktif, SMP Islam Binakheir School', 68, 744, 11.5, { warna: '#FFFFFF' });
  tulis('Nama', 48, 664, 10.5, { warna: '#5F5878' }); tulis(nama, 48, 646, 14, { tebal: true });
  tulis('Kelas', 400, 664, 10.5, { warna: '#5F5878' }); tulis(kelas, 400, 646, 14, { tebal: true });
  // Ukuran huruf dikecilkan bila isian panjang, supaya tanda tangan selalu muat di halaman yang sama.
  let u = 12, baris;
  const hitung = () => isi.map((b) => ({ label: b.label, teks: bungkus(b.teks, 499, u) }));
  for (baris = hitung(); baris.reduce((a, b) => a + 34 + b.teks.length * u * 1.4, 0) > 330 && u > 6; baris = hitung()) u -= 0.5;
  let y = 606;
  for (const t of bungkus(`${pembuka} Aku, ${nama}, berkomitmen untuk:`.trim(), 499, 12.5, true)) { tulis(t, 48, y, 12.5, { tebal: true }); y -= 18; }
  y -= 14;
  for (const b of baris) {
    tulis(b.label, 48, y, 10.5, { tebal: true, warna: '#5A35E8' }); y -= 18;
    for (const t of b.teks) { tulis(t, 48, y, u); y -= u * 1.4; }
    y -= 16;
  }
  for (const t of bungkus(penutup, 499, 11.5)) { tulis(t, 48, y, 11.5); y -= 16; }
  tulis(`Dicetak dari e-modul pada ${tanggal}`, 48, 168, 10, { warna: '#5F5878' });
  tulis('Tanda tangan murid', 48, 142, 10.5, { warna: '#5F5878' }); garis(48, 74, 250, 74); tulis(nama, 48, 58, 10.5);
  tulis('Tanda tangan orang tua/wali', 345, 142, 10.5, { warna: '#5F5878' }); garis(345, 74, 547, 74); tulis('Nama:', 345, 58, 10.5);
  const isiHal = op.join('\n');
  const obj = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(isiHal, 'latin1')} >>\nstream\n${isiHal}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
  let pdf = '%PDF-1.4\n'; const letak = [];
  obj.forEach((o, i) => { letak.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = pdf.length;
  pdf += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${letak.map((l) => String(l).padStart(10, '0') + ' 00000 n ').join('\n')}\ntrailer << /Size ${obj.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return Buffer.from(pdf, 'latin1');
}
