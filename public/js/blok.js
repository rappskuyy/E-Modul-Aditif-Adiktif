import { html, api, useState, useEffect, useRef, Ikon, Pesan, Grup, lama, des, Muat } from '/js/inti.js';
import { baris, terisi, jumlahKata, hitungAdi, alternatifIsi, totalMatriks } from '/bersama/ringkas.js';
import { GrafikAditif } from '/js/grafik.js';
import { GambarKasus } from '/js/gambar.js';
import { Adegan, ADEGAN } from '/js/adegan.js';
import { TabelFokus } from '/js/murid.js';

/* Setiap komponen blok menerima { b, c }. b = naskah blok, c = { nilai, atur, p, layar, ... }. */
const barisBaru = () => 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
const tambah = (c, id) => c.atur(`${id}.${barisBaru()}._`, Date.now());
const kosongkan = (c, id, r) => { for (const k of Object.keys(c.nilai)) if (k.startsWith(`${id}.${r}.`)) c.atur(k, null); };
const Kepala = ({ b, id, bersama }) => html`<div style="margin-bottom:.35rem"><div class="jajar" style="gap:.6rem"><label class="label" for=${id}>${b.label}</label>${(bersama ?? ['kelompok', 'ahli'].includes(b.milik)) && html`<span class="lencana"><${Ikon} n="tim" />Diisi bersama</span>`}</div>${b.bantuan && html`<p class="bantuan" id=${id && id + '-b'}>${b.bantuan}</p>`}</div>`;
const Teks = ({ c, k, panjang, label, ...p }) => panjang ? html`<textarea class="kotak" aria-label=${label} value=${c.nilai[k] ?? ''} onInput=${(e) => c.atur(k, e.target.value)} ...${p}></textarea>` : html`<input class="kotak" aria-label=${label} value=${c.nilai[k] ?? ''} onInput=${(e) => c.atur(k, e.target.value)} ...${p} />`;
const Pilih = ({ c, k, label, opsi, kosong = 'Pilih' }) => html`<select class="kotak" aria-label=${label} value=${c.nilai[k] ?? ''} onChange=${(e) => c.atur(k, e.target.value || null)}><option value="">${kosong}</option>${opsi.map((o) => Array.isArray(o) ? html`<option value=${o[0]}>${o[1]}</option>` : html`<option value=${o}>${o}</option>`)}</select>`;
const Hapus = ({ label, klik }) => html`<button type="button" class="bulat" style="width:38px;height:38px" aria-label=${label} title=${label} onClick=${klik}><${Ikon} n="hapus" /></button>`;

function Unggah({ c, k, label, terima = 'image/*' }) {
  const [s, set] = useState(''), ref = useRef(), v = c.nilai[k];
  const pilih = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    if (f.size > 8 * 1024 * 1024) return set('Berkas lebih dari 8 MB. Perkecil fotonya dulu.');
    set('Mengunggah…');
    try {
      const r = await fetch(`/api/unggah?p=${c.p}&kolom=${encodeURIComponent(k)}&nama=${encodeURIComponent(f.name)}`, { method: 'POST', body: f, headers: { 'Content-Type': 'application/octet-stream' } }), d = await r.json();
      if (!r.ok) throw new Error(d.galat); c.terima({ [k]: d.nilai }); set('');
    } catch (x) { set(x instanceof TypeError ? 'Koneksi terputus. Coba unggah lagi.' : x.message); }
  };
  return html`<div class="unggah">${v && (v.mime === 'application/pdf' ? html`<span class="lencana lencana-lime">${v.nama}</span>` : html`<img src=${`/api/berkas/${v.berkas}`} alt=${`Pratinjau ${label}`} />`)}
    <input type="file" ref=${ref} class="sr" accept=${terima} tabindex="-1" aria-hidden="true" onChange=${pilih} /><button type="button" class="tbl tbl-garis tbl-kecil" aria-label=${`${v ? 'Ganti' : 'Unggah'} ${label}`} onClick=${() => { c.pelacak?.bukaBerkas(); ref.current.click(); }}><${Ikon} n="unggah" />${v ? 'Ganti' : 'Unggah foto'}</button>${s && html`<span class="kecil" role="status">${s}</span>`}</div>`;
}

