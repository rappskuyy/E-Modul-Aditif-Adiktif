# E-Modul Zat Aditif dan Adiktif

Web e-modul PBL distraction-aware untuk kelas IX SMP Islam Binakheir School, dibuat dari dokumen *Spesifikasi Web E-Modul PBL Distraction-Aware*.

## Sumber naskah

Teks diambil dari tiga dokumen Winda Ismi, S.Pd.:

- **Rancangan LKPD E-Modul Distraction-Aware**: kasus, pertanyaan, checkpoint, alokasi waktu, dan Kartu Info LKPD 1–4
- **Modul Ajar Zat Aditif dan Adiktif**: rubrik penilaian (skor 1–3, maksimal 21) dan pertanyaan Dugaan Awalku LKPD 4
- **Instrumen Tes Critical Thinking Ennis**: 30 soal, kunci, dan pedoman skor

Penyesuaian dari dokumen: kalimat simpulan kelompok di Layar 4 LKPD 1 ditiadakan. Kriteria rubrik "Menyusun simpulan" tetap ada dan bisa dinilai dari presentasi. Teks bisa disunting di menu **Naskah** (akun peneliti).

Instrumen tes sendiri mensyaratkan validasi ahli, uji coba, dan uji kesetaraan Bentuk A dan B sebelum dipakai mengambil data.

## Menjalankan

Perlu Node.js 22.13 atau lebih baru. Tidak ada paket yang harus dipasang, dan web berjalan tanpa internet.

**Mode contoh** (kelas rekaan, hanya bisa dibuka di laptop ini, data dibuat ulang setiap dijalankan):

```
node server/demo.js
```

Buka http://localhost:3000. Di mode contoh, halaman Masuk punya tombol untuk masuk tanpa PIN. Akunnya:

| Peran | Nama pengguna | Sandi |
|---|---|---|
| Murid | `alya` (belum membaca halaman penjelasan), `bagas`, `citra`, dan lainnya | `123456` |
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
5. Di menu Sesi dan LKPD, tekan Mulai sesi.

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
- **Jeda saat presentasi, gallery walk, dan role play:** tersedia di Parameter fitur, bawaannya mati.

## Pengembang

`npm run uji` menjalankan uji server. Server ada di `server/`, tampilan di `public/`, naskah awal di `konten/`, dan kode bersama di `bersama/`.

Semua animasi ada di `public/css/gerak.css`. Murid bisa menghentikannya lewat tombol **Hentikan animasi**, dan web otomatis diam jika pengaturan "kurangi gerakan" di perangkat menyala.
