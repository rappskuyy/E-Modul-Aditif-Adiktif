import { api } from '/js/inti.js';

const baca = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const tulis = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* penyimpanan penuh: data tetap ada di memori */ } };

/**
 * Pencatat perilaku fokus. Hanya mengamati halaman e-modul ini.
 * Setiap peristiwa masuk antrean di perangkat, lalu dikirim ke server. Browser hanya mengirim
 * umur peristiwa ("sekian milidetik lalu"), sehingga jam yang tercatat selalu jam server.
 */
export class Pelacak {
  constructor({ uid, p, layar, ambang, kembali, idle, idleUsai, jedaUsai, pantauIdle = true, blur = false }) {
    Object.assign(this, { p, layar, ambang, pantauIdle, blur, cb: { kembali, idle, idleUsai, jedaUsai } });
    this.kunci = `emodul-antre-${uid}`; this.antre = baca(this.kunci, []);
    this.gerak = Date.now(); this.pergi = null; this.idle = null; this.jeda = null; this.rehat = false; this.izin = null; this.dialogBerkas = false;
    // Bawaan: hanya Page Visibility API (tab berpindah, jendela diminimalkan, halaman tertutup). blur menambah deteksi jendela yang kehilangan fokus.
    const L = [[document, 'visibilitychange', () => document.hidden ? this.#keluar(true) : this.#cekKembali()], [window, 'focus', () => { setTimeout(() => { this.dialogBerkas = false; }, 400); this.#cekKembali(); }], [window, 'online', () => this.kirim()]];
    if (blur) L.push([window, 'blur', () => setTimeout(() => { if (!document.hasFocus()) this.#keluar(false); }, 150)]);
    for (const e of ['keydown', 'pointerdown', 'wheel', 'input']) L.push([window, e, () => this.#aktif()]);
    L.push([document, 'scroll', () => this.#aktif(), true]);
    for (const [o, e, f, t] of L) o.addEventListener(e, f, { capture: !!t, passive: true });
    this.lepas = () => { for (const [o, e, f, t] of L) o.removeEventListener(e, f, { capture: !!t }); clearInterval(this.jam); clearInterval(this.ulang); };
    this.jam = setInterval(() => this.#detik(), 1000); this.ulang = setInterval(() => this.kirim(), 5000);
    this.kirim();
  }
  get keadaan() { return this.rehat ? 'jeda' : this.pergi ? (this.pergi.berizin ? 'berizin' : 'keluar') : this.jeda ? 'praktikum' : this.idle ? 'idle' : 'aktif'; }
  catat(jenis, { umur = 0, ket = null, layar = this.layar } = {}) {
    this.antre.push({ cid: crypto.getRandomValues(new Uint32Array(3)).join('-'), p: this.p, layar, jenis, ket, t: Date.now() - umur });
    tulis(this.kunci, this.antre); this.kirim();
  }
  async kirim() {
    if (this.mengirim || !this.antre.length) return;
    this.mengirim = true; const n = this.antre.length;
    try { await api('/peristiwa', { peristiwa: this.antre.map(({ t, ...e }) => ({ ...e, umur: Date.now() - t })) }); this.antre.splice(0, n); tulis(this.kunci, this.antre.length ? this.antre : null); } catch { /* dicoba lagi 5 detik kemudian */ } finally { this.mengirim = false; }
    if (this.antre.length && navigator.onLine && n !== this.antre.length) setTimeout(() => this.kirim(), 300);
  }
  /** Dipanggil tepat sebelum membuka tautan resmi, sehingga kepergian berikutnya dicatat berizin. */
  izinkan(nama) { this.izin = { nama, sampai: Date.now() + 5000 }; }
  /** Jendela pilih berkas membuat halaman kehilangan fokus, tetapi itu bukan keluar halaman. */
  bukaBerkas() { this.dialogBerkas = true; }
  #keluar(tersembunyi) {
    // Selama jeda terstruktur murid boleh beristirahat, jadi kepergiannya tidak dicatat sebagai keluar halaman.
    if (this.pergi || this.rehat || (this.dialogBerkas && !tersembunyi)) return;
    this.#usaiIdle();
    const berizin = this.izin && this.izin.sampai > Date.now() ? this.izin.nama : null; this.izin = null;
    this.pergi = { t: Date.now(), berizin: !!berizin };
    this.catat(berizin ? 'keluar_berizin' : 'keluar_halaman', { ket: berizin });
  }
  #cekKembali() {
    if (!this.pergi || document.hidden || (this.blur && !document.hasFocus())) return;
    const { t, berizin } = this.pergi; this.pergi = null; this.gerak = Date.now();
    this.catat('kembali_halaman'); this.cb.kembali?.((Date.now() - t) / 1000, berizin);
  }
  #aktif() { this.gerak = Date.now(); if (this.pergi) this.#cekKembali(); if (this.idle) this.#usaiIdle(); }
  #usaiIdle() { if (!this.idle) return; this.idle = null; this.catat('idle_selesai'); this.cb.idleUsai?.(); }
  #detik() {
    if (this.jeda && Date.now() >= this.jeda.sampai) this.selesaiJeda(true);
    if (!this.pantauIdle || this.pergi || this.jeda || this.rehat || this.idle) return;
    const diam = Date.now() - this.gerak;
    if (diam >= this.ambang() * 1000) { this.idle = { t: this.gerak }; this.catat('idle_mulai', { umur: diam }); this.cb.idle?.(); }
  }
  mulaiJeda(menit) { this.#usaiIdle(); this.jeda = { sampai: Date.now() + menit * 60000 }; this.catat('jeda_praktikum', { ket: 'mulai' }); }
  selesaiJeda(habis = false) { if (!this.jeda) return; this.jeda = null; this.gerak = Date.now(); this.catat('jeda_praktikum', { ket: 'selesai' }); this.cb.jedaUsai?.(habis); }
  /** Jeda terstruktur di antara layar. Waktu layar berhenti selama jeda. */
  mulaiRehat() { this.#usaiIdle(); this.selesaiJeda(); this.catat('keluar_layar'); this.rehat = true; this.catat('jeda_terstruktur', { ket: 'mulai' }); }
  selesaiRehat() { if (!this.rehat) return; this.rehat = false; this.gerak = Date.now(); this.catat('jeda_terstruktur', { ket: 'selesai' }); }
  pindah(layar) { this.selesaiRehat(); this.#usaiIdle(); this.selesaiJeda(); this.catat('keluar_layar'); this.layar = layar; this.gerak = Date.now(); this.catat('masuk_layar'); }
  tutup() { this.selesaiRehat(); this.#usaiIdle(); this.selesaiJeda(); this.catat('keluar_layar'); this.lepas(); }
}

/** Jawaban di layar: pasangan kolom → nilai. Perubahan yang belum terkirim ikut disimpan di perangkat. */
export class Toko {
  constructor({ kunci, kirim, ubah }) {
    Object.assign(this, { kunci, kirimFn: kirim, ubah }); this.nilai = {}; this.baru = new Map(Object.entries(baca(kunci, {}))); this.status = 'tersimpan';
  }
  muat(o) { for (const [k, v] of Object.entries(o)) if (!this.baru.has(k)) this.nilai[k] = v; for (const [k, v] of this.baru) this.nilai[k] = v; this.ubah(); }
  atur(k, v) { if (this.nilai[k] === v) return; this.nilai = { ...this.nilai, [k]: v }; this.baru.set(k, v); this.status = 'menunggu'; tulis(this.kunci, Object.fromEntries(this.baru)); this.ubah(); }
  async simpan(sebab) {
    if (this.jalan) await this.jalan;
    if (!this.baru.size) return true;
    const foto = [...this.baru]; this.status = 'menyimpan'; this.ubah();
    this.jalan = (async () => {
      try { await this.kirimFn(Object.fromEntries(foto), sebab); for (const [k, v] of foto) if (this.baru.get(k) === v) this.baru.delete(k); tulis(this.kunci, this.baru.size ? Object.fromEntries(this.baru) : null); this.status = this.baru.size ? 'menunggu' : 'tersimpan'; return true; } catch (e) { this.status = e.kode === 0 ? 'luring' : 'gagal'; this.galat = e.message; return false; }
    })();
    const ok = await this.jalan; this.jalan = null; this.ubah(); return ok;
  }
}
export const TEKS_STATUS = { tersimpan: 'Tersimpan', menunggu: 'Belum tersimpan', menyimpan: 'Menyimpan…', luring: 'Luring, aman di laptop', gagal: 'Gagal menyimpan' };