/* ---------- blok dasar ---------- */
const Identitas = ({ c }) => html`<div class="kartu" style="background:var(--lav-2);border:0"><dl class="jajar" style="gap:1rem 2.5rem;margin:0">${[['Nama', c.pengguna.nama], ['Kelas', c.pengguna.kelas], ['Kelompok', c.pengguna.kelompok || 'Belum ditentukan']].map(([k, v]) => html`<div><dt class="kecil redup">${k}</dt><dd style="margin:0;font-weight:600">${v}</dd></div>`)}</dl></div>`;
const Daftar = ({ b }) => html`<section class="kartu"><h3 style="font-size:1.2rem;margin-bottom:.8rem">${b.judul}</h3><ul class=${b.urut ? 'urut' : 'poin'}>${b.isi.map((x) => html`<li><span>${x}</span></li>`)}</ul></section>`;
const Centang = ({ b, c }) => html`<fieldset class="kartu" style=${`margin:0;${b.penting ? 'background:var(--kuning-muda);border-color:#E0B85A' : ''}`}><legend class="sr">${b.judul}</legend><h3 style="font-size:1.2rem;margin-bottom:.4rem">${b.judul}</h3>${b.isi.map((x, i) => html`<label class="cek"><input type="checkbox" checked=${!!c.nilai[`${b.id}.${i}`]} onChange=${(e) => c.atur(`${b.id}.${i}`, e.target.checked)} /><span>${x}</span></label>`)}</fieldset>`;
const Kasus = ({ b }) => html`<article class=${`kasus ${b.gambar ? 'bergambar' : ''} ${ADEGAN[b.gambar] ? 'beradegan' : ''}`}><div class="teks"><h3>${b.judul}</h3>${b.paragraf.map((p) => html`<p>${p}</p>`)}${b.label && html`<div class="label-kemasan"><strong>${b.label.judul}</strong>${b.label.teks}</div>`}</div>${b.gambar && (ADEGAN[b.gambar] ? html`<div class="gambar"><${Adegan} nama=${b.gambar} /></div>` : html`<div class="gambar">${GambarKasus[b.gambar]()}</div>`)}</article>`;
const Unggahan = ({ b }) => html`<figure class="unggahan" style="margin:0">${b.judul && html`<h3 style="font-size:1.2rem">${b.judul}</h3>`}<div class="jajar" style="flex-wrap:nowrap"><span class="ava" style="flex:none" aria-hidden="true"></span><strong style="line-height:1.35">${b.akun}</strong></div><blockquote>"${b.isi}"</blockquote><figcaption class="kecil redup">${b.catatan}</figcaption></figure>`;
function Isian({ b, c }) {
  const n = jumlahKata(c.nilai[b.id]), id = 'i-' + b.id;
  return html`<div class="isian"><${Kepala} b=${b} id=${id} /><${Teks} c=${c} k=${b.id} panjang=${b.panjang} id=${id} aria-describedby=${b.bantuan ? id + '-b' : undefined} />${b.maksKata && html`<p class="kecil angka" style=${n > b.maksKata ? 'color:#A82424;font-weight:600' : 'color:var(--redup)'} aria-live="polite">${n} dari ${b.maksKata} kata${n > b.maksKata ? `. Kurangi ${n - b.maksKata} kata.` : ''}</p>`}</div>`;
}
const PilihBlok = ({ b, c }) => html`<div><${Kepala} b=${b} /><div class="opsi opsi-2" role="radiogroup" aria-label=${b.label}>${b.opsi.map((o) => html`<button type="button" class="pilihan" role="radio" aria-checked=${c.nilai[b.id] === o.v} onClick=${() => c.atur(b.id, o.v)}><span><strong>${o.v}</strong>${o.k && html`<span class="redup kecil">${o.k}</span>`}</span></button>`)}</div></div>`;
const Lab = ({ b }) => html`<section><h3 class="label" style="font-size:1.1rem;margin-bottom:.5rem">${b.label}</h3><div class="gulir"><table><thead><tr>${b.kolom.map((k) => html`<th>${k}</th>`)}</tr></thead><tbody>${b.baris.map((r) => html`<tr>${r.map((x) => html`<td>${x}</td>`)}</tr>`)}</tbody></table></div><p class="kecil redup" style="margin-top:.5rem">${b.catatan}</p></section>`;
const UnggahBlok = ({ b, c }) => html`<div class="kartu"><${Kepala} b=${b} /><${Unggah} c=${c} k=${b.id} label=${b.label} /></div>`;

function Checkpoint({ b, c }) {
  const s = c.checkpoint[c.layar] || {}, [pilih, setPilih] = useState(null), [hasil, setHasil] = useState(null), [sibuk, setSibuk] = useState(false);
  const jawab = async (k) => {
    if (s.lulus || sibuk) return; setSibuk(true); setPilih(k);
    try { const d = await api(`/lkpd/${c.p}/checkpoint`, { layar: c.layar, pilih: k }); setHasil(d); c.aturCheckpoint(c.layar, { percobaan: d.percobaan, lulus: d.benar }); } catch (e) { setHasil({ galat: e.message }); }
    setSibuk(false);
  };
  return html`<section class="tumpuk"><p class="soal" style="font-weight:600">${b.soal}</p><div class="opsi" role="radiogroup" aria-label=${b.soal}>${Object.entries(b.opsi).map(([k, t]) => html`<button type="button" class="pilihan" role="radio" disabled=${s.lulus || sibuk} aria-checked=${pilih === k} onClick=${() => jawab(k)}><span class="huruf" aria-hidden="true">${k.toUpperCase()}</span><span style="padding-top:.15rem">${t}</span></button>`)}</div>
    <div aria-live="polite">${s.lulus ? html`<${Pesan} jenis="benar" ikon="cek"><strong>Tepat.</strong> Kamu bisa melanjutkan.<//>` : hasil?.galat ? html`<${Pesan} jenis="salah" ikon="awas">${hasil.galat}<//>` : hasil && html`<${Pesan} jenis="awas" ikon="info"><strong>Belum tepat.</strong> ${hasil.petunjuk} Setelah itu coba jawab lagi.<//>`}</div></section>`;
}

/* ---------- LKPD 1 ---------- */
function Produk({ b, c }) {
  const r = baris(c.nilai, b.id);
  return html`<section><${Kepala} b=${b} /><div class="tumpuk" style="gap:.7rem">${r.map((x, i) => html`<div class="produk-baris" key=${x}><${Teks} c=${c} k=${`${b.id}.${x}.nama`} label=${`Nama produk ${i + 1}`} placeholder=${`Nama produk ${i + 1}`} /><${Unggah} c=${c} k=${`${b.id}.${x}.foto`} label=${`foto label produk ${i + 1}`} /><${Hapus} label=${`Hapus produk ${i + 1}`} klik=${() => kosongkan(c, b.id, x)} /></div>`)}
    <button type="button" class="tbl tbl-garis" style="justify-self:start" disabled=${r.length >= b.maks} onClick=${() => tambah(c, b.id)}><${Ikon} n="tambah" />${r.length >= b.maks ? `Sudah ${b.maks} produk` : 'Tambah produk'}</button></div></section>`;
}
function Tabel1({ b, c }) {
  const r = baris(c.nilai, b.id), prod = baris(c.nilai, b.produk).map((x) => [x, c.nilai[`${b.produk}.${x}.nama`] || 'Produk tanpa nama']);
  return html`<section><${Kepala} b=${b} /><div class="gulir"><table class="tabel-isi" style="min-width:64rem"><thead><tr><th>No</th><th style="width:15%">Produk</th><th style="width:17%">Nama bahan</th><th style="width:8%">Kode INS</th><th style="width:17%">Golongan</th><th>Fungsi</th><th style="width:12%">Alami/Sintetis</th><th><span class="sr">Hapus</span></th></tr></thead><tbody>
    ${r.map((x, i) => { const k = (s) => `${b.id}.${x}.${s}`, l = (s) => `${s}, baris ${i + 1}`; return html`<tr key=${x}><td class="angka" style="padding:.95rem .8rem">${i + 1}</td><td><${Pilih} c=${c} k=${k('produk')} label=${l('Produk')} opsi=${prod} /></td><td><${Teks} c=${c} k=${k('nama')} label=${l('Nama bahan')} /></td><td><${Teks} c=${c} k=${k('ins')} label=${l('Kode INS')} /></td><td><${Pilih} c=${c} k=${k('golongan')} label=${l('Golongan')} opsi=${b.golongan} /></td><td><${Teks} c=${c} k=${k('fungsi')} label=${l('Fungsi')} /></td><td><${Pilih} c=${c} k=${k('asal')} label=${l('Alami atau sintetis')} opsi=${['Alami', 'Sintetis']} /></td><td><${Hapus} label=${`Hapus baris ${i + 1}`} klik=${() => kosongkan(c, b.id, x)} /></td></tr>`; })}
    ${!r.length && html`<tr><td colspan="8" class="redup" style="padding:1.25rem;text-align:center">Tabel masih kosong. Tambahkan baris pertama.</td></tr>`}</tbody></table></div>
    <button type="button" class="tbl tbl-garis" style="margin-top:.75rem" onClick=${() => tambah(c, b.id)}><${Ikon} n="tambah" />Tambah baris</button></section>`;
}
const Grafik = ({ b, c }) => html`<${GrafikAditif} blokTabel=${c.cariBlok(b.dari)} nilai=${c.nilai} label=${b.label} />`;

