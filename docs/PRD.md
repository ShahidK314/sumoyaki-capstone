# PRD — Project Requirements Document

## 1. Overview

**Ringkasan Produk**
Sumoyaki adalah UMKM makanan yang menjual Takoyaki dan Okonomiyaki. Aplikasi ini adalah aplikasi web responsif untuk memusatkan pencatatan, pengelolaan, dan pelacakan pesanan pelanggan. Saat ini pesanan tersebar di percakapan WhatsApp, Microsoft Excel, dan buku manual sehingga detail pesanan seperti produk, jumlah box, pilihan topping (Octopus, Keju, atau Campur) serta jadwal pemenuhan sulit ditemukan kembali dan berisiko salah catat.

Aplikasi memiliki dua peran pengguna:
- **Admin/Pemilik Usaha**: satu-satunya pengguna yang memiliki akun, dapat login, mencatat pesanan, mengelola status, melihat rekapitulasi, dan melihat analisis.
- **Pelanggan/Viewer**: tidak memiliki akun dan tidak perlu registrasi; hanya dapat membuka detail pesanan melalui verifikasi kode pesanan dan nomor WhatsApp.

**Masalah yang Diselesaikan**
- Pesanan tersebar di banyak tempat sehingga riwayat pesanan sulit dicari.
- Pilihan topping tiap item (Octopus, Keju, Campur) rawan terlewat atau salah catat, dan tidak ada cara cepat merekapnya.
- Rekapitulasi pesanan dan permintaan produk/topping masih manual.
- Pelanggan harus bertanya lewat chat untuk mengetahui status pesanan.
- Pemilik membutuhkan cara cepat mengubah percakapan WhatsApp menjadi draft pesanan yang terstruktur tanpa mengorbankan ketelitian.

**Tujuan Utama**
- **G-01**: Memusatkan seluruh pesanan dalam satu sistem.
- **G-02**: Mempercepat pencatatan pesanan manual dengan formulir terstruktur.
- **G-03**: Memudahkan pencarian, filter, detail, edit, dan pembaruan status pesanan.
- **G-04**: Mencatat pilihan topping tiap item (Octopus, Keju, atau Campur) secara jelas, dengan Campur dicatat sebagai satu pilihan tanpa merinci komponennya.
- **G-05**: Memberi pelanggan akses baca-saja untuk melacak pesanan dengan kode pesanan dan nomor WhatsApp.
- **G-06**: Membantu Admin mengubah teks chat WhatsApp menjadi draft pesanan melalui bantuan Generative AI, dengan pemeriksaan dan konfirmasi Admin.
- **G-07**: Menyajikan ringkasan dan analisis data pesanan untuk membantu pemilik memahami pola permintaan.

**Ruang Lingkup MVP**
Termasuk (semua bersifat WAJIB MVP, prioritas implementasi hanya menentukan urutan pengerjaan):
- **Landing Page / Halaman Pengenalan** aplikasi.
- **Login Admin** dan logout, termasuk proteksi seluruh area Admin.
- **Customer Viewer**: pintu masuk pelanggan dan halaman pelacakan pesanan baca-saja.
- Fondasi aplikasi: struktur frontend React + Vite + Tailwind CSS, routing, navigasi dasar, klien HTTP Axios, penanganan error, backend Express, dan dokumentasi API.
- Pencatatan pesanan manual.
- Daftar, pencarian, filter, detail, dan edit pesanan.
- Pengelolaan status pesanan dan status pembayaran.
- Input cepat dari teks chat WhatsApp dengan bantuan Generative AI (draft + konfirmasi Admin).
- Dashboard ringkasan dan analisis Data Science.

**Di Luar Ruang Lingkup (Tidak Termasuk)**
- Registrasi atau akun pelanggan.
- Integrasi WhatsApp otomatis untuk menerima/mengirim pesanan.
- Chatbot pelanggan.
- Pengelolaan stok/inventaris bahan baku.
- Perhitungan otomatis kebutuhan bahan baku.
- Forecasting/prediksi penjualan maupun prediksi kebutuhan bahan baku dan produksi.
- Pembayaran online/payment gateway.
- Pengubahan pesanan mandiri oleh pelanggan.
- **Retrieval-Augmented Generation (RAG)** dalam bentuk apa pun (pencarian/penyisipan dokumen eksternal sebagai konteks jawaban AI).
- **Sistem klasifikasi intent** untuk mengidentifikasi maksud percakapan pelanggan.
- Integrasi otomatis dengan layanan pengantaran eksternal.
- Pengiriman otomatis pembaruan status pesanan melalui WhatsApp.
- Implementasi aplikasi sebagai sistem operasional produksi penuh di luar kebutuhan prototipe, demonstrasi, dan validasi Capstone.

**Catatan Prioritas**
Landing Page, Login Admin, dan Customer Viewer tetap merupakan fitur wajib MVP. Perbedaan prioritas (high/medium) hanya mencerminkan urutan implementasi dan tingkat ketergantungan teknis, bukan menjadikannya opsional. Autentikasi Admin, Landing Page, navigasi dasar, dan fondasi aplikasi disiapkan lebih dahulu karena menjadi dasar akses seluruh fitur lain.

**Metrik Keberhasilan Awal**
Target kuantitatif belum ditetapkan [TBD]. Keberhasilan MVP dinilai secara kualitatif: Admin dapat mencatat dan menemukan pesanan dengan cepat, pilihan topping tersimpan benar, pelanggan dapat memverifikasi pesanannya sendiri, dan pemilik dapat melihat ringkasan serta pola produk/topping.

---

## 2. Requirements

### 2.1 Functional Requirements

| ID | Requirement | Prioritas |
|---|---|---|
| FR-01 | Sistem menyediakan halaman pengenalan aplikasi (Landing Page) yang menjelaskan fungsi Sumoyaki dan pilihan Login Admin serta Masuk sebagai Pelanggan. **Wajib MVP.** | Medium |
| FR-02 | Admin dapat login menggunakan akun pemilik usaha dan logout untuk mengakhiri sesi. **Wajib MVP.** | Medium |
| FR-03 | Pelanggan dapat masuk ke halaman pelacakan pesanan tanpa registrasi atau akun (Customer Viewer). **Wajib MVP.** | Medium |
| FR-04 | Admin dapat mencatat pesanan manual berisi nama pelanggan, nomor WhatsApp, produk, ukuran box (isi per box), jumlah box, pilihan topping, dan jadwal pemenuhan. Satu transaksi dapat memuat beberapa baris item (beberapa produk, ukuran box, atau pilihan topping). | High |
| FR-05 | Admin dapat mencatat pilihan topping per baris item: **Octopus, Keju, atau Campur**. Campur adalah kombinasi beberapa topping (terutama Octopus dan Keju) dengan komposisi acak dan **dicatat sebagai satu pilihan**; jumlah tiap komponen tidak dicatat. Tidak ada pilihan Polos dan Sosis pada operasional MVP (Q-04, Q-35). | High |
| FR-06 | Sistem membuat kode pesanan unik otomatis berformat `SMY-YYYYMMDD-XXXXXX` (enam karakter unik) dan menjamin keunikannya lewat unique constraint database (Q-02, BR-03). | High |
| FR-07 | Admin dapat melihat daftar semua pesanan beserta ringkasannya. | High |
| FR-08 | Admin dapat mencari pesanan berdasarkan nama pelanggan atau kode pesanan. | High |
| FR-09 | Admin dapat memfilter pesanan berdasarkan status dan tanggal pengantaran. | High |
| FR-10 | Admin dapat membuka detail pesanan, termasuk produk, ukuran box (isi per box), jumlah box, total pcs, pilihan topping (Octopus/Keju/Campur), dan jadwal pemenuhan. Detail tidak menampilkan jumlah per komponen topping. | High |
| FR-11 | Admin dapat mengubah data pesanan yang salah tanpa membuat pesanan baru. | High |
| FR-12 | Admin dapat memperbarui status pesanan menjadi **DIPROSES**, **SELESAI**, atau **DIBATALKAN**. Status awal pesanan baru adalah DIPROSES. | High |
| FR-13 | Admin dapat memperbarui status pembayaran: Belum Dibayar atau Lunas. | High |
| FR-14 | Admin dapat mengubah status pesanan dari **DIPROSES** menjadi **SELESAI**, atau membatalkannya menjadi **DIBATALKAN** selama masih DIPROSES. SELESAI dan DIBATALKAN bersifat **terminal**: keduanya tidak dapat diubah lagi. | High |
| FR-15 | Admin dapat menempelkan teks percakapan pesanan dari WhatsApp ke aplikasi. | High |
| FR-16 | Sistem dapat mengurai teks percakapan menjadi draft pesanan terstruktur melalui layanan AI. | High |
| FR-17 | Admin dapat memeriksa dan mengoreksi hasil uraian AI sebelum pesanan disimpan. | High |
| FR-18 | Sistem menandai informasi yang kosong, tidak jelas, atau ambigu untuk diperiksa manual; sistem tidak boleh mengarang informasi. | High |
| FR-19 | Pesanan hasil AI hanya disimpan setelah Admin mengonfirmasi; formulir manual tetap tersedia jika AI tidak dapat digunakan. | High |
| FR-20 | Pelanggan dapat memverifikasi pesanan menggunakan kode pesanan dan nomor WhatsApp. | Medium |
| FR-21 | Jika verifikasi berhasil, pelanggan dapat melihat detail pesanan, jumlah box, pilihan topping, jadwal pemenuhan, status pesanan, dan status pembayaran secara baca-saja. | Medium |
| FR-22 | Dashboard Admin menampilkan ringkasan jumlah pesanan berdasarkan status (pesanan aktif `Diproses + Selesai` pada kartu `Rekap Permintaan` serta informasi operasional pesanan `Dibatalkan`). | Medium |
| FR-23 | Dashboard menampilkan rekapitulasi produk (`Takoyaki`, `Okonomiyaki`), tiga kartu ukuran porsi Takoyaki (`Kecil` `5 pcs / box`, `Sedang` `10 pcs / box`, `Besar` `15 pcs / box`), dan pilihan topping (`Octopus`, `Keju`, `Campur`) dengan token warna topping `Octopus` Biru Navy (`#1E3A8A`, latar badge `#E8EEF7`). | Medium |
| FR-24 | Dashboard menampilkan grafik tren permintaan **mingguan** (jumlah pesanan aktif per minggu) yang membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang`. | Medium |
| FR-25 | Dashboard menampilkan kartu khusus produk **Okonomiyaki** (`1 pcs / box`, menggantikan kombinasi topping) berisi total pesanan aktif, jumlah box, total pcs, porsi dari total produk, serta rincian bar topping (`Octopus`, `Keju`, `Campur`) yang sejajar dengan kartu ukuran porsi Takoyaki; pesanan Dibatalkan dikecualikan dari analisis permintaan. | Medium |
| FR-26 | Area Admin menyediakan navigasi dasar yang konsisten (Dashboard, Catat Pesanan, Daftar Pesanan, Input Cepat dari Chat, Analisis) dan seluruh halaman Admin hanya dapat diakses setelah login serta dilindungi pada level route frontend dan endpoint backend. | High |
| FR-27 | Sistem menampilkan pesan kesalahan yang jelas dan dapat ditindaklanjuti pada level field formulir, kegagalan permintaan API, dan kegagalan layanan AI. | High |
| FR-28 | Sistem mendeteksi kegagalan, timeout, atau kuota layanan AI yang tidak tersedia, menampilkan pesan yang sesuai, dan mengarahkan Admin kembali ke formulir manual tanpa kehilangan data yang sudah diisi. | High |
| FR-29 | Sistem menyediakan dokumentasi API (Swagger/OpenAPI) yang sesuai dengan kontrak API yang disepakati tim. | Medium |
| FR-30 | Dashboard Admin menampilkan ringkasan jumlah pesanan berdasarkan status pembayaran (Belum Dibayar/Lunas) sebagai indikator operasional pemilik. Ringkasan ini wajib; pesanan Dibatalkan tetap ditampilkan sebagai informasi operasional pada ringkasan status pesanan, tetapi tidak dihitung pada metrik permintaan. | Medium |

**Catatan**: FR-01, FR-02, FR-03 adalah fitur wajib MVP meskipun prioritas implementasinya Medium, karena menjadi pintu masuk autentikasi Admin, Landing Page, dan Customer Viewer.

### 2.2 Non-Functional Requirements

| ID | Requirement |
|---|---|
| NFR-01 | Antarmuka responsif dan nyaman digunakan pada desktop maupun perangkat mobile. |
| NFR-02 | Area Admin dilindungi autentikasi; endpoint yang mengubah data hanya dapat diakses Admin. |
| NFR-03 | Verifikasi pelanggan tidak boleh membocorkan detail pesanan jika kode pesanan dan nomor WhatsApp tidak cocok. |
| NFR-04 | Nomor WhatsApp pelanggan hanya digunakan untuk kebutuhan pesanan dan verifikasi pelacakan. |
| NFR-05 | Input divalidasi: field wajib, format tanggal, jumlah box, status, pilihan topping (OCTOPUS/KEJU/CAMPUR), dan ukuran box yang wajib sesuai produk: Takoyaki 5/10/15 pcs dan Okonomiyaki 1 pcs (BR-10). |
| NFR-06 | Daftar, pencarian, dan filter pesanan harus responsif; target waktu respons final [TBD]. |
| NFR-07 | Penyimpanan pesanan beserta item dan topping harus konsisten dalam satu proses transaksi. |
| NFR-08 | Backup, retensi, dan pemulihan data: paket Free Supabase tidak menyediakan backup otomatis sehingga backup **manual** wajib dilakukan dan disimpan aman; retensi teks WhatsApp mengikuti **usulan 30 hari** (Q-12, Q-22) yang belum final. | |
| NFR-09 | Perubahan status pesanan sebaiknya tercatat untuk kebutuhan audit internal. |
| NFR-10 | Layanan AI bersifat assistif: tidak boleh menyimpan pesanan langsung, tidak boleh mengarang data, dan wajib menandai informasi ragu. |
| NFR-11 | Frontend dideploy ke Netlify; backend dideploy ke Render sebagai dua layanan terpisah (backend Express.js dan Internal AI Service FastAPI), dengan database PostgreSQL terkelola di Supabase. Keterbatasan paket Free Render/Supabase dicatat pada 5 dan 7. |
| NFR-12 | Bahasa antarmuka menggunakan Bahasa Indonesia yang jelas. |
| NFR-13 | Error handling harus menampilkan pesan yang mudah dipahami dan tidak membocorkan detail teknis sensitif. |
| NFR-14 | Komunikasi frontend ke backend menggunakan REST API melalui HTTP client Axios dengan konfigurasi terpusat (base URL dari environment variable, timeout, header, dan penanganan respons/error). |
| NFR-15 | Seluruh input request ke backend divalidasi menggunakan Joi (body, params, dan query) sebelum menyentuh database; pelanggaran validasi mengembalikan kode error yang konsisten. |
| NFR-16 | Format respons error API konsisten dan terdokumentasi (kode error, pesan, detail field), tanpa membocorkan stack trace atau kredensial. |
| NFR-17 | Kontrak API (endpoint, HTTP method, request, response, dan kode error) disepakati antaranggota tim sebelum implementasi dan didokumentasikan dengan Swagger/OpenAPI. |
| NFR-18 | Kode pesanan unik dijamin pada level database (unique constraint) dan penanganan bentrok pengulangan pembuatan kode. |
| NFR-19 | Pengujian wajib mencakup autentikasi Admin, hak akses pelanggan (baca-saja), validasi input, dan konsistensi penyimpanan pesanan beserta pilihan topping. |
| NFR-20 | Komponen Data Science dan layanan AI tidak boleh menjadi jalur penulisan data pesanan; keduanya hanya membaca data dan/atau menghasilkan draft yang diproses backend. |
| NFR-21 | Seluruh keputusan teknologi yang belum disepakati tim ditandai [TBD] dan tidak boleh diperlakukan sebagai keputusan final dalam implementasi. |
| NFR-22 | Penggunaan data transaksi nyata hanya dilakukan setelah memperoleh izin UMKM, dan data pribadi pelanggan disamarkan sebelum dipakai untuk pengembangan/pengujian. |
| NFR-23 | Pembatasan percobaan verifikasi pelanggan (rate limiting) merupakan **kebutuhan keamanan MVP**, bukan opsional: percobaan gagal dibatasi berdasarkan alamat IP dan/atau kode pesanan, respons gagal tetap generik, dan pengujiannya wajib tercantum pada Test Requirements (AC-36, TS-27). Angka maksimum percobaan dan jendela waktu masih [TBD] sampai disepakati tim (Q-30). |

### 2.3 Business Rules

| ID | Aturan |
|---|---|
| BR-01 | Hanya ada satu akun Admin/pemilik usaha pada MVP awal. |
| BR-02 | Pelanggan tidak memiliki akun dan hanya memiliki akses baca-saja setelah verifikasi. |
| BR-03 | Setiap pesanan memiliki kode pesanan unik berformat `SMY-YYYYMMDD-XXXXXX` (enam karakter unik) yang dibuat sistem setelah penyimpanan berhasil; keunikan dijamin unique constraint database dan bentrok ditangani dengan percobaan ulang (Q-02, NFR-18). |
| BR-04 | Status pesanan terdiri dari tiga nilai: **DIPROSES**, **SELESAI**, dan **DIBATALKAN**. Tidak ada status SIAP_DIANTAR maupun DIANTAR. Status awal pesanan baru adalah DIPROSES, sedangkan `payment_status` awal tetap BELUM_DIBAYAR. |
| BR-05 | Status pembayaran terdiri dari: Belum Dibayar dan Lunas. Status awal adalah Belum Dibayar dan hanya Admin yang dapat memperbaruinya. |
| BR-06 | Hanya Admin yang dapat menambah, melihat seluruh data, mencari, mengedit, membatalkan, dan memperbarui pesanan. |
| BR-07 | Kuantitas pesanan dihitung berdasarkan jumlah box. Harga per box dan total harga **di luar ruang lingkup MVP**: aplikasi tidak menghitung maupun menyimpan nilai harga (Q-01). |
| BR-08 | Tidak ada perhitungan harga per topping maupun per ukuran box karena fitur harga berada di luar MVP (Q-01, C-07). |
| BR-09 | Sistem mencatat satu pilihan topping per baris item: OCTOPUS, KEJU, atau CAMPUR. Untuk CAMPUR, komposisi komponen tidak dicatat dan tidak boleh disimpulkan menjadi kebutuhan bahan baku (Q-35, DS-04). |
| BR-10 | Ukuran box mengikuti produk: **Takoyaki 5, 10, atau 15 pcs; Okonomiyaki 1 pcs**. Ukuran 5/10/15 pcs **hanya berlaku untuk Takoyaki**. Okonomiyaki memakai 1 pcs per box berdasarkan **209 baris data** pada `docs/DATA_FINAL.xlsx` (`SMY-001`..`SMY-948`), bukan hasil konfirmasi langsung pemilik UMKM. `box_quantity` jumlah box (input Admin), `pieces_per_box` isi per box (input Admin, divalidasi terhadap produk), dan `qty_pcs` nilai turunan `box_quantity` x `pieces_per_box` yang dihitung sistem (Q-03, Q-35). |
| BR-11 | AI tidak boleh mengarang nama, nomor WhatsApp, produk, jumlah box, topping, atau jadwal. Informasi yang tidak tersedia harus ditandai untuk pemeriksaan manual. |
| BR-12 | Pesanan hasil AI hanya disimpan setelah Admin mengonfirmasi hasil akhir. |
| BR-13 | Verifikasi pelanggan membutuhkan kecocokan kode pesanan dan nomor WhatsApp. Jika gagal, detail pesanan tidak boleh ditampilkan. |
| BR-14 | Pesanan berstatus Dibatalkan dikecualikan dari seluruh metrik permintaan (produk, ukuran porsi Takoyaki, kartu Okonomiyaki, topping, tren mingguan, total pesanan aktif), tetap ditampilkan sebagai informasi operasional pada ringkasan status/pembayaran, dan **tetap dihitung** pada ringkasan status pembayaran (Q-36, BR-05). |
| BR-15 | Transisi status yang sah hanya **DIPROSES ke SELESAI** atau **DIPROSES ke DIBATALKAN**; pembatalan hanya diizinkan selama pesanan masih DIPROSES. SELESAI dan DIBATALKAN bersifat terminal, dan setiap perubahan dicatat pada `order_status_logs` beserta alasannya. |
| BR-16 | Fitur di luar ruang lingkup MVP tidak boleh ditambahkan tanpa persetujuan baru. |
| BR-17 | Status pesanan dan status pembayaran adalah dua atribut terpisah; perubahan salah satunya tidak boleh mengubah yang lain secara otomatis. |
| BR-18 | Pencarian dan filter hanya menyaring data yang boleh dilihat peran pengguna; pelanggan tidak dapat melakukan pencarian bebas atas seluruh pesanan. |
| BR-19 | Data pesanan yang dipakai untuk pengembangan/pengujian harus disamarkan (nama dan nomor WhatsApp) dan hanya digunakan setelah ada izin UMKM; alternatifnya dataset sintetis/publik yang sumbernya didokumentasikan. |
| BR-20 | Teks WhatsApp mentah yang disimpan untuk draft AI mengikuti kebijakan retensi **usulan 30 hari** (Q-12, Q-22, DP-05); akses dibatasi dan penyimpanan mentah bukan prasyarat fungsi utama. |
| BR-21 | Hasil analisis Data Science hanya bersifat deskriptif dari data yang ada; tidak ada forecasting/prediksi kebutuhan bahan baku atau produksi dalam MVP. |

### 2.4 Acceptance Criteria

| ID | Terkait | Kriteria Penerimaan |
|---|---|---|
| AC-01 | FR-04, FR-06 | Saat Admin menyimpan pesanan manual yang valid, sistem menyimpan pesanan beserta item dan menerbitkan kode `SMY-YYYYMMDD-XXXXXX` yang unik; pesanan langsung tampil di daftar. |
| AC-02 | FR-05, FR-10, BR-10 | Detail pesanan menampilkan produk, ukuran box (isi per box), jumlah box, total pcs, dan pilihan topping (Octopus/Keju/Campur) sesuai input; tidak ada tampilan jumlah per komponen topping. |
| AC-03 | FR-08 | Pencarian berdasarkan nama pelanggan atau kode pesanan mengembalikan pesanan yang sesuai. |
| AC-04 | FR-09 | Filter status dan tanggal pengantaran hanya menampilkan pesanan yang memenuhi kriteria filter. |
| AC-05 | FR-11 | Saat Admin mengedit pesanan, data pesanan yang sama diperbarui dan tidak membuat kode/pesanan baru. |
| AC-06 | FR-12, FR-13 | Perubahan status pesanan dan status pembayaran tersimpan serta tampil pada detail pesanan. |
| AC-07 | FR-14, FR-25 | Pesanan Dibatalkan tidak dihitung dalam analisis permintaan, tren, dan rekap produk/topping. |
| AC-08 | FR-15 s.d. FR-18 | Saat Admin menempelkan teks chat, sistem menampilkan draft terstruktur; field yang tidak jelas ditandai; draft belum tersimpan sebagai pesanan. |
| AC-09 | FR-19, FR-28 | Pesanan hasil AI hanya tersimpan setelah Admin menekan konfirmasi; jika layanan AI gagal/timeout/kuota habis, formulir manual tetap dapat digunakan. |
| AC-10 | FR-20, FR-21 | Verifikasi dengan kode pesanan dan nomor WhatsApp yang benar menampilkan detail pesanan secara baca-saja. |
| AC-11 | FR-20 | Verifikasi dengan kode atau nomor WhatsApp yang salah tidak menampilkan detail pesanan. |
| AC-12 | FR-22, FR-23, FR-30 | Dashboard menampilkan jumlah pesanan per status, ringkasan jumlah pesanan berdasarkan status pembayaran, serta rekap produk, ukuran porsi Takoyaki (`Kecil`, `Sedang`, `Besar`), dan topping (`Octopus` `#1E3A8A` berlatar badge `#E8EEF7`, `Keju`, `Campur`). |
| AC-13 | FR-24, FR-25 | Dashboard menampilkan grafik tren permintaan **mingguan** (2 kolom sejajar di bawah kartu `Kecil` dan `Sedang`) serta kartu khusus produk **Okonomiyaki** (`1 pcs / box` berisi pesanan aktif, jumlah box, total pcs, porsi dari total produk, dan bar topping `Octopus`, `Keju`, `Campur`) berdasarkan data yang valid. |
| AC-14 | FR-01 | Halaman pengenalan menampilkan penjelasan aplikasi serta pilihan Login Admin dan Masuk sebagai Pelanggan. |
| AC-15 | FR-02 | Logout mengakhiri sesi Admin dan area dashboard tidak dapat diakses kembali tanpa login. |
| AC-16 | NFR-02, FR-26 | Permintaan ke endpoint Admin tanpa sesi yang valid ditolak; membuka route Admin secara langsung tanpa login dialihkan ke halaman login. |
| AC-17 | FR-27, NFR-13, NFR-16 | Kesalahan validasi menampilkan pesan per field dan kegagalan permintaan API menampilkan pesan yang dapat dipahami tanpa detail teknis sensitif. |
| AC-18 | NFR-14, NFR-15, NFR-17 | Seluruh permintaan frontend memakai Axios dan setiap endpoint backend memvalidasi request dengan Joi; kontrak dan dokumentasi Swagger/OpenAPI tersedia serta sesuai implementasi. |
| AC-19 | BR-17, FR-12, FR-13 | Mengubah status pesanan tidak mengubah status pembayaran, dan sebaliknya. |
| AC-20 | BR-14, AC-07 | Perhitungan agregat dashboard diuji dengan data yang memuat pesanan Dibatalkan dan tidak memasukkannya pada analisis permintaan. |
| AC-21 | FR-29, NFR-17 | Dokumentasi Swagger/OpenAPI dapat diakses dan mencantumkan endpoint, method, request, response, serta kode error yang dipakai sistem, selaras dengan kontrak pada Bagian 8. |
| AC-22 | BR-19, NFR-22 | Data yang dipakai untuk pengembangan/pengujian tidak memuat nama dan nomor WhatsApp nyata tanpa izin dan penyamaran; sumber dataset alternatif terdokumentasi. |
| AC-23 | AI-13 | Terdapat catatan/dokumen preprocessing dataset Generative AI yang menunjukkan langkah pembersihan data, penyeragaman format, pemeriksaan duplikasi, dan penyamaran informasi pribadi pelanggan; laporan dibuat berdasarkan dataset yang benar-benar diproses, bukan sebagai klaim sebelum dikerjakan. |
| AC-24 | AI-14 | Terdapat catatan hasil pemeriksaan distribusi data dan keseimbangan kelas/label apabila dataset memiliki kelas/label; apabila tidak berlaku, dokumen menyatakan secara eksplisit bahwa pemeriksaan kelas/label tidak berlaku beserta alasan dan jenis pemeriksaan kualitas data yang dipakai. |
| AC-25 | AI-15, AI-02, AI-03, AI-16 | Terdapat dokumentasi eksperimen peningkatan performa (teknik yang dicoba, metode evaluasi, dan hasil) yang dijalankan pada dataset development/validation — bukan dataset pengujian final — lalu konfigurasi terbaik dibandingkan dengan model/konfigurasi lain pada dataset pengujian final dengan metrik yang sama; teknik hanya dipakai bila relevan dan didukung provider. |
| AC-26 | DS-14, INT-07 | Dashboard menampilkan hasil analisis berdasarkan filter **Bulan** (`month`) dan **Tahun** (`year`) beserta tombol **Reset** (tanpa filter dropdown `Produk` dan `Topping`); perubahan filter atau Reset memengaruhi seluruh angka kartu, rincian bar, dan grafik secara bersamaan. |
| AC-27 | DS-15 | Kombinasi filter `Bulan` dan `Tahun` serta tombol `Reset` menghasilkan tampilan yang konsisten; bila tidak ada data yang cocok, dashboard menampilkan informasi kosong yang jelas, bukan data lama atau angka yang menyesatkan. |
| AC-28 | DS-09, BR-14 | Pada setiap pilihan filter `Bulan` dan `Tahun`, hasil analisis permintaan tetap tidak menghitung pesanan berstatus Dibatalkan. |
| AC-29 | C-13, BR-16 | Tidak terdapat implementasi Retrieval-Augmented Generation (RAG) maupun sistem klasifikasi intent di dalam MVP, dan tidak ada fitur di luar ruang lingkup yang ditambahkan tanpa persetujuan baru. |
| AC-30 | FS-15, AI-09 | Konfirmasi draft AI yang dikirim berulang (atau dua Admin menekan konfirmasi bersamaan) hanya menghasilkan **satu** pesanan; percobaan berikutnya ditolak sebagai konfirmasi ganda dan tidak membuat kode pesanan baru. |
| AC-31 | BR-13, NFR-03 | Setiap kegagalan verifikasi pelacakan (kode tidak ada, nomor tidak cocok, atau kombinasi keduanya) menghasilkan respons generik yang identik dan tidak memuat detail pesanan, sehingga tidak dapat dipakai menebak keberadaan kode/nomor. |
| AC-32 | AI-16 | Terdapat bukti tiga peran dataset yang terpisah: development/training, validation (prompt, few-shot, eksperimen konfigurasi), dan pengujian final held-out; dataset pengujian final tidak dipakai untuk tuning atau eksperimen berulang, dan minimal dua model/konfigurasi dievaluasi pada dataset pengujian final yang sama. |
| AC-33 | AI-17 | Protokol pemisahan dataset terdokumentasi (kriteria, proporsi, waktu pemisahan), pencegahan data leakage ditunjukkan pada dataset yang dipakai, dan terdapat catatan kapan evaluasi akhir pada held-out test dijalankan beserta konfigurasi yang dievaluasi; bukan hanya dinyatakan. |
| AC-34 | AI-18, INT-10, FS-17 | Dokumentasi Swagger/OpenAPI layanan GenAI tersedia, dapat dicoba langsung, memuat endpoint internal, method, request, response, kode error, dan contoh penggunaan; dokumentasi tersebut terpisah dari dokumentasi API utama Express.js. |
| AC-35 | DS-16, DS-14, DS-15 | Dashboard menampilkan indikator bisnis, kartu rekap/ukuran porsi/Okonomiyaki, bar topping, dan grafik tren mingguan yang saling konsisten; penerapan filter `Bulan` (`month`) dan `Tahun` (`year`) beserta `Reset` mengubah seluruh komponen secara bersamaan, dan pesanan Dibatalkan tetap tidak dihitung pada metrik permintaan. |
| AC-36 | NFR-23 | Percobaan verifikasi pelanggan yang gagal dibatasi oleh mekanisme rate limiting yang aktif; melewati batas menghasilkan penolakan sementara dengan respons generik tanpa informasi keberadaan pesanan. |
| AC-37 | C-15 | Tidak terdapat integrasi layanan pengantaran eksternal, pengiriman otomatis pembaruan status melalui WhatsApp, maupun klaim kapasitas sistem operasional produksi penuh di luar kebutuhan prototipe/demonstrasi/validasi Capstone. |

