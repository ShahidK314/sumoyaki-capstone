# Input Cepat dari Chat

Mengubah teks percakapan WhatsApp menjadi draft pesanan yang tinggal diperiksa.

## Spesifikasi

### Tujuan
Memungkinkan Admin mengubah teks percakapan WhatsApp menjadi draft pesanan terstruktur yang wajib diperiksa dan dikonfirmasi sebelum disimpan, dengan formulir manual sebagai cadangan saat layanan AI gagal.

### Selesai bila
- Admin dapat menempelkan teks chat WhatsApp dan sistem menampilkan draft terstruktur berisi nama pelanggan, nomor WhatsApp bila ada, produk, ukuran isi per box, jumlah box, pilihan topping (`topping_option`: `OCTOPUS`, `KEJU`, atau `CAMPUR`), dan jadwal pemenuhan bila tersedia.
- Draft tidak memuat rincian jumlah komponen topping; Campur tetap satu pilihan, dan penyebutan jam pada jadwal hanya ditandai untuk diperiksa Admin.
- Bagian yang kosong, tidak jelas, atau ambigu ditandai untuk diperiksa manual, dan sistem tidak mengisi nilai karangan.
- Admin dapat mengoreksi draft, lalu pesanan hanya tersimpan setelah Admin menekan konfirmasi; konfirmasi berulang tidak membuat pesanan ganda.
- Jika layanan AI gagal, timeout, atau kuota habis, Admin melihat pesan yang jelas, teks yang ditempel tidak hilang, dan formulir manual tetap dapat digunakan.
- Terdapat bukti perbandingan minimal dua model/konfigurasi AI pada data uji yang sama dengan ukuran penilaian yang sama, data uji terpisah dari data pengembangan, serta dokumentasi API layanan AI internal yang dapat dicoba dan terpisah dari API utama.

## Sub-fitur: Tempel Teks Percakapan

Menempelkan isi chat pesanan dari WhatsApp ke dalam aplikasi.

### Tujuan
Menyediakan tempat bagi Admin untuk menempelkan isi percakapan pesanan dari WhatsApp ke aplikasi.

### Selesai bila
- Tersedia area input teks yang dapat menerima tempelan chat WhatsApp dan masih bisa diedit Admin.
- Teks kosong atau tidak valid ditolak dengan pesan yang jelas sebelum diproses.
- Teks yang sudah ditempel tetap terlihat saat Admin melanjutkan ke proses uraian atau kembali dari proses tersebut.

## Sub-fitur: Urai Otomatis

Sistem membaca chat dan menyusunnya menjadi draft pesanan terstruktur.

### Tujuan
Mengubah teks percakapan yang ditempel menjadi draft pesanan terstruktur tanpa langsung menyimpannya sebagai pesanan.

### Selesai bila
- Draft yang tampil memuat informasi pesanan yang dikenali: nama pelanggan, nomor WhatsApp bila ada, produk, ukuran isi per box, jumlah box, `topping_option` (`OCTOPUS`, `KEJU`, atau `CAMPUR`), dan jadwal pemenuhan bila tersedia.
- Draft tidak memuat jumlah per komponen topping; Campur dicatat sebagai satu pilihan, dan penyebutan jam pada jadwal ditandai sebagai informasi yang perlu diperiksa Admin.
- Hasil uraian ditampilkan sebagai draft yang belum menjadi pesanan dan dapat diperiksa Admin.
- Jika hasil uraian tidak sesuai bentuk yang disepakati, Admin melihat pesan bahwa hasil perlu diperiksa manual dan tidak ada pesanan yang tersimpan otomatis.

## Sub-fitur: Periksa & Koreksi

Admin memeriksa dan memperbaiki hasil uraian sebelum pesanan disimpan.

### Tujuan
Memberi Admin kesempatan memeriksa dan memperbaiki draft hasil uraian sebelum pesanan disimpan.

