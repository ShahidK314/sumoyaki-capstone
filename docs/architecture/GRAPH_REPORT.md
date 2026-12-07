# Graph Report - sumoyaki-capstone  (2026-12-07)

## Corpus Check
- 90 files · ~232,433 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 544 nodes · 1634 edges · 17 communities (14 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 27 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Frontend Orders UI & Domain
- Backend Config, DB & AI Drafts
- Express App, Auth & Analytics
- Orders Service & Validators
- Frontend Auth, Routing & Shell
- Frontend Dashboard & Recharts
- AI Model Evaluation Pipeline
- Public Order Tracking & WhatsApp
- AI Dataset Split Utility
- AI Service Pydantic Schemas
- Frontend Axios API Clients
- FastAPI Auth & Error Handlers
- AI Service Config & Health
- Gemini Order Extraction Flow
- Backend AppError Utility

## God Nodes (most connected - your core abstractions)
1. `Icon()` - 53 edges
2. `computeQtyPcs()` - 26 edges
3. `CreateOrderPage()` - 26 edges
4. `EditOrderForm()` - 22 edges
5. `AiExtractPage()` - 20 edges
6. `extract_order_with_gemini()` - 19 edges
7. `OrderDetailPage()` - 17 edges
8. `AdminShell()` - 16 edges
9. `computeOrderTotals()` - 16 edges
10. `createApp()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `_validate_domain_rules()` --uses--> `GeminiStructuredOutput`  [INFERRED]
  ai-service/app/gemini_service.py → ai-service/app/schemas.py
- `extract_order_with_gemini()` --uses--> `Settings`  [INFERRED]
  ai-service/app/gemini_service.py → ai-service/app/config.py
- `extract_order_with_gemini()` --uses--> `ExtractionRequest`  [INFERRED]
  ai-service/app/gemini_service.py → ai-service/app/schemas.py
- `extract_order_with_gemini()` --uses--> `GeminiStructuredOutput`  [INFERRED]
  ai-service/app/gemini_service.py → ai-service/app/schemas.py
- `ai_service_exception_handler()` --uses--> `AiServiceError`  [INFERRED]
  ai-service/app/main.py → ai-service/app/gemini_service.py

## Import Cycles
- None detected.

## Communities (17 total, 3 thin omitted)

### Community 0 - "Frontend Orders UI & Domain"
Cohesion: 0.08
Nodes (94): Icon(), ICON_PATHS, LogoLockup(), LogoMark(), ProductGlyph(), AdminShell(), NAV_ITEMS, AiDraftCorrectionForm() (+86 more)

### Community 1 - "Backend Config, DB & AI Drafts"
Cohesion: 0.06
Nodes (45): envSchema, getSafeConfigSummary(), loadEnv(), redactSecrets(), createPrismaClient(), disconnectPrisma(), getPrismaClient(), resolvePoolSsl() (+37 more)

### Community 2 - "Express App, Auth & Analytics"
Cohesion: 0.08
Nodes (44): createApp(), buildOpenApiSpec(), createSessionMiddleware(), DEFAULT_SESSION_COOKIE_NAME, parseCookies(), requireAdmin(), resolveAuthGuard(), createLoginRateLimiter() (+36 more)

### Community 3 - "Orders Service & Validators"
Cohesion: 0.08
Nodes (48): createOrdersRouter(), executeWithUniqueOrderCode(), formatOrderCode(), getJakartaDateCompact(), isUniqueConstraintError(), OrderCodeConflictError, ALLOWED_STATUS_TRANSITIONS, assertOrderDb() (+40 more)

### Community 4 - "Frontend Auth, Routing & Shell"
Cohesion: 0.10
Nodes (22): setUnauthorizedHandler(), getCurrentAdmin(), loginAdmin(), logoutAdmin(), App(), AppRoutes(), LoginRoute(), AdminAuthGuard() (+14 more)

### Community 5 - "Frontend Dashboard & Recharts"
Cohesion: 0.15
Nodes (19): DashboardSkeleton(), DemandRecapCard(), DashboardFilterBar(), DashboardEmptyState(), DashboardErrorState(), OkonomiyakiCard(), OrderStatusSummary(), PaymentStatusCard() (+11 more)

### Community 6 - "AI Model Evaluation Pipeline"
Cohesion: 0.16
Nodes (11): build_held_out_cases(), compare_models(), _compute_item_prf(), _detect_hallucination(), evaluate_model_on_cases(), generate_evaluation_report_markdown(), _item_tuple(), load_eval_models_from_env() (+3 more)

### Community 7 - "Public Order Tracking & WhatsApp"
Cohesion: 0.15
Nodes (19): createTrackingRateLimiter(), increment(), pruneAndGet(), sweepExpired(), createPublicRouter(), isDatabaseUnavailableError(), fetchReadOnlyOrderRecord(), formatFulfillmentDate() (+11 more)

### Community 8 - "AI Dataset Split Utility"
Cohesion: 0.17
Nodes (7): _col_letters_to_index(), _excel_serial_to_iso(), load_split_config(), read_data_revisi_xlsx(), split_dataset_by_order_code(), SplitConfig, write_split_outputs()

### Community 9 - "AI Service Pydantic Schemas"
Cohesion: 0.19
Nodes (13): ActiveModelInfo, ErrorDetail, ErrorResponse, ExtractedOrderItem, ExtractionData, ExtractionRequest, ExtractionResponse, GeminiStructuredOutput (+5 more)

### Community 10 - "Frontend Axios API Clients"
Cohesion: 0.17
Nodes (14): apiClient, createApiClient(), normalizeApiError(), resolveApiConfig(), buildAnalyticsParams(), fetchDashboardAnalytics(), getAnalyticsProducts(), getAnalyticsToppings() (+6 more)

### Community 11 - "FastAPI Auth & Error Handlers"
Cohesion: 0.18
Nodes (4): ai_service_exception_handler(), unhandled_exception_handler(), validation_exception_handler(), verify_internal_secret()

### Community 12 - "AI Service Config & Health"
Cohesion: 0.19
Nodes (5): load_settings(), Settings, build_gemini_client(), health_check(), list_models()

### Community 13 - "Gemini Order Extraction Flow"
Cohesion: 0.23
Nodes (6): AiServiceError, _contains_forbidden_keys(), extract_order_with_gemini(), _map_provider_exception(), _validate_domain_rules(), create_extraction()

## Knowledge Gaps
- **41 isolated node(s):** `envSchema`, `PRISMA_ERROR_MAP`, `GENERIC_RATE_LIMIT_MESSAGE`, `config`, `sessionStore` (+36 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 113 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AppRoutes()` connect `Frontend Auth, Routing & Shell` to `Frontend Orders UI & Domain`, `Frontend Dashboard & Recharts`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **What connects `envSchema`, `PRISMA_ERROR_MAP`, `GENERIC_RATE_LIMIT_MESSAGE` to the rest of the system?**
  _41 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Frontend Orders UI & Domain` be split into smaller, more focused modules?**
  _Cohesion score 0.07592446892210858 - nodes in this community are weakly interconnected._
- **Why does `DashboardPage()` connect `Frontend Dashboard & Recharts` to `Frontend Orders UI & Domain`, `Frontend Axios API Clients`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `Backend Config, DB & AI Drafts` be split into smaller, more focused modules?**
  _Cohesion score 0.05970149253731343 - nodes in this community are weakly interconnected._
- **Why does `createOrdersRouter()` connect `Orders Service & Validators` to `Express App, Auth & Analytics`?**
  _High betweenness centrality (0.000) - this node is a cross-community bridge._
- **Should `Express App, Auth & Analytics` be split into smaller, more focused modules?**
  _Cohesion score 0.07853107344632769 - nodes in this community are weakly interconnected._