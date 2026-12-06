# Laporan Pemisahan Dataset GenAI Sumoyaki (AI-16 / AI-17 / Q-33)

- **Sumber Data:** `docs/DATA_REVISI_2.0.xlsx` (sheet `Data_Pesanan`, tidak dimodifikasi)
- **Kunci Pemisahan:** `kode_pesanan`
- **Rasio Konfigurasi (`AI_DATASET_SPLIT_RATIOS`):** `70:15:15`
- **Status Rasio:** USULAN (Q-33) — wajib divalidasi tim Data Science, bukan keputusan final
- **Seed (`AI_DATASET_SPLIT_SEED`):** `42`

## Ringkasan Total Sumber
- Total baris: **371**
- Total kode pesanan unik: **354**
- Kode pesanan dengan >1 baris: **17**

## Distribusi per Peran
| Peran | Kode Pesanan Unik | Jumlah Baris | Kode Multi-Baris |
|---|---:|---:|---:|
| `development` | 248 | 260 | 12 |
| `validation` | 53 | 56 | 3 |
| `held_out_test` | 53 | 55 | 2 |

## Bukti Pencegahan Data Leakage
- `overlapping_codes_across_roles`: `[]`
- `validation_vs_held_out_overlap`: `[]`
- `leakage_free`: `True`

## Catatan Protokol
- Rasio 70:15:15 adalah USULAN (Q-33) dan wajib divalidasi tim Data Science sebelum final.
- Pemisahan dilakukan berbasis kode_pesanan agar 17 pesanan 2-baris tidak bocor antar-split.
- held_out_test tidak boleh dipakai untuk tuning prompt, pemilihan few-shot, atau eksperimen berulang (C-16, AI-16).
