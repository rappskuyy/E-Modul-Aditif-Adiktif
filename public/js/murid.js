import { html, Jam, api, useData, useState, useRef, useGerakGulir, TombolGerak, Ikon, Taut, Merek, Muat, Gagal, lama, inisial, pergi, Pesan, Konfirmasi } from '/js/inti.js';
import { Sampul } from '/js/gambar.js';
import { Batang } from '/js/grafik.js';

export function Cangkang({ menu, jalur, keluar, catatan, children }) {
  return html`<div class="app"><aside class="sisi"><${Merek} /><nav aria-label="Menu utama">${menu.map(([ke, n, t]) => html`<${Taut} ke=${ke} aria-current=${jalur === ke || (ke === '/guru' && jalur === '/guru/') ? 'page' : undefined}><${Ikon} n=${n} />${t}<//>`)}</nav>
    <div class="sisi-bawah">${catatan}<${TombolGerak} teks /><button class="tbl tbl-teks" style="justify-content:flex-start" onClick=${keluar}><${Ikon} n="keluar" />Keluar</button></div></aside><main class="utama">${children}</main></div>`;
}
const MENU = [['/belajar', 'rumah', 'Beranda'], ['/belajar/fokus', 'jam', 'Catatan fokusku'], ['/belajar/privasi', 'perisai', 'Data yang dicatat']];
const CangkangMurid = (p) => html`<${Cangkang} menu=${MENU} ...${p} catatan=${html`<div class="sisi-catatan kecil"><h3>Butuh bantuan?</h3>Angkat tangan. Gurumu bisa melihat di layar mana kamu berada.</div>`} />`;

export function Beranda(prop) {
  const { data: d, galat, muat } = useData('/beranda', 10000);
  if (!d) return html`<${CangkangMurid} ...${prop}>${galat ? html`<${Gagal} pesan=${galat} ulang=${muat} />` : html`<${Muat} />`}<//>`;
  const u = d.pengguna, utama = d.lkpd.find((l) => l.terbuka && !l.syarat && !l.selesai);
  const selesai = d.lkpd.filter((l) => l.selesai).length, fokus = d.fokus.filter((f) => f.data);
  const tombol = (l) => l.selesai ? html`<${Taut} class="tbl tbl-garis tbl-kecil" ke=${`/belajar/lkpd/${l.p}`} aria-label=${`Lihat lagi LKPD ${l.p}`}>Lihat lagi<//>`
    : l.syarat ? html`<span class="kecil redup"><${Ikon} n="kunci" />Selesaikan LKPD ${l.syarat} dulu</span>` : !l.terbuka ? html`<span class="kecil redup"><${Ikon} n="kunci" />Menunggu dibuka guru</span>`
      : html`<${Taut} class="tbl tbl-utama tbl-kecil" ke=${`/belajar/lkpd/${l.p}`} aria-label=${`Buka LKPD ${l.p}`}>${l.mulai ? 'Lanjutkan' : 'Mulai'}<//>`;
  return html`<${CangkangMurid} ...${prop}>
    <div class="kepala"><div><h1>Halo, ${u.nama.split(' ')[0]}</h1><p>${utama ? 'Ini tugasmu sekarang.' : d.lkpd.every((l) => l.selesai) ? 'Semua LKPD sudah kamu selesaikan.' : 'Belum ada tugas baru. Tunggu aba-aba dari guru.'}</p></div><${Jam} waktu=${d.waktu} /></div>
    <div class="beranda"><div class="tumpuk">
      ${d.tes.filter((t) => t.terbuka && !t.selesai).map((t) => html`<section class="kartu kartu-tes jajar renggang"><div><h2>${t.jenis === 'PRE' ? 'Pretest' : 'Posttest'} sudah dibuka</h2><p class="redup kecil">15 soal uraian, ${d.tesMenit} menit. Dikerjakan sendiri.</p></div><${Taut} class="tbl tbl-ungu tbl-kecil" ke=${`/belajar/tes/${t.jenis.toLowerCase()}`}>${t.mulai ? 'Lanjutkan tes' : 'Buka tes'}<${Ikon} n="panah" /><//></section>`)}
      ${utama && html`<section class="lanjut"><div class="sampul hidup">${Sampul[utama.p]()}</div><div style="min-width:0"><p class="kecil redup">${utama.pertemuan}, ${utama.menit} menit</p><h2>${utama.judul}</h2><p class="redup kecil">${utama.mulai ? `Kamu sampai di Layar ${utama.layar}: ${utama.namaLayar}.` : utama.ringkas}</p>
        <div class="jajar maju-baris"><div class="maju" role="progressbar" aria-label="Kemajuan LKPD" aria-valuenow=${utama.selesaiLayar} aria-valuemin="0" aria-valuemax="6"><i style=${`width:${utama.selesaiLayar / 6 * 100}%`}></i></div><span class="kecil angka">${utama.selesaiLayar}/6</span></div></div>
        <${Taut} class="tbl tbl-utama" ke=${`/belajar/lkpd/${utama.p}`}>${utama.mulai ? 'Lanjutkan' : 'Mulai'}<${Ikon} n="panah" /><//></section>`}
      <section><h2 style="font-size:1.2rem;margin-bottom:.6rem">LKPD</h2><div class="lkpd-deret">${d.lkpd.map((l) => html`<article class=${`lkpd-kartu ${!l.selesai && (l.syarat || !l.terbuka) ? 'terkunci' : ''}`}><div class="sampul">${Sampul[l.p]()}</div><div class="badan"><div class="jajar renggang" style="gap:.3rem"><span class="kecil redup">LKPD ${l.p}</span>${l.selesai && html`<span class="lencana lencana-lime"><${Ikon} n="cek" />Selesai</span>`}</div><h3>${l.judul}</h3>${tombol(l)}</div></article>`)}</div></section>
    </div>
    <div class="tumpuk">
      <section class="kartu profil tumpuk"><div class="jajar" style="flex-wrap:nowrap"><div class="avatar" aria-hidden="true">${inisial(u.nama)}</div><div style="min-width:0"><h2 style="font-size:1.15rem">${u.nama}</h2><p class="redup kecil">Kelas ${u.kelas}${u.kelompok ? `, Kelompok ${u.kelompok}` : ''}</p></div></div>
        <div class="trio"><div><strong>${selesai}/4</strong><span>LKPD selesai</span></div><div><strong>${d.checkpoint.b}/${d.checkpoint.n}</strong><span>checkpoint tepat</span></div></div>
        ${d.kelompok.length > 0 && html`<p class="kecil"><strong>Teman sekelompok:</strong> ${d.kelompok.join(', ')}</p>`}</section>
      <section class="kartu tumpuk" style="gap:.6rem"><h2 style="font-size:1.1rem">Catatan fokusku</h2>${fokus.length ? html`<p class="kecil redup">Lama keluar halaman</p><${Batang} data=${fokus.map((f) => [`LKPD ${f.p}`, f.data.keluar_detik])} format=${lama} /><${Taut} class="kecil" ke="/belajar/fokus">Lihat rinciannya<//>` : html`<p class="redup kecil">Muncul setelah kamu mengisi refleksi fokus di akhir LKPD.</p>`}</section>
    </div></div><//>`;
}