### 2.5 Constraints, Dependencies, Risks, Assumptions, dan Open Questions

**Batasan**
- **C-01**: Frontend menggunakan React, Vite, dan Tailwind CSS.
- **C-02**: Backend menggunakan Node.js, Express.js, dan REST API, dengan validasi request menggunakan Joi.
- **C-03**: Database menggunakan PostgreSQL yang di-host sebagai managed database melalui Supabase.
- **C-04**: Frontend dideploy ke Netlify dan backend dideploy ke Render (backend Express.js dan Internal AI Service FastAPI sebagai dua layanan terpisah). *(Addendum produksi aktif: kedua layanan backend & AI service saat ini berjalan di **Railway** — `sumoyaki-backend-production.up.railway.app` dan `sumoyaki-ai-service-production.up.railway.app` — tanpa mengubah kontrak API; konfigurasi Render pada `render.yaml` dipertahankan sebagai backup.)*
- **C-05**: ORM menggunakan Prisma ORM 7.x dengan driver adapter `@prisma/adapter-pg` + `pg`; framework Internal AI Service menggunakan FastAPI; provider Generative AI menggunakan Google Gemini Developer API; pengolahan Data Science memakai Python + Pandas + NumPy; visualisasi dashboard memakai Recharts; testing memakai Vitest, React Testing Library, Supertest, Pytest, dan Playwright; autentikasi Admin memakai server-side session dengan cookie HttpOnly/Secure (Q-07, Q-10, Q-19, Q-21). Yang masih [TBD]: model GenAI final, monitoring/logging, pilihan field login (email vs username), dan masa berlaku sesi.
- **C-06**: Tidak ada integrasi WhatsApp otomatis, payment gateway, stok, forecasting, akun pelanggan, RAG, maupun klasifikasi intent (lihat C-13).
- **C-07**: Harga per box, total harga, takaran bahan, dan aturan produksi **di luar MVP** dan tidak boleh diasumsikan (Q-01). Ukuran box bukan harga: isi per box mengikuti BR-10.
- **C-08**: Komunikasi frontend–backend menggunakan REST API melalui Axios; tidak ada pemanggilan langsung ke database dari frontend.
- **C-09**: Layanan AI dan komponen Data Science diakses backend/komponen terpisah; frontend tidak memegang kredensial provider AI.
- **C-10**: Skema database pada dokumen ini bersifat konseptual dan belum final; penyesuaian nama kolom/tipe diperbolehkan selama hubungan data utama terpenuhi.
- **C-11**: Perbandingan model AI wajib memakai dataset pengujian dan metrik evaluasi yang sama agar hasil dapat dibandingkan.
- **C-12**: Visualisasi Data Science memakai API JSON dan komponen grafik React (Recharts) sesuai Q-19; Streamlit bukan jalur utama. Tata letak dashboard dapat disesuaikan tanpa mengubah kontrak API.
- **C-13**: Retrieval-Augmented Generation (RAG) dan sistem klasifikasi intent **di luar ruang lingkup MVP**; tidak boleh diimplementasikan tanpa persetujuan baru (AC-29).
- **C-14**: Teknik peningkatan performa AI hanya boleh dipakai bila relevan dan didukung provider terpilih; tidak ada kewajiban memaksakan augmentasi atau teknik tertentu [TBD].
- **C-15**: Integrasi otomatis dengan layanan pengantaran eksternal, pengiriman otomatis pembaruan status pesanan melalui WhatsApp, dan implementasi aplikasi sebagai sistem operasional produksi penuh di luar kebutuhan prototipe/demonstrasi/validasi Capstone berada **di luar ruang lingkup** (lihat Overview; AC-37).
- **C-16**: Dataset Generative AI dikelola dalam tiga peran terpisah — development/training, validation (prompt, few-shot, eksperimen konfigurasi), dan pengujian final held-out — dan dataset pengujian final tidak dipakai untuk tuning (AI-16, AI-17).

**Dependensi**
- **D-01**: Ketersediaan database PostgreSQL terkelola (Supabase) beserta kredensial akses backend dan kredensial baca-saja untuk komponen Data Science.
- **D-02**: Ketersediaan API Generative AI untuk fitur Input Cepat dari Chat.
- **D-03**: Internal AI Service (Python + FastAPI) sebagai perantara Express.js ke provider GenAI, di-host terpisah di Render.
- **D-04**: Komponen Data Science Python untuk analisis dashboard.
- **D-05**: Akun Admin awal dan mekanisme autentikasi yang disepakati.
- **D-06**: Data pesanan historis yang cukup untuk analisis tren.
- **D-07**: Kesepakatan kontrak API antaranggota tim sebelum implementasi endpoint.
- **D-08**: Izin UMKM atas penggunaan data transaksi nyata dan proses penyamaran data pribadi.
- **D-09**: Titik integrasi hasil Data Science **telah diputuskan** (Q-19, Q-20): proses Python dengan akses database baca-saja mengolah data, Express menyajikannya sebagai REST API JSON, dan Dashboard React memvisualisasikannya dengan Recharts; Streamlit tidak dipakai. Detail mekanisme dan jadwal refresh hasil analitik masih [TBD].
- **D-10**: Keputusan model GenAI final (kandidat `gemini-3.5-flash-lite` sebagai model utama dan `gemini-2.5-flash-lite` sebagai pembanding) serta konfigurasi prompt setelah evaluasi perbandingan; provider Google Gemini Developer API sudah ditetapkan.

**Risiko**
- **R-01**: **Deskripsi**: AI dapat salah mengekstrak pesanan (produk, ukuran box, jumlah box, pilihan topping Octopus/Keju/Campur, atau jadwal) sehingga draft tidak sesuai percakapan WhatsApp. **Dampak**: Admin harus mengoreksi manual dan risiko pesanan salah tercatat. **Pencegahan/mitigasi**: prompt template dan few-shot (AI-01), penanda field ragu yang wajib diperiksa Admin (AI-05, FR-18), validasi skema keluaran (AI-06), serta konfirmasi Admin sebelum penyimpanan (AI-09).
- **R-02**: Data nomor WhatsApp dan nama pelanggan bersifat sensitif. **Dampak**: kebocoran data pribadi pelanggan. **Pencegahan/mitigasi**: akses terbatas, verifikasi kode + nomor, penyamaran data untuk pengembangan/pengujian, larangan data pribadi pada log (DP-02, DP-09, NFR-22). **Rencana cadangan**: pencabutan akses, pembersihan data terdampak, dan penggantian dataset dengan data sintetis.
- **R-03**: Deployment backend berjalan di platform hosting terkelola (Render) yang memiliki keterbatasan paket Free. **Dampak**: layanan tidur setelah 15 menit tanpa aktivitas sehingga permintaan pertama melambat (±1 menit), batas 750 free instance hours per workspace per bulan dapat terlampaui, dan filesystem lokal bersifat ephemeral. **Pencegahan/mitigasi**: memisahkan frontend (Netlify) dan backend (Render), menguji cold start sebelum demonstrasi, tidak menyimpan file persisten di Render, serta memeriksa pemakaian instance hours. **Rencana cadangan**: beralih ke paket berbayar atau hosting alternatif yang disepakati tim tanpa mengubah kontrak API (lihat R-18).
- **R-04**: Harga per box dan total harga berada di luar MVP sehingga aplikasi tidak dapat menampilkan nilai transaksi. **Dampak**: pemilik tidak memperoleh informasi nilai pesanan dari aplikasi. **Pencegahan/mitigasi**: nyatakan batas ini pada dokumentasi dan demo; bila harga masuk lingkup, perlu keputusan dan revisi PRD baru (Q-01).
- **R-05**: Data historis terbatas. **Dampak**: analisis tren kurang bermakna dan kesimpulan lemah. **Pencegahan/mitigasi**: analisis menyesuaikan ketersediaan data, periode dan keterbatasan dicantumkan (DS-08, DS-12). **Rencana cadangan**: menampilkan tren pada periode yang datanya memadai atau memberi keterangan data belum cukup (DS-15).
- **R-06**: Ketergantungan pada satu Admin. **Dampak**: operasional dan pencatatan terhenti bila Admin tidak tersedia. **Pencegahan/mitigasi**: alur formulir dibuat cepat, autentikasi sederhana, dan prosedur pemulihan akun disiapkan (Q-17). **Rencana cadangan**: penambahan akun Admin ditinjau ulang sebagai keputusan lingkup baru (di luar MVP, BR-01).
- **R-07**: Perbedaan format chat pelanggan menurunkan kualitas ekstraksi. **Dampak**: lebih banyak field ragu dan koreksi manual. **Pencegahan/mitigasi**: few-shot beragam, penandaan field ragu, evaluasi skenario beragam (AI-01, AI-05, AI-14). **Rencana cadangan**: Admin memakai formulir manual dengan teks asli tetap tersedia (AI-07, AI-08).
- **R-08**: Ketidaksesuaian kontrak API antaranggota. **Dampak**: pekerjaan integrasi ulang dan keterlambatan. **Pencegahan/mitigasi**: kontrak disepakati sebelum implementasi, dokumentasi Swagger/OpenAPI utama dan GenAI terpisah (FS-06, FS-07, FS-17, 8.2, 8.12). **Rencana cadangan**: rapat kontrak darurat dan penerapan versi kontrak baru dengan pembaruan dokumentasi.
- **R-09**: Ketergantungan layanan AI pihak ketiga (kuota, timeout, biaya, perubahan model). **Dampak**: fitur Input Cepat tidak dapat dipakai. **Pencegahan/mitigasi**: penanganan 429/502/503/504, timeout terukur, retry terbatas tanpa duplikasi (AI-07, 8.12). **Rencana cadangan**: formulir manual tetap penuh (AI-08) dan penggantian provider/model sesuai evaluasi (AI-10).
- **R-10**: Pendekatan integrasi visualisasi Data Science **sudah diputuskan** (API JSON + Recharts, Q-19/Q-20) sehingga risiko rework berkurang. **Sisa risiko**: detail mekanisme dan jadwal refresh hasil analitik masih [TBD]. **Dampak**: angka dashboard dapat tertinggal dari data terbaru. **Pencegahan/mitigasi**: menjaga bentuk respons API-16..API-19 stabil (INT-04, 8.13) dan menetapkan jadwal refresh sebelum implementasi dashboard.
- **R-11**: Dataset sintetis berbeda karakteristiknya dari data nyata. **Dampak**: hasil analisis/evaluasi tidak sepenuhnya representatif. **Pencegahan/mitigasi**: sumber dan metode pembuatan dataset dicantumkan beserta keterbatasannya (DP-03, DP-04, DS-12). **Rencana cadangan**: menambahkan data primer berizin bila tersedia dan mengulang evaluasi/analisis.
- **R-12**: Keterlambatan atau keterbatasan akses data UMKM. **Dampak**: pengembangan GenAI dan analisis Data Science tertunda serta data tidak sesuai kebutuhan. **Pencegahan/mitigasi**: konfirmasi kebutuhan dan izin data sejak awal, jadwal pengumpulan berkala, serta pencatatan keterbatasan data. **Rencana cadangan**: menggunakan dataset sintetis/publik dengan sumber dan keterbatasan dicantumkan (DP-03, DP-04).
- **R-13**: Kualitas data pesanan kurang baik (kosong, duplikasi, format tidak konsisten, informasi tidak lengkap). **Dampak**: hasil preprocessing, ekstraksi GenAI, dan analisis kurang akurat. **Pencegahan/mitigasi**: pemeriksaan kualitas per periode, cleaning dan penyeragaman produk/topping, Data Dictionary sebagai acuan (DS-01 s.d. DS-05). **Rencana cadangan**: membatasi analisis pada data yang memenuhi kriteria dan mencantumkan keterbatasannya.
- **R-14**: Kesalahan pemrosesan dan perhitungan analisis Data Science. **Dampak**: angka indikator, tabel, dan grafik dashboard salah sehingga menyesatkan keputusan pemilik. **Pencegahan/mitigasi**: validasi agregasi dan visualisasi, uji silang total, konsistensi definisi metrik (DS-05, DS-10, DS-16, 8.13). **Rencana cadangan**: pemeriksaan ulang data sumber, perbaikan preprocessing/perhitungan, dan pengulangan validasi.
- **R-15**: Akses pelanggan tidak terverifikasi atau data pesanan dapat dilihat pihak tidak berhak. **Dampak**: kebocoran informasi pesanan pelanggan lain. **Pencegahan/mitigasi**: verifikasi kode + nomor, respons gagal generik tanpa detail, rate limiting wajib (BR-13, NFR-03, NFR-23, AC-31, AC-36). **Rencana cadangan**: penangguhan sementara endpoint pelacakan, pencabutan sesi/akses, dan audit percobaan verifikasi.
- **R-16**: Kesalahan pencatatan atau pembaruan status pesanan dan status pembayaran. **Dampak**: informasi pada sisi pemilik dan pelanggan tidak sesuai kondisi sebenarnya. **Pencegahan/mitigasi**: validasi input, pemisahan status pesanan dan pembayaran, riwayat perubahan status (BR-17, FR-12, FR-13, TS-05). **Rencana cadangan**: koreksi melalui edit pesanan/perubahan status ulang yang tercatat pada riwayat.
- **R-17**: Keterbatasan waktu dan ketersediaan PIC UMKM. **Dampak**: konfirmasi kebutuhan, pemberian data, klarifikasi proses bisnis, dan pengujian prototipe melambat. **Pencegahan/mitigasi**: satu penanggung jawab komunikasi, daftar pertanyaan terstruktur, penjadwalan sesi sesuai ketersediaan PIC. **Rencana cadangan**: memakai dataset alternatif dan mencatat butir yang menunggu konfirmasi sebagai TBD.
- **R-18**: Keterlambatan pengembangan atau kendala deployment pada Render dan Supabase (konfigurasi environment, cold start, batas kuota/paket Free, migrasi database). **Dampak**: integrasi dan demonstrasi MVP tidak siap pada jadwal. **Pencegahan/mitigasi**: pembagian tugas per anggota, target mingguan, integrasi sejak awal, uji deployment dan migrasi Prisma lebih awal, serta uji cold start sebelum demonstrasi (R-03). **Rencana cadangan**: menyiapkan paket berbayar/hosting alternatif yang disepakati tim serta backup database manual, lalu memprioritaskan alur utama MVP untuk demonstrasi.

**Pemetaan risiko Project Plan A26-CS270 ke register ini**: (1) akses data UMKM → R-12; (2) kualitas data pesanan → R-13; (3) kesalahan ekstraksi GenAI → R-01 dan R-07; (4) gangguan layanan/API GenAI → R-09; (5) kesalahan pengolahan/perhitungan Data Science → R-14; (6) kegagalan integrasi antarkomponen → R-08 dan R-10; (7) akses pelanggan tidak terverifikasi → R-15 (dan R-02); (8) kesalahan pencatatan/perubahan status dan pembayaran → R-16; (9) keterbatasan waktu dan ketersediaan PIC UMKM → R-17; (10) keterlambatan pengembangan atau kendala deployment → R-18 (dan R-03). Risiko tambahan R-04, R-05, R-06, R-11 dipertahankan sebagai risiko proyek.

**Asumsi**
- **A-01**: Satu akun Admin cukup untuk MVP awal.
- **A-02**: Pelanggan memiliki nomor WhatsApp yang dapat digunakan untuk verifikasi.
- **A-03**: Kode pesanan dapat dibuat unik oleh sistem.
- **A-04**: Status pesanan dan status pembayaran mengikuti daftar yang telah diberikan.
- **A-05**: Data pesanan akan tersedia cukup untuk mengisi dashboard analisis.
- **A-06**: Antarmuka menggunakan Bahasa Indonesia.
- **A-07**: Izin penggunaan data transaksi UMKM dapat diperoleh; bila belum, pengembangan memakai dataset sintetis/publik.
- **A-08**: Tim dapat mengakses minimal dua model/konfigurasi Generative AI untuk kebutuhan perbandingan.

