# Dokumentasi API Internal Layanan AI Sumoyaki (`ai-service`)

Dokumentasi ini khusus untuk layanan internal **Sumoyaki Internal AI Service** (`FastAPI` + Google Gemini Developer API) dan **terpisah sepenuhnya** dari dokumentasi API utama `backend/` (Express.js). Layanan ini hanya boleh diakses oleh `backend/` melalui jaringan internal menggunakan shared secret (`X-Internal-Secret`) dan **tidak** terhubung ke database maupun menerima permintaan langsung dari browser/frontend.

## Dokumentasi Interaktif (Swagger / OpenAPI)

Saat layanan `ai-service` dijalankan, dokumentasi interaktif yang dapat langsung dicoba tersedia di:

- **Swagger UI (Try it out):** `GET /docs`
- **ReDoc:** `GET /redoc`
- **Skema OpenAPI JSON:** `GET /openapi.json`

Menjalankan secara lokal:

```powershell
cd ai-service
.\.venv\Scripts\uvicorn.exe app.main:app --host 127.0.0.1 --port 8000
# Buka http://127.0.0.1:8000/docs di browser
```

Pada Swagger UI (`/docs`), klik tombol **Authorize** dan masukkan nilai `INTERNAL_AI_SERVICE_SECRET` pada header `X-Internal-Secret` untuk menguji endpoint `GEN-01` dan `GEN-03`.

## Autentikasi Antarlayanan

Endpoint `/internal/v1/extractions` dan `/internal/v1/models` mewajibkan header:

- `X-Internal-Secret`: nilai dari environment variable `INTERNAL_AI_SERVICE_SECRET`

Jika header kosong atau tidak cocok, layanan mengembalikan `401 Unauthorized`:

```json
{
  "detail": {
    "code": "INTERNAL_AUTH_FAILED",
    "message": "Autentikasi antarlayanan gagal."
  }
}
```

## Ringkasan Endpoint Internal

| ID | Method | Path | Auth | Deskripsi |
|---|---|---|---|---|
| `GEN-02` | `GET` | `/internal/v1/health` | Tidak | Pemeriksaan kesiapan layanan dan konfigurasi Gemini |
| `GEN-03` | `GET` | `/internal/v1/models` | `X-Internal-Secret` | Daftar model Gemini aktif, `prompt_version`, dan timeout |
| `GEN-01` | `POST` | `/internal/v1/extractions` | `X-Internal-Secret` | Ekstraksi teks chat WhatsApp menjadi draft pesanan terstruktur |

---

## `GEN-02` — `GET /internal/v1/health`

Memeriksa kesiapan layanan FastAPI dan apakah `GEMINI_API_KEY` sudah dikonfigurasi.

**Contoh Respons `200 OK`:**

```json
{
  "data": {
    "status": "ok",
    "service": "sumoyaki-ai-service",
    "gemini_configured": true,
    "model": "gemini-3.5-flash-lite"
  }
}
```

---

## `GEN-03` — `GET /internal/v1/models`

Mengembalikan konfigurasi model Gemini dan versi prompt aktif untuk auditabilitas dan reproduksi evaluasi.

**Contoh Respons `200 OK`:**

```json
{
  "data": {
    "active_model": {
      "provider": "google-gemini-developer-api",
      "model": "gemini-3.5-flash-lite",
      "prompt_version": "v1.0.0",
      "timeout_seconds": 45
    }
  }
}
```

---

## `GEN-01` — `POST /internal/v1/extractions`

Mengubah teks percakapan WhatsApp (disamarkan / sintetis) menjadi draft pesanan terstruktur tanpa menyimpan ke database.

### Struktur Request

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| `request_id` | `string \| null` | Tidak | ID pelacakan permintaan dari Express.js (maks. 128 karakter) |
| `raw_text` | `string` | Ya | Teks chat pesanan (1–2000 karakter, tidak boleh hanya spasi) |
| `privacy_mode` | `"AS_IS" \| "MASKED"` | Tidak | Default `"MASKED"` |
| `prompt_version` | `string \| null` | Tidak | Override versi prompt opsional (maks. 64 karakter) |
| `model_config_id` | `string \| null` | Tidak | Identifier konfigurasi model opsional (maks. 64 karakter) |
| `locale` | `string` | Tidak | Default `"id-ID"` |

