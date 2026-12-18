# Peta Arsitektur & Dependensi Sumoyaki (Post-Audit & Polish #1A)

Dokumen ini merangkum peta dependensi arsitektur lintas layanan (`frontend/`, `backend/`, `ai-service/`) beserta hasil tinjauan **Archify Review** (value, cost, impact) dan penyelarasan diagram **Archify Tuning** setelah refactoring Sesi #1A (`ccfe75a` dan `c969e07`).

Artefak graf AST dari **Graphify** tersimpan di folder yang sama:
- [GRAPH_REPORT.md](./GRAPH_REPORT.md) — ringkasan komunitas, *god nodes*, dan diagnostik graf
- [graph.json](./graph.json) — data graf berarah (*directed knowledge graph*, 544 node, 1.634 edge, 17 komunitas, 0 siklus impor)
- [graph.html](./graph.html) — visualisasi graf interaktif berbasis browser

---

## 1. Arsitektur Layanan & Batas Kepercayaan (*Trust Boundaries*)

```mermaid
flowchart LR
  subgraph Client["Browser (Netlify SPA)"]
    FE_PUB["Rute Publik\n(/, /lacak, /login)"]
    FE_ADM["Area Admin\n(/admin/dashboard, /orders, /ai-extract)"]
    FE_API["Axios Client\n(apiClient.js, withCredentials: true)"]
    FE_PUB --> FE_API
    FE_ADM --> FE_API
  end

  subgraph Backend["Backend Utama Express.js (Railway / Backup Render)"]
    MW_SEC["securityMiddleware\n(CORS Origin Guard, Headers, Request-Id)"]
    MW_AUTH["authMiddleware + sessionStore\n(Cookie HttpOnly / Secure / SameSite)"]
    MW_RL["Rate Limiters\n(loginRateLimiter & trackingRateLimiter)"]
    RT_PUB["publicRoutes\n(POST /api/v1/public/order-tracking)"]
    RT_AUTH["authRoutes\n(API-01..03)"]
    RT_ORD["ordersRoutes\n(API-04..09)"]
    RT_ANA["analyticsRoutes + dashboard\n(API-16..19)"]
    RT_AI["aiRoutes\n(API-11..14, /ai/status)"]
    SVC_ORD["orderService\n(createOrder transaksi bersama)"]
    SVC_TRK["orderTrackingService\n(baca-saja + masking nama)"]
    SVC_ANA["analyticsService\n(eksklusi DIBATALKAN)"]
    SVC_AI["aiExtractionService +\naiDraftRetentionService"]
    ERR["errorHandler +\npiiRedaction / redactSecrets"]

    MW_SEC --> MW_AUTH
    MW_AUTH --> RT_PUB
    MW_AUTH --> RT_AUTH
    MW_AUTH --> RT_ORD
    MW_AUTH --> RT_ANA
    MW_AUTH --> RT_AI
    MW_RL --> RT_AUTH
    MW_RL --> RT_PUB
    RT_PUB --> SVC_TRK
    RT_ORD --> SVC_ORD
    RT_ANA --> SVC_ANA
    RT_AI --> SVC_AI
    SVC_AI --> SVC_ORD
    RT_PUB -.-> ERR
    RT_AUTH -.-> ERR
    RT_ORD -.-> ERR
    RT_ANA -.-> ERR
    RT_AI -.-> ERR
  end

  subgraph AI["Internal AI Service FastAPI (Railway / Backup Render)"]
    AI_SEC["verify_internal_secret\n(X-Internal-Secret / hmac.compare_digest)"]
    AI_API["/internal/v1/health, /models, /extractions"]
    AI_SVC["gemini_service\n(extract_order_with_gemini, _validate_domain_rules)"]
    AI_SCH["schemas.py\n(Pydantic extra=forbid, tanpa field harga)"]
    AI_SEC --> AI_API
    AI_API --> AI_SVC
    AI_SVC --> AI_SCH
  end

  subgraph Data["Persistensi & Analitik Offline"]
    DB[("Supabase PostgreSQL\nvia Prisma 7 (@prisma/adapter-pg)")]
    GEMINI["Google Gemini Developer API"]
    DS["data-science/\n(baca-saja & cleaning_pipeline.py)"]
  end

  FE_API -->|"HTTPS JSON + Cookie HttpOnly"| MW_SEC
  SVC_ORD --> DB
  SVC_TRK --> DB
  SVC_ANA --> DB
  SVC_AI --> DB
  SVC_AI -->|"HTTP + X-Internal-Secret"| AI_SEC
  AI_SVC --> GEMINI
  DS -.->|"Akses baca-saja"| DB
```

