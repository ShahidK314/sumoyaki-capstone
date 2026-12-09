import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import XLSX from 'xlsx';
import { getPrismaClient, disconnectPrisma } from '../src/db/prisma.js';
import { hashPassword } from '../src/utils/password.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATASET_PATH = path.resolve(__dirname, '../../docs/DATA_FINAL.xlsx');
const SHEET_NAME = 'Data_Pesanan';
const UPSERT_BATCH_SIZE = 8;

const STATUS_MAP = Object.freeze({
  DIPROSES: 'DIPROSES',
  SELESAI: 'SELESAI',
  DIBATALKAN: 'DIBATALKAN',
});

const PAYMENT_STATUS_MAP = Object.freeze({
  LUNAS: 'LUNAS',
  BELUM_DIBAYAR: 'BELUM_DIBAYAR',
});

const PRODUCT_MAP = Object.freeze({
  TAKOYAKI: 'TAKOYAKI',
  OKONOMIYAKI: 'OKONOMIYAKI',
});

const TOPPING_MAP = Object.freeze({
  OCTOPUS: 'OCTOPUS',
  KEJU: 'KEJU',
  CAMPUR: 'CAMPUR',
});

export function mapOrderStatus(raw) {
  const key = String(raw ?? '').trim().toUpperCase();
  const mapped = STATUS_MAP[key];
  if (!mapped) {
    throw new Error(`Status pesanan tidak dikenali pada dataset: ${raw}`);
  }
  return mapped;
}

export function mapPaymentStatus(raw) {
  const key = String(raw ?? '').trim().toUpperCase().replace(/\s+/g, '_');
  const mapped = PAYMENT_STATUS_MAP[key];
  if (!mapped) {
    throw new Error(`Status pembayaran tidak dikenali pada dataset: ${raw}`);
  }
  return mapped;
}

export function mapProductType(raw) {
  const key = String(raw ?? '').trim().toUpperCase();
  const mapped = PRODUCT_MAP[key];
  if (!mapped) {
    throw new Error(`Jenis produk tidak dikenali pada dataset: ${raw}`);
  }
  return mapped;
}

export function mapToppingOption(raw) {
  const key = String(raw ?? '').trim().toUpperCase();
  const mapped = TOPPING_MAP[key];
  if (!mapped) {
    throw new Error(`Topping tidak dikenali pada dataset: ${raw}`);
  }
  return mapped;
}

export function normalizeDummyWhatsapp(raw) {
  const digits = String(raw ?? '').trim().replace(/\D/g, '');
  const normalized = digits.length === 11 && digits.startsWith('8') ? `0${digits}` : digits;
  if (!/^0\d{11}$/.test(normalized)) {
    throw new Error(`Format nomor_wa_dummy harus 12 digit berawalan 0, ditemukan panjang ${normalized.length}.`);
  }
  return normalized;
}

function parseIsoDateUtc(raw, fieldName) {
  const str = String(raw ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    throw new Error(`Format tanggal ${fieldName} tidak valid: ${str}`);
  }
  return new Date(`${str}T00:00:00.000Z`);
}

function validateAndBuildItem(row) {
  const productType = mapProductType(row.jenis_produk);
  const piecesPerBox = Number(row.isi_per_box);
  const boxQuantity = Number(row.jumlah_box);
  const qtyPcs = Number(row.qty_pcs);
  const toppingOption = mapToppingOption(row.topping);

  if (!Number.isInteger(boxQuantity) || boxQuantity < 1) {
    throw new Error(`jumlah_box tidak valid untuk ${row.kode_pesanan}: ${row.jumlah_box}`);
  }
  if (productType === 'TAKOYAKI' && ![5, 10, 15].includes(piecesPerBox)) {
    throw new Error(`isi_per_box Takoyaki harus 5, 10, atau 15 (${row.kode_pesanan}): ${piecesPerBox}`);
  }
  if (productType === 'OKONOMIYAKI' && piecesPerBox !== 1) {
    throw new Error(`isi_per_box Okonomiyaki harus 1 (${row.kode_pesanan}): ${piecesPerBox}`);
  }
  if (qtyPcs !== piecesPerBox * boxQuantity) {
    throw new Error(`Ketidakcocokan qty_pcs pada ${row.kode_pesanan}: ${qtyPcs} !== ${piecesPerBox} * ${boxQuantity}`);
  }

  return {
    product_type: productType,
    box_quantity: boxQuantity,
    pieces_per_box: piecesPerBox,
    topping_option: toppingOption,
    notes: null,
  };
}

