export function buildOpenApiSpec() {
  return {
    openapi: '3.0.3',
    info: {
      title: 'Sumoyaki Order Management API',
      version: '1.0.0',
      description:
        'Dokumentasi REST API utama Express.js untuk aplikasi pencatatan, analitik, dan pelacakan pesanan Sumoyaki (API-01..API-19). Terpisah dari dokumentasi Swagger/OpenAPI layanan GenAI internal (GEN-01..GEN-03).',
    },
    servers: [
      {
        url: '/api/v1',
        description: 'Base path API v1',
      },
    ],
    tags: [
      { name: 'Health', description: 'Pemeriksaan kesiapan layanan backend' },
      { name: 'Auth', description: 'Autentikasi Admin berbasis server-side session cookie HttpOnly' },
      { name: 'Orders', description: 'Manajemen pesanan manual dan pembaruan status' },
      { name: 'Dashboard & Analytics', description: 'Ringkasan dashboard dan analitik permintaan (filter Bulan & Tahun)' },
      { name: 'AI Extraction', description: 'Ekstraksi draf pesanan dari teks chat dan konfirmasi idempoten' },
      { name: 'Public Tracking', description: 'Pelacakan status pesanan baca-saja untuk pelanggan' },
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'sumoyaki_sid',
          description: 'Session ID Admin pada cookie HttpOnly.',
        },
      },
      schemas: {
        ErrorResponse: {
          type: 'object',
          required: ['error'],
          properties: {
            error: {
              type: 'object',
              required: ['code', 'message'],
              properties: {
                code: { type: 'string', example: 'UNAUTHENTICATED' },
                message: { type: 'string', example: 'Sesi Admin tidak ditemukan atau telah berakhir.' },
                details: { type: 'array', items: { type: 'object' } },
              },
            },
          },
        },
        OrderItemInput: {
          type: 'object',
          required: ['product_type', 'box_quantity', 'pieces_per_box', 'topping_option'],
          properties: {
            product_type: { type: 'string', enum: ['TAKOYAKI', 'OKONOMIYAKI'] },
            box_quantity: { type: 'integer', minimum: 1, example: 2 },
            pieces_per_box: {
              type: 'integer',
              enum: [1, 5, 10, 15],
              description: 'TAKOYAKI hanya menerima 5, 10, atau 15; OKONOMIYAKI hanya menerima 1.',
              example: 10,
            },
            topping_option: { type: 'string', enum: ['OCTOPUS', 'KEJU', 'CAMPUR'] },
            notes: { type: 'string', nullable: true },
          },
        },
        OrderCreateInput: {
          type: 'object',
          required: ['customer_name', 'customer_whatsapp', 'fulfillment_date', 'items'],
          properties: {
            customer_name: { type: 'string', example: 'Ibu Sari Dewi' },
            customer_whatsapp: { type: 'string', example: '081234567890' },
            fulfillment_date: { type: 'string', format: 'date', example: '2026-12-07' },
            notes: { type: 'string', nullable: true, example: 'Sambal dipisah' },
            items: { type: 'array', minItems: 1, items: { $ref: '#/components/schemas/OrderItemInput' } },
          },
        },
        AiExtractionRequest: {
          type: 'object',
          required: ['raw_text'],
          properties: {
            raw_text: { type: 'string', minLength: 1, maxLength: 2000, example: 'Kak pesan takoyaki 2 box isi 10 campur antar besok' },
            privacy_mode: { type: 'string', enum: ['AS_IS', 'MASKED'], default: 'MASKED' },
            prompt_version: { type: 'string' },
            model_config_id: { type: 'string' },
            locale: { type: 'string', default: 'id-ID' },
          },
        },
        TrackingRequest: {
          type: 'object',
          required: ['order_code', 'customer_whatsapp'],
          properties: {
            order_code: { type: 'string', example: 'SMY-20261207-A1B2C3' },
            customer_whatsapp: { type: 'string', example: '081234567890' },
          },
        },
      },
    },
    paths: {
      '/health': {
        get: {
          tags: ['Health'],
          summary: 'Health check backend',
          responses: {
            200: { description: 'Backend siap menerima permintaan' },
          },
        },
      },
      '/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'API-01 — Login Admin (set cookie HttpOnly)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'password'],
                  properties: {
                    email: { type: 'string', format: 'email' },
                    password: { type: 'string' },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: 'Login berhasil, cookie sesi diset' },
            401: { description: 'INVALID_CREDENTIALS', content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorResponse' } } } },
            429: { description: 'RATE_LIMITED' },
          },
        },
      },
      '/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'API-02 — Profil Admin aktif',
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: 'Identitas Admin aktif' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
      },
      '/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'API-03 — Logout Admin dan hapus sesi server',
          responses: {
            200: { description: 'Logout berhasil' },
          },
        },
      },
      '/orders': {
        get: {
          tags: ['Orders'],
          summary: 'API-05 — Daftar pesanan dengan pencarian, filter, dan paginasi',
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: 'Daftar pesanan dan metadata paginasi' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
        post: {
          tags: ['Orders'],
          summary: 'API-04 — Catat pesanan manual baru',
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/OrderCreateInput' },
              },
            },
          },
          responses: {
            201: { description: 'Pesanan berhasil dibuat' },
            401: { description: 'UNAUTHENTICATED' },
            409: { description: 'ORDER_CODE_CONFLICT' },
            422: { description: 'VALIDATION_ERROR' },
            503: { description: 'SERVICE_UNAVAILABLE' },
          },
        },
      },
      '/orders/export': {
        get: {
          tags: ['Orders'],
          summary: 'Export daftar pesanan ke Excel (.xlsx), satu baris per item, memakai filter yang sama dengan API-05',
          description:
            'Kolom: Kode Pesanan, Tanggal Dicatat, Nama Pelanggan, No WhatsApp, Jadwal Pemenuhan, Status Pesanan, Status Pembayaran, Produk, Isi per Box, Jumlah Box, Total Pcs, Topping, Sumber. Tanpa harga. Tanggal ditulis sebagai sel tanggal dd/mm/yyyy (Asia/Jakarta). Parameter page dan per_page diabaikan. Batas baris dari ORDER_EXPORT_MAX_ROWS (default 5000).',
          security: [{ cookieAuth: [] }],
          parameters: [
            { name: 'q', in: 'query', required: false, schema: { type: 'string', maxLength: 100 } },
            { name: 'status', in: 'query', required: false, schema: { type: 'string', enum: ['DIPROSES', 'SELESAI', 'DIBATALKAN'] } },
            { name: 'payment_status', in: 'query', required: false, schema: { type: 'string', enum: ['BELUM_DIBAYAR', 'LUNAS'] } },
            { name: 'fulfillment_date_from', in: 'query', required: false, schema: { type: 'string', format: 'date' } },
            { name: 'fulfillment_date_to', in: 'query', required: false, schema: { type: 'string', format: 'date' } },
            {
              name: 'sort',
              in: 'query',
              required: false,
              schema: {
                type: 'string',
                enum: ['created_at:desc', 'created_at:asc', 'fulfillment_date:asc', 'fulfillment_date:desc'],
                default: 'created_at:desc',
              },
            },
          ],
          responses: {
            200: {
              description: 'File sumoyaki-pesanan-YYYYMMDD.xlsx (sheet "Pesanan")',
              headers: {
                'Content-Disposition': {
                  schema: { type: 'string', example: 'attachment; filename="sumoyaki-pesanan-20261224.xlsx"' },
                },
              },
              content: {
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': {
                  schema: { type: 'string', format: 'binary' },
                },
              },
            },
            401: { description: 'UNAUTHENTICATED' },
            422: { description: 'VALIDATION_ERROR atau EXPORT_LIMIT_EXCEEDED' },
            503: { description: 'SERVICE_UNAVAILABLE' },
          },
        },
      },
      '/orders/{orderId}': {
        get: {
          tags: ['Orders'],
          summary: 'API-06 — Detail pesanan',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'orderId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Detail pesanan' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'ORDER_NOT_FOUND' },
          },
        },
        patch: {
          tags: ['Orders'],
          summary: 'API-07 — Edit data pesanan',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'orderId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Pesanan diperbarui' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'ORDER_NOT_FOUND' },
            409: { description: 'ORDER_LOCKED — pesanan DIBATALKAN tidak dapat diubah' },
            422: { description: 'VALIDATION_ERROR' },
          },
        },
      },
      '/orders/{orderId}/status': {
        patch: {
          tags: ['Orders'],
          summary: 'API-08 — Ubah status pesanan (DIPROSES -> SELESAI | DIBATALKAN)',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'orderId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Status diperbarui' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'ORDER_NOT_FOUND' },
            409: { description: 'INVALID_STATUS_TRANSITION — SELESAI dan DIBATALKAN bersifat terminal' },
            422: { description: 'VALIDATION_ERROR' },
          },
        },
      },
      '/orders/{orderId}/payment-status': {
        patch: {
          tags: ['Orders'],
          summary: 'API-09 — Ubah status pembayaran (BELUM_DIBAYAR | LUNAS)',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'orderId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Status pembayaran diperbarui' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
      },
      '/orders/{orderId}/status-logs': {
        get: {
          tags: ['Orders'],
          summary: 'Riwayat perubahan status pesanan',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'orderId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Daftar log perubahan status' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
      },
      '/dashboard/summary': {
        get: {
          tags: ['Dashboard & Analytics'],
          summary: 'API-16 — Ringkasan metrik Dashboard (filter month & year saja)',
          security: [{ cookieAuth: [] }],
          parameters: [
            { name: 'month', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 12 } },
            { name: 'year', in: 'query', schema: { type: 'integer', minimum: 2020, maximum: 2100 } },
          ],
          responses: {
            200: { description: 'Ringkasan dashboard' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
      },
      '/analytics/toppings': {
        get: {
          tags: ['Dashboard & Analytics'],
          summary: 'API-17 — Analitik distribusi topping (Octopus, Keju, Campur)',
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: 'Distribusi topping' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
      },
      '/analytics/products': {
        get: {
          tags: ['Dashboard & Analytics'],
          summary: 'API-18 — Analitik ukuran porsi Takoyaki & kartu Okonomiyaki',
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: 'Ringkasan produk & ukuran box' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
      },
      '/analytics/trends': {
        get: {
          tags: ['Dashboard & Analytics'],
          summary: 'API-19 — Tren permintaan mingguan',
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: 'Data tren mingguan' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
      },
      '/ai/status': {
        get: {
          tags: ['AI Extraction'],
          summary: 'Status ketersediaan layanan AI internal',
          security: [{ cookieAuth: [] }],
          responses: {
            200: { description: 'Status layanan AI' },
            401: { description: 'UNAUTHENTICATED' },
          },
        },
      },
      '/ai/extractions': {
        post: {
          tags: ['AI Extraction'],
          summary: 'API-11 — Ekstrak draf pesanan dari teks chat',
          security: [{ cookieAuth: [] }],
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/AiExtractionRequest' },
              },
            },
          },
          responses: {
            201: { description: 'Draf ekstraksi dibuat' },
            401: { description: 'UNAUTHENTICATED' },
            422: { description: 'VALIDATION_ERROR' },
            429: { description: 'QUOTA_EXCEEDED dengan flag fallback_to_manual' },
            502: { description: 'PROVIDER_ERROR dengan flag fallback_to_manual' },
            503: { description: 'AI_UNAVAILABLE dengan flag fallback_to_manual' },
            504: { description: 'AI_TIMEOUT dengan flag fallback_to_manual' },
          },
        },
      },
      '/ai/extractions/{draftId}': {
        get: {
          tags: ['AI Extraction'],
          summary: 'API-12 — Ambil detail draf ekstraksi AI',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'draftId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Detail draf AI' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'DRAFT_NOT_FOUND' },
          },
        },
        patch: {
          tags: ['AI Extraction'],
          summary: 'API-13 — Koreksi draf hasil ekstraksi AI',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'draftId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Draf diperbarui' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'DRAFT_NOT_FOUND' },
            409: { description: 'DRAFT_NOT_EDITABLE' },
            422: { description: 'VALIDATION_ERROR' },
          },
        },
      },
      '/ai/extractions/{draftId}/confirm': {
        post: {
          tags: ['AI Extraction'],
          summary: 'API-14 — Konfirmasi idempoten draf AI menjadi pesanan resmi',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'draftId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            201: { description: 'Pesanan baru dibuat dari draf' },
            200: { description: 'Idempotent replay — pesanan sudah dikonfirmasi sebelumnya' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'DRAFT_NOT_FOUND' },
            409: { description: 'DRAFT_NOT_EDITABLE' },
            422: { description: 'VALIDATION_ERROR' },
          },
        },
      },
      '/ai/extractions/{draftId}/discard': {
        patch: {
          tags: ['AI Extraction'],
          summary: 'API-15 — Tandai draf ekstraksi AI dibuang (DISCARDED)',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'draftId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Draf ditandai dibuang' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'DRAFT_NOT_FOUND' },
            409: { description: 'DRAFT_ALREADY_CONFIRMED' },
          },
        },
      },
      '/ai/drafts/{draftId}': {
        get: {
          tags: ['AI Extraction'],
          summary: 'API-12 (alias) — Ambil detail draf ekstraksi AI',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'draftId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Detail draf AI' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'DRAFT_NOT_FOUND' },
          },
        },
        patch: {
          tags: ['AI Extraction'],
          summary: 'API-13 (alias) — Koreksi draf hasil ekstraksi AI',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'draftId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Draf diperbarui' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'DRAFT_NOT_FOUND' },
            409: { description: 'DRAFT_NOT_EDITABLE' },
            422: { description: 'VALIDATION_ERROR' },
          },
        },
      },
      '/ai/drafts/{draftId}/confirm': {
        post: {
          tags: ['AI Extraction'],
          summary: 'API-14 (alias) — Konfirmasi idempoten draf AI menjadi pesanan resmi',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'draftId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            201: { description: 'Pesanan baru dibuat dari draf' },
            200: { description: 'Idempotent replay — pesanan sudah dikonfirmasi sebelumnya' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'DRAFT_NOT_FOUND' },
            409: { description: 'DRAFT_NOT_EDITABLE' },
            422: { description: 'VALIDATION_ERROR' },
          },
        },
      },
      '/ai/drafts/{draftId}/discard': {
        patch: {
          tags: ['AI Extraction'],
          summary: 'API-15 (alias) — Tandai draf ekstraksi AI dibuang (DISCARDED)',
          security: [{ cookieAuth: [] }],
          parameters: [{ name: 'draftId', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            200: { description: 'Draf ditandai dibuang' },
            401: { description: 'UNAUTHENTICATED' },
            404: { description: 'DRAFT_NOT_FOUND' },
            409: { description: 'DRAFT_ALREADY_CONFIRMED' },
          },
        },
      },
      '/public/order-tracking': {
        post: {
          tags: ['Public Tracking'],
          summary: 'API-10 — Pelacakan pesanan publik (baca-saja, tanpa sesi)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/TrackingRequest' },
              },
            },
          },
          responses: {
            200: { description: 'Status pesanan (nama pelanggan disamarkan)' },
            400: { description: 'BAD_REQUEST' },
            401: { description: 'TRACKING_VERIFICATION_FAILED' },
            422: { description: 'VALIDATION_ERROR' },
            429: { description: 'TOO_MANY_ATTEMPTS' },
          },
        },
      },
    },
  };
}