**Pertanyaan Terbuka / TBD**
- **Q-01**: **Diputuskan**. Harga per box dan total harga **di luar MVP**; aplikasi tidak menghitung maupun menyimpan nilai harga (BR-07, C-07).
- **Q-02**: **Diputuskan**. Format kode pesanan `SMY-YYYYMMDD-XXXXXX` (enam karakter unik), dijamin unique constraint database dan penanganan bentrok (BR-03, NFR-18).
- **Q-03**: **Diputuskan**. Satu transaksi boleh memuat beberapa baris item: beberapa produk, ukuran box, dan pilihan topping.
- **Q-04**: **Diputuskan**. Tidak ada pilihan Polos. Pilihan topping operasional: **Octopus, Keju, Campur**. Campur adalah kombinasi beberapa topping (terutama Octopus dan Keju) dengan komposisi acak.
- **Q-05**: **Diputuskan**. Tidak ada input jumlah tiap komponen topping. Kuantitas pesanan dihitung dari `box_quantity` x `pieces_per_box` menjadi `qty_pcs`.
- **Q-06**: **Diputuskan tim, menunggu konfirmasi akhir pemilik UMKM**. Status pesanan terdiri dari **DIPROSES**, **SELESAI**, dan **DIBATALKAN**; status awal pesanan baru DIPROSES dengan `payment_status` awal BELUM_DIBAYAR; transisi yang sah hanya DIPROSES ke SELESAI atau DIPROSES ke DIBATALKAN, dan SELESAI maupun DIBATALKAN bersifat terminal. Pesanan Dibatalkan dikecualikan dari metrik permintaan (BR-14).
- **Q-07**: **Diputuskan**. Autentikasi Admin memakai **server-side session** dengan cookie `HttpOnly` dan `Secure`; sesi disimpan di server; token autentikasi Admin **tidak** disimpan di `localStorage`.
- **Q-08**: **Provider diputuskan, model belum final**. Provider Google Gemini Developer API (Google AI Studio); kandidat `gemini-3.5-flash-lite` (default operasional) dan `gemini-2.5-flash-lite` (pembanding); model final menunggu hasil eksekusi evaluasi live (AI-02, AI-03, AI-10).
- **Q-09**: **Diputuskan**. Internal AI Service memakai **Python + FastAPI**.
- **Q-10**: **Diputuskan**. Pengolahan data memakai **Pandas dan NumPy**; visualisasi React memakai **Recharts**.
- **Q-11**: **Diputuskan**. **Render** sebagai baseline awal untuk backend Express.js dan Internal AI Service FastAPI (paket Free untuk prototipe dengan keterbatasan pada Bagian 5 dan 7). *(Addendum produksi aktif: kedua layanan saat ini dideploy ke **Railway** sesuai rencana cadangan `R-03`/`R-18`, sementara `render.yaml` tetap disimpan sebagai konfigurasi backup/alternatif.)*
- **Q-12**: **Usulan/Pending Validasi**. Retensi teks WhatsApp **30 hari** sebagai usulan; menunggu persetujuan tim/pemilik (lihat Q-22, DP-05).
- **Q-13**: **Diputuskan (diselaraskan dengan desain final `design/sumoyaki-ui.figcraft`)**. Tren permintaan disajikan sebagai **grafik tren permintaan mingguan** (jumlah pesanan aktif per minggu menggunakan Recharts `AreaChart`) yang membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang` (menggantikan tren bulanan).
- **Q-14**: **Diputuskan**. Nomor WhatsApp dinormalisasi ke format internasional `+62` sebelum validasi dan penyimpanan.
- **Q-15**: **Usulan/Pending Validasi**. Target awal: API operasional 3 detik, Dashboard 5 detik, ekstraksi AI 45 detik saat layanan aktif; cold start diuji terpisah. Target awal, bukan jaminan.
- **Q-16**: **Diputuskan**. Zona waktu **Asia/Jakarta**; tanggal ditampilkan **DD/MM/YYYY**; penyimpanan tanggal memakai format ISO.
- **Q-17**: **Diputuskan**. Pemulihan akun Admin dilakukan **manual dan terkontrol**; tidak ada reset password publik melalui email pada MVP.
- **Q-18**: **Diputuskan (metrik), ambang pending**. Metrik evaluasi GenAI: exact match per field, precision, recall, F1, kelengkapan field, validitas JSON, dan nilai yang tidak didukung percakapan; ambang keberhasilan menunggu hasil evaluasi.
- **Q-19**: **Diputuskan**. Integrasi visualisasi melalui **API JSON** dan komponen grafik React (**Recharts**); Streamlit bukan jalur utama.
- **Q-20**: **Diputuskan**. Pengolahan analitik di Python dengan **akses database baca-saja**; backend menyajikan hasilnya lewat API.
- **Q-21**: **Diputuskan**. Testing memakai **Vitest, React Testing Library, Supertest, Pytest, Playwright**; logging tanpa PII.
- **Q-22**: **Usulan/Pending Validasi**. Teks WhatsApp mentah disimpan maksimum **30 hari** sebagai usulan; menunggu persetujuan tim/pemilik (Q-12, DP-05).
- **Q-23**: **Diputuskan (diselaraskan dengan desain final `design/sumoyaki-ui.figcraft`)**. Filter Dashboard hanya menerima filter **Bulan** (`month`, termasuk opsi `Semua`) dan **Tahun** (`year`) beserta tombol **Reset**; filter dropdown `Produk` dan `Topping` dihapus dari spesifikasi Dashboard.
- **Q-24**: **Diputuskan**. Peningkatan performa GenAI diprioritaskan melalui prompt template, few-shot, dan konfigurasi model.
- **Q-25**: **Diputuskan**. Filter status pembayaran tersedia pada Daftar Pesanan (API-05).
- **Q-26**: **Diputuskan**. Status pembayaran **masih dapat diperbarui** pada pesanan Dibatalkan; tidak ada pengelolaan refund pada MVP.
- **Q-27**: **Diputuskan**. Ringkasan status pembayaran **wajib** pada Dashboard (FR-30).
- **Q-28**: **Usulan/Pending Validasi**. Timeout awal: Gemini 45 detik, FastAPI 60 detik, Express 75 detik, Axios 90 detik; dapat dikonfigurasi dan wajib diuji. Penyamaran PII tetap wajib (AI-12, DP-02).
- **Q-29**: **Usulan/Pending Validasi**. Autentikasi antarlayanan memakai **shared secret dari environment variable** melalui HTTPS; final setelah diuji.
- **Q-30**: **Usulan/Pending Validasi**. Rate limiting: 5 kegagalan per kode pesanan dan 20 kegagalan per IP dalam 15 menit, dilanjutkan cooldown; final setelah disetujui dan diuji.
- **Q-31**: **Diputuskan**. **Prisma ORM 7.x** dengan `@prisma/adapter-pg` dan `pg`.
- **Q-32**: **Bukan blocker PRD**. Selisih Project Plan Markdown dan DOCX diverifikasi pada pekerjaan dokumen terpisah.
- **Q-33**: **Usulan/Pending Validasi**. Rasio dataset **70:15:15** (development/training, validation, held-out test); tim Data Science wajib memvalidasi pencegahan data leakage sebelum final.
- **Q-34**: **Diputuskan**. Jadwal pemenuhan hanya menyimpan **tanggal** (`fulfillment_date`); penyebutan jam pada teks WhatsApp ditandai untuk pemeriksaan Admin dan tidak dikarang AI.
- **Q-35**: **Diputuskan**. Pilihan topping operasional: Octopus, Keju, Campur; **tanpa Polos dan Sosis**. Campur dicatat sebagai satu pilihan; komposisinya acak dan tidak dirinci.
- **Q-36**: **Diputuskan**. Ringkasan status pembayaran mencakup **seluruh pesanan termasuk Dibatalkan**; metrik permintaan tetap mengecualikan Dibatalkan (BR-14).

---
### 2.6 Full-Stack Requirements

| ID | Requirement |
|---|---|
| FS-01 | Frontend memanggil backend melalui REST API menggunakan Axios dengan satu modul API client terpusat (base URL dari environment variable, timeout, header JSON, dan interceptors untuk respons/error). |
| FS-02 | Setiap endpoint backend memvalidasi request dengan Joi (body, params, query) dan mengembalikan detail field yang gagal divalidasi. |
| FS-03 | Backend menerapkan error handling terpusat (middleware) yang mengubah exception menjadi format error konsisten dan tidak membocorkan stack trace. |
| FS-04 | Frontend menangani error per level: validasi field formulir, kegagalan permintaan API, sesi kedaluwarsa (diarahkan ke login), dan kegagalan layanan AI (diarahkan ke formulir manual). |
| FS-05 | Komunikasi API menangani timeout, jaringan gagal, dan respons non-2xx dengan pesan ramah pengguna; permintaan tulis tidak diulang otomatis untuk mencegah duplikasi pesanan. |
| FS-06 | Kontrak API disepakati antaranggota sebelum implementasi, memuat untuk setiap endpoint: path, HTTP method, autentikasi yang dibutuhkan, struktur request, struktur response sukses, dan daftar kode error; kontrak konkret berstatus *Proposed* dijabarkan pada Bagian 8. |
| FS-07 | API didokumentasikan menggunakan Swagger/OpenAPI 3 dan dokumentasi diperbarui setiap kali kontrak berubah. |
| FS-08 | Penyimpanan pesanan, item pesanan, dan pilihan topping dilakukan dalam satu transaksi database; kegagalan salah satu bagian membatalkan seluruh penyimpanan. |
| FS-09 | Autentikasi Admin melindungi seluruh endpoint tulis dan endpoint data lengkap; mekanismenya **diputuskan** memakai server-side session dengan cookie HttpOnly/Secure dan token tidak disimpan di localStorage/sessionStorage (Q-07). Yang masih [TBD]: pilihan field login (email vs username) dan masa berlaku sesi. |
| FS-10 | Akses pelanggan dibatasi pada endpoint verifikasi dan baca detail pesanan; endpoint tersebut hanya mengembalikan data bila kode pesanan dan nomor WhatsApp cocok. |
| FS-11 | Landing Page, Login Admin, dan Customer Viewer diimplementasikan sebagai bagian fitur wajib MVP, termasuk navigasi dasar dan proteksi route. |
| FS-12 | Pengujian Full-Stack mencakup autentikasi Admin, hak akses pelanggan, validasi input, dan konsistensi penyimpanan pesanan beserta pilihan topping. |
| FS-13 | Kode error standar dipakai konsisten: 400 (request tidak valid), 401 (belum terautentikasi), 403 (tidak berhak), 404 (data tidak ditemukan), 409 (konflik, mis. kode pesanan duplikat), 422 (validasi gagal), 500 (kesalahan server). |
| FS-14 | Respons API sukses memakai struktur data yang konsisten (mis. `{ data }`) dan respons error memakai `{ error: { code, message, details } }`; detail final mengikuti kontrak tim. |
| FS-15 | API-04 (input manual) dan API-14 (konfirmasi hasil AI) memakai **satu** business service internal untuk membuat pesanan, sehingga validasi, transaksi, dan pembuatan kode pesanan tidak diduplikasi. `source` pesanan ditetapkan backend berdasarkan jalur endpoint, bukan dari nilai yang dikirim frontend. Konfirmasi draft bersifat idempoten: status draft diubah kondisional `PENDING → CONFIRMED` dalam satu transaksi dan `confirmed_order_id` unik, sehingga konfirmasi berulang tidak menghasilkan pesanan ganda. |
| FS-16 | Frontend tidak pernah memanggil provider Generative AI maupun endpoint internal antarlayanan secara langsung; kredensial provider hanya berada di backend/layanan AI. Seluruh panggilan AI melewati backend (AI-11, 8.12). |
| FS-17 | Dokumentasi API dibuat sebagai dua dokumen/portal Swagger-OpenAPI yang terpisah: (1) API utama Express.js (API-01..API-19) dan (2) API internal layanan GenAI (GEN-01..GEN-03). Keduanya ditautkan pada README proyek, memuat endpoint, method, request, response, kode error, dan contoh penggunaan untuk pengujian integrasi, serta diperbarui setiap kontrak berubah (AI-18). |

### 2.7 Generative AI Requirements

| ID | Requirement |
|---|---|
| AI-01 | Ekstraksi pesanan menggunakan prompt template terstruktur (instruksi tugas, skema output JSON, aturan bisnis, larangan mengarang, penanda field ragu) dilengkapi few-shot prompting. Skema output memuat `product_type`, `box_quantity`, `pieces_per_box`, `topping_option` (OCTOPUS/KEJU/CAMPUR), dan `fulfillment_date`; **tidak** memuat jumlah per komponen topping. |
| AI-02 | Dilakukan perbandingan minimal dua model atau dua konfigurasi Generative AI. |
| AI-03 | Perbandingan model menggunakan dataset pengujian yang sama dan metrik evaluasi yang sama. |
| AI-04 | Hasil evaluasi didokumentasikan, termasuk daftar kesalahan ekstraksi (field salah, field hilang, halusinasi) dan alasan pemilihan model/konfigurasi; metrik final [TBD]. |
| AI-05 | Layanan AI menangani input dengan informasi kosong, tidak lengkap, jelas, dan ambigu (termasuk penyebutan jam pada jadwal) dengan menandai field tersebut untuk pemeriksaan Admin tanpa mengarang nilai. |
| AI-06 | Output AI wajib berupa struktur JSON sesuai skema yang disepakati dan divalidasi; `topping_option` hanya boleh bernilai OCTOPUS, KEJU, atau CAMPUR; keluaran di luar skema diperlakukan sebagai kegagalan ekstraksi. |
| AI-07 | Diuji skenario kegagalan layanan, timeout, dan keterbatasan kuota; sistem menampilkan pesan yang sesuai tanpa kehilangan teks yang ditempel Admin. |
| AI-08 | Formulir manual tetap tersedia dan berfungsi penuh apabila layanan AI tidak dapat digunakan. |
| AI-09 | Hasil ekstraksi wajib diperiksa dan dikonfirmasi Admin sebelum disimpan sebagai pesanan; tidak ada penyimpanan otomatis. |
| AI-10 | **Provider Generative AI telah dipilih**: Google Gemini Developer API melalui Google AI Studio. **Model/konfigurasi final menunggu hasil evaluasi live** sesuai AI-02, AI-03, AI-15, dan AI-16. Kandidat model: `gemini-3.5-flash-lite` (utama) dan `gemini-2.5-flash-lite` (pembanding); pemilihan akhir didasarkan pada hasil evaluasi yang terdokumentasi di `ai-service/EVALUATION_REPORT.md`. |
| AI-11 | Pemanggilan AI dilakukan lewat backend Express.js dan Internal AI Service **Python + FastAPI** (diputuskan, Q-09); layanan AI memanggil Google Gemini Developer API dari sisi server. Kredensial API tidak boleh berada di frontend. |
| AI-12 | Teks WhatsApp mentah dan hasil ekstraksi disimpan sesuai kebijakan retensi **usulan 30 hari** (Q-12, Q-22); data pribadi pelanggan tidak boleh dikirim ke provider dalam bentuk asli (DP-02, DP-09). |
| AI-13 | **Data Preprocessing.** Dataset yang digunakan untuk pengembangan dan evaluasi Generative AI harus melalui pemeriksaan dan preprocessing yang sesuai: pembersihan data, penyeragaman format, pemeriksaan duplikasi, serta penyamaran informasi pribadi pelanggan. Proses dan hasilnya didokumentasikan (AI-12, DP-02). |
| AI-14 | **Pemeriksaan Distribusi Data.** Tim memeriksa distribusi data dan keseimbangan kelas/label apabila dataset memiliki kategori atau label yang relevan. Apabila dataset tidak memakai kelas/label, hal tersebut dinyatakan eksplisit dan digantikan pemeriksaan kualitas data yang sesuai (mis. kelengkapan field, variasi panjang teks, sebaran jenis produk/topping). |
| AI-15 | **Eksperimen Peningkatan Performa.** Tim mencoba teknik peningkatan performa yang relevan dan didukung pendekatan/provider yang dipakai — mis. augmentasi data, perbaikan prompt, penyesuaian few-shot examples, atau konfigurasi model — lalu mendokumentasikan eksperimen, metode evaluasi, dan hasil perbandingannya. Eksperimen peningkatan performa dilakukan menggunakan dataset **development/validation** (bukan dataset pengujian final); setelah model, prompt, few-shot, dan konfigurasi final ditetapkan, evaluasi akhir dilakukan pada dataset pengujian held-out (AI-16, AI-17) dengan metrik yang sama (AI-03). Teknik yang tidak relevan atau tidak didukung provider tidak dipaksakan [TBD: teknik final, Q-24]. |
| AI-16 | **Pemisahan Tiga Peran Dataset.** Data Generative AI dipisahkan menjadi: (a) dataset *development/training* untuk pengembangan awal; (b) dataset *validation* untuk penyesuaian prompt, few-shot examples, dan eksperimen konfigurasi model; (c) dataset *pengujian final (held-out test)* yang **tidak** dipakai untuk tuning, penyesuaian prompt, pemilihan few-shot, maupun eksperimen berulang. Eksperimen peningkatan performa (AI-15) hanya memakai development/validation. Setelah konfigurasi final ditetapkan, evaluasi akhir dilakukan sekali pada dataset pengujian final, dan minimal dua model/konfigurasi serta konfigurasi hasil peningkatan performa dibandingkan pada dataset pengujian final yang sama dengan metrik yang sama (AI-02, AI-03). Metode dan proporsi pemisahan masih [Proposed/TBD, Q-33]. |
| AI-17 | **Dokumentasi Protokol Pemisahan dan Pencegahan Data Leakage.** Proses pemisahan tiga peran dataset (kriteria, proporsi, waktu pemisahan), penerapan pencegahan data leakage (tidak ada percakapan/pesanan yang sama atau turunan dekat pada data development, validation, dan pengujian final), serta bukti bahwa dataset pengujian final tetap tidak tersentuh sampai evaluasi akhir didokumentasikan. Prosedur evaluasi akhir (kapan dijalankan, dengan konfigurasi apa) dicatat agar hasil dapat direproduksi. Proporsi dan metode pemisahan final [TBD, Q-33]. |
| AI-18 | **Dokumentasi API Layanan GenAI.** Layanan GenAI menyediakan dokumentasi REST API menggunakan Swagger/OpenAPI yang dapat dicoba langsung, mencakup endpoint internal, HTTP method, struktur request, struktur response, kode error, dan contoh penggunaan untuk pengujian integrasi. Dokumentasi ini terpisah dan dibedakan dari dokumentasi API utama Express.js (FS-17, INT-10, 8.12). |

**Catatan provider dan tier gratis.** Provider GenAI yang dipakai adalah Google Gemini Developer API melalui Google AI Studio; model final belum ditetapkan (AI-10, Q-08). Pada tier gratis, kuota dapat berubah dan konten prompt serta respons dapat digunakan untuk peningkatan produk Google sesuai kebijakan penyedia. Karena itu nama pelanggan, nomor WhatsApp, dan data pribadi lain **tidak boleh** dikirim dalam bentuk asli; eksperimen dan pengujian memakai data sintetis atau tersamarkan, dan penggunaan data transaksi nyata tetap mematuhi DP-01, DP-02, serta NFR-22. Langganan layanan Gemini lain tidak otomatis mencakup kuota API; kuota dan billing dikelola terpisah.

### 2.8 Data Science Requirements

| ID | Requirement |
|---|---|
| DS-01 | Melakukan eksplorasi data (EDA) dan pemeriksaan kualitas data pesanan. |
| DS-02 | Melakukan data cleaning dan preprocessing sebelum analisis. |
| DS-03 | Menangani data kosong, duplikasi, dan ketidakkonsistenan format (tanggal, nomor WhatsApp, penulisan produk/topping). |
| DS-04 | Menyeragamkan nama produk (Takoyaki, Okonomiyaki) dan **kategori pilihan topping** (Octopus, Keju, Campur) termasuk variasi penulisan. Dataset historis hanya memuat tiga nilai topping: Campur, Keju, Octopus, tanpa Polos dan tanpa Sosis. **Campur dihitung sebagai satu kategori pilihan** dan tidak dipecah menjadi Octopus dan Keju; komposisi komponennya tidak boleh disimpulkan (Q-35). |
| DS-05 | Menyusun Data Dictionary yang mendokumentasikan setiap kolom/field yang dipakai analisis beserta definisinya. |
| DS-06 | Menyiapkan dataset untuk kebutuhan pengembangan dan evaluasi secara terpisah dari data operasional. |
| DS-07 | Melakukan pembagian data training dan testing apabila diperlukan, dengan langkah pencegahan data leakage (mis. tidak memakai data yang sama untuk tuning dan evaluasi). |
| DS-08 | Melakukan analisis deskriptif untuk Dashboard: jumlah pesanan aktif, proporsi produk (`Takoyaki`, `Okonomiyaki`), pilihan topping (`Octopus`, `Keju`, `Campur`), jumlah box dan total pcs per ukuran porsi Takoyaki (`Kecil` 5 pcs, `Sedang` 10 pcs, `Besar` 15 pcs) serta kartu khusus `Okonomiyaki` (`1 pcs / box` beserta porsi dari total produk), dan **tren permintaan mingguan** (jumlah pesanan aktif per minggu). Metrik topping dihitung dari kategori pilihan utuh, bukan komponen topping. |
| DS-09 | Pengecualian pesanan berstatus Dibatalkan diterapkan pada seluruh analisis permintaan (produk, ukuran porsi Takoyaki, kartu Okonomiyaki, topping, dan tren mingguan). |
| DS-10 | Melakukan validasi hasil agregasi dan visualisasi (uji silang total, konsistensi filter, pengecekan kategori kosong). |
| DS-11 | Menyediakan hasil analisis terstruktur (mis. JSON/CSV dengan nama metrik dan periode) agar dapat diintegrasikan ke Dashboard Admin. |
| DS-12 | Mendokumentasikan sumber dataset (primer/sintetis/publik), metode pembuatan dataset sintetis, dan keterbatasannya. |
| DS-13 | Tidak menambahkan forecasting atau prediksi kebutuhan bahan baku maupun produksi. |
| DS-14 | **Dashboard Data Science dengan filter Bulan dan Tahun.** Dashboard hanya menyediakan filter **Bulan** (`month`, termasuk opsi `Semua`) dan **Tahun** (`year`) beserta tombol **Reset**; filter dropdown `Produk` dan `Topping` dihapus dari spesifikasi Dashboard (Q-23). Perubahan filter atau aksi Reset harus memengaruhi seluruh angka kartu, rincian bar, dan grafik secara konsisten. |
| DS-15 | Kombinasi filter `month` dan `year` dapat dipakai bersamaan; tampilan kosong ditampilkan jelas bila tidak ada data yang cocok. Tren permintaan disajikan sebagai **grafik mingguan** (jumlah pesanan aktif per minggu) yang membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang` (Q-13). |
| DS-16 | **Penyajian Dashboard Admin.** Dashboard menyajikan bento grid yang memuat kartu `Rekap Permintaan`, kartu `Status Pembayaran`, tiga kartu ukuran porsi Takoyaki (`Kecil` `5 pcs / box`, `Sedang` `10 pcs / box`, `Besar` `15 pcs / box`), kartu khusus `Okonomiyaki` (`1 pcs / box`, menggantikan Kombinasi Topping), serta grafik `Tren Permintaan Mingguan` yang konsisten satu sama lain dan mengikuti filter `month` dan `year` aktif (DS-14, DS-15). Istilah, angka, satuan (pesanan, box, pcs — tanpa nominal harga), serta token warna topping (`Octopus` Biru Navy `#1E3A8A` dengan latar badge `#E8EEF7`, `Keju` `#F4B63F` latar `#FFF1CC`, `Campur` `#AE3024` latar `#FFE9D9`) mengikuti definisi yang sama (DS-05, 8.13), dan pesanan Dibatalkan tetap dikecualikan dari metrik permintaan (DS-09). |

### 2.9 Integration Requirements

| ID | Requirement |
|---|---|
| INT-01 | Frontend React berkomunikasi dengan backend Express hanya melalui REST API (Axios, JSON) sesuai kontrak API yang disepakati. |
| INT-02 | Backend berkomunikasi dengan layanan Generative AI melalui Internal AI Service **Python + FastAPI** di Render (diputuskan, Q-09), dengan payload dan respons sesuai kontrak 8.12, termasuk batas waktu dan penanganan kegagalan. |
| INT-03 | Backend mengakses hasil analisis Data Science melalui jalur yang **diputuskan** (Q-19, Q-20): proses Python membaca database secara baca-saja, lalu backend menyajikan hasilnya sebagai REST API JSON (API-16..API-19). Detail mekanisme dan jadwal refresh masih [TBD]. |
| INT-04 | Komponen Data Science menyajikan hasil analisis lewat API JSON yang dikonsumsi Dashboard Admin dan divisualisasikan dengan komponen grafik React (Recharts); Streamlit tidak dipakai pada MVP (Q-19). |
| INT-05 | Setiap titik integrasi memiliki kontrak (endpoint/skema data), penanganan kegagalan, dan skenario pengujian integrasi. |
| INT-06 | Kegagalan integrasi (AI atau Data Science tidak tersedia) tidak boleh memblokir fungsi inti: pencatatan manual, daftar pesanan, dan pembaruan status tetap berjalan; dashboard menampilkan pesan kegagalan yang informatif. |
| INT-07 | Parameter filter dashboard (`month`, `year`) diteruskan ke sumber analisis sesuai kontrak; filter diterapkan konsisten pada seluruh kartu indikator, bar rincian produk/porsi/topping, dan grafik tren mingguan (Q-23). |
| INT-08 | Komunikasi Express.js dengan layanan AI memakai kontrak internal tersendiri (8.12, GEN-01..GEN-03) yang tidak diekspos ke frontend, mencakup struktur request/response, penanda `uncertain_fields`, pemetaan error/timeout/kuota, batas waktu [TBD], dan mekanisme autentikasi antarlayanan [TBD]. |
| INT-09 | Pertukaran data dengan komponen Data Science memakai kontrak internal tersendiri (8.13, DSC-01..DSC-03) yang menetapkan sumber data baca-saja, parameter filter, skema hasil analisis, definisi metrik, penanganan hasil kosong, dan pengecualian pesanan Dibatalkan. |
| INT-10 | Kontrak internal GenAI (8.12, GEN-01..GEN-03) terdokumentasi dalam Swagger/OpenAPI layanan GenAI dan dapat dipakai untuk pengujian integrasi antar divisi, dibedakan dari dokumentasi API utama (AI-18, FS-17). |

### 2.10 Test Requirements

Seluruh skenario berikut adalah kebutuhan pengujian yang **harus dilaksanakan dan dilaporkan berdasarkan hasil aktual**; PRD ini tidak menyatakan bahwa pengujian sudah dilakukan.

| ID | Skenario Pengujian | Terkait |
|---|---|---|
| TS-01 | Pencatatan pesanan manual dengan data valid tersimpan dan muncul di daftar; data tidak valid (field wajib kosong, format tanggal/nomor salah) ditolak dengan pesan per field. | FR-04, FS-02, FS-03 |
| TS-02 | Ketepatan penyimpanan `box_quantity`, `pieces_per_box`, dan `qty_pcs` (nilai turunan) serta `topping_option` (Octopus/Keju/Campur), termasuk penolakan ukuran box yang tidak sesuai produk. |
| TS-03 | Pembuatan kode pesanan unik, termasuk uji bentrok/duplikasi kode dan konsistensi kode setelah edit pesanan. | FR-06, NFR-18, BR-03 |
| TS-04 | Pencarian (nama pelanggan, kode pesanan), filter (status, tanggal), pengeditan pesanan tanpa membuat pesanan baru, dan perubahan status. | FR-08, FR-09, FR-11, FR-12 |
| TS-05 | Pemisahan status pesanan dan status pembayaran: perubahan satu status tidak mengubah status lainnya. | FR-12, FR-13, BR-17 |
| TS-06 | Verifikasi Customer Viewer dengan data benar menampilkan detail baca-saja, dan dengan kode/nomor salah tidak menampilkan detail apa pun. | FR-20, FR-21, BR-13 |
| TS-07 | Autentikasi Admin: akses endpoint dan route Admin tanpa sesi ditolak; logout mengakhiri sesi. | FR-02, NFR-02, AC-16 |
| TS-08 | Penanganan hasil ekstraksi AI yang ambigu/kosong: field ditandai, tidak ada nilai karangan, dan Admin dapat memperbaiki lalu mengonfirmasi. | FR-17, FR-18, AI-05 |
| TS-09 | Kegagalan layanan AI (error, timeout, kuota habis) dan penggunaan formulir manual sebagai fallback. | FR-28, AI-07, AI-08 |
| TS-10 | Perbandingan dan evaluasi minimal dua model/konfigurasi AI pada **dataset pengujian final (held-out)** dengan metrik yang sama, termasuk konfigurasi hasil eksperimen peningkatan performa (AI-15), disertai laporan hasil dan kesalahan ekstraksi. | AI-02, AI-03, AI-04, AI-15, AI-16 |
| TS-11 | Validasi hasil agregasi dan grafik Data Science, termasuk pengecualian pesanan Dibatalkan dan perhitungan Campur sebagai satu kategori pilihan tanpa pemecahan komponen. |
| TS-12 | Pengujian integrasi frontend, backend, database, layanan AI, dan komponen Data Science sesuai kontrak, termasuk respons error dan kegagalan layanan. | INT-01 s.d. INT-09 |
| TS-13 | Pengujian menu utama (Landing Page, navigasi dasar, Masuk sebagai Pelanggan) pada desktop dan mobile. | FR-01, FR-03, FR-26, NFR-01 |
| TS-14 | Pengujian format respons error API dan dokumentasi Swagger/OpenAPI sesuai implementasi. | FS-07, FS-13, FS-14, AC-18 |
| TS-15 | Validasi hasil preprocessing dataset Generative AI: hasil pembersihan, penyeragaman format, penanganan duplikasi, dan penyamaran informasi pribadi diperiksa terhadap dataset aktual dan dilaporkan. | AI-13, DP-02, AC-23 |
| TS-16 | Pemeriksaan distribusi kelas/label apabila dataset memiliki kelas/label; bila tidak berlaku, dicatat alasan dan digantikan pemeriksaan kualitas data yang sesuai. | AI-14, AC-24 |
| TS-17 | Perbandingan hasil eksperimen peningkatan performa Generative AI (perbaikan prompt, few-shot, augmentasi, atau konfigurasi) yang dijalankan pada dataset development/validation, termasuk dokumentasi teknik yang tidak didukung provider dan bukti bahwa dataset pengujian final tidak dipakai untuk eksperimen tersebut. | AI-15, AI-16, AI-02, AI-03, AC-25 |
| TS-18 | Pengujian filter **Bulan** (`month`), **Tahun** (`year`), dan tombol **Reset** pada Dashboard (tanpa filter dropdown `Produk` dan `Topping`): setiap perubahan filter memengaruhi angka kartu, rincian bar, dan grafik tren mingguan secara konsisten. | DS-14, INT-07, AC-26 |
| TS-19 | Pengujian kombinasi filter `month` dan `year` secara bersamaan serta tampilan informasi kosong yang jelas ketika tidak ada data yang sesuai, tanpa menampilkan data lama atau angka menyesatkan. | DS-15, AC-27 |
| TS-20 | Validasi bahwa pesanan berstatus Dibatalkan tidak ikut dihitung pada setiap analisis permintaan, termasuk saat filter `month` dan `year` aktif. | DS-09, BR-14, AC-28 |
| TS-21 | Konfirmasi draft AI dikirim berulang pada draft yang sama (termasuk dua permintaan bersamaan): hanya satu pesanan terbentuk, percobaan berikutnya ditolak sebagai konfirmasi ganda, dan tidak ada kode pesanan tambahan. | FS-15, AI-09, AC-30 |
| TS-22 | Verifikasi pelacakan dengan kode tidak terdaftar, nomor salah, dan kombinasi keduanya menghasilkan respons generik identik tanpa detail pesanan; pembatasan percobaan (rate limiting) diuji sesuai ambang yang disepakati. | BR-13, NFR-03, AC-31 |
| TS-23 | Validasi pemisahan tiga peran dataset GenAI (development/training, validation, pengujian final held-out) beserta bukti tidak adanya tumpang tindih/kebocoran data antar dataset, dan verifikasi dokumentasi protokol pemisahan. | AI-16, AI-17, AC-32, AC-33 |
| TS-24 | Verifikasi evaluasi akhir: minimal dua model/konfigurasi dan konfigurasi hasil peningkatan performa dievaluasi sekali pada dataset pengujian held-out yang sama, memakai metrik serta protokol evaluasi identik setelah konfigurasi final ditetapkan. | AI-16, AI-03, AI-15, AC-32, AC-33 |
| TS-25 | Pengujian dokumentasi Swagger/OpenAPI layanan GenAI internal: endpoint, method, request, response, kode error, dan contoh penggunaan dapat dicoba serta terpisah dari dokumentasi API utama. | AI-18, INT-10, FS-17, AC-34 |
| TS-26 | Pengujian dashboard: kartu `Rekap Permintaan`, `Status Pembayaran`, ukuran porsi Takoyaki (`Kecil`, `Sedang`, `Besar`), kartu `Okonomiyaki` (`1 pcs / box`), dan grafik `Tren Permintaan Mingguan` konsisten satu sama lain dan berubah bersamaan saat filter `month`/`year` atau `Reset` diterapkan. | DS-16, AC-35 |
| TS-27 | Pengujian rate limiting verifikasi pelanggan: percobaan gagal melewati batas ditolak sementara, respons tetap generik tanpa informasi keberadaan pesanan, dan tidak ada bypass pada endpoint pelacakan. | NFR-23, AC-36, API-10 |

