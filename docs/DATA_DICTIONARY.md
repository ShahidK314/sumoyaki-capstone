# Data Dictionary & Definisi Metrik Analitik Sumoyaki (A26-CS270)

Dokumen ini menjadi satu-satunya acuan definisi kolom, tipe data, aturan bisnis, token visual, dan metrik analitik antara **Backend** (`backend/src/services/analyticsService.js`), **Data Science** (`data-science/src/cleaning_pipeline.py`), dan **Frontend Dashboard Admin** (`design/sumoyaki-ui.figcraft`, `docs/features/06-dashboard-analisis.md`).

> **Sumber Dataset Tunggal:** `docs/DATA_REVISI_2.0.xlsx` (371 baris item dari 354 pesanan historis/sintetis dengan kode `SMY-001`..`SMY-354` untuk seeding dan pengujian; pesanan baru operasional memakai format `SMY-YYYYMMDD-XXXXXX` sesuai `BR-03`).

---

## 1. Data Dictionary Kolom & Field Inti

### 1.1 Tabel `orders` (Pesanan)

| Field | Tipe | Nilai / Format | Keterangan & Aturan Domain |
| --- | --- | --- | --- |
| `id` | `UUID` | Primary key | Identitas internal pesanan. |
| `order_code` | `String` (unik) | `SMY-YYYYMMDD-XXXXXX` (baru) / `SMY-001`..`SMY-354` (historis) | Kode pesanan unik (`BR-03`). Kode historis didukung untuk seeding & uji silang `DATA_REVISI_2.0`. |
| `fulfillment_date` | `DATE` | `YYYY-MM-DD` (ISO 8601) | Hanya menyimpan tanggal (`Q-34`). Penyebutan jam dari teks chat ditandai pada `uncertain_fields` tanpa disimpan ke kolom ini. Menjadi dasar filter `month` dan `year` pada Dashboard. |
| `status` | `Enum` | `DIPROSES` \| `SELESAI` \| `DIBATALKAN` | Status awal pesanan baru `DIPROSES`. Transisi sah: `DIPROSES -> SELESAI` atau `DIPROSES -> DIBATALKAN` (`SELESAI` dan `DIBATALKAN` bersifat terminal, `BR-04`). |
| `payment_status` | `Enum` | `BELUM_DIBAYAR` \| `LUNAS` | Terpisah dari `status` pesanan (`BR-05`, `BR-17`). Status pembayaran pada pesanan `DIBATALKAN` tetap dapat diperbarui dan tidak ada pengelolaan refund pada MVP (`Q-26`). |

### 1.2 Tabel `order_items` (Item Pesanan)

| Field | Tipe | Nilai / Format | Keterangan & Aturan Domain |
| --- | --- | --- | --- |
| `product_type` | `Enum` | `TAKOYAKI` \| `OKONOMIYAKI` | Nama produk diseragamkan di backend & Data Science (`DS-02`). |
| `pieces_per_box` | `Integer` | `TAKOYAKI`: `5`, `10`, `15`<br>`OKONOMIYAKI`: `1` | Ukuran porsi per box (`BR-10`). Tidak menerima nilai di luar ketentuan tersebut. |
| `box_quantity` | `Integer` | `>= 1` | Jumlah box yang dipesan pada baris item. |
| `qty_pcs` | `Integer` (turunan) | `box_quantity * pieces_per_box` | Nilai turunan murni (`BR-10`), **bukan** input terpisah. |
| `topping_option` | `Enum` | `OCTOPUS` \| `KEJU` \| `CAMPUR` | Satu pilihan kategori utuh per baris `order_items` (`BR-09`, `Q-35`). **Dilarang** menambah `Polos`/`Sosis`, **dilarang** membuat tabel `order_item_toppings`, dan `CAMPUR` **tidak** dipecah menjadi komponen. |

> **Larangan Keras MVP:** Tidak ada kolom, field API, maupun perhitungan nominal harga/pendapatan (`price_per_box`, `total_price`) di seluruh lapisan database, Data Science, API, maupun UI.

---

## 2. Parameter Filter Dashboard

Seluruh endpoint analitik (`API-16` s.d. `API-19` dan `DSC-01`) menggunakan kontrak filter yang seragam (`analyticsFilterQuerySchema`):

| Parameter | Tipe | Validasi | Default | Keterangan |
| --- | --- | --- | --- | --- |
| `month` | `Integer \| null` | `1..12` (opsional) | `null` (`Semua`) | Menyaring `fulfillment_date` berdasarkan bulan kalender (`1` = Januari .. `12` = Desember). |
| `year` | `Integer \| null` | `2000..2100` (opsional) | `null` | Menyaring `fulfillment_date` berdasarkan tahun 4 digit. |

- **Tidak ada** filter dropdown `product_type` maupun `topping_option` pada Dashboard (`Q-23`, `DS-14`). Permintaan API dengan parameter selain `month` dan `year` ditolak dengan `422 VALIDATION_ERROR`.
- Setiap respons analitik menggemakan filter aktif pada `meta.filters` (`{ month, year }`), `meta.empty`, `meta.excluded_status: "DIBATALKAN"`, `meta.generated_at`, dan `meta.metric_definitions`.

---

## 3. Definisi Metrik Analitik & Pemisahan Pesanan `DIBATALKAN`

### 3.1 Perbedaan Tegas: Metrik Permintaan vs Status Pembayaran (`Q-36`, `BR-14`)