/* ---------- LKPD 2 ---------- */
function Tabel2({ b, c }) {
  const semua = [['neg', 'Kontrol negatif (air)'], ['pos', 'Kontrol positif'], ...baris(c.nilai, b.id).map((r) => [r, null])];
  return html`<section><${Kepala} b=${b} /><div class="gulir"><table class="tabel-isi" style="min-width:42rem"><thead><tr><th style="width:27%">Sampel</th><th>Warna sebelum</th><th>Warna sesudah</th><th style="width:20%">Indikasi boraks</th><th><span class="sr">Hapus</span></th></tr></thead><tbody>${semua.map(([r, n], i) => { const nm = n || `sampel ${i - 1}`; return html`<tr key=${r}><td style=${n ? 'padding:.95rem .8rem;font-weight:600' : ''}>${n || html`<${Teks} c=${c} k=${`${b.id}.${r}.nama`} label=${`Nama ${nm}`} placeholder="Nama sampel" />`}</td><td><${Teks} c=${c} k=${`${b.id}.${r}.sebelum`} label=${`Warna sebelum, ${nm}`} /></td><td><${Teks} c=${c} k=${`${b.id}.${r}.sesudah`} label=${`Warna sesudah, ${nm}`} /></td><td><${Pilih} c=${c} k=${`${b.id}.${r}.indikasi`} label=${`Indikasi boraks, ${nm}`} opsi=${[['+', '+ (ada)'], ['–', '– (tidak)']]} /></td><td>${!n && html`<${Hapus} label=${`Hapus ${nm}`} klik=${() => kosongkan(c, b.id, r)} />`}</td></tr>`; })}</tbody></table></div><button type="button" class="tbl tbl-garis" style="margin-top:.75rem" onClick=${() => tambah(c, b.id)}><${Ikon} n="tambah" />Tambah sampel</button></section>`;
}
function Adi({ b, c }) {
  const k = (s) => `${b.id}.${s}`, mode = c.nilai[k('mode')] || 'mg', h = hitungAdi(b, c.nilai), zat = b.zat.find((z) => z.nama === c.nilai[k('zat')]);
  const A = (kunci, label) => html`<div class="isian"><label for=${'adi-' + kunci}>${label}</label><${Teks} c=${c} k=${k(kunci)} id=${'adi-' + kunci} inputmode="decimal" /></div>`;
  const ket = { hijau: 'Masih di bawah batas aman harian.', kuning: 'Mendekati batas aman harian.', merah: 'Melebihi batas aman harian.' };
  return html`<section class="kartu tumpuk"><${Kepala} b=${b} /><div class="dua"><div class="isian"><span class="label">Zat</span><${Pilih} c=${c} k=${k('zat')} label="Zat" opsi=${b.zat.map((z) => [z.nama, `${z.nama} (ADI ${z.adi})`])} kosong="Pilih zat" /></div>${A('bb', 'Berat badan (kg)')}</div>
    <div class="tab" role="tablist" aria-label="Cara mengisi konsumsi" style="justify-self:start">${[['mg', 'Isi mg per hari'], ['kemasan', 'Jumlah kemasan × kandungan']].map(([m, t]) => html`<button type="button" role="tab" aria-selected=${mode === m} onClick=${() => c.atur(k('mode'), m)}>${t}</button>`)}</div>
    ${mode === 'mg' ? html`<div class="dua">${A('mg', 'Jumlah konsumsi (mg per hari)')}</div>` : html`<div class="dua">${A('kemasan', 'Jumlah kemasan per hari')}${A('kandungan', 'Kandungan per kemasan (mg)')}</div>`}
    ${h ? html`<div class="tumpuk" style="gap:.6rem" aria-live="polite"><p>Batas aman harian: ${h.zat.adi} × ${des(h.bb)} kg = <strong>${des(h.batas)} mg</strong>. Konsumsi: <strong>${des(h.mg)} mg</strong>.</p><div class="adi-bar" role="img" aria-label=${`${des(h.persen)} persen dari batas aman`}><i class=${'adi-' + h.warna} style=${`width:${Math.min(100, h.persen)}%`}></i></div><p class="rangkum">${des(h.persen)}% dari batas. ${ket[h.warna]}</p></div>` : html`<p class="redup">${zat ? 'Isi berat badan dan jumlah konsumsi untuk melihat hasilnya.' : 'Pilih zat, lalu isi berat badan dan jumlah konsumsi.'}</p>`}
    <p class="kecil redup">ADI dalam mg per kg berat badan per hari. Sumber: JECFA.</p></section>`;
}
const Laporan = ({ b, c }) => html`<section class="kartu tumpuk"><${Kepala} b=${b} />${b.isi.map((x) => html`<div class="isian"><label for=${`${b.id}-${x.id}`}>${x.label}</label>${x.bantuan && html`<p class="bantuan">${x.bantuan}</p>`}${x.opsi ? html`<${Pilih} c=${c} k=${`${b.id}.${x.id}`} label=${x.label} opsi=${x.opsi} kosong="Pilih keputusan" />` : html`<${Teks} c=${c} k=${`${b.id}.${x.id}`} id=${`${b.id}-${x.id}`} panjang=${x.panjang} />`}</div>`)}</section>`;

