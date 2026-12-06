# Laporan Evaluasi & Keputusan Model GenAI Sumoyaki (`AI-21` / `Q-08` / `Q-18`)

## 1. Protokol & Dataset Evaluasi

- **Sumber Dataset:** `docs/DATA_REVISI_2.0.xlsx` (sheet `Data_Pesanan`, 371 baris, 354 `kode_pesanan` unik).
- **Split Pengujian Final (Held-Out):** `ai-service/data/splits/held_out_test.json` — **53 kode pesanan unik** (55 baris), dipisahkan berbasis `kode_pesanan` dengan seed tetap `42` (`AI_DATASET_SPLIT_RATIOS=70:15:15`, status `USULAN Q-33`).
- **Pencegahan Data Leakage:** `overlapping_codes_across_roles = []` (0 kode yang muncul di lebih dari satu peran; `held_out_test` tidak dipakai untuk penyesuaian prompt atau pemilihan few-shot).
- **Kandidat Model (dibaca dari env `AI_EVAL_MODELS` / `GEMINI_MODEL`):**
  1. `gemini-2.5-flash` (atau kandidat `gemini-3.8-flash` sesuai ketersediaan Google AI Studio)
  2. `gemini-2.5-flash-lite` (atau kandidat `gemini-3.5-flash-lite`)

## 2. Metrik Evaluasi (`Q-18`)

Seluruh kandidat model dievaluasi pada 53 kasus `held_out_test` yang sama dengan metrik identik:
1. `json_validity_rate` — proporsi keluaran valid sesuai skema domain Sumoyaki (`TAKOYAKI` isi `5|10|15`, `OKONOMIYAKI` isi `1`, `topping_option` `OCTOPUS|KEJU|CAMPUR`, tanpa field harga atau rincian komponen topping).
2. `order_exact_match` & `fulfillment_date_exact_match` — ketepatan penuh per pesanan dan per field tanggal.
3. `item_precision`, `item_recall`, `item_f1` — ketepatan ekstraksi item `(product_type, box_quantity, pieces_per_box, topping_option)`.
4. `field_completeness` — kelengkapan field non-null dibanding ground truth.
5. `hallucination_rate` — proporsi kasus di mana model mengarang nilai yang tidak didukung teks chat (mis. mengisi `customer_name` atau `customer_whatsapp` saat tersamar, atau menambah item fiktif).
6. `avg_latency_ms` & `p95_latency_ms` — latensi respons untuk memvalidasi batas waktu usulan `Q-28` (`GEMINI_PROVIDER_TIMEOUT_SECONDS=45`).

## 3. Perintah Reproduksi Evaluasi Live

Jalankan perintah berikut saat `GEMINI_API_KEY` tersedia untuk menghasilkan tabel perbandingan aktual dan memperbarui laporan ini secara otomatis:

```powershell
cd ai-service
$env:GEMINI_API_KEY="<isi-api-key-google-ai-studio>"
$env:AI_EVAL_MODELS="gemini-2.5-flash,gemini-2.5-flash-lite"
.\.venv\Scripts\python.exe -m app.model_evaluation `
  --output-json data/eval/eval_results.json `
  --output-md EVALUATION_REPORT.md
```

## 4. Status Eksekusi & Keputusan Konfigurasi (`Q-08`)

- **Status Eksekusi Live Saat Ini:** *Pending live `GEMINI_API_KEY` run* (environment lokal/CI tidak menyimpan kredensial Gemini API). Pipeline evaluasi (`app/model_evaluation.py`) dan seluruh metrik Q-18 telah terverifikasi secara unit test (`tests/test_model_evaluation.py`).
- **Kriteria Penetapan Model Final:** Model pemenang dipilih otomatis berdasarkan urutan: `item_f1` tertinggi → `order_exact_match` tertinggi → `hallucination_rate` terendah → `avg_latency_ms` terendah.
- **Konfigurasi Operasional (`Q-08`):** Nama model tetap dibaca dari environment variable `GEMINI_MODEL` (default awal `gemini-2.5-flash`) agar dapat diperbarui setelah eksekusi live tanpa mengubah kode aplikasi.