**Contoh Request:**

```json
{
  "request_id": "550e8400-e29b-41d4-a716-446655440000",
  "raw_text": "Halo kak, saya [NAMA_1] pesan takoyaki 2 box isi 10 campur untuk besok sore ya",
  "privacy_mode": "MASKED",
  "locale": "id-ID"
}
```

### Struktur Response `200 OK`

- `extraction.items[].product_type`: `"TAKOYAKI"` (`pieces_per_box` hanya `5 | 10 | 15`) atau `"OKONOMIYAKI"` (`pieces_per_box` hanya `1`).
- `extraction.items[].topping_option`: `"OCTOPUS" | "KEJU" | "CAMPUR" | null`.
- `extraction.fulfillment_date`: format `YYYY-MM-DD` atau `null` (jam tidak disimpan di DB; ditandai di `uncertain_fields`).
- Tidak ada field harga (`price_per_box`, `total_price`) maupun rincian komponen topping (`order_item_toppings`).

**Contoh Respons `200 OK`:**

```json
{
  "extraction": {
    "customer_name": null,
    "customer_whatsapp": null,
    "fulfillment_date": "2026-12-07",
    "notes": "",
    "items": [
      {
        "product_type": "TAKOYAKI",
        "box_quantity": 2,
        "pieces_per_box": 10,
        "qty_pcs": 20,
        "topping_option": "CAMPUR"
      }
    ]
  },
  "uncertain_fields": ["customer_name", "customer_whatsapp", "fulfillment_time"],
  "missing_fields": ["customer_whatsapp"],
  "model_info": {
    "provider": "google-gemini-developer-api",
    "model": "gemini-3.5-flash-lite",
    "prompt_version": "v1.0.0"
  },
  "warnings": ["Jam tidak disimpan; hanya tanggal yang dicatat."],
  "latency_ms": 1420
}
```

### Daftar Kode Error

| HTTP Status | Kode Error | Kondisi | Pemetaan di Backend Express (`API-11`) |
|---|---|---|---|
| `401` | `INTERNAL_AUTH_FAILED` | Header `X-Internal-Secret` kosong atau tidak valid | `500` / konfigurasi internal |
| `422` | `GEN_VALIDATION_ERROR` | `raw_text` kosong, hanya spasi, > 2000 karakter, atau payload tidak valid | `422 VALIDATION_ERROR` |
| `429` | `QUOTA_EXCEEDED` | Kuota / rate limit Google Gemini API habis | `429 AI_QUOTA_EXCEEDED` + fallback manual |
| `502` | `PROVIDER_ERROR` | Error dari Gemini atau keluaran di luar skema domain Sumoyaki | `502 AI_UPSTREAM_ERROR` + fallback manual |
| `503` | `AI_UNAVAILABLE` | `GEMINI_API_KEY` belum dikonfigurasi atau layanan mati | `503 AI_UNAVAILABLE` + fallback manual |
| `504` | `AI_TIMEOUT` | Pemanggilan Gemini melewati batas waktu (`AI_SERVICE_TIMEOUT_SECONDS`) | `504 AI_TIMEOUT` + fallback manual |
| `500` | `INTERNAL_ERROR` | Kesalahan internal tak terduga | `500 INTERNAL_ERROR` |

### Contoh Penggunaan (`curl`)

```bash
# Cek kesehatan (GEN-02)
curl -s http://127.0.0.1:8000/internal/v1/health

# Cek konfigurasi model aktif (GEN-03)
curl -s http://127.0.0.1:8000/internal/v1/models \
  -H "X-Internal-Secret: $INTERNAL_AI_SERVICE_SECRET"

# Ekstraksi chat pesanan (GEN-01)
curl -s -X POST http://127.0.0.1:8000/internal/v1/extractions \
  -H "Content-Type: application/json" \
  -H "X-Internal-Secret: $INTERNAL_AI_SERVICE_SECRET" \
  -d '{
    "request_id": "req-demo-001",
    "raw_text": "Pesan takoyaki 2 box isi 10 campur untuk tanggal 2026-12-10",
    "privacy_mode": "MASKED",
    "locale": "id-ID"
  }'
```
