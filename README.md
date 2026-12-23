# E-Modul Zat Aditif dan Adiktif

Web e-modul PBL distraction-aware untuk kelas IX SMP Islam Binakheir School, dibuat dari dokumen *Spesifikasi Web E-Modul PBL Distraction-Aware* dan disesuaikan dengan *Proposal Tesis Winda Ismi*.

## Sumber naskah

Teks diambil dari tiga dokumen Winda Ismi, S.Pd.:

- **Rancangan LKPD E-Modul Distraction-Aware**: kasus, pertanyaan, checkpoint, alokasi waktu, dan Kartu Info LKPD 1–4
- **Modul Ajar Zat Aditif dan Adiktif**: rubrik penilaian (skor 1–3, maksimal 21) dan pertanyaan Dugaan Awalku LKPD 4
- **Instrumen Tes Critical Thinking Ennis**: 30 soal, kunci, dan pedoman skor
- **Proposal Tesis**: dua versi e-modul, angket digital distraction 16 butir, kisi-kisi tes 10 butir (Tabel 3.14), rubrik skor 0–4 (Tabel 3.15), komponen e-modul (identitas, petunjuk, tujuan, rangkuman, glosarium), serta fitur jeda terstruktur dan rencana perbaikan

Penyesuaian dari dokumen: kalimat simpulan kelompok di Layar 4 LKPD 1 ditiadakan. Kriteria rubrik "Menyusun simpulan" tetap ada dan bisa dinilai dari presentasi. Teks bisa disunting di menu **Naskah** (akun peneliti).

Instrumen tes sendiri mensyaratkan validasi ahli, uji coba, dan uji kesetaraan Bentuk A dan B sebelum dipakai mengambil data.

## Dua versi e-modul

Setiap kelas diberi peran di menu **Sesi dan LKPD** sebelum LKPD pertama dibuka:

| Peran | Kelas di proposal | Isi |
|---|---|---|
| Eksperimen | IX Fraxinetum | E-modul dengan lima fitur distraction-aware |
| Pembanding | IX Seljuk | Isi, sintaks PBL, dan LKPD sama, tanpa fitur |
| Uji coba | IX Ottoman | Sama dengan eksperimen, untuk uji keterbacaan |

Lima fitur: pencatat fokus (Page Visibility API), pengingat kembali ke tugas, jeda terstruktur (1 menit setelah Layar 3 dan 4, bisa diubah atau dimatikan), refleksi fokus dengan rencana perbaikan, dan ringkasan untuk guru. Log fokus direkam di kedua kelas, tetapi pengingat, jeda, refleksi, dan ringkasan hanya aktif di kelas eksperimen. Peran tidak bisa ditukar antara eksperimen dan pembanding setelah murid mulai mengerjakan.

Pencatat fokus hanya memakai Page Visibility API. Perpindahan jendela (blur) bisa ikut dicatat lewat Parameter fitur, bawaannya mati.

**Angket digital distraction:** 16 butir skala 1–4, diisi di awal dan akhir oleh kedua kelas (sesi Angket awal dan Angket akhir). Skor 16–64 dengan kategori sangat rendah, rendah, tinggi, dan sangat tinggi. Penurunan = skor awal − skor akhir. Murid tidak melihat skornya.

**Tes:** 10 butir aktif, dua per indikator: butir 1, 2, 4, 5, 7, 9, 10, 11, 14, 15. Peneliti bisa mengganti pilihan di Parameter fitur sebelum tes dimulai. Pretest memakai Bentuk A dan posttest Bentuk B.

**Perbandingan kelas** (akun peneliti) menampilkan rerata dan simpangan baku kedua kelas. Uji statistik dikerjakan di perangkat lunak statistik dari data ekspor.

Belum ada di web karena proposal tidak memuat butirnya: angket kepraktisan guru (18 butir) dan murid (20 butir), serta lembar observasi.

## Simulasi kasus

Setiap kasus bergambar diperagakan sebagai simulasi animasi beberapa babak: Raka dan minuman biru (LKPD 1), empat kasus bahan berbahaya (LKPD 2), Fajar minum kopi saat begadang lalu mengalami gejala putus kafein (LKPD 3), serta dilema Dimas dan Nisa (LKPD 4). Simulasi diputar sekali lalu berhenti di babak terakhir supaya tidak mengganggu saat murid membaca. Murid bisa memutar ulang atau memilih babak. Simulasi ini mengikuti tombol Hentikan animasi dan pengaturan "kurangi gerakan" di perangkat. Gambarnya ada di `public/js/adegan.js`.

## Pengamanan lembar kerja

Berlaku sama untuk kelas eksperimen dan pembanding, di LKPD maupun tes. Bisa diatur di Parameter fitur.

- F12, Ctrl+Shift+I/J/C/K, Ctrl+U, Ctrl+S, Ctrl+P, dan klik kanan diblok. Saat tes, salin dan tempel juga diblok.
- Bila alat pengembang (Inspect) terbuka, halaman berhenti dan lembar kerja ditutup sampai alat itu ditutup.
- Setelah Mode Fokus atau tes dimulai, keluar dari layar penuh (Esc, F11, pindah tab) langsung menutup lembar kerja sampai murid menekan **Lanjutkan di layar penuh**. Browser yang memang tidak mendukung layar penuh tidak dikunci.
- Semua kejadian dicatat ke log, muncul sebagai tanda merah di Pemantauan guru, dan masuk ke unduhan CSV rekap fokus.

