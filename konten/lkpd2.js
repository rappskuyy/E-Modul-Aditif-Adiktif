// Teks dari dokumen "Rancangan LKPD E-Modul Distraction-Aware" (Winda Ismi, S.Pd.).
import { PETUNJUK } from './lkpd1.js';
export default {
  id: 2,
  judul: 'Layak Dimakan atau Tidak?',
  pertemuan: 'Pertemuan 2',
  ringkas: 'Uji sampel, hitung batas aman, lalu putuskan berdasarkan bukti.',
  kartu: ['k1', 'k2'],
  layar: [
    { nama: 'Persiapan', menit: 2, tugas: [{ judul: 'Persiapan', sekarang: 'menyetujui kesepakatan fokus dan keselamatan kerja', blok: [
      { t: 'identitas' },
      { t: 'daftar', judul: 'Tujuan pembelajaran', isi: ['Disajikan data kasus pangan dan hasil uji sederhana, peserta didik dapat menilai keamanan suatu produk pangan dengan membandingkan kandungan zat aditifnya terhadap batas aman (ADI) dan ciri bahan berbahaya yang disalahgunakan (boraks, formalin, rhodamin B), disertai alasan yang didukung data.'] },
      { t: 'centang', id: 'k3', judul: 'Keselamatan kerja', penting: true, isi: ['Jangan mencicipi sampel.', 'Pakai sarung tangan.', 'Kontrol positif hanya ditangani guru.', 'Cuci tangan setelah praktikum.'] },
      { t: 'centang', id: 'sepakat', judul: 'Petunjuk dan kesepakatan fokus', isi: PETUNJUK }] }] },
    { nama: 'Orientasi pada Masalah', menit: 5, tugas: [
      { judul: 'Empat Kasus', sekarang: 'membaca empat kasus dan menulis Dugaan Awalku', blok: [
        { t: 'kasus', gambar: 'mangkuk', judul: 'Empat Kasus', paragraf: [
          'Kasus A. Bakso yang dijual di dekat rumah Alya tetap kenyal dan tidak basi walaupun sudah tiga hari disimpan di suhu ruang. Harganya jauh lebih murah daripada bakso lain.',
          'Kasus B. Kirana (berat badan 45 kg) setiap hari minum 3 botol minuman rasa jeruk berlabel "rendah kalori". Setiap botol mengandung pemanis siklamat 200 mg (data ilustrasi).',
          'Kasus C. Kerupuk di warung berwarna merah muda menyala, warnanya tidak merata, dan meninggalkan bekas merah di tangan.',
          'Kasus D. Tahu di sebuah lapak pasar tidak dihinggapi lalat, teksturnya kaku, dan baunya menyengat walaupun dijual sejak pagi tanpa pendingin.'] },
        { t: 'isian', id: 'dugaan', milik: 'murid', panjang: true, label: 'Dugaan Awalku', bantuan: 'Menurutmu, kasus mana yang paling berbahaya? Bagaimana cara memastikannya, bukan sekadar menebak?' }] },
      { judul: 'Checkpoint Fokus', sekarang: 'menjawab Checkpoint Fokus', blok: [{ t: 'checkpoint', soal: 'Agar keputusan kita tidak sekadar menebak, apa yang kita butuhkan?', opsi: {
        a: 'Penampilan makanan saja', b: 'Bukti dari uji, perhitungan, dan data', c: 'Pendapat teman yang paling banyak', d: 'Harga makanan' }, kunci: 'b', petunjuk: 'Perhatikan pertanyaan di bagian Dugaan Awalku.' }] }] },
    { nama: 'Mengorganisasikan Murid', menit: 5, tugas: [
      { judul: 'Kasus dan rencana bukti', sekarang: 'memilih kasus dan merencanakan bukti', blok: [
        { t: 'pilih', id: 'kasus', milik: 'kelompok', label: 'Pilih kasus utama kelompokmu (A, B, C, atau D).', bantuan: '', opsi: [{ v: 'A. Bakso', k: '' }, { v: 'B. Minuman jeruk', k: '' }, { v: 'C. Kerupuk', k: '' }, { v: 'D. Tahu', k: '' }] },
        { t: 'isian', id: 'pertanyaan', milik: 'kelompok', panjang: true, label: 'Rumuskan pertanyaan penyelidikan kelompok.' },
        { t: 'isian', id: 'bukti', milik: 'kelompok', panjang: true, label: 'Tuliskan bukti apa saja yang kalian perlukan untuk memutuskan apakah produk itu layak dimakan.' }] }] },
    { nama: 'Membimbing Penyelidikan', menit: 28, praktikum: true, tugas: [
      { judul: 'A. Uji boraks', sekarang: 'mengisi Tabel 2', blok: [
        { t: 'daftar', judul: 'Uji Boraks dengan Kertas Kunyit (semua kelompok)', urut: true, isi: [
          'Haluskan sedikit sampel, tambahkan beberapa tetes air hingga lembap.',
          'Tempelkan kertas kunyit pada sampel selama ±1 menit, lalu angkat dan biarkan beberapa menit.',
          'Amati perubahan warna kertas. Bandingkan dengan kontrol negatif (air) dan kontrol positif (disiapkan guru).',
          'Potret hasilnya dan unggah ke e-modul.'] },
        { t: 'daftar', judul: 'Alat, bahan, dan cara membaca hasil', isi: [
          'Alat dan bahan: kertas kunyit (disiapkan guru), sampel makanan yang dibawa kelompok, mortar atau sendok, cawan, air, sarung tangan.',
          'Petunjuk membaca hasil: kertas tetap kuning menunjukkan tidak ada indikasi boraks. Kertas berubah menjadi merah kecokelatan (merah bata) menunjukkan indikasi boraks.'] },
        { t: 'tabel2', id: 'tabel2', milik: 'kelompok', label: 'Tabel 2. Hasil Uji Kertas Kunyit', bantuan: '' },
        { t: 'unggah', id: 'fotouji', milik: 'kelompok', label: 'Foto hasil uji kertas kunyit' }] },
      { judul: 'B. Batas aman (ADI)', sekarang: 'menghitung batas aman (ADI)', blok: [
        { t: 'lab', label: 'Menghitung Batas Aman (ADI)', catatan: 'Acceptable Daily Intake (ADI) adalah jumlah zat aditif yang dianggap aman dikonsumsi setiap hari seumur hidup. Batas aman harian (mg) = ADI × berat badan (kg). Sumber nilai ADI: JECFA (FAO/WHO).', kolom: ['Zat aditif', 'ADI (mg/kg BB/hari)', 'Contoh produk'], baris: [
          ['Aspartam (INS 951)', '40', 'Minuman diet, permen karet'],
          ['Siklamat (INS 952)', '11', 'Minuman serbuk, minuman rendah kalori'],
          ['Sakarin (INS 954)', '5', 'Minuman, manisan'],
          ['Natrium benzoat (INS 211), dihitung sebagai asam benzoat', '5', 'Minuman botol, saus, selai'],
          ['Tartrazin (INS 102)', '10', 'Minuman, jeli, makanan ringan']] },
        { t: 'adi', id: 'adi', milik: 'murid', label: 'Kalkulator ADI', bantuan: '', zat: [{ nama: 'Aspartam', adi: 40 }, { nama: 'Siklamat', adi: 11 }, { nama: 'Sakarin', adi: 5 }, { nama: 'Natrium benzoat', adi: 5 }, { nama: 'Tartrazin', adi: 10 }] },
        { t: 'isian', id: 'adi1', milik: 'murid', panjang: true, label: 'Hitung batas aman siklamat untuk Kirana (BB 45 kg).' },
        { t: 'isian', id: 'adi2', milik: 'murid', panjang: true, label: 'Berapa siklamat yang Kirana konsumsi setiap hari? Apakah melebihi batas aman?' },
        { t: 'isian', id: 'adi3', milik: 'murid', panjang: true, label: 'Berapa botol maksimal yang masih di bawah batas aman? Apakah "di bawah batas" berarti boleh diminum setiap hari tanpa pertimbangan lain? Jelaskan.' },
        { t: 'isian', id: 'adi4', milik: 'murid', panjang: true, label: 'Hitung batas aman siklamat untuk berat badanmu sendiri.' }] },
      { judul: 'C. Bahan berbahaya', sekarang: 'menelaah bahan berbahaya dan menjawab analisis', blok: [
        { t: 'lab', label: 'Mengenali Bahan Berbahaya yang Disalahgunakan', catatan: 'Bandingkan ciri pada kasus kelompokmu dengan Kartu Info 2, lalu perhatikan data hasil uji laboratorium ini.', kolom: ['Kasus', 'Hasil uji laboratorium (data ilustrasi)', 'Keterangan'], baris: [
          ['A. Bakso', 'Boraks: positif', 'Diuji di laboratorium dinas kesehatan'],
          ['B. Minuman jeruk', 'Siklamat 200 mg/botol, sesuai label', 'Produk memiliki izin edar BPOM'],
          ['C. Kerupuk', 'Rhodamin B: positif', 'Tidak ada izin edar'],
          ['D. Tahu', 'Formalin: positif', 'Diuji dengan test kit formalin oleh petugas']] },
        { t: 'isian', id: 'analisis1', milik: 'murid', panjang: true, label: 'Bukti apa yang paling kuat untuk kasus kelompokmu? Mengapa bukti itu lebih kuat daripada ciri penampilan?' },
        { t: 'isian', id: 'analisis2', milik: 'murid', panjang: true, label: 'Apakah satu ciri saja (misalnya "awet" atau "kenyal") cukup untuk menyimpulkan makanan mengandung bahan berbahaya? Jelaskan dengan contoh.' },
        { t: 'isian', id: 'analisis3', milik: 'murid', panjang: true, label: 'Kasus B dan kasus C sama-sama menggunakan zat tambahan. Apa perbedaan mendasar keduanya?' }] },
      { judul: 'Checkpoint Fokus', sekarang: 'menjawab Checkpoint Fokus', blok: [{ t: 'checkpoint', soal: 'Kertas kunyit berubah menjadi merah bata. Artinya…', opsi: {
        a: 'Sampel pasti aman', b: 'Ada indikasi boraks dan perlu dikonfirmasi', c: 'Sampel mengandung pewarna alami', d: 'Uji gagal' }, kunci: 'b', petunjuk: 'Lihat Petunjuk membaca hasil di Bagian A.' }] }] },
    { nama: 'Menyajikan Hasil Karya', menit: 10, presentasi: 'gallery walk', tugas: [
      { judul: 'Laporan Uji Kelayakan', sekarang: 'menulis Laporan Uji Kelayakan', blok: [
        { t: 'laporan', id: 'laporan', milik: 'kelompok', label: 'Laporan Uji Kelayakan', isi: [
          { id: 'produk', label: 'Produk/kasus' },
          { id: 'bukti1', label: 'Bukti 1 (uji)', panjang: true },
          { id: 'bukti2', label: 'Bukti 2 (perhitungan/ciri/data)', panjang: true },
          { id: 'keputusan', label: 'Keputusan', opsi: ['Layak', 'Layak dengan batasan', 'Tidak layak'] },
          { id: 'alasan', label: 'Alasan berdasarkan bukti', panjang: true },
          { id: 'saran', label: 'Saran untuk konsumen', panjang: true }] }] },
      { judul: 'Gallery walk', sekarang: 'mengomentari laporan kelompok lain', blok: [
        { t: 'galeri', id: 'galeri', sumber: 'laporan', label: 'Laporan kelompok lain', bantuan: 'Berikan satu komentar pada laporan kelompok lain: "Bukti kalian sudah kuat karena ..." atau "Bukti kalian bisa diperkuat dengan ..."' }] }] },
    { nama: 'Menganalisis dan Mengevaluasi', menit: 5, tugas: [
      { judul: 'Bandingkan dugaanmu', sekarang: 'membandingkan hasil dengan dugaan awal', blok: [
        { t: 'isian', id: 'keterbatasan', milik: 'murid', panjang: true, label: 'Apa keterbatasan uji kertas kunyit? Bagaimana cara memperkuat bukti sebelum mengambil keputusan?' },
        { t: 'dugaan', dari: ['dugaan'] },
        { t: 'isian', id: 'banding', milik: 'murid', panjang: true, label: 'Bandingkan dugaan awalmu dengan hasil penyelidikan.' }] },
      { judul: 'Refleksi fokus', sekarang: 'mengisi refleksi fokus', blok: [{ t: 'refleksi' }] }] }
  ]
};