---

## 2. Peta Modul Internal Pasca-Refactoring #1A

Diagram berikut memetakan pusat dependensi (*god nodes* dan modul bersama) hasil ekstraksi Graphify pada 90 berkas produksi (`frontend/src/`, `backend/src/`, `ai-service/app/`).

```mermaid
flowchart TD
  subgraph Frontend["frontend/src/ (Komunitas 0, 4, 5, 10)"]
    APP["App.jsx (AppRoutes)"]
    GUARD["AdminAuthGuard + AuthContext"]
    DOMAIN["constants/orderDomain.js\n(PRODUCTS, TOPPING_OPTIONS #1E3A8A,\ncomputeQtyPcs, computeOrderTotals,\nmapItemsToFormState, resolvePiecesPerBoxForProduct)"]
    TOPPING["orders/ToppingOptionSelector.jsx\n(ToppingChip tunggal)"]
    ORD_CARD["orders/OrderCard.jsx\n(StatusBadge, PaymentBadge, re-export ToppingChip)"]
    ORD_PAGES["CreateOrderPage, EditOrderPage,\nOrdersPage, OrderDetailPage, AiExtractPage"]
    DASH_PAGE["DashboardPage.jsx"]
    DASH_CARDS["ProductPortionCard (CardHeader, formatInt),\nOkonomiyakiCard, PaymentStatusCard, WeeklyTrendCard"]
    API_CLI["apiClient.js -> authApi, ordersApi, dashboardApi"]

    APP --> GUARD
    APP --> ORD_PAGES
    APP --> DASH_PAGE
    ORD_PAGES --> DOMAIN
    ORD_PAGES --> TOPPING
    ORD_PAGES --> ORD_CARD
    ORD_CARD --> TOPPING
    ORD_CARD --> DOMAIN
    DASH_PAGE --> DASH_CARDS
    DASH_PAGE --> API_CLI
    DASH_CARDS --> DOMAIN
    GUARD --> API_CLI
  end

  subgraph Backend["backend/src/ (Komunitas 1, 2, 3, 7)"]
    BE_APP["app.js (createApp)"]
    BE_VAL["orderValidator, aiValidator,\ntrackingValidator, authValidator, analyticsValidator"]
    BE_SVC_ORD["orderService.js\n(assertOrderDb, runOrderDbOp, createOrderItems)"]
    BE_SVC_AI["aiExtractionService.js +\nextractionUncertainty.js"]
    BE_SVC_ANA["analyticsService.js\n(accumulateBucket, weekly points)"]
    BE_SVC_TRK["orderTrackingService.js\n(maskCustomerName, verifyOrderTracking)"]
    BE_PRISMA["db/prisma.js + config/env.js"]

    BE_APP --> BE_VAL
    BE_APP --> BE_SVC_ORD
    BE_APP --> BE_SVC_AI
    BE_APP --> BE_SVC_ANA
    BE_APP --> BE_SVC_TRK
    BE_SVC_AI --> BE_SVC_ORD
    BE_SVC_ORD --> BE_PRISMA
    BE_SVC_AI --> BE_PRISMA
    BE_SVC_ANA --> BE_PRISMA
    BE_SVC_TRK --> BE_PRISMA
  end

  subgraph AIService["ai-service/app/ (Komunitas 6, 8, 9, 11, 12, 13)"]
    AI_MAIN["main.py\n(verify_internal_secret, exception handlers)"]
    AI_GEM["gemini_service.py\n(extract_order_with_gemini)"]
    AI_CFG["config.py (load_settings)"]
    AI_SCHEMAS["schemas.py (FORBIDDEN_DOMAIN_KEYS)"]

    AI_MAIN --> AI_GEM
    AI_MAIN --> AI_CFG
    AI_GEM --> AI_SCHEMAS
    AI_GEM --> AI_CFG
  end

  API_CLI -->|"REST /api/v1/*"| BE_APP
  BE_SVC_AI -->|"REST /internal/v1/*"| AI_MAIN
```

