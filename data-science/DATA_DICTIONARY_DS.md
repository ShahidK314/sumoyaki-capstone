# Data Dictionary & Definisi Metrik Analitik Sumoyaki (A26-CS270)

Dokumen ini menjadi satu-satunya acuan definisi kolom dataset, skema tabel operasional, tipe data, aturan bisnis, token visual, dan metrik analitik antara **Backend** (`backend/src/services/analyticsService.js`), **Data Science** (`data-science/src/cleaning_pipeline.py`, `data-science/notebook/ANALISIS_SUMOYAKI.ipynb`), **GenAI** (`ai-service/`), dan **Frontend Dashboard Admin** (`design/sumoyaki-ui.figcraft`, `docs/features/06-dashboard-analisis.md`).

> **Sumber Dataset Tunggal:** `docs/DATA_FINAL.xlsx` (sheet `Data_Pesanan`: **997 baris item**, **948 pesanan unik** `SMY-001`..`SMY-948`, **311 pelanggan anonim**, **14 kolom aktual**; pesanan baru operasional memakai format `SMY-YYYYMMDD-XXXXXX` sesuai `BR-03`).
>
> **Periode & Komposisi:** 11 pekan pengantaran serentak setiap hari Minggu (`2026-08-30` s.d. `2026-11-08`), terdiri atas **525 baris (52,7%) Data Primer UMKM** dari catatan pesanan WhatsApp dan **472 baris (47,3%) Data Sintetis** untuk melengkapi histori 11 pekan dengan distribusi menyerupai data asli.

---

## 1. Struktur & Data Dictionary Dataset Master (`docs/DATA_FINAL.xlsx`)

### 1.1 Struktur Data Sheet `Data_Pesanan`

- Satu baris merepresentasikan satu item varian dalam satu nota pesanan (`kode_pesanan`).
- Pesanan yang memuat lebih dari satu varian memiliki beberapa baris dengan `kode_pesanan` yang sama (49 pesanan multi-item pada `DATA_FINAL.xlsx`).
- **Takoyaki** tersedia dalam ukuran isi `5`, `10`, dan `15` pcs/box × 3 varian topping (`Campur`, `Keju`, `Octopus`).
- **Okonomiyaki** tersedia dalam ukuran isi `1` pcs/box × 3 varian topping (`Campur`, `Keju`, `Octopus`).

> **Catatan Konsistensi Kolom & `split`:** Jumlah kolom aktual pada sheet `Data_Pesanan` di `docs/DATA_FINAL.xlsx` adalah **14 kolom** (`kode_pesanan` s.d. `kategori_sumber`). Pembagian `split` temporal untuk evaluasi Data Science — **Minggu 1–9 (`2026-08-30` s.d. `2026-10-25`) sebagai `train`** dan **Minggu 10–11 (`2026-11-01` s.d. `2026-11-08`) sebagai `test`** — ditentukan langsung berdasarkan kolom `tanggal_pengantaran` (bukan kolom `split` terpisah di file Excel).

### 1.2 Daftar 14 Kolom Aktual (`Data_Pesanan`)

