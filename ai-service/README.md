# ai-service

Service internal FastAPI untuk ekstraksi pesanan dari teks chat (GEN-01) memakai Google Gemini.
Hanya dipanggil oleh backend Express lewat `/internal/v1/*`. Saat ini baru kerangka; endpoint belum ada.

## Setup (Windows, Python 3.12)

```powershell
cd ai-service
py -3.12 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env   # lalu isi nilainya; jangan commit .env
```

## Menjalankan

```powershell
uvicorn app.main:app --reload --port 8000
```

Swagger UI: http://localhost:8000/docs

## Test

```powershell
pytest
```
