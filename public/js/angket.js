import { html, api, useState, useEffect, useRef, Ikon, Muat, pergi, toast, Pesan } from '/js/inti.js';
import { Toko, TEKS_STATUS } from '/js/pelacak.js';

/** Angket digital distraction (16 butir, skala 1–4), diisi sebelum dan sesudah pembelajaran di kedua kelas. Skornya tidak ditampilkan ke murid. */
export function Angket({ jenis, pengguna }) {
  const nama = jenis === 'AWAL' ? 'Angket awal' : 'Angket akhir', [d, set] = useState(null), [g, setG] = useState(''), [, gambar] = useState(0), [kurang, setKurang] = useState([]), toko = useRef(null);
  useEffect(() => { api(`/angket/${jenis}`).then(set).catch((e) => setG(e.message)); }, []);
  const kembali = html`<button class="tbl tbl-teks" onClick=${() => pergi('/belajar')}>Ke beranda</button>`;
  if (g) return html`<main class="lembar"><div class="kosong"><h1 style="font-size:1.6rem">${nama} belum bisa dibuka</h1><p>${g}</p>${kembali}</div></main>`;
  if (!d) return html`<${Muat} />`;
  if (d.status === 'selesai') return html`<main class="lembar"><div class="kosong"><h1 style="font-size:1.8rem">${nama} sudah dikumpulkan</h1><p>Terima kasih sudah menjawab dengan jujur.</p><button class="tbl tbl-utama" onClick=${() => pergi('/belajar')}>Ke beranda</button></div></main>`;
  if (!toko.current) { toko.current = new Toko({ kunci: `emodul-draf-${pengguna.id}-${jenis}`, kirim: (isi) => api(`/angket/${jenis}`, { isi }), ubah: () => gambar((n) => n + 1) }); Object.assign(toko.current.nilai, d.jawaban); for (const [k, v] of toko.current.baru) toko.current.nilai[k] = v; }
  const v = toko.current.nilai, belum = d.butir.map((_, i) => i + 1).filter((n) => !v['a' + n]);
  const pilih = (n, x) => { toko.current.atur('a' + n, x); setKurang((k) => k.filter((y) => y !== n)); toko.current.simpan('otomatis'); };
  const kumpul = async () => {
    if (belum.length) { setKurang(belum); document.getElementById('b' + belum[0])?.scrollIntoView({ block: 'center' }); return; }
    if (!await toko.current.simpan('pindah')) return toast(toko.current.galat);
    try { await api(`/angket/${jenis}`, { kumpul: true }); set({ status: 'selesai' }); } catch (e) { toast(e.message); }
  };
  return html`<div class="fokus"><header class="fokus-atas"><div><h1>${nama}</h1><p class="kecil redup">${d.judul}</p></div><span class="kecil redup" role="status">${TEKS_STATUS[toko.current.status]}</span></header>
    <main class="lembar tumpuk-lega"><section class="kartu"><h2 style="font-size:1.2rem;margin-bottom:.7rem">Petunjuk</h2><ul class="urut">${d.petunjuk.map((x) => html`<li><span>${x}</span></li>`)}</ul></section>
      <ol class="tumpuk angket">${d.butir.map((b, i) => { const n = i + 1; return html`<li class=${`kartu ${kurang.includes(n) ? 'angket-kurang' : ''}`} id=${'b' + n}><p><strong class="angka">${n}.</strong> ${b}</p><div class="skala skala-angket" role="radiogroup" aria-label=${`Pernyataan ${n}`}>${d.skala.map((s, j) => html`<button type="button" role="radio" aria-checked=${v['a' + n] === j + 1} onClick=${() => pilih(n, j + 1)}>${s}</button>`)}</div></li>`; })}</ol>
      ${kurang.length > 0 && html`<${Pesan} jenis="awas" ikon="awas">Pernyataan yang belum dijawab: ${kurang.join(', ')}.<//>`}</main>
    <footer class="fokus-bawah">${kembali}<p>${belum.length ? `${d.butir.length - belum.length} dari ${d.butir.length} dijawab` : 'Semua pernyataan sudah dijawab.'}</p><button class="tbl tbl-utama" onClick=${kumpul}>Kumpulkan<${Ikon} n="cek" /></button></footer></div>`;
}