| No | Nama Kolom | Tipe Data | Contoh Nilai | Keterangan & Aturan Bisnis |
| --- | --- | --- | --- | --- |
| 1 | `kode_pesanan` | `string (TEXT)` | `SMY-001` | Kode unik transaksi/nota pesanan (`SMY-001` s.d. `SMY-948`). |
| 2 | `nomor_wa_dummy` | `string (TEXT)` | `085300001107` | Nomor WhatsApp simulasi 12 digit (wajib dibaca sebagai teks dengan `dtype={"nomor_wa_dummy": str}` agar angka `0` di depan tidak hilang). |
| 3 | `customer_id_dummy` | `string (TEXT)` | `CUST-D100` | ID unik pelanggan anonim (311 pelanggan unik, tanpa nama asli). |
| 4 | `tanggal_pesanan` | `date (YYYY-MM-DD)` | `2026-08-24` | Tanggal masuknya pesanan dari pelanggan (`2026-08-24` s.d. `2026-11-07`). |
| 5 | `tanggal_pengantaran` | `date (YYYY-MM-DD)` | `2026-08-30` | Jadwal pengantaran serentak setiap hari Minggu selama 11 pekan (`2026-08-30` s.d. `2026-11-08`); dasar filter Dashboard & penentu temporal `split` Minggu 1–9 (`train`) vs Minggu 10–11 (`test`). |
| 6 | `jenis_produk` | `string (TEXT)` | `Takoyaki` | Jenis menu yang dipesan: `Takoyaki` (788 item) atau `Okonomiyaki` (209 item). |
| 7 | `isi_per_box` | `integer (INT)` | `10` | Jumlah potongan per kemasan: `5`, `10`, atau `15` (`Takoyaki`); `1` (`Okonomiyaki`). |
| 8 | `jumlah_box` | `integer (INT)` | `2` | Jumlah kemasan/box yang dipesan untuk item tersebut (rentang `1` s.d. `5`). |
| 9 | `qty_pcs` | `integer (INT)` | `20` | Total produksi (hasil perkalian `isi_per_box * jumlah_box`), bukan input terpisah. |
| 10 | `topping` | `string (TEXT)` | `Campur` | Varian topping: `Campur` (498 item), `Keju` (317 item), atau `Octopus` (182 item). |
| 11 | `status_pesanan` | `string (TEXT)` | `Selesai` | Status akhir pesanan: `Selesai` (904 pesanan / 949 item) atau `Dibatalkan` (44 pesanan / 48 item). |
| 12 | `metode_pembayaran` | `string (TEXT)` | `Transfer Bank` | Metode pembayaran pelanggan: `Transfer Bank` atau `Tunai` (dicatat di `notes` operasional bila perlu; tanpa nominal harga). |
| 13 | `status_pembayaran` | `string (TEXT)` | `Lunas` | Status pelunasan: `Lunas` (selaras dengan `Selesai` pada dataset master) atau `Belum Dibayar` (selaras dengan `Dibatalkan` pada dataset master). |
| 14 | `kategori_sumber` | `string (TEXT)` | `Data Primer UMKM (Bukan Dummy)` | Penanda sumber data: `Data Primer UMKM (Bukan Dummy)` (525 item / 52,7%) atau `Data Sintetis (Dummy)` (472 item / 47,3%). |

### 1.3 Catatan Sumber Data, Privasi, & Normalisasi

- **Privasi & Penanggalan Simulasi:** Nomor WhatsApp dan ID pelanggan pada dataset master adalah data simulasi anonim (`dummy`) untuk menjaga privasi pelanggan mitra.
- **Normalisasi Varian Menu:** Pesanan tanpa keterangan topping dinormalisasi ke kategori standar `Campur`, dan varian di luar menu reguler disederhanakan agar konsisten dengan 3 pilihan topping utama (`Campur`, `Keju`, `Octopus`).
- **Panduan Evaluasi & Split:**
  - **Menghitung Permintaan Sah & Kebutuhan Produksi:** Wajib memfilter `status_pesanan == 'Selesai'` (atau `!= 'Dibatalkan'`) terlebih dahulu agar 44 transaksi batal (48 item) tidak ikut terhitung.
  - **Menghitung Jumlah Pesanan (Nota):** Gunakan `nunique(kode_pesanan)` (948 total / 904 selesai), bukan jumlah baris tabel, karena satu pesanan dapat berisi beberapa item varian.
  - **Batasan Pemodelan:** Analisis deskriptif pada notebook `ANALISIS_SUMOYAKI.ipynb` **tidak menerapkan *time-series forecasting*** karena kedalaman historis baru mencakup 11 pekan (lihat Bagian 7).

> **Larangan Keras MVP:** Tidak ada kolom, field API, maupun perhitungan nominal harga/pendapatan (`price_per_box`, `total_price`) di seluruh lapisan database, Data Science, API, maupun UI. Analisis difokuskan pada volume produksi (`jumlah_box` dan `qty_pcs`).

---

## 2. Skema Database Operasional (PostgreSQL / Prisma)

### 2.1 Tabel `orders` (Pesanan)

