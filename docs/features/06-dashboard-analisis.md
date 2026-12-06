# Dashboard & Analisis

Pemilik melihat ringkasan dan pola pesanan untuk mengambil keputusan usahanya.

## Spesifikasi

### Tujuan
Memberi pemilik usaha satu tampilan ringkas dan analisis pola pesanan agar keputusan operasional harian dan produk dapat diambil dari data yang tercatat.
### Selesai bila
- Dashboard Admin menampilkan ringkasan jumlah pesanan per status dengan tiga baris (**Diproses**, **Selesai**, dan **Dibatalkan**), ringkasan status pembayaran, rekap produk dan topping, tren permintaan bulanan, serta kombinasi topping dalam satu area yang mudah dipindai.
- Filter periode tanggal, jenis produk, dan pilihan topping (`OCTOPUS`, `KEJU`, `CAMPUR`) tersedia, dapat dikombinasikan, dan setiap perubahan filter memperbarui angka, tabel, serta grafik yang relevan secara bersamaan.
- Seluruh metrik permintaan konsisten tidak menghitung pesanan berstatus Dibatalkan, sementara ringkasan status pembayaran justru menghitung seluruh pesanan termasuk yang Dibatalkan.
- Metrik topping dihitung dari kategori pilihan (frekuensi baris dan jumlah box), bukan dari komponen topping; Campur tidak dipecah.
- Jika tidak ada data yang cocok dengan filter, dashboard menampilkan informasi kosong yang jelas tanpa menampilkan data lama atau angka menyesatkan.
- Jika sumber hasil analisis tidak tersedia, dashboard menampilkan pesan kegagalan yang informatif dan fungsi inti pencatatan serta pengelolaan pesanan tetap dapat digunakan.

## Sub-fitur: Ringkasan per Status

Menampilkan jumlah pesanan pada tiap status dalam satu tampilan.

### Tujuan
Menampilkan jumlah pesanan per status dalam satu tampilan ringkas.

### Selesai bila
- Ringkasan menampilkan tiga baris status: **Diproses**, **Selesai**, dan **Dibatalkan**; tidak ada baris Siap Diantar maupun Diantar.
- Jumlah pada baris Diproses dan Selesai mencerminkan metrik permintaan (mengecualikan pesanan Dibatalkan), sedangkan baris Dibatalkan ditampilkan sebagai informasi operasional.
- Angka pada ringkasan berubah konsisten saat filter periode, produk, atau pilihan topping diterapkan.
- Bila tidak ada data yang cocok dengan filter, ringkasan menampilkan keadaan kosong yang jelas.

## Sub-fitur: Rekap Produk & Topping

Menunjukkan produk dan topping yang paling banyak dipesan, memisahkan frekuensi pemesanan dan jumlah box per pilihan topping.

### Tujuan
Memperlihatkan produk dan topping yang paling banyak diminta agar pemilik dapat melihat pola permintaan.
### Selesai bila
- Daftar produk menampilkan Takoyaki dan Okonomiyaki beserta jumlah pesanan dan jumlah box yang tercatat.
- Daftar topping menampilkan varian topping paling banyak dipesan dengan membedakan frekuensi pemesanan dari jumlah topping tercatat.
- Pesanan berstatus Dibatalkan tidak ikut dihitung dalam rekap permintaan produk maupun topping.

## Sub-fitur: Tren Permintaan

Menampilkan jumlah pesanan per periode berdasarkan data yang tersedia.

### Tujuan
Menampilkan perubahan jumlah pesanan dari periode ke periode berdasarkan data yang tersedia.
### Selesai bila
- Grafik atau tabel tren menampilkan jumlah pesanan per periode yang dapat dibaca dengan jelas.
- Pesanan berstatus Dibatalkan tidak dihitung dalam tren permintaan.
- Bila data historis belum memadai, dashboard memberi keterangan bahwa data belum cukup dan tidak menampilkan kesimpulan yang menyesatkan.

## Sub-fitur: Analisis Kombinasi Topping

Memperlihatkan kombinasi topping yang sering dipesan bersama.

### Tujuan
Memperlihatkan topping yang sering dipesan bersama agar pemilik memahami pola kombinasi pelanggan.
### Selesai bila
- Daftar kombinasi menampilkan kelompok `topping_option` (`OCTOPUS`, `KEJU`, `CAMPUR`) yang muncul bersamaan dalam satu kode pesanan, beserta jumlah pesanan yang memuatnya.
- Perhitungan memakai kategori utuh: Campur dihitung sebagai satu kategori pilihan, bukan dipecah menjadi Octopus dan Keju.
- Pesanan berstatus Dibatalkan tidak ikut dihitung dalam analisis kombinasi topping.

