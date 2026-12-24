import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import XLSX from 'xlsx';
import { createApp } from '../app.js';
import {
  DEFAULT_EXPORT_MAX_ROWS,
  EXPORT_COLUMNS,
  buildExportFilename,
  calendarDateToSerial,
  getExportMaxRows,
  normalizeWhatsappForExport,
  sanitizeCellText,
  timestampToJakartaSerial,
} from '../services/orderExportService.js';

const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

// Synthetic data only (no real customer names/numbers).
const seedOrders = [
  {
    id: 'ord-1',
    order_code: 'SMY-20260810-AAA111',
    customer_name: 'Pelanggan Uji Satu',
    customer_whatsapp: '+6281200001111',
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-08-12T00:00:00.000Z'),
    source: 'MANUAL',
    // 18:30 UTC on 9 Aug = 01:30 WIB on 10 Aug
    created_at: new Date('2026-08-09T18:30:00.000Z'),
    items: [
      { product_type: 'TAKOYAKI', box_quantity: 2, pieces_per_box: 10, topping_option: 'CAMPUR' },
      { product_type: 'OKONOMIYAKI', box_quantity: 3, pieces_per_box: 1, topping_option: 'KEJU' },
    ],
  },
  {
    id: 'ord-2',
    order_code: 'SMY-002',
    customer_name: '=HYPERLINK("http://contoh.invalid","klik")',
    customer_whatsapp: '+6281300002222',
    status: 'SELESAI',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-08-01T00:00:00.000Z'),
    source: 'AI',
    created_at: new Date('2026-07-30T03:00:00.000Z'),
    items: [{ product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 15, topping_option: 'OCTOPUS' }],
  },
  {
    id: 'ord-3',
    order_code: 'SMY-003',
    customer_name: '@cmd',
    customer_whatsapp: '+6281400003333',
    status: 'DIBATALKAN',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-08-02T00:00:00.000Z'),
    source: 'MANUAL',
    created_at: new Date('2026-07-31T03:00:00.000Z'),
    items: [{ product_type: 'TAKOYAKI', box_quantity: 4, pieces_per_box: 5, topping_option: 'KEJU' }],
  },
  {
    id: 'ord-4',
    order_code: 'SMY-004',
    customer_name: '-1+1',
    customer_whatsapp: '+6281500004444',
    status: 'DIPROSES',
    payment_status: 'LUNAS',
    fulfillment_date: new Date('2026-08-03T00:00:00.000Z'),
    source: 'MANUAL',
    created_at: new Date('2026-07-29T03:00:00.000Z'),
    items: [{ product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 5, topping_option: 'OCTOPUS' }],
  },
];

function createExportDb(orders = seedOrders) {
  const calls = [];
  return {
    calls,
    order: {
      findUnique: vi.fn(async () => null),
      findMany: vi.fn(async (args) => {
        calls.push(args);
        return orders.slice(0, args.take);
      }),
      count: vi.fn(async () => orders.length),
    },
  };
}

const allowAdmin = (req, _res, next) => {
  req.admin = { id: 'admin-1', name: 'Admin Uji' };
  next();
};

function binaryParser(res, callback) {
  const chunks = [];
  res.on('data', (chunk) => chunks.push(chunk));
  res.on('end', () => callback(null, Buffer.concat(chunks)));
}

async function getExport(app, query = {}) {
  return request(app).get('/api/v1/orders/export').query(query).buffer(true).parse(binaryParser);
}

function readSheet(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer', cellNF: true });
  return { workbook, sheet: workbook.Sheets[workbook.SheetNames[0]] };
}

function sheetRows(sheet) {
  return XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: '' });
}

