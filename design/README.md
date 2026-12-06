# Desain UI Sumoyaki (FigCraft)

File utama: `sumoyaki-ui.figcraft` (6 halaman, 16 variabel warna di koleksi "Sumoyaki Tokens").

| Halaman FigCraft | Isi |
|---|---|
| 01 Design System | Palet, tipografi, komponen, aturan PRD, responsif, catatan Recharts |
| 02 Admin - Pesanan | `/admin/orders`: desktop 1440, mobile 390, bottom sheet detail |
| 03 Admin - Dashboard | `/admin/dashboard`: desktop 1440, mobile 390 |
| 04 Tambah Pesanan | Drawer: tab Input Manual, tab Input Cepat Chat AI (uncertain_fields) |
| 05 Landing dan Login Admin | Landing (desktop/mobile), Login Admin (normal, error, mobile) |
| 06 Customer Viewer | Verifikasi (normal, 401, 429), hasil baca-saja (desktop/mobile) |

## Dibaca lewat figcraft-cli

```powershell
figcraft-cli info design\sumoyaki-ui.figcraft
figcraft-cli export design\sumoyaki-ui.figcraft --page "02 Admin - Pesanan (admin/orders)" --out design\preview\orders
```

`preview/` berisi PNG hasil ekspor setiap frame.

## Membangun ulang

Sumber desain berupa skrip Node (tanpa dependensi):

```powershell
node design\build.mjs
figcraft-cli run design\sumoyaki-ui.script.json --out design\sumoyaki-ui.figcraft
node design\dev.mjs design/sumoyaki-ui.script.json design/sumoyaki-ui.figcraft   # run + ekspor PNG ke design/preview
```

Data pada desain fiktif. Tidak ada harga atau nominal uang di layar mana pun.
