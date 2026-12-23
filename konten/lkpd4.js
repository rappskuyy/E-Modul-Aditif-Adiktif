// Teks dari dokumen "Rancangan LKPD E-Modul Distraction-Aware" (Winda Ismi, S.Pd.).
// Pertanyaan Dugaan Awalku diambil dari Fase 1 Pertemuan 4 di Modul Ajar, karena Rancangan LKPD 4 tidak mencantumkannya.
import { PETUNJUK } from './lkpd1.js';
export default {
  id: 4,
  judul: 'Kalau Aku yang Ditawari, Apa Keputusanku?',
  pertemuan: 'Pertemuan 4',
  ringkas: 'Timbang pilihan dengan matriks, lalu ambil keputusan yang kuat.',
  kartu: ['k4'],
  layar: [
    { nama: 'Persiapan', menit: 2, tugas: [{ judul: 'Persiapan', sekarang: 'menyetujui kesepakatan fokus', blok: [
      { t: 'identitas' },
      { t: 'daftar', judul: 'Tujuan pembelajaran', isi: ['Disajikan situasi dilema, peserta didik dapat mengevaluasi beberapa alternatif keputusan berdasarkan dampaknya bagi diri sendiri, orang lain, dan lingkungan menggunakan kriteria yang disepakati, lalu merumuskan rencana tindakan atau strategi penolakan yang dapat dipertanggungjawabkan.'] },
      { t: 'centang', id: 'sepakat', judul: 'Petunjuk dan kesepakatan fokus', isi: PETUNJUK }] }] },
    { nama: 'Orientasi pada Masalah', menit: 6, tugas: [
      { judul: 'Dua dilema', sekarang: 'membaca dua dilema dan data lingkungan', blok: [
        { t: 'kasus', gambar: 'simpang', judul: 'Dilema 1: Dimas', paragraf: ['Sabtu sore, Dimas nongkrong bersama teman-teman satu tim futsal. Salah satu temannya mengeluarkan vape rasa mangga dan menyodorkannya: "Cobain sekali doang, Dim. Nggak bakal kecanduan. Yang lain juga udah nyoba." Semua mata melihat ke arah Dimas. Ia tidak ingin dianggap cupu, tetapi ia juga ingat apa yang dipelajarinya tentang nikotin.'] },
        { t: 'kasus', gambar: 'belanja', judul: 'Dilema 2: Nisa', paragraf: ['Nisa, bendahara kelas, harus membeli konsumsi class meeting untuk 30 orang dengan uang kas terbatas. Pilihan termurah di pasar adalah jajanan berwarna merah dan kuning mencolok tanpa nomor izin edar. Beberapa teman mendesak, "Udah, beli yang murah aja, yang penting banyak."'] },
        { t: 'daftar', judul: 'Data Lingkungan', isi: [
          'Filter puntung rokok terbuat dari selulosa asetat, sejenis plastik yang sulit terurai. Puntung yang dibuang sembarangan dapat melepaskan nikotin dan zat beracun lain ke tanah dan air.',
          'Vape sekali pakai mengandung baterai litium, logam, dan plastik sehingga menjadi limbah elektronik yang tidak boleh dibuang ke tempat sampah biasa.',
          'Asap rokok dihirup juga oleh orang di sekitarnya (perokok pasif), termasuk anak-anak dan bayi.',
          'Jajanan murah biasanya dibungkus plastik kecil sekali pakai yang menambah sampah sekolah.'] },
        { t: 'isian', id: 'dugaan', milik: 'murid', panjang: true, label: 'Dugaan Awalku', bantuan: 'Keputusan apa yang paling tepat, dan bagaimana kita tahu keputusan itu tepat?' }] },
      { judul: 'Checkpoint Fokus', sekarang: 'menjawab Checkpoint Fokus', blok: [{ t: 'checkpoint', soal: 'Selain dirimu sendiri, siapa atau apa saja yang dapat terdampak oleh keputusan pada dilema ini?', opsi: {
        a: 'Tidak ada, hanya diri sendiri', b: 'Orang lain di sekitar dan lingkungan', c: 'Hanya penjual', d: 'Hanya guru' }, kunci: 'b', petunjuk: 'Baca lagi Data Lingkungan.' }] }] },
    { nama: 'Mengorganisasikan Murid', menit: 7, tugas: [
      { judul: 'Masalah dan alternatif', sekarang: 'merumuskan masalah dan alternatif keputusan', blok: [
        { t: 'pilih', id: 'dilema', milik: 'kelompok', label: 'Pilih dilema yang akan dikerjakan kelompokmu.', bantuan: '', opsi: [{ v: 'Dilema 1: Dimas', k: 'Skrip penolakan dan role play' }, { v: 'Dilema 2: Nisa', k: 'Poster di Canva' }] },
        { t: 'isian', id: 'masalah', milik: 'kelompok', panjang: true, label: 'Rumuskan masalah keputusan', bantuan: 'Apa yang harus diputuskan, oleh siapa, dan dalam situasi apa?' },
        { t: 'alternatif', id: 'alternatif', milik: 'kelompok', label: 'Alternatif keputusan', bantuan: 'Tuliskan minimal tiga alternatif keputusan yang mungkin diambil (termasuk alternatif yang menurutmu kurang tepat).', min: 3 }] }] },
    { nama: 'Membimbing Penyelidikan', menit: 20, bukti: true, tugas: [
      { judul: 'Matriks Keputusan', sekarang: 'mengisi Matriks Keputusan', blok: [
        { t: 'matriks', id: 'matriks', milik: 'kelompok', alternatif: 'alternatif', label: 'Matriks Keputusan', bantuan: 'Beri skor setiap alternatif untuk setiap kriteria: 3 = dampak baik, 2 = netral atau belum pasti, 1 = dampak buruk. Setiap skor wajib disertai alasan berdasarkan bukti dari LKPD 1–3.',
          kriteria: ['Kesehatan diri', 'Dampak bagi orang lain', 'Dampak bagi lingkungan', 'Nilai agama dan adab', 'Konsekuensi sosial/biaya'] }] },
      { judul: 'Pertanyaan analisis', sekarang: 'menjawab pertanyaan analisis', blok: [
        { t: 'isian', id: 'analisis1', milik: 'murid', panjang: true, label: 'Alternatif mana yang terbaik menurut matriks? Apakah kalian setuju dengan hasilnya? Mengapa?' },
        { t: 'isian', id: 'analisis2', milik: 'murid', panjang: true, label: 'Apa kelemahan atau risiko dari keputusan terbaik itu? Bagaimana cara mengatasinya?' },
        { t: 'isian', id: 'analisis3', milik: 'murid', panjang: true, label: 'Kriteria mana yang paling sulit dinilai? Apa yang membuatnya sulit?' }] },
      { judul: 'Checkpoint Fokus', sekarang: 'menjawab Checkpoint Fokus', blok: [{ t: 'checkpoint', soal: 'Keputusan yang dapat dipertanggungjawabkan adalah keputusan yang…', opsi: {
        a: 'Paling banyak dipilih teman', b: 'Didukung bukti dan mempertimbangkan dampaknya', c: 'Paling cepat diambil', d: 'Paling murah' }, kunci: 'b', petunjuk: 'Perhatikan petunjuk pengisian matriks.' }] }] },
    { nama: 'Menyajikan Hasil Karya', menit: 15, presentasi: 'role play', tugas: [
      { judul: 'Hasil karya', sekarang: 'membuat hasil karya kelompok', blok: [
        { t: 'karya', id: 'karya', milik: 'kelompok', dari: 'dilema', label: 'Hasil karya kelompok',
          perintahSkrip: 'Susun skrip penolakan asertif untuk Dimas, lalu peragakan dalam role play 1 menit. Tulis kalimat Dimas di setiap langkah.',
          skrip: [
            { id: 's1', label: '1. Katakan tidak dengan jelas', bantuan: 'Tegas, tidak bertele-tele, tatap lawan bicara' },
            { id: 's2', label: '2. Beri alasan singkat', bantuan: 'Satu alasan yang jujur, tidak perlu berdebat panjang' },
            { id: 's3', label: '3. Tawarkan alternatif', bantuan: 'Alihkan ke kegiatan lain' },
            { id: 's4', label: '4. Tinggalkan situasi', bantuan: 'Jika terus dipaksa, pergi dengan sopan' }],
          poster: 'Buat poster Panduan Memilih Jajanan Aman untuk Kelas di Canva (minimal memuat: cara membaca label, cek izin edar, ciri bahan berbahaya, dan pilihan jajanan pengganti yang terjangkau). Unggah hasilnya ke e-modul.' }] }] },
    { nama: 'Menganalisis dan Mengevaluasi', menit: 10, tugas: [
      { judul: 'Penilaian antarteman', sekarang: 'menilai satu kelompok lain', blok: [
        { t: 'antarteman', id: 'antarteman', sumber: 'karya', label: 'Penilaian antarteman untuk satu kelompok lain', bantuan: 'Skala 1–3 untuk setiap kriteria. Tambahkan satu saran.', kriteria: ['Kriteria lengkap', 'Alasan didukung bukti', 'Rencana tindakan realistis'] }] },
      { judul: 'Keputusanku', sekarang: 'menulis keputusan paling penting', blok: [
        { t: 'dugaan', dari: ['dugaan'] },
        { t: 'isian', id: 'refleksi1', milik: 'murid', panjang: true, label: 'Setelah empat pertemuan, apa keputusan paling penting yang akan kamu ambil terkait zat aditif dan adiktif?' }] },
      { judul: 'Refleksi fokus', sekarang: 'mengisi refleksi fokus', blok: [{ t: 'refleksi' }] },
      { judul: 'Fokus LKPD 1–4', sekarang: 'membandingkan catatan fokus LKPD 1–4', blok: [
        { t: 'lintas' },
        { t: 'isian', id: 'refleksilintas', milik: 'murid', panjang: true, label: 'Bandingkan catatan fokusmu dari LKPD 1 sampai LKPD 4. Apa yang berubah? Strategi apa yang membantumu lebih fokus?' }] },
      { judul: 'Kartu Komitmen', sekarang: 'mengisi Kartu Komitmen Pribadi', blok: [
        { t: 'komitmen', id: 'komitmen', milik: 'murid', label: 'Kartu Komitmen Pribadi', bantuan: 'Diunduh dan ditandatangani orang tua.',
          pembuka: 'Bismillāhirraḥmānirraḥīm.', penutup: 'Aku berusaha jujur (siddiq) pada diriku dan menjaga amanah tubuh yang Allah titipkan (amanah).',
          isi: [{ id: 'k1', label: 'Komitmen 1' }, { id: 'k2', label: 'Komitmen 2' }, { id: 'k3', label: 'Komitmen 3' }] }] }] }
  ]
};