const col = (name) => XLSX.utils.encode_col(EXPORT_COLUMNS.indexOf(name));
const expectedSerial = (y, m, d) => (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000;

describe('GET /api/v1/orders/export — Export Excel daftar pesanan', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('menolak akses tanpa sesi Admin dengan 401 dan tidak menyentuh database', async () => {
    const db = createExportDb();
    const app = createApp({ db });
    const res = await request(app).get('/api/v1/orders/export');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
    expect(db.order.findMany).not.toHaveBeenCalled();
  });

  it('tidak tertangkap oleh rute detail /:orderId', async () => {
    const db = createExportDb();
    const app = createApp({ db, requireAdmin: allowAdmin });
    const res = await getExport(app);

    expect(res.status).toBe(200);
    expect(db.order.findUnique).not.toHaveBeenCalled();
    expect(db.order.findMany).toHaveBeenCalledTimes(1);
  });

  it('mengembalikan header file xlsx dengan nama sumoyaki-pesanan-YYYYMMDD.xlsx', async () => {
    const app = createApp({ db: createExportDb(), requireAdmin: allowAdmin });
    const res = await getExport(app);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain(XLSX_MIME);
    expect(res.headers['content-disposition']).toMatch(
      /^attachment; filename="sumoyaki-pesanan-\d{8}\.xlsx"$/
    );
    expect(res.headers['cache-control']).toBe('no-store');
    expect(Buffer.isBuffer(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('meneruskan filter yang sama dengan GET /orders ke query database', async () => {
    const db = createExportDb();
    const app = createApp({ db, requireAdmin: allowAdmin });
    const res = await getExport(app, {
      q: 'SMY-00',
      status: 'DIPROSES',
      payment_status: 'LUNAS',
      fulfillment_date_from: '2026-08-01',
      fulfillment_date_to: '2026-08-31',
      sort: 'fulfillment_date:asc',
      page: 3,
      per_page: 10,
    });

    expect(res.status).toBe(200);
    const args = db.calls[0];
    expect(args.where.status).toBe('DIPROSES');
    expect(args.where.payment_status).toBe('LUNAS');
    expect(args.where.OR).toHaveLength(3);
    expect(args.where.OR[1]).toEqual({ order_code: { contains: 'SMY-00', mode: 'insensitive' } });
    expect(args.where.fulfillment_date.gte).toEqual(new Date('2026-08-01T00:00:00.000Z'));
    expect(args.where.fulfillment_date.lte).toEqual(new Date('2026-08-31T00:00:00.000Z'));
    expect(args.orderBy).toEqual({ fulfillment_date: 'asc' });
    expect(args.include).toEqual({ items: true });
    // Pagination is ignored: export covers every matching order up to the row limit.
    expect(args.skip).toBeUndefined();
    expect(args.take).toBe(5001);
  });

  it('memvalidasi filter dengan Joi (422 VALIDATION_ERROR)', async () => {
    const db = createExportDb();
    const app = createApp({ db, requireAdmin: allowAdmin });

    const badStatus = await request(app).get('/api/v1/orders/export').query({ status: 'BATAL' });
    expect(badStatus.status).toBe(422);
    expect(badStatus.body.error.code).toBe('VALIDATION_ERROR');

    const badRange = await request(app)
      .get('/api/v1/orders/export')
      .query({ fulfillment_date_from: '2026-08-10', fulfillment_date_to: '2026-08-01' });
    expect(badRange.status).toBe(422);

    const unknown = await request(app).get('/api/v1/orders/export').query({ price: '1' });
    expect(unknown.status).toBe(422);

    expect(db.order.findMany).not.toHaveBeenCalled();
  });

  it('menulis sheet "Pesanan" dengan 13 kolom tanpa harga dan satu baris per item', async () => {
    const app = createApp({ db: createExportDb(), requireAdmin: allowAdmin });
    const res = await getExport(app);
    const { workbook, sheet } = readSheet(res.body);
    const rows = sheetRows(sheet);

    expect(workbook.SheetNames).toEqual(['Pesanan']);
    expect(rows[0]).toEqual(EXPORT_COLUMNS);
    expect(rows[0]).toHaveLength(13);
    expect(JSON.stringify(rows)).not.toMatch(/harga|price|rp\b|total_price|price_per_box/i);

    // 4 orders, 5 items total → 5 data rows
    expect(rows).toHaveLength(6);
    const [first, second] = rows.slice(1);
    expect(first[0]).toBe('SMY-20260810-AAA111');
    expect(first[5]).toBe('Diproses');
    expect(first[6]).toBe('Belum Dibayar');
    expect(first[7]).toBe('Takoyaki');
    expect(first.slice(8, 11)).toEqual([10, 2, 20]);
    expect(first[11]).toBe('Campur');
    expect(first[12]).toBe('Manual');
    expect(second[7]).toBe('Okonomiyaki');
    expect(second.slice(8, 11)).toEqual([1, 3, 3]);
    expect(rows[3][12]).toBe('AI');
    expect(rows[4][5]).toBe('Dibatalkan');
  });

  it('menulis WhatsApp sebagai teks, jumlah sebagai angka, dan tanggal sebagai sel tanggal dd/mm/yyyy (Asia/Jakarta)', async () => {
    const app = createApp({ db: createExportDb(), requireAdmin: allowAdmin });
    const res = await getExport(app);
    const { sheet } = readSheet(res.body);

    const wa = sheet[`${col('No WhatsApp')}2`];
    expect(wa.t).toBe('s');
    expect(wa.v).toBe('+6281200001111');

    for (const name of ['Isi per Box', 'Jumlah Box', 'Total Pcs']) {
      expect(sheet[`${col(name)}2`].t).toBe('n');
    }

    const created = sheet[`${col('Tanggal Dicatat')}2`];
    expect(created.t).toBe('n');
    expect(created.z).toBe('dd/mm/yyyy');
    expect(created.v).toBe(expectedSerial(2026, 8, 10));
    expect(created.w).toBe('10/08/2026');

    const fulfillment = sheet[`${col('Jadwal Pemenuhan')}2`];
    expect(fulfillment.t).toBe('n');
    expect(fulfillment.z).toBe('dd/mm/yyyy');
    expect(fulfillment.v).toBe(expectedSerial(2026, 8, 12));
    expect(fulfillment.w).toBe('12/08/2026');
  });

  it('mencegah formula injection dengan awalan apostrof, tanpa mengubah nomor WhatsApp valid', async () => {
    const app = createApp({ db: createExportDb(), requireAdmin: allowAdmin });
    const res = await getExport(app);
    const { sheet } = readSheet(res.body);
    const nameCol = col('Nama Pelanggan');

    expect(sheet[`${nameCol}4`].v).toBe(`'=HYPERLINK("http://contoh.invalid","klik")`);
    expect(sheet[`${nameCol}5`].v).toBe("'@cmd");
    expect(sheet[`${nameCol}6`].v).toBe("'-1+1");
    for (let r = 2; r <= 6; r += 1) {
      const cell = sheet[`${nameCol}${r}`];
      expect(cell.f).toBeUndefined();
      expect(sheet[`${col('No WhatsApp')}${r}`].v).toMatch(/^\+628\d+$/);
    }
  });

  it('menolak export di atas batas ORDER_EXPORT_MAX_ROWS dengan pesan jelas (422 EXPORT_LIMIT_EXCEEDED)', async () => {
    vi.stubEnv('ORDER_EXPORT_MAX_ROWS', '3');
    const db = createExportDb();
    const app = createApp({ db, requireAdmin: allowAdmin });
    const res = await request(app).get('/api/v1/orders/export');

    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('EXPORT_LIMIT_EXCEEDED');
    expect(res.body.error.message).toContain('maksimal 3 baris item');
    expect(db.calls[0].take).toBe(4);
  });

  it('mengembalikan 503 bila database tidak tersedia, tanpa membocorkan data pelanggan', async () => {
    const db = createExportDb();
    db.order.findMany = vi.fn(async () => {
      const err = new Error('connect ECONNREFUSED Pelanggan Uji Satu');
      err.code = 'ECONNREFUSED';
      throw err;
    });
    const app = createApp({ db, requireAdmin: allowAdmin });
    const res = await request(app).get('/api/v1/orders/export');

    expect(res.status).toBe(503);
    expect(JSON.stringify(res.body)).not.toContain('Pelanggan Uji Satu');
  });

  it('menghasilkan file xlsx valid dengan hanya 1 baris header saat hasil filter kosong (0 pesanan)', async () => {
    const app = createApp({ db: createExportDb([]), requireAdmin: allowAdmin });
    const res = await getExport(app, { status: 'SELESAI' });

    expect(res.status).toBe(200);
    const { workbook, sheet } = readSheet(res.body);
    const rows = sheetRows(sheet);
    expect(workbook.SheetNames).toEqual(['Pesanan']);
    expect(rows).toEqual([EXPORT_COLUMNS]);
  });

  it('tetap menulis 1 baris dengan kolom item kosong untuk pesanan tanpa item (items: [])', async () => {
    const noItemOrder = {
      id: 'ord-empty-items',
      order_code: 'SMY-20260815-EMPTY1',
      customer_name: 'Pelanggan Tanpa Item',
      customer_whatsapp: '0853-0000-1107',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: new Date('2026-08-16T00:00:00.000Z'),
      source: 'MANUAL',
      created_at: new Date('2026-08-15T10:00:00.000Z'),
      items: [],
    };
    const app = createApp({ db: createExportDb([noItemOrder]), requireAdmin: allowAdmin });
    const res = await getExport(app);

    expect(res.status).toBe(200);
    const { sheet } = readSheet(res.body);
    const rows = sheetRows(sheet);
    expect(rows).toHaveLength(2);
    expect(rows[1][0]).toBe('SMY-20260815-EMPTY1');
    expect(rows[1][3]).toBe('+6285300001107');
    expect(rows[1].slice(7, 12)).toEqual(['', '', '', '', '']);
  });

  it('mengekspos header CORS Access-Control-Expose-Headers: Content-Disposition untuk Origin yang diizinkan', async () => {
    const app = createApp({ db: createExportDb(), requireAdmin: allowAdmin });
    const res = await request(app)
      .get('/api/v1/orders/export')
      .set('Origin', 'http://localhost:5173')
      .buffer(true)
      .parse(binaryParser);

    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(res.headers['access-control-expose-headers']).toContain('Content-Disposition');
    expect(res.headers['content-disposition']).toMatch(
      /^attachment; filename="sumoyaki-pesanan-\d{8}\.xlsx"$/
    );
  });

  it('smoke-test membaca ulang buffer .xlsx: sheet Pesanan, 13 kolom tanpa harga, tipe sel angka/teks/tanggal WIB, normalisasi WA +62, label Dibatalkan, dan sanitasi formula berspasi/newline', async () => {
    const smokeOrders = [
      {
        id: 'smoke-1',
        order_code: 'SMY-20260810-SMK001',
        customer_name: ' =CMD("calc")',
        customer_whatsapp: '0853-0000-1107',
        status: 'DIPROSES',
        payment_status: 'LUNAS',
        fulfillment_date: new Date('2026-08-12T00:00:00.000Z'),
        source: 'MANUAL',
        // 17:30 UTC 9 Agu = 00:30 WIB 10 Agu
        created_at: new Date('2026-08-09T17:30:00.000Z'),
        items: [{ product_type: 'TAKOYAKI', box_quantity: 3, pieces_per_box: 10, topping_option: 'OCTOPUS' }],
      },
      {
        id: 'smoke-2',
        order_code: 'SMY-20260810-SMK002',
        customer_name: '\n=1+1',
        customer_whatsapp: '+62 853 0000 1107',
        status: 'DIBATALKAN',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: new Date('2026-08-13T00:00:00.000Z'),
        source: 'AI',
        created_at: new Date('2026-08-10T04:00:00.000Z'),
        items: [{ product_type: 'OKONOMIYAKI', box_quantity: 2, pieces_per_box: 1, topping_option: 'CAMPUR' }],
      },
    ];

    const app = createApp({ db: createExportDb(smokeOrders), requireAdmin: allowAdmin });
    const res = await getExport(app);
    expect(res.status).toBe(200);

    const { workbook, sheet } = readSheet(res.body);
    const rows = sheetRows(sheet);

    expect(workbook.SheetNames).toEqual(['Pesanan']);
    expect(rows[0]).toEqual(EXPORT_COLUMNS);
    expect(rows[0]).toHaveLength(13);
    expect(JSON.stringify(rows)).not.toMatch(/harga|price|rp\b|total_price|price_per_box/i);

    // Baris 1: angka, tanggal WIB dd/mm/yyyy, WA +62 string tanpa formula, nama disanitasi
    expect(sheet[`${col('Nama Pelanggan')}2`].v).toBe(`' =CMD("calc")`);
    expect(sheet[`${col('Nama Pelanggan')}2`].f).toBeUndefined();
    expect(sheet[`${col('No WhatsApp')}2`].t).toBe('s');
    expect(sheet[`${col('No WhatsApp')}2`].v).toBe('+6285300001107');
    expect(sheet[`${col('No WhatsApp')}2`].f).toBeUndefined();
    expect(sheet[`${col('Tanggal Dicatat')}2`].z).toBe('dd/mm/yyyy');
    expect(sheet[`${col('Tanggal Dicatat')}2`].w).toBe('10/08/2026');
    for (const numCol of ['Isi per Box', 'Jumlah Box', 'Total Pcs']) {
      expect(sheet[`${col(numCol)}2`].t).toBe('n');
    }
    expect(rows[1].slice(8, 11)).toEqual([10, 3, 30]);

    // Baris 2: newline formula disanitasi, WA +62 berspasi dinormalisasi, label Dibatalkan
    expect(sheet[`${col('Nama Pelanggan')}3`].v).toBe("'\n=1+1");
    expect(sheet[`${col('Nama Pelanggan')}3`].f).toBeUndefined();
    expect(sheet[`${col('No WhatsApp')}3`].t).toBe('s');
    expect(sheet[`${col('No WhatsApp')}3`].v).toBe('+6285300001107');
    expect(sheet[`${col('No WhatsApp')}3`].f).toBeUndefined();
    expect(sheet[`${col('Status Pesanan')}3`].v).toBe('Dibatalkan');
  });
});

describe('orderExportService helpers', () => {
  it('getExportMaxRows memakai fallback default 5000 saat env belum diatur atau tidak valid', () => {
    expect(DEFAULT_EXPORT_MAX_ROWS).toBe(5000);
    expect(getExportMaxRows({})).toBe(5000);
    expect(getExportMaxRows({ ORDER_EXPORT_MAX_ROWS: '' })).toBe(5000);
    expect(getExportMaxRows({ ORDER_EXPORT_MAX_ROWS: '0' })).toBe(5000);
    expect(getExportMaxRows({ ORDER_EXPORT_MAX_ROWS: '2500' })).toBe(2500);
  });

  it('sanitizeCellText memberi awalan apostrof pada teks berbahaya termasuk spasi/newline di depan', () => {
    expect(sanitizeCellText('=1+1')).toBe("'=1+1");
    expect(sanitizeCellText('+SUM(A1)')).toBe("'+SUM(A1)");
    expect(sanitizeCellText('-2')).toBe("'-2");
    expect(sanitizeCellText('@x')).toBe("'@x");
    expect(sanitizeCellText('\tx')).toBe("'\tx");
    expect(sanitizeCellText('\rx')).toBe("'\rx");
    expect(sanitizeCellText(' =CMD("calc")')).toBe(`' =CMD("calc")`);
    expect(sanitizeCellText('\n=1+1')).toBe("'\n=1+1");
    expect(sanitizeCellText('  +SUM(A1)')).toBe("'  +SUM(A1)");
    expect(sanitizeCellText('+6281234567890')).toBe('+6281234567890');
    expect(sanitizeCellText('Budi')).toBe('Budi');
    expect(sanitizeCellText(null)).toBe('');
  });

  it('mengonversi tanggal ke serial Excel sesuai zona Asia/Jakarta', () => {
    expect(timestampToJakartaSerial('2026-08-09T16:59:59.000Z')).toBe(expectedSerial(2026, 8, 9));
    expect(timestampToJakartaSerial('2026-08-09T17:00:00.000Z')).toBe(expectedSerial(2026, 8, 10));
    expect(calendarDateToSerial(new Date('2026-12-31T00:00:00.000Z'))).toBe(expectedSerial(2026, 12, 31));
    expect(calendarDateToSerial('2026-02-01')).toBe(expectedSerial(2026, 2, 1));
    expect(timestampToJakartaSerial(null)).toBeNull();
  });

  it('membuat nama file dari tanggal Asia/Jakarta', () => {
    expect(buildExportFilename(new Date('2026-12-24T18:00:00.000Z'))).toBe('sumoyaki-pesanan-20261225.xlsx');
    expect(buildExportFilename(new Date('2026-12-24T09:00:00.000Z'))).toBe('sumoyaki-pesanan-20261224.xlsx');
  });
});

describe('Normalisasi No WhatsApp ke format +62 saat export', () => {
  // Synthetic numbers only.
  const waOrders = [
    { phone: '085300001107', expected: '+6285300001107' },
    { phone: '6285300002208', expected: '+6285300002208' },
    { phone: '+6285300003309', expected: '+6285300003309' },
  ].map(({ phone }, idx) => ({
    id: `wa-${idx}`,
    order_code: `SMY-90${idx}`,
    customer_name: `Pelanggan Sintetis ${idx}`,
    customer_whatsapp: phone,
    status: 'DIPROSES',
    payment_status: 'BELUM_DIBAYAR',
    fulfillment_date: new Date('2026-08-12T00:00:00.000Z'),
    source: 'MANUAL',
    created_at: new Date('2026-08-10T03:00:00.000Z'),
    items: [{ product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 5, topping_option: 'KEJU' }],
  }));

  it('menyeragamkan awalan 0, 62, dan +62 menjadi +62 sebagai sel teks tanpa apostrof', async () => {
    const app = createApp({ db: createExportDb(waOrders), requireAdmin: allowAdmin });
    const res = await getExport(app);
    const { sheet } = readSheet(res.body);
    const waCol = col('No WhatsApp');

    const expected = ['+6285300001107', '+6285300002208', '+6285300003309'];
    expected.forEach((value, idx) => {
      const cell = sheet[`${waCol}${idx + 2}`];
      expect(cell.t).toBe('s');
      expect(cell.v).toBe(value);
      expect(cell.f).toBeUndefined();
    });
  });

  it('normalizeWhatsappForExport menyeragamkan nomor Indonesia termasuk spasi/strip ke +62, dan fallback ke teks asli bila tidak valid', () => {
    expect(normalizeWhatsappForExport('085300001107')).toBe('+6285300001107');
    expect(normalizeWhatsappForExport('6285300001107')).toBe('+6285300001107');
    expect(normalizeWhatsappForExport('+6285300001107')).toBe('+6285300001107');
    expect(normalizeWhatsappForExport('0853-0000-1107')).toBe('+6285300001107');
    expect(normalizeWhatsappForExport('+62 853 0000 1107')).toBe('+6285300001107');
    expect(normalizeWhatsappForExport('620853-0000-1107')).toBe('+6285300001107');
    expect(normalizeWhatsappForExport('+6591234567')).toBe('+6591234567');
    expect(normalizeWhatsappForExport('tidak ada')).toBe('tidak ada');
    expect(normalizeWhatsappForExport('   ')).toBe('');
    expect(normalizeWhatsappForExport(null)).toBe('');
  });

  it('format lain yang berbahaya tetap disanitasi sebagai formula', () => {
    expect(sanitizeCellText(normalizeWhatsappForExport('=1+1'))).toBe("'=1+1");
    expect(sanitizeCellText(normalizeWhatsappForExport('085300001107'))).toBe('+6285300001107');
  });
});