## Sub-fitur: Ringkasan Status Pembayaran

Menampilkan jumlah pesanan berdasarkan status pembayaran, Belum Dibayar atau Lunas, sebagai indikator operasional pemilik.

### Tujuan
Memberi indikator operasional cepat tentang pembayaran pesanan yang belum lunas dan yang sudah lunas.
### Selesai bila
- Satu tampilan menampilkan jumlah pesanan berstatus Belum Dibayar dan Lunas.
- Angka status pembayaran ditampilkan terpisah dari status pesanan dan konsisten dengan filter yang aktif.
- Perubahan pada status pesanan tidak otomatis mengubah angka status pembayaran.

## Sub-fitur: Pipeline Data Science

Menyiapkan dan memeriksa kualitas data pesanan, menyeragamkan nama produk dan topping, serta memvalidasi hasil hitungan sebelum ditampilkan.

### Tujuan
Memastikan data pesanan yang dipakai dashboard sudah bersih, seragam, dan tervalidasi agar angka analisis dapat dipercaya.
### Selesai bila
- Data pesanan diperiksa kelengkapan, duplikasi, dan ketidakkonsistenan format sebelum diolah menjadi analisis.
- Nama produk dan varian topping diseragamkan, Campur dicatat sebagai label kombinasi bukan varian topping tunggal, dan pesanan Dibatalkan dikecualikan dari perhitungan permintaan.
- Hasil hitungan divalidasi dengan uji silang total, pengecekan konsistensi filter, dan pengecekan kategori kosong sebelum ditampilkan di dashboard.

## Sub-fitur: Filter Interaktif Dashboard

Menyaring tampilan analisis berdasarkan periode tanggal, jenis produk, dan varian topping yang dapat dikombinasikan.

### Tujuan
Memungkinkan pemilik menyaring analisis sesuai kebutuhan agar pola pesanan lebih relevan dengan pertanyaannya.
### Selesai bila
- Dashboard menyediakan filter periode tanggal, jenis produk, dan varian topping yang dapat dipakai sendiri atau bersamaan.
- Setiap perubahan filter memperbarui data, grafik, tabel, dan indikator yang relevan secara bersamaan.
- Bila tidak ada data yang cocok, dashboard menampilkan informasi kosong yang jelas tanpa data lama atau angka menyesatkan, dan pesanan Dibatalkan tetap dikecualikan pada hasil filter apa pun.

## Sub-fitur: Indikator Bisnis, Ringkasan, Tabel, dan Grafik

Menyajikan indikator, ringkasan, tabel, dan grafik yang konsisten satu sama lain serta mengikuti filter yang aktif.

### Tujuan
Menyajikan indikator, ringkasan, tabel, dan grafik yang saling selaras sehingga pemilik membaca satu cerita data yang sama.
### Selesai bila
- Dashboard menampilkan indikator bisnis, ringkasan informasi, tabel, dan grafik dengan istilah, angka, serta satuan yang konsisten.
- Saat filter periode, produk, atau topping diubah, seluruh komponen yang relevan berubah bersamaan mengikuti filter aktif.
- Tidak ada komponen yang menampilkan data lama atau angka yang bertentangan dengan komponen lain saat filter berubah.

## Sub-fitur: Integrasi Hasil Analisis

Menampilkan hasil analisis yang sudah dihitung ke Dashboard Admin sesuai kesepakatan tim.

### Tujuan
Menampilkan hasil analisis yang sudah dihitung ke Dashboard Admin melalui cara integrasi yang disepakati tim.
### Selesai bila
- Dashboard Admin menampilkan hasil analisis dari sumber yang disepakati tanpa pemilik perlu membuka alat terpisah.
- Filter periode tanggal, jenis produk, dan varian topping diterapkan konsisten pada hasil analisis yang ditampilkan.
- Jika sumber hasil analisis tidak tersedia, dashboard menampilkan pesan kegagalan yang informatif dan fungsi inti pencatatan serta pengelolaan pesanan tetap berjalan.

## Task

### 1. Bangun halaman Dashboard Admin dengan data tiruan

### 2. Buat komponen ringkasan pesanan per status

### 3. Buat komponen ringkasan status pembayaran

