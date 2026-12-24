import XLSX from 'xlsx';
import { AppError } from '../utils/appError.js';
import { isValidIndonesianWhatsapp, normalizeWhatsappNumber } from '../utils/whatsapp.js';
import { buildOrdersWhere, isDatabaseUnavailableError, ServiceUnavailableError } from './orderService.js';

export const EXPORT_SHEET_NAME = 'Pesanan';
export const EXPORT_CONTENT_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
export const DEFAULT_EXPORT_MAX_ROWS = 5000;
export const EXPORT_DATE_FORMAT = 'dd/mm/yyyy';
export const EXPORT_TIME_ZONE = 'Asia/Jakarta';

export const EXPORT_COLUMNS = [
  'Kode Pesanan',
  'Tanggal Dicatat',
  'Nama Pelanggan',
  'No WhatsApp',
  'Jadwal Pemenuhan',
  'Status Pesanan',
  'Status Pembayaran',
  'Produk',
  'Isi per Box',
  'Jumlah Box',
  'Total Pcs',
  'Topping',
  'Sumber',
];

const COLUMN_WIDTHS = [24, 14, 26, 18, 18, 16, 18, 14, 11, 11, 11, 11, 10];

const STATUS_LABELS = { DIPROSES: 'Diproses', SELESAI: 'Selesai', DIBATALKAN: 'Dibatalkan' };
const PAYMENT_LABELS = { BELUM_DIBAYAR: 'Belum Dibayar', LUNAS: 'Lunas' };
const PRODUCT_LABELS = { TAKOYAKI: 'Takoyaki', OKONOMIYAKI: 'Okonomiyaki' };
const TOPPING_LABELS = { OCTOPUS: 'Octopus', KEJU: 'Keju', CAMPUR: 'Campur' };
const SOURCE_LABELS = { MANUAL: 'Manual', AI: 'AI' };

const FORMULA_PREFIX_PATTERN = /^\s*[=+\-@\t\r\n]/;
const SAFE_PHONE_PATTERN = /^\+\d{8,15}$/;
const EXCEL_EPOCH_UTC = Date.UTC(1899, 11, 30);
const MS_PER_DAY = 86400000;

export function getExportMaxRows(env = process.env) {
  const parsed = Number(env?.ORDER_EXPORT_MAX_ROWS);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : DEFAULT_EXPORT_MAX_ROWS;
}

/**
 * Prevent spreadsheet formula injection: text starting with = + - @ TAB CR LF (even after
 * leading whitespace) gets a leading apostrophe. A pure validated phone number (+628...)
 * can never be a formula, so it is kept as is in a string cell (t: 's').
 */
export function sanitizeCellText(value) {
  if (value === null || value === undefined) return '';
  const text = String(value);
  if (SAFE_PHONE_PATTERN.test(text)) return text;
  return FORMULA_PREFIX_PATTERN.test(text) ? `'${text}` : text;
}

/**
 * Export-only display normalization of Indonesian WhatsApp numbers to +62 (data in the DB is untouched):
 * reuses whatsapp.js so "0853...", "0853-0000-1107", "62853...", "+62 853..." all become "+62853...".
 * Invalid, non-Indonesian, or free-text values fall back to the trimmed original text.
 */
export function normalizeWhatsappForExport(value) {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  if (!text) return '';
  const normalized = normalizeWhatsappNumber(text);
  if (isValidIndonesianWhatsapp(normalized)) {
    return normalized;
  }
  return text;
}

function getJakartaDateParts(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: EXPORT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const pick = (type) => Number(parts.find((p) => p.type === type)?.value);
  return { year: pick('year'), month: pick('month'), day: pick('day') };
}

function toExcelSerial({ year, month, day }) {
  return (Date.UTC(year, month - 1, day) - EXCEL_EPOCH_UTC) / MS_PER_DAY;
}

/** Calendar date of a timestamp in Asia/Jakarta, as an Excel date serial. */
export function timestampToJakartaSerial(value) {
  if (value === null || value === undefined || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return toExcelSerial(getJakartaDateParts(date));
}

/** DATE column (stored as UTC midnight): take the ISO calendar part, no time-zone shift. */
export function calendarDateToSerial(value) {
  if (value === null || value === undefined || value === '') return null;
  const iso = value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  return toExcelSerial({ year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) });
}

