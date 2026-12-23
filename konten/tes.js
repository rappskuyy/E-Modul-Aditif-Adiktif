// Soal dan kunci dihasilkan dari dokumen "Instrumen Tes Critical Thinking Ennis – Pretest Posttest" (Winda Ismi, S.Pd.). Teks tidak diubah.
// Pedoman skor 0–4 memakai Tabel 3.15 proposal tesis. Butir yang dipakai diatur di Parameter fitur (bawaan 10 butir, Tabel 3.14).
// abjad: true = daftar bertanda a, b, c. Kunci, indikator, dan level tidak pernah dikirim ke murid.
export default {
  "petunjuk": [
    "Bacalah setiap soal dengan teliti.",
    "Jawablah dengan kalimatmu sendiri dan sertakan alasan.",
    "Tidak ada jawaban yang dinilai hanya dari benar-salahnya; alasanmu sangat menentukan skor.",
    "Kerjakan secara mandiri tanpa membuka sumber lain."
  ],
  "indikator": [
    "Memberikan penjelasan sederhana",
    "Membangun keterampilan dasar",
    "Menyimpulkan",
    "Memberikan penjelasan lebih lanjut",
    "Mengatur strategi dan taktik"
  ],
  "rubrik": [
    "Tidak menjawab",
    "Jawaban ada, tetapi tidak relevan atau tanpa alasan",
    "Jawaban benar sebagian dan alasan kurang tepat",
    "Jawaban benar dan alasan tepat, tetapi bukti atau hubungan sebab-akibat kurang lengkap",
    "Jawaban benar, alasan tepat, didukung bukti, dan hubungan sebab-akibat dijelaskan lengkap"
  ],
  "bentuk": {
    "A": [
      {
        "indikator": 1,
        "sub": "Memfokuskan pertanyaan",
        "level": "C4",
        "stimulus": "Bu Rina, pengelola kantin sekolah, menerima keluhan dari beberapa orang tua bahwa jajanan di kantin \"banyak pengawetnya\". Bu Rina ingin menyelidiki apakah keluhan itu benar. Ia menuliskan empat pertanyaan:",
        "soal": "Pertanyaan mana yang paling tepat untuk menyelidiki masalah Bu Rina? Jelaskan mengapa pertanyaan itu paling fokus dan mengapa pertanyaan lainnya kurang tepat.",
        "kunci": "Pertanyaan b. Pertanyaan ini langsung menyasar inti keluhan (jenis pengawet) dan dapat diselidiki dengan data (label, batas aman). Pertanyaan a dan c tidak berhubungan dengan keamanan pengawet; pertanyaan d bergeser ke perilaku orang tua, bukan ke jajanan.",
        "daftar": [
          "Apakah jajanan di kantin rasanya enak?",
          "Zat pengawet apa saja yang terkandung dalam jajanan kantin, dan apakah jumlahnya masih dalam batas aman?",
          "Berapa harga rata-rata jajanan di kantin?",
          "Mengapa orang tua suka mengeluh?"
        ],
        "abjad": true
      },
      {
        "indikator": 1,
        "sub": "Menganalisis argumen",
        "level": "C4",
        "stimulus": "Rafi berkata: \"Kakekku merokok sejak muda dan tetap sehat sampai umur 85 tahun. Jadi, rokok sebenarnya tidak berbahaya bagi kesehatan.\"",
        "soal": "Tentukan klaim dan alasan dalam argumen Rafi. Apakah argumen tersebut kuat? Jelaskan kelemahannya.",
        "kunci": "Klaim: rokok tidak berbahaya. Alasan: kakek perokok tetap sehat sampai 85 tahun. Argumen lemah karena menggeneralisasi dari satu kasus; mengabaikan data banyak orang yang terkena penyakit akibat rokok; tidak ada informasi apakah kakek benar-benar bebas penyakit; adanya pengecualian tidak membatalkan kecenderungan umum."
      },
      {
        "indikator": 1,
        "sub": "Bertanya dan menjawab pertanyaan klarifikasi",
        "level": "C4",
        "stimulus": "Sebuah iklan menyatakan: \"Minuman X: Bebas Pengawet dan Tanpa Gula Tambahan. Pasti sehat untuk anak!\"",
        "soal": "Tuliskan dua pertanyaan klarifikasi yang perlu kamu ajukan sebelum memercayai iklan tersebut. Jelaskan mengapa setiap pertanyaan itu penting.",
        "kunci": "Contoh: (1) \"Apakah minuman ini mengandung pemanis buatan atau gula alami dalam jumlah tinggi?\" — \"tanpa gula tambahan\" tidak berarti tidak manis atau rendah gula. (2) \"Zat aditif lain apa yang ada, misalnya pewarna atau kafein?\" — bebas pengawet tidak berarti bebas zat aditif lain. (3) \"Sehat menurut kriteria apa dan apakah ada izin edar BPOM?\" Skor penuh bila dua pertanyaan relevan dan alasannya tepat."
      },
      {
        "indikator": 2,
        "sub": "Mempertimbangkan kredibilitas sumber",
        "level": "C5",
        "stimulus": "Kamu ingin mencari informasi tentang bahaya rokok elektrik (vape). Kamu menemukan tiga sumber:",
        "soal": "Urutkan ketiga sumber dari yang paling dapat dipercaya. Jelaskan kriteria yang kamu gunakan.",
        "kunci": "Urutan: b, lalu a dan c (a dan c sama-sama lemah; a memiliki kepentingan dagang, c tidak jelas asal-usulnya). Kriteria: keahlian/otoritas penulis, ada tidaknya rujukan, ada tidaknya konflik kepentingan, kejelasan identitas penulis.",
        "daftar": [
          "Video dari akun toko yang menjual cairan vape.",
          "Artikel di situs resmi Kementerian Kesehatan yang mencantumkan daftar rujukan penelitian.",
          "Pesan berantai WhatsApp tanpa nama penulis dan tanpa sumber."
        ],
        "abjad": true
      },
      {
        "indikator": 2,
        "sub": "Mengobservasi dan mempertimbangkan hasil observasi",
        "level": "C4",
        "stimulus": "Sekelompok murid menguji beberapa sampel dengan kertas kunyit. Hasilnya:",
        "soal": "Sampel mana yang terindikasi mengandung boraks? Bagaimana seharusnya kelompok itu menyikapi hasil sampel R?",
        "kunci": "Kerupuk P terindikasi boraks (warnanya sama dengan kontrol positif); bakso Q tidak terindikasi (sama dengan kontrol negatif). Sampel R meragukan: jangan langsung disimpulkan; ulangi uji dengan sampel baru, bandingkan dengan kontrol, dan konfirmasi dengan uji laboratorium. Perlu disadari warna mi sendiri dapat memengaruhi hasil.",
        "tabel": {
          "kolom": [
            "Sampel",
            "Warna kertas setelah uji"
          ],
          "baris": [
            [
              "Kontrol negatif (air)",
              "Kuning"
            ],
            [
              "Kontrol positif",
              "Merah bata"
            ],
            [
              "Kerupuk P",
              "Merah bata"
            ],
            [
              "Bakso Q",
              "Kuning"
            ],
            [
              "Mi basah R",
              "Kuning kecokelatan samar"
            ]
          ]
        }
      },
      {
        "indikator": 2,
        "sub": "Mempertimbangkan kredibilitas laporan observasi",
        "level": "C5",
        "stimulus": "Dua orang memberi informasi tentang tahu di sebuah pasar:",
        "soal": "Laporan siapa yang lebih dapat dipercaya? Jelaskan alasanmu. Apakah laporan yang lebih dapat dipercaya itu sudah cukup untuk menyimpulkan bahwa tahu tersebut berformalin?",
        "kunci": "Laporan Rani lebih dapat dipercaya: pengamatan langsung, waktu dan tempat jelas, tidak menggeneralisasi. Laporan Doni berasal dari pihak ketiga dan menggeneralisasi (\"semua tahu\"). Namun laporan Rani belum cukup: cairan berbau tajam belum pasti formalin, perlu uji (test kit/laboratorium).",
        "daftar": [
          "Rani: \"Tadi pagi aku melihat sendiri penjual di lapak ujung mencelupkan tahu ke cairan berbau tajam.\"",
          "Doni: \"Kata temanku, yang dengar dari tetangganya, semua tahu di pasar itu pakai formalin.\""
        ],
        "abjad": false
      },
      {
        "indikator": 3,
        "sub": "Membuat dan mempertimbangkan deduksi",
        "level": "C4",
        "stimulus": "Perhatikan dua pernyataan berikut.",
        "soal": "(a) Kesimpulan apa yang dapat ditarik dari kedua pernyataan itu? (b) Jika kerupuk merek N terbukti tidak mengandung boraks, apakah dapat disimpulkan bahwa kerupuk N pasti layak dikonsumsi? Jelaskan.",
        "kunci": "(a) Kerupuk merek M tidak layak dikonsumsi. (b) Tidak dapat. Premis hanya menyatakan pangan berboraks tidak layak, bukan bahwa pangan tanpa boraks pasti layak. Kerupuk N masih mungkin mengandung bahan berbahaya lain (misalnya rhodamin B) atau tidak memenuhi syarat lain.",
        "daftar": [
          "Semua pangan yang mengandung boraks tidak layak dikonsumsi.",
          "Hasil uji laboratorium menunjukkan kerupuk merek M mengandung boraks."
        ],
        "abjad": false
      },
      {
        "indikator": 3,
        "sub": "Membuat dan mempertimbangkan induksi",
        "level": "C4",
        "stimulus": "Data lima murid tentang konsumsi kafein dan tidur:",
        "soal": "Simpulan umum apa yang dapat kamu buat dari data tersebut? Sebutkan minimal dua keterbatasan data yang membuat simpulanmu harus hati-hati.",
        "kunci": "Simpulan: makin tinggi konsumsi kafein, cenderung makin singkat waktu tidur dan makin banyak keluhan. Keterbatasan: hanya 5 murid; ada faktor lain (penggunaan gawai, tugas, kebiasaan tidur); data hubungan belum membuktikan sebab-akibat; data berasal dari pengakuan.",
        "tabel": {
          "kolom": [
            "Murid",
            "Kafein per hari (mg)",
            "Lama tidur (jam)",
            "Keluhan"
          ],
          "baris": [
            [
              "A",
              "40",
              "8",
              "–"
            ],
            [
              "B",
              "80",
              "7,5",
              "–"
            ],
            [
              "C",
              "160",
              "6",
              "Sulit tidur"
            ],
            [
              "D",
              "220",
              "5",
              "Jantung berdebar, sulit tidur"
            ],
            [
              "E",
              "250",
              "5",
              "Pusing, sulit tidur"
            ]
          ]
        }
      },
      {
        "indikator": 3,
        "sub": "Membuat dan mempertimbangkan keputusan/nilai",
        "level": "C5",
        "stimulus": "Fikri (berat badan 50 kg) minum 4 kaleng minuman diet setiap hari. Setiap kaleng mengandung aspartam 180 mg. ADI aspartam adalah 40 mg/kg BB/hari. Fikri berkata, \"Masih aman, jadi aku lanjutkan saja kebiasaan ini.\"",
        "soal": "Hitunglah batas aman aspartam bagi Fikri dan jumlah yang ia konsumsi. Apakah keputusan Fikri untuk melanjutkan kebiasaannya sudah tepat? Pertimbangkan hal lain selain angka.",
        "kunci": "Batas aman = 40 × 50 = 2.000 mg; konsumsi = 4 × 180 = 720 mg (36% dari batas), jadi aspartamnya di bawah ADI. Namun keputusan \"lanjutkan\" perlu dipertimbangkan ulang: minuman diet dapat mengandung kafein, asam, pewarna, dan zat lain; tidak bernilai gizi; dapat menggantikan air putih; ADI adalah batas, bukan anjuran. Skor penuh bila hitungan benar dan ada pertimbangan di luar angka."
      },
      {
        "indikator": 4,
        "sub": "Mendefinisikan istilah dan mempertimbangkan definisi",
        "level": "C5",
        "stimulus": "Seorang murid menulis definisi: \"Zat aditif adalah zat berbahaya yang ditambahkan ke dalam makanan.\"",
        "soal": "Apakah definisi tersebut tepat? Jelaskan kelemahannya dengan contoh, lalu tuliskan definisi yang lebih tepat.",
        "kunci": "Kurang tepat, karena tidak semua zat aditif berbahaya; contoh kurkumin dari kunyit atau asam askorbat (vitamin C). Definisi lebih tepat: bahan yang sengaja ditambahkan ke pangan untuk memengaruhi sifat atau bentuknya (warna, rasa, tekstur, daya simpan), bukan sebagai bahan utama; aman bila jenis dan jumlahnya sesuai aturan."
      },
      {
        "indikator": 4,
        "sub": "Mengidentifikasi asumsi",
        "level": "C4",
        "stimulus": "Lina berkata: \"Jajanan ini pasti aman, soalnya dijual di depan sekolah dan banyak sekali murid yang membelinya.\"",
        "soal": "Asumsi apa yang tersembunyi di balik pernyataan Lina? Mengapa asumsi tersebut patut dipertanyakan?",
        "kunci": "Asumsi: (1) penjual di dekat sekolah pasti diawasi/diperiksa; (2) jika banyak yang membeli, berarti aman. Keduanya patut dipertanyakan: popularitas tidak membuktikan keamanan, efek bahan berbahaya sering baru terasa jangka panjang, dan tidak ada bukti pengawasan atau izin edar."
      },
      {
        "indikator": 4,
        "sub": "Mengidentifikasi asumsi",
        "level": "C4",
        "stimulus": "Gilang berkata: \"Aku cuma minum kopi, bukan pakai narkoba. Jadi aku tidak mungkin kecanduan.\"",
        "soal": "Asumsi apa yang digunakan Gilang tentang arti \"kecanduan\" atau \"zat adiktif\"? Apakah asumsi itu benar? Jelaskan.",
        "kunci": "Asumsi: hanya narkoba yang menyebabkan kecanduan/zat adiktif hanya narkoba. Keliru: kafein termasuk zat adiktif lain yang dapat menimbulkan toleransi dan gejala putus zat (sakit kepala, lemas), meskipun tingkatnya lebih ringan daripada narkotika."
      },
      {
        "indikator": 5,
        "sub": "Menentukan tindakan: merumuskan alternatif dan kriteria",
        "level": "C6",
        "stimulus": "OSIS ingin mengurangi jumlah murid yang membeli jajanan berwarna mencolok tanpa izin edar dari pedagang di depan sekolah.",
        "soal": "Usulkan dua alternatif tindakan yang dapat dilakukan OSIS. Tentukan minimal tiga kriteria untuk menilai alternatif mana yang lebih baik.",
        "kunci": "Contoh alternatif: kampanye membaca label dan cek izin edar; bekerja sama dengan kantin menyediakan jajanan sehat terjangkau; mengajak pedagang memakai produk berizin. Kriteria: efektivitas, kemudahan pelaksanaan, biaya, dampak bagi pedagang, keberlanjutan. Skor penuh bila alternatif realistis dan kriteria relevan."
      },
      {
        "indikator": 5,
        "sub": "Memutuskan tindakan",
        "level": "C5",
        "stimulus": "Kamu menemukan adikmu (kelas 5 SD) menyimpan vape milik temannya di dalam tas.",
        "soal": "Tentukan tindakan yang akan kamu ambil dan urutan langkahnya. Jelaskan mengapa tindakanmu lebih baik dibandingkan alternatif lain, misalnya memarahi adik, diam saja, atau langsung melaporkannya ke guru.",
        "kunci": "Contoh: bicara tenang dengan adik untuk mengetahui situasinya, menjelaskan bahaya nikotin bagi otak anak, lalu bersama adik memberi tahu orang tua agar ditindaklanjuti (mengembalikan barang dan berkomunikasi dengan sekolah/orang tua teman). Alasan: memarahi membuat adik menutup diri; diam membiarkan risiko; langsung melapor tanpa bicara dapat merusak kepercayaan adik. Skor penuh bila langkah runtut dan perbandingan alternatif masuk akal."
      },
      {
        "indikator": 5,
        "sub": "Berinteraksi dengan orang lain",
        "level": "C6",
        "stimulus": "Saat jam istirahat, temanmu menyodorkan rokok elektrik: \"Ayo coba sekali aja, cuma rasa buah, kok. Masa kamu cupu?\"",
        "soal": "Tuliskan respons penolakan yang tegas tetapi tetap sopan (asertif), terdiri atas minimal tiga bagian. Jelaskan mengapa kamu memilih kata-kata tersebut.",
        "kunci": "Memuat: penolakan jelas (\"Nggak, makasih\"), alasan singkat (\"aku nggak mau mulai sesuatu yang bikin ketagihan\"), alternatif atau pengalihan (\"mending kita ke kantin aja\"), dan bila perlu meninggalkan situasi. Penjelasan menunjukkan bahwa kata-kata dipilih agar tegas tanpa merendahkan teman."
      }
    ],
    "B": [
      {
        "indikator": 1,
        "sub": "Memfokuskan pertanyaan",
        "level": "C4",
        "stimulus": "Pak Hasan, wali kelas, mendapati banyak murid mengantuk pada jam pelajaran pertama. Beberapa murid mengaku minum minuman energi saat belajar hingga larut malam. Pak Hasan menuliskan empat pertanyaan:",
        "soal": "Pertanyaan mana yang paling tepat untuk menyelidiki masalah Pak Hasan? Jelaskan mengapa pertanyaan itu paling fokus dan mengapa pertanyaan lainnya kurang tepat.",
        "kunci": "Pertanyaan b. Pertanyaan ini menghubungkan dugaan penyebab (kafein malam hari) dengan masalah (mengantuk) dan dapat diselidiki dengan data. Pertanyaan a dan d tidak berkaitan dengan dampak; pertanyaan c bergeser ke jadwal sekolah.",
        "daftar": [
          "Apa merek minuman energi yang paling disukai murid?",
          "Apakah konsumsi minuman berkafein pada malam hari berhubungan dengan rasa kantuk murid pada jam pertama?",
          "Mengapa jam pelajaran pertama dimulai pagi hari?",
          "Berapa harga minuman energi di minimarket?"
        ],
        "abjad": true
      },
      {
        "indikator": 1,
        "sub": "Menganalisis argumen",
        "level": "C4",
        "stimulus": "Tia berkata: \"Kakak kelasku minum minuman energi setiap hari dan nilainya selalu bagus. Jadi, minuman energi bisa membuat orang jadi pintar.\"",
        "soal": "Tentukan klaim dan alasan dalam argumen Tia. Apakah argumen tersebut kuat? Jelaskan kelemahannya.",
        "kunci": "Klaim: minuman energi membuat pintar. Alasan: kakak kelas yang meminumnya bernilai bagus. Lemah: generalisasi dari satu orang; mengabaikan faktor lain (cara belajar, kemampuan awal); kebersamaan dua hal tidak membuktikan sebab-akibat; kafein hanya mengurangi kantuk, tidak meningkatkan kepintaran."
      },
      {
        "indikator": 1,
        "sub": "Bertanya dan menjawab pertanyaan klarifikasi",
        "level": "C4",
        "stimulus": "Label sebuah saus menyatakan: \"Saus Tomat Y: Warna Merah Alami, 100% Tanpa Bahan Kimia!\"",
        "soal": "Tuliskan dua pertanyaan klarifikasi yang perlu kamu ajukan sebelum memercayai label tersebut. Jelaskan mengapa setiap pertanyaan itu penting.",
        "kunci": "Contoh: (1) \"Apa yang dimaksud tanpa bahan kimia?\" — semua bahan, termasuk tomat dan air, adalah zat kimia, sehingga klaim ini tidak jelas maknanya. (2) \"Pewarna alami apa yang dipakai dan apakah tercantum kodenya di komposisi?\" (3) \"Apakah ada pengawet dan izin edar BPOM?\" Skor penuh bila dua pertanyaan relevan dan alasannya tepat."
      },
      {
        "indikator": 2,
        "sub": "Mempertimbangkan kredibilitas sumber",
        "level": "C5",
        "stimulus": "Kamu ingin mengetahui apakah pemanis aspartam aman. Kamu menemukan tiga sumber:",
        "soal": "Urutkan ketiga sumber dari yang paling dapat dipercaya. Jelaskan kriteria yang kamu gunakan.",
        "kunci": "Urutan: b, lalu a dan c (keduanya lemah). b disusun oleh komite ahli berdasarkan kajian penelitian; a anonim dan judulnya sensasional; c memiliki kepentingan dagang. Kriteria: keahlian, rujukan, konflik kepentingan, identitas penulis, bahasa yang wajar.",
        "daftar": [
          "Artikel blog tanpa nama penulis berjudul \"Aspartam Racun Mematikan yang Disembunyikan\".",
          "Pernyataan resmi komite ahli pangan FAO/WHO (JECFA) yang menetapkan batas asupan harian aspartam berdasarkan kajian penelitian.",
          "Video testimoni penjual minuman \"zero sugar\" yang menyatakan aspartam sangat menyehatkan."
        ],
        "abjad": true
      },
      {
        "indikator": 2,
        "sub": "Mengobservasi dan mempertimbangkan hasil observasi",
        "level": "C4",
        "stimulus": "Empat tahu disimpan selama tiga hari. Hasil pengamatannya:",
        "soal": "Tahu mana yang paling patut dicurigai mengandung formalin? Mengapa tahu N tidak dapat dijadikan bukti yang sama walaupun juga tidak busuk? Apa langkah selanjutnya?",
        "kunci": "Tahu L: awet di suhu ruang, tidak dihinggapi lalat, kaku, bau menyengat. Tahu N disimpan di lemari es, sehingga keawetannya dapat dijelaskan oleh suhu dingin; kondisi pengamatan tidak setara. Langkah selanjutnya: uji tahu L dengan test kit formalin atau laboratorium.",
        "tabel": {
          "kolom": [
            "Tahu",
            "Tempat penyimpanan",
            "Hasil pengamatan hari ke-3"
          ],
          "baris": [
            [
              "K",
              "Suhu ruang",
              "Bau asam, berlendir, dihinggapi lalat"
            ],
            [
              "L",
              "Suhu ruang",
              "Tidak busuk, tidak dihinggapi lalat, kaku, bau menyengat"
            ],
            [
              "M",
              "Suhu ruang",
              "Sedikit asam, sedikit berlendir"
            ],
            [
              "N",
              "Lemari es",
              "Tidak busuk, tidak berlendir"
            ]
          ]
        }
      },
      {
        "indikator": 2,
        "sub": "Mempertimbangkan kredibilitas laporan observasi",
        "level": "C5",
        "stimulus": "Dua orang memberi informasi tentang saus di kantin:",
        "soal": "Laporan siapa yang lebih dapat dipercaya? Jelaskan alasanmu. Apakah informasi pada laporan itu sudah cukup untuk menyimpulkan saus tersebut aman?",
        "kunci": "Laporan Sinta lebih dapat dipercaya: berdasarkan bukti tertulis yang dapat diperiksa ulang. Bima hanya menduga dari penampilan. Namun belum cukup: merah allura adalah pewarna yang diizinkan, tetapi keamanan juga bergantung pada jumlah, izin edar, dan keaslian label.",
        "daftar": [
          "Sinta: \"Aku membaca label komposisi saus itu. Tertulis pewarna merah allura (INS 129).\"",
          "Bima: \"Saus itu pasti pakai rhodamin B, soalnya warnanya merah banget.\""
        ],
        "abjad": false
      },
      {
        "indikator": 3,
        "sub": "Membuat dan mempertimbangkan deduksi",
        "level": "C4",
        "stimulus": "Perhatikan dua pernyataan berikut.",
        "soal": "(a) Kesimpulan apa yang dapat ditarik dari kedua pernyataan itu? (b) Jika sebuah minuman tidak mengandung kafein, apakah dapat disimpulkan minuman itu pasti bebas zat adiktif? Jelaskan.",
        "kunci": "(a) Kafein tergolong zat adiktif. (b) Tidak dapat. Premis hanya membahas kafein; minuman tanpa kafein masih mungkin mengandung zat adiktif lain seperti alkohol atau nikotin.",
        "daftar": [
          "Semua zat yang menyebabkan toleransi dan gejala putus zat tergolong zat adiktif.",
          "Kafein dapat menyebabkan toleransi dan gejala putus zat, seperti sakit kepala saat berhenti."
        ],
        "abjad": false
      },
      {
        "indikator": 3,
        "sub": "Membuat dan mempertimbangkan induksi",
        "level": "C4",
        "stimulus": "Hasil survei di lima kelas:",
        "soal": "Simpulan umum apa yang dapat kamu buat dari data tersebut? Sebutkan minimal dua keterbatasan data yang membuat simpulanmu harus hati-hati.",
        "kunci": "Simpulan: makin besar persentase murid dengan keluarga perokok, cenderung makin besar persentase murid yang pernah mencoba rokok/vape. Keterbatasan: hanya lima kelas; data per kelas, bukan per individu; ada faktor lain (teman, iklan); hubungan belum tentu sebab-akibat; survei bergantung pada kejujuran responden.",
        "tabel": {
          "kolom": [
            "Kelas",
            "Murid yang memiliki anggota keluarga perokok (%)",
            "Murid yang pernah mencoba rokok/vape (%)"
          ],
          "baris": [
            [
              "IX A",
              "20",
              "5"
            ],
            [
              "IX B",
              "35",
              "10"
            ],
            [
              "IX C",
              "50",
              "15"
            ],
            [
              "IX D",
              "60",
              "22"
            ],
            [
              "IX E",
              "75",
              "30"
            ]
          ]
        }
      },
      {
        "indikator": 3,
        "sub": "Membuat dan mempertimbangkan keputusan/nilai",
        "level": "C5",
        "stimulus": "Laras (berat badan 40 kg) setiap hari minum 2 botol teh kemasan yang masing-masing mengandung natrium benzoat 120 mg, dan makan satu porsi mi dengan saus sambal yang mengandung natrium benzoat 50 mg. ADI natrium benzoat adalah 5 mg/kg BB/hari. Laras berkata, \"Cuma sedikit-sedikit, pasti aman.\"",
        "soal": "Hitunglah batas aman natrium benzoat bagi Laras dan jumlah yang ia konsumsi. Apakah pernyataan Laras tepat? Keputusan apa yang sebaiknya ia ambil?",
        "kunci": "Batas aman = 5 × 40 = 200 mg; konsumsi = (2 × 120) + 50 = 290 mg (145% dari batas), melebihi ADI. Pernyataan Laras keliru karena jumlah dari beberapa sumber terakumulasi. Keputusan: mengurangi teh kemasan (misal maksimal satu botol atau menggantinya dengan air putih) dan membaca label. Skor penuh bila hitungan benar dan keputusan realistis."
      },
      {
        "indikator": 4,
        "sub": "Mendefinisikan istilah dan mempertimbangkan definisi",
        "level": "C5",
        "stimulus": "Seorang murid menulis definisi: \"Zat adiktif adalah narkoba.\"",
        "soal": "Apakah definisi tersebut tepat? Jelaskan kelemahannya dengan contoh, lalu tuliskan definisi yang lebih tepat.",
        "kunci": "Kurang tepat, karena terlalu sempit: zat adiktif mencakup narkotika, psikotropika, dan zat adiktif lain seperti nikotin, kafein, dan alkohol. Definisi lebih tepat: zat yang jika dikonsumsi dapat menimbulkan ketergantungan (adiksi) bagi pemakainya."
      },
      {
        "indikator": 4,
        "sub": "Mengidentifikasi asumsi",
        "level": "C4",
        "stimulus": "Bayu berkata: \"Minuman ini pasti sehat, soalnya dijual di minimarket besar dan kemasannya bergambar buah-buahan segar.\"",
        "soal": "Asumsi apa yang tersembunyi di balik pernyataan Bayu? Mengapa asumsi tersebut patut dipertanyakan?",
        "kunci": "Asumsi: (1) produk di minimarket besar pasti sehat; (2) gambar buah menunjukkan isi produk. Patut dipertanyakan: izin edar menunjukkan aman dikonsumsi sesuai aturan, bukan berarti sehat bila dikonsumsi berlebihan; gambar kemasan adalah alat pemasaran, isi sebenarnya harus dicek di komposisi (bisa berupa perisa dan pewarna, bukan buah)."
      },
      {
        "indikator": 4,
        "sub": "Mengidentifikasi asumsi",
        "level": "C4",
        "stimulus": "Nadia berkata: \"Vape itu aman karena tidak ada asapnya, cuma uap.\"",
        "soal": "Asumsi apa yang digunakan Nadia tentang arti \"uap\" dan \"asap\"? Apakah asumsi itu benar? Jelaskan.",
        "kunci": "Asumsi: yang berbahaya hanya asap pembakaran, sedangkan \"uap\" dianggap seperti uap air yang tidak berbahaya. Keliru: vape menghasilkan aerosol yang berisi nikotin, propilen glikol, gliserin, perisa, dan partikel logam halus, sehingga tetap dapat menimbulkan ketergantungan dan mengiritasi saluran pernapasan."
      },
      {
        "indikator": 5,
        "sub": "Menentukan tindakan: merumuskan alternatif dan kriteria",
        "level": "C6",
        "stimulus": "Kelasmu ingin mengadakan \"Pekan Jajanan Sehat\" untuk mengganti kebiasaan membeli jajanan yang diduga mengandung pewarna berbahaya.",
        "soal": "Usulkan dua alternatif program yang dapat dilakukan kelasmu. Tentukan minimal tiga kriteria untuk menilai alternatif mana yang lebih baik.",
        "kunci": "Contoh alternatif: bazar jajanan buatan rumah dengan bahan jelas; lomba poster membaca label; kerja sama dengan kantin untuk menu sehat terjangkau. Kriteria: efektivitas, biaya, kemudahan pelaksanaan, partisipasi murid, keberlanjutan. Skor penuh bila alternatif realistis dan kriteria relevan."
      },
      {
        "indikator": 5,
        "sub": "Memutuskan tindakan",
        "level": "C5",
        "stimulus": "Ayahmu perokok dan sering merokok di dalam rumah, dekat adikmu yang masih bayi.",
        "soal": "Tentukan tindakan yang akan kamu ambil dan urutan langkahnya. Jelaskan mengapa tindakanmu lebih baik dibandingkan alternatif lain, misalnya diam saja, menegur ayah dengan keras di depan orang lain, atau menyembunyikan rokok ayah.",
        "kunci": "Contoh: memilih waktu yang tenang, berbicara dengan santun (adab kepada orang tua), menyampaikan data tentang bahaya asap bagi bayi, meminta ayah merokok di luar rumah, dan melibatkan ibu atau anggota keluarga lain. Alasan: diam membiarkan risiko bagi bayi; menegur keras tidak sesuai adab dan memicu penolakan; menyembunyikan rokok tidak menyelesaikan masalah. Skor penuh bila langkah runtut dan perbandingan alternatif masuk akal."
      },
      {
        "indikator": 5,
        "sub": "Berinteraksi dengan orang lain",
        "level": "C6",
        "stimulus": "Temanmu mengajak: \"Nanti malam kita begadang main gim sampai subuh, ya. Minum kopi sama minuman energi biar kuat. Ayo ikut!\"",
        "soal": "Tuliskan respons penolakan yang tegas tetapi tetap sopan (asertif), terdiri atas minimal tiga bagian. Jelaskan mengapa kamu memilih kata-kata tersebut.",
        "kunci": "Memuat: penolakan jelas, alasan singkat (misalnya kafein berlebih membuat jantung berdebar dan sulit tidur, besok sekolah), alternatif (main bersama pada akhir pekan di siang hari), dan bila perlu mengakhiri percakapan dengan baik. Penjelasan menunjukkan pilihan kata yang tegas tanpa merendahkan teman."
      }
    ]
  }
};