### Selesai bila
- Setiap informasi penting pada draft dapat dilihat dan diedit oleh Admin, termasuk data pelanggan, produk, ukuran isi per box, jumlah box, `topping_option` (`OCTOPUS`, `KEJU`, atau `CAMPUR`), dan jadwal.
- Tidak ada field jumlah per komponen topping yang perlu diisi Admin; Campur tetap satu pilihan.
- Perbaikan yang dilakukan Admin tersimpan pada draft sebagai koreksi, bukan sebagai pesanan baru.
- Draft tetap berstatus belum dikonfirmasi sampai Admin secara sadar menyetujuinya.

## Sub-fitur: Penanda Informasi Ragu

Bagian yang tidak jelas atau kosong ditandai agar diperiksa manual.

### Tujuan
Menandai bagian draft yang kosong, tidak lengkap, tidak jelas, atau ambigu agar Admin memeriksanya secara manual.

### Selesai bila
- Bagian yang ragu ditampilkan dengan tanda yang jelas pada draft, misalnya daftar field yang perlu diperiksa.
- Sistem tidak mengisi nilai karangan pada bagian yang tidak disebutkan atau tidak jelas dalam teks chat.
- Setelah Admin melengkapi atau memperbaiki bagian yang ditandai, tanda pada bagian tersebut berkurang atau hilang sesuai hasil koreksi.

## Sub-fitur: Simpan Setelah Konfirmasi

Pesanan baru tersimpan setelah admin menyutujui hasil akhirnya.

### Tujuan
Memastikan pesanan hasil uraian AI hanya tersimpan setelah Admin menyetujui hasil akhirnya.

### Selesai bila
- Sebelum Admin menekan konfirmasi, tidak ada pesanan baru yang tercatat di daftar pesanan.
- Setelah konfirmasi dengan data wajib yang lengkap, pesanan tersimpan dan mendapatkan kode pesanan unik.
- Konfirmasi berulang pada draft yang sama tidak menghasilkan pesanan kedua dan tidak membuat kode pesanan tambahan.
- Jika data wajib masih kurang, penyimpanan ditolak dan Admin melihat bagian yang harus dilengkapi.

## Sub-fitur: Fallback Manual

Mengarahkan Admin ke formulir manual tanpa kehilangan teks saat layanan AI gagal, timeout, atau kuota habis.

### Tujuan
Mengarahkan Admin ke formulir manual tanpa kehilangan teks saat layanan AI gagal, timeout, atau kuota habis.

### Selesai bila
- Admin melihat pesan yang jelas dan dapat ditindaklanjuti ketika layanan AI gagal, timeout, atau kuota habis.
- Teks chat yang sudah ditempel tetap tersedia sehingga Admin dapat melanjutkan pencatatan secara manual tanpa mengetik ulang dari awal.
- Formulir manual tetap dapat digunakan penuh untuk menyimpan pesanan meskipun layanan AI tidak tersedia.

## Sub-fitur: Evaluasi Model

Membandingkan minimal dua model atau konfigurasi AI pada data dan ukuran penilaian yang sama beserta alasan pemilihannya.

### Tujuan
Memilih model atau konfigurasi AI berdasarkan perbandingan yang adil, bukan asumsi.

### Selesai bila
- Minimal dua model atau konfigurasi AI diuji menggunakan data uji yang sama dan ukuran penilaian yang sama.
- Laporan evaluasi memuat hasil perbandingan, contoh kesalahan ekstraksi, dan alasan pemilihan model atau konfigurasi.
- Keputusan model atau konfigurasi final terdokumentasi berdasarkan hasil evaluasi yang benar-benar dijalankan.

## Sub-fitur: Pemisahan Dataset Uji

Memisahkan data pengembangan, validasi, dan pengujian final agar hasil penilaian AI tidak bias.

### Tujuan
Mencegah hasil penilaian AI bias dengan memisahkan data pengembangan dari data pengujian final.