export function readOrdersFromWorkbook(xlsxPath = DEFAULT_DATASET_PATH) {
  const workbook = XLSX.readFile(xlsxPath, { raw: false, cellDates: false });
  const worksheet = workbook.Sheets[SHEET_NAME];
  if (!worksheet) {
    throw new Error(`Sheet "${SHEET_NAME}" tidak ditemukan di ${xlsxPath}`);
  }

  const rows = XLSX.utils.sheet_to_json(worksheet, { raw: false, defval: '' });
  const ordersMap = new Map();

  for (const row of rows) {
    const orderCode = String(row.kode_pesanan ?? '').trim().toUpperCase();
    if (!orderCode) {
      throw new Error('Baris dataset memiliki kode_pesanan kosong.');
    }

    const item = validateAndBuildItem(row);

    if (!ordersMap.has(orderCode)) {
      ordersMap.set(orderCode, {
        order_code: orderCode,
        customer_name: String(row.customer_id_dummy ?? '').trim() || orderCode,
        customer_whatsapp: normalizeDummyWhatsapp(row.nomor_wa_dummy),
        status: mapOrderStatus(row.status_pesanan),
        payment_status: mapPaymentStatus(row.status_pembayaran),
        fulfillment_date: parseIsoDateUtc(row.tanggal_pengantaran, 'tanggal_pengantaran'),
        source: 'MANUAL',
        notes: null,
        items: [],
      });
    }

    ordersMap.get(orderCode).items.push(item);
  }

  return {
    totalRows: rows.length,
    orders: [...ordersMap.values()],
  };
}

async function seedAdminUser(prisma, env = process.env) {
  const adminName = String(env.ADMIN_NAME ?? '').trim();
  const adminEmail = String(env.ADMIN_EMAIL ?? '').trim().toLowerCase();
  const adminPassword = String(env.ADMIN_PASSWORD ?? '');

  if (!adminName || !adminEmail || !adminPassword) {
    console.log('[seed] ADMIN_NAME/ADMIN_EMAIL/ADMIN_PASSWORD belum lengkap; melewati seed admin_users.');
    return null;
  }

  const passwordHash = hashPassword(adminPassword);
  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      password_hash: passwordHash,
    },
    create: {
      name: adminName,
      email: adminEmail,
      password_hash: passwordHash,
    },
    select: { id: true, name: true, email: true },
  });

  console.log(`[seed] Admin user tersinkronisasi (${admin.id}).`);
  return admin;
}

export async function seedDatabase({
  prisma = getPrismaClient(),
  xlsxPath = DEFAULT_DATASET_PATH,
  env = process.env,
} = {}) {
  const admin = await seedAdminUser(prisma, env);
  const { totalRows, orders } = readOrdersFromWorkbook(xlsxPath);

  for (let i = 0; i < orders.length; i += UPSERT_BATCH_SIZE) {
    const batch = orders.slice(i, i + UPSERT_BATCH_SIZE);
    await Promise.all(
      batch.map((order) =>
        prisma.order.upsert({
          where: { order_code: order.order_code },
          update: {
            customer_name: order.customer_name,
            customer_whatsapp: order.customer_whatsapp,
            status: order.status,
            payment_status: order.payment_status,
            fulfillment_date: order.fulfillment_date,
            source: order.source,
            notes: order.notes,
            created_by_admin_id: admin?.id ?? null,
            items: {
              deleteMany: {},
              create: order.items,
            },
          },
          create: {
            order_code: order.order_code,
            customer_name: order.customer_name,
            customer_whatsapp: order.customer_whatsapp,
            status: order.status,
            payment_status: order.payment_status,
            fulfillment_date: order.fulfillment_date,
            source: order.source,
            notes: order.notes,
            created_by_admin_id: admin?.id ?? null,
            items: {
              create: order.items,
            },
          },
        })
      )
    );
  }

  const [adminCount, orderCount, itemCount] = await Promise.all([
    prisma.adminUser.count(),
    prisma.order.count(),
    prisma.orderItem.count(),
  ]);

  console.log(
    `[seed] Selesai memproses ${orders.length} transaksi (${totalRows} item). Total DB -> admin_users: ${adminCount}, orders: ${orderCount}, order_items: ${itemCount}.`
  );

  return { adminCount, orderCount, itemCount };
}

const isEntryPoint =
  process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntryPoint) {
  seedDatabase()
    .catch((err) => {
      console.error('[seed] Gagal menjalankan seed:', err?.message || err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await disconnectPrisma();
    });
}