| Kelompok Metrik | Endpoint | Status yang Dihitung | Status `DIBATALKAN` |
| --- | --- | --- | --- |
| **Metrik Permintaan** (`total_orders`, Rekap Produk, Porsi Takoyaki, Kartu Okonomiyaki, Topping, Tren Mingguan) | `API-16` (`total_orders`), `API-17`, `API-18`, `API-19` | `DIPROSES` + `SELESAI` (pesanan aktif) | **Dikecualikan** pada level query (`status != 'DIBATALKAN'`). |
| **Ringkasan Status Operasional** (`by_status`) | `API-16` | `DIPROSES`, `SELESAI`, `DIBATALKAN` | Baris `DIBATALKAN` dicatat terpisah sebagai informasi operasional. |
| **Ringkasan Status Pembayaran** (`by_payment_status`) | `API-16` | **Seluruh pesanan operasional** (`DIPROSES` + `SELESAI` + `DIBATALKAN`) | **Tetap dihitung** sesuai `Q-36` sehingga total `by_payment_status` >= `total_orders`. |

### 3.2 Metrik Produk, Ukuran Porsi Takoyaki, & Kartu Okonomiyaki (`API-18`)

- **`order_count`**: Jumlah pesanan unik aktif (`status != 'DIBATALKAN'`) yang memuat produk atau ukuran porsi tersebut pada periode filter.
- **`box_quantity`**: Total `box_quantity` dari seluruh baris `order_items` aktif yang cocok.
- **`qty_pcs`**: Total nilai turunan `box_quantity * pieces_per_box` dari seluruh baris `order_items` aktif yang cocok.
- **`takoyaki_share_pct`**: Persentase `order_count` ukuran porsi Takoyaki (`Kecil` 5, `Sedang` 10, `Besar` 15 pcs/box) terhadap total pesanan unik aktif `TAKOYAKI` (dibulatkan ke bilangan bulat terdekat).
- **`product_share_pct`**: Persentase `order_count` suatu produk (`TAKOYAKI` atau `OKONOMIYAKI`) terhadap total pesanan produk aktif (`tako_orders + okono_orders`, dibulatkan ke bilangan bulat terdekat).
- **Kartu Khusus `Okonomiyaki` (`1 pcs / box`)**: Memiliki struktur metrik yang sejajar dengan tiga kartu ukuran porsi Takoyaki (`Kecil`, `Sedang`, `Besar`), menampilkan `order_count`, `box_quantity`, `qty_pcs` (`box_quantity * 1`), `product_share_pct`, dan rincian `toppings` (`OCTOPUS`, `KEJU`, `CAMPUR`).

### 3.3 Metrik Pilihan Topping (`API-17` & Rincian Bar Topping Kartu)

- **`topping_frequency`**: Jumlah baris `order_items` pada pesanan aktif (`status != 'DIBATALKAN'`) yang memiliki `topping_option` tertentu (`OCTOPUS`, `KEJU`, atau `CAMPUR`).
- **`topping_box_count`**: Total `box_quantity` pada baris `order_items` aktif dengan `topping_option` tersebut — **bukan** jumlah komponen topping.
- **`share_pct`**: Persentase `topping_frequency` pilihan topping terhadap total `topping_frequency` seluruh item aktif.
- **Aturan `CAMPUR` (`Q-35`, `BR-09`)**: `CAMPUR` dihitung sebagai satu kategori pilihan utuh dan **tidak pernah** dipecah ke `OCTOPUS` atau `KEJU`.

### 3.4 Metrik Tren Permintaan Mingguan (`API-19`)

- **`granularity`**: `"week"` (menggantikan tren bulanan sesuai `Q-13`, `DS-15`).
- **`week_label`**: Label sumbu horizontal mingguan berurutan (`Mgg 1`, `Mgg 2`, dst.).
- **`date_range`**: Rentang tanggal Senin–Minggu dalam format singkat Indonesia (mis. `30 Nov–6 Des 2026` atau `10–16 Agu 2026`).
- **`order_count`**: Jumlah pesanan unik aktif (`status != 'DIBATALKAN'`) yang jatuh pada minggu `fulfillment_date` tersebut setelah filter `month`/`year`.

---

## 4. Token Warna Visual Topping & Grafik (`design/sumoyaki-ui.figcraft`)

| Kategori / Elemen | Warna Aksen / Garis | Latar Badge / Area |
| --- | --- | --- |
| Topping `OCTOPUS` | Biru Navy `#1E3A8A` | `#E8EEF7` |
| Topping `KEJU` | Kuning Emas `#F4B63F` | `#FFF1CC` |
| Topping `CAMPUR` | Merah Terakota `#AE3024` | `#FFE9D9` |
| Grafik `Tren Permintaan Mingguan` | Garis `#AE3024` (`3 px`) | Area `#AE3024` opacity `12%`, grid `#F1E6D7`, tooltip `#2B1A10` |
| Kartu `Status Pembayaran` | Latar `#AE3024` | Teks kontras terang |

---

## 5. Penanganan Kondisi Kosong & Kegagalan Analisis

- **Periode Kosong (`meta.empty = true`)**: Seluruh angka metrik bernilai `0` (dan `points = []` pada tren mingguan) disertai `meta.message` agar UI menampilkan empty state yang jelas tanpa data lama.
- **Sumber Analisis Tidak Tersedia (`502 ANALYTICS_UNAVAILABLE`)**: Endpoint analitik mengembalikan error `502` dengan kode `ANALYTICS_UNAVAILABLE` dan pesan informatif tanpa membocorkan detail SQL/PII serta tanpa memblokir endpoint operasional pencatatan dan pengelolaan pesanan.