export const IsiRingkas = ({ r }) => html`<div class="tumpuk" style="gap:.5rem">${r.teks && html`<p class="jawab">${r.teks}</p>`}${r.isi && html`<div class="gulir"><table class="kecil"><thead><tr>${r.kolom.map((k) => html`<th>${k}</th>`)}</tr></thead><tbody>${r.isi.map((x) => html`<tr>${x.map((y) => html`<td class="jawab">${y ?? ''}</td>`)}</tr>`)}</tbody></table></div>`}${r.berkas?.length > 0 && html`<div class="jajar">${r.berkas.map((f) => html`<a href=${`/api/berkas/${f.berkas}`} target="_blank" rel="noopener" title=${f.nama}>${f.mime === 'application/pdf' ? f.nama : html`<img src=${`/api/berkas/${f.berkas}`} alt=${f.nama} style="height:110px;border-radius:12px;border:1px solid var(--garis)" />`}</a>`)}</div>`}</div>`;
/** Gallery walk (LKPD 2) dan penilaian antarteman (LKPD 4). */
function KaryaLain({ b, c }) {
  const menilai = b.t === 'antarteman', [d, set] = useState(null), [draf, setDraf] = useState({}), [g, setG] = useState({});
  const muat = async () => { try { const x = await api(`/lkpd/${c.p}/galeri`); set(x); c.tandai(b.id, !x.karya.length || x.karya.some((k) => k.komentarku)); } catch (e) { setG({ _: e.message }); } };
  useEffect(() => { muat(); const i = setInterval(muat, 8000); return () => clearInterval(i); }, []);
  const kirim = async (k) => { const x = draf[k] || {}; try { await api(`/lkpd/${c.p}/komentar`, { kelompok: k, teks: x.teks, skor: menilai ? b.kriteria.map((_, i) => x['s' + i]) : undefined }); setG({}); setDraf({ ...draf, [k]: null }); await muat(); } catch (e) { setG({ [k]: e.message }); } };
  if (!d) return g._ ? html`<${Pesan} jenis="salah" ikon="awas">${g._}<//>` : html`<${Muat} />`;
  return html`<section class="tumpuk"><${Kepala} b=${b} />${!d.karya.length && html`<div class="kosong"><h3>Belum ada karya kelompok lain</h3><p>Karya muncul di sini begitu kelompok lain mengisinya. Kalau tetap kosong, kamu boleh melanjutkan.</p></div>`}
    ${d.karya.map((k) => { const x = draf[k.kelompok], s = k.komentarku; return html`<article class="kartu tumpuk" key=${k.kelompok}><h3 style="font-size:1.2rem">Kelompok ${k.kelompok}</h3><${IsiRingkas} r=${k.isi} />${s && !x ? html`<${Pesan} jenis="benar" ikon="cek">${menilai && html`<strong>Skormu: ${JSON.parse(s.skor).join(', ')}. </strong>`}${s.teks} <button type="button" class="tbl tbl-teks tbl-kecil" onClick=${() => setDraf({ ...draf, [k.kelompok]: { teks: s.teks, ...Object.fromEntries((JSON.parse(s.skor) || []).map((v, i) => ['s' + i, v])) } })}>Ubah</button><//>` : html`
      ${menilai && b.kriteria.map((kr, i) => html`<div class="jajar renggang"><span>${kr}</span><${Grup} mini label=${kr} opsi=${[1, 2, 3]} nilai=${x?.['s' + i]} atur=${(v) => setDraf({ ...draf, [k.kelompok]: { ...x, ['s' + i]: v } })} /></div>`)}
      <div class="isian"><label for=${'kom' + k.kelompok}>${menilai ? 'Satu saran' : 'Komentarmu'}</label><textarea class="kotak" id=${'kom' + k.kelompok} style="min-height:4.5rem" value=${x?.teks ?? ''} onInput=${(e) => setDraf({ ...draf, [k.kelompok]: { ...x, teks: e.target.value } })}></textarea></div>${g[k.kelompok] && html`<${Pesan} jenis="salah" ikon="awas">${g[k.kelompok]}<//>`}<button type="button" class="tbl tbl-garis" style="justify-self:start" onClick=${() => kirim(k.kelompok)}>${menilai ? 'Kirim penilaian' : 'Kirim komentar'}</button>`}</article>`; })}
    ${d.untukKami.length > 0 && html`<section class="kartu" style="background:var(--lav-2);border:0"><h3 style="font-size:1.1rem;margin-bottom:.6rem">Masukan untuk kelompokmu</h3><ul class="poin">${d.untukKami.map((m) => html`<li><strong>Kelompok ${m.dari}:</strong> ${m.teks}${m.skor && ` (skor ${m.skor.join(', ')})`}</li>`)}</ul></section>`}</section>`;
}

/* ---------- LKPD 3 ---------- */
function Rantai({ b, c }) {
  const bid = c.nilai[b.dari]?.[0];
  if (!bid) return html`<${Pesan} jenis="awas" ikon="awas">Pilih bidang ahlimu dulu di Layar 2.<//>`;
  return html`<section><${Kepala} b=${b} /><p style="margin-bottom:.9rem"><span class="lencana lencana-kuning">Bidang ${c.nilai[b.dari]}</span></p><div class="rantai">${b.langkah.map((l) => html`<div class="isian"><label for=${'rt-' + l.id}>${l.label}</label><${Teks} c=${c} k=${`${b.id}.${bid}.${l.id}`} id=${'rt-' + l.id} panjang style="min-height:4rem" /></div>`)}</div></section>`;
}
function Banding({ b, c }) {
  const rt = c.cariBlok(b.rantai), semua = [...b.zat.map((z, i) => ['z' + i, z]), ...baris(c.nilai, b.id).map((r) => [r, null])];
  return html`<section class="tumpuk"><details class="kartu" open><summary style="cursor:pointer;font-weight:600">Isian kelompok ahli</summary><div class="gulir" style="margin-top:.85rem"><table class="kecil"><thead><tr><th>Bidang</th>${rt.langkah.map((l) => html`<th style="white-space:normal">${l.label}</th>`)}</tr></thead><tbody>${['A', 'B', 'C', 'D'].map((h, i) => html`<tr><th scope="row">${h}. ${b.zat[i]}</th>${rt.langkah.map((l) => html`<td class="jawab">${c.nilai[`${b.rantai}.${h}.${l.id}`] || html`<span class="redup">Belum diisi</span>`}</td>`)}</tr>`)}</tbody></table></div></details>
    <div><${Kepala} b=${b} /><div class="gulir"><table class="tabel-isi" style="min-width:46rem"><thead><tr><th style="width:20%">Zat</th><th style="width:22%">Golongan zat</th><th>Efek pada otak</th><th>Gejala putus zat</th><th><span class="sr">Hapus</span></th></tr></thead><tbody>${semua.map(([r, z], i) => html`<tr key=${r}><td style=${z ? 'padding:.95rem .8rem;font-weight:600' : ''}>${z || html`<${Teks} c=${c} k=${`${b.id}.${r}.nama`} label=${`Nama zat baris ${i + 1}`} placeholder="Nama zat" />`}</td>${[['golongan', 'Golongan zat'], ['efek', 'Efek pada otak'], ['putus', 'Gejala putus zat']].map(([s, l]) => html`<td><${Teks} c=${c} k=${`${b.id}.${r}.${s}`} panjang label=${`${l}, ${z || 'baris ' + (i + 1)}`} /></td>`)}<td>${!z && html`<${Hapus} label=${`Hapus baris ${i + 1}`} klik=${() => kosongkan(c, b.id, r)} />`}</td></tr>`)}</tbody></table></div><button type="button" class="tbl tbl-garis" style="margin-top:.75rem" onClick=${() => tambah(c, b.id)}><${Ikon} n="tambah" />Tambah baris</button></div></section>`;
}
const isiPeta = (b, nilai) => { const n = {}, g = {}; for (const [k, v] of Object.entries(nilai)) if (v && k.startsWith(b.id + '.')) { const s = k.slice(b.id.length + 1); if (/^n/.test(s)) n[s] = v; else if (/^g/.test(s)) g[s] = v; } for (const k of Object.keys(g)) if (!n[g[k].a] || !n[g[k].b]) delete g[k]; return { n, g }; };
function Peta({ b, c }) {
  const { n, g } = isiPeta(b, c.nilai), [teks, setTeks] = useState(''), [pilih, setPilih] = useState(null), [h, setH] = useState({ a: '', k: '', b: '' }), [seret, setSeret] = useState(null), ref = useRef();
  const titik = (k) => seret?.id === k ? { ...n[k], x: seret.x, y: seret.y } : n[k], jepit = (v, a, z) => Math.min(z, Math.max(a, v));
  const tambahNode = (e) => { e.preventDefault(); if (!teks.trim()) return; const i = Object.keys(n).length; c.atur(`${b.id}.n${barisBaru()}`, { t: teks.trim().slice(0, 60), x: 18 + (i % 4) * 21, y: 16 + (Math.floor(i / 4) % 4) * 23 }); setTeks(''); };
  const hapus = () => { for (const [k, x] of Object.entries(g)) if (x.a === pilih || x.b === pilih) c.atur(`${b.id}.${k}`, null); c.atur(`${b.id}.${pilih}`, null); setPilih(null); };
  const turun = (k) => (e) => { e.preventDefault(); e.currentTarget.focus(); e.currentTarget.setPointerCapture(e.pointerId); setPilih(k); setSeret({ id: k, x: n[k].x, y: n[k].y }); };
  const gerak = (e) => { if (!seret) return; const r = ref.current.getBoundingClientRect(); setSeret({ ...seret, x: jepit((e.clientX - r.left) / r.width * 100, 8, 92), y: jepit((e.clientY - r.top) / r.height * 100, 7, 93) }); };
  const lepas = () => { if (!seret) return; const { id, x, y } = seret; if (n[id] && (n[id].x !== x || n[id].y !== y)) c.atur(`${b.id}.${id}`, { ...n[id], x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }); setSeret(null); };
  const tombol = (k) => (e) => { const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key]; if (d) { e.preventDefault(); c.atur(`${b.id}.${k}`, { ...n[k], x: jepit(n[k].x + d[0], 8, 92), y: jepit(n[k].y + d[1], 7, 93) }); } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setPilih(k); } };
  const opsi = Object.entries(n).map(([k, x]) => [k, x.t]), sel = (s, l) => html`<select class="kotak" aria-label=${l} value=${h[s]} onChange=${(e) => setH({ ...h, [s]: e.target.value })}><option value="">${l}</option>${opsi.map(([k, t]) => html`<option value=${k}>${t}</option>`)}</select>`;
  return html`<section class="tumpuk"><${Kepala} b=${b} /><form class="jajar" onSubmit=${tambahNode}><input class="kotak" style="flex:1;min-width:12rem" aria-label="Konsep baru" placeholder="Tulis konsep, misalnya: nikotin" value=${teks} onInput=${(e) => setTeks(e.target.value)} /><button class="tbl tbl-garis"><${Ikon} n="tambah" />Tambah konsep</button></form>
    <div class="kanvas" ref=${ref} onPointerMove=${gerak} onPointerUp=${lepas} onPointerCancel=${lepas}><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${Object.values(g).map((x) => { const p = titik(x.a), q = titik(x.b); return html`<line x1=${p.x} y1=${p.y} x2=${q.x} y2=${q.y} stroke="#1B1533" stroke-width="2" vector-effect="non-scaling-stroke" />`; })}</svg>
      ${Object.entries(g).map(([k, x]) => { const p = titik(x.a), q = titik(x.b); return html`<span class="kata" key=${k} style=${`left:${(p.x + q.x) / 2}%;top:${(p.y + q.y) / 2}%`}>${x.k} →</span>`; })}
      ${Object.keys(n).map((k) => { const p = titik(k); return html`<div key=${k} class=${`node ${pilih === k ? 'pilih' : ''}`} tabindex="0" role="button" aria-label=${`Konsep ${p.t}. Geser dengan tombol panah.`} style=${`left:${p.x}%;top:${p.y}%`} onPointerDown=${turun(k)} onKeyDown=${tombol(k)}>${p.t}</div>`; })}
      ${!opsi.length && html`<p class="redup" style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:2rem">Tambahkan konsep pertama, lalu geser untuk menatanya.</p>`}</div>
    ${pilih && n[pilih] && html`<div class="jajar"><span>Terpilih: <strong>${n[pilih].t}</strong></span><button type="button" class="tbl tbl-bahaya tbl-kecil" onClick=${hapus}><${Ikon} n="hapus" />Hapus konsep</button></div>`}
    <form class="jajar" onSubmit=${(e) => { e.preventDefault(); if (h.a && h.b && h.a !== h.b && h.k.trim()) { c.atur(`${b.id}.g${barisBaru()}`, { a: h.a, b: h.b, k: h.k.trim().slice(0, 40) }); setH({ a: '', k: '', b: '' }); } }}><div style="flex:1;min-width:9rem">${sel('a', 'Dari konsep')}</div><input class="kotak" style="flex:1;min-width:9rem" aria-label="Kata penghubung" placeholder="kata penghubung" value=${h.k} onInput=${(e) => setH({ ...h, k: e.target.value })} /><div style="flex:1;min-width:9rem">${sel('b', 'Ke konsep')}</div><button class="tbl tbl-garis" disabled=${!h.a || !h.b || h.a === h.b || !h.k.trim()}>Hubungkan</button></form>
    ${Object.keys(g).length > 0 && html`<ul class="jajar" style="gap:.5rem">${Object.entries(g).map(([k, x]) => html`<li class="lencana">${n[x.a].t} ${x.k} ${n[x.b].t}<button type="button" aria-label=${`Hapus hubungan ${n[x.a].t} ${x.k} ${n[x.b].t}`} style="padding:.2rem" onClick=${() => c.atur(`${b.id}.${k}`, null)}><${Ikon} n="silang" /></button></li>`)}</ul>`}
    <div class="kartu jajar renggang"><span>Atau unggah foto peta konsep dari kertas</span><${Unggah} c=${c} k=${b.id + '.foto'} label="foto peta konsep" /></div></section>`;
}

/* ---------- LKPD 4 ---------- */
const Alternatif = ({ b, c }) => { const r = baris(c.nilai, b.id); return html`<section><${Kepala} b=${b} /><div class="tumpuk" style="gap:.6rem">${r.map((x, i) => html`<div class="jajar" style="flex-wrap:nowrap" key=${x}><strong class="angka">${i + 1}.</strong><${Teks} c=${c} k=${`${b.id}.${x}.teks`} label=${`Alternatif ${i + 1}`} /><${Hapus} label=${`Hapus alternatif ${i + 1}`} klik=${() => kosongkan(c, b.id, x)} /></div>`)}<button type="button" class="tbl tbl-garis" style="justify-self:start" onClick=${() => tambah(c, b.id)}><${Ikon} n="tambah" />Tambah alternatif</button></div></section>`; };
function Matriks({ b, c }) {
  const alt = alternatifIsi(c.nilai, b.alternatif), k5 = `${b.id}.k5nama`, kr = [...b.kriteria, c.nilai[k5] || 'Kriteria kelompok'], total = alt.map((a) => totalMatriks(b, c.nilai, a)), maks = Math.max(0, ...total);
  if (!alt.length) return html`<${Pesan} jenis="awas" ikon="awas">Tulis alternatif tindakan dulu di Layar 2.<//>`;
  return html`<section class="tumpuk"><${Kepala} b=${b} /><div class="isian" style="max-width:26rem"><label for="k5">Kriteria buatan kelompokmu</label><${Teks} c=${c} k=${k5} id="k5" placeholder="Misalnya: bisa dilakukan sekarang" /></div>
    <div class="gulir"><table class="matriks tabel-isi"><thead><tr><th scope="col" style="padding:.65rem .8rem">Kriteria</th>${alt.map((a) => html`<th scope="col">${c.nilai[`${b.alternatif}.${a}.teks`]}</th>`)}</tr></thead><tbody>${kr.map((n, i) => html`<tr><td style="padding:.8rem">${n}</td>${alt.map((a) => { const s = `${b.id}.${a}.k${i}.s`, l = `${n}, ${c.nilai[`${b.alternatif}.${a}.teks`]}`; return html`<td><div class="tumpuk" style="gap:.45rem"><${Grup} mini label=${`Skor ${l}`} opsi=${[1, 2, 3]} nilai=${c.nilai[s]} atur=${(v) => c.atur(s, v)} /><${Teks} c=${c} k=${`${b.id}.${a}.k${i}.a`} panjang label=${`Alasan ${l}`} placeholder="Alasan" /></div></td>`; })}</tr>`)}</tbody>
      <tfoot><tr><td style="padding:.8rem">Total skor</td>${total.map((t) => html`<td class="angka" style="padding:.8rem">${t} dari ${kr.length * 3}${t === maks && t > 0 ? ' (tertinggi)' : ''}</td>`)}</tr></tfoot></table></div></section>`;
}
function Karya({ b, c }) {
  const d = c.nilai[b.dari];
  if (!d) return html`<${Pesan} jenis="awas" ikon="awas">Pilih dilema kelompokmu dulu di Layar 2.<//>`;
  if (d.startsWith('Dilema 1')) return html`<${Laporan} b=${{ id: b.id, milik: b.milik, label: 'Skrip penolakan asertif', bantuan: b.perintahSkrip, isi: b.skrip.map((s) => ({ ...s, panjang: true })) }} c=${c} />`;
  return html`<section class="kartu tumpuk"><${Kepala} b=${{ ...b, label: 'Poster', bantuan: b.poster }} /><div class="jajar"><button type="button" class="tbl tbl-ungu" onClick=${() => c.bukaLuar('Canva', 'https://www.canva.com')}>Buka Canva<${Ikon} n="luar" /></button><span class="kecil redup">Dicatat sebagai keluar berizin.</span></div><div><p class="label" style="margin-bottom:.5rem">Unggah hasil poster</p><${Unggah} c=${c} k=${b.id + '.poster'} label="poster" terima="image/*,application/pdf" /></div></section>`;
}
const Komitmen = ({ b, c }) => { const siap = b.isi.every((x) => terisi(c.nilai[`${b.id}.${x.id}`])); return html`<section class="kartu-komitmen"><${Kepala} b=${b} /><p style="font-weight:600">${b.pembuka} Aku, ${c.pengguna.nama}, berkomitmen untuk:</p>${b.isi.map((x) => html`<div class="isian"><label for=${'km-' + x.id}>${x.label}</label><${Teks} c=${c} k=${`${b.id}.${x.id}`} id=${'km-' + x.id} panjang maxlength="600" style="min-height:3.5rem" /></div>`)}<p>${b.penutup}</p><div class="jajar"><button type="button" class="tbl tbl-ungu" disabled=${!siap} onClick=${async () => { if (await c.simpan()) { const a = document.createElement('a'); a.href = '/api/komitmen.pdf'; a.download = 'kartu-komitmen.pdf'; a.click(); } }}><${Ikon} n="unduh" />Unduh PDF</button>${!siap && html`<span class="kecil redup">Lengkapi ketiga komitmen untuk mengunduh.</span>`}</div></section>`; };

