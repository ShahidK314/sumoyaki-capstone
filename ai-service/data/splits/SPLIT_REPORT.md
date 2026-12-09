# Laporan Pemisahan Dataset GenAI Sumoyaki (AI-16 / AI-17 / Q-33)

- **Sumber Data:** `docs/DATA_FINAL.xlsx` (sheet `Data_Pesanan`, tidak dimodifikasi)
- **Kunci Pemisahan:** `kode_pesanan`
- **Rasio Konfigurasi (`AI_DATASET_SPLIT_RATIOS`):** `70:15:15`
- **Status Rasio:** USULAN (Q-33) — wajib divalidasi tim Data Science, bukan keputusan final
- **Seed (`AI_DATASET_SPLIT_SEED`):** `42`

## Ringkasan Total Sumber
- Total baris: **997**
- Total kode pesanan unik: **948**
- Kode pesanan dengan >1 baris: **49**

## Distribusi per Peran
| Peran | Kode Pesanan Unik | Jumlah Baris | Kode Multi-Baris |
|---|---:|---:|---:|
| `development` | 664 | 700 | 36 |
| `validation` | 142 | 150 | 8 |
| `held_out_test` | 142 | 147 | 5 |

## Bukti Pencegahan Data Leakage
- `overlapping_codes_across_roles`: `[]`
- `validation_vs_held_out_overlap`: `[]`
- `leakage_free`: `True`

## Catatan Protokol
- Rasio 70:15:15 adalah USULAN (Q-33) dan wajib divalidasi tim Data Science sebelum final.
- Pemisahan dilakukan berbasis kode_pesanan agar 49 pesanan multi-baris tidak bocor antar-split.
- held_out_test tidak boleh dipakai untuk tuning prompt, pemilihan few-shot, atau eksperimen berulang (C-16, AI-16).