Batasnya: halaman web tidak bisa mengunci browser sepenuhnya. Esc tetap keluar dari layar penuh, karena itu aturan keamanan browser. Yang bisa dilakukan web adalah langsung menutup lembar kerja dan mencatatnya. Alat pengembang juga masih bisa dibuka dari menu browser. Kunci jawaban checkpoint dan tes tidak pernah dikirim ke browser, jadi Inspect tidak bisa dipakai untuk melihat jawaban. Untuk penguncian penuh, atur laptop murid:

- **Matikan alat pengembang:** set kebijakan `DeveloperToolsAvailability` = `2` (DWORD) di `HKEY_LOCAL_MACHINE\SOFTWARE\Policies\Google\Chrome` untuk Chrome atau `...\Policies\Microsoft\Edge` untuk Edge, lalu buka ulang browser.
- **Mode kios:** jalankan `chrome.exe --kiosk http://ALAMAT-SERVER:3000` supaya murid tidak bisa keluar dari layar penuh atau membuka tab lain.

## Menjalankan

Perlu Node.js 22.13 atau lebih baru. Tidak ada paket yang harus dipasang, dan web berjalan tanpa internet.

**Mode contoh** (kelas rekaan, hanya bisa dibuka di laptop ini, data dibuat ulang setiap dijalankan):

```
node server/demo.js
```

Buka http://localhost:3000. Di mode contoh, halaman Masuk punya tombol untuk masuk tanpa PIN. Akunnya:

| Peran | Nama pengguna | Sandi |
|---|---|---|
| Murid kelas eksperimen IX Fraxinetum | `alya` (belum membaca halaman penjelasan), `bagas`, `citra`, dan lainnya | `123456` |
| Murid kelas pembanding IX Seljuk | `mira`, `nanda`, `oki`, dan lainnya | `123456` |
| Guru | `guru` | `contoh-guru` |
| Peneliti | `peneliti` | `contoh-peneliti` |

**Mode sungguhan:**

```
node server/index.js
```

1. Buka http://localhost:3000 di laptop server, lalu buat akun peneliti pertama. Langkah ini hanya bisa dari laptop server.
2. Buat akun guru di menu Parameter fitur.
3. Guru mengimpor murid di menu Murid (nama, kelas, kelompok), lalu mencetak kartu login.
4. Isi status persetujuan orang tua. Murid tanpa persetujuan tidak ikut diekspor.
5. Di menu Sesi dan LKPD, tentukan peran kelas, lalu buka Angket awal dan Pretest.
6. Tekan Mulai sesi untuk setiap LKPD. Di akhir, buka Posttest dan Angket akhir.

LKPD terbuka berurutan: LKPD 2 baru bisa dibuka setelah murid menyelesaikan LKPD 1, dan seterusnya. Untuk murid yang tertinggal, buka lagi LKPD sebelumnya. LKPD yang sudah selesai tetap bisa dibaca, tetapi tidak bisa diubah.

Laptop murid membuka alamat yang tertulis di jendela server, misalnya `http://192.168.1.10:3000`, dari jaringan yang sama. Izinkan Node.js jika Windows Firewall bertanya.

## Google Sheets

Masuk sebagai peneliti, buka menu **Google Sheets**, lalu ikuti lima langkah di sana (sekali saja). Lakukan di mode sungguhan, karena mode contoh dibuat ulang setiap dijalankan.

- Data dikirim tiap 20 detik bila ada perubahan: Murid, Rekap nilai, Jawaban LKPD, Nilai LKPD, Skor tes, Jawaban tes, Rekap fokus, dan Log.
- Laptop server tetap menyimpan salinan kerja, jadi kelas jalan terus saat internet putus. Data yang tertunda dikirim setelah tersambung.
- Arahnya satu: mengubah spreadsheet tidak mengubah data di e-modul.
- PIN, kata sandi, dan foto tidak dikirim. Skripnya memuat kunci rahasia, jadi jangan dibagikan.

## Data

Semua data ada di folder `data/`: basis data `emodul.db` dan foto di `unggahan/`. Cadangkan seluruh folder itu setelah setiap pertemuan, saat server dimatikan. Koneksi di jaringan sekolah memakai HTTP biasa. Jika web dipasang di internet, pakai HTTPS.

## Keputusan yang perlu dicek

- **Individu atau kelompok:** dugaan, analisis, dan refleksi diisi setiap murid. Tabel, laporan, dan matriks diisi bersama kelompok.
- **Checkpoint:** Lanjut terbuka setelah jawaban benar. Murid boleh mencoba berkali-kali, sedangkan jawaban pertama dan jumlah percobaan tetap dicatat.
- **Ruang lingkup:** Tabel 2.7 proposal berbeda dengan Rancangan LKPD. Web mengikuti Rancangan LKPD.
- **Unduhan CSV guru:** rekap fokus kelas pembanding tidak ikut di unduhan guru. Akun peneliti mengunduh semuanya.
- **Jeda saat presentasi, gallery walk, dan role play:** tersedia di Parameter fitur, bawaannya mati.

## Pengembang

`npm run uji` menjalankan uji server. Server ada di `server/`, tampilan di `public/`, naskah awal di `konten/`, dan kode bersama di `bersama/`.

Semua animasi ada di `public/css/gerak.css`. Murid bisa menghentikannya lewat tombol **Hentikan animasi**, dan web otomatis diam jika pengaturan "kurangi gerakan" di perangkat menyala.