function textCell(value) {
  return { t: 's', v: sanitizeCellText(value) };
}

function numberCell(value) {
  return Number.isFinite(value) ? { t: 'n', v: value } : { t: 's', v: '' };
}

function dateCell(serial) {
  return serial === null ? { t: 's', v: '' } : { t: 'n', v: serial, z: EXPORT_DATE_FORMAT };
}

function buildRow(order, item) {
  const boxQuantity = item ? Number(item.box_quantity) : NaN;
  const piecesPerBox = item ? Number(item.pieces_per_box) : NaN;
  return [
    textCell(order.order_code),
    dateCell(timestampToJakartaSerial(order.created_at)),
    textCell(order.customer_name),
    textCell(normalizeWhatsappForExport(order.customer_whatsapp)),
    dateCell(calendarDateToSerial(order.fulfillment_date)),
    textCell(STATUS_LABELS[order.status] || order.status),
    textCell(PAYMENT_LABELS[order.payment_status] || order.payment_status),
    textCell(item ? PRODUCT_LABELS[item.product_type] || item.product_type : ''),
    numberCell(piecesPerBox),
    numberCell(boxQuantity),
    numberCell(boxQuantity * piecesPerBox),
    textCell(item ? TOPPING_LABELS[item.topping_option] || item.topping_option : ''),
    textCell(SOURCE_LABELS[order.source] || order.source || ''),
  ];
}

export class ExportLimitExceededError extends AppError {
  constructor(maxRows) {
    super({
      statusCode: 422,
      code: 'EXPORT_LIMIT_EXCEEDED',
      message: `Data terlalu banyak untuk diekspor (maksimal ${maxRows} baris item). Persempit filter tanggal atau status lalu coba lagi.`,
    });
    this.name = 'ExportLimitExceededError';
  }
}

/** One row per order item. An order without items still gets one row with empty item columns. */
export function buildExportRows(orders = [], { maxRows = DEFAULT_EXPORT_MAX_ROWS } = {}) {
  const rows = [];
  for (const order of orders) {
    const items = Array.isArray(order.items) && order.items.length > 0 ? order.items : [null];
    for (const item of items) {
      rows.push(buildRow(order, item));
      if (rows.length > maxRows) {
        throw new ExportLimitExceededError(maxRows);
      }
    }
  }
  return rows;
}

export function buildOrdersWorkbookBuffer(rows = []) {
  const header = EXPORT_COLUMNS.map((name) => ({ t: 's', v: name }));
  const sheet = XLSX.utils.aoa_to_sheet([header, ...rows]);
  sheet['!cols'] = COLUMN_WIDTHS.map((wch) => ({ wch }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, EXPORT_SHEET_NAME);
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx', compression: true });
}

export function buildExportFilename(now = new Date()) {
  const { year, month, day } = getJakartaDateParts(now);
  const pad = (n) => String(n).padStart(2, '0');
  return `sumoyaki-pesanan-${year}${pad(month)}${pad(day)}.xlsx`;
}

export async function fetchOrdersForExport(db, query = {}, { maxRows = DEFAULT_EXPORT_MAX_ROWS } = {}) {
  if (!db || !db.order || typeof db.order.findMany !== 'function') {
    throw new ServiceUnavailableError();
  }
  const [sortField, sortDir] = (query.sort || 'created_at:desc').split(':');
  try {
    // Every order has at least one row, so maxRows + 1 orders is enough to detect overflow.
    return await db.order.findMany({
      where: buildOrdersWhere(query),
      orderBy: { [sortField]: sortDir === 'asc' ? 'asc' : 'desc' },
      take: maxRows + 1,
      include: { items: true },
    });
  } catch (err) {
    if (isDatabaseUnavailableError(err)) {
      throw new ServiceUnavailableError();
    }
    throw err;
  }
}

/** API — GET /api/v1/orders/export. Returns { buffer, filename }. Never logs customer data. */
export async function exportOrdersToExcel(db, query = {}, { env = process.env, now = new Date() } = {}) {
  const maxRows = getExportMaxRows(env);
  const orders = await fetchOrdersForExport(db, query, { maxRows });
  const rows = buildExportRows(orders, { maxRows });
  return {
    buffer: buildOrdersWorkbookBuffer(rows),
    filename: buildExportFilename(now),
  };
}