### Selesai bila
- Data pengembangan/validasi dan data pengujian final dipisahkan serta terdokumentasi kriteria dan proporsinya.
- Data pengujian final tidak dipakai untuk penyesuaian prompt, contoh bantuan, atau eksperimen berulang sebelum evaluasi akhir.
- Terdapat bukti bahwa tidak ada percakapan atau pesanan yang sama atau turunan dekat yang muncul di lebih dari satu bagian data.

## Sub-fitur: Dokumentasi API Internal

Menyediakan dokumentasi endpoint layanan AI internal yang dapat dicoba dan terpisah dari dokumentasi API utama.

### Tujuan
Menyediakan dokumentasi endpoint layanan AI internal yang dapat dicoba langsung untuk mendukung pengujian integrasi.

### Selesai bila
- Dokumentasi mencantumkan endpoint internal, metode, struktur permintaan, struktur respons, kode error, dan contoh penggunaan.
- Dokumentasi dapat dicoba langsung untuk menguji permintaan dan melihat respons layanan AI internal.
- Dokumentasi tersebut terpisah dari dokumentasi API utama dan ditautkan pada dokumen proyek agar mudah ditemukan tim.

## Task

### 1. Buat halaman Input Cepat data tiruan

### 2. Validasi teks tempelan kosong atau tidak valid

### 3. Pertahankan teks tempelan antar langkah

### 4. Tampilkan draft hasil uraian terstruktur

### 5. Tampilkan status proses dan pesan gagal

### 6. Buat formulir koreksi draft yang dapat diedit

### 7. Tandai field ragu dengan daftar periksa

### 8. Buat aksi konfirmasi simpan dengan validasi wajib

### 9. Cegah konfirmasi berulang pada draft sama

### 10. Buat tampilan fallback manual tanpa kehilangan teks

### 11. Terapkan retensi teks WhatsApp dan redaksi data pribadi pada log

PIC usulan: M. Shahid Kustiawan. Menggantikan task "Buat tabel draft uraian AI dan migrasi" yang sudah dipusatkan pada task skema utama. Mengisi celah privasi PRD DP-05/DP-09 dan Q-22: retensi raw_text, redaksi data pribadi pada log, serta status draft CONFIRMED/DISCARDED.

**Prompt:**

```
Terapkan pengelolaan draft ekstraksi AI: simpan raw_text beserta penanda retensi, pastikan data pribadi (nama, nomor WhatsApp, isi percakapan) tidak masuk log aplikasi maupun pesan error, dan siapkan prosedur pembersihan terjadwal untuk raw_text. Kebijakan masa retensi dan kebutuhan penyimpanan permanen tetap TBD mengacu Q-22/DP-05; jangan menetapkan angkanya sendiri.
```

### 12. Bangun layanan ekstraksi FastAPI ke Google Gemini Developer API

PIC usulan: Rizya Humaira Badrun atau Anggie Rahmadina Nasution (perlu konfirmasi tim). Membangun endpoint ekstraksi pada Internal AI Service (Python + FastAPI) yang MEMAKAI Gemini client hasil task ca438b8a. Cakupan: menyusun prompt template (instruksi tugas, skema keluaran, larangan mengarang, penanda field ragu) beserta few-shot dari percakapan pesanan; mengirim permintaan lewat client yang sudah ada; mengubah hasil menjadi keluaran terstruktur berisi extraction, uncertain_fields, missing_fields, warnings, model_info. Skema item wajib memuat product_type, box_quantity, pieces_per_box, topping_option (OCTOPUS/KEJU/CAMPUR), fulfillment_date; TIDAK memuat jumlah komponen topping. Penyebutan jam pada jadwal ditandai untuk pemeriksaan Admin. Model final menunggu eksperimen (Q-08) dan timeout memakai nilai usulan (Q-28) — jangan dijadikan keputusan final. Tidak mengulang konfigurasi client, API key, atau pemetaan error provider. Dependensi: ca438b8a selesai lebih dulu. Acuan: AI-01, AI-05, AI-06, AI-10, Q-08, Q-34, Q-35, 8.12.