### 4. Buat tabel rekap produk dan topping

### 5. Buat grafik tren permintaan per periode

### 6. Buat daftar analisis kombinasi topping

### 7. Bangun panel filter periode produk topping

### 8. Terapkan filter aktif ke seluruh komponen dashboard

### 9. Tambahkan empty state dan pesan gagal analisis

### 10. Sambungkan dashboard ke kontrak API analitik (API-16..API-19)

Menyambungkan Dashboard Admin ke kontrak API analitik API-16 s.d. API-19 memakai modul API client Axios terpusat, lalu menampilkan hasilnya dengan komponen grafik React (Recharts) sesuai Q-19. Filter wajib tersedia dan dapat dikombinasikan: periode tanggal, jenis produk, dan pilihan topping (topping_option: OCTOPUS/KEJU/CAMPUR) (Q-23). Semua filter harus memengaruhi angka, tabel, dan grafik secara konsisten, termasuk keadaan kosong yang jelas. Ringkasan status pembayaran ditampilkan sebagai indikator tersendiri dan memuat pesanan Dibatalkan (Q-36), sedangkan metrik permintaan tidak. Kriteria selesai: keempat endpoint terpakai, tidak ada data statis, dan perubahan filter tercermin di seluruh komponen. Acuan: DS-14, DS-16, INT-07, INT-04, Q-19, Q-20, Q-23, AC-26, AC-35.

**Prompt:**

```
Hubungkan Dashboard Admin ke API-16 sampai API-19 melalui modul Axios terpusat, lalu render hasilnya memakai Recharts. Sediakan kontrol filter periode tanggal, jenis produk, dan pilihan topping (OCTOPUS/KEJU/CAMPUR) yang dapat dikombinasikan; setiap perubahan filter harus memicu pemuatan ulang dan memperbarui semua kartu indikator, tabel, serta grafik. Tampilkan keadaan kosong yang jelas saat tidak ada data cocok dan pesan kegagalan yang informatif bila endpoint analitik mengembalikan 502. Tampilkan ringkasan status pembayaran sebagai indikator tersendiri (memuat pesanan Dibatalkan) dan jangan mencampurnya dengan metrik permintaan. Jangan memakai data statis; seluruh angka berasal dari API. Sertakan bukti tangkapan layar atau uji komponen untuk dua kombinasi filter berbeda.
```

### 11. Bangun pipeline pembersihan dan pemetaan kategori topping

Membangun pipeline pembersihan dan pemetaan data untuk Data Science dan GenAI: menyeragamkan nama produk menjadi TAKOYAKI/OKONOMIYAKI, serta memetakan label topping historis (Campur, Keju, Octopus) ke nilai topping_option OCTOPUS/KEJU/CAMPUR. Aturan wajib: tidak ada nilai Polos maupun Sosis karena keduanya bukan pilihan operasional; Campur dihitung sebagai SATU kategori dan tidak dipecah menjadi komponen Octopus/Keju; jangan menyimpulkan komposisi Campur atau kebutuhan bahan baku. Rujukan dataset tunggal DATA_REVISI_2.0; jangan mengubah baris historis agar cocok dengan aturan baru. Kriteria selesai: seluruh baris berhasil dipetakan tanpa nilai tak dikenal, tidak ada kolom jumlah komponen, dan laporan pemetaan tersedia. Acuan: DS-02, DS-03, DS-04, Q-35, BR-09.

**Prompt:**

```
Bangun pipeline pembersihan (Python + Pandas/NumPy) untuk dataset DATA_REVISI_2.0: normalisasi nama produk ke TAKOYAKI dan OKONOMIYAKI, lalu petakan kolom topping ke topping_option dengan nilai OCTOPUS, KEJU, CAMPUR. Jangan membuat pemetaan untuk Polos atau Sosis dan jangan menambahkan kategori lain. Jangan memecah Campur menjadi Octopus dan Keju, dan jangan menghitung komponen apa pun darinya. Tangani duplikasi dan format tanggal, pertahankan seluruh baris historis tanpa mengubah nilainya, dan hasilkan laporan: jumlah baris per kategori topping setelah pemetaan, daftar nilai tak dikenal (harus kosong), serta catatan bahwa Campur adalah satu label. Simpan output bersih ke berkas terpisah tanpa menimpa data sumber.
```

### 12. Sediakan endpoint ringkasan pesanan per status

### 13. Sediakan endpoint ringkasan status pembayaran

