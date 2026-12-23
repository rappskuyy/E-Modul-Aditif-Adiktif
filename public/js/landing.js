import { html, useState, useRef, useGerakGulir, TombolGerak, bolehGerak, api, Ikon, Taut, Merek, Pesan, pergi, useData, toast } from '/js/inti.js';
import { IlusHero, Sampul, Bunga } from '/js/gambar.js';
import { Batang } from '/js/grafik.js';

export const berandaPeran = (u) => u.peran === 'murid' ? '/belajar' : '/guru';

export function FormMasuk({ setelah, ringkas }) {
  const [f, set] = useState({ username: '', sandi: '' }), [galat, setGalat] = useState(''), [sibuk, setSibuk] = useState(false);
  const kirim = async (e) => { e.preventDefault(); setSibuk(true); setGalat(''); try { const d = await api('/masuk', f); setelah(d.pengguna); pergi(berandaPeran(d.pengguna)); } catch (x) { setGalat(x.message); setSibuk(false); } };
  const id = ringkas ? 'h' : 'm';
  return html`<form class="tumpuk" style="gap:.8rem" onSubmit=${kirim}>
    <div class="isian"><label for=${id + 'u'}>Nama pengguna</label><input class="kotak" id=${id + 'u'} autocomplete="username" autocapitalize="none" spellcheck="false" required value=${f.username} onInput=${(e) => set((f) => ({ ...f, username: e.target.value }))} /></div>
    <div class="isian"><label for=${id + 'p'}>PIN atau kata sandi</label><input class="kotak" id=${id + 'p'} type="password" autocomplete="current-password" required value=${f.sandi} onInput=${(e) => set((f) => ({ ...f, sandi: e.target.value }))} /></div>
    ${galat && html`<${Pesan} jenis="salah" ikon="awas">${galat}<//>`}
    <button class="tbl tbl-utama" disabled=${sibuk}>${sibuk ? 'Memeriksa…' : 'Masuk'}<${Ikon} n="panah" /></button>
  </form>`;
}

/** Hanya muncul di mode contoh: masuk sekali klik tanpa PIN. */
function MasukContoh({ akun, setelah }) {
  const klik = async (username) => { try { const d = await api('/masuk-contoh', { username }); setelah(d.pengguna); pergi(berandaPeran(d.pengguna)); } catch (e) { toast(e.message); } };
  return html`<section class="kartu tumpuk" style="margin-top:1rem;gap:.6rem"><h2 style="font-size:1.1rem">Coba tanpa PIN</h2>${akun.map((a) => html`<button type="button" class="tbl tbl-garis" style="justify-content:space-between" onClick=${() => klik(a.username)}>${a.label}<${Ikon} n="panah" /></button>`)}</section>`;
}
export function HalamanMasuk({ setelah, siap, contoh }) {
  return html`<div class="landing" style="min-height:100vh;display:grid;align-content:center;padding:2rem 0"><main class="wadah" style="max-width:27rem">
    <div style="margin-bottom:1.5rem"><${Merek} /></div>
    <div class="bingkai" style="margin:0"><div><h1 style="font-size:1.8rem;margin-bottom:.4rem">${siap ? 'Masuk' : 'Buat akun pertama'}</h1>
      <p class="redup" style="margin-bottom:1rem">${siap ? 'Pakai nama pengguna dan PIN dari kartu login yang dibagikan guru.' : 'Akun ini menjadi akun peneliti/admin. Akun guru dan murid dibuat setelahnya.'}</p>
      ${siap ? html`<${FormMasuk} setelah=${setelah} />` : html`<${Siapkan} setelah=${setelah} />`}</div></div>${contoh?.length > 0 && html`<${MasukContoh} akun=${contoh} setelah=${setelah} />`}</main></div>`;
}
function Siapkan({ setelah }) {
  const [f, set] = useState({ nama: '', username: '', sandi: '' }), [g, setG] = useState('');
  const isi = (k, label, jenis = 'text', auto = 'off') => html`<div class="isian"><label for=${'s' + k}>${label}</label><input class="kotak" id=${'s' + k} type=${jenis} autocomplete=${auto} required value=${f[k]} onInput=${(e) => set((f) => ({ ...f, [k]: e.target.value }))} /></div>`;
  return html`<form class="tumpuk" style="gap:.8rem" onSubmit=${async (e) => { e.preventDefault(); try { const d = await api('/siapkan', f); setelah(d.pengguna); pergi('/guru/murid'); } catch (x) { setG(x.message); } }}>
    ${isi('nama', 'Nama lengkap', 'text', 'name')}${isi('username', 'Nama pengguna', 'text', 'username')}${isi('sandi', 'Kata sandi (minimal 8 karakter)', 'password', 'new-password')}
    ${g && html`<${Pesan} jenis="salah" ikon="awas">${g}<//>`}<button class="tbl tbl-utama">Buat akun<${Ikon} n="panah" /></button></form>`;
}

// Dihitung dari label Minuman Biru Raka pada LKPD 1.
const CONTOH = [['Pewarna', 2], ['Pemanis', 2], ['Pengawet', 1], ['Pengatur keasaman', 1]];
export function Landing({ pengguna, setelah }) {
  const { data } = useData('/publik'), akar = useRef();
  useGerakGulir(akar, data);
  // Kaca pembesar condong mengikuti penunjuk, seolah murid yang memegangnya.
  const ikuti = (e) => { if (e.pointerType !== 'mouse' || !bolehGerak()) return; const s = e.currentTarget, r = s.getBoundingClientRect(); s.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 2 - 1) * 26); s.style.setProperty('--my', Math.max(-1, Math.min(1, (e.clientY - innerHeight / 2) / innerHeight * 2)) * 16); };
  const ke = pengguna ? berandaPeran(pengguna) : '/masuk', ajakan = pengguna ? 'Lanjut ke berandaku' : 'Masuk dan mulai belajar';
  const gulir = (id) => (e) => { e.preventDefault(); document.getElementById(id).scrollIntoView(); };
  return html`<div class="landing" ref=${akar}>
  <header class="wadah nav"><div class="nav-kiri"><a class="nav-pil" href="#lkpd" onClick=${gulir('lkpd')}>LKPD <i><${Ikon} n="buku" /></i></a><a class="nav-pil" href="#privasi" onClick=${gulir('privasi')}>Privasi <i><${Ikon} n="perisai" /></i></a></div><${Merek} /><${Taut} class="tbl tbl-utama" ke=${ke}>${pengguna ? 'Berandaku' : 'Masuk'}<//></header>
  <main>
    <section class="wadah hero" onPointerMove=${ikuti}>
      <svg class="coret" width="130" height="110" viewBox="0 0 130 110" style="right:1%;top:4.5rem;stroke:var(--ungu)" aria-hidden="true"><path pathLength="1" d="M8 78C30 20 52 8 50 34S22 92 44 80s40-66 50-60-30 62-12 60 26-30 38-34" /></svg>
      <svg class="coret" width="96" height="120" viewBox="0 0 96 120" style="left:0;top:13rem;stroke:#F2B33A" aria-hidden="true"><path pathLength="1" d="M60 8C30 20 10 44 30 46s44-26 46-14-60 34-48 44 48-22 46-8-36 28-52 40" /></svg>
      <h1><span class="stabilo ungu">Selidiki</span> zat aditif dan adiktif, putuskan dengan <span class="ungu">bukti</span></h1>
      <p class="hero-sub">E-modul Problem Based Learning untuk murid kelas IX SMP Islam Binakheir School. Baca kasusnya, kumpulkan data bersama kelompok, lalu ambil keputusan berdasarkan bukti.</p>
      <${Taut} class="tbl tbl-utama" ke=${ke}>${ajakan}<${Ikon} n="panah" /><//>
      <div class="panggung">
        <div class="bingkai"><div>${pengguna ? html`<h2>Halo, ${pengguna.nama.split(' ')[0]}</h2><p class="redup" style="margin:.4rem 0 1rem">Kamu sudah masuk. Lanjutkan dari tempat terakhir.</p><${Taut} class="tbl tbl-ungu" ke=${ke}>Buka beranda<//>` : html`<h2 style="margin-bottom:.75rem">Mulai penyelidikanmu</h2><${FormMasuk} ringkas setelah=${setelah} />`}</div></div>
        <div class="hero-gambar hidup"><${IlusHero} /><${TombolGerak} /></div>
        <div class="bingkai"><div><h2 style="font-size:1.1rem;margin-bottom:.25rem">Zat aditif di minuman biru</h2><p class="redup kecil" style="margin-bottom:.9rem">Contoh grafik dari LKPD 1</p><${Batang} data=${CONTOH} satuan="zat" /></div></div>
      </div>
      <div class="tiga" data-muncul style="text-align:left">
        ${[['target', '#E4DAFF', 'Satu layar, satu tugas', 'E-modul menampilkan satu tugas pada satu waktu. Tombol Lanjut terbuka setelah tugasmu lengkap.'], ['tim', '#E3F6B5', 'Kerja kelompok tersambung', 'Tabel, laporan, dan matriks keputusan diisi bersama. Isian temanmu muncul otomatis di layarmu.'], ['perisai', '#FFE0C9', 'Terbuka soal data', 'Kamu tahu apa saja yang dicatat saat belajar. Bukan untuk nilai, bukan untuk hukuman.']].map(([i, w, j, t]) => html`<div><div class="titik" style=${`background:${w}`}><${Ikon} n=${i} /></div><h3>${j}</h3><p class="redup">${t}</p></div>`)}
      </div>
    </section>

    <section class="wadah seksi"><div class="tentang"><div data-muncul><h2 class="judul-seksi"><span class="stabilo">Belajar</span> dari kasus yang dekat <span class="pilihteks">denganmu</span></h2>
      <p>Dari minuman biru di warung sampai unggahan tentang vape, setiap pertemuan dimulai dari masalah nyata. Kamu menulis dugaan awal, mencari data, lalu melihat lagi apakah dugaan itu masih berlaku.</p>
      <p>Di akhir empat pertemuan, kamu menimbang keputusan dengan matriks dan menulis Kartu Komitmen Pribadi.</p></div><div class="bunga hidup" data-muncul><${Bunga} /></div></div>
      <div class="angka-baris" data-muncul>${[[4, 'pertemuan, satu LKPD setiap pertemuan'], [6, 'layar di setiap LKPD'], [5, 'sintaks PBL di setiap LKPD'], [data?.jumlahSoal ?? 10, 'soal uraian di pretest dan posttest']].map(([n, t]) => html`<div><strong>${n}</strong><span>${t}</span></div>`)}</div></section>

    <section class="wadah seksi" id="lkpd"><h2>Empat penyelidikan</h2><div class="empat" data-muncul>${(data?.lkpd || []).map((l) => html`<article class="lkpd-kartu"><div class="sampul hidup">${Sampul[l.id]()}</div><div class="badan"><span class="lencana">${l.pertemuan}</span><h3>${l.judul}</h3><p class="redup kecil">${l.ringkas}</p></div></article>`)}</div></section>

    <section class="wadah seksi"><h2>Cara belajarnya</h2><ol class="alur" data-muncul>${[['Kenali masalah', 'Baca kasus pemantik dan tulis Dugaan Awalku.'], ['Atur kelompok', 'Pilih peran atau kasus, lalu susun rencana kerja.'], ['Selidiki', 'Buka Kartu Info, kumpulkan data, dan isi tabel.'], ['Sajikan karya', 'Buat laporan, peta konsep, skrip, atau poster.'], ['Evaluasi', 'Bandingkan hasil dengan dugaan awal dan refleksikan proses belajarmu.']].map(([j, t], i) => html`<li style=${`--i:${i}`}><h3>${j}</h3><p>${t}</p></li>`)}</ol></section>

    <section class="wadah seksi" id="privasi"><h2>Apa yang dicatat, apa yang tidak</h2><div class="privasi" data-muncul>
      <div style="background:var(--lime-muda)"><h3>Dicatat, hanya di halaman e-modul</h3><ul class="daftar-cek">${['Waktu di setiap layar', 'Kapan kamu keluar dan kembali ke halaman', 'Saat tidak ada aktivitas', 'Jawaban checkpoint dan lama membuka Kartu Info'].map((t, i) => html`<li style=${`--i:${i}`}><${Ikon} n="cek" />${t}</li>`)}</ul></div>
      <div style="background:var(--lav-2)"><h3>Tidak pernah direkam</h3><ul class="daftar-cek">${['Isi layar laptopmu', 'Kamera dan mikrofon', 'Riwayat penelusuran di luar e-modul', 'Peringkat fokus antarmurid'].map((t, i) => html`<li style=${`--i:${i}`}><${Ikon} n="silang" />${t}</li>`)}</ul></div></div></section>
  </main>
  <footer class="kaki" data-muncul><div class="wadah"><div><h2>Siap memulai penyelidikan?</h2><p>SMP Islam Binakheir School. Materi dikembangkan oleh Winda Ismi, S.Pd.</p></div><${Taut} class="tbl tbl-utama" ke=${ke}>${ajakan}<${Ikon} n="panah" /><//></div></footer></div>`;
}
