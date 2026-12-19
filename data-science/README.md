# Sumoyaki Data Science (`data-science`)

Modul Python (**Pandas + NumPy**) untuk pembersihan, validasi konsistensi aturan domain, dan agregasi deskriptif atas dataset pesanan Sumoyaki secara **baca-saja** (tanpa menulis ke tabel operasional).

## Dataset Rujukan Tunggal

Seluruh pipeline mengacu pada [docs/DATA_FINAL.xlsx](../docs/DATA_FINAL.xlsx) (sheet `Data_Pesanan`):
- **948** kode pesanan unik (`SMY-001`..`SMY-948`) dan **997** baris item.
- Komposisi sumber: **525** baris Data Primer UMKM dan **472** baris Data Sintetis.
- Aturan domain yang dijaga: `TAKOYAKI` (`5`/`10`/`15` pcs/box), `OKONOMIYAKI` (`1` pcs/box), `qty_pcs = jumlah_box * isi_per_box`, topping `OCTOPUS | KEJU | CAMPUR` (`CAMPUR` tetap satu kategori utuh, tanpa `Polos`/`Sosis`), serta tanpa kolom harga.

## Menjalankan Pipeline & Pengujian

Jalankan dari root repositori `sumoyaki-capstone`:

```powershell
# Instal dependensi (disarankan dalam virtualenv)
pip install -r data-science/requirements.txt

# Jalankan pipeline pembersihan terhadap docs/DATA_FINAL.xlsx
py -3.13 data-science/src/cleaning_pipeline.py

# Jalankan unit test pipeline (1 file / 5 test)
py -3.13 -m pytest data-science/tests/test_cleaning_pipeline.py -v
```

Output CSV (`data-science/output/cleaned_orders.csv`) diabaikan oleh `.gitignore`, sedangkan ringkasan metrik validasi disimpan di [output/cleaning_report.json](./output/cleaning_report.json).

## Dokumen & Notebook Terkait

- [notebook/ANALISIS_SUMOYAKI.ipynb](./notebook/ANALISIS_SUMOYAKI.ipynb) — Notebook EDA & validasi lengkap (55 sel) terhadap `docs/DATA_FINAL.xlsx` (948 pesanan unik / 997 baris item, 904 selesai / 949 item valid, komposisi primer vs sintetis, distribusi produk/ukuran/topping, tren mingguan, repeat order, dan metode pembayaran).
- [DATA_DICTIONARY_DS.md](./DATA_DICTIONARY_DS.md) — Kamus data tim Data Science yang selaras dengan [docs/DATA_DICTIONARY.md](../docs/DATA_DICTIONARY.md), dilengkapi ringkasan temuan deskriptif, keterbatasan data sintetis, dan alasan tidak menerapkan *time-series forecasting*.
- [docs/DATA_DICTIONARY.md](../docs/DATA_DICTIONARY.md) — Kamus data lintas tim 14 kolom, definisi metrik analitik, dan aturan pengecualian `DIBATALKAN`.
- [output/cleaning_report.json](./output/cleaning_report.json) — Hasil laporan pembersihan & distribusi produk/topping terbaru.
- [backend/SUPABASE_SETUP.md](../backend/SUPABASE_SETUP.md) — Panduan koneksi PostgreSQL baca-saja (`sumoyaki_ds_readonly`) dan view bebas-PII `v_ds_order_items`.
