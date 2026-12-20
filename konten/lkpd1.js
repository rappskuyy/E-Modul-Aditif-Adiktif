// Teks dari dokumen "Rancangan LKPD E-Modul Distraction-Aware" (Winda Ismi, S.Pd.).
// Atas permintaan, kalimat rumpang simpulan kelompok di Layar 4 ditiadakan.
export const PETUNJUK = [
  'Baca setiap layar dengan teliti. Kamu hanya bisa lanjut setelah isian wajib terisi.',
  'Buka sumber belajar hanya melalui menu Sumber di e-modul. Membuka Kartu Info tidak dihitung sebagai keluar halaman.',
  'Jika kamu keluar dari halaman, e-modul akan mencatatnya. Ini bukan hukuman, melainkan cermin untuk membantumu fokus.',
  'Kerjakan bersama kelompok, tetapi tulis jawaban individu dengan kata-katamu sendiri.'];
export default {
  id: 1,
  judul: 'Apa Isi Jajananku?',
  pertemuan: 'Pertemuan 1',
  ringkas: 'Selidiki label jajanan: zat aditif apa saja yang ada dan apa fungsinya.',
  kartu: ['k1'],
  layar: [
    { nama: 'Persiapan', menit: 2, tugas: [{ judul: 'Persiapan', sekarang: 'menyetujui kesepakatan fokus', blok: [
      { t: 'identitas' },
      { t: 'daftar', judul: 'Tujuan pembelajaran', isi: ['Melalui penyelidikan label kemasan jajanan yang biasa dibeli di sekitar sekolah, peserta didik dapat menganalisis jenis dan fungsi zat aditif serta membedakan zat aditif alami dan sintetis berdasarkan komposisi dan kode INS dengan tepat.'] },
      { t: 'centang', id: 'sepakat', judul: 'Petunjuk dan kesepakatan fokus', isi: PETUNJUK }] }] },
    { nama: 'Orientasi pada Masalah', menit: 7, tugas: [
      { judul: 'Minuman Biru Raka', sekarang: 'membaca kasus dan menulis Dugaan Awalku', blok: [
        { t: 'kasus', gambar: 'botol', judul: 'Minuman Biru Raka', paragraf: [
          'Sepulang sekolah, Raka membeli minuman botol berwarna biru terang. Di botolnya tertulis besar-besar "0% Gula". Ternyata rasanya sangat manis. Raka bingung: kalau tidak ada gulanya, mengapa bisa semanis ini? Dari mana pula warna birunya, padahal tidak ada buah berwarna biru seterang itu?',
          'Di bagian belakang botol tertulis:'],
          label: { judul: 'Komposisi', teks: 'air, pengatur keasaman asam sitrat (INS 330), pemanis buatan sukralosa (INS 955) dan asesulfam-K (INS 950), perisa sintetis blueberry, pengawet natrium benzoat (INS 211), pewarna sintetis biru berlian FCF (INS 133).' } },
        { t: 'isian', id: 'dugaan', milik: 'murid', panjang: true, label: 'Menurutmu, apa yang membuat minuman Raka terasa manis?', bantuan: 'Dugaan Awalku. Jawab sendiri, tidak dinilai benar-salah.' },
        { t: 'isian', id: 'dugaan2', milik: 'murid', panjang: true, label: 'Dari mana warna birunya berasal?' },
        { t: 'isian', id: 'dugaan3', milik: 'murid', panjang: true, label: 'Apakah minuman ini berbahaya? Mengapa kamu berpendapat begitu?' }] },
      { judul: 'Checkpoint Fokus', sekarang: 'menjawab Checkpoint Fokus', blok: [{ t: 'checkpoint', soal: 'Apa masalah utama yang akan kita selidiki hari ini?', opsi: {
        a: 'Merek minuman yang paling enak', b: 'Zat apa saja yang ditambahkan pada jajanan dan apa fungsinya', c: 'Harga minuman di kantin', d: 'Cara membuat minuman sendiri' }, kunci: 'b', petunjuk: 'Baca lagi pertanyaan Raka di akhir kasus.' }] }] },
    { nama: 'Mengorganisasikan Murid', menit: 6, tugas: [
      { judul: 'Peran dan produk', sekarang: 'memilih peran dan mendaftar produk', blok: [
        { t: 'pilih', id: 'peran', milik: 'murid', label: 'Pilih peranmu', bantuan: '', opsi: [{ v: 'Pembaca label', k: '' }, { v: 'Pencari kode', k: '' }, { v: 'Pencatat', k: '' }, { v: 'Juru bicara', k: '' }] },
        { t: 'produk', id: 'produk', milik: 'kelompok', label: 'Produk kelompokmu', bantuan: 'Tuliskan nama produk yang dibawa kelompokmu (3–4 produk), lalu unggah foto bagian komposisinya.', min: 3, maks: 4 }] },
      { judul: 'Pertanyaan penyelidikan', sekarang: 'merumuskan pertanyaan penyelidikan', blok: [
        { t: 'isian', id: 'pertanyaan', milik: 'kelompok', panjang: true, label: 'Rumuskan satu pertanyaan penyelidikan kelompok.', bantuan: 'Contoh: "Zat aditif apa saja yang ada pada jajanan kami dan apa fungsinya?"' }] }] },
    { nama: 'Membimbing Penyelidikan', menit: 25, tugas: [
      { judul: 'Tabel 1', sekarang: 'mengisi Tabel 1', blok: [
        { t: 'tabel1', id: 'tabel1', milik: 'kelompok', produk: 'produk', label: 'Tabel 1. Klasifikasi Zat Aditif pada Jajanan Kami', bantuan: 'Buka Kartu Info 1 di menu Sumber. Catat semua bahan selain bahan utama pada setiap kemasan, lalu lengkapi tabel berikut.',
          golongan: ['Pewarna', 'Pemanis', 'Pengawet', 'Penguat rasa', 'Pengental/pengemulsi', 'Pengatur keasaman', 'Antioksidan', 'Lainnya'], min: 3 },
        { t: 'grafik', dari: 'tabel1', label: 'Jumlah zat aditif per golongan untuk setiap produk' }] },
      { judul: 'Pertanyaan analisis', sekarang: 'menjawab pertanyaan analisis', blok: [
        { t: 'isian', id: 'analisis1', milik: 'murid', panjang: true, label: 'Produk mana yang paling banyak mengandung zat aditif sintetis? Tunjukkan datanya dari Tabel 1.' },
        { t: 'isian', id: 'analisis2', milik: 'murid', panjang: true, label: 'Pilih satu zat aditif dari tabelmu. Mengapa produsen menambahkannya? Apa yang kira-kira terjadi pada produk jika zat itu tidak ditambahkan?' },
        { t: 'isian', id: 'analisis3', milik: 'murid', panjang: true, label: 'Kembali ke minuman Raka. Zat apa yang membuatnya manis dan berwarna biru? Gunakan data dari Kartu Info 1.' },
        { t: 'isian', id: 'analisis4', milik: 'murid', panjang: true, label: 'Salsa berkata, "Pokoknya semua yang sintetis itu racun, yang alami pasti aman." Setujukah kamu? Berikan alasan dan contoh dari Kartu Info 1.' }] },
      { judul: 'Checkpoint Fokus', sekarang: 'menjawab Checkpoint Fokus', blok: [
        { t: 'checkpoint', soal: 'Kode INS 102 pada label menunjukkan zat aditif golongan apa?', opsi: { a: 'Pengawet', b: 'Pemanis buatan', c: 'Pewarna sintetis (tartrazin)', d: 'Penguat rasa' }, kunci: 'c', petunjuk: 'Lihat bagian Pewarna di Kartu Info 1.' }] }] },
    { nama: 'Menyajikan Hasil Karya', menit: 10, presentasi: 'presentasi', tugas: [
      { judul: 'Presentasi', sekarang: 'menyiapkan juru bicara untuk presentasi', blok: [
        { t: 'grafik', dari: 'tabel1', label: 'Jumlah zat aditif per golongan untuk setiap produk' },
        { t: 'centang', id: 'siap', judul: 'Siapkan presentasi', isi: ['Juru bicara kelompok kami siap untuk presentasi.'] }] }] },
    { nama: 'Menganalisis dan Mengevaluasi', menit: 5, tugas: [
      { judul: 'Bandingkan dugaanmu', sekarang: 'membandingkan hasil dengan dugaan awal', blok: [
        { t: 'dugaan', dari: ['dugaan', 'dugaan2', 'dugaan3'] },
        { t: 'isian', id: 'banding', milik: 'murid', panjang: true, label: 'Bandingkan Dugaan Awalku dengan hasil penyelidikan. Apa yang ternyata benar dan apa yang berubah?' },
        { t: 'isian', id: 'refleksi1', milik: 'murid', panjang: true, label: 'Tuliskan satu hal baru yang akan kamu lakukan saat membeli jajanan.' }] },
      { judul: 'Refleksi fokus', sekarang: 'mengisi refleksi fokus', blok: [{ t: 'refleksi' }] }] }
  ]
};
