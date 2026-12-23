import { html, render, useState, useEffect, api, WadahToast, Muat, pergi, toast, Gagal } from '/js/inti.js';
import { Landing, HalamanMasuk, berandaPeran } from '/js/landing.js';
import { Beranda, CatatanFokus, Privasi, Panduan } from '/js/murid.js';
import { Angket } from '/js/angket.js';
import { Lkpd } from '/js/lkpd.js';
import { Tes } from '/js/tes.js';
import { Guru } from '/js/guru.js';

function App() {
  const [jalur, setJalur] = useState(location.pathname), [u, setU] = useState(undefined), [publik, setPublik] = useState(null), [galat, setGalat] = useState('');
  useEffect(() => {
    const p = () => setJalur(location.pathname), habis = () => { setU(null); toast('Sesi login berakhir. Silakan masuk lagi.'); pergi('/masuk', true); };
    addEventListener('popstate', p); addEventListener('sesi-habis', habis);
    api('/publik').then(setPublik).catch((e) => setGalat(e.message));
    api('/aku').then((d) => setU(d.pengguna)).catch((e) => e.kode === 401 ? setU(null) : setGalat(e.message));
    return () => { removeEventListener('popstate', p); removeEventListener('sesi-habis', habis); };
  }, []);
  const butuhLogin = /^\/(belajar|guru)/.test(jalur);
  useEffect(() => {
    if (u === undefined || !publik) return;
    if (!publik.siap && !u && jalur !== '/masuk') pergi('/masuk', true);
    else if (butuhLogin && !u) pergi('/masuk', true);
    else if (u && (jalur === '/masuk' || (jalur.startsWith('/guru') && u.peran === 'murid') || (jalur.startsWith('/belajar') && u.peran !== 'murid'))) pergi(berandaPeran(u), true);
  }, [jalur, u, publik]);
  if (galat) return html`<div class="wadah" style="padding:4rem 0"><${Gagal} pesan=${galat} ulang=${() => location.reload()} /></div>`;
  if (u === undefined || !publik) return html`<${Muat} />`;
  const keluar = async () => { await api('/keluar', {}).catch(() => {}); setU(null); pergi('/'); };
  const prop = { pengguna: u, setPengguna: setU, keluar, jalur };
  let m, isi;
  if (butuhLogin && !u) isi = html`<${Muat} />`;
  else if (jalur === '/masuk') isi = html`<${HalamanMasuk} siap=${publik.siap} contoh=${publik.contoh} setelah=${(x) => { setU(x); setPublik({ ...publik, siap: true }); }} />`;
  else if ((m = /^\/belajar\/lkpd\/([1-4])$/.exec(jalur))) isi = html`<${Lkpd} key=${m[1]} p=${m[1]} ...${prop} />`;
  else if ((m = /^\/belajar\/tes\/(pre|post)$/.exec(jalur))) isi = html`<${Tes} key=${m[1]} jenis=${m[1].toUpperCase()} ...${prop} />`;
  else if ((m = /^\/belajar\/angket\/(awal|akhir)$/.exec(jalur))) isi = html`<${Angket} key=${m[1]} jenis=${m[1].toUpperCase()} ...${prop} />`;
  else if (jalur === '/belajar/panduan') isi = html`<${Panduan} ...${prop} />`;
  else if (jalur === '/belajar/fokus') isi = html`<${CatatanFokus} ...${prop} />`;
  else if (jalur === '/belajar/privasi') isi = html`<${Privasi} ...${prop} />`;
  else if (jalur.startsWith('/belajar')) isi = html`<${Beranda} ...${prop} />`;
  else if (jalur.startsWith('/guru')) isi = html`<${Guru} ...${prop} />`;
  else isi = html`<${Landing} pengguna=${u} setelah=${setU} />`;
  return html`${publik.demo && html`<div class="contoh">Mode contoh: semua nama dan data di sini rekaan.</div>`}${isi}<${WadahToast} />`;
}
render(html`<${App} />`, document.getElementById('app'));
