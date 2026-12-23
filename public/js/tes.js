import { html, Bacaan, api, useState, useEffect, useRef, Ikon, Muat, mmss, pergi, toast, Pesan, Konfirmasi } from '/js/inti.js';
import { Pelacak, Toko, TEKS_STATUS } from '/js/pelacak.js';
import { terisi } from '/bersama/ringkas.js';
import { Penjaga, TiraiKunci, masukPenuh } from '/js/penjaga.js';

export function Tes({ jenis, pengguna }) {
  const nama = jenis === 'PRE' ? 'Pretest' : 'Posttest', [d, set] = useState(null), [g, setG] = useState('');
  const muat = async () => { try { set(await api(`/tes/${jenis}`)); setG(''); } catch (e) { setG(e.message); } };
  useEffect(() => { muat(); }, []);
  const kembali = html`<button class="tbl tbl-teks" onClick=${() => pergi('/belajar')}>Ke beranda</button>`;
  if (g) return html`<main class="lembar"><div class="kosong"><h1 style="font-size:1.6rem">${nama} belum bisa dibuka</h1><p>${g}</p><div class="jajar"><button class="tbl tbl-garis" onClick=${muat}>Coba lagi</button>${kembali}</div></div></main>`;
  if (!d) return html`<${Muat} />`;
  if (d.status === 'selesai') return html`<main class="lembar"><div class="kosong"><h1 style="font-size:1.8rem">${nama} sudah dikumpulkan</h1><p>Terima kasih sudah mengerjakan dengan sungguh-sungguh. Gurumu akan menilai jawabanmu.</p><button class="tbl tbl-utama" onClick=${() => pergi('/belajar')}>Ke beranda</button></div></main>`;
  if (d.status === 'belum') return html`<main class="lembar tumpuk-lega"><div><h1 style="font-size:2.2rem">${nama}</h1><p class="redup" style="margin-top:.4rem">${d.jumlah} soal uraian, ${d.menit} menit</p></div><section class="kartu"><h2 style="font-size:1.25rem;margin-bottom:.8rem">Petunjuk</h2><ul class="urut">${d.petunjuk.map((x) => html`<li><span>${x}</span></li>`)}</ul></section><${Pesan} ikon="jam">Waktu mulai berjalan saat kamu menekan tombol di bawah dan tidak bisa dijeda.<//><div class="jajar"><button class="tbl tbl-utama" onClick=${async () => { masukPenuh(); try { await api(`/tes/${jenis}/mulai`, {}); muat(); } catch (e) { setG(e.message); } }}>Mulai mengerjakan<${Ikon} n="panah" /></button>${kembali}</div></main>`;
  return html`<${Ruang} d=${d} nama=${nama} jenis=${jenis} pengguna=${pengguna} usai=${() => set({ status: 'selesai' })} />`;
}