/* ---------- refleksi ---------- */
const DugaanUlang = ({ b, c }) => html`<section class="kartu tumpuk" style="gap:.7rem;background:var(--kuning-muda);border-color:#EBCF8F"><h3 style="font-size:1.1rem">Dugaan Awalku di Layar 1</h3>${b.dari.map((d) => html`<div>${b.dari.length > 1 && html`<p class="kecil redup">${c.cariBlok(d).label}</p>`}<p class="jawab">${c.nilai[d] || 'Belum diisi.'}</p></div>`)}</section>`;
const GANGGUAN = ['notifikasi', 'tab atau aplikasi lain', 'teman', 'gim', 'tidak ada', 'lainnya'];
/** Murid menilai dirinya dulu. Datanya baru diminta ke server setelah penilaian terkunci. */
function Refleksi({ c }) {
  const sudah = c.nilai['refleksi.skor'], [skor, setSkor] = useState(sudah ?? null), [g, setG] = useState(c.nilai['refleksi.gangguan'] || []), [lain, setLain] = useState(c.nilai['refleksi.lainnya'] || ''), [d, setD] = useState(null), [galat, setGalat] = useState('');
  const kirim = async () => { try { const x = await api(`/lkpd/${c.p}/refleksi`, { skor, gangguan: g, lainnya: lain }); setD(x.data); c.terima({ 'refleksi.skor': x.data.refleksi_skor, 'refleksi.gangguan': x.data.gangguan }); setGalat(''); } catch (e) { setGalat(e.message); } };
  useEffect(() => { if (sudah) kirim(); }, []);
  const pilih = (x) => setG(x === 'tidak ada' ? (g.includes(x) ? [] : [x]) : g.includes(x) ? g.filter((y) => y !== x) : [...g.filter((y) => y !== 'tidak ada'), x]);
  const siap = skor && g.length && (!g.includes('lainnya') || lain.trim());
  return html`<section class="tumpuk-lega"><div><p class="label" style="margin-bottom:.6rem">Seberapa fokus kamu hari ini?</p><${Grup} label="Skor fokus 1 sampai 5" opsi=${[1, 2, 3, 4, 5]} nilai=${sudah ?? skor} atur=${setSkor} mati=${!!sudah} /><p class="kecil redup" style="margin-top:.4rem">1 sangat mudah terganggu, 5 sangat fokus</p></div>
    <div><p class="label" style="margin-bottom:.6rem">Apa yang mengganggu fokusmu?</p><div class="jajar" style="gap:.5rem">${GANGGUAN.map((x) => html`<button type="button" class="pilihan" style="width:auto;padding:.5rem 1rem;border-radius:99px" aria-pressed=${g.includes(x)} disabled=${!!sudah} onClick=${() => pilih(x)}>${x[0].toUpperCase() + x.slice(1)}</button>`)}</div>${g.includes('lainnya') && !sudah && html`<div class="isian" style="margin-top:.8rem;max-width:26rem"><label for="lain">Sebutkan</label><input id="lain" class="kotak" maxlength="120" value=${lain} onInput=${(e) => setLain(e.target.value)} /></div>`}</div>
    ${galat && html`<${Pesan} jenis="salah" ikon="awas">${galat}<//>`}
    ${!sudah && html`<div><button type="button" class="tbl tbl-ungu" disabled=${!siap} onClick=${kirim}>Simpan penilaianku</button><p class="kecil redup" style="margin-top:.5rem">Penilaian tidak bisa diubah setelah disimpan. Sesudah itu kamu bisa melihat catatan fokusmu.</p></div>`}
    ${sudah && d && html`<div class="kartu tumpuk" style="background:linear-gradient(120deg,#E4DAFF,#FFF3D1);border:0" aria-live="polite"><p class="rangkum">Hari ini kamu keluar halaman ${d.keluar_kali} kali, total ${d.keluar_detik < 60 ? lama(d.keluar_detik) : des(d.keluar_detik / 60) + ' menit'}. Apakah itu sesuai dengan penilaianmu?</p><p class="kecil">Kamu memberi skor ${d.refleksi_skor} dari 5. Tidak ada aktivitas: ${d.idle_kali} kali, ${lama(d.idle_detik)}.${d.berizin_kali > 0 ? ` Keluar berizin: ${d.berizin_kali} kali, ${lama(d.berizin_detik)}.` : ''}</p>
      ${[['tanggapan', 'teks', 'Tanggapanku'], ['rencana', 'rencana', 'Rencanaku supaya lebih fokus di pertemuan berikutnya']].map(([k, kirimSebagai, label]) => html`<div class="isian"><label for=${'rf-' + k}>${label}</label><textarea id=${'rf-' + k} class="kotak" style="min-height:4.5rem" value=${c.nilai['refleksi.' + k] ?? ''} onInput=${(e) => c.terima({ ['refleksi.' + k]: e.target.value })} onBlur=${(e) => api(`/lkpd/${c.p}/tanggapan`, { [kirimSebagai]: e.target.value }).catch((x) => setGalat(x.message))}></textarea></div>`)}</div>`}</section>`;
}
function Lintas() {
  const [d, set] = useState(null), [g, setG] = useState(''); useEffect(() => { api('/fokus').then((x) => set(x.fokus)).catch((e) => setG(e.message)); }, []);
  return g ? html`<${Pesan} jenis="salah" ikon="awas">${g}<//>` : d ? html`<${TabelFokus} fokus=${d} />` : html`<${Muat} />`;
}

