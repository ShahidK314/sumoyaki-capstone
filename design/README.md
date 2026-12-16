# Desain UI Sumoyaki (FigCraft — Selaras 1:1 dengan Frontend)

File utama: `sumoyaki-ui.figcraft` (6 halaman, 17 variabel warna di koleksi "Sumoyaki Tokens").

| Halaman FigCraft | Isi |
|---|---|
| 01 Design System | Palet token warna, tipografi Poppins + Nunito Sans, komponen inti, aturan PRD, responsif, catatan Recharts |
| 02 Admin - Pesanan (admin/orders) | `/admin/orders` (desktop 1440 & mobile 390), `/admin/orders/:orderCode` (detail & kontrol status terpisah), dan `/admin/orders/:orderCode/edit` (ubah pesanan) |
| 03 Admin - Dashboard (admin/dashboard) | `/admin/dashboard` (operasional harian: Rekap Permintaan, Status Pembayaran, Ringkasan Produksi & Pintasan Cepat — desktop 1440 & mobile 390), `/admin/analytics` (Analisis Permintaan: Tren Mingguan lebar penuh + metrik, Kecil/Sedang/Besar, Okonomiyaki, Proporsi Topping & Rekomendasi Stok — desktop 1440), serta state error `502 ANALYTICS_UNAVAILABLE` |
| 04 Catat Pesanan & Input Chat AI | `/admin/orders/new` (formulir multi-item + live preview) & `/admin/ai-extract` (tempel chat + draf ekstraksi AI & checklist `uncertain_fields`, state error ekstraksi AI, dan state toast sukses konfirmasi) |
| 05 Landing dan Login Admin | `/` Landing (desktop/mobile), `/login` Login Admin split-card (normal, error 401, mobile), dan `*` Halaman 404 (`NotFoundPage`) |
| 06 Customer Viewer (pelanggan) | `/lacak` Verifikasi (normal, gagal 401, rate limit 429) & hasil detail baca-saja (desktop/mobile) |

## Dibaca lewat figcraft-cli

```powershell
figcraft-cli info design\sumoyaki-ui.figcraft
figcraft-cli export design\sumoyaki-ui.figcraft --page "02 Admin - Pesanan (admin/orders)" --out design\preview\02_Admin___Pesanan__admin_orders_
```

`preview/` berisi PNG hasil ekspor setiap artboard halaman.

## Membangun ulang

Sumber desain berupa skrip Node (tanpa dependensi eksternal):

```powershell
node design\build.mjs
node design\dev.mjs design/sumoyaki-ui.script.json design/sumoyaki-ui.figcraft
```

Data pada desain fiktif. Tidak ada harga atau nominal uang di layar mana pun.
