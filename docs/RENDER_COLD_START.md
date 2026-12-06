# Pengujian Cold Start Render & Waktu Tunggu (`TRA-08`)

Dokumen ini mencatat hasil pengukuran *cold start* serta prosedur verifikasi untuk dua layanan backend di Render (`sumoyaki-backend` Express.js dan `sumoyaki-ai-service` FastAPI) sesuai `docs/PRD.md` (R-03, R-18, Q-28) dan `docs/features/05-lacak-pesanan-pelanggan.md` (`TRA-08`).

## 1. Karakteristik Render Free Tier

Berdasarkan spesifikasi platform pada `docs/PRD.md` (Bagian 5 & 7) dan `render.yaml`:
- **Sleep otomatis:** Layanan web pada paket Free Render akan masuk ke mode *sleep* setelah **±15 menit** tanpa aktivitas.
- **Estimasi startup Render:** Permintaan pertama setelah *sleep* (*cold start*) memerlukan waktu bangun layanan sekitar **±1 menit** sebelum aplikasi merespons permintaan HTTP.
- **Batas kuota:** 750 *free instance hours* per workspace per bulan (dipakai bersama `sumoyaki-backend` dan `sumoyaki-ai-service`).
- **Filesystem ephemeral:** Tidak ada penyimpanan file lokal persisten di Render.

## 2. Kebijakan Timeout (`Q-28` — Tetap `USULAN`, Tidak Diubah)

Sesuai `AGENTS.md` dan `docs/features/05-lacak-pesanan-pelanggan.md`, **tidak ada perubahan angka timeout final** pada task ini karena `Q-28` masih berstatus `USULAN` dan menunggu validasi beban tim:

| Lapisan | Variabel Environment | Nilai Default Saat Ini (`USULAN`) |
| --- | --- | --- |
| Frontend Axios (`frontend/src/api/apiClient.js`) | `VITE_API_TIMEOUT_MS` | `90000` ms (90 detik) |
| Backend Express (`backend/src/config/env.js`) | `AI_REQUEST_TIMEOUT_MS` | `75000` ms (75 detik) |
| Internal AI Service FastAPI (`ai-service/`) | `AI_SERVICE_TIMEOUT_SECONDS` | `60` detik |
| Provider Gemini Developer API | `GEMINI_PROVIDER_TIMEOUT_SECONDS` | `45` detik |

## 3. Verifikasi UI Status Menunggu & Anti-Duplikasi Write Request

Telah diverifikasi pada kode `frontend/src/`:
- **Indikator Menunggu Jelas:**
  - `OrderTrackingPage.jsx` menggunakan state `isChecking` untuk menonaktifkan tombol verifikasi dan menampilkan status memuat saat menunggu respons server.
  - `CreateOrderPage.jsx` dan `AiExtractPage.jsx` mengunci tombol submit (`disabled={isSubmitting}`) selama proses simpan/ekstraksi berlangsung.
- **Anti-Duplikasi Permintaan Tulis (`Idempotency` & Guard UI):**
  - `AiExtractPage.jsx` mencegah konfirmasi berulang pada draft AI yang sama (baik klik ganda maupun setelah kembali ke halaman).
  - Backend `orderService.createOrder` bersifat idempoten untuk pembuatan pesanan manual (`API-04`) maupun konfirmasi draft AI (`API-14`).
  - `apiClient.js` menormalkan error `ECONNABORTED` menjadi `504 REQUEST_TIMEOUT` tanpa melakukan *auto-retry* pada permintaan `POST/PATCH`, sehingga tidak menimbulkan duplikasi pesanan saat *cold start*.

## 4. Cara Menjalankan Pengukuran Cold Start

Gunakan skrip `backend/scripts/measure-cold-start.mjs` (tersedia via `npm --prefix backend run check:cold-start`) terhadap URL produksi Render setelah layanan idle ≥15 menit:

```powershell
node backend/scripts/measure-cold-start.mjs `
  --backend-url https://sumoyaki-backend.onrender.com/api/v1/health `
  --ai-url https://sumoyaki-ai-service.onrender.com/internal/v1/health
```

## 5. Catatan Pengukuran

| Lingkungan | Layanan | Endpoint | Cold / Initial Probe | Warm Probe | Catatan |
| --- | --- | --- | --- | --- | --- |
| Lokal (Baseline Dev) | `sumoyaki-backend` (Express) | `/api/v1/health` | Diukur via `check:cold-start` (lihat log verifikasi) | Diukur via `check:cold-start` | Mengukur waktu respons proses lokal tanpa sleep Render |
| Render Free (Setelah ≥15 menit idle) | `sumoyaki-backend` (Express) | `/api/v1/health` | *Isi saat uji pra-demo* | *Isi saat uji pra-demo* | Target batas aman di bawah timeout Axios 90s (`Q-28`) |
| Render Free (Setelah ≥15 menit idle) | `sumoyaki-ai-service` (FastAPI) | `/internal/v1/health` | *Isi saat uji pra-demo* | *Isi saat uji pra-demo* | Target batas aman di bawah timeout Express 75s (`Q-28`) |
