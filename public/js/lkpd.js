import { html, api, rayakan, Gagal, useState, useEffect, useRef, Ikon, Dialog, Muat, lama, mmss, pergi, toast, Pesan } from '/js/inti.js';
import { Pelacak, Toko, TEKS_STATUS } from '/js/pelacak.js';
import { Blok, kurang, LEBAR, IsiRingkas } from '/js/blok.js';
import { PenjelasanAwal } from '/js/murid.js';
import { Penjaga, TiraiKunci, masukPenuh } from '/js/penjaga.js';

export function Lkpd({ p, pengguna, setPengguna }) {
  const [d, setD] = useState(null), [galat, setGalat] = useState(null);
  const muat = async () => { setGalat(null); try { setD(await api(`/lkpd/${p}`)); } catch (e) { setGalat(e); } };
  useEffect(() => { if (p !== '1' || pengguna.paham_privasi) muat(); }, [pengguna.paham_privasi]);
  if (p === '1' && !pengguna.paham_privasi) return html`<${PenjelasanAwal} pengguna=${pengguna} setPengguna=${setPengguna} lanjut=${() => {}} />`;
  if (galat) return html`<div class="lembar"><div class="kosong"><h2>${galat.kode === 423 ? 'LKPD ini belum bisa dibuka' : 'Belum bisa dibuka'}</h2><p>${galat.message}</p><div class="jajar"><button class="tbl tbl-garis" onClick=${muat}>Coba lagi</button><button class="tbl tbl-teks" onClick=${() => pergi('/belajar')}>Ke beranda</button></div></div></div>`;
  return d ? html`<${Ruang} p=${p} d=${d} pengguna=${pengguna} />` : html`<${Muat} />`;
}

const layarPenuh = masukPenuh;

