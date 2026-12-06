"""Entry point FastAPI. Endpoint /internal/v1/* ditambahkan di task berikutnya."""

from fastapi import APIRouter, FastAPI

API_PREFIX = "/internal/v1"

router = APIRouter(prefix=API_PREFIX)

app = FastAPI(title="Sumoyaki AI Service", version="0.1.0")
app.include_router(router)
