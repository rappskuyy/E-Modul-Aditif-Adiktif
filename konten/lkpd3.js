// Teks dari dokumen "Rancangan LKPD E-Modul Distraction-Aware" (Winda Ismi, S.Pd.).
import { PETUNJUK } from './lkpd1.js';
const UNGGAHAN = { t: 'unggahan', judul: 'Kasus 1: Sebuah Unggahan', akun: 'Akun media sosial dengan ratusan ribu pengikut', isi: 'Vape tuh aman, guys. Cuma uap air rasa buah, nggak ada tar, nggak bikin nagih kayak rokok.', catatan: 'Unggahan itu disukai puluhan ribu orang, dan banyak yang berkomentar "setuju".' };
export default {
  id: 3,
  judul: 'Vape Itu Cuma Uap Air, Kan?',
  pertemuan: 'Pertemuan 3',
  ringkas: 'Jadi ahli satu zat, cari polanya, lalu balas klaim dengan bukti.',
  kartu: ['k3A', 'k3B', 'k3C', 'k3D'],
  layar: [
    { nama: 'Persiapan', menit: 2, tugas: [{ judul: 'Persiapan', sekarang: 'menyetujui kesepakatan fokus', blok: [
      { t: 'identitas' },
      { t: 'daftar', judul: 'Tujuan pembelajaran', isi: ['Melalui kajian kasus penggunaan rokok elektrik dan minuman berkafein tinggi di kalangan remaja, peserta didik dapat menganalisis hubungan antara zat adiktif dan mekanisme ketergantungan (toleransi dan gejala putus zat), serta dampaknya pada sistem saraf dan organ lain.'] },
      { t: 'centang', id: 'sepakat', judul: 'Petunjuk dan kesepakatan fokus', isi: PETUNJUK }] }] },
    { nama: 'Orientasi pada Masalah', menit: 5, tugas: [
      { judul: 'Unggahan dan kasus Fajar', sekarang: 'membaca dua kasus dan menulis Dugaan Awalku', blok: [
        UNGGAHAN,
        { t: 'kasus', gambar: 'kopi', judul: 'Kasus 2: Fajar dan Kopi', paragraf: ['Selama pekan ujian, Fajar minum satu kaleng minuman energi dan dua gelas kopi susu kekinian setiap hari agar kuat begadang. Setelah ujian selesai ia berhenti, tetapi justru merasa sakit kepala, lemas, dan sulit berkonsentrasi. Fajar berkata, "Kayaknya aku nggak bisa melek tanpa kopi."'] },
        { t: 'isian', id: 'dugaan', milik: 'murid', panjang: true, label: 'Dugaan Awalku', bantuan: 'Apakah klaim pada unggahan itu benar? Mengapa Fajar merasa tidak enak badan saat berhenti minum kopi?' }] },
      { judul: 'Checkpoint Fokus', sekarang: 'menjawab Checkpoint Fokus', blok: [{ t: 'checkpoint', soal: 'Apa yang akan kita selidiki hari ini?', opsi: {
        a: 'Merek vape dan kopi yang paling populer', b: 'Mengapa zat tertentu membuat orang sulit berhenti dan apa dampaknya', c: 'Cara membuat kopi', d: 'Jumlah pengikut akun media sosial' }, kunci: 'b', petunjuk: 'Baca lagi pertanyaan di Dugaan Awalku.' }] }] },
    { nama: 'Mengorganisasikan Murid', menit: 3, tugas: [
      { judul: 'Pilih bidang ahli', sekarang: 'memilih bidang ahli', blok: [
        { t: 'pilih', id: 'bidang', milik: 'murid', label: 'Pilih satu bidang ahli', bantuan: 'Kelompok asalmu terdiri atas 4 orang. Setiap anggota memilih satu bidang ahli, lalu bergabung dengan kelompok ahli yang sama.', opsi: [
          { v: 'A. Nikotin', k: 'Rokok dan vape' }, { v: 'B. Kafein', k: 'Kopi, teh, minuman energi' }, { v: 'C. Alkohol', k: '' }, { v: 'D. Narkotika dan psikotropika', k: '' }] }] }] },
    { nama: 'Membimbing Penyelidikan', menit: 27, tugas: [
      { judul: 'Rantai sebab-akibat', sekarang: 'melengkapi rantai sebab-akibat di kelompok ahli', blok: [
        { t: 'rantai', id: 'rantai', milik: 'ahli', dari: 'bidang', label: 'Rantai sebab-akibat kelompok ahli', bantuan: 'Di kelompok ahli: baca Kartu Info sesuai bidangmu, lalu lengkapi rantai sebab-akibat berikut.', langkah: [
          { id: 'masuk', label: 'Zat masuk ke tubuh melalui…' }, { id: 'tubuh', label: 'Bagian tubuh yang dipengaruhi' }, { id: 'pendek', label: 'Efek jangka pendek' }, { id: 'ketergantungan', label: 'Mengapa bisa ketergantungan?' }, { id: 'panjang', label: 'Dampak jangka panjang' }] }] },
      { judul: 'Tabel perbandingan', sekarang: 'melengkapi tabel perbandingan di kelompok asal', blok: [
        { t: 'banding', id: 'tabel3', milik: 'kelompok', rantai: 'rantai', label: 'Tabel perbandingan zat adiktif', bantuan: 'Di kelompok asal: bergantian ajarkan hasil kelompok ahlimu, lalu lengkapi tabel perbandingan.', zat: ['Nikotin', 'Kafein', 'Alkohol', 'Narkotika/psikotropika'] }] },
      { judul: 'Pertanyaan analisis', sekarang: 'menjawab pertanyaan analisis', blok: [
        { t: 'isian', id: 'analisis1', milik: 'murid', panjang: true, label: 'Apa persamaan cara kerja keempat zat pada otak?' },
        { t: 'isian', id: 'analisis2', milik: 'murid', panjang: true, label: 'Jelaskan dengan kata-katamu sendiri arti toleransi, ketergantungan, dan gejala putus zat. Gunakan kasus Fajar sebagai contoh.' },
        { t: 'isian', id: 'analisis3', milik: 'murid', panjang: true, label: 'Uji klaim unggahan pada Kasus 1. Bagian mana yang keliru? Tunjukkan buktinya dari Kartu Info 3A.' },
        { t: 'isian', id: 'analisis4', milik: 'murid', panjang: true, label: 'Mengapa remaja lebih rentan mengalami ketergantungan dibandingkan orang dewasa?' }] },
      { judul: 'Checkpoint Fokus', sekarang: 'menjawab Checkpoint Fokus', blok: [{ t: 'checkpoint', soal: 'Ketika seseorang membutuhkan jumlah zat yang makin banyak untuk merasakan efek yang sama, kondisi ini disebut…', opsi: {
        a: 'Gejala putus zat', b: 'Toleransi', c: 'Overdosis', d: 'Alergi' }, kunci: 'b', petunjuk: 'Baca bagian Mekanisme Umum di Kartu Info 3.' }] }] },
    { nama: 'Menyajikan Hasil Karya', menit: 13, tugas: [
      { judul: 'Peta konsep', sekarang: 'membuat peta konsep kelompok', blok: [
        { t: 'peta', id: 'peta', milik: 'kelompok', label: 'Peta konsep sebab-akibat kelompok', bantuan: 'Buat peta konsep sebab-akibat kelompok yang menunjukkan pola yang sama pada keempat zat adiktif (gunakan alat peta konsep di e-modul atau unggah foto).', minNode: 4, minGaris: 3 }] },
      { judul: 'Komentar balasan', sekarang: 'menulis komentar balasan', blok: [
        UNGGAHAN,
        { t: 'isian', id: 'balasan', milik: 'murid', panjang: true, maksKata: 100, label: 'Tulis komentar balasan untuk unggahan pada Kasus 1 (maksimal 100 kata).', bantuan: 'Komentar harus sopan, menyebutkan bagian klaim yang keliru, dan menyertakan bukti.' }] }] },
    { nama: 'Menganalisis dan Mengevaluasi', menit: 5, tugas: [
      { judul: 'Bandingkan dugaanmu', sekarang: 'membandingkan hasil dengan dugaan awal', blok: [
        { t: 'dugaan', dari: ['dugaan'] },
        { t: 'isian', id: 'banding', milik: 'murid', panjang: true, label: 'Apa yang berubah dari dugaan awalmu?' },
        { t: 'isian', id: 'refleksi1', milik: 'murid', panjang: true, label: 'Bagaimana kamu akan menanggapi jika menemukan klaim serupa di media sosial?' }] },
      { judul: 'Refleksi fokus', sekarang: 'mengisi refleksi fokus', blok: [{ t: 'refleksi' }] }] }
  ]
};