function Ruang({ p, d, pengguna }) {
  const { naskah, pengaturan: set, fitur } = d, usai = d.kemajuan.selesai;
  const [layar, setLayar] = useState(d.kemajuan.layar), [tugas, setTugas] = useState(Math.min(d.kemajuan.tugas, naskah.layar[d.kemajuan.layar].tugas.length - 1)), [maks, setMaks] = useState(d.kemajuan.maks);
  const [cp, setCp] = useState(d.checkpoint), [tanda, setTanda] = useState({}), [panel, setPanel] = useState(null), [dialog, setDialog] = useState(null), [, gambar] = useState(0), [penuh, setPenuh] = useState(!!document.fullscreenElement), [tutup, setTutup] = useState(false), [rehat, setRehat] = useState(null);
  const segar = () => gambar((n) => n + 1);
  const jaga = useRef(null), toko = useRef(null), lacak = useRef(null), waktu = useRef({ per: { ...d.waktuLayar }, sejak: Date.now() }), kini = useRef({}), diingatkan = useRef({});
  if (!toko.current) { toko.current = new Toko({ kunci: `emodul-draf-${pengguna.id}-${p}`, kirim: (isi, sebab) => api(`/lkpd/${p}/simpan`, { isi, sebab }), ubah: segar }); Object.assign(toko.current.nilai, d.jawaban.ahli, d.jawaban.kelompok, d.jawaban.murid); for (const [k, v] of toko.current.baru) toko.current.nilai[k] = v; }
  // Penjaga: pintasan inspect diblok sejak awal; layar penuh diwajibkan setelah murid menekan Mulai.
  if (!jaga.current && !usai) jaga.current = new Penjaga({ catat: (j, o) => lacak.current?.catat(j, o), ubah: segar, kunciLayar: set.jagaLayar, cegah: set.cegah, izin: () => !!(lacak.current?.izin && lacak.current.izin.sampai > Date.now()) });
  const L = naskah.layar[layar], T = L.tugas[tugas], nilai = toko.current.nilai;
  kini.current = { layar, tugas, T, L };
  const terpakai = (n) => (waktu.current.per[n] || 0) + (n === layar && !usai && !rehat ? (Date.now() - waktu.current.sejak) / 1000 : 0), sisa = L.menit * 60 - terpakai(layar);

  useEffect(() => {
    if (usai) return;
    const t = toko.current;
    // Kelas pembanding: log tetap direkam, tetapi pengingat tidak ditampilkan.
    const l = lacak.current = new Pelacak({ uid: pengguna.id, p, layar, blur: set.blur,
      ambang: () => p === '2' && kini.current.layar === 3 ? set.idlePraktikum : set.idle,
      kembali: (detik, berizin) => fitur && setDialog({ j: 'kembali', detik, berizin }),
      idle: () => fitur && setDialog((x) => x || { j: 'idle' }), idleUsai: () => setDialog((x) => x?.j === 'idle' ? null : x),
      jedaUsai: (habis) => { segar(); if (habis) toast('Waktu jeda habis. Deteksi aktivitas berjalan lagi.'); } });
    let sejak = d.jawaban.waktu;
    const detak = async () => {
      const k = kini.current, pakai = (waktu.current.per[k.layar] || 0) + (Date.now() - waktu.current.sejak) / 1000;
      try { const r = await api('/detak', { p, layar: k.layar, nomorTugas: k.tugas, tugas: k.T.judul, sisa: k.L.menit * 60 - pakai, keadaan: l.keadaan, aman: jaga.current?.aman }); setTutup(!r.terbuka); } catch { /* luring: dicoba lagi */ }
    };
    const sinkron = async () => { if (document.hidden) return; try { const r = await api(`/lkpd/${p}/sinkron?sejak=${sejak}`); sejak = r.jawaban.waktu; const isi = { ...r.jawaban.ahli, ...r.jawaban.kelompok }; if (Object.keys(isi).length) t.muat(isi); } catch { /* dicoba lagi */ } };
    const i = [setInterval(segar, 1000), setInterval(detak, 10000), setInterval(sinkron, 4000), setInterval(() => t.simpan('otomatis'), set.simpan * 1000)];
    const ganti = () => setPenuh(!!document.fullscreenElement), tinggal = () => { if (t.baru.size) t.simpan('otomatis'); }, sambung = () => t.simpan('otomatis');
    document.addEventListener('fullscreenchange', ganti); document.addEventListener('visibilitychange', tinggal); addEventListener('online', sambung);
    detak(); if (t.baru.size) t.simpan('otomatis');
    return () => { i.forEach(clearInterval); document.removeEventListener('fullscreenchange', ganti); document.removeEventListener('visibilitychange', tinggal); removeEventListener('online', sambung); t.simpan('pindah'); l.tutup(); jaga.current?.lepas(); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, []);
  useEffect(() => { if (!usai && layar > 0) jaga.current?.mulai(); }, [layar]);
  useEffect(() => { if (!usai && L.menit > set.peringatan && sisa <= set.peringatan * 60 && sisa > 0 && !diingatkan.current[layar]) { diingatkan.current[layar] = true; toast(`Sisa waktu Layar ${layar}: ${lama(Math.ceil(sisa))}. Pekerjaanmu tetap bisa dilanjutkan.`); } });

  const c = { nilai, p, layar, pengguna, checkpoint: cp, tanda, pelacak: lacak.current,
    atur: (k, v) => toko.current.atur(k, v), terima: (o) => { toko.current.nilai = { ...toko.current.nilai, ...o }; segar(); }, simpan: () => toko.current.simpan('otomatis'),
    aturCheckpoint: (l, v) => setCp((x) => ({ ...x, [l]: v })), tandai: (k, v) => setTanda((x) => x[k] === v ? x : { ...x, [k]: v }),
    cariBlok: (id) => { for (const l of naskah.layar) for (const t of l.tugas) for (const b of t.blok) if (b.id === id) return b; },
    bukaLuar: (nama, url) => { lacak.current?.izinkan(nama); window.open(url, '_blank', 'noopener'); } };
  const belum = usai ? [] : T.blok.flatMap((b) => kurang(b, c)), akhirTugas = tugas === L.tugas.length - 1, akhir = akhirTugas && layar === 5;
  const tugasTerbuka = (i) => usai || layar < maks || i <= tugas || L.tugas.slice(0, i).every((t) => t.blok.every((b) => !kurang(b, c).length));

  const bukaKartu = (id) => { const k = d.kartu.find((x) => x.id === id); tutupKartu(); if (k) { lacak.current?.catat('buka_kartu_info', { ket: k.nama }); setPanel({ j: 'kartu', id }); } };
  const tutupKartu = () => { if (panel?.j === 'kartu') lacak.current?.catat('tutup_kartu_info'); setPanel(null); };
  const keLayar = async (n, t = 0) => {
    tutupKartu(); if (usai) { setLayar(n); setTugas(t); scrollTo(0, 0); return; }
    toko.current.simpan('pindah');
    const w = waktu.current; w.per[layar] = terpakai(layar); w.sejak = Date.now();
    lacak.current.pindah(n); setLayar(n); setTugas(t); setMaks((m) => Math.max(m, n)); scrollTo(0, 0);
  };
  // Jeda terstruktur: istirahat singkat setelah fase penyelidikan (Layar 3) dan penyajian hasil (Layar 4), sekali saja.
  const mulaiRehat = () => { tutupKartu(); toko.current.simpan('pindah'); const w = waktu.current; w.per[layar] = terpakai(layar); lacak.current.mulaiRehat(); setRehat({ ke: layar + 1, sampai: Date.now() + set.jedaTerstruktur * 60000 }); };
  const selesaiRehat = () => { const n = rehat.ke; setRehat(null); waktu.current.sejak = Date.now(); lacak.current.selesaiRehat(); keLayar(n); };
  const lanjut = async () => {
    if (belum.length) return;
    if (!akhirTugas) { toko.current.simpan('pindah'); setTugas(tugas + 1); scrollTo(0, 0); return; }
    if (!akhir) { if (layar === 0 && set.layarPenuh) layarPenuh(); if (set.jedaTerstruktur > 0 && (layar === 3 || layar === 4) && maks === layar) return mulaiRehat(); return keLayar(layar + 1); }
    if (usai) return pergi('/belajar');
    if (!await toko.current.simpan('pindah')) return toast(toko.current.galat);
    try { await lacak.current.kirim(); await api(`/lkpd/${p}/selesai`, {}); toast('LKPD selesai. Kerja bagus!'); rayakan(); pergi('/belajar'); } catch (e) { toast(e.message); }
  };
  const mundur = () => tugas > 0 ? setTugas(tugas - 1) : layar > 0 ? keLayar(layar - 1, naskah.layar[layar - 1].tugas.length - 1) : pergi('/belajar');
  const bisaJeda = !usai && ((p === '2' && L.praktikum) || (set.jedaPresentasi && L.presentasi)), jeda = lacak.current?.jeda, sebutan = L.praktikum ? 'praktikum' : L.presentasi;
  const kartuku = d.kartu.filter((k) => k.bidang === nilai.bidang?.[0]), ahli = layar < 3 || (layar === 3 && tugas === 0); // LKPD 3: ahli hanya membuka kartu bidangnya, kelompok asal membaca semuanya
  const kartuPakai = p === '3' ? (ahli || !kartuku.length ? kartuku : [...kartuku, ...d.kartu.filter((k) => !kartuku.includes(k))]) : d.kartu, kartu = panel?.j === 'kartu' && d.kartu.find((k) => k.id === panel.id);
  // Dugaan awal dikunci setelah Layar 1 dilewati, supaya perbandingan di Layar 5 tetap jujur.
  const kunci = usai || tutup || (layar === 1 && maks > 1), st = toko.current.status, lebar = T.blok.some((b) => LEBAR.has(b.t));

  return html`<div class=${`fokus ${jaga.current?.terkunci ? 'terkunci' : ''}`}><${TiraiKunci} j=${jaga.current} /><header class="fokus-atas"><div style="min-width:0"><h1>LKPD ${p}. ${naskah.judul}</h1><p class="kecil redup">Layar ${layar}: ${L.nama}</p></div>
    <nav class="layar-titik" aria-label="Layar LKPD">${naskah.layar.map((l, i) => html`<button class=${i === layar ? 'kini' : i <= maks || usai ? 'lewat' : ''} disabled=${i > maks && !usai} aria-current=${i === layar ? 'step' : undefined} title=${`Layar ${i}: ${l.nama}`} aria-label=${`Layar ${i}: ${l.nama}`} onClick=${() => i !== layar && keLayar(i)}>${i}</button>`)}</nav>
    <div class="jajar" style="gap:.5rem">${!usai && html`<span class=${`kecil ${['luring', 'gagal'].includes(st) ? '' : 'redup'}`} role="status" style="margin-right:.35rem">${TEKS_STATUS[st]}</span><span class=${`timer ${sisa < 0 ? 'timer-lewat' : L.menit > set.peringatan && sisa <= set.peringatan * 60 ? 'timer-mepet' : ''}`} title="Sisa waktu layar ini"><${Ikon} n="jam" />${sisa < 0 ? `Lewat ${mmss(-sisa)}` : mmss(sisa)}</span>`}
      ${p === '4' && L.bukti && html`<button class="tbl tbl-garis tbl-kecil" aria-expanded=${panel?.j === 'bukti'} onClick=${() => { if (panel?.j === 'bukti') setPanel(null); else { tutupKartu(); setPanel({ j: 'bukti' }); } }}>Ambil bukti</button>`}
      <button class="tbl tbl-ungu tbl-kecil" aria-expanded=${!!kartu} onClick=${() => kartu || panel?.j === 'kosong' ? tutupKartu() : kartuPakai.length ? bukaKartu(kartuPakai[0].id) : setPanel({ j: 'kosong' })}><${Ikon} n="sumber" />Sumber</button>
      ${!penuh && !usai && set.layarPenuh && layar > 0 && html`<button class="bulat" aria-label="Kembali ke layar penuh" title="Layar penuh" onClick=${layarPenuh}><${Ikon} n="penuh" /></button>`}</div></header>
    <div class=${`fokus-tengah ${panel ? 'ada-panel' : ''}`}><main class=${`lembar ${lebar ? 'lembar-lebar' : ''}`}>
      ${tutup && html`<div style="margin-bottom:1rem"><${Pesan} jenis="awas" ikon="kunci">Guru sudah menutup LKPD ini. Kamu masih bisa membaca, tetapi isian tidak bisa diubah.<//></div>`}
      ${L.tugas.length > 1 && html`<nav class="tugas-tab" aria-label="Tugas di layar ini">${L.tugas.map((t, i) => html`<button disabled=${!tugasTerbuka(i)} aria-current=${i === tugas ? 'step' : undefined} onClick=${() => { toko.current.simpan('pindah'); setTugas(i); }}>${!t.blok.some((b) => kurang(b, c).length) && (i < tugas || layar < maks || usai) && html`<${Ikon} n="cek" />`}${i + 1}. ${t.judul}</button>`)}</nav>`}
      <h2>${T.judul}</h2>
      ${bisaJeda && html`<div class="pesan" style=${`margin-bottom:1.25rem;align-items:center;${jeda ? 'background:#DDEEFF' : ''}`}><${Ikon} n="labu" style="margin:0" /><div style="flex:1">${jeda ? html`<strong>Sedang ${sebutan}.</strong> Deteksi aktivitas dijeda, sisa <span class="angka">${mmss((jeda.sampai - Date.now()) / 1000)}</span>.` : `Tekan tombol ini saat kamu ${sebutan} dan tidak memakai laptop. Jeda paling lama ${set.jeda} menit.`}</div><button class="tbl tbl-garis tbl-kecil" onClick=${() => { jeda ? lacak.current.selesaiJeda() : lacak.current.mulaiJeda(set.jeda); segar(); }}>${jeda ? `Selesai ${sebutan}` : `Sedang ${sebutan}`}</button></div>`}
      <fieldset disabled=${kunci} style="border:0;padding:0;margin:0;min-width:0" onfocusout=${() => toko.current.simpan('otomatis')}><div class="tumpuk-lega isi-tugas" key=${`${layar}-${tugas}`}>${T.blok.map((b, i) => html`<${Blok} key=${i} b=${b} c=${c} />`)}</div></fieldset></main>
      ${panel && html`<aside class="panel" aria-label=${panel.j === 'bukti' ? 'Bukti kelompok' : 'Kartu Info'}><div class="jajar renggang"><h2>${kartu ? kartu.judul : panel.j === 'bukti' ? 'Bukti kelompokmu' : 'Sumber'}</h2><button class="bulat" aria-label="Tutup panel" onClick=${tutupKartu}><${Ikon} n="silang" /></button></div>
        ${panel.j === 'kosong' && html`<p class="redup">Pilih bidang ahlimu dulu di Layar 2. Kartu Info akan menyesuaikan pilihanmu.</p>`}${panel.j === 'bukti' && html`<${Bukti} />`}${kartu && html`<${KartuInfo} k=${kartu} semua=${kartuPakai} ganti=${bukaKartu} buka=${c.bukaLuar} />`}</aside>`}</div>
    <footer class="fokus-bawah"><button class="tbl tbl-garis" onClick=${mundur}><${Ikon} n="kembali" />${layar === 0 && tugas === 0 ? 'Beranda' : 'Kembali'}</button><p aria-live="polite">${usai ? 'LKPD ini sudah selesai. Kamu bisa membacanya, tetapi tidak bisa mengubahnya.' : belum.length ? `Belum lengkap: ${belum.slice(0, 2).map((x) => x.length > 48 ? x.slice(0, 46).trimEnd() + '…' : x).join('; ')}${belum.length > 2 ? `; dan ${belum.length - 2} lagi` : ''}` : 'Semua isian di tugas ini lengkap.'}</p>
      <button class="tbl tbl-utama" disabled=${belum.length > 0 || (tutup && akhir)} onClick=${lanjut}>${akhir ? (usai ? 'Ke beranda' : 'Selesaikan LKPD') : layar === 0 && !usai ? (fitur ? 'Mulai Mode Fokus' : 'Mulai mengerjakan') : 'Lanjut'}<${Ikon} n=${akhir ? 'cek' : 'panah'} /></button></footer>
    ${rehat && html`<${Rehat} rehat=${rehat} selesai=${selesaiRehat} />`}
    ${dialog?.j === 'kembali' && html`<${Dialog} judul=${dialog.berizin ? 'Selamat datang kembali' : 'Kamu kembali'} tutup=${() => setDialog(null)}><p>${dialog.berizin ? `Kamu membuka sumber selama ${lama(dialog.detik)}.` : `Kamu meninggalkan halaman ${lama(dialog.detik)}.`} Tugasmu sekarang: ${T.sekarang}.</p><button class="tbl tbl-utama" onClick=${() => setDialog(null)}>Lanjutkan tugas</button><//>`}
    ${dialog?.j === 'idle' && html`<${Dialog} judul="Masih di sini?" tutup=${() => setDialog(null)}><p>Langkah berikutnya: ${belum.length ? T.sekarang : 'tekan Lanjut'}.</p><button class="tbl tbl-utama" onClick=${() => setDialog(null)}>Ya, aku lanjut</button><//>`}</div>`;
}

function Rehat({ rehat, selesai }) {
  const sisa = Math.max(0, (rehat.sampai - Date.now()) / 1000), siap = sisa <= 0;
  return html`<div class="tirai rehat" role="dialog" aria-modal="true" aria-label="Jeda singkat"><div class="dialog" style="text-align:center;justify-items:center"><${Ikon} n="jam" style="width:2.5rem;height:2.5rem;color:var(--ungu)" /><h2 style="font-size:1.6rem">Jeda singkat</h2><p>Alihkan pandangan dari layar, regangkan badan, atau minum air.</p><p class="angka" style="font:700 2.6rem/1 var(--judul)" aria-live="polite">${mmss(sisa)}</p><button class="tbl tbl-utama" disabled=${!siap} onClick=${selesai}>${siap ? `Lanjut ke Layar ${rehat.ke}` : 'Istirahat dulu'}<${Ikon} n="panah" /></button></div></div>`;
}
function KartuInfo({ k, semua, ganti, buka }) {
  return html`${semua.length > 1 && html`<div class="tab" role="tablist" style="justify-self:start">${semua.map((x) => html`<button role="tab" aria-selected=${x.id === k.id} onClick=${() => x.id !== k.id && ganti(x.id)}>${x.nama}</button>`)}</div>`}
    ${k.bagian.map((g) => html`<section><h3>${g.judul}</h3>${g.isi?.length === 1 ? html`<p>${g.isi[0]}</p>` : g.isi && html`<ul class="poin">${g.isi.map((x) => html`<li>${x}</li>`)}</ul>`}${g.tabel && html`<div class="gulir"><table><thead><tr>${g.tabel.kolom.map((x) => html`<th>${x}</th>`)}</tr></thead><tbody>${g.tabel.baris.map((r) => html`<tr>${r.map((x) => html`<td>${x}</td>`)}</tr>`)}</tbody></table></div>`}</section>`)}
    ${k.sumber.length > 0 && html`<section><h3>Sumber resmi</h3><div class="tumpuk" style="gap:.5rem">${k.sumber.map((s) => html`<div class="jajar renggang"><span class="kecil">${s.nama}</span><button class="tbl tbl-garis tbl-kecil" aria-label=${`Buka sumber ${s.nama}`} onClick=${() => buka(s.nama, s.url)}>Buka sumber<${Ikon} n="luar" /></button></div>`)}</div><p class="kecil redup" style="margin-top:.6rem">Membuka sumber lewat tombol ini dicatat sebagai keluar berizin.</p></section>`}`;
}
function Bukti() {
  const [d, set] = useState(null), [p, setP] = useState(1), [g, setG] = useState('');
  useEffect(() => { api('/bukti').then((x) => set(x.bukti)).catch((e) => setG(e.message)); }, []);
  if (g) return html`<${Gagal} pesan=${g} />`; if (!d) return html`<${Muat} />`;
  const x = d.find((y) => y.p === p);
  return html`<div class="tab" role="tablist" style="justify-self:start">${d.map((y) => html`<button role="tab" aria-selected=${y.p === p} onClick=${() => setP(y.p)}>LKPD ${y.p}</button>`)}</div><p class="redup kecil">${x.judul}</p>${x.isi.length ? x.isi.map((r) => html`<section><h3>${r.label}</h3><${IsiRingkas} r=${r} /></section>`) : html`<p class="redup">Kelompokmu belum punya jawaban di LKPD ini.</p>`}`;
}