| Field | Tipe | Nilai / Format | Keterangan & Aturan Domain |
| --- | --- | --- | --- |
| `id` | `UUID` | Primary key | Identitas internal pesanan. |
| `order_code` | `String` (unik) | `SMY-YYYYMMDD-XXXXXX` (baru) / `SMY-001`..`SMY-948` (historis) | Kode pesanan unik (`BR-03`). Kode historis didukung untuk seeding & uji silang `DATA_FINAL.xlsx`. |
| `customer_name` | `String` | Nama pelanggan / `customer_id_dummy` | Nama atau identitas pelanggan pada nota pesanan (wajib untuk pelacakan publik bersama `order_code` atau WA). |
| `customer_whatsapp` | `String` | 12 digit awalan `0` (mis. `085300001107`) | Nomor WhatsApp pelanggan; pada data seed diambil dari `nomor_wa_dummy` sebagai string teks utuh. |
| `fulfillment_date` | `DATE` | `YYYY-MM-DD` (ISO 8601) | Hanya menyimpan tanggal (`Q-34`), dipetakan dari `tanggal_pengantaran`. Penyebutan jam dari teks chat ditandai pada `uncertain_fields` tanpa disimpan ke kolom ini. Menjadi dasar filter `month` dan `year` pada Dashboard. |
| `status` | `Enum` | `DIPROSES` \| `SELESAI` \| `DIBATALKAN` | Status awal pesanan baru `DIPROSES`. Transisi sah: `DIPROSES -> SELESAI` atau `DIPROSES -> DIBATALKAN` (`SELESAI` dan `DIBATALKAN` bersifat terminal, `BR-04`). |
| `payment_status` | `Enum` | `BELUM_DIBAYAR` \| `LUNAS` | Terpisah dari `status` pesanan (`BR-05`, `BR-17`). Status pembayaran pada pesanan `DIBATALKAN` tetap dapat diperbarui dan tidak ada pengelolaan refund pada MVP (`Q-26`). |

### 2.2 Tabel `order_items` (Item Pesanan)

| Field | Tipe | Nilai / Format | Keterangan & Aturan Domain |
| --- | --- | --- | --- |
| `product_type` | `Enum` | `TAKOYAKI` \| `OKONOMIYAKI` | Nama produk diseragamkan di backend & Data Science (`DS-02`). |
| `pieces_per_box` | `Integer` | `TAKOYAKI`: `5`, `10`, `15`<br>`OKONOMIYAKI`: `1` | Ukuran porsi per box (`BR-10`). Tidak menerima nilai di luar ketentuan tersebut. |
| `box_quantity` | `Integer` | `>= 1` | Jumlah box yang dipesan pada baris item. |
| `qty_pcs` | `Integer` (turunan) | `box_quantity * pieces_per_box` | Nilai turunan murni (`BR-10`), **bukan** kolom tersimpan atau input terpisah di `order_items`. |
| `topping_option` | `Enum` | `OCTOPUS` \| `KEJU` \| `CAMPUR` | Satu pilihan kategori utuh per baris `order_items` (`BR-09`, `Q-35`). **Dilarang** menambah `Polos`/`Sosis`, **dilarang** membuat tabel `order_item_toppings`, dan `CAMPUR` **tidak** dipecah menjadi komponen. |

---

## 3. Parameter Filter Dashboard

Seluruh endpoint analitik (`API-16` s.d. `API-19` dan `DSC-01`) menggunakan kontrak filter yang seragam (`analyticsFilterQuerySchema`):

| Parameter | Tipe | Validasi | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `month` | `Integer \| null` | `1..12` (opsional) | `null` (`Semua`) | Menyaring `fulfillment_date` berdasarkan bulan kalender (`1` = Januari .. `12` = Desember). |
| `year` | `Integer \| null` | `2000..2100` (opsional) | `null` | Menyaring `fulfillment_date` berdasarkan tahun 4 digit. |

- **Tidak ada** filter dropdown `product_type` maupun `topping_option` pada Dashboard (`Q-23`, `DS-14`). Permintaan API dengan parameter selain `month` dan `year` ditolak dengan `422 VALIDATION_ERROR`.
- Setiap respons analitik menggemakan filter aktif pada `meta.filters` (`{ month, year }`), `meta.empty`, `meta.excluded_status: "DIBATALKAN"`, `meta.generated_at`, dan `meta.metric_definitions`.