Menyediakan ringkasan jumlah pesanan per status pembayaran (BELUM_DIBAYAR/LUNAS) sesuai FR-30 dan bagian API-16 by_payment_status. Aturan: ringkasan ini MENGHITUNG SELURUH pesanan, TERMASUK yang berstatus DIBATALKAN (Q-36), sehingga totalnya dapat berbeda dari total_orders yang merupakan metrik permintaan dan mengecualikan Dibatalkan (BR-14). Status pembayaran pada pesanan Dibatalkan masih dapat diperbarui dan tidak ada pengelolaan refund pada MVP (Q-26). Sertakan metric_definitions yang menjelaskan perbedaan kedua definisi agar tidak tertukar. Kriteria selesai: total by_payment_status = jumlah seluruh pesanan pada periode filter, termasuk Dibatalkan, dan angkanya konsisten dengan by_status. Acuan: FR-30, AC-12, Q-26, Q-36, BR-14, API-16.

**Prompt:**

```
Sediakan agregasi ringkasan status pembayaran untuk endpoint GET /api/v1/dashboard/summary (bagian by_payment_status). Hitung jumlah pesanan per status pembayaran (BELUM_DIBAYAR, LUNAS) untuk SEMUA pesanan pada periode filter, termasuk pesanan berstatus DIBATALKAN sesuai Q-36. Jangan menerapkan filter pengecualian Dibatalkan pada agregasi ini, karena pengecualian itu hanya berlaku untuk metrik permintaan (total_orders, produk, topping, kombinasi, tren). Tambahkan metric_definitions yang menuliskan perbedaan kedua definisi secara eksplisit. Pastikan status pembayaran pada pesanan Dibatalkan tetap dapat diubah (Q-26) dan tidak ada logika refund. Uji dengan data yang memuat pesanan Dibatalkan dan tunjukkan bahwa total by_payment_status sama dengan jumlah seluruh pesanan, sedangkan total_orders lebih kecil.
```

### 14. Sediakan endpoint rekap produk dan topping

Menyediakan endpoint rekap produk dan topping: GET /api/v1/analytics/products (API-18) dan bagian toppings pada GET /api/v1/analytics/toppings (API-17). Definisi metrik wajib: topping_frequency = jumlah baris item dengan pilihan topping tersebut, dan topping_box_count = jumlah box pada baris item dengan pilihan topping tersebut. Keduanya dihitung dari topping_option (OCTOPUS/KEJU/CAMPUR), BUKAN dari jumlah komponen topping, karena komponen Campur tidak dicatat (Q-05, Q-35). Filter: date_from, date_to, product_type, topping_option, dapat dikombinasikan. Pesanan DIBATALKAN dikecualikan pada rekap ini (BR-14). Sertakan meta.filters, metric_definitions, dan meta.empty. Kriteria selesai: angka cocok dengan uji silang manual, Campur muncul sebagai satu baris kategori, dan tidak ada metrik komponen. Acuan: FR-23, DS-08, DS-09, BR-09, BR-14, Q-35, API-17, API-18.

**Prompt:**

```
Sediakan agregasi rekap produk dan topping untuk API-17 dan API-18. Hitung topping_frequency sebagai jumlah baris order_items dengan topping_option tertentu, dan topping_box_count sebagai total box_quantity pada baris dengan topping_option tersebut. Jangan menghitung jumlah komponen topping dan jangan memecah CAMPUR menjadi OCTOPUS/KEJU. Terima filter date_from, date_to, product_type, topping_option dan kombinasikan. Kecualikan pesanan berstatus DIBATALKAN. Sertakan meta berisi filters, generated_at, empty, excluded_status, dan metric_definitions yang menjelaskan kedua metrik topping. Uji dengan data historis: jumlah baris per topping harus sama dengan hitungan manual (Campur 173, Keju 132, Octopus 66) dan tunjukkan bahwa CAMPUR tampil sebagai satu baris kategori.
```

### 15. Sediakan endpoint tren permintaan per periode

### 16. Sediakan endpoint analisis kombinasi topping