**Prompt:**

```
Bangun layanan ekstraksi pesanan pada Internal AI Service (Python + FastAPI) yang memakai Gemini client dari task integrasi (ca438b8a). Susun prompt template terstruktur: instruksi tugas, skema keluaran JSON, aturan bisnis (topping_option hanya OCTOPUS/KEJU/CAMPUR, Campur satu pilihan tanpa komponen, tanggal saja, larangan mengarang), serta few-shot dari contoh percakapan. Kirim permintaan melalui client yang sudah disiapkan tanpa menduplikasi konfigurasi/API key. Hasilkan keluaran berisi extraction, uncertain_fields, missing_fields, warnings, model_info. Skema item wajib memuat product_type, box_quantity, pieces_per_box, topping_option, fulfillment_date; JANGAN menyertakan jumlah per komponen topping atau field topping_mode/topping_type. Tandai penyebutan jam pada jadwal sebagai field ragu. Baca model dan timeout dari konfigurasi (model final belum ditetapkan, Q-08; timeout masih usulan, Q-28). Sertakan uji dengan teks chat yang menyebut "campur" dan yang menyebut jam.
```

### 13. Buat endpoint ekstraksi teks chat dengan timeout terkonfigurasi

PIC usulan: M. Shahid Kustiawan. Membuat endpoint POST /api/v1/ai/extractions (API-11) yang menerima raw_text, memanggil Internal AI Service (GEN-01), lalu menyimpan hasil sebagai draft. Timeout dibaca dari environment dan masih berstatus USULAN, bukan keputusan final: Axios 90 detik, Express 75 detik, layanan AI 60 detik, provider Gemini 45 detik (Q-28). Validasi keluaran wajib sesuai skema: product_type, box_quantity, pieces_per_box, topping_option (OCTOPUS/KEJU/CAMPUR), fulfillment_date; TIDAK memuat jumlah komponen topping. Keluaran di luar skema dianggap gagal ekstraksi dan Admin diarahkan ke formulir manual. Kriteria selesai: timeout dapat dikonfigurasi tanpa ubah kode, respons di luar skema ditolak, dan fallback manual tersedia. Acuan: FR-16, FR-28, AI-01, AI-06, AI-07, Q-28, 8.12.

**Prompt:**

```
Bangun endpoint Express.js POST /api/v1/ai/extractions yang memanggil Internal AI Service (GEN-01) lalu menyimpan hasil sebagai draft (bukan pesanan). Ambil seluruh batas waktu dari environment variable sehingga dapat dikonfigurasi tanpa mengubah kode; gunakan nilai awal sesuai usulan PRD Q-28 (Axios 90 detik, Express 75 detik, layanan AI 60 detik, provider Gemini 45 detik) dan tandai di README bahwa nilai ini masih usulan yang harus diuji. Validasi ketat struktur keluaran: items wajib memuat product_type, box_quantity, pieces_per_box, topping_option bernilai OCTOPUS/KEJU/CAMPUR, serta fulfillment_date; tolak keluaran yang memuat jumlah per komponen topping atau field topping_mode/topping_type. Petakan kegagalan provider ke kode 429/502/503/504 dan arahkan Admin ke formulir manual. Laporkan bukti konfigurasi lewat environment dan hasil uji respons di luar skema.
```

### 14. Validasi hasil ekstraksi dan tandai field ragu

### 15. Buat endpoint simpan koreksi draft

### 16. Buat endpoint konfirmasi draft jadi pesanan idempoten

### 17. Buat endpoint status ketersediaan layanan AI

### 18. Sediakan dokumentasi API internal terpisah

### 19. Pisahkan dataset menjadi development, validation, dan held-out test

