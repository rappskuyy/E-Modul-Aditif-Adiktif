// Dipakai browser dan server: membaca jawaban (pasangan kolom → nilai) menurut blok naskahnya.
export const baris = (nilai, id) => Object.keys(nilai)
  .filter((k) => k.startsWith(id + '.') && k.endsWith('._') && nilai[k] != null)
  .sort((a, b) => nilai[a] - nilai[b] || (a < b ? -1 : 1)).map((k) => k.slice(id.length + 1, -2));
export const terisi = (v) => v != null && String(v).trim() !== '';
export const jumlahKata = (s) => (String(s || '').trim().match(/\S+/g) || []).length;

export function hitungAdi(b, nilai) {
  const g = (k) => parseFloat(String(nilai[`${b.id}.${k}`] ?? '').replace(',', '.'));
  const zat = b.zat.find((z) => z.nama === nilai[b.id + '.zat']);
  const bb = g('bb'), mg = nilai[b.id + '.mode'] === 'kemasan' ? g('kemasan') * g('kandungan') : g('mg');
  if (!zat || !(bb > 0) || !(mg >= 0)) return null;
  const batas = zat.adi * bb, persen = mg / batas * 100;
  return { zat, bb, mg, batas, persen, warna: persen < 80 ? 'hijau' : persen <= 100 ? 'kuning' : 'merah' };
}

export const alternatifIsi = (nilai, id) => baris(nilai, id).filter((r) => terisi(nilai[`${id}.${r}.teks`]));
export const totalMatriks = (b, nilai, alt) => [...b.kriteria, 1].reduce((a, _, i) => a + (Number(nilai[`${b.id}.${alt}.k${i}.s`]) || 0), 0);

/** Mengubah satu blok menjadi { label, teks } | { label, kolom, isi } | { label, berkas }. Blok tanpa isian menghasilkan null. */
export function ringkas(b, nilai) {
  const v = (k) => nilai[`${b.id}.${k}`];
  const label = b.label || b.judul;
  const tabel = (kolom, isi) => isi.length ? { label, kolom, isi } : { label, teks: '' };
  switch (b.t) {
    case 'isian': case 'pilih': return { label, teks: nilai[b.id] ?? '' };
    case 'unggah': return { label, berkas: [nilai[b.id]].filter(Boolean) };
    case 'produk': { const r = baris(nilai, b.id); return { label, teks: r.map((x) => v(x + '.nama')).filter(Boolean).join(', '), berkas: r.map((x) => v(x + '.foto')).filter(Boolean) }; }
    case 'tabel1': return tabel(['Produk', 'Nama bahan', 'Kode INS', 'Golongan', 'Fungsi', 'Asal'],
      baris(nilai, b.id).filter((x) => terisi(v(x + '.nama'))).map((x) => [nilai[`${b.produk}.${v(x + '.produk')}.nama`] ?? '', v(x + '.nama'), v(x + '.ins'), v(x + '.golongan'), v(x + '.fungsi'), v(x + '.asal')]));
    case 'tabel2': return tabel(['Sampel', 'Sebelum', 'Sesudah', 'Indikasi boraks'],
      ['neg', 'pos', ...baris(nilai, b.id)].map((x) => [x === 'neg' ? 'Kontrol negatif (air)' : x === 'pos' ? 'Kontrol positif' : v(x + '.nama'), v(x + '.sebelum'), v(x + '.sesudah'), v(x + '.indikasi')]).filter((x) => x.slice(1).some(terisi)));
    case 'adi': { const h = hitungAdi(b, nilai); return { label, teks: h ? `${h.zat.nama}, berat badan ${h.bb} kg, konsumsi ${h.mg} mg per hari. Batas aman ${Math.round(h.batas * 10) / 10} mg per hari (${Math.round(h.persen)}% dari batas).` : '' }; }
    case 'laporan': case 'komitmen': return tabel(['Bagian', 'Isi'], b.isi.map((x) => [x.label, v(x.id)]).filter((x) => terisi(x[1])));
    case 'rantai': { const a = ['A', 'B', 'C', 'D'].filter((h) => b.langkah.some((l) => terisi(v(`${h}.${l.id}`)))); return tabel(['Bidang', ...b.langkah.map((l) => l.label)], a.map((h) => [h, ...b.langkah.map((l) => v(`${h}.${l.id}`))])); }
    case 'banding': return tabel(['Zat', 'Golongan zat', 'Efek pada otak', 'Gejala putus zat'],
      [...b.zat.map((z, i) => ['z' + i, z]), ...baris(nilai, b.id).map((x) => [x, v(x + '.nama')])].map(([x, z]) => [z, v(x + '.golongan'), v(x + '.efek'), v(x + '.putus')]).filter((x) => x.slice(1).some(terisi)));
    case 'peta': {
      const n = {}, g = [];
      for (const [k, x] of Object.entries(nilai)) if (x && k.startsWith(b.id + '.n')) n[k.slice(b.id.length + 1)] = x.t; else if (x && k.startsWith(b.id + '.g')) g.push(x);
      return { label, teks: g.filter((x) => n[x.a] && n[x.b]).map((x) => `${n[x.a]} → ${x.k || 'berhubungan dengan'} → ${n[x.b]}`).join('; ') || Object.values(n).join(', '), berkas: [v('foto')].filter(Boolean) };
    }
    case 'alternatif': return { label, teks: alternatifIsi(nilai, b.id).map((x, i) => `${i + 1}. ${v(x + '.teks')}`).join('\n') };
    case 'matriks': {
      const a = alternatifIsi(nilai, b.alternatif), kr = [...b.kriteria, v('k5nama') || 'Kriteria kelompok'];
      return tabel(['Alternatif', ...kr, 'Total'], a.map((x) => [nilai[`${b.alternatif}.${x}.teks`], ...kr.map((_, i) => terisi(v(`${x}.k${i}.s`)) ? `${v(`${x}.k${i}.s`)}: ${v(`${x}.k${i}.a`) || 'tanpa alasan'}` : ''), totalMatriks(b, nilai, x)]));
    }
    case 'karya': { const p = v('poster'); if (p) return { label, teks: 'Poster', berkas: [p] }; return tabel(['Langkah', 'Kalimat'], b.skrip.map((s) => [s.label, v(s.id)]).filter((x) => terisi(x[1]))); }
    default: return null;
  }
}