---

## 4. Definisi Metrik Analitik & Pemisahan Pesanan `DIBATALKAN`

### 4.1 Perbedaan Tegas: Metrik Permintaan vs Status Pembayaran (`Q-36`, `BR-14`)

| Kelompok Metrik | Endpoint | Status yang Dihitung | Status `DIBATALKAN` |
| --- | --- | --- | --- |
| **Metrik Permintaan** (`total_orders`, Rekap Produk, Porsi Takoyaki, Kartu Okonomiyaki, Topping, Tren Mingguan) | `API-16` (`total_orders`), `API-17`, `API-18`, `API-19` | `DIPROSES` + `SELESAI` (pesanan aktif) | **Dikecualikan** pada level query (`status != 'DIBATALKAN'`). |
| **Ringkasan Status Operasional** (`by_status`) | `API-16` | `DIPROSES`, `SELESAI`, `DIBATALKAN` | Baris `DIBATALKAN` dicatat terpisah sebagai informasi operasional. |
| **Ringkasan Status Pembayaran** (`by_payment_status`) | `API-16` | **Seluruh pesanan operasional** (`DIPROSES` + `SELESAI` + `DIBATALKAN`) | **Tetap dihitung** sesuai `Q-36` sehingga total `by_payment_status` >= `total_orders`. |

### 4.2 Metrik Produk, Ukuran Porsi Takoyaki, & Kartu Okonomiyaki (`API-18`)

- **`order_count`**: Jumlah pesanan unik aktif (`status != 'DIBATALKAN'`) yang memuat produk atau ukuran porsi tersebut pada periode filter.
- **`box_quantity`**: Total `box_quantity` dari seluruh baris `order_items` aktif yang cocok.
- **`qty_pcs`**: Total nilai turunan `box_quantity * pieces_per_box` dari seluruh baris `order_items` aktif yang cocok.
- **`takoyaki_share_pct`**: Persentase `order_count` ukuran porsi Takoyaki (`Kecil` 5, `Sedang` 10, `Besar` 15 pcs/box) terhadap total pesanan unik aktif `TAKOYAKI` (dibulatkan ke bilangan bulat terdekat).
- **`product_share_pct`**: Persentase `order_count` suatu produk (`TAKOYAKI` atau `OKONOMIYAKI`) terhadap total pesanan produk aktif (`tako_orders + okono_orders`, dibulatkan ke bilangan bulat terdekat).
- **Kartu Khusus `Okonomiyaki` (`1 pcs / box`)**: Memiliki struktur metrik yang sejajar dengan tiga kartu ukuran porsi Takoyaki (`Kecil`, `Sedang`, `Besar`), menampilkan `order_count`, `box_quantity`, `qty_pcs` (`box_quantity * 1`), `product_share_pct`, dan rincian `toppings` (`OCTOPUS`, `KEJU`, `CAMPUR`).

### 4.3 Metrik Pilihan Topping (`API-17` & Rincian Bar Topping Kartu)

- **`topping_frequency`**: Jumlah baris `order_items` pada pesanan aktif (`status != 'DIBATALKAN'`) yang memiliki `topping_option` tertentu (`OCTOPUS`, `KEJU`, atau `CAMPUR`).
- **`topping_box_count`**: Total `box_quantity` pada baris `order_items` aktif dengan `topping_option` tersebut — **bukan** jumlah komponen topping.
- **`share_pct`**: Persentase `topping_frequency` pilihan topping terhadap total `topping_frequency` seluruh item aktif.
- **Aturan `CAMPUR` (`Q-35`, `BR-09`)**: `CAMPUR` dihitung sebagai satu kategori pilihan utuh dan **tidak pernah** dipecah ke `OCTOPUS` atau `KEJU`.

### 4.4 Metrik Tren Permintaan Mingguan (`API-19`)

- **`granularity`**: `"week"` (menggantikan tren bulanan sesuai `Q-13`, `DS-15`).
- **`week_label`**: Label sumbu horizontal mingguan berurutan (`Mgg 1`, `Mgg 2`, dst.).
- **`date_range`**: Rentang tanggal Senin–Minggu dalam format singkat Indonesia (mis. `30 Nov–6 Des 2026` atau `10–16 Agu 2026`).
- **`order_count`**: Jumlah pesanan unik aktif (`status != 'DIBATALKAN'`) yang jatuh pada minggu `fulfillment_date` tersebut setelah filter `month`/`year`.