function Ruang({ d, nama, jenis, pengguna, usai }) {
  const [no, setNo] = useState(1), [, gambar] = useState(0), jaga = useRef(null), toko = useRef(null), lacak = useRef(null), akhir = useRef(Date.now() + d.sisa), kini = useRef(1), kirim = useRef(false), segar = () => gambar((n) => n + 1); kini.current = no;
  if (!toko.current) { toko.current = new Toko({ kunci: `emodul-draf-${pengguna.id}-${jenis}`, kirim: (isi) => api(`/tes/${jenis}/simpan`, { isi, nomor: kini.current }), ubah: segar }); Object.assign(toko.current.nilai, d.jawaban); for (const [k, v] of toko.current.baru) toko.current.nilai[k] = v; }
  if (!jaga.current) { jaga.current = new Penjaga({ catat: (j, o) => lacak.current?.catat(j, o), ubah: segar, kunciLayar: d.jagaLayar, cegah: d.cegah, tes: true }); jaga.current.mulai(); }
  const kumpul = async () => {
    if (kirim.current) return; kirim.current = true;
    const ok = await toko.current.simpan('pindah');
    if (!ok && Date.now() < akhir.current) { kirim.current = false; return toast(toko.current.galat); }
    try { await lacak.current?.kirim(); await api(`/tes/${jenis}/kumpul`, {}); usai(); } catch (e) { kirim.current = false; toast(e.message); }
  };
  useEffect(() => {
    // Selama tes, keluar halaman hanya dicatat. Tidak ada pesan atau teguran untuk murid.
    const l = lacak.current = new Pelacak({ uid: pengguna.id, p: jenis, layar: 1, ambang: () => Infinity, pantauIdle: false, blur: d.blur }); l.catat('masuk_layar');
    const detak = () => api('/detak', { p: jenis, layar: kini.current, tugas: `Soal ${kini.current}`, sisa: (akhir.current - Date.now()) / 1000, keadaan: l.keadaan, aman: jaga.current.aman }).catch(() => {});
    const i = [setInterval(() => { segar(); if (Date.now() >= akhir.current) kumpul(); }, 1000), setInterval(() => toko.current.simpan('otomatis'), d.simpan * 1000), setInterval(detak, 10000)]; detak();
    return () => { i.forEach(clearInterval); toko.current.simpan('pindah'); l.tutup(); jaga.current.lepas(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, []);
  const ke = (n) => { if (n === no) return; toko.current.simpan('pindah'); lacak.current.pindah(n); setNo(n); scrollTo(0, 0); };
  // Jawaban disimpan dengan nomor butir instrumen (s.n); murid melihat nomor urut.
  const s = d.soal[no - 1], v = toko.current.nilai, ada = (i) => terisi(v['s' + d.soal[i - 1].n]), kosong = d.soal.map((_, i) => i + 1).filter((n) => !ada(n)), sisa = (akhir.current - Date.now()) / 1000;
  return html`<div class=${`fokus jaga-tes ${jaga.current.terkunci ? 'terkunci' : ''}`}><${TiraiKunci} j=${jaga.current} /><header class="fokus-atas"><h1>${nama}</h1><div class="jajar"><span class="kecil redup" role="status">${TEKS_STATUS[toko.current.status]}</span><span class=${`timer ${sisa < 300 ? 'timer-mepet' : ''}`}><${Ikon} n="jam" />${mmss(sisa)}</span></div></header>
    <div class="tes-badan"><main class="tumpuk"><h2 style="font-size:1.6rem">Soal ${no}</h2><${Bacaan} s=${s} /><label class="soal" style="font-weight:600" for="jawab">${s.soal}</label><textarea class="kotak" id="jawab" key=${no} style="min-height:13rem" maxlength="8000" value=${v['s' + s.n] ?? ''} onInput=${(e) => toko.current.atur('s' + s.n, e.target.value)}></textarea></main>
      <aside class="kartu tumpuk" aria-label="Navigasi soal"><h2 style="font-size:1.1rem">Nomor soal</h2><div class="nomor">${d.soal.map((_, i) => html`<button class=${ada(i + 1) ? 'isi' : ''} aria-current=${no === i + 1 ? 'step' : undefined} aria-label=${`Soal ${i + 1}, ${ada(i + 1) ? 'sudah dijawab' : 'belum dijawab'}`} onClick=${() => ke(i + 1)}>${i + 1}</button>`)}</div><p class="kecil redup">${kosong.length ? `${kosong.length} soal belum dijawab. Kotak hijau berarti sudah.` : 'Semua soal sudah dijawab.'}</p>
        <${Konfirmasi} kelas="tbl tbl-ungu" tombol="Kumpulkan" judul="Kumpulkan jawaban?" isi=${kosong.length ? `Soal yang belum dijawab: ${kosong.join(', ')}. Setelah dikumpulkan, jawaban tidak bisa diubah.` : 'Semua soal sudah dijawab. Setelah dikumpulkan, jawaban tidak bisa diubah.'} aksi="Ya, kumpulkan" kerja=${kumpul} /></aside></div>
    <footer class="fokus-bawah"><button class="tbl tbl-garis" disabled=${no === 1} onClick=${() => ke(no - 1)}><${Ikon} n="kembali" />Sebelumnya</button><button class="tbl tbl-utama" disabled=${no === d.soal.length} onClick=${() => ke(no + 1)}>Berikutnya<${Ikon} n="panah" /></button></footer></div>`;
}