export const TabelFokus = ({ fokus }) => html`<div class="gulir"><table><thead><tr><th>Catatan</th>${fokus.map((f) => html`<th>LKPD ${f.p}</th>`)}</tr></thead><tbody>
  ${[['Penilaianku', (d) => `${d.refleksi_skor} dari 5`], ['Keluar halaman', (d) => `${d.keluar_kali} kali, ${lama(d.keluar_detik)}`], ['Keluar berizin', (d) => `${d.berizin_kali} kali, ${lama(d.berizin_detik)}`], ['Tidak ada aktivitas', (d) => `${d.idle_kali} kali, ${lama(d.idle_detik)}`], ['Checkpoint tepat di percobaan pertama', (d) => `${d.checkpoint_benar} dari ${d.checkpoint_dijawab}`], ['Sumber gangguan', (d) => [...d.gangguan.filter((g) => g !== 'lainnya'), d.gangguan_lain].filter(Boolean).join(', ')]].map(([n, f]) => html`<tr><th scope="row" style="white-space:normal">${n}</th>${fokus.map((x) => html`<td>${x.data ? f(x.data) : html`<span class="redup">Belum ada</span>`}</td>`)}</tr>`)}</tbody></table></div>`;

export function CatatanFokus(prop) {
  const { data: d, galat, muat } = useData('/fokus');
  return html`<${CangkangMurid} ...${prop}><div class="kepala"><div><h1>Catatan fokusku</h1><p>Hanya kamu, gurumu, dan peneliti yang bisa melihat catatan ini. Catatan ini tidak memengaruhi nilaimu.</p></div></div>
    ${!d ? (galat ? html`<${Gagal} pesan=${galat} ulang=${muat} />` : html`<${Muat} />`) : d.fokus.some((f) => f.data) ? html`<${TabelFokus} fokus=${d.fokus} />` : html`<div class="kosong"><h3>Belum ada catatan</h3><p>Kamu akan menilai fokusmu sendiri dulu di Layar 5. Setelah itu catatannya muncul di sini.</p><${Taut} class="tbl tbl-garis" ke="/belajar">Kembali ke beranda<//></div>`}<//>`;
}