const KOMPONEN = { identitas: Identitas, daftar: Daftar, centang: Centang, kasus: Kasus, unggahan: Unggahan, isian: Isian, pilih: PilihBlok, lab: Lab, unggah: UnggahBlok, checkpoint: Checkpoint, produk: Produk, tabel1: Tabel1, grafik: Grafik, tabel2: Tabel2, adi: Adi, laporan: Laporan, galeri: KaryaLain, antarteman: KaryaLain, rantai: Rantai, banding: Banding, peta: Peta, alternatif: Alternatif, matriks: Matriks, karya: Karya, komitmen: Komitmen, dugaan: DugaanUlang, refleksi: Refleksi, lintas: Lintas };
export const Blok = ({ b, c }) => html`<${KOMPONEN[b.t]} b=${b} c=${c} />`;
export const LEBAR = new Set(['tabel1', 'tabel2', 'banding', 'matriks', 'peta', 'lintas']);

/** Daftar hal yang belum lengkap pada satu blok. Daftar kosong berarti tombol Lanjut boleh terbuka. */
export function kurang(b, c) {
  const v = (k) => c.nilai[`${b.id}.${k}`], ada = (k) => terisi(v(k)), lengkap = (r, kol) => kol.every((k) => ada(`${r}.${k}`));
  switch (b.t) {
    case 'centang': return b.isi.every((_, i) => v(i)) ? [] : [`centang semua di ${b.judul}`];
    case 'isian': return !terisi(c.nilai[b.id]) ? [b.label] : b.maksKata && jumlahKata(c.nilai[b.id]) > b.maksKata ? [`${b.label} paling banyak ${b.maksKata} kata`] : [];
    case 'pilih': case 'unggah': return c.nilai[b.id] ? [] : [b.label];
    case 'checkpoint': return c.checkpoint[c.layar]?.lulus ? [] : ['jawab checkpoint'];
    case 'produk': { const r = baris(c.nilai, b.id); return r.length < b.min ? [`daftarkan minimal ${b.min} produk`] : r.every((x) => ada(x + '.nama') && v(x + '.foto')) ? [] : ['nama dan foto label setiap produk']; }
    case 'tabel1': { const r = baris(c.nilai, b.id); return r.length < b.min ? [`isi minimal ${b.min} baris Tabel 1`] : r.every((x) => lengkap(x, ['produk', 'nama', 'ins', 'golongan', 'fungsi', 'asal'])) ? [] : ['semua kolom di Tabel 1']; }
    case 'tabel2': { const r = baris(c.nilai, b.id); return !r.length ? ['tambahkan minimal satu sampel'] : r.every((x) => ada(x + '.nama')) && ['neg', 'pos', ...r].every((x) => lengkap(x, ['sebelum', 'sesudah', 'indikasi'])) ? [] : ['semua kolom di Tabel 2']; }
    case 'adi': return hitungAdi(b, c.nilai) ? [] : ['hitungan di Kalkulator ADI'];
    case 'laporan': case 'komitmen': return b.isi.every((x) => ada(x.id)) ? [] : [`semua bagian ${b.label}`];
    case 'galeri': return c.tanda[b.id] ? [] : ['komentar untuk satu kelompok lain'];
    case 'antarteman': return c.tanda[b.id] ? [] : ['penilaian untuk satu kelompok lain'];
    case 'rantai': { const h = c.nilai[b.dari]?.[0]; return h && b.langkah.every((l) => ada(`${h}.${l.id}`)) ? [] : ['semua langkah rantai sebab-akibat']; }
    case 'banding': return b.zat.every((_, i) => lengkap('z' + i, ['golongan', 'efek', 'putus'])) && baris(c.nilai, b.id).every((r) => lengkap(r, ['nama', 'golongan', 'efek', 'putus'])) ? [] : ['semua kolom di tabel perbandingan'];
    case 'peta': { const { n, g } = isiPeta(b, c.nilai); return v('foto') || (Object.keys(n).length >= b.minNode && Object.keys(g).length >= b.minGaris) ? [] : [`minimal ${b.minNode} konsep dan ${b.minGaris} hubungan, atau unggah foto`]; }
    case 'alternatif': return alternatifIsi(c.nilai, b.id).length >= b.min ? [] : [`minimal ${b.min} alternatif`];
    case 'matriks': { const a = alternatifIsi(c.nilai, b.alternatif), k = [...b.kriteria, 1].map((_, i) => i); return !ada('k5nama') ? ['kriteria buatan kelompok'] : a.length && a.every((x) => k.every((i) => lengkap(x, [`k${i}.s`, `k${i}.a`]))) ? [] : ['skor dan alasan di setiap sel']; }
    case 'karya': { const d = c.nilai[b.dari]; return d?.startsWith('Dilema 1') ? (b.skrip.every((s) => ada(s.id)) ? [] : ['keempat langkah skrip']) : v('poster') ? [] : ['unggah poster']; }
    case 'refleksi': return !c.nilai['refleksi.skor'] ? ['simpan penilaian fokusmu'] : [!terisi(c.nilai['refleksi.tanggapan']) && 'tanggapan atas catatan fokusmu', !terisi(c.nilai['refleksi.rencana']) && 'rencana perbaikan fokus'].filter(Boolean);
    default: return [];
  }
}
