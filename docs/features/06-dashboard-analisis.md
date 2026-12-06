# Dashboard & Analisis

Pemilik melihat ringkasan dan pola pesanan untuk mengambil keputusan usahanya.

## Spesifikasi

### Tujuan
Memberi pemilik usaha satu tampilan ringkas dan analisis pola pesanan agar keputusan operasional harian dan produk dapat diambil dari data yang tercatat, selaras 100% dengan desain final pada `design/sumoyaki-ui.figcraft`.

### Selesai bila
- Dashboard Admin menyajikan tata letak bento grid responsif (3 baris pada desktop `≥ 1280 px`, 2 kolom pada tablet `768–1279 px`, dan 1 kolom bertumpuk pada mobile `< 768 px`) yang memuat kartu **Rekap Permintaan** (total pesanan aktif `Diproses + Selesai`, proporsi produk `Takoyaki` dan `Okonomiyaki`, serta proporsi topping `Octopus`, `Keju`, `Campur`), kartu **Status Pembayaran** (`Lunas` dan `Belum Dibayar` atas total pesanan operasional termasuk jumlah pesanan `Dibatalkan`), tiga kartu ukuran porsi **Takoyaki** (`Kecil` `5 pcs / box`, `Sedang` `10 pcs / box`, `Besar` `15 pcs / box`), grafik **Tren Permintaan Mingguan** (membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang`), serta kartu khusus produk **Okonomiyaki** (`1 pcs / box` yang sejajar dengan kartu porsi Takoyaki, menggantikan Kombinasi Topping).
- Filter Dashboard hanya menyediakan filter dropdown **Bulan** (`month`, termasuk opsi `Semua`) dan **Tahun** (`year`) beserta tombol **Reset**; tidak ada filter dropdown `Produk` maupun `Topping` pada Dashboard. Setiap perubahan filter atau aksi Reset memperbarui seluruh angka kartu, rincian bar, dan grafik tren secara bersamaan.
- Seluruh metrik permintaan konsisten mengecualikan pesanan berstatus `Dibatalkan` (dilengkapi catatan eksplisit *"Pesanan Dibatalkan tidak dihitung dalam metrik permintaan."* pada bar filter), sementara kartu **Status Pembayaran** justru menghitung seluruh pesanan operasional termasuk yang `Dibatalkan` dan dipisahkan dari status pesanan.
- Metrik topping dihitung dari kategori pilihan utuh (`OCTOPUS`, `KEJU`, `CAMPUR`), bukan dari komponen topping; `Campur` tidak dipecah. Token warna aksen topping `Octopus` menggunakan Biru Navy (`#1E3A8A`) dengan latar badge `#E8EEF7` (berdampingan dengan `Keju` `#F4B63F` berlatar badge `#FFF1CC` dan `Campur` `#AE3024` berlatar badge `#FFE9D9`).
- Tidak ada kolom, field API, maupun tampilan nominal harga atau pendapatan (`price_per_box`, `total_price`); Dashboard hanya menghitung pesanan, jumlah box, dan total pcs.
- Jika tidak ada data yang cocok dengan filter, dashboard menampilkan informasi kosong yang jelas tanpa menampilkan data lama atau angka menyesatkan.
- Jika sumber hasil analisis tidak tersedia, dashboard menampilkan pesan kegagalan yang informatif dan fungsi inti pencatatan serta pengelolaan pesanan tetap dapat digunakan.

## Sub-fitur: Ringkasan per Status

Menampilkan ringkasan pesanan aktif dan informasi operasional pembatalan berdasarkan model tiga status pesanan.

### Tujuan
Menampilkan ringkasan pesanan aktif (`Diproses + Selesai`) serta keterangan operasional pesanan `Dibatalkan` secara jelas dan tidak tercampur.

### Selesai bila
- Sistem status pesanan hanya memakai tiga nilai: **Diproses**, **Selesai**, dan **Dibatalkan**; tidak ada status Siap Diantar maupun Diantar.
- Total pesanan aktif (`Diproses + Selesai`) ditampilkan sebagai angka utama metrik permintaan pada kartu **Rekap Permintaan** (mengecualikan pesanan `Dibatalkan`), sedangkan jumlah pesanan `Dibatalkan` tetap dicatat pada `by_status` dan ditampilkan sebagai informasi operasional pada keterangan total pesanan operasional di kartu **Status Pembayaran** (mis. `termasuk 4 Dibatalkan`).
- Angka ringkasan berubah konsisten saat filter **Bulan** (`month`) atau **Tahun** (`year`) diterapkan maupun saat tombol **Reset** ditekan.
- Bila tidak ada data yang cocok dengan filter, ringkasan menampilkan keadaan kosong yang jelas.

## Sub-fitur: Rekap Produk, Ukuran Porsi Takoyaki, & Topping

Menunjukkan proporsi permintaan produk dan topping pada kartu **Rekap Permintaan** serta rincian per ukuran porsi **Takoyaki** (`Kecil`, `Sedang`, `Besar`).

### Tujuan
Memperlihatkan produk, ukuran porsi Takoyaki, dan pilihan topping yang paling banyak diminta agar pemilik dapat membaca pola permintaan secara menyeluruh.

### Selesai bila
- Kartu **Rekap Permintaan** (membentang 2 kolom kiri pada baris pertama bento grid) menampilkan total pesanan aktif (`Diproses + Selesai`), rincian batang progres (`div` Tailwind) **Produk** (`Takoyaki` dan `Okonomiyaki` beserta jumlah pesanan dan persentasenya), serta rincian batang progres **Topping** (`Octopus`, `Keju`, `Campur` beserta jumlah dan persentasenya).
- Tiga kartu ukuran porsi **Takoyaki** ditampilkan sejajar 3 kolom pada baris kedua bento grid: **Kecil** (`5 pcs / box`), **Sedang** (`10 pcs / box`), dan **Besar** (`15 pcs / box`), masing-masing menampilkan total pesanan aktif, `Jumlah box`, `Total pcs` (`box_quantity * pieces_per_box`), `Porsi dari Takoyaki` (%), serta rincian bar topping (`Octopus`, `Keju`, `Campur`).
- Warna aksen topping `Octopus` menggunakan Biru Navy (`#1E3A8A`) dengan latar badge `#E8EEF7` (sedangkan `Keju` menggunakan `#F4B63F` berlatar `#FFF1CC`, dan `Campur` menggunakan `#AE3024` berlatar `#FFE9D9`).
- Pesanan berstatus `Dibatalkan` tidak ikut dihitung dalam rekap produk, ukuran porsi, maupun topping.

## Sub-fitur: Tren Permintaan Mingguan

Menampilkan jumlah pesanan aktif per minggu berdasarkan periode yang dipilih (menggantikan Tren Bulanan).

### Tujuan
Menampilkan perubahan jumlah pesanan aktif dari minggu ke minggu agar pemilik dapat memantau dinamika permintaan mingguan.

### Selesai bila
- Kartu **Tren Permintaan Mingguan** membentang **2 kolom sejajar di bawah kartu `Kecil` dan `Sedang`** pada baris ketiga bento grid desktop (dan tampil di bagian bawah tumpukan kartu pada layar mobile).
- Grafik tren menggunakan komponen Recharts `AreaChart` (garis `#AE3024` `3 px`, area `#AE3024` opacity `12%`, grid putus-putus `#F1E6D7`, tooltip berlatar `#2B1A10` yang menampilkan rentang tanggal minggu mis. `30 Nov–6 Des 2026` serta jumlah pesanan mis. `14 pesanan`) dengan label sumbu mingguan (`Mgg 1`, `Mgg 2`, dst.).
- Agregasi tren dihitung **per minggu** atas jumlah pesanan aktif; pesanan berstatus `Dibatalkan` tidak dihitung dalam tren permintaan.
- Bila data pada periode filter belum tersedia/kosong, dashboard menampilkan keterangan kosong yang jelas tanpa menampilkan kesimpulan yang menyesatkan.

## Sub-fitur: Kartu Produk Okonomiyaki

Menampilkan kartu khusus produk **Okonomiyaki** (`1 pcs / box`) yang sejajar dengan kartu ukuran porsi Takoyaki (menggantikan Analisis Kombinasi Topping).

### Tujuan
Memberikan rincian permintaan khusus produk Okonomiyaki beserta sebaran pilihan toppingnya dengan struktur visual yang setara dengan kartu ukuran porsi Takoyaki.

### Selesai bila
- Kartu khusus **Okonomiyaki** (`1 pcs / box`, berlabel `Produk`) ditampilkan pada kolom kanan baris ketiga bento grid desktop (di sebelah kanan grafik `Tren Permintaan Mingguan` dan sejajar di bawah kartu `Besar`), serta ditempatkan berurutan langsung setelah kartu `Kecil`, `Sedang`, dan `Besar` pada tampilan mobile.
- Kartu menampilkan total pesanan aktif (`pesanan`), `Jumlah box`, `Total pcs` (`1 pcs / box`), `Porsi Produk` (% porsi dari total pesanan produk aktif), serta rincian bar topping (`Octopus`, `Keju`, `Campur`) memakai token warna yang konsisten (`Octopus` `#1E3A8A`).
- Perhitungan memakai kategori pilihan utuh: `Campur` dihitung sebagai satu kategori pilihan tunggal dan tidak dipecah menjadi `Octopus` dan `Keju`.
- Pesanan berstatus `Dibatalkan` tidak ikut dihitung pada kartu Okonomiyaki.

## Sub-fitur: Ringkasan Status Pembayaran

Menampilkan jumlah pesanan operasional berdasarkan status pembayaran, `Lunas` dan `Belum Dibayar`, sebagai indikator operasional pemilik.

### Tujuan
Memberi indikator operasional cepat tentang pembayaran pesanan yang sudah lunas dan yang belum dibayar secara terpisah dari status pesanan.

### Selesai bila
- Kartu **Status Pembayaran** (1 kolom kanan pada baris pertama bento grid, latar merah `#AE3024`) menampilkan **total pesanan operasional** beserta keterangan jumlah pesanan `Dibatalkan` yang tercakup (mis. `total pesanan operasional (termasuk 4 Dibatalkan)`), bar proporsi, serta kotak metrik **Lunas** dan **Belum Dibayar** lengkap dengan persentase terhadap total operasional.
- Angka status pembayaran ditampilkan terpisah dari status pesanan dan konsisten mengikuti filter **Bulan** (`month`) dan **Tahun** (`year`) yang aktif.
- Perubahan pada status pesanan tidak otomatis mengubah angka status pembayaran.

## Sub-fitur: Pipeline Data Science

Menyiapkan dan memeriksa kualitas data pesanan, menyeragamkan nama produk dan topping, serta memvalidasi hasil hitungan sebelum ditampilkan.

### Tujuan
Memastikan data pesanan yang dipakai dashboard sudah bersih, seragam, dan tervalidasi agar angka analisis dapat dipercaya.

### Selesai bila
- Data pesanan diperiksa kelengkapan, duplikasi, dan ketidakkonsistenan format sebelum diolah menjadi analisis.
- Nama produk (`TAKOYAKI`, `OKONOMIYAKI`) dan pilihan topping (`OCTOPUS`, `KEJU`, `CAMPUR`) diseragamkan; `Campur` dicatat sebagai satu label kategori utuh (bukan dipecah menjadi komponen), dan pesanan `Dibatalkan` dikecualikan dari seluruh perhitungan permintaan.
- Hasil agregasi (rekap permintaan, ukuran porsi Takoyaki 5/10/15 pcs, kartu Okonomiyaki 1 pcs, tren mingguan, dan status pembayaran) divalidasi dengan uji silang total, pengecekan konsistensi filter `month`/`year`, dan pengecekan kategori kosong sebelum ditampilkan di dashboard.

## Sub-fitur: Filter Interaktif Dashboard

Menyaring tampilan analisis Dashboard berdasarkan **Bulan** (`month`) dan **Tahun** (`year`) beserta tombol **Reset**.

### Tujuan
Memungkinkan pemilik menyaring ringkasan dan pola pesanan per periode bulan/tahun secara ringkas dan cepat direset.

### Selesai bila
- Bar filter Dashboard hanya menyediakan dropdown **Bulan** (`month`, dengan pilihan `Semua` maupun bulan `Januari`–`Desember`), dropdown **Tahun** (`year`), dan tombol **Reset**; tidak ada filter dropdown `Produk` maupun `Topping` pada Dashboard.
- Setiap perubahan nilai `Bulan` atau `Tahun` maupun penekanan tombol `Reset` memperbarui seluruh kartu metrik, bar rincian, dan grafik `Tren Permintaan Mingguan` secara bersamaan.
- Bila tidak ada data yang cocok dengan periode terpilih, dashboard menampilkan informasi kosong yang jelas tanpa data lama atau angka menyesatkan, dan pesanan `Dibatalkan` tetap dikecualikan dari metrik permintaan pada kondisi filter apa pun.

## Sub-fitur: Indikator Bisnis, Ringkasan, Kartu, dan Grafik

Menyajikan indikator bisnis, kartu rincian produk/porsi, bar topping, dan grafik tren mingguan yang konsisten satu sama lain serta mengikuti filter aktif.

### Tujuan
Menyajikan seluruh kartu indikator, rincian bar, dan grafik yang saling selaras sehingga pemilik membaca satu cerita data yang sama.

### Selesai bila
- Dashboard menampilkan kartu `Rekap Permintaan`, `Status Pembayaran`, kartu porsi Takoyaki (`Kecil`, `Sedang`, `Besar`), kartu `Okonomiyaki` (`1 pcs / box`), dan grafik `Tren Permintaan Mingguan` dengan istilah, angka, satuan (pesanan, box, pcs — tanpa nominal uang), serta token warna yang konsisten (`Octopus` `#1E3A8A` dengan latar badge `#E8EEF7`).
- Saat filter `Bulan` (`month`) atau `Tahun` (`year`) diubah atau direset, seluruh komponen berubah bersamaan mengikuti filter aktif.
- Tidak ada komponen yang menampilkan data lama atau angka yang bertentangan dengan komponen lain saat filter berubah.

## Sub-fitur: Integrasi Hasil Analisis

Menampilkan hasil analisis yang sudah dihitung ke Dashboard Admin melalui kontrak API JSON dan Recharts.

### Tujuan
Menampilkan hasil analisis Data Science ke Dashboard Admin melalui jalur API JSON terpusat tanpa alat visualisasi terpisah.

### Selesai bila
- Dashboard Admin menampilkan hasil analisis dari endpoint analitik (`API-16` s.d. `API-19`) tanpa pemilik perlu membuka alat terpisah.
- Filter **Bulan** (`month`) dan **Tahun** (`year`) diterapkan secara konsisten pada hasil analisis yang ditampilkan.
- Jika sumber hasil analisis tidak tersedia (`502 ANALYTICS_UNAVAILABLE`), dashboard menampilkan pesan kegagalan yang informatif dan fungsi inti pencatatan serta pengelolaan pesanan tetap berjalan.

## Task

### 1. Bangun halaman Dashboard Admin dengan data tiruan

Membangun kerangka halaman Dashboard Admin (`/admin/dashboard`) sesuai `design/sumoyaki-ui.figcraft`: tata letak bento grid 3 baris pada desktop (`≥ 1280 px`), 2 kolom pada tablet (`768–1279 px`), dan 1 kolom bertumpuk pada mobile (`< 768 px`), dilengkapi skeleton loading serta penerapan palet token desain termasuk warna aksen topping `Octopus` Biru Navy (`#1E3A8A`) dengan latar badge `#E8EEF7`.

### 2. Buat komponen ringkasan pesanan per status

Menyajikan total pesanan aktif (`Diproses + Selesai`) sebagai indikator utama metrik permintaan pada kartu `Rekap Permintaan` serta menampilkan jumlah pesanan `Dibatalkan` sebagai informasi operasional terpisah sesuai model tiga status (`DIPROSES`, `SELESAI`, `DIBATALKAN`).

### 3. Buat komponen ringkasan status pembayaran

Membangun kartu `Status Pembayaran` (1 kolom kanan baris pertama, latar `#AE3024`) yang menampilkan total pesanan operasional (termasuk keterangan jumlah pesanan `Dibatalkan`), bar proporsi, serta angka dan persentase `Lunas` dan `Belum Dibayar` secara terpisah dari status pesanan.

### 4. Buat tabel rekap produk dan topping

Disesuaikan dengan desain final `design/sumoyaki-ui.figcraft` menjadi komponen kartu `Rekap Permintaan` (batang progres `div` Tailwind untuk proporsi produk `Takoyaki` & `Okonomiyaki` serta topping `Octopus` `#1E3A8A`, `Keju` `#F4B63F`, `Campur` `#AE3024`) ditambah tiga kartu ukuran porsi Takoyaki sejajar 3 kolom pada baris kedua: `Kecil` (`5 pcs / box`), `Sedang` (`10 pcs / box`), dan `Besar` (`15 pcs / box`) berisi pesanan aktif, `Jumlah box`, `Total pcs`, `Porsi dari Takoyaki`, dan bar topping.

### 5. Buat grafik tren permintaan per periode

Disesuaikan dengan desain final `design/sumoyaki-ui.figcraft` menjadi kartu grafik **Tren Permintaan Mingguan** (menggantikan tren bulanan) menggunakan Recharts `AreaChart` (garis `#AE3024` `3 px`, area `#AE3024` opacity `12%`, grid putus-putus `#F1E6D7`, tooltip `#2B1A10` berisi rentang tanggal minggu & jumlah pesanan aktif) yang membentang 2 kolom sejajar di bawah kartu `Kecil` dan `Sedang`.

### 6. Buat daftar analisis kombinasi topping

Menggantikan tampilan Analisis Kombinasi Topping sesuai desain final `design/sumoyaki-ui.figcraft`: membangun kartu khusus produk **Okonomiyaki** (`1 pcs / box`, label `Produk`) yang sejajar dengan kartu ukuran porsi Takoyaki (`Kecil`, `Sedang`, `Besar`), menampilkan total pesanan aktif, `Jumlah box`, `Total pcs`, `Porsi Produk` (% dari total produk), serta rincian bar topping (`Octopus` `#1E3A8A`, `Keju` `#F4B63F`, `Campur` `#AE3024`).

### 7. Bangun panel filter periode produk topping

Disesuaikan dengan desain final `design/sumoyaki-ui.figcraft`: membangun bar filter Dashboard yang **hanya** menyediakan dropdown **Bulan** (`month`, default `Semua`), dropdown **Tahun** (`year`), tombol **Reset**, serta teks informasi *"Pesanan Dibatalkan tidak dihitung dalam metrik permintaan."* tanpa dropdown filter `Produk` maupun `Topping`.

### 8. Terapkan filter aktif ke seluruh komponen dashboard

Menyinkronkan state filter `month`, `year`, dan aksi `Reset` agar memperbarui seluruh kartu (`Rekap Permintaan`, `Status Pembayaran`, `Kecil`, `Sedang`, `Besar`, `Okonomiyaki`) dan grafik `Tren Permintaan Mingguan` secara serentak.

### 9. Tambahkan empty state dan pesan gagal analisis

Menampilkan keadaan kosong yang informatif saat `meta.empty = true` serta pesan kegagalan ramah pengguna ketika endpoint analitik mengembalikan `502 ANALYTICS_UNAVAILABLE` tanpa memblokir navigasi ke pengelolaan pesanan.

### 10. Sambungkan dashboard ke kontrak API analitik (API-16..API-19)

Menyambungkan Dashboard Admin ke kontrak API analitik `API-16` s.d. `API-19` memakai modul API client Axios terpusat, lalu merender grafik `Tren Permintaan Mingguan` dengan Recharts `AreaChart` serta batang progres rekap menggunakan `div` Tailwind sesuai `design/sumoyaki-ui.figcraft` (Q-19). Filter Dashboard hanya menerima **Bulan** (`month`) dan **Tahun** (`year`) beserta tombol **Reset** (tanpa filter dropdown `Produk` dan `Topping`, Q-23). Perubahan filter memperbarui kartu `Rekap Permintaan`, kartu `Status Pembayaran` (yang tetap menghitung pesanan `Dibatalkan` sesuai Q-36), tiga kartu ukuran porsi Takoyaki (`Kecil`, `Sedang`, `Besar`), kartu khusus `Okonomiyaki` (`1 pcs / box`), dan grafik `Tren Permintaan Mingguan` (2 kolom sejajar di bawah `Kecil` dan `Sedang`, Q-13) secara konsisten. Gunakan token warna topping `Octopus` Biru Navy (`#1E3A8A`, latar badge `#E8EEF7`). Kriteria selesai: keempat endpoint terpakai, tidak ada data statis, tanpa nominal harga, dan perubahan filter `month`/`year` serta `Reset` tercermin di seluruh komponen. Acuan: DS-14, DS-15, DS-16, INT-07, INT-04, Q-13, Q-19, Q-20, Q-23, AC-26, AC-35.

**Prompt:**

```
Hubungkan halaman Dashboard Admin (/admin/dashboard) ke API-16 sampai API-19 melalui modul Axios terpusat sesuai desain final design/sumoyaki-ui.figcraft. Sediakan hanya kontrol filter Bulan (month, termasuk opsi Semua), Tahun (year), dan tombol Reset (jangan menampilkan dropdown filter Produk atau Topping). Render bento grid 3 baris yang terdiri atas: (1) kartu Rekap Permintaan dan kartu Status Pembayaran (memuat seluruh pesanan operasional termasuk Dibatalkan), (2) tiga kartu ukuran porsi Takoyaki (Kecil 5 pcs/box, Sedang 10 pcs/box, Besar 15 pcs/box), serta (3) grafik Tren Permintaan Mingguan (Recharts AreaChart membentang 2 kolom di bawah kartu Kecil dan Sedang) dan kartu khusus Okonomiyaki (1 pcs/box berisi pesanan aktif, jumlah box, total pcs, porsi dari total produk, serta rincian bar topping Octopus/Keju/Campur). Terapkan warna aksen topping Octopus #1E3A8A (latar badge #E8EEF7), tampilkan empty state saat meta.empty = true, dan tampilkan pesan kegagalan informatif saat 502 ANALYTICS_UNAVAILABLE. Jangan memakai data statis atau nominal harga; sertakan pengujian untuk dua kombinasi filter bulan/tahun berbeda serta tombol Reset.
```

### 11. Bangun pipeline pembersihan dan pemetaan kategori topping

Membangun pipeline pembersihan dan pemetaan data untuk Data Science dan GenAI: menyeragamkan nama produk menjadi TAKOYAKI/OKONOMIYAKI, serta memetakan label topping historis (Campur, Keju, Octopus) ke nilai topping_option OCTOPUS/KEJU/CAMPUR. Aturan wajib: tidak ada nilai Polos maupun Sosis karena keduanya bukan pilihan operasional; Campur dihitung sebagai SATU kategori dan tidak dipecah menjadi komponen Octopus/Keju; jangan menyimpulkan komposisi Campur atau kebutuhan bahan baku. Rujukan dataset tunggal DATA_REVISI_2.0; jangan mengubah baris historis agar cocok dengan aturan baru. Kriteria selesai: seluruh baris berhasil dipetakan tanpa nilai tak dikenal, tidak ada kolom jumlah komponen, dan laporan pemetaan tersedia. Acuan: DS-02, DS-03, DS-04, Q-35, BR-09.

**Prompt:**

```
Bangun pipeline pembersihan (Python + Pandas/NumPy) untuk dataset DATA_REVISI_2.0: normalisasi nama produk ke TAKOYAKI dan OKONOMIYAKI, lalu petakan kolom topping ke topping_option dengan nilai OCTOPUS, KEJU, CAMPUR. Jangan membuat pemetaan untuk Polos atau Sosis dan jangan menambahkan kategori lain. Jangan memecah Campur menjadi Octopus dan Keju, dan jangan menghitung komponen apa pun darinya. Tangani duplikasi dan format tanggal, pertahankan seluruh baris historis tanpa mengubah nilainya, dan hasilkan laporan: jumlah baris per kategori topping setelah pemetaan, daftar nilai tak dikenal (harus kosong), serta catatan bahwa Campur adalah satu label. Simpan output bersih ke berkas terpisah tanpa menimpa data sumber.
```

### 12. Sediakan endpoint ringkasan pesanan per status

Menyediakan agregasi `total_orders` (pesanan aktif `DIPROSES + SELESAI` tanpa `DIBATALKAN`) dan `by_status` (`DIPROSES`, `SELESAI`, `DIBATALKAN`) pada `GET /api/v1/dashboard/summary` (`API-16`) dengan dukungan filter `month` dan `year`.

### 13. Sediakan endpoint ringkasan status pembayaran

Menyediakan ringkasan jumlah pesanan per status pembayaran (`BELUM_DIBAYAR`/`LUNAS`) sesuai FR-30 dan bagian `API-16` `by_payment_status`. Aturan: ringkasan ini MENGHITUNG SELURUH pesanan operasional pada periode filter (`month`, `year`), TERMASUK yang berstatus `DIBATALKAN` (Q-36), sehingga totalnya dapat berbeda dari `total_orders` yang merupakan metrik permintaan dan mengecualikan `Dibatalkan` (BR-14). Status pembayaran pada pesanan `Dibatalkan` masih dapat diperbarui dan tidak ada pengelolaan refund pada MVP (Q-26). Sertakan `metric_definitions` yang menjelaskan perbedaan kedua definisi agar tidak tertukar. Kriteria selesai: total `by_payment_status` = jumlah seluruh pesanan operasional pada periode filter `month`/`year`, termasuk `Dibatalkan`, dan angkanya konsisten dengan `by_status`. Acuan: FR-30, AC-12, Q-26, Q-36, BR-14, API-16.

**Prompt:**

```
Sediakan agregasi ringkasan status pembayaran untuk endpoint GET /api/v1/dashboard/summary (bagian by_payment_status) dengan dukungan filter month dan year. Hitung jumlah pesanan per status pembayaran (BELUM_DIBAYAR, LUNAS) untuk SEMUA pesanan pada periode filter, termasuk pesanan berstatus DIBATALKAN sesuai Q-36. Jangan menerapkan filter pengecualian Dibatalkan pada agregasi ini, karena pengecualian itu hanya berlaku untuk metrik permintaan (total_orders, produk, porsi Takoyaki, kartu Okonomiyaki, topping, dan tren mingguan). Tambahkan metric_definitions yang menuliskan perbedaan kedua definisi secara eksplisit. Pastikan status pembayaran pada pesanan Dibatalkan tetap dapat diubah (Q-26) dan tidak ada logika refund. Uji dengan data yang memuat pesanan Dibatalkan dan tunjukkan bahwa total by_payment_status sama dengan jumlah seluruh pesanan operasional, sedangkan total_orders lebih kecil.
```

### 14. Sediakan endpoint rekap produk dan topping

Menyediakan endpoint rekap produk dan topping pada `GET /api/v1/analytics/products` (`API-18`) dan `GET /api/v1/analytics/toppings` (`API-17`) untuk menyuplai kartu `Rekap Permintaan` serta tiga kartu ukuran porsi Takoyaki (`Kecil` `5`, `Sedang` `10`, `Besar` `15` pcs/box). Definisi metrik wajib: `topping_frequency` = jumlah baris item (atau pesanan sesuai grain yang didefinisikan di `metric_definitions`) dengan pilihan topping tersebut, dan `topping_box_count` = jumlah box pada baris item dengan pilihan topping tersebut, ditambah turunan `qty_pcs` (`box_quantity * pieces_per_box`). Semuanya dihitung dari `topping_option` (`OCTOPUS`/`KEJU`/`CAMPUR`), BUKAN dari jumlah komponen topping, karena komponen `Campur` tidak dicatat (Q-05, Q-35). Filter yang diterima hanya `month` dan `year` (tanpa filter `product_type` dan `topping_option`, Q-23). Pesanan `DIBATALKAN` dikecualikan pada rekap ini (BR-14). Sertakan `meta.filters`, `metric_definitions`, dan `meta.empty`. Kriteria selesai: angka cocok dengan uji silang manual, `Campur` muncul sebagai satu kategori utuh, dan tidak ada metrik komponen atau harga. Acuan: FR-23, DS-08, DS-09, BR-09, BR-14, Q-23, Q-35, API-17, API-18.

**Prompt:**

```
Sediakan agregasi rekap produk, ukuran porsi Takoyaki (5, 10, 15 pcs/box), dan topping untuk API-17 dan API-18. Hitung topping_frequency sebagai jumlah baris order_items dengan topping_option tertentu, topping_box_count sebagai total box_quantity pada baris dengan topping_option tersebut, serta rincian per ukuran porsi (order_count, box_quantity, qty_pcs, persentase porsi, dan sebaran topping OCTOPUS/KEJU/CAMPUR). Jangan menghitung jumlah komponen topping, jangan memecah CAMPUR menjadi OCTOPUS/KEJU, dan jangan menyertakan nominal harga. Terima hanya filter month dan year. Kecualikan pesanan berstatus DIBATALKAN. Sertakan meta berisi filters ({ month, year }), generated_at, empty, excluded_status, dan metric_definitions. Uji dengan data historis DATA_REVISI_2.0 (Campur 173, Keju 132, Octopus 66) dan pastikan CAMPUR tampil sebagai satu kategori utuh.
```

### 15. Sediakan endpoint tren permintaan per periode

Disesuaikan dengan desain final `design/sumoyaki-ui.figcraft`: menyediakan `GET /api/v1/analytics/trends` (`API-19`) dengan agregasi **per minggu** (`granularity: "week"`, menggantikan bulanan) yang menghitung jumlah pesanan aktif per minggu (`week_label`, `date_range`, `order_count`) sesuai filter `month` dan `year` serta mengecualikan pesanan `DIBATALKAN`.

### 16. Sediakan endpoint analisis kombinasi topping

Menggantikan agregasi kombinasi topping untuk menyuplai kebutuhan kartu khusus produk **Okonomiyaki** (`1 pcs / box`) pada Dashboard sesuai desain final `design/sumoyaki-ui.figcraft`: menyediakan rincian terstruktur produk `OKONOMIYAKI` (`pieces_per_box: 1`, total pesanan aktif `order_count`, `box_quantity`, `qty_pcs`, persentase porsi terhadap total produk `product_share_pct`, serta rincian pilihan topping `OCTOPUS`, `KEJU`, `CAMPUR`) yang sejajar skemanya dengan rincian ukuran porsi `TAKOYAKI` (`5`, `10`, `15` pcs/box) pada `API-18`/`API-17`. Nilai topping tetap dihitung sebagai kategori utuh (`Campur` TIDAK dipecah menjadi komponen) dan pesanan `DIBATALKAN` dikecualikan (BR-14). Kriteria selesai: angka pesanan aktif, box, total pcs, persentase porsi produk, dan rincian bar topping Okonomiyaki cocok dengan hitungan manual pada periode filter `month`/`year`. Acuan: FR-25, DS-08, BR-09, BR-10, BR-14, Q-23, Q-35, API-17, API-18.

**Prompt:**

```
Sediakan agregasi rincian khusus produk OKONOMIYAKI (1 pcs / box) yang sejajar struktur datanya dengan rincian ukuran porsi TAKOYAKI (5, 10, 15 pcs / box) untuk mengisi kartu Okonomiyaki pada Dashboard Admin (menggantikan kombinasi topping). Hitung jumlah pesanan unik aktif (order_count), total box (box_quantity), total pcs (qty_pcs = box_quantity * 1), persentase porsi dari seluruh produk aktif (product_share_pct), serta rincian per topping_option (OCTOPUS, KEJU, CAMPUR) tanpa memecah CAMPUR menjadi komponen. Terapkan filter month dan year serta kecualikan pesanan berstatus DIBATALKAN. Uji dengan data historis DATA_REVISI_2.0 (94 baris Okonomiyaki 1 pcs) dan buktikan konsistensi totalnya terhadap ringkasan produk utama.
```

### 17. Terapkan filter analisis pada semua endpoint

Menerapkan validasi Joi dan penyaringan parameter `month` dan `year` secara seragam pada seluruh endpoint analitik (`API-16` s.d. `API-19` serta `DSC-01`), menghapus dukungan filter dropdown `product_type` dan `topping_option` dari spesifikasi filter Dashboard, serta menggemakan `{ month, year }` pada `meta.filters`.

### 18. Validasi hasil hitungan dengan uji silang

Melakukan uji silang antara hasil agregasi Python/API (kartu `Rekap Permintaan`, `Status Pembayaran`, porsi Takoyaki `5`/`10`/`15` pcs, kartu `Okonomiyaki` `1` pcs, dan `Tren Permintaan Mingguan`) terhadap perhitungan manual atas dataset `DATA_REVISI_2.0`.

### 19. Tangani kegagalan sumber analisis secara informatif

Memastikan backend mengembalikan `502 ANALYTICS_UNAVAILABLE` secara konsisten apabila sumber analisis Data Science gagal diakses tanpa mengganggu endpoint operasional pencatatan dan pengelolaan pesanan.

### 20. Susun Data Dictionary dan definisi metrik analitik

PIC usulan: Durratul Muna atau Ananda Azkia (perlu konfirmasi). Melengkapi DS-05 dan DEL-08 sekaligus menjadi acuan konsistensi metrik antara backend, Data Science, dan UI sesuai desain final `design/sumoyaki-ui.figcraft`. Isi wajib: definisi setiap kolom/field yang dipakai analisis, termasuk `topping_option` (`OCTOPUS`/`KEJU`/`CAMPUR`), `box_quantity`, `pieces_per_box`, dan `qty_pcs` sebagai nilai turunan (`box_quantity * pieces_per_box`), parameter filter Dashboard (`month`, `year`), agregasi mingguan pada `Tren Permintaan Mingguan`, serta metrik kartu ukuran porsi Takoyaki (`5`/`10`/`15` pcs) dan kartu khusus `Okonomiyaki` (`1` pcs). Definisi metrik topping yang harus ditetapkan: `topping_frequency` = jumlah baris item dengan pilihan topping tersebut, dan `topping_box_count` = jumlah box pada baris item dengan pilihan topping tersebut (bukan jumlah komponen topping). Wajib dicatat bahwa `Campur` adalah satu kategori pilihan utuh dan tidak dipecah menjadi `Octopus`/`Keju`, serta token warna visual `Octopus` memakai Biru Navy (`#1E3A8A`) dengan latar badge `#E8EEF7`. Metrik permintaan (`total_orders`, rekap produk, ukuran porsi Takoyaki, kartu Okonomiyaki, topping, tren mingguan) mengecualikan pesanan `DIBATALKAN`, sedangkan ringkasan status pembayaran (`by_payment_status`) menghitung seluruh pesanan operasional termasuk `DIBATALKAN` (Q-36). Rujukan dataset tunggal `DATA_REVISI_2.0`. Acuan: DS-04, DS-05, DS-08, DS-09, BR-09, BR-14, DEL-08, Q-05, Q-13, Q-23, Q-35, Q-36.

**Prompt:**

```
Susun Data Dictionary dan definisi metrik analitik sebagai satu dokumen acuan yang dipakai backend, Data Science, dan UI sesuai desain final Dashboard Sumoyaki. Dokumentasikan setiap kolom yang dipakai analisis, termasuk topping_option (OCTOPUS/KEJU/CAMPUR), box_quantity, pieces_per_box, dan qty_pcs sebagai nilai turunan dari box_quantity x pieces_per_box (bukan input terpisah dan tanpa kolom harga). Tetapkan definisi metrik: topping_frequency (jumlah baris order_items dengan topping_option tertentu), topping_box_count (jumlah box_quantity pada baris tersebut, bukan jumlah komponen topping), rincian kartu ukuran porsi Takoyaki (Kecil 5, Sedang 10, Besar 15 pcs/box) dan kartu khusus Okonomiyaki (1 pcs/box beserta porsi dari total produk), agregasi Tren Permintaan Mingguan (jumlah pesanan aktif per minggu), serta parameter filter Dashboard yang hanya memakai month dan year. Nyatakan bahwa Campur dihitung sebagai satu kategori utuh dan catat token warna aksen topping Octopus (#1E3A8A, latar badge #E8EEF7). Bedakan secara tegas metrik permintaan (mengecualikan status DIBATALKAN) dari ringkasan status pembayaran by_payment_status (menghitung seluruh pesanan operasional termasuk DIBATALKAN sesuai Q-36). Cantumkan sumber dataset tunggal DATA_REVISI_2.0 serta catatan kode historis SMY-001..SMY-354 untuk seeding/pengujian.
```