Menyediakan analisis kombinasi topping pada bagian combinations endpoint API-17: menghitung berapa kali dua atau lebih pilihan topping muncul bersamaan dalam satu transaksi. Grain hitungan adalah kode pesanan/transaksi, bukan baris item, karena satu kode dapat memiliki beberapa baris. Nilai yang dihitung hanya OCTOPUS, KEJU, dan CAMPUR sebagai kategori utuh; Campur TIDAK dipecah menjadi komponen. Pesanan DIBATALKAN dikecualikan (BR-14). Jangan menafsirkan kombinasi sebagai komposisi Campur atau kebutuhan bahan baku. Kriteria selesai: occurrences konsisten dengan hitungan manual per kode pesanan, dan Campur muncul sebagai kategori tunggal dalam kombinasi. Acuan: FR-25, DS-08, BR-09, BR-14, Q-35, API-17.

**Prompt:**

```
Bangun agregasi kombinasi topping untuk endpoint GET /api/v1/analytics/toppings (bagian combinations). Kelompokkan order_items per kode pesanan, kumpulkan himpunan topping_option yang muncul dalam transaksi tersebut, lalu hitung frekuensi setiap kombinasi. Hanya gunakan nilai OCTOPUS, KEJU, CAMPUR sebagai kategori utuh; jangan memecah CAMPUR. Kecualikan pesanan DIBATALKAN. Hasilkan field combination (array kategori) dan occurrences (jumlah transaksi). Pastikan grain per kode pesanan sehingga kode dengan dua baris tidak terhitung dua transaksi. Uji dengan data historis dan tunjukkan hitungan manual sebagai pembanding.
```

### 17. Terapkan filter analisis pada semua endpoint

### 18. Validasi hasil hitungan dengan uji silang

### 19. Tangani kegagalan sumber analisis secara informatif

### 20. Susun Data Dictionary dan definisi metrik analitik

PIC usulan: Durratul Muna atau Ananda Azkia (perlu konfirmasi). Melengkapi DS-05 dan DEL-08 sekaligus menjadi acuan konsistensi metrik antara backend, Data Science, dan UI. Isi wajib: definisi setiap kolom/field yang dipakai analisis, termasuk `topping_option` (OCTOPUS/KEJU/CAMPUR), `box_quantity`, `pieces_per_box`, dan `qty_pcs` sebagai nilai turunan. Definisi metrik yang harus ditetapkan: `topping_frequency` = jumlah baris item dengan pilihan topping tersebut, dan `topping_box_count` = jumlah box pada baris item dengan pilihan topping tersebut (bukan jumlah komponen topping). Wajib dicatat bahwa Campur adalah satu kategori pilihan dan tidak dipecah menjadi Octopus/Keju. Metrik permintaan (total_orders, produk, topping, kombinasi, tren) mengecualikan pesanan DIBATALKAN, sedangkan ringkasan status pembayaran (by_payment_status) menghitung seluruh pesanan termasuk DIBATALKAN (Q-36). Rujukan dataset tunggal DATA_REVISI_2.0. Acuan: DS-04, DS-05, DS-08, DS-09, BR-09, BR-14, DEL-08, Q-05, Q-35, Q-36.

**Prompt:**

```
Susun Data Dictionary dan definisi metrik analitik sebagai satu dokumen acuan yang dipakai backend, Data Science, dan UI. Dokumentasikan setiap kolom yang dipakai analisis, termasuk topping_option (OCTOPUS/KEJU/CAMPUR), box_quantity, pieces_per_box, dan qty_pcs yang merupakan nilai turunan dari box_quantity x pieces_per_box (bukan input terpisah). Tetapkan definisi metrik dengan penamaan yang dipakai PRD: topping_frequency adalah jumlah baris order_items dengan topping_option tertentu, dan topping_box_count adalah jumlah box_quantity pada baris dengan topping_option tersebut. Jangan memakai nama lama topping_quantity_sum dan jangan mendefinisikan metrik jumlah komponen topping, karena komponen Campur tidak dicatat. Nyatakan bahwa Campur dihitung sebagai satu kategori pilihan dan tidak dipecah menjadi Octopus dan Keju. Bedakan secara tegas dua kelompok definisi: metrik permintaan (total_orders, produk, topping, kombinasi, tren) mengecualikan pesanan berstatus DIBATALKAN, sedangkan ringkasan status pembayaran (by_payment_status) menghitung seluruh pesanan termasuk DIBATALKAN sesuai Q-36. Cantumkan sumber dataset tunggal DATA_REVISI_2.0 serta catatan bahwa kode pesanan historis SMY-001 sampai SMY-354 hanya dipakai untuk seeding/pengujian. Hasil akhir berupa dokumen Data Dictionary yang bisa dirujuk langsung oleh DEL-08.
```