---

## 3. Ringkasan Archify Review (Value, Cost, Impact)

| Dimensi | Temuan & Evaluasi Pasca-Refactoring #1A | Bukti Sumber |
| --- | --- | --- |
| **Value** (Nilai Arsitektural) | Konsolidasi aturan domain di `orderDomain.js`, helper database `orderService.js`, dan handler analitik `analyticsRoutes.js` menghilangkan sumber *drift* pada validasi box (`BR-10`), perhitungan `qty_pcs`, dan token badge (`Octopus #1E3A8A / #E8EEF7`). | [orderDomain.js](../../frontend/src/constants/orderDomain.js), [orderService.js](../../backend/src/services/orderService.js) |
| **Cost** (Biaya Pemeliharaan) | Pengurangan bersih `-234` baris pada commit `c969e07` tanpa menambah abstraksi baru atau dependensi eksternal; seluruh perubahan tetap berada dalam batas kepemilikan masing-masing layanan. | [analyticsRoutes.js](../../backend/src/routes/analyticsRoutes.js), [OrderCard.jsx](../../frontend/src/components/orders/OrderCard.jsx) |
| **Impact** (Dampak & Isolasi) | Graf AST terverifikasi **0 siklus impor** di seluruh 90 berkas produksi. Batas kepercayaan tetap tegas: `frontend/` tidak memegang kredensial maupun memanggil `ai-service/` langsung; `ai-service/` terisolasi tanpa CORS dan tanpa driver DB; seluruh error 4xx/5xx dan log melewati redaksi PII (`piiRedaction.js`, `redactSecrets`, `unhandled_exception_handler`). | [GRAPH_REPORT.md](./GRAPH_REPORT.md), [securityMiddleware.js](../../backend/src/middleware/securityMiddleware.js), [main.py](../../ai-service/app/main.py) |

### Catatan Diagnostik & Keputusan Arsitektur
1. **Hub Domain Terpusat (`orderDomain.js` & `ProductPortionCard.jsx`):** `computeQtyPcs()` (26 edge) dan `computeOrderTotals()` (16 edge) menjadi titik kebenaran tunggal untuk derivasi `qty_pcs`, total box/pcs, serta aturan ukuran box Takoyaki (`5/10/15`) dan Okonomiyaki (`1`).
2. **Pemisahan Error Domain vs `AppError`:** `backend/src/utils/appError.js` sengaja dipertahankan sebagai utilitas terpisah (Komunitas 14 pada laporan Graphify) sementara service domain memiliki kelas error eksplisit (`OrderNotFoundError`, `TrackingVerificationError`, `AiExtractionError`, `AnalyticsUnavailableError`) agar kontrak `instanceof` pada route dan pengujian tetap stabil tanpa hirarki warisan yang berlebihan.
3. **Kepatuhan Batasan MVP (`AGENTS.md`):** Tidak terdapat kolom/perhitungan harga, tidak ada rincian jumlah komponen topping (`CAMPUR` tetap kategori tunggal tanpa `Polos`/`Sosis`), filter Dashboard hanya `month` dan `year` + Reset, grafik tren mingguan 2 kolom, dan kartu khusus Okonomiyaki `1 pcs / box` tetap terjaga.