---

## 5. Token Warna Visual Topping & Grafik (`design/sumoyaki-ui.figcraft`)

| Kategori / Elemen | Warna Aksen / Garis | Latar Badge / Area |
| --- | --- | --- |
| Topping `OCTOPUS` | Biru Navy `#1E3A8A` | `#E8EEF7` |
| Topping `KEJU` | Kuning Emas `#F4B63F` | `#FFF1CC` |
| Topping `CAMPUR` | Merah Terakota `#AE3024` | `#FFE9D9` |
| Grafik `Tren Permintaan Mingguan` | Garis `#AE3024` (`3 px`) | Area `#AE3024` opacity `12%`, grid `#F1E6D7`, tooltip `#2B1A10` |
| Kartu `Status Pembayaran` | Latar `#AE3024` | Teks kontras terang |

---

## 6. Penanganan Kondisi Kosong & Kegagalan Analisis

- **Periode Kosong (`meta.empty = true`)**: Seluruh angka metrik bernilai `0` (dan `points = []` pada tren mingguan) disertai `meta.message` agar UI menampilkan empty state yang jelas tanpa data lama.
- **Sumber Analisis Tidak Tersedia (`502 ANALYTICS_UNAVAILABLE`)**: Endpoint analitik mengembalikan error `502` dengan kode `ANALYTICS_UNAVAILABLE` dan pesan informatif tanpa membocorkan detail SQL/PII serta tanpa memblokir endpoint operasional pencatatan dan pengelolaan pesanan.

---

## 7. Ringkasan Temuan, Keterbatasan Data Sintetis, & Alasan Tanpa Forecasting

Bagian ini merangkum temuan deskriptif dan batasan metodologi dari notebook `data-science/notebook/ANALISIS_SUMOYAKI.ipynb` menggunakan subset valid (`status_pesanan == 'Selesai'`: **904 transaksi unik**, **1.379 box**, **10.896 pcs**) selama 11 pekan pengantaran (`2026-08-30` s.d. `2026-11-08`):

- **Rekonsiliasi Rasio Produk (Box vs Pcs):**
  - Berdasarkan **jumlah kemasan (`jumlah_box`)**: **Takoyaki 84,0% (`1.158 box`)** vs **Okonomiyaki 16,0% (`221 box`)**.
  - Berdasarkan **jumlah satuan (`qty_pcs`)**: **Takoyaki 98,0% (`10.675 pcs`)** vs **Okonomiyaki 2,0% (`221 pcs`)**. Perbedaan ini wajar karena 1 box Takoyaki berisi `5`, `10`, atau `15` pcs sedangkan 1 box Okonomiyaki berisi `1` pcs.
- **Stabilitas Transaksi vs Fluktuasi Volume:** Jumlah pesanan valid stabil di rentang **78–85 transaksi/minggu** (rata-rata ~82 transaksi atau **991 pcs/minggu**), dengan puncak produksi pada **Minggu ke-3 (`164 box` / `1.437 pcs`)**.
- **Keterbatasan Data Sintetis:** Dataset menggabungkan **525 baris (52,7%) Data Primer UMKM** dan **472 baris (47,3%) Data Sintetis**. Proporsi data sintetis terkonsentrasi di awal periode (**Minggu ke-1 dan ke-2** didominasi data sintetis), sedangkan **Minggu ke-3 s.d. ke-11** didominasi data primer. Oleh karena itu, kestabilan volume mingguan tidak boleh diinterpretasikan sebagai pertumbuhan organik murni sejak minggu pertama.
- **Alasan Tidak Menerapkan *Time-Series Forecasting*:** Dengan kedalaman historis yang baru mencakup **11 pekan**, dataset belum memadai untuk menangkap pola musiman tahunan maupun melatih model *time-series forecasting* yang andal. Fokus analisis ditetapkan pada **eksplorasi deskriptif dan pemantauan tren**.