Memisahkan dataset Generative AI menjadi tiga peran: development/training, validation (prompt, few-shot, eksperimen konfigurasi), dan held-out test. Rasio 70:15:15 masih USULAN (Q-33) dan wajib divalidasi tim Data Science, bukan keputusan final. Pemisahan dilakukan pada tingkat percakapan/kode pesanan, bukan per baris, karena dataset historis memuat 371 baris dengan 354 kode pesanan unik (17 kode muncul dua baris) sehingga pemisahan per baris berisiko data leakage. Rujukan dataset tunggal adalah DATA_REVISI_2.0; jangan mencampur versi dataset lain. Kriteria selesai: tidak ada satu kode pesanan pun muncul di lebih dari satu peran, proporsi terdokumentasi, dan pencegahan leakage dijelaskan. Acuan: AI-16, AI-17, AC-32, AC-33, TS-23, Q-33.

**Prompt:**

```
Buat skrip pemisahan dataset Generative AI menjadi tiga peran: development/training, validation, dan held-out test. Kunci pemisahan adalah kode pesanan/percakapan, bukan baris: dataset historis memiliki 371 baris dengan 354 kode unik, sehingga satu kode yang muncul di dua baris harus masuk peran yang sama. Gunakan rasio awal 70:15:15 tetapi tuliskan di dokumentasi dan kode bahwa rasio ini USULAN (Q-33) yang harus divalidasi tim Data Science, bukan keputusan final. Terapkan pengacakan dengan seed tetap agar dapat direproduksi. Hasilkan laporan: jumlah baris dan kode per peran, daftar kode yang muncul di lebih dari satu peran (harus kosong), dan bukti tidak ada data leakage antara validation dan held-out test. Jangan mengubah data historis sumber.
```

### 20. Buat skrip evaluasi perbandingan dua model AI

### 21. Susun laporan evaluasi dan keputusan model

### 22. Integrasikan FastAPI dengan Google Gemini Developer API

PIC usulan: Rizya Humaira Badrun atau Anggie Rahmadina Nasution (perlu konfirmasi tim). Menyiapkan lapisan klien provider Gemini sebagai komponen terpisah dari alur ekstraksi: adapter/client yang membaca API key HANYA dari environment variable, konfigurasi pemilihan model yang dapat diganti tanpa mengubah kode (kandidat gemini-3.8-flash dan gemini-3.5-flash-lite; model final BELUM ditetapkan, Q-08), pemetaan request/response provider ke struktur internal, serta penanganan error kuota, error layanan, dan kegagalan komunikasi/timeout dengan nilai timeout masih usulan (Q-28). Tidak menangani penyusunan prompt, few-shot, atau pemrosesan hasil ekstraksi. Kriteria selesai: mengganti model cukup lewat konfigurasi, tidak ada kredensial di kode/repo, dan error provider terpetakan ke kode internal yang konsisten. Dependensi: task ini harus selesai sebelum f37a4171. Acuan: AI-10, AI-11, Q-08, Q-28, Q-29, 8.12.

**Prompt:**

```
Siapkan lapisan integrasi provider Gemini untuk Internal AI Service (Python + FastAPI) sebagai komponen terpisah: buat client/adapter yang mengambil API key dari environment variable, menyediakan konfigurasi pemilihan model yang dapat diganti lewat config atau environment (kandidat gemini-3.8-flash dan gemini-3.5-flash-lite, model final belum ditetapkan — Q-08), memetakan request dan response provider ke struktur internal, serta menangani error kuota, error layanan, dan timeout dengan nilai timeout dari konfigurasi (masih usulan — Q-28). Jangan menulis prompt, few-shot, atau logika pemrosesan hasil ekstraksi di sini. Jangan menyimpan kredensial di kode, repository, atau frontend. Sertakan uji bahwa mengganti nama model lewat konfigurasi tidak memerlukan perubahan kode, dan bahwa error provider terpetakan ke kode internal.
```