export const IsiPrivasi = () => { const { data } = useData('/publik'); return html`<div class="tumpuk-lega">
  ${[['mata', 'Data apa yang dicatat?', ['Kapan kamu membuka dan meninggalkan setiap layar.', 'Kapan kamu keluar dari halaman e-modul dan berapa lama. E-modul tidak tahu kamu membuka apa.', 'Kapan tidak ada ketikan, klik, atau gulir selama beberapa menit.', 'Jawaban, checkpoint, dan lama membuka Kartu Info.']],
    ['target', 'Untuk apa?', ['Membantumu mengenali kebiasaan fokusmu sendiri.', 'Membantu guru tahu kelompok mana yang perlu dibantu.', 'Menjadi data penelitian yang namanya sudah diganti kode, jika orang tuamu setuju.', 'Tidak dipakai untuk nilai atau hukuman.']],
    ['tim', 'Siapa yang bisa melihatnya?', ['Kamu, hanya untuk datamu sendiri.', 'Guru dan peneliti.', 'Temanmu tidak bisa melihat catatan fokusmu.', ...(data?.sheets ? ['Data disimpan di laptop sekolah dan di Google Sheets milik guru atau peneliti.'] : [])]],
    ['silang', 'Apa yang tidak direkam?', ['Layar laptop, kamera, mikrofon, dan riwayat penelusuranmu di luar e-modul.']]].map(([i, j, isi]) => html`<section style="display:grid;grid-template-columns:46px 1fr;gap:1rem"><div class="titik" style="background:var(--lav-3)"><${Ikon} n=${i} /></div><div><h2 style="font-size:1.25rem;margin-bottom:.5rem">${j}</h2><ul class="poin">${isi.map((x) => html`<li>${x}</li>`)}</ul></div></section>`)}</div>`; };
export const Privasi = (prop) => html`<${CangkangMurid} ...${prop}><div class="kepala"><h1>Data yang dicatat</h1></div><div style="max-width:44rem"><${IsiPrivasi} /></div><//>`;

/** Halaman penjelasan yang wajib dibaca di awal LKPD 1. */
export function PenjelasanAwal({ pengguna, setPengguna, lanjut }) {
  const [galat, set] = useState('');
  return html`<main class="lembar"><h1 style="font-size:2rem;margin-bottom:.5rem">Sebelum mulai, baca ini dulu</h1><p class="redup" style="margin-bottom:2rem">E-modul ini mencatat beberapa hal saat kamu belajar. Kamu berhak tahu apa saja.</p><${IsiPrivasi} />
    ${galat && html`<${Pesan} jenis="salah" ikon="awas">${galat}<//>`}<div class="jajar" style="margin-top:2rem"><button class="tbl tbl-utama" onClick=${async () => { try { await api('/paham', {}); setPengguna({ ...pengguna, paham_privasi: true }); lanjut(); } catch (e) { set(e.message); } }}>Aku sudah paham<${Ikon} n="panah" /></button><button class="tbl tbl-teks" onClick=${() => pergi('/belajar')}>Nanti dulu</button></div></main>`;
}
export { Konfirmasi };