### 2.11 Data, Privacy, dan Database Requirements

| ID | Requirement |
|---|---|
| DP-01 | Penggunaan data transaksi nyata harus memperoleh izin dari UMKM. |
| DP-02 | Data pribadi pelanggan (nama, nomor WhatsApp) disamarkan sebelum digunakan untuk pengembangan dan pengujian. |
| DP-03 | Dataset sintetis atau publik digunakan sebagai alternatif jika data primer belum tersedia atau belum mencukupi. |
| DP-04 | Sumber atau metode pembuatan dataset alternatif dicantumkan beserta keterbatasannya. |
| DP-05 | Penyimpanan teks WhatsApp mentah mengikuti kebijakan retensi **usulan 30 hari** yang masih menunggu persetujuan (Q-12, Q-22); akses ke teks mentah dibatasi dan penyimpanan mentah bukan prasyarat fungsi utama (BR-20). |
| DP-06 | Skema database yang ada bersifat konseptual dan belum final; perubahan nama kolom/tipe diperbolehkan selama hubungan data utama tetap terpenuhi. |
| DP-07 | Harga dan total harga **di luar MVP** (Q-01). `qty_pcs` adalah nilai turunan dari `box_quantity` x `pieces_per_box`, sehingga tidak perlu disimpan redundan bila dapat dihitung konsisten; jumlah komponen topping tidak dicatat (Q-05, Q-35). |
| DP-08 | Data yang dipakai analisis hanya data valid sesuai definisi: pesanan berstatus Dibatalkan dikecualikan dari analisis permintaan. |
| DP-09 | Data pribadi pelanggan (nama, nomor WhatsApp, isi teks percakapan) tidak boleh dicatat pada log aplikasi, log layanan AI, pesan error, maupun respons yang tidak memerlukannya. Prosedur retensi `raw_text` pada `ai_extraction_drafts` dijalankan terjadwal (penghapusan atau penyamaran setelah batas waktu), dan masa retensi draft yang sudah `CONFIRMED`/`DISCARDED` ditetapkan [TBD] (DP-05). |

---

## 3. Core Features

Fase disusun ulang berdasarkan dependensi teknis: fondasi aplikasi dan autentikasi Admin disiapkan lebih dulu, lalu manajemen pesanan, status pembayaran, Customer Viewer, Generative AI, dan Data Science dikembangkan serta diintegrasikan. Seluruh fitur di bawah ini adalah bagian MVP; label prioritas hanya menunjukkan urutan pengerjaan.

### Fase 1 — Login & Halaman Depan [high]
**Tujuan**: Menyediakan fondasi aplikasi, navigasi dasar, Landing Page, serta pintu masuk Admin dan Pelanggan agar seluruh fitur lain dapat diakses secara aman.

- **Fondasi Aplikasi** — Struktur React + Vite + Tailwind CSS, routing, layout, halaman error, modul API client Axios terpusat, dan penanganan error dasar.
- **Fondasi Backend** — Kerangka REST API Express, middleware validasi Joi, middleware error terpusat, dan dokumentasi API Swagger/OpenAPI awal.
- **Halaman Pengenalan (Landing Page)** — Menjelaskan kegunaan aplikasi Sumoyaki dan pilihan Login Admin serta Masuk sebagai Pelanggan.
- **Login Admin** — Pemilik usaha masuk ke dashboard dengan akunnya; route dan endpoint Admin dilindungi autentikasi.
- **Masuk sebagai Pelanggan** — Pelanggan diarahkan ke halaman pelacakan pesanan tanpa perlu membuat akun.
- **Keluar Akun** — Pemilik usaha mengakhiri sesi agar dashboard tetap aman.
- **Navigasi Dasar Area Admin** — Menu Dashboard, Catat Pesanan, Daftar Pesanan, Input Cepat dari Chat, dan Analisis.

**Kriteria penerimaan ringkas**: Landing Page menampilkan pilihan akses; login/logout Admin berfungsi; route/endpoint Admin terlindungi; pelanggan diarahkan ke pelacakan. Terkait FR-01, FR-02, FR-03, FR-26, AC-14, AC-15, AC-16.
**Alasan urutan**: menjadi dasar akses seluruh fitur lain dan titik integrasi kontrak API.

### Fase 2 — Catat Pesanan [high]
**Tujuan**: Mencatat pesanan baru lengkap dengan produk, jumlah box, topping, dan jadwal pemenuhan dalam satu formulir.

- **Data Pelanggan** — Mengisi nama pelanggan dan nomor WhatsApp sebagai identitas pesanan.
- **Produk dan Jumlah Box** — Memilih Takoyaki atau Okonomiyaki, ukuran isi per box (Takoyaki 5/10/15 pcs; Okonomiyaki 1 pcs), lalu jumlah box yang dipesan.
- **Kombinasi Topping** — Mencatat satu pilihan topping per baris item: Octopus, Keju, atau Campur. Campur dicatat sebagai satu pilihan tanpa merinci jumlah komponen.
- **Jadwal Pemenuhan** — Menentukan tanggal pesanan harus disiapkan atau diantar.
- **Validasi Input & Pesan Error** — Validasi Joi di backend dan pesan error per field di frontend.
- **Penyimpanan Transaksional** — Pesanan, item, dan pilihan topping tersimpan konsisten dalam satu transaksi melalui satu service pembuatan pesanan yang juga dipakai konfirmasi AI (FS-15).
- **Kode Pesanan Otomatis** — Sistem memberi kode pesanan unik setelah pesanan berhasil disimpan.

**Kriteria penerimaan ringkas**: Pesanan valid dapat disimpan, data tidak valid ditolak dengan pesan jelas, kode unik terbentuk, dan detail produk/topping tampil benar. Terkait FR-04, FR-05, FR-06, AC-01, AC-02, AC-17.

### Fase 3 — Daftar Pesanan [high]
**Tujuan**: Melihat seluruh pesanan di satu tempat serta menemukan pesanan tertentu dengan cepat.

- **Daftar Semua Pesanan** — Menampilkan semua pesanan yang pernah dicatat beserta ringkasannya.
- **Pencarian Pesanan** — Mencari pesanan berdasarkan nama pelanggan atau kode pesanan.
- **Filter Pesanan** — Menyaring pesanan berdasarkan status, tanggal pengantaran, dan status pembayaran (Q-25).
- **Detail Pesanan** — Membuka rincian pesanan termasuk produk, ukuran box, jumlah box, total pcs, dan pilihan topping (Octopus/Keju/Campur).
- **Ubah Data Pesanan** — Memperbaiki data pesanan yang salah catat tanpa membuat pesanan baru.

**Kriteria penerimaan ringkas**: Daftar, pencarian, filter, detail, dan edit berjalan sesuai data. Terkait FR-07 s.d. FR-11, AC-03, AC-04, AC-05.
**Dependensi**: membutuhkan Fase 2 (data pesanan) dan Fase 1 (autentikasi + kontrak API).

### Fase 4 — Kelola Status Pesanan [high]
**Tujuan**: Memperbarui posisi tiap pesanan agar progres dan pembayaran selalu terpantau.

- **Ubah Status Pesanan** — Mengubah status dari **DIPROSES** menjadi **SELESAI** atau **DIBATALKAN**; transisi tidak sah ditolak karena SELESAI dan DIBATALKAN bersifat terminal.
- **Status Pembayaran** — Menandai pesanan Belum Dibayar atau Lunas sesuai pembayaran yang diterima, terpisah dari status pesanan.
- **Batalkan Pesanan** — Menandai pesanan **DIBATALKAN** selama masih berstatus DIPROSES; DIBATALKAN bersifat terminal dan pesanan tersebut tidak lagi dihitung sebagai permintaan (BR-14, BR-15).
- **Riwayat Perubahan Status** — Mencatat perubahan status untuk kebutuhan audit internal.

**Kriteria penerimaan ringkas**: Status pesanan dan pembayaran tersimpan serta terpisah; pesanan Dibatalkan dikecualikan dari analisis permintaan. Terkait FR-12, FR-13, FR-14, AC-06, AC-07, AC-19.

### Fase 5 — Lacak Pesanan Pelanggan [medium]
**Tujuan**: Pelanggan dapat memeriksa sendiri status pesanannya tanpa perlu bertanya lewat chat. **Wajib MVP.**

- **Verifikasi Kode & Nomor** — Pelanggan memasukkan kode pesanan dan nomor WhatsApp untuk membuka pesanannya.
- **Lihat Detail Pesanan** — Menampilkan produk, ukuran box, jumlah box, pilihan topping, dan jadwal pemenuhan.
- **Lihat Status Pesanan** — Menampilkan posisi pesanan dan status pembayarannya saat ini.
- **Penanganan Verifikasi Gagal** — Tidak menampilkan detail apa pun jika kode/nomor tidak cocok; pesan selalu generik (AC-31).

**Kriteria penerimaan ringkas**: Verifikasi benar menampilkan data baca-saja; verifikasi gagal tidak menampilkan detail. Terkait FR-20, FR-21, AC-10, AC-11, AC-31.
**Dependensi**: membutuhkan Fase 2–4 (data pesanan dan status) serta Fase 1 (halaman masuk pelanggan).

### Fase 6 — Input Cepat dari Chat [high]
**Tujuan**: Mengubah teks percakapan WhatsApp menjadi draft pesanan yang tinggal diperiksa.

- **Tempel Teks Percakapan** — Menempelkan isi chat pesanan dari WhatsApp ke dalam aplikasi.
- **Urai Otomatis (Generative AI)** — Internal AI Service **Python + FastAPI** (diputuskan) dengan prompt template dan few-shot prompting membaca chat dan menyusun draft terstruktur melalui kontrak internal 8.12, memanggil Google Gemini Developer API dengan kandidat model `gemini-3.5-flash-lite` (utama) dan `gemini-2.5-flash-lite` (pembanding).
- **Periksa & Koreksi** — Admin memeriksa dan memperbaiki hasil uraian sebelum pesanan disimpan.
- **Penanda Informasi Ragu** — Bagian yang kosong, tidak lengkap, tidak jelas, atau ambigu ditandai agar diperiksa manual.
- **Simpan Setelah Konfirmasi** — Pesanan baru tersimpan setelah Admin menyetujui hasil akhirnya; konfirmasi berulang tidak membuat pesanan ganda (AC-30).
- **Fallback Manual** — Jika layanan AI gagal, timeout, atau kuota habis, Admin diarahkan ke formulir manual tanpa kehilangan teks.
- **Evaluasi Model** — Perbandingan minimal dua model/konfigurasi pada dataset dan metrik yang sama, termasuk preprocessing dataset (AI-13), pemeriksaan distribusi (AI-14), eksperimen peningkatan performa (AI-15), beserta dokumentasi hasil dan alasan pemilihan.
- **Pemisahan Dataset Uji** — Dataset pengujian dipisahkan dari data pengembangan, prompt, few-shot, dan eksperimen konfigurasi; dataset uji tidak dipakai untuk tuning sebelum evaluasi final, dan pencegahan data leakage didokumentasikan (AI-16, AI-17).
- **Dokumentasi API Internal** — Layanan GenAI menyediakan Swagger/OpenAPI untuk endpoint internalnya (request, response, kode error, contoh penggunaan), terpisah dari dokumentasi API utama Express.js (AI-18, FS-17, INT-10).

**Kriteria penerimaan ringkas**: Draft AI tampil, field ragu ditandai, tidak ada penyimpanan otomatis sebelum konfirmasi, AI tidak mengarang data, dan formulir manual tetap tersedia. Terkait FR-15 s.d. FR-19, FR-28, AC-08, AC-09, AC-30, AC-34, AI-01 s.d. AI-18, FS-17, INT-10.
**Dependensi**: membutuhkan Fase 2 (penyimpanan pesanan terkonfirmasi) dan Fase 1 (kontrak API backend).

### Fase 7 — Dashboard & Analisis [medium]
**Tujuan**: Pemilik melihat ringkasan dan pola pesanan untuk mengambil keputusan usahanya.

- **Ringkasan per Status & Status Pembayaran** — Menampilkan total pesanan aktif (`Diproses + Selesai`) pada kartu `Rekap Permintaan` serta total pesanan operasional (termasuk `Dibatalkan`) beserta rincian `Lunas` dan `Belum Dibayar` pada kartu `Status Pembayaran`.
- **Rekap Produk, Ukuran Porsi Takoyaki, & Topping** — Menunjukkan proporsi produk (`Takoyaki`, `Okonomiyaki`) dan topping (`Octopus` dengan aksen Biru Navy `#1E3A8A` dan latar badge `#E8EEF7`, `Keju` `#F4B63F`, `Campur` `#AE3024`), serta tiga kartu ukuran porsi Takoyaki sejajar (`Kecil` `5 pcs / box`, `Sedang` `10 pcs / box`, `Besar` `15 pcs / box`).
- **Tren Permintaan Mingguan** — Menggantikan tren bulanan dengan grafik jumlah pesanan aktif **per minggu** (Recharts `AreaChart`) yang membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang` (Q-13).
- **Kartu Produk Okonomiyaki** — Menggantikan Analisis Kombinasi Topping dengan kartu khusus **Okonomiyaki** (`1 pcs / box`) berisi total pesanan aktif, jumlah box, total pcs, porsi dari total produk, serta rincian bar topping (`Octopus`, `Keju`, `Campur`) yang sejajar dengan kartu ukuran porsi Takoyaki.
- **Pipeline Data Science** — Eksplorasi dan pemeriksaan kualitas data, cleaning, penyeragaman produk/topping, Data Dictionary, serta validasi agregasi sebelum hasil disajikan.
- **Filter Interaktif Dashboard** — Hanya menyaring analisis berdasarkan **Bulan** (`month`) dan **Tahun** (`year`) beserta tombol **Reset**; tanpa filter dropdown `Produk` dan `Topping` (Q-23).
- **Indikator Bisnis, Ringkasan, Kartu, dan Grafik** — Menyajikan indikator bisnis, kartu rincian produk/porsi, bar topping, serta visualisasi grafik tren mingguan yang konsisten dengan filter aktif dan definisi metrik yang sama tanpa nominal harga (DS-16).
- **Integrasi Hasil Analisis** — Hasil analisis terstruktur disajikan backend sebagai API JSON (API-16..API-19) dan divisualisasikan dengan Recharts (Q-19, Q-20); detail jadwal refresh masih [TBD].

**Kriteria penerimaan ringkas**: Kartu `Rekap Permintaan`, `Status Pembayaran`, ukuran porsi Takoyaki (`Kecil`, `Sedang`, `Besar`), kartu `Okonomiyaki` (`1 pcs / box`), dan grafik `Tren Permintaan Mingguan` tampil dari hasil agregasi yang tervalidasi; seluruh komponen konsisten dengan filter `month` dan `year` beserta tombol `Reset`; tampilan kosong informatif bila tidak ada data; pesanan Dibatalkan dikecualikan dari seluruh metrik permintaan pada filter apa pun. Terkait FR-22 s.d. FR-25, FR-30, AC-12, AC-13, AC-20, AC-26, AC-27, AC-28, AC-35, DS-01 s.d. DS-16, INT-03, INT-04, INT-07, INT-09.
**Dependensi**: membutuhkan data pesanan yang cukup (Fase 2–4) serta jalur integrasi visualisasi yang sudah diputuskan (API JSON + Recharts, Q-19/Q-20).

## 4. User Flow

### 4.1 Alur Halaman Depan, Login Admin, Keluar, dan Navigasi Dasar (Fase 1)
1. Pengguna membuka Landing Page Sumoyaki.
2. Halaman menampilkan penjelasan aplikasi, tujuan, dan pilihan akses.
3. Admin memilih **Login Admin**, memasukkan kredensial, lalu masuk ke dashboard.
4. Sistem memvalidasi sesi; bila kredensial salah, muncul pesan error yang jelas tanpa detail teknis.
5. Setelah login, Admin melihat navigasi dasar: Dashboard, Catat Pesanan, Daftar Pesanan, Input Cepat dari Chat, dan Analisis.
6. Jika Admin membuka route Admin tanpa sesi valid, sistem mengarahkan kembali ke halaman login.
7. Pelanggan memilih **Masuk sebagai Pelanggan**, lalu diarahkan ke halaman pelacakan.
8. Halaman Login Admin juga menyediakan tautan menuju halaman pelacakan pelanggan, sehingga pelanggan dapat langsung membuka Customer Viewer tanpa harus kembali ke Landing Page.
9. Admin dapat memilih **Keluar Akun** untuk mengakhiri sesi.

### 4.2 Alur Admin Mencatat Pesanan Manual (Fase 2)
1. Admin login dan membuka **Catat Pesanan**.
2. Admin mengisi nama pelanggan, nomor WhatsApp, produk, ukuran isi per box, jumlah box, dan jadwal pemenuhan.
3. Admin menambahkan satu pilihan topping per baris item: Octopus, Keju, atau Campur; Campur tidak dirinci jumlah komponennya.
4. Admin memeriksa ringkasan pesanan.
5. Admin menyimpan pesanan.
6. Sistem memvalidasi data (frontend + Joi di backend); jika tidak valid, field bermasalah ditandai dan data tidak disimpan.
7. Sistem menyimpan pesanan, item, dan topping dalam satu transaksi lalu membuat kode pesanan unik.
8. Setelah kode pesanan terbentuk, Admin menyampaikan kode tersebut kepada pelanggan **secara manual melalui WhatsApp** miliknya sendiri; aplikasi tidak mengirim pesan otomatis (di luar ruang lingkup, C-15).
9. Pesanan baru muncul di daftar pesanan dengan status pembayaran yang dapat dilihat Admin pada area Dashboard Admin dan dapat dilihat pelanggan setelah verifikasi berhasil.

### 4.3 Alur Admin Mengelola Daftar, Pencarian, Filter, dan Edit Pesanan (Fase 3)
1. Admin membuka **Daftar Pesanan**.
2. Admin mencari berdasarkan nama pelanggan/kode pesanan atau memfilter berdasarkan status/tanggal pengantaran.
3. Admin membuka **Detail Pesanan** dan memeriksa produk, ukuran box, jumlah box, pilihan topping, dan jadwal.
4. Jika ada kesalahan, Admin memilih **Ubah Data Pesanan**, memperbaiki data, lalu menyimpan.
5. Sistem memperbarui pesanan yang sama tanpa membuat kode/pesanan baru.
6. Jika permintaan gagal (validasi/jaringan), Admin melihat pesan error dan data yang sudah diisi tidak hilang.

### 4.4 Alur Admin Mengelola Status Pesanan dan Pembayaran (Fase 4)
1. Admin membuka detail pesanan.
2. Admin mengubah status pesanan dari **DIPROSES** menjadi **SELESAI** setelah pesanan benar-benar tuntas, atau menjadi **DIBATALKAN** bila pesanan tidak dilanjutkan.
3. Admin memperbarui status pembayaran (Belum Dibayar/Lunas) secara terpisah.
4. Jika pesanan tidak dilanjutkan, Admin menandainya sebagai **Dibatalkan**.
5. Sistem mencatat perubahan status dan menampilkan kondisi terbaru pada detail pesanan.
6. Pesanan Dibatalkan tidak dihitung pada analisis permintaan di dashboard.

### 4.5 Alur Pelanggan Melacak Pesanan (Fase 5)
1. Pelanggan membuka halaman pengenalan aplikasi.
2. Pelanggan memilih **Masuk sebagai Pelanggan**.
3. Pelanggan memasukkan kode pesanan dan nomor WhatsApp.
4. Sistem memverifikasi kecocokan kedua informasi.
5. Jika berhasil, pelanggan melihat detail pesanan, jumlah box, pilihan topping, jadwal pemenuhan, status pesanan, dan status pembayaran secara baca-saja.
6. Jika gagal, sistem hanya menampilkan pesan verifikasi gagal yang generik (tanpa membedakan kode tidak ada atau nomor salah) dan tidak menampilkan detail pesanan apa pun.
7. Percobaan verifikasi gagal dibatasi (rate limiting) sesuai NFR-23; setelah melewati batas, sistem menolak sementara dengan pesan generik dan tidak memberi petunjuk keberadaan pesanan.

### 4.6 Alur Admin Input Cepat dari Chat (Fase 6)
1. Admin membuka **Input Cepat dari Chat**.
2. Admin menempelkan teks percakapan pesanan WhatsApp.
3. Sistem mengirim teks ke layanan AI melalui backend dengan kontrak internal 8.12 (prompt template + contoh few-shot).
4. Layanan AI mengembalikan draft terstruktur; backend memvalidasi struktur hasilnya.
5. Draft ditampilkan kepada Admin.
6. Bagian yang kosong, tidak jelas, atau ambigu ditandai sebagai informasi ragu.
7. Admin memeriksa dan mengoreksi draft, lalu mengonfirmasi hasil akhir.
8. Sistem memvalidasi data final dan menyimpan pesanan lewat service yang sama dengan input manual, lalu membuat kode pesanan unik; konfirmasi berulang tidak menghasilkan pesanan ganda.
9. Jika layanan AI gagal, timeout, atau kuota habis, sistem menampilkan pesan kegagalan dan Admin melanjutkan lewat formulir manual **Catat Pesanan** dengan teks yang sudah ditempel tetap tersedia.

### 4.7 Alur Admin Melihat Dashboard dan Analisis (Fase 7)
1. Admin login dan membuka dashboard (`/admin/dashboard`).
2. Sistem menampilkan kartu `Rekap Permintaan` (total pesanan aktif `Diproses + Selesai`, proporsi produk, dan proporsi topping dengan warna aksen `Octopus` `#1E3A8A` berlatar badge `#E8EEF7`) serta kartu `Status Pembayaran` (total pesanan operasional termasuk `Dibatalkan`, `Lunas`, dan `Belum Dibayar`).
3. Admin melihat tiga kartu ukuran porsi Takoyaki sejajar (`Kecil` `5 pcs / box`, `Sedang` `10 pcs / box`, `Besar` `15 pcs / box`).
4. Admin melihat grafik `Tren Permintaan Mingguan` (jumlah pesanan aktif per minggu, membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang`).
5. Admin melihat kartu khusus produk `Okonomiyaki` (`1 pcs / box` berisi pesanan aktif, jumlah box, total pcs, porsi dari total produk, serta rincian bar topping `Octopus`, `Keju`, `Campur`) yang menggantikan tampilan kombinasi topping.
6. Admin menerapkan filter **Bulan** (`month`) dan/atau **Tahun** (`year`) atau menekan tombol **Reset** (tanpa filter dropdown `Produk` dan `Topping`), sehingga seluruh kartu, bar rincian, dan grafik tren menyesuaikan secara bersamaan.
7. Jika tidak ada data yang sesuai filter, dashboard menampilkan informasi kosong yang jelas.
8. Sistem memastikan pesanan Dibatalkan tidak dihitung dalam analisis permintaan pada pilihan filter apa pun.
9. Jika komponen Data Science tidak tersedia, dashboard menampilkan pesan kegagalan yang informatif tanpa mengganggu fungsi lain.

---
## 5. Architecture

**Gambaran Sistem**
- **Frontend**: React + Vite + Tailwind CSS, responsif untuk Admin dan Pelanggan. Mengakses backend melalui REST API menggunakan Axios. Dideploy ke **Netlify**. Frontend tidak pernah mengakses database maupun provider GenAI secara langsung.
- **Backend**: Node.js + Express.js sebagai backend utama dan satu-satunya jalur penulisan pesanan. Menangani autentikasi Admin, validasi (Joi), manajemen pesanan dan status, verifikasi pelanggan, orkestrasi layanan AI, dan penyajian hasil analisis. Dideploy ke **Render**. Akses database melalui **Prisma ORM 7.x** (`Prisma Client` untuk query, `Prisma Migrate` untuk migrasi) dengan driver adapter `@prisma/adapter-pg` + `pg`.
- **Database**: PostgreSQL terkelola melalui **Supabase**, diakses backend memakai connection string dari environment variable. Skema bersifat konseptual dan belum final.
- **Internal AI Service**: Python + **FastAPI** yang dipanggil backend melalui kontrak internal 8.12 (GEN-01..GEN-03) dan memanggil **Google Gemini Developer API** dengan prompt template + few-shot prompting. Dideploy terpisah di Render. Layanan ini hanya menghasilkan draft dan penanda informasi ragu; tidak menyimpan pesanan, tidak menulis ke database pesanan, dan tidak diakses langsung oleh frontend. Kandidat model yang dievaluasi: `gemini-3.5-flash-lite` (utama) dan `gemini-2.5-flash-lite` (pembanding; penetapan final menunggu eksekusi live dengan `GEMINI_API_KEY`).
- **Komponen Data Science**: Python dengan Pandas dan NumPy yang membaca data PostgreSQL melalui kredensial **baca-saja** untuk pemeriksaan kualitas data, cleaning, penyeragaman produk dan pilihan topping, serta perhitungan ringkasan, rekap produk & topping, rincian ukuran porsi Takoyaki & kartu Okonomiyaki (`1 pcs / box`), serta tren permintaan mingguan. Hasil analisis dikonsumsi Dashboard Admin melalui API JSON (kontrak 8.13, DSC-01..DSC-03) dan divisualisasikan dengan Recharts.
- **Keamanan**: Area Admin dilindungi autentikasi pada level route dan endpoint. Pelanggan hanya memiliki akses baca-saja melalui verifikasi kode pesanan + nomor WhatsApp, dengan respons gagal generik dan pembatasan percobaan wajib (NFR-23). API key Gemini, password database, dan connection string hanya berada di environment server; tidak boleh disimpan di frontend atau repository publik.
- **Dokumentasi API**: dua dokumentasi Swagger/OpenAPI terpisah — API utama Express.js (API-01..API-19) dan API internal layanan GenAI (GEN-01..GEN-03) (FS-17, AI-18, INT-10).

**Keterbatasan Free Tier yang Perlu Diperhitungkan (bukan solusi produksi penuh)**
- **Supabase Free**: kapasitas database 500 MB; proyek dapat dijeda setelah satu minggu tidak aktif; backup otomatis tidak tersedia sehingga backup harus dilakukan manual dan disimpan aman. Kapasitas serta kebijakan paket diperiksa kembali sebelum penggunaan operasional.
- **Render Free**: web service tidur setelah 15 menit tanpa aktivitas dengan waktu startup ±1 menit; batas 750 free instance hours per workspace per bulan yang dipakai bersama layanan Free; filesystem lokal ephemeral sehingga file persisten tidak boleh mengandalkan penyimpanan lokal. Cold start wajib diuji sebelum demonstrasi; angka timeout tetap mengikuti keputusan tim (Q-28) dan tidak ditetapkan sepihak di PRD ini.

```mermaid
flowchart TB
  Admin[Admin/Pemilik] --> FE
  Customer[Pelanggan] --> FE
  FE[Frontend React + Vite + Tailwind + Axios<br/>Netlify]
  FE -->|"REST API /api/v1 (API-01..API-19)"| BE[Backend Express.js + Joi + Prisma ORM 7<br/>Render]
  BE -->|dokumentasi| SW[Swagger/OpenAPI]
  BE -->|"Prisma Client via @prisma/adapter-pg + pg"| DB[(PostgreSQL - Supabase managed)]
  BE -->|"kontrak internal 8.12 (GEN-01, Proposed)"| AIS[Internal AI Service Python + FastAPI<br/>Render - layanan terpisah]
  AIS -->|"server-side API call"| LLM[Google Gemini Developer API - Google AI Studio]
  DB -->|"baca-saja: kredensial khusus"| DS[Proses Data Science Python - TBD]
  DS -->|"hasil analisis (8.13, DSC-01, Proposed)"| BE
  BE -->|"API-16..API-19"| FE
  DS -.->|"tidak dipakai: Streamlit bukan jalur utama (Q-19)"| FE
  FE -.->|"dilarang memanggil langsung"| LLM
  FE -.->|"dilarang akses database"| DB
```

**Alur Ekstraksi AI dan Konfirmasi Pesanan**

```mermaid
sequenceDiagram
  participant A as Admin
  participant F as Frontend
  participant B as Backend API
  participant AI as Internal AI Service (FastAPI)
  participant L as Google Gemini Developer API
  participant D as PostgreSQL (Supabase)

  A->>F: Tempel teks chat WhatsApp
  F->>B: POST /api/v1/ai/extractions (API-11)
  B->>AI: POST /internal/v1/extractions (GEN-01 — 8.12, FastAPI di Render)
  AI->>L: Permintaan ekstraksi (prompt template + few-shot, Gemini Developer API)
  L-->>AI: Draft terstruktur
  AI-->>B: extraction + uncertain_fields + warnings + model_info
  B->>B: Validasi skema respons
  B-->>F: Tampilkan draft untuk review
  A->>F: Periksa, koreksi, dan konfirmasi
  F->>B: POST /api/v1/ai/extractions/{draftId}/confirm (API-14)
  B->>B: Validasi final_data + orderService.createOrder (idempoten)
  B->>D: Simpan order, item, dan topping (satu transaksi)
  D-->>B: Konfirmasi tersimpan
  B-->>F: Kode pesanan unik
  Note over F,AI: Jika AI gagal/timeout/kuota habis, Admin dialihkan ke formulir manual
```

**Alur Integrasi Data Science ke Dashboard**

```mermaid
flowchart LR
  DB[(PostgreSQL Supabase: orders, order_items<br/>akses baca-saja)] --> P[Proses Data Science Python + Pandas/NumPy]
  P --> Q[EDA & Pemeriksaan Kualitas Data]
  Q --> C[Cleaning, Preprocessing, Penyeragaman Produk/Topping]
  C --> X[Filter: kecualikan status DIBATALKAN]
  X --> AG[Agregasi & Analisis Deskriptif + Validasi]
  AG --> OUT[Hasil Analisis Terstruktur + metric_definitions]
  OUT --> INT{Integrasi diputuskan: API JSON (Q-19)}
  INT -->|"jalur utama"| API[Backend menyajikan API-16..API-19]
  INT -.->|"tidak dipakai (Q-19)"| VIS[Streamlit - tidak dipakai]
  API --> DASH[Dashboard Admin React]
  VIS --> DASH
```

**Prinsip Arsitektur**
- Penulisan data pesanan hanya melalui backend Express.js dan hanya untuk Admin, melalui satu business service internal (`orderService.createOrder`) yang dipakai API-04 dan API-14 (FS-15).
- **Pemisahan tanggung jawab backend**: Express.js = backend utama (autentikasi Admin, validasi Joi, manajemen pesanan, orkestrasi layanan); Prisma ORM = akses database, query, relasi, dan migrasi; Supabase = penyedia managed PostgreSQL saja (tanpa Supabase Auth/Edge Functions); FastAPI = internal AI service, bukan backend utama.
- **Validasi tetap di Joi**, bukan di Prisma: Prisma hanya mengelola akses data dan migrasi.
- Tidak ada akses langsung dari frontend ke database, ke provider GenAI, maupun ke Supabase; seluruh akses melewati Express.js.
- Kredensial (API key Gemini, connection string database, password) hanya berada di environment server dan tidak boleh masuk repository publik atau bundle frontend.
- Pelanggan tidak memiliki endpoint untuk mengubah data; verifikasi pelacakan selalu memberi respons gagal generik (BR-13, AC-31).
- AI tidak boleh langsung menyimpan pesanan; hasilnya selalu berupa draft yang wajib dikonfirmasi Admin, dan konfirmasi bersifat idempoten (AI-09, AC-30).
- Frontend tidak pernah memanggil provider AI atau endpoint internal antarlayanan; kredensial provider hanya di server (FS-16).
- Analisis Data Science mengecualikan pesanan berstatus Dibatalkan dan bersifat deskriptif (tanpa forecasting), dengan akses database baca-saja.
- Harga per box dan total harga berada di luar MVP sehingga tidak dihitung maupun disimpan (Q-01).
- Semua kontrak antarkomponen terdokumentasi: frontend–backend pada 8.2 s.d. 8.9, Express–layanan AI pada 8.12, Data Science–backend/dashboard pada 8.13. Kegagalan satu komponen tidak boleh memblokir fungsi inti.

**Pembagian Tanggung Jawab Tim**
- **Full-Stack**: Landing Page, Login Admin, navigasi dasar, CRUD pesanan, status pesanan/pembayaran, Customer Viewer, backend Express + Joi, klien Axios, dokumentasi Swagger/OpenAPI, dan pengujian autentikasi/validasi/konsistensi data.
- **Generative AI**: prompt template dan few-shot, preprocessing & pemeriksaan distribusi dataset, perbandingan minimal dua model/konfigurasi, eksperimen peningkatan performa, evaluasi dengan dataset dan metrik yang sama, dokumentasi kesalahan ekstraksi dan alasan pemilihan, penanganan input ambigu serta kegagalan/timeout/kuota, dan dukungan fallback manual.
- **Data Science**: eksplorasi dan pemeriksaan kualitas data, cleaning, penyeragaman produk/topping, Data Dictionary, analisis deskriptif (pesanan aktif, produk, ukuran porsi Takoyaki, kartu Okonomiyaki, topping, tren mingguan), filter dashboard (`month`, `year`), pengecualian pesanan Dibatalkan, validasi agregasi/visualisasi, dan penyediaan hasil analisis terstruktur untuk dashboard.
- Titik temu: kontrak API (8.2–8.13) dan skema data disepakati bersama; perubahan kontrak dicatat pada dokumentasi Swagger/OpenAPI.

---

## 6. Database Schema

Skema berikut bersifat konseptual untuk PostgreSQL dan **belum final**. Nama kolom dan tipe dapat disesuaikan saat implementasi, tetapi hubungan dan data utama harus tetap mendukung kebutuhan MVP. Field yang belum dikonfirmasi ditandai [TBD].

### 6.1 admin_users
| Field | Tipe | Kegunaan |
|---|---|---|
| id | UUID, PK | Identitas unik Admin. |
| name | VARCHAR | Nama Admin/pemilik. |
| email | VARCHAR, UNIQUE | Identitas login Admin. Dapat diganti username sesuai keputusan [TBD]. |
| password_hash | VARCHAR | Hash password Admin. |
| created_at | TIMESTAMP | Waktu akun dibuat. |
| updated_at | TIMESTAMP | Waktu akun diperbarui. |

### 6.2 orders
| Field | Tipe | Kegunaan |
|---|---|---|
| id | UUID, PK | Identitas unik pesanan. |
| order_code | VARCHAR, UNIQUE | Kode pesanan unik berformat `SMY-YYYYMMDD-XXXXXX` (enam karakter unik); keunikan dijaga unique constraint dan bentrok ditangani dengan percobaan ulang (FR-06, BR-03). Kode historis `SMY-001` sampai `SMY-948` (`docs/DATA_FINAL.xlsx`) tetap dapat dibaca untuk seeding/pengujian. |
| customer_name | VARCHAR | Nama pelanggan. |
| customer_whatsapp | VARCHAR | Nomor WhatsApp pelanggan untuk verifikasi dan komunikasi; format normalisasi [TBD]. |
| status | VARCHAR/ENUM | Status pesanan: DIPROSES, SELESAI, DIBATALKAN. Status awal pesanan baru adalah DIPROSES; SELESAI dan DIBATALKAN bersifat terminal (BR-04, BR-15). |
| payment_status | VARCHAR/ENUM | Status pembayaran: BELUM_DIBAYAR, LUNAS. Terpisah dari status pesanan. |
| fulfillment_date | DATE | Jadwal pemenuhan/pengantaran; **hanya tanggal** (Q-34). Penyebutan jam atau rentang waktu pada teks WhatsApp ditandai untuk pemeriksaan Admin dan tidak disimpan sebagai kolom terpisah. |
| source | VARCHAR | Sumber pesanan: MANUAL atau AI. Ditetapkan backend berdasarkan jalur endpoint (FS-15). |
| notes | TEXT, NULL | Catatan tambahan. |
| created_by_admin_id | UUID, FK | Admin yang mencatat pesanan. |
| created_at | TIMESTAMP | Waktu pesanan dibuat. |
| updated_at | TIMESTAMP | Waktu pesanan diperbarui. |

### 6.3 order_items
| Field | Tipe | Kegunaan |
|---|---|---|
| id | UUID, PK | Identitas unik item pesanan. |
| order_id | UUID, FK | Relasi ke pesanan. |
| product_type | VARCHAR/ENUM | Jenis produk: TAKOYAKI atau OKONOMIYAKI. |
| box_quantity | INTEGER | Jumlah box pada baris ini (harus > 0). Input Admin. |
| pieces_per_box | INTEGER | Isi setiap box: TAKOYAKI 5/10/15 pcs, OKONOMIYAKI 1 pcs. Input Admin, divalidasi terhadap `product_type` (BR-10). |
| qty_pcs | INTEGER (nilai turunan) | `box_quantity` x `pieces_per_box`. Dihitung sistem, bukan input Admin; tidak perlu disimpan redundan bila dapat dihitung konsisten (Q-05, DP-07). |
| topping_option | VARCHAR/ENUM | Pilihan topping per baris: OCTOPUS, KEJU, CAMPUR. Satu baris item hanya memuat satu pilihan. CAMPUR adalah label kombinasi (Octopus dan Keju) dengan komposisi acak dan dicatat sebagai satu pilihan; komponen tidak dirinci (Q-35, BR-09). |
| notes | TEXT, NULL | Catatan item. |
| created_at | TIMESTAMP | Waktu item dibuat. |

**Catatan 6.4**: tabel `order_item_toppings` (rincian varian dan jumlah per topping) **tidak dipakai pada MVP** karena komponen Campur tidak dicatat. Rincian pilihan digantikan oleh `order_items.topping_option`, dan satu baris `order_items` mewakili satu kombinasi produk + ukuran box + pilihan topping (Q-03). Tidak ada tabel pada database aktual yang dihapus karena implementasi belum dimulai (DP-06).

### 6.5 order_status_logs
| Field | Tipe | Kegunaan |
|---|---|---|
| id | UUID, PK | Identitas unik log perubahan. |
| order_id | UUID, FK | Pesanan yang berubah. |
| previous_status | VARCHAR | Status sebelum perubahan. |
| new_status | VARCHAR | Status setelah perubahan. |
| changed_by_admin_id | UUID, FK | Admin yang mengubah status. |
| changed_at | TIMESTAMP | Waktu perubahan. |
| notes | TEXT, NULL | Catatan perubahan. |

### 6.6 ai_extraction_drafts
| Field | Tipe | Kegunaan |
|---|---|---|
| id | UUID, PK | Identitas unik draft ekstraksi AI. |
| raw_text | TEXT | Teks chat WhatsApp yang ditempel Admin; kebutuhan simpan permanen dan masa retensi [TBD]. |
| raw_text_retention_until | TIMESTAMP, NULL | Batas retensi teks mentah untuk pembersihan otomatis; kebijakan [TBD]. |
| extracted_data | JSONB | Hasil ekstraksi terstruktur dari AI sesuai skema yang disepakati. |
| uncertain_fields | JSONB | Daftar field yang kosong/tidak lengkap/ambigu/ragu. |
| model_info | VARCHAR, NULL | Penanda model/konfigurasi AI yang dipakai untuk evaluasi dan audit [TBD]. |
| status | VARCHAR | Status draft: PENDING, CONFIRMED, DISCARDED. Perubahan `PENDING → CONFIRMED` dilakukan secara kondisional dalam satu transaksi agar konfirmasi ganda tidak membuat pesanan duplikat (FS-15). |
| confirmed_at | TIMESTAMP, NULL | Waktu draft dikonfirmasi menjadi pesanan (dasar audit konfirmasi ganda). |
| discarded_at | TIMESTAMP, NULL | Waktu draft ditandai dibuang Admin. |
| extraction_meta | JSONB, NULL | Metadata ekstraksi (provider/model, versi prompt, latency, warnings) untuk audit dan evaluasi; tidak memuat data pribadi berlebih [TBD]. |
| created_by_admin_id | UUID, FK | Admin yang membuat draft. |
| confirmed_order_id | UUID, FK, NULL | Pesanan yang terbentuk jika draft dikonfirmasi; diberi constraint unik [Proposed]. |
| created_at | TIMESTAMP | Waktu draft dibuat. |
| updated_at | TIMESTAMP | Waktu draft diperbarui. |

### 6.7 ER Diagram

```mermaid
erDiagram
  ADMIN_USERS ||--o{ ORDERS : membuat
  ADMIN_USERS ||--o{ ORDER_STATUS_LOGS : mengubah
  ADMIN_USERS ||--o{ AI_EXTRACTION_DRAFTS : membuat
  ORDERS ||--|{ ORDER_ITEMS : berisi
  ORDERS ||--o{ ORDER_STATUS_LOGS : memiliki_riwayat
  AI_EXTRACTION_DRAFTS ||--o| ORDERS : dikonfirmasi_menjadi

  ADMIN_USERS {
    uuid id PK
    varchar name
    varchar email UK
    varchar password_hash
    timestamp created_at
    timestamp updated_at
  }

  ORDERS {
    uuid id PK
    varchar order_code UK
    varchar customer_name
    varchar customer_whatsapp
    varchar status
    varchar payment_status
    date fulfillment_date
    varchar source
    text notes
    uuid created_by_admin_id FK
    timestamp created_at
    timestamp updated_at
  }

  ORDER_ITEMS {
    uuid id PK
    uuid order_id FK
    varchar product_type
    integer box_quantity
    integer pieces_per_box
    varchar topping_option "OCTOPUS | KEJU | CAMPUR"
    text notes
    timestamp created_at
  }

  ORDER_STATUS_LOGS {
    uuid id PK
    uuid order_id FK
    varchar previous_status
    varchar new_status
    uuid changed_by_admin_id FK
    timestamp changed_at
    text notes
  }

  AI_EXTRACTION_DRAFTS {
    uuid id PK
    text raw_text
    timestamp raw_text_retention_until "TBD"
    jsonb extracted_data
    jsonb uncertain_fields
    varchar model_info "TBD"
    varchar status
    timestamp confirmed_at
    timestamp discarded_at
    jsonb extraction_meta "TBD"
    uuid created_by_admin_id FK
    uuid confirmed_order_id FK
    timestamp created_at
    timestamp updated_at
  }
```

**Catatan Data**
- Satu pesanan dapat memiliki satu atau lebih `order_items`. Satu baris mewakili satu kombinasi produk + ukuran box + pilihan topping (Q-03); beberapa produk atau pilihan topping memakai beberapa baris.
- MVP tidak mencatat jumlah per komponen topping: `order_items.topping_option` menyimpan satu pilihan (OCTOPUS/KEJU/CAMPUR), dan untuk CAMPUR komposisi tidak dirinci (Q-05, Q-35).
- `fulfillment_date` hanya menyimpan tanggal (Q-34). Penyebutan jam/rentang waktu pada teks WhatsApp ditandai sebagai field ragu untuk diperiksa Admin dan tidak dikarang AI.
- `order_items` dikelola backend melalui Prisma ORM 7.x; migrasi struktur memakai `Prisma Migrate` dan koneksi ke Supabase PostgreSQL memakai driver adapter `@prisma/adapter-pg` + `pg`.
- Database PostgreSQL di-host di Supabase; backend mengaksesnya via connection string environment variable, sedangkan komponen Data Science memakai kredensial baca-saja. Frontend tidak mengakses database. Keterbatasan paket Free Supabase (500 MB, proyek bisa dijeda setelah 1 minggu tidak aktif, tanpa backup otomatis) dicatat pada Bagian 5; backup manual disimpan aman.
- **Kategori dataset vs struktur aplikasi**: dataset `docs/DATA_FINAL.xlsx` memuat kategori topping `Campur`, `Keju`, dan `Octopus` (tanpa Polos dan tanpa Sosis). Pada aplikasi, ketiganya menjadi nilai `order_items.topping_option`; Campur dicatat sebagai satu pilihan dan tidak dipecah menjadi Octopus dan Keju (Q-35, DS-04).
- **Fakta dataset (`docs/DATA_FINAL.xlsx`)** — rujukan dataset tunggal (menggantikan rujukan lama `DATA_REVISI_2.0`); versi dataset lain tidak boleh dicampur: 997 baris data pada sheet `Data_Pesanan`, 948 kode pesanan unik (`SMY-001` sampai `SMY-948`; 49 kode muncul pada lebih dari satu baris sehingga grain metrik harus ditentukan), Takoyaki 788 baris dan Okonomiyaki 209 baris, isi Takoyaki 5 pcs (178 baris), 10 pcs (548 baris), dan 15 pcs (62 baris), Okonomiyaki 1 pcs (209 baris), topping Campur 498 / Keju 317 / Octopus 182, status Selesai 949 baris (904 pesanan unik) dan Dibatalkan 48 baris (44 pesanan unik), sumber Data Primer UMKM 525 baris dan Data Sintetis (Dummy) 472 baris, rentang tanggal pesanan 2026-08-24 sampai 2026-11-07 (`tanggal_pengantaran` 2026-08-30 sampai 2026-11-08). Ukuran Okonomiyaki 1 pcs bersumber dari data historis (209 baris), bukan konfirmasi langsung pemilik.
- Analisis Data Science menggunakan data dari `orders` dan `order_items` (kolom `topping_option`, `box_quantity`, `pieces_per_box`), dengan mengecualikan `orders.status = DIBATALKAN` pada semua metrik permintaan (BR-14).
- Harga per box dan total harga berada di luar MVP sehingga tidak dihitung maupun disimpan (Q-01).
- `payment_status` tidak diturunkan otomatis dari `status`; keduanya diperbarui terpisah oleh Admin.
- Penyimpanan pesanan beserta item dan topping dilakukan dalam satu transaksi untuk menjaga konsistensi data.
- Data yang diekspor untuk Data Science/pengembangan harus disamarkan (nama dan nomor WhatsApp) setelah memperoleh izin UMKM [TBD].
- Draft AI hanya menyimpan data yang diperlukan untuk pemeriksaan Admin dan evaluasi: `raw_text`, `extracted_data`, `uncertain_fields`, `extraction_meta`; `extracted_data` memakai struktur yang sama dengan `order_items` (tanpa jumlah per komponen topping).
- Retensi `raw_text`: kebijakan **usulan 30 hari** (Q-12, Q-22, DP-05) dan belum final; bila disetujui, `raw_text_retention_until` diisi saat draft dibuat dan job pembersihan terjadwal menghapus atau menyamarkan teks setelah batas waktu.
- Constraint unik pada `confirmed_order_id` mencegah satu pesanan dirujuk dua draft; konfirmasi ganda ditolak pada level transaksi [Proposed] (FS-15, AC-30).
- Draft yang dikonfirmasi tetap dapat ditelusuri melalui `confirmed_order_id` dan `confirmed_at` untuk audit, tanpa menuliskan data pribadi ke log aplikasi (DP-09).

---

## 7. Tech Stack

| Lapisan | Teknologi | Status/Catatan |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Disepakati. |
| HTTP Client | Axios | Disepakati; modul API client terpusat. |
| Backend | Node.js + Express.js (REST API) | Disepakati. |
| Backend Validation | Joi | Disepakati; validasi body/params/query. |
| Database | PostgreSQL | Disepakati; dikelola sebagai managed database melalui **Supabase** (lihat baris Database Hosting). |
| Database Hosting | Supabase (managed PostgreSQL) | Dipilih. Supabase **hanya** dipakai sebagai penyedia PostgreSQL; tidak memakai Supabase Auth, Edge Functions, maupun akses langsung dari frontend. |
| Deployment frontend | Netlify | Disepakati. |
| Deployment backend | Render | Dipilih; dua layanan terpisah: backend Express.js dan Internal AI Service FastAPI. Paket Free untuk tahap prototipe selama keterbatasannya dapat diterima. |
| Dokumentasi API | Swagger/OpenAPI | Disepakati sebagai kebutuhan; **dua dokumen terpisah**: API utama Express.js (API-01..API-19) dan API internal layanan GenAI (GEN-01..GEN-03); tool pendukung [TBD] (FS-17, AI-18, INT-10). |
| Autentikasi Admin | Server-side session + cookie HttpOnly/Secure | Diputuskan (Q-07); token tidak disimpan di localStorage. |
| Layanan AI | Python + FastAPI | Dipilih. Menjadi **internal AI service** yang dipanggil Express.js melalui kontrak 8.12, bukan backend utama. |
| Generative AI | Google Gemini Developer API (Google AI Studio) | Dipilih sebagai provider. Kandidat model yang dibandingkan: `gemini-3.5-flash-lite` (utama) dan `gemini-2.5-flash-lite` (pembanding); penetapan model final menunggu hasil evaluasi live (AI-02, AI-03, AI-10, Q-08). |
| Data Science | Python + Pandas + NumPy | Diputuskan (Q-10, Q-20); akses database baca-saja. |
| Visualisasi Data Science | Recharts (React) | Diputuskan (Q-10, Q-19); data dari API JSON analitik. |
| ORM/Query Builder | Prisma ORM 7.x | Dipilih. Mengelola akses data, query, relasi, dan migrasi (`Prisma Migrate` + `Prisma Client`). Koneksi PostgreSQL memakai driver adapter `@prisma/adapter-pg` bersama `pg` sesuai kebutuhan Prisma ORM 7. Versi dependency utama dikunci pada major 7 mengikuti dokumentasi stabil tim; Prisma ORM 8 Release Candidate **tidak** dipakai sebagai dasar keputusan. |
| Testing | Vitest, React Testing Library, Supertest, Pytest, Playwright | Diputuskan (Q-21); skenario pengujian pada 2.10. |
| Monitoring/Logging | [TBD] | Belum ditetapkan. |

**Prinsip Teknologi**
- Teknologi yang **sudah diputuskan**: React + Vite + Tailwind CSS (frontend, Netlify), Axios, Node.js + Express.js (backend utama), Joi (validasi request), PostgreSQL terkelola di Supabase, Prisma ORM 7.x dengan driver adapter `@prisma/adapter-pg` + `pg`, Render sebagai hosting backend (Express.js dan FastAPI sebagai dua layanan), Python + FastAPI untuk internal AI service, serta Google Gemini Developer API sebagai provider GenAI.
- Teknologi yang **masih [TBD]**: monitoring/logging, model GenAI final (menunggu hasil evaluasi live `gemini-3.5-flash-lite` dan `gemini-2.5-flash-lite`), pilihan field login (email vs username), dan masa berlaku sesi Admin. Library Data Science (Pandas, NumPy), visualisasi (Recharts), testing tools, dan mekanisme autentikasi Admin sudah **diputuskan** (Q-07, Q-10, Q-19, Q-21).
- **Pembagian tanggung jawab**: Express.js = backend utama (autentikasi, validasi Joi, manajemen pesanan, orkestrasi); Prisma ORM = akses database, query, relasi, dan migrasi; Supabase = managed PostgreSQL saja (tanpa Supabase Auth, Edge Functions, atau akses langsung dari frontend); FastAPI = internal AI service yang dipanggil Express.js, bukan backend utama.
- Joi tetap menjadi satu-satunya validasi request API; Prisma tidak menggantikan Joi.
- Frontend dan backend berkomunikasi melalui REST API menggunakan Axios; backend memvalidasi setiap request dengan Joi.
- Kredensial (API key Gemini, connection string Supabase, password database) hanya disimpan di environment server dan tidak boleh masuk bundle frontend atau repository publik.
- AI digunakan sebagai alat bantu ekstraksi, bukan sumber kebenaran pesanan; keputusan akhir tetap pada Admin.
- Pelanggan tidak memiliki akses tulis ke data pesanan.
- Landing Page, Login Admin, dan Customer Viewer adalah fitur wajib MVP meskipun urutan implementasinya berada di fase awal bersama fondasi aplikasi.
- Pemilihan paket Free Supabase/Render adalah keputusan tahap prototipe, bukan pernyataan kesiapan produksi; keterbatasannya dicatat pada Bagian 5.
---

## 8. Lampiran — Kontrak API (Proposed)

Lampiran ini menjabarkan kontrak API konkret yang dirujuk oleh FS-06, NFR-17, AC-18, dan AC-21. Sebagian besar isinya berstatus **Proposed** dan wajib disepakati antaranggota tim sebelum implementasi, lalu dicatat pada dokumentasi Swagger/OpenAPI. Butir yang sudah **Diputuskan** (Q-07, Q-09, Q-10, Q-13, Q-19, Q-20, Q-21, Q-23, Q-25, Q-26, Q-31, Q-34, Q-35, Q-36) tidak lagi berstatus usulan, sedangkan provider GenAI diputuskan dan model finalnya masih [TBD, Q-08]. Bagian 8.1 sampai 8.11 adalah API utama Express.js (API-01..API-19); 8.12 dan 8.13 adalah kontrak internal antarlayanan (GEN-01..GEN-03, DSC-01..DSC-03).

Hal yang **sengaja tidak dikunci** (status [TBD]):
- Mekanisme autentikasi Admin **sudah diputuskan** (server-side session + cookie HttpOnly/Secure, Q-07); yang masih terbuka hanya pilihan field login dan masa berlaku sesi.
- **Model GenAI final** dan konfigurasi prompt; provider sudah ditetapkan Google Gemini Developer API (AI-10, Q-08).
- Metode integrasi hasil Data Science ke dashboard **sudah diputuskan** (API JSON + Recharts, Q-19/Q-20); yang masih terbuka hanya detail mekanisme dan jadwal refresh analitik.
- Harga per box dan total harga berada di luar MVP sehingga tidak dimasukkan ke kontrak mana pun (Q-01).

### 8.1 Konvensi Umum

| Aspek | Ketentuan | Label |
|---|---|---|
| Base path | `/api/v1` | Proposed |
| Format request/response | JSON (`Content-Type: application/json`) | Proposed |
| Envelope sukses | `{ "data": ... }` untuk objek, `{ "data": [...], "meta": { "page", "per_page", "total" } }` untuk daftar | Proposed |
| Envelope error | `{ "error": { "code": "STRING_CODE", "message": "pesan ramah pengguna", "details": [{ "field": "nama_field", "message": "..." }] } }` | Proposed (FS-14) |
| Autentikasi Admin | Server-side session dengan cookie HttpOnly dan Secure; token tidak disimpan di localStorage/sessionStorage (Q-07). Detail pilihan field login (email vs username) dan masa berlaku sesi masih [TBD] | Diputuskan (Q-07) |
| Akses publik | Hanya endpoint Login Admin dan pelacakan pesanan pelanggan yang dapat diakses tanpa sesi Admin | Proposed |
| Validasi | Semua request divalidasi Joi (body, params, query); gagal validasi → `422 VALIDATION_ERROR` | Proposed (NFR-15) |
| Idempotensi & timeout | Permintaan tulis tidak diulang otomatis oleh klien; timeout klien Axios ditetapkan tim | Proposed (FS-05) |
| Penghapusan pesanan | **Tidak disediakan** pada MVP; pembatalan dilakukan melalui perubahan status menjadi `DIBATALKAN` | Proposed (BR-04, BR-14) |
| Endpoint ubah pesanan oleh pelanggan | **Tidak disediakan**; pelanggan hanya baca-saja setelah verifikasi | Proposed (BR-02, BR-06) |
| Field harga | Harga **di luar MVP**: `price_per_box` dan `total_price` tidak disediakan pada kontrak mana pun (Q-01, BR-07). | Proposed |

### 8.2 Ringkasan Endpoint

| ID | Method | Path | Tujuan | Akses | Autentikasi | Label |
|---|---|---|---|---|---|---|
| API-01 | POST | `/api/v1/auth/login` | Login Admin | Publik | Tidak ada (endpoint penerbit sesi) | Proposed |
| API-02 | GET | `/api/v1/auth/me` | Cek sesi Admin aktif | Admin | Sesi Admin | Proposed |
| API-03 | POST | `/api/v1/auth/logout` | Logout Admin | Admin | Sesi Admin | Proposed |
| API-04 | POST | `/api/v1/orders` | Catat pesanan **manual** (satu-satunya jalur input manual) | Admin | Sesi Admin | Proposed |
| API-05 | GET | `/api/v1/orders` | Daftar pesanan + pencarian + filter status, tanggal, dan status pembayaran + paginasi (Q-25) | Admin | Sesi Admin | Proposed |
| API-06 | GET | `/api/v1/orders/{orderId}` | Detail pesanan lengkap (produk, topping, status) | Admin | Sesi Admin | Proposed |
| API-07 | PATCH | `/api/v1/orders/{orderId}` | Edit data pesanan tanpa membuat pesanan baru | Admin | Sesi Admin | Proposed |
| API-08 | PATCH | `/api/v1/orders/{orderId}/status` | Ubah status pesanan (termasuk pembatalan) | Admin | Sesi Admin | Proposed |
| API-09 | PATCH | `/api/v1/orders/{orderId}/payment-status` | Ubah status pembayaran (terpisah dari status pesanan) | Admin | Sesi Admin | Proposed |
| API-10 | POST | `/api/v1/public/order-tracking` | Verifikasi kode pesanan + nomor WhatsApp lalu tampilkan detail baca-saja (respons gagal selalu generik) | Pelanggan (publik) | Tanpa sesi; verifikasi berbasis kecocokan kode + nomor | Proposed |
| API-11 | POST | `/api/v1/ai/extractions` | Kirim teks chat, hasilkan draft pesanan | Admin | Sesi Admin | Proposed |
| API-12 | GET | `/api/v1/ai/extractions/{draftId}` | Ambil draft untuk diperiksa Admin | Admin | Sesi Admin | Proposed |
| API-13 | PATCH | `/api/v1/ai/extractions/{draftId}` | Simpan koreksi Admin atas draft | Admin | Sesi Admin | Proposed |
| API-14 | POST | `/api/v1/ai/extractions/{draftId}/confirm` | Konfirmasi draft AI → buat pesanan (memakai service internal yang sama dengan API-04, idempoten) | Admin | Sesi Admin | Proposed |
| API-15 | PATCH | `/api/v1/ai/extractions/{draftId}/discard` | Tandai draft dibuang (tidak jadi pesanan) | Admin | Sesi Admin | Proposed |
| API-16 | GET | `/api/v1/dashboard/summary` | Ringkasan jumlah pesanan per status **dan** per status pembayaran (indikator wajib, FR-30) | Admin | Sesi Admin | Proposed |
| API-17 | GET | `/api/v1/analytics/toppings` | Rekap frekuensi & jumlah box per pilihan topping (`OCTOPUS`, `KEJU`, `CAMPUR`) (definisi metrik di 8.8) | Admin | Sesi Admin | Proposed |
| API-18 | GET | `/api/v1/analytics/products` | Rekap produk (`TAKOYAKI`, `OKONOMIYAKI`), ukuran porsi Takoyaki (`5`/`10`/`15` pcs), & rincian kartu khusus Okonomiyaki (`1` pcs) | Admin | Sesi Admin | Proposed |
| API-19 | GET | `/api/v1/analytics/trends` | Tren permintaan **mingguan** (jumlah pesanan aktif per minggu) | Admin | Sesi Admin | Proposed |

**Catatan ringkasan**
- API-04 hanya untuk pencatatan **manual**; pesanan dari hasil AI hanya dibuat melalui API-14. Keduanya memakai satu business service internal yang sama untuk menyimpan pesanan (`orderService.createOrder`), sehingga aturan validasi, transaksi, dan pembuatan kode pesanan tidak diduplikasi (FS-15).
- `source` pesanan (`MANUAL`/`AI`) **ditetapkan backend** berdasarkan jalur endpoint yang dipakai, bukan dari nilai yang dikirim frontend.
- API-16 sampai API-19 adalah kontrak **permukaan respons** yang stabil untuk frontend. Sumber datanya diputuskan: proses Data Science (Pandas/NumPy) membaca database secara baca-saja, backend menyajikan hasilnya sebagai API JSON, dan dashboard memakai Recharts (Q-19, Q-20).
- Endpoint internal antarlayanan **bukan** bagian dari 19 endpoint utama: GenAI pada 8.12 (GEN-01..GEN-03) dan Data Science pada 8.13 (DSC-01..DSC-03). Frontend tidak boleh memanggilnya.
- Status pesanan dinyatakan eksplisit sebagai enum `DIPROSES | SELESAI | DIBATALKAN` sesuai BR-04; status awal pesanan baru adalah DIPROSES dan perubahan hanya DIPROSES ke SELESAI atau DIBATALKAN (BR-15).
- Tidak ada endpoint daftar pesanan untuk pelanggan, sesuai BR-06 dan BR-18.

### 8.3 Autentikasi Admin

**API-01 — POST `/api/v1/auth/login`** · Akses: publik · Label: Proposed (server-side session, Q-07)

- Tujuan: memverifikasi kredensial Admin dan membuat sesi.
- Request: `{ "email": "admin@sumoyaki.id", "password": "•••" }` (pilihan field login email atau username masih [TBD]).
- Response sukses `200`:
```json
{ "data": { "admin": { "id": "uuid", "name": "Pemilik Sumoyaki" } } }
```
(Sesi dibuat dan disimpan di server, lalu dikirim sebagai cookie `HttpOnly` dan `Secure`; token autentikasi tidak disimpan di localStorage/sessionStorage — Q-07.)
- Error: `400 BAD_REQUEST` body tidak lengkap/malformed; `401 INVALID_CREDENTIALS` kredensial salah; `422 VALIDATION_ERROR` format email/password tidak valid; `429 RATE_LIMITED` percobaan login berlebihan (Proposed); `500 INTERNAL_ERROR`.

**API-02 — GET `/api/v1/auth/me`** · Akses: Admin · Label: Proposed

- Tujuan: memastikan sesi masih berlaku (dipakai guard route frontend).
- Request: tanpa body.
- Response `200`: `{ "data": { "admin": { "id": "uuid", "name": "Pemilik Sumoyaki" } } }`
- Error: `401 UNAUTHENTICATED` sesi tidak ada/kedaluwarsa; `500 INTERNAL_ERROR`.

**API-03 — POST `/api/v1/auth/logout`** · Akses: Admin · Label: Proposed

- Tujuan: mengakhiri sesi Admin.
- Request: tanpa body.
- Response `200`: `{ "data": { "loggedOut": true } }`
- Error: `401 UNAUTHENTICATED`; `500 INTERNAL_ERROR`.
- Terkait: FR-02, AC-15.

### 8.4 Pesanan (Admin)

**API-04 — POST `/api/v1/orders`** · Akses: Admin · Label: Proposed

- Tujuan: menyimpan pesanan **manual** beserta item dan pilihan topping dalam satu transaksi melalui `orderService.createOrder`, lalu membuat kode pesanan unik.
- Request:
```json
{
  "customer_name": "Ibu Rina",
  "customer_whatsapp": "0812xxxxxxx",
  "fulfillment_date": "2025-01-20",
  "notes": "antar sore",
  "items": [
    {
      "product_type": "TAKOYAKI",
      "box_quantity": 2, "pieces_per_box": 10,
      "topping_option": "CAMPUR"
    }
  ]
}
```
- Response sukses `201`:
```json
{
  "data": {
    "id": "uuid",
    "order_code": "SMY-20250120-A1B2C3",
    "status": "DIPROSES",
    "payment_status": "BELUM_DIBAYAR",
    "customer_name": "Ibu Rina",
    "fulfillment_date": "2025-01-20",
    "created_at": "2025-01-19T10:00:00Z"
  }
}
```
- Error: `401 UNAUTHENTICATED`; `422 VALIDATION_ERROR` (field wajib kosong, `box_quantity` ≤ 0, `pieces_per_box` tidak sesuai produk, dan `product_type`/`topping_option` di luar enum; tidak ada validasi jumlah komponen topping); `409 ORDER_CODE_CONFLICT` kegagalan pembuatan kode unik setelah percobaan ulang; `500 INTERNAL_ERROR` termasuk kegagalan transaksi penyimpanan; `503 SERVICE_UNAVAILABLE` database tidak tersedia.
- Catatan: `source` **tidak** dikirim frontend; backend menetapkan `source = MANUAL` untuk endpoint ini (FS-15). Endpoint ini tidak menerima `draft_id` dan tidak boleh dipakai untuk menyimpan hasil ekstraksi AI. **Kompatibilitas kode historis**: dataset `docs/DATA_FINAL.xlsx` memakai kode `SMY-001` sampai `SMY-948`; kode tersebut tetap dapat dibaca dan dipakai untuk seeding atau pengujian, sedangkan pesanan baru selalu memakai format `SMY-YYYYMMDD-XXXXXX` (FR-06, BR-03).
- Terkait: FR-04, FR-05, FR-06, FS-08, FS-13, FS-15, TS-01, TS-02, TS-03.

**API-05 — GET `/api/v1/orders`** · Akses: Admin · Label: Proposed

- Tujuan: daftar pesanan dengan pencarian, filter, dan paginasi.
- Query: `q` (nama pelanggan atau kode pesanan), `status` (enum BR-04), `fulfillment_date_from`, `fulfillment_date_to`, `page`, `per_page` (batas atas [TBD]), `sort` (mis. `created_at:desc`).
- Query: `payment_status` (`BELUM_DIBAYAR|LUNAS`) — filter status pembayaran **tersedia** pada Daftar Pesanan (Q-25).
- Response `200`:
```json
{
  "data": [
    { "id": "uuid", "order_code": "SMY-20250120-A1B2C3", "customer_name": "Ibu Rina",
      "status": "DIPROSES", "payment_status": "BELUM_DIBAYAR", "fulfillment_date": "2025-01-20",
      "item_summary": "2 box Takoyaki (Campur)", "created_at": "2025-01-19T10:00:00Z" }
  ],
  "meta": { "page": 1, "per_page": 20, "total": 132 }
}
```
- Error: `401 UNAUTHENTICATED`; `422 VALIDATION_ERROR` nilai filter tidak valid (status di luar enum, rentang tanggal terbalik, `per_page` melebihi batas); `500 INTERNAL_ERROR`.
- Terkait: FR-07, FR-08, FR-09, AC-03, AC-04, TS-04.

**API-06 — GET `/api/v1/orders/{orderId}`** · Akses: Admin · Label: Proposed

- Tujuan: detail lengkap pesanan untuk halaman detail dan edit.
- Response `200`:
```json
{
  "data": {
    "id": "uuid", "order_code": "SMY-20250120-A1B2C3",
    "customer_name": "Ibu Rina", "customer_whatsapp": "0812xxxxxxx",
    "status": "DIPROSES", "payment_status": "BELUM_DIBAYAR",
    "fulfillment_date": "2025-01-20", "source": "MANUAL", "notes": "antar sore",
    "items": [
      { "id": "uuid", "product_type": "TAKOYAKI", "box_quantity": 2, "pieces_per_box": 10, "topping_option": "CAMPUR" }
    ],
    "status_logs": [
      { "previous_status": null, "new_status": "DIPROSES", "changed_at": "2025-01-19T10:00:00Z" }
    ]
  }
}
```
- Error: `401 UNAUTHENTICATED`; `404 ORDER_NOT_FOUND`; `500 INTERNAL_ERROR`.
- Terkait: FR-10, AC-02, TS-02.

**API-07 — PATCH `/api/v1/orders/{orderId}`** · Akses: Admin · Label: Proposed

- Tujuan: memperbaiki data pesanan tanpa membuat pesanan/kode baru. Body bersifat parsial.
- Request (contoh):
```json
{
  "customer_name": "Ibu Rina Wati",
  "fulfillment_date": "2025-01-21",
  "items": [
    { "product_type": "TAKOYAKI", "box_quantity": 3, "pieces_per_box": 10, "topping_option": "CAMPUR" }
  ]
}
```
- Response `200`: objek pesanan terbarui (struktur sama dengan API-06), `order_code` tidak berubah.
- Error: `401 UNAUTHENTICATED`; `404 ORDER_NOT_FOUND`; `409 ORDER_LOCKED` perubahan tidak diizinkan pada status tertentu (pesanan sudah DIBATALKAN dan bersifat terminal, BR-15); `422 VALIDATION_ERROR`; `500 INTERNAL_ERROR`.
- Catatan: perubahan status **tidak** dilakukan lewat endpoint ini (lihat API-08/API-09).
- Terkait: FR-11, AC-05, TS-04.

### 8.5 Status Pesanan dan Status Pembayaran

**API-08 — PATCH `/api/v1/orders/{orderId}/status`** · Akses: Admin · Label: Proposed

- Tujuan: mengubah status pesanan dan mencatat riwayat perubahan.
- Request: `{ "status": "DIBATALKAN", "notes": "pelanggan membatalkan" }`
- Response `200`:
```json
{ "data": { "id": "uuid", "order_code": "SMY-20250120-A1B2C3", "status": "DIBATALKAN",
  "payment_status": "BELUM_DIBAYAR", "updated_at": "2025-01-19T11:00:00Z" } }
```
- Error: `401 UNAUTHENTICATED`; `404 ORDER_NOT_FOUND`; `409 INVALID_STATUS_TRANSITION` transisi tidak diizinkan (hanya SELESAI ke DIBATALKAN, BR-15); `422 VALIDATION_ERROR` status di luar enum; `500 INTERNAL_ERROR`.
- Catatan: perubahan status pesanan **tidak** mengubah `payment_status` (BR-17, AC-19). Pembatalan dilakukan dengan `{ "status": "DIBATALKAN" }`; alasan pembatalan wajib/tidaknya [TBD].
- Terkait: FR-12, FR-14, AC-06, AC-07, AC-19, TS-04, TS-05.

**API-09 — PATCH `/api/v1/orders/{orderId}/payment-status`** · Akses: Admin · Label: Proposed

- Tujuan: mengubah status pembayaran secara terpisah dari status pesanan.
- Request: `{ "payment_status": "LUNAS" }`
- Response `200`: `{ "data": { "id": "uuid", "status": "SELESAI", "payment_status": "LUNAS", "updated_at": "..." } }`
- Error: `401 UNAUTHENTICATED`; `404 ORDER_NOT_FOUND`; `422 VALIDATION_ERROR` nilai di luar `BELUM_DIBAYAR|LUNAS`; `500 INTERNAL_ERROR`.
- Catatan kebijakan: status pembayaran **tetap dapat diubah** pada pesanan berstatus `DIBATALKAN`; tidak ada pengelolaan refund pada MVP (Q-26).
- Terkait: FR-13, BR-05, BR-17, AC-06, AC-19, TS-05.

### 8.6 Pelacakan Pesanan Pelanggan (Baca-saja)

**API-10 — POST `/api/v1/public/order-tracking`** · Akses: Pelanggan (publik) · Label: Proposed

- Tujuan: memverifikasi kode pesanan + nomor WhatsApp dan mengembalikan detail pesanan **baca-saja** dalam bentuk terbatas.
- Request: `{ "order_code": "SMY-20250120-A1B2C3", "customer_whatsapp": "0812xxxxxxx" }`
- Response sukses `200`:
```json
{
  "data": {
    "order_code": "SMY-20250120-A1B2C3",
    "customer_name": "Ibu ***",
    "status": "SELESAI",
    "payment_status": "BELUM_DIBAYAR",
    "fulfillment_date": "2025-01-20",
    "items": [
      { "product_type": "TAKOYAKI", "box_quantity": 2, "pieces_per_box": 10, "topping_option": "CAMPUR" }
    ]
  }
}
```
- Error: `400 BAD_REQUEST` body tidak lengkap; `401 TRACKING_VERIFICATION_FAILED` untuk **semua** kegagalan verifikasi (kode tidak ditemukan, nomor tidak cocok, atau kombinasi keduanya) dengan pesan generik yang identik, sehingga tidak membocorkan apakah kode pesanan atau nomor WhatsApp terdaftar (BR-13, NFR-03); `422 VALIDATION_ERROR` format kode/nomor tidak valid; `429 TOO_MANY_ATTEMPTS` **wajib** tersedia sebagai bagian keamanan MVP setelah batas percobaan terlampaui [NFR-23; angka batas dan jendela waktu TBD, Q-30]; `500 INTERNAL_ERROR` dengan pesan generik.
- Respons gagal **tidak memuat** objek `data` maupun rincian pesanan (nama, item, topping, status, jadwal); objek `data` hanya dikirim pada verifikasi yang berhasil.
- Pembatasan percobaan verifikasi **wajib untuk MVP** (bukan rekomendasi opsional) sesuai NFR-23: batasi jumlah percobaan gagal per alamat IP dan/atau per kode pesanan dalam jendela waktu tertentu, beri jeda/penundaan respons, dan catat percobaan gagal tanpa menyimpan nomor WhatsApp pada log (DP-09). Angka maksimum percobaan dan jendela waktu tetap [TBD] sampai disepakati tim (Q-30); pengujiannya wajib (AC-36, TS-27).
- Catatan desain: hanya `POST` (bukan `GET` dengan query string) agar nomor WhatsApp tidak tercatat pada URL/log akses [Proposed]. Endpoint ini **tidak** menerima operasi tulis apa pun (BR-02, BR-06, BR-18).
- Terkait: FR-20, FR-21, NFR-03, NFR-04, AC-10, AC-11, AC-31, TS-06, TS-22.

### 8.7 Input Cepat (Generative AI)

Catatan umum: provider GenAI **Google Gemini Developer API (Google AI Studio)**; model final menunggu evaluasi live `gemini-3.5-flash-lite` (default operasional) dan `gemini-2.5-flash-lite` (AI-10, Q-08); framework internal AI service **FastAPI** (Q-09). Backend Express.js tetap menjadi satu-satunya jalur yang menyimpan pesanan (AI-11, AI-09) dan memanggil layanan AI melalui kontrak internal 8.12. Layanan AI memanggil Gemini **hanya dari sisi server**; frontend tidak memegang API key. Data pribadi pelanggan tidak dikirim dalam bentuk asli saat memakai tier gratis (AI-12, DP-02, NFR-22).

**API-11 — POST `/api/v1/ai/extractions`** · Akses: Admin · Label: Proposed (provider & model TBD)

- Tujuan: mengirim teks chat WhatsApp ke layanan AI dan menyimpan hasil sebagai **draft** (bukan pesanan).
- Request: `{ "raw_text": "Halo kak, pesan takoyaki 2 box isi 10 campur, antar besok sore ya" }`
- Response sukses `201` (draft belum menjadi pesanan):
```json
{
  "data": {
    "draft_id": "uuid",
    "status": "PENDING",
    "extracted_data": {
      "customer_name": null,
      "customer_whatsapp": null,
      "fulfillment_date": "2025-01-20",
      "items": [
        { "product_type": "TAKOYAKI", "box_quantity": 2, "pieces_per_box": 10, "topping_option": "CAMPUR" }
      ]
    },
    "uncertain_fields": ["customer_name", "customer_whatsapp", "fulfillment_date.waktu"],
    "model_info": null
  }
}
```
- Error: `401 UNAUTHENTICATED`; `422 VALIDATION_ERROR` `raw_text` kosong/melebihi batas panjang [TBD]; `429 AI_QUOTA_EXCEEDED` kuota/rate limit provider habis; `502 AI_UPSTREAM_ERROR` provider mengembalikan error atau output di luar skema (AI-06); `503 AI_UNAVAILABLE` layanan AI mati/tidak dikonfigurasi; `504 AI_TIMEOUT` permintaan melebihi batas waktu; `500 INTERNAL_ERROR`.
- Perilaku fallback: pada `429`/`502`/`503`/`504`, frontend menampilkan pesan dan mengarahkan Admin ke formulir manual **tanpa menghapus `raw_text` yang sudah ditempel** (FR-28, AI-07, AI-08, TS-09).
- Terkait: FR-15, FR-16, FR-18, AI-01, AI-05, AI-06, INT-08, AC-08, TS-08.

**API-12 — GET `/api/v1/ai/extractions/{draftId}`** · Akses: Admin · Label: Proposed

- Tujuan: mengambil draft untuk diperiksa/dikoreksi.
- Response `200`: struktur sama dengan API-11 (termasuk `uncertain_fields`), status `PENDING|CONFIRMED|DISCARDED`.
- Error: `401 UNAUTHENTICATED`; `404 DRAFT_NOT_FOUND`; `500 INTERNAL_ERROR`.
- Terkait: FR-17, AC-08.

**API-13 — PATCH `/api/v1/ai/extractions/{draftId}`** · Akses: Admin · Label: Proposed

- Tujuan: menyimpan koreksi Admin atas `extracted_data` sebelum konfirmasi. Draft tetap **bukan** pesanan.
- Request: `{ "extracted_data": { "customer_name": "Ibu Rina", "...": "hasil koreksi Admin" } }`
- Response `200`: draft terbarui dengan `status: "PENDING"` dan `uncertain_fields` yang tersisa.
- Error: `401 UNAUTHENTICATED`; `404 DRAFT_NOT_FOUND`; `409 DRAFT_NOT_PENDING` draft sudah dikonfirmasi/dibuang; `422 VALIDATION_ERROR` skema data tidak sesuai; `500 INTERNAL_ERROR`.
- Terkait: FR-17, AI-09.

**API-14 — POST `/api/v1/ai/extractions/{draftId}/confirm`** · Akses: Admin · Label: Proposed

- Tujuan: mengonfirmasi draft hasil AI dan menyimpannya sebagai pesanan nyata melalui `orderService.createOrder` — service internal yang sama dengan API-04 (FS-15).
- Request (Proposed):
```json
{
  "final_data": {
    "customer_name": "Ibu Rina",
    "customer_whatsapp": "0812xxxxxxx",
    "fulfillment_date": "2025-01-20",
    "notes": "antar sore",
    "items": [
      { "product_type": "TAKOYAKI", "box_quantity": 2, "pieces_per_box": 10, "topping_option": "CAMPUR" }
    ]
  }
}
```
- Kelengkapan `final_data`: wajib memuat informasi pelanggan (nama, nomor WhatsApp), produk, `box_quantity`, `pieces_per_box`, dan `topping_option` (OCTOPUS/KEJU/CAMPUR). Jumlah per komponen topping **tidak** diminta pada MVP (Q-05, Q-35).
- Validasi sebelum pembuatan pesanan: Joi memvalidasi struktur dan nilai `final_data` **sebelum** transaksi dijalankan; bila ada field wajib yang masih kosong, tidak ada pesanan yang dibuat dan API mengembalikan `422` beserta `details` field yang kurang. `final_data` bersifat opsional bila Admin sudah menyimpan koreksi lewat API-13; backend memakai `extracted_data` terbaru pada draft.
- Pencegahan pesanan ganda [Proposed]: status draft diubah secara kondisional `PENDING → CONFIRMED` dalam satu transaksi, dan `confirmed_order_id` diberi constraint unik. Permintaan konfirmasi kedua untuk draft yang sama akan gagal dengan `409 DRAFT_ALREADY_CONFIRMED` dan **tidak** membuat pesanan baru; `draftId` berfungsi sebagai kunci idempoten alami.
- `source` pesanan ditetapkan backend sebagai `AI` berdasarkan jalur endpoint, bukan dari nilai yang dikirim frontend (FS-15).
- Response sukses `201`:
```json
{ "data": { "draft_id": "uuid", "status": "CONFIRMED",
  "order": { "id": "uuid", "order_code": "SMY-20250120-D4E5F6", "source": "AI",
             "status": "DIPROSES", "payment_status": "BELUM_DIBAYAR" } } }
```
- Error: `401 UNAUTHENTICATED`; `404 DRAFT_NOT_FOUND`; `409 DRAFT_ALREADY_CONFIRMED` konfirmasi ganda; `422 VALIDATION_ERROR` data final belum lengkap (field wajib pesanan masih kosong); `500 INTERNAL_ERROR` termasuk kegagalan transaksi; `503 SERVICE_UNAVAILABLE` database tidak tersedia.
- Catatan: tidak ada penyimpanan otomatis dari AI — pesanan hanya lahir di endpoint ini (BR-12, AI-09, AC-09); konfirmasi berulang tidak menghasilkan pesanan duplikat (AC-30, TS-21).
- Terkait: FR-19, BR-12, FS-15, AC-09, AC-30, TS-21.

**API-15 — PATCH `/api/v1/ai/extractions/{draftId}/discard`** · Akses: Admin · Label: Proposed

- Tujuan: menandai draft tidak dipakai (`DISCARDED`) tanpa menyimpan pesanan.
- Request: tanpa body (alasan opsional).
- Response `200`: `{ "data": { "draft_id": "uuid", "status": "DISCARDED" } }`
- Error: `401 UNAUTHENTICATED`; `404 DRAFT_NOT_FOUND`; `409 DRAFT_ALREADY_CONFIRMED`; `500 INTERNAL_ERROR`.

### 8.8 Dashboard dan Hasil Analisis Data Science

Sumber data endpoint analitik **diputuskan** (Q-19, Q-20): komponen Data Science (Python, Pandas, NumPy) mengolah data lewat akses database baca-saja, backend menyajikannya sebagai API JSON, dan Dashboard React memvisualisasikan grafik tren mingguan dengan Recharts (`AreaChart`) serta batang progres rekap memakai `div` Tailwind sesuai desain final `design/sumoyaki-ui.figcraft`.

**Filter Dashboard (diputuskan, Q-23)**: seluruh endpoint analitik Dashboard hanya menerima parameter filter **Bulan** (`month`: integer `1..12` atau kosong/`null` untuk `Semua`) dan **Tahun** (`year`: integer 4 digit, mis. `2026`, atau kosong/`null`) beserta aksi **Reset** di UI; filter dropdown `Produk` (`product_type`) dan `Topping` (`topping_option`) dihapus dari spesifikasi Dashboard (DS-14, Q-23).

**Token Warna Visual Topping (`design/sumoyaki-ui.figcraft`)**:
- `Octopus` (`OCTOPUS`): aksen Biru Navy (`#1E3A8A`) dengan latar badge `#E8EEF7`.
- `Keju` (`KEJU`): aksen kuning mustard (`#F4B63F`) dengan latar badge `#FFF1CC`.
- `Campur` (`CAMPUR`): aksen merah Sumoyaki (`#AE3024`) dengan latar badge `#FFE9D9`.

**Konsistensi respons analitik [Proposed]** — satu struktur untuk API-16..API-19 dan DSC-01..DSC-03:
- `data` hanya memuat seri/angka hasil analisis (mis. `by_status`, `products`, `takoyaki_portions`, `okonomiyaki`, `toppings`, `points`). Semua metadata diletakkan pada objek `meta`, tidak pernah di level `data`.
- `meta` berisi kunci tetap: `filters` (`{ "month": ..., "year": ... }` yang **benar-benar diterapkan**), `generated_at`, `empty` (boolean), `excluded_status` (`"DIBATALKAN"`), dan `metric_definitions` (definisi tiap metrik yang dikembalikan). Kunci tambahan hanya `message` saat `empty = true`.
- Hasil kosong selalu `200` dengan koleksi kosong, `meta.empty = true`, dan `meta.message` penjelas — bukan `404`/error.
- `meta.filters` wajib menggemakan `month` dan `year`, termasuk yang bernilai `null` bila tidak diterapkan (mis. `Bulan: Semua`), sehingga UI dan backend memakai interpretasi yang sama (DS-14, INT-07).
- Pesanan `DIBATALKAN` boleh muncul sebagai baris informasi operasional pada `by_status`, tetapi tidak dihitung pada metrik permintaan mana pun (`total_orders` analitik, `products`, `takoyaki_portions`, `okonomiyaki`, `toppings`, `trends`).
- Frekuensi pemesanan topping dibedakan dari jumlah box per pilihan topping; satuan/takaran yang belum dikonfirmasi tidak boleh diisi nilai tebakan, dan tidak ada field nominal harga (BR-07, BR-09, DP-07).
- Pengecualian pesanan `DIBATALKAN` berlaku pada semua metrik permintaan, termasuk saat filter `month` dan `year` dikombinasikan (DS-09, DS-15, AC-28).

**API-16 — GET `/api/v1/dashboard/summary`** · Akses: Admin · Label: Proposed (indikator wajib; sumber data diputuskan — Q-20)

- Query: `month` (`1..12`, opsional; kosong = semua bulan), `year` (`YYYY`, opsional) — sesuai desain final Dashboard tanpa filter `product_type` atau `topping_option` (Q-23).
- Response `200`:
```json
{ "data": {
    "total_orders": 128,
    "by_status": [ { "status": "DIPROSES", "count": 13 },
                   { "status": "SELESAI", "count": 115 },
                   { "status": "DIBATALKAN", "count": 4 } ],
    "by_payment_status": [ { "payment_status": "BELUM_DIBAYAR", "count": 15 },
                           { "payment_status": "LUNAS", "count": 117 } ] },
  "meta": {
    "filters": { "month": null, "year": 2026 },
    "generated_at": "2026-12-06T12:00:00Z",
    "empty": false,
    "excluded_status": "DIBATALKAN",
    "metric_definitions": {
      "total_orders": "jumlah pesanan aktif (DIPROSES + SELESAI) setelah filter, TIDAK termasuk pesanan DIBATALKAN (contoh: 128)",
      "by_status": "jumlah pesanan per status; baris DIBATALKAN (contoh: 4) hanya informasi operasional dan tidak masuk total_orders maupun metrik permintaan",
      "by_payment_status": "jumlah pesanan operasional per status pembayaran (Belum Dibayar/Lunas); pesanan DIBATALKAN tetap dihitung sehingga totalnya sama dengan jumlah by_status (Q-36)"
    } } }
```
- Angka contoh konsisten dan dapat dihitung ulang: `total_orders` = **128** adalah **metrik permintaan** yang mengecualikan 4 pesanan Dibatalkan; `by_status` berjumlah **132** (128 + 4) karena memuat baris DIBATALKAN sebagai informasi operasional; `by_payment_status` juga berjumlah **132** (15 Belum Dibayar + 117 Lunas) karena pesanan Dibatalkan tetap dihitung (Q-36). Dengan demikian **total pesanan operasional = 132** (128 non-Dibatalkan + 4 Dibatalkan), dan `total_orders` sengaja tidak menyamai angka tersebut karena berfungsi sebagai metrik permintaan (BR-14, DS-09).
- `by_payment_status` **wajib** sebagai indikator Dashboard Admin (FR-30, AC-12); status pembayaran juga tampil pada daftar/detail pesanan Admin dan pada Customer Viewer setelah verifikasi berhasil (FR-21).
- Catatan: baris `DIBATALKAN` pada `by_status` hanya informasi operasional; pesanan tersebut tidak dihitung pada metrik permintaan di API-17 sampai API-19 (BR-14, DS-09).
- Error: `401 UNAUTHENTICATED`; `422 VALIDATION_ERROR` filter `month`/`year` tidak valid; `502 ANALYTICS_UNAVAILABLE` komponen sumber analisis tidak dapat diakses; `500 INTERNAL_ERROR`.
- Terkait: FR-22, FR-30, AC-12, AC-35.

**API-17 — GET `/api/v1/analytics/toppings`** · Akses: Admin · Label: Proposed

- Query: `month` (`1..12`, opsional), `year` (`YYYY`, opsional) (DS-14, Q-23).
- Response `200`:
```json
{ "data": {
    "toppings": [ { "topping_option": "OCTOPUS", "topping_frequency": 92, "topping_box_count": 148, "share_pct": 43 },
                  { "topping_option": "KEJU", "topping_frequency": 71, "topping_box_count": 112, "share_pct": 33 },
                  { "topping_option": "CAMPUR", "topping_frequency": 51, "topping_box_count": 82, "share_pct": 24 } ] },
  "meta": {
    "filters": { "month": null, "year": 2026 },
    "generated_at": "2026-12-06T12:00:00Z",
    "empty": false,
    "excluded_status": "DIBATALKAN",
    "metric_definitions": {
      "topping_frequency": "jumlah kemunculan pilihan topping pada item pesanan aktif yang lolos filter",
      "topping_box_count": "jumlah box pada baris item dengan pilihan topping tersebut, bukan jumlah komponen topping",
      "share_pct": "persentase porsi pilihan topping terhadap total kemunculan topping aktif"
    } } }
```
- Definisi metrik: `topping_frequency` (frekuensi pemesanan) **berbeda** dari `topping_box_count` (jumlah box per pilihan topping); tampilan Kombinasi Topping pada Dashboard telah digantikan oleh kartu khusus produk **Okonomiyaki** pada `API-18` sesuai desain final `design/sumoyaki-ui.figcraft`. Satuan/takaran komponen topping tidak ditetapkan pada kontrak ini (BR-09, DP-07, Q-05).
- Error: `401 UNAUTHENTICATED`; `422 VALIDATION_ERROR` nilai `month`/`year` tidak valid; `502 ANALYTICS_UNAVAILABLE`; `500 INTERNAL_ERROR`.
- Terkait: FR-23, DS-08, DS-09, DS-11, AC-12, AC-20, TS-11.

**API-18 — GET `/api/v1/analytics/products`** · Akses: Admin · Label: Proposed

- Query: `month` (`1..12`, opsional), `year` (`YYYY`, opsional) (DS-14, Q-23).
- Tujuan: menyuplai proporsi produk pada kartu `Rekap Permintaan`, tiga kartu ukuran porsi **Takoyaki** (`Kecil` `5 pcs / box`, `Sedang` `10 pcs / box`, `Besar` `15 pcs / box`), serta kartu khusus produk **Okonomiyaki** (`1 pcs / box`, menggantikan Kombinasi Topping).
- Response `200`:
```json
{ "data": {
    "products": [
      { "product_type": "TAKOYAKI", "order_count": 168, "box_quantity": 344, "qty_pcs": 3160, "product_share_pct": 79 },
      { "product_type": "OKONOMIYAKI", "order_count": 46, "box_quantity": 68, "qty_pcs": 68, "product_share_pct": 21 }
    ],
    "takoyaki_portions": [
      { "label": "Kecil", "pieces_per_box": 5, "order_count": 52, "box_quantity": 118, "qty_pcs": 590, "takoyaki_share_pct": 31,
        "toppings": [ { "topping_option": "OCTOPUS", "count": 21 }, { "topping_option": "KEJU", "count": 18 }, { "topping_option": "CAMPUR", "count": 13 } ] },
      { "label": "Sedang", "pieces_per_box": 10, "order_count": 81, "box_quantity": 164, "qty_pcs": 1640, "takoyaki_share_pct": 48,
        "toppings": [ { "topping_option": "OCTOPUS", "count": 34 }, { "topping_option": "KEJU", "count": 27 }, { "topping_option": "CAMPUR", "count": 20 } ] },
      { "label": "Besar", "pieces_per_box": 15, "order_count": 35, "box_quantity": 62, "qty_pcs": 930, "takoyaki_share_pct": 21,
        "toppings": [ { "topping_option": "OCTOPUS", "count": 14 }, { "topping_option": "KEJU", "count": 11 }, { "topping_option": "CAMPUR", "count": 10 } ] }
    ],
    "okonomiyaki": {
      "label": "Okonomiyaki", "pieces_per_box": 1, "order_count": 46, "box_quantity": 68, "qty_pcs": 68, "product_share_pct": 21,
      "toppings": [ { "topping_option": "OCTOPUS", "count": 23 }, { "topping_option": "KEJU", "count": 15 }, { "topping_option": "CAMPUR", "count": 8 } ]
    } },
  "meta": {
    "filters": { "month": null, "year": 2026 },
    "generated_at": "2026-12-06T12:00:00Z",
    "empty": false,
    "excluded_status": "DIBATALKAN",
    "metric_definitions": {
      "order_count": "jumlah pesanan aktif yang memuat produk/ukuran porsi tersebut",
      "box_quantity": "jumlah box tercatat dari order_items aktif",
      "qty_pcs": "nilai turunan box_quantity * pieces_per_box",
      "takoyaki_share_pct": "persentase porsi ukuran box terhadap total pesanan Takoyaki aktif",
      "product_share_pct": "persentase porsi produk terhadap total pesanan produk aktif"
    } } }
```
- Error: `401 UNAUTHENTICATED`; `422 VALIDATION_ERROR`; `502 ANALYTICS_UNAVAILABLE`; `500 INTERNAL_ERROR`.
- Terkait: FR-23, FR-25, DS-08, DS-09, AC-12, AC-13, TS-11.

**API-19 — GET `/api/v1/analytics/trends`** · Akses: Admin · Label: Proposed

- Query: `month` (`1..12`, opsional), `year` (`YYYY`, opsional). Tren permintaan disajikan **mingguan** (`granularity: "week"`, Q-13) sebagai jumlah pesanan aktif per minggu untuk mengisi grafik `Tren Permintaan Mingguan` yang membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang`.
- Response `200`:
```json
{ "data": { "granularity": "week",
            "points": [ { "week_label": "Mgg 1", "date_range": "12–18 Okt 2026", "order_count": 9 },
                        { "week_label": "Mgg 8", "date_range": "30 Nov–6 Des 2026", "order_count": 14 } ] },
  "meta": {
    "filters": { "month": null, "year": 2026 },
    "generated_at": "2026-12-06T12:00:00Z",
    "empty": false,
    "excluded_status": "DIBATALKAN",
    "metric_definitions": { "order_count": "jumlah pesanan unik aktif per minggu setelah filter month/year" } } }
```
- Konsistensi: struktur `data` + `meta` (dengan `filters`, `generated_at`, `empty`, `excluded_status`, `metric_definitions`) wajib identik maknanya dengan API-16 sampai API-18 dan kontrak internal 8.13.
- Konsistensi: `filters`, `excluded_status`, dan `meta.empty` wajib sama maknanya dengan API-17/API-18 dan kontrak internal DSC-01.
- Error: `401 UNAUTHENTICATED`; `422 VALIDATION_ERROR` parameter `month`/`year` tidak valid; `502 ANALYTICS_UNAVAILABLE`; `500 INTERNAL_ERROR`.
- Catatan: hanya tren historis deskriptif; **tidak ada** endpoint forecasting/prediksi (BR-21, DS-13).
- Terkait: FR-24, DS-08, DS-09, DS-10, AC-13.

### 8.9 Katalog Kode Error

| HTTP | `error.code` | Kondisi | Dipakai pada |
|---|---|---|---|
| 400 | `BAD_REQUEST` | Body/format request tidak dapat diproses | API-01, API-10 |
| 401 | `UNAUTHENTICATED` | Sesi Admin tidak ada/kedaluwarsa | Semua endpoint Admin |
| 401 | `INVALID_CREDENTIALS` | Kredensial login salah | API-01 |
| 401 | `TRACKING_VERIFICATION_FAILED` | Semua kegagalan verifikasi pelacakan: kode tidak ditemukan, nomor tidak cocok, atau kombinasi keduanya (pesan generik identik, tanpa detail pesanan) | API-10 |
| 403 | `FORBIDDEN` | Peran tidak berhak atas resource (mis. akses lintas peran) | Endpoint Admin |
| 404 | `ORDER_NOT_FOUND` / `DRAFT_NOT_FOUND` | Resource tidak ditemukan | API-06, API-07, API-08, API-09, API-12 s.d. API-15 |
| 409 | `ORDER_CODE_CONFLICT` | Pembuatan kode pesanan unik gagal setelah percobaan ulang | API-04, API-14 |
| 409 | `INVALID_STATUS_TRANSITION` | Transisi status tidak diizinkan; hanya SELESAI ke DIBATALKAN (BR-15) | API-08 |
| 409 | `DRAFT_ALREADY_CONFIRMED` / `DRAFT_NOT_PENDING` | Draft sudah dikonfirmasi atau bukan `PENDING` | API-13, API-14, API-15 |
| 409 | `ORDER_LOCKED` | Perubahan data pesanan tidak diizinkan karena pesanan sudah DIBATALKAN (terminal, BR-15) | API-07 |
| 422 | `VALIDATION_ERROR` | Validasi Joi gagal pada body/params/query | Semua endpoint |
| 429 | `RATE_LIMITED` / `AI_QUOTA_EXCEEDED` / `TOO_MANY_ATTEMPTS` | Percobaan berlebihan (login/verifikasi pelacakan) atau kuota AI habis. `TOO_MANY_ATTEMPTS` pada API-10 bersifat **wajib** untuk MVP (NFR-23); angka batas TBD (Q-30) | API-01, API-10, API-11 |
| 500 | `INTERNAL_ERROR` | Kesalahan tak terduga pada server | Semua endpoint |
| 502 | `AI_UPSTREAM_ERROR` / `ANALYTICS_UNAVAILABLE` | Layanan AI mengembalikan error/keluaran di luar skema; sumber analisis tidak tersedia | API-11, API-16 s.d. API-19 |
| 503 | `AI_UNAVAILABLE` / `SERVICE_UNAVAILABLE` | Layanan AI atau database tidak tersedia | API-04, API-11, API-14 |
| 504 | `AI_TIMEOUT` | Permintaan ke layanan AI melebihi batas waktu | API-11 |
### 8.10 Pemetaan Kontrak API ke Fitur dan Requirement

| Fase/Fitur | Endpoint | Requirement utama |
|---|---|---|
| Fase 1 — Login & Halaman Depan | API-01, API-02, API-03 | FR-01, FR-02, FR-03, FR-26, FS-09, FS-11 |
| Fase 2 — Catat Pesanan | API-04 | FR-04, FR-05, FR-06, FS-08, FS-15, NFR-07 |
| Fase 3 — Daftar Pesanan | API-05, API-06, API-07 | FR-07 s.d. FR-11, FS-05, NFR-06 |
| Fase 4 — Kelola Status Pesanan | API-08, API-09 | FR-12, FR-13, FR-14, BR-17, NFR-09 |
| Fase 5 — Lacak Pesanan Pelanggan | API-10 | FR-20, FR-21, BR-13, FS-10, NFR-03, NFR-23, AC-31, AC-36 |
| Fase 6 — Input Cepat dari Chat | API-11 s.d. API-15; internal: GEN-01..GEN-03 (8.12) | FR-15 s.d. FR-19, FR-28, AI-01 s.d. AI-18, FS-15, FS-16, FS-17, INT-08, INT-10, AC-34 |
| Fase 7 — Dashboard & Analisis | API-16 s.d. API-19; internal: DSC-01..DSC-03 (8.13) | FR-22 s.d. FR-25, FR-30, DS-08 s.d. DS-16, INT-03, INT-04, INT-07, INT-09, AC-26, AC-27, AC-35 |
| Lintas fitur | Semua endpoint | FS-02 s.d. FS-07, FS-13, FS-14, NFR-15 s.d. NFR-19, TS-12, TS-14 |

### 8.11 Butir Kontrak yang Masih Perlu Persetujuan Tim

| Butir | Status |
|---|---|
| Mekanisme autentikasi Admin | **Diputuskan**: server-side session + cookie HttpOnly/Secure; token tidak di localStorage (Q-07) |
| Batas `per_page`, batas panjang `raw_text`, dan `limit` analisis | [TBD] |
| Perilaku `404` vs `401` untuk pelacakan pesanan yang tidak ditemukan (keputusan: hanya `401` generik, `404` dihapus dari API-10) | Proposed — dapat ditinjau ulang |
| Aturan transisi status | **Diputuskan tim**: hanya SELESAI ke DIBATALKAN dan DIBATALKAN bersifat terminal (BR-15); menunggu konfirmasi akhir pemilik UMKM (Q-06) |
| Struktur final `final_data` pada konfirmasi draft AI (usulan lengkap pada API-14) | Proposed — menunggu persetujuan tim |
| Sumber data endpoint analitik | **Diputuskan**: Python dengan akses database baca-saja, disajikan backend (Q-20) |
| Cara integrasi visualisasi Data Science | **Diputuskan**: API JSON + komponen grafik React/Recharts (Q-19) |
| Penamaan field final (`orderId` UUID vs `order_code` pada path Admin) | [TBD] |
| Skema kredensial/penyimpanan sesi dan masa berlaku sesi | [TBD] |
| Filter dashboard | **Diputuskan**: hanya filter Bulan (`month`) dan Tahun (`year`) beserta tombol Reset; tanpa filter dropdown Produk dan Topping (Q-23) |
| Teknik peningkatan performa AI | **Diputuskan**: prompt template, few-shot, konfigurasi model (Q-24) |
| Teknologi ORM | **Diputuskan** Prisma ORM 7.x + `@prisma/adapter-pg` + `pg` — AC-18 |
| Framework internal AI service | **Diputuskan** Python + FastAPI (Q-09) |
| Provider GenAI | **Diputuskan** Google Gemini Developer API via Google AI Studio; model final [TBD] (Q-08) |
| Filter status pembayaran pada daftar pesanan | **Diputuskan tersedia** (Q-25) |
| Ringkasan status pembayaran pada dashboard (indikator wajib; lihat FR-30 dan API-16) | **Diputuskan wajib** — AC-12; status pembayaran juga tampil pada daftar/detail Admin dan Customer Viewer |
| Perlakuan pesanan Dibatalkan pada metrik `by_payment_status` | **Diputuskan**: seluruh pesanan termasuk Dibatalkan dihitung (Q-36) |
| Pilihan topping operasional (Octopus, Keju, Campur) dan komposisi Campur | **Diputuskan**: Campur dicatat sebagai satu pilihan tanpa rincian komponen (Q-35) |
| Jadwal pemenuhan | **Diputuskan**: hanya tanggal (`fulfillment_date`); jam ditandai untuk Admin (Q-34) |
| Status pembayaran pada pesanan Dibatalkan | **Diputuskan**: masih dapat diperbarui; tanpa refund (Q-26) |
| Mekanisme idempotensi konfirmasi draft (kunci `draftId` + constraint unik `confirmed_order_id`) | Proposed — FS-15, AC-30 |
| Kontrak internal GenAI (8.12): timeout dan autentikasi antarlayanan (endpoint & framework FastAPI sudah ditetapkan) | Proposed/TBD — INT-08, Q-28, Q-29 |
| Kontrak internal Data Science (8.13): bentuk pertukaran data (API vs berkas), jadwal refresh | Proposed/TBD — INT-09, Q-19, Q-20 |
| Definisi metrik analitik | **Diputuskan**: frekuensi baris pilihan topping dan jumlah box per pilihan; bukan jumlah komponen (BR-09, Q-05) |

### 8.12 Kontrak Internal GenAI Service (Express.js ↔ Layanan AI) — Proposed

Bagian ini **berbeda** dari 19 endpoint utama API-01..API-19 pada 8.2. Endpoint di sini adalah kontrak **antarlayanan (internal)** antara backend Express.js dan Internal AI Service **Python + FastAPI** yang di-host terpisah di Render. Endpoint internal tidak diekspos ke frontend, tidak didokumentasikan sebagai API publik, dan tidak boleh dipanggil browser secara langsung.

**Tujuan komunikasi antarlayanan**
- Memisahkan tanggung jawab: Express.js menangani autentikasi Admin, validasi Joi, penyimpanan draft dan pesanan, audit, serta kebijakan retensi; layanan AI hanya menangani prompt template, few-shot prompting, pemanggilan provider Generative AI, dan pembentukan keluaran terstruktur.
- Menjaga kredensial provider hanya di sisi server (AI-11, FS-16); frontend tidak pernah menerima API key Gemini maupun memanggil provider.
- Menyediakan satu titik kontrak agar model AI dapat diganti tanpa mengubah kontrak frontend (AI-10); provider tetap Google Gemini Developer API melalui Google AI Studio.

**Ringkasan endpoint internal**

| ID | Method | Path | Tujuan | Akses | Label |
|---|---|---|---|---|---|
| GEN-01 | POST | `/internal/v1/extractions` | Mengubah teks percakapan menjadi hasil ekstraksi terstruktur + penanda field ragu | Internal (Express → layanan AI) | Proposed |
| GEN-02 | GET | `/internal/v1/health` | Pemeriksaan kesiapan layanan dan konektivitas provider | Internal | Proposed |
| GEN-03 | GET | `/internal/v1/models` | Daftar model/konfigurasi beserta versi prompt untuk audit dan reproduksi evaluasi | Internal | Proposed/TBD |

**GEN-01 — POST `/internal/v1/extractions`**

- Request (Proposed):
```json
{
  "request_id": "uuid-dari-express",
  "raw_text": "Halo kak, pesan takoyaki 2 box isi 10 campur, antar besok sore ya",
  "privacy_mode": "AS_IS | MASKED",
  "prompt_version": "tbd",
  "model_config_id": "tbd",
  "locale": "id-ID"
}
```
- Privasi request: `privacy_mode` menentukan apakah nama/nomor pelanggan dikirim apa adanya (diperlukan bila field tersebut harus diekstrak) atau sudah disamarkan. Mode default, aturan penyamaran, dan larangan penulisan `raw_text` ke log layanan AI masih [TBD] (DP-02, DP-09, Q-28). Pada tier gratis Gemini API, konten prompt dan respons dapat dipakai untuk peningkatan produk Google sesuai kebijakan penyedia; karena itu data pribadi pelanggan **tidak boleh** dikirim dalam bentuk asli — gunakan data sintetis atau tersamarkan (AI-12, DP-02, NFR-22).
- Response sukses `200` (Proposed):
```json
{
  "extraction": {
    "customer_name": null,
    "customer_whatsapp": null,
    "fulfillment_date": "2025-01-20",
    "items": [
      { "product_type": "TAKOYAKI", "box_quantity": 2, "pieces_per_box": 10, "topping_option": "CAMPUR" }
    ]
  },
  "uncertain_fields": ["customer_name", "customer_whatsapp", "fulfillment_date.waktu"],
  "missing_fields": ["customer_whatsapp"],
  "model_info": { "provider": "google-gemini-developer-api", "model": "gemini-3.5-flash-lite", "prompt_version": "v1.0.0-mvp" },
  "warnings": ["tanggal hanya menyebut besok sore, jam tidak disebutkan sehingga perlu diperiksa Admin"],
  "latency_ms": 1420
}
```
- Informasi yang belum ditemukan, tidak lengkap, atau ambigu wajib muncul pada `uncertain_fields` (dan/atau `missing_fields`) serta `warnings`; layanan AI tidak boleh mengisi nilai karangan (AI-05, AI-06, BR-11).
- Keluaran di luar skema diperlakukan sebagai kegagalan ekstraksi: Express tidak menyimpan draft valid dan Admin diarahkan ke formulir manual (AI-06, FS-04).

**Pemetaan kegagalan layanan AI ke respons backend**

| Kondisi layanan AI | Kode dari GEN-01 | Perlakuan Express (dipetakan ke API-11) |
|---|---|---|
| Input tidak valid (teks kosong/terlalu panjang) | `422 GEN_VALIDATION_ERROR` | `422 VALIDATION_ERROR` |
| Kuota/rate limit provider habis | `429 QUOTA_EXCEEDED` | `429 AI_QUOTA_EXCEEDED` + arahkan ke formulir manual |
| Provider error atau keluaran di luar skema | `502 PROVIDER_ERROR` | `502 AI_UPSTREAM_ERROR` |
| Layanan AI mati/tidak dikonfigurasi | `503 AI_UNAVAILABLE` | `503 AI_UNAVAILABLE` |
| Melebihi batas waktu | `504 AI_TIMEOUT` | `504 AI_TIMEOUT` |
| Kesalahan tak terduga | `500 INTERNAL_ERROR` | `500 INTERNAL_ERROR` |

- Batas waktu **usulan** (Q-28): Axios 90 detik, Express 75 detik, layanan AI 60 detik, provider Gemini 45 detik; dapat dikonfigurasi lewat environment dan wajib diuji. Penyamaran PII tetap wajib (AI-12, DP-02).
- Retry: maksimal satu percobaan ulang hanya untuk kegagalan koneksi/`5xx` sebelum batas waktu; tidak ada retry otomatis untuk `429`, dan retry tidak boleh menghasilkan penyimpanan pesanan ganda (FS-15).
- Autentikasi antarlayanan **usulan** (Q-29): shared secret dari environment variable dikirim melalui header pada koneksi HTTPS; final setelah diuji.
- Pemisahan tanggung jawab: Express = autentikasi Admin, validasi Joi, persistensi draft/pesanan melalui Prisma, audit, retensi, pemetaan error; layanan AI (FastAPI) = prompt & few-shot, pemanggilan Google Gemini Developer API, pembentukan JSON, penandaan field ragu, pelaporan `model_info` dan `latency_ms`.
- Endpoint internal tidak menyimpan pesanan dan tidak menulis ke database pesanan (AI-09, NFR-20).
- **Dokumentasi**: kontrak pada bagian ini wajib terdokumentasi sebagai Swagger/OpenAPI milik layanan GenAI (FastAPI, terpisah dari dokumentasi API utama Express.js), memuat endpoint, method, request, response, kode error, dan contoh penggunaan agar dapat dicoba pada pengujian integrasi (AI-18, FS-17, INT-10). Tool dokumentasi yang dipakai [TBD].

### 8.13 Kontrak Internal Data Science dan Integrasi Dashboard — Proposed

Bagian ini menjabarkan pertukaran data antara komponen Data Science, backend, dan Dashboard Admin. Jalur integrasi **telah diputuskan** (Q-19, Q-20): proses Python membaca database secara baca-saja, backend menyajikan hasilnya sebagai REST API JSON, dan Dashboard React memakai Recharts. Yang masih [TBD] hanya detail mekanisme dan jadwal refresh hasil analitik.

**Sumber data**
- Data dibaca dari PostgreSQL (`orders` dan `order_items`, memakai `topping_option`, `box_quantity`, serta `pieces_per_box`) melalui koneksi atau view **baca-saja**, lalu diolah dengan Pandas dan NumPy.
- Data untuk pengembangan/evaluasi wajib disamarkan dan hanya dipakai setelah izin UMKM (DP-01, DP-02, DP-03).
- Semua analisis permintaan mengecualikan `orders.status = 'DIBATALKAN'` (DS-09, BR-14, DP-08).

**Pilihan integrasi (diputuskan, Q-19)**

| Opsi | Alur | Kelebihan | Catatan |
|---|---|---|---|
| A. Agregasi dikonsumsi Dashboard React | PostgreSQL → proses Data Science → hasil agregasi (JSON/CSV) → Express menyajikan lewat API-16 s.d. API-19 → React merender chart | Satu pengalaman UI, styling konsisten, cocok dengan deployment Netlify | Perlu kontrak skema hasil analisis dan mekanisme refresh [TBD] |
| B. Visualisasi Streamlit atau pendekatan lain | PostgreSQL → Streamlit/aplikasi terpisah → ditampilkan/di-embed atau ditautkan dari Dashboard | Cepat untuk eksplorasi | Konsistensi autentikasi Admin, tampilan, dan deployment belum jelas; Streamlit masih dievaluasi [TBD] |

Opsi **A** ditetapkan sebagai jalur utama (API JSON + komponen grafik React/Recharts). Opsi B (Streamlit) tidak dipakai pada MVP (C-12, Q-19).

**Ringkasan kontrak hasil analisis (internal)**

| ID | Bentuk | Tujuan | Label |
|---|---|---|---|
| DSC-01 | `GET /internal/v1/analytics` atau berkas hasil dengan skema setara | Menyediakan agregat siap-saji untuk API-16 s.d. API-19 | Proposed/TBD |
| DSC-02 | `POST /internal/v1/analytics/refresh` atau proses batch terjadwal | Memicu/menjadwalkan pembaruan hasil analisis | Proposed/TBD |
| DSC-03 | `GET /internal/v1/analytics/metrics` atau bagian `metric_definitions` pada DSC-01 | Menyediakan definisi metrik dan satuan yang konsisten dengan Data Dictionary (DS-05) | Proposed/TBD |

**Parameter filter** (sama untuk DSC-01 dan API-16 s.d. API-19): hanya `month` dan `year` (tanpa filter `product_type` maupun `topping_option`, DS-14, DS-15, INT-07, Q-23). Filter yang diterima wajib digemakan pada `meta.filters` di respons agar UI dan backend memakai interpretasi yang sama.

**Struktur hasil analisis (Proposed)** — sama dengan kontrak API analitik pada 8.8: metadata hanya di `meta`.
```json
{
  "data": {
    "total_orders": 214,
    "by_status": [ { "status": "DIPROSES", "count": 19 }, { "status": "SELESAI", "count": 195 }, { "status": "DIBATALKAN", "count": 4 } ],
    "by_payment_status": [ { "payment_status": "BELUM_DIBAYAR", "count": 37 }, { "payment_status": "LUNAS", "count": 181 } ],
    "products": [ { "product_type": "TAKOYAKI", "order_count": 168, "box_quantity": 344, "qty_pcs": 3160, "product_share_pct": 79 },
                  { "product_type": "OKONOMIYAKI", "order_count": 46, "box_quantity": 68, "qty_pcs": 68, "product_share_pct": 21 } ],
    "takoyaki_portions": [ { "label": "Kecil", "pieces_per_box": 5, "order_count": 52, "box_quantity": 118, "qty_pcs": 590, "takoyaki_share_pct": 31,
                             "toppings": [ { "topping_option": "OCTOPUS", "count": 21 }, { "topping_option": "KEJU", "count": 18 }, { "topping_option": "CAMPUR", "count": 13 } ] } ],
    "okonomiyaki": { "label": "Okonomiyaki", "pieces_per_box": 1, "order_count": 46, "box_quantity": 68, "qty_pcs": 68, "product_share_pct": 21,
                     "toppings": [ { "topping_option": "OCTOPUS", "count": 23 }, { "topping_option": "KEJU", "count": 15 }, { "topping_option": "CAMPUR", "count": 8 } ] },
    "toppings": [ { "topping_option": "OCTOPUS", "topping_frequency": 92, "topping_box_count": 148, "share_pct": 43 } ],
    "trends": [ { "week_label": "Mgg 8", "date_range": "30 Nov–6 Des 2026", "order_count": 14 } ]
  },
  "meta": {
    "filters": { "month": null, "year": 2026 },
    "generated_at": "2026-12-06T12:00:00Z",
    "empty": false,
    "excluded_status": "DIBATALKAN",
    "metric_definitions": {
      "total_orders": "jumlah pesanan aktif (DIPROSES + SELESAI) setelah filter, tanpa pesanan DIBATALKAN (contoh: 214)",
      "by_status": "jumlah pesanan per status; DIBATALKAN hanya informasi operasional",
      "by_payment_status": "jumlah pesanan operasional per status pembayaran; pesanan DIBATALKAN tetap dihitung (Q-36)",
      "box_quantity": "jumlah box tercatat dari order_items aktif",
      "qty_pcs": "nilai turunan box_quantity * pieces_per_box",
      "topping_frequency": "jumlah kemunculan topping pada item pesanan aktif",
      "topping_box_count": "jumlah box pada baris item dengan pilihan topping tersebut, bukan jumlah komponen topping"
    }
  }
}
```

**Ketentuan konsistensi**
- Definisi metrik dan satuan mengikuti satu sumber: Data Dictionary (DS-05). Perbedaan istilah antara backend, Data Science, dan UI tidak diizinkan tanpa pembaruan Data Dictionary.
- Frekuensi pemesanan topping (`topping_frequency`) dibedakan dari jumlah box per pilihan topping (`topping_box_count`); satuan/takaran yang belum dikonfirmasi tidak boleh ditebak (BR-09, DP-07).
- Hasil kosong dikembalikan sebagai `200` dengan koleksi kosong, `meta.empty = true`, dan `meta.message`, bukan error (DS-15, AC-27).
- Struktur respons internal DSC-01 wajib identik dengan API-16..API-19 (`data` untuk seri angka, `meta` untuk `filters`/`generated_at`/`empty`/`excluded_status`/`metric_definitions`), sehingga backend dapat meneruskan hasil tanpa menata ulang field.
- Validasi agregasi (uji silang total, konsistensi filter, kategori kosong) dilakukan sebelum hasil dipublikasikan (DS-10, TS-11, TS-19).
- Jika sumber analisis tidak tersedia, backend mengembalikan `502 ANALYTICS_UNAVAILABLE` tanpa mengganggu fungsi inti aplikasi (INT-06).

---

## 9. Dokumentasi dan Project Deliverables

Bagian ini menjabarkan hasil kerja yang **harus disiapkan** selama pengembangan dan menjelang pengumpulan, mengacu pada Project Plan A26-CS270. Tidak ada butir di bawah ini yang sudah selesai; statusnya adalah kebutuhan deliverables, bukan klaim hasil.

| ID | Deliverable | Isi minimum | Status |
|---|---|---|---|
| DEL-01 | Prototipe aplikasi web responsif | Landing Page, Login Admin, Dashboard Admin, manajemen pesanan, halaman Pelanggan (Viewer) untuk pelacakan | Belum dikerjakan |
| DEL-02 | Backend, database, dan REST API | Express.js + Joi + Prisma ORM 7.x, PostgreSQL di Supabase, API-01..API-19, validasi dan error handling, migrasi via Prisma Migrate | Belum dikerjakan |
| DEL-03 | Fitur Input Cepat GenAI | Ekstraksi teks WhatsApp menjadi draft terstruktur + konfirmasi Admin + fallback manual | Belum dikerjakan |
| DEL-04 | Hasil perbandingan dan evaluasi minimal dua model/konfigurasi GenAI | Tabel perbandingan, metrik sama, dataset pengujian sama, analisis kesalahan, alasan pemilihan (AI-02 s.d. AI-04, AI-16, AI-17) | Belum dikerjakan |
| DEL-05 | Layanan GenAI dan dokumentasi API | Python + FastAPI di Render, memanggil Google Gemini Developer API, dengan Swagger/OpenAPI layanan GenAI terpisah dari API utama (AI-18, FS-17, 8.12) | Belum dikerjakan |
| DEL-06 | Hasil pengolahan dan analisis Data Science | Cleaning, penyeragaman produk dan pilihan topping (Octopus/Keju/Campur), agregasi rekap produk & topping, rincian ukuran porsi Takoyaki & kartu Okonomiyaki (`1 pcs / box`), serta tren permintaan mingguan dengan Pandas/NumPy (DS-05, DS-08, Q-10, Q-13) | Belum dikerjakan |
| DEL-07 | Dataset tersamarkan atau disintesis | Data primer berizin dan tersamarkan, atau dataset sintetis/publik dengan sumber dan keterbatasan (DP-01 s.d. DP-04) | Belum dikerjakan |
| DEL-08 | Data Dictionary | Struktur, atribut, dan definisi metrik/satuan (DS-05, 8.13) | Belum dikerjakan |
| DEL-09 | Dokumentasi pengujian fungsional dan integrasi | Laporan hasil aktual TS-01 s.d. TS-27 | Belum dikerjakan |
| DEL-10 | README proyek | Cara menjalankan, variabel environment, tautan kedua dokumentasi API, struktur folder | Belum dikerjakan |
| DEL-11 | Dokumentasi teknis dan panduan penggunaan | Arsitektur, kontrak, alur, panduan Admin dan Pelanggan | Belum dikerjakan |
| DEL-12 | Demonstrasi prototipe kepada UMKM dan dokumentasi feedback | Jadwal demo, catatan masukan PIC dan tindak lanjutnya, bila pemilik bersedia berpartisipasi | Belum dikerjakan |

**Ketentuan**
- Setiap deliverable harus dapat ditunjukkan buktinya (berkas, repositori, atau laporan), bukan hanya dinyatakan.
- Deliverable yang masih menunggu keputusan hanya untuk komponen yang belum ditetapkan: model GenAI final, monitoring/logging, serta detail teknis dokumentasi. Library Data Science (Pandas, NumPy), visualisasi (Recharts), testing tools (Vitest, React Testing Library, Supertest, Pytest, Playwright), dan autentikasi Admin (server-side session + cookie HttpOnly/Secure) sudah **diputuskan** (Q-07, Q-10, Q-19, Q-21).
- Hasil pengujian pada DEL-09 dilaporkan apa adanya, termasuk kegagalan atau skenario yang belum tercakup.

---

## 10. Catatan Konsistensi Internal

- **Penomoran ID**: G-01..G-07, FR-01..FR-30, NFR-01..NFR-23, BR-01..BR-21, AC-01..AC-37, C-01..C-16, D-01..D-10, R-01..R-18, A-01..A-08, Q-01..Q-36, FS-01..FS-17, AI-01..AI-18, DS-01..DS-16, INT-01..INT-10, DP-01..DP-09, TS-01..TS-27, API-01..API-19, GEN-01..GEN-03, DSC-01..DSC-03, DEL-01..DEL-12 — masing-masing unik dan berurutan tanpa nomor terlewat. ID baru pada revisi audit Project Plan: AI-16..AI-18, DS-16, NFR-23, FS-17, INT-10, C-15..C-16, R-12..R-18, Q-31..Q-36, FR-30, AC-32..AC-37, TS-23..TS-27, DEL-01..DEL-12.
- **Rujukan silang**: setiap AC merujuk FR/NFR/BR/AI/DS/INT/C yang ada; TS-01..TS-27 merujuk FR/FS/AI/DS/INT/DP/NFR/BR/AC yang ada; FS, AI, DS, INT, dan DP tidak menduplikasi requirement fungsional, melainkan menjabarkan cara memenuhinya.
- **Protokol dataset GenAI**: AI-16 dan AI-17 menetapkan tiga peran dataset (development/training, validation, pengujian final held-out); AI-15 dan TS-17 hanya memakai development/validation, sedangkan TS-10 dan TS-24 melakukan evaluasi akhir pada held-out test. Tidak ada lagi pernyataan yang memakai dataset pengujian final untuk tuning atau eksperimen berulang (C-16, AC-25, AC-32, AC-33).
- **Struktur respons analitik seragam**: API-16..API-19 dan DSC-01 memakai pola `data` (seri angka) + `meta` (`filters`, `generated_at`, `empty`, `excluded_status`, `metric_definitions`); `meta.filters` hanya menggemakan `month` dan `year` yang diterapkan sesuai desain final Dashboard (DS-14, DS-16, INT-07, Q-23).
- **Ringkasan status pembayaran** kini wajib sebagai indikator Dashboard Admin (FR-30, AC-12, API-16 `by_payment_status`) dan dipisahkan dari sekadar tampilan status pada daftar/detail pesanan serta Customer Viewer (FR-21).
- **Jadwal pemenuhan**: FR-04, AI-05/AI-06, skema 6.2, API-04/API-07/API-10/API-14, dan User Flow memakai `fulfillment_date` (tanggal) yang sama; penyebutan jam atau rentang waktu pada teks WhatsApp ditandai untuk pemeriksaan Admin dan tidak dikarang AI (Q-34, Diputuskan).
- **Penyelarasan Dashboard (`design/sumoyaki-ui.figcraft`)**: filter Dashboard hanya menyediakan **Bulan** (`month`) dan **Tahun** (`year`) beserta tombol **Reset** tanpa filter dropdown `Produk` dan `Topping` (DS-14, Q-23); kartu khusus produk **Okonomiyaki** (`1 pcs / box`) menggantikan tampilan Kombinasi Topping dan sejajar struktur metriknya dengan kartu ukuran porsi Takoyaki (`Kecil` 5, `Sedang` 10, `Besar` 15 pcs/box) (FR-25, DS-16); grafik **Tren Permintaan Mingguan** menghitung pesanan aktif per minggu dan membentang 2 kolom di bawah kartu `Kecil` dan `Sedang` (Q-13, DS-15); serta token warna aksen topping `Octopus` memakai Biru Navy (`#1E3A8A`) dengan latar badge `#E8EEF7`.
- **Pilihan topping (revisi v1.0)**: pilihan operasional hanya Octopus, Keju, dan Campur; Polos dan Sosis dihapus dari enum, validasi, contoh API, dan prompt. Kolom tunggal `order_items.topping_option` menggantikan `topping_mode` dan `topping_type`; tabel `order_item_toppings` tidak dipakai pada MVP. Campur dicatat sebagai satu pilihan tanpa jumlah komponen (Q-04, Q-05, Q-35).
- **Konsistensi angka API-16**: `total_orders` = 128 sebagai metrik permintaan (13 DIPROSES + 115 SELESAI, mengecualikan 4 pesanan Dibatalkan), `by_status` berjumlah 132 (13 + 115 + 4) dengan baris DIBATALKAN sebagai informasi operasional, dan `by_payment_status` juga 132 (15 + 117) karena **pesanan Dibatalkan tetap dihitung** (Q-36, Diputuskan); status pembayaran pada pesanan Dibatalkan masih dapat diperbarui tanpa refund (Q-26, Diputuskan).
- **Tidak ada kontradiksi fitur wajib**: FR-01, FR-02, FR-03 tetap berprioritas Medium sesuai dokumen awal, namun Overview, 2.1 (catatan), Fase 1, dan Tech Stack menyatakan ketiganya wajib MVP dan dikerjakan paling awal.
- **Urutan fase** pada 3 Core Features selaras dengan 4 User Flow, 5 Architecture, dan pemetaan API di 8.10.
- **Satu jalur penyimpanan pesanan**: API-04 dan API-14 memakai `orderService.createOrder` (FS-15); `source` ditetapkan backend; konfirmasi berulang ditolak pada level transaksi (AC-30, TS-21) dan konsisten dengan skema 6.6 serta diagram sekuens pada Bagian 5.
- **Status pesanan/pembayaran** konsisten terpisah pada BR-04/BR-05/BR-17, FR-12/FR-13, API-08/API-09, dan skema 6.2. Kebijakan pembayaran pada pesanan Dibatalkan tetap TBD (Q-26).
- **Pelacakan pelanggan** selalu baca-saja dengan respons gagal generik (BR-13, NFR-03, API-10, AC-31, TS-22); tidak ada endpoint daftar atau ubah pesanan untuk pelanggan.
- **Pengecualian Dibatalkan** konsisten pada BR-14, FR-14, FR-25, DS-09, DS-15, DP-08, AC-07/AC-20/AC-28, serta API-17 s.d. API-19 dan DSC-01.
- **Definisi metrik analitik** tunggal antara 8.8 dan 8.13: `topping_frequency` (frekuensi baris pilihan) dan `topping_box_count` (jumlah box per pilihan), tanpa menghitung komponen topping.
- **Pemisahan kontrak**: 19 endpoint frontend (API-01..API-19) dipisahkan dari kontrak internal GenAI (GEN-01..GEN-03, 8.12) dan Data Science (DSC-01..DSC-03, 8.13); frontend tidak boleh memanggil endpoint internal atau provider AI langsung (FS-16, INT-08, INT-09). Istilah yang dipakai konsisten: "endpoint utama/API frontend" untuk API-01..API-19, "kontrak internal antarlayanan" untuk GEN dan DSC.
- **Katalog error bersih**: kode `ORDER_CANCELLED` tidak lagi dipakai karena API-09 tidak menetapkan larangan perubahan pembayaran pada pesanan Dibatalkan (kebijakan TBD, Q-26); katalog 8.9 hanya memuat kode yang benar-benar dirujuk kontrak API yang berlaku, yaitu `ORDER_LOCKED` untuk API-07.
- **Cakupan rujukan**: seluruh BR dirujuk oleh minimal satu AC, TS, atau endpoint; BR-03 (kode pesanan unik), BR-10 (ukuran box per produk), BR-16 (larangan fitur di luar MVP), dan BR-21 (tanpa forecasting) terjaga.
- **Larangan di luar MVP** dipatuhi: tidak ada endpoint penghapusan pesanan, tidak ada endpoint tulis untuk pelanggan, tidak ada endpoint forecasting/prediksi, tidak ada harga yang diformalkan, serta tidak ada RAG maupun klasifikasi intent (C-13, AC-29).
- **Butir TBD/Proposed** tidak diperlakukan sebagai keputusan final dan ditandai pada Requirement, Architecture, skema database, Tech Stack, serta lampiran API (8.11).
- **Hasil audit Project Plan (Markdown)**: ruang lingkup MVP, fitur wajib, out of scope, deliverables, DoD, pembagian tugas, sumber daya, jadwal, dan 10 risiko telah dicocokkan dengan Project Plan versi Markdown yang dilampirkan. Kesesuaian ini **terbatas pada versi Markdown**; perbedaan dengan dokumen sumber `.docx` (mis. format visual, tabel, jadwal) belum diperiksa dan ditandai pada Q-32 untuk diverifikasi manual oleh tim.
- **Pembaruan keputusan teknologi**: Netlify tetap menjadi deployment frontend; **Render** menjadi hosting backend untuk dua layanan terpisah (Express.js dan Internal AI Service FastAPI); **Supabase** menjadi penyedia managed PostgreSQL; **Prisma ORM 7.x** dengan driver adapter `@prisma/adapter-pg` + `pg` menjadi ORM backend; **FastAPI** menjadi framework internal AI service; **Google Gemini Developer API (Google AI Studio)** menjadi provider GenAI dengan kandidat model `gemini-3.5-flash-lite` dan `gemini-2.5-flash-lite`. Model final tetap menunggu hasil evaluasi live (AI-02, AI-03, AI-15, AI-16). Yang masih [TBD]: library Data Science/visualisasi, testing tools, monitoring, autentikasi Admin, serta timeout/privasi dan autentikasi antarlayanan (Q-28, Q-29).
- **Pembaruan keputusan tim (Project Plan)**: Netlify tetap menjadi deployment frontend yang disepakati meskipun tabel sumber daya Project Plan menyebut penyedia hosting belum ditentukan; PostgreSQL tetap menjadi database yang disepakati (C-03, Bagian 7) dan kini dikelola melalui Supabase; hosting backend ditetapkan Render (C-04); Prisma ORM 7.x ditetapkan sebagai ORM (Q-31); layanan Generative AI memakai Gemini Developer API dengan model final belum ditetapkan (Q-08).
- **Keterbatasan Free Tier**: Supabase Free (500 MB, proyek dapat dijeda setelah satu minggu tidak aktif, tanpa backup otomatis) dan Render Free (sleep 15 menit, startup ±1 menit, 750 instance hours per workspace per bulan, filesystem ephemeral) dicatat pada Bagian 5 dan relevan dengan R-03/R-18; keduanya bukan solusi produksi penuh. Backup database dilakukan manual. Cold start wajib diuji sebelum demonstrasi tanpa menetapkan angka timeout sendiri (Q-28).
- **Kredensial dan data pribadi**: API key Gemini, connection string Supabase, dan password database hanya di environment server; frontend tidak mengakses database maupun provider GenAI. Pengiriman data ke tier gratis Gemini hanya boleh memakai data sintetis/tersamarkan (AI-12, DP-02, NFR-22).
- **Tanggung jawab teknologi**: Express.js tetap backend utama dan satu-satunya jalur penulisan pesanan; Prisma hanya mengelola akses data dan migrasi; Joi tetap validasi request; Supabase hanya penyedia PostgreSQL (tanpa Auth/Edge Functions); FastAPI hanya internal AI service.
- **Batas pemeriksaan**: dokumen ini konsisten secara internal dan telah diaudit terhadap Project Plan versi Markdown, tetapi **belum** diverifikasi menyeluruh terhadap dokumen sumber asli maupun kewajiban Main Quest tiap learning path; verifikasi tersebut perlu dilakukan manual oleh tim. Tidak ada bagian dokumen ini yang menyatakan implementasi atau pengujian telah selesai — seluruh TS dan DEL adalah persyaratan/hasil kerja yang harus dibuktikan.
- **Baseline final**: PRD **v1.0** dengan model status pesanan DIPROSES, SELESAI, dan DIBATALKAN ditetapkan sebagai **baseline final** dan menjadi acuan tunggal bagi fitur, task, kontrak API, serta dokumen pengujian. Perubahan setelah titik ini memerlukan keputusan tim yang dicatat, dan Q-06 tetap menunggu konfirmasi akhir pemilik UMKM.