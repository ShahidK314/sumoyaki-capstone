import { ALLOWED_TOPPING_KEYS, PRODUCTS, computeQtyPcs } from '../constants/orderDomain';
import { getJakartaTodayIso } from './dateUtils';

export const MAX_CHAT_LENGTH = 2000;
export const MIN_CHAT_MEANINGFUL_CHARS = 10;

const FORBIDDEN_EXTRACTION_KEYS = [
  'price_per_box',
  'total_price',
  'topping_mode',
  'topping_type',
  'topping_components',
  'order_item_toppings',
];

export function validateExtractionSchema(draftResult) {
  if (!draftResult || typeof draftResult !== 'object' || !draftResult.extraction || typeof draftResult.extraction !== 'object') {
    return {
      valid: false,
      reason: 'Struktur hasil uraian AI tidak sesuai format yang disepakati.',
    };
  }

  const { extraction } = draftResult;
  for (const key of FORBIDDEN_EXTRACTION_KEYS) {
    if (key in extraction) {
      return {
        valid: false,
        reason: `Hasil uraian memuat field di luar skema (${key}).`,
      };
    }
  }

  if (!Array.isArray(extraction.items)) {
    return {
      valid: false,
      reason: 'Daftar item pada hasil uraian tidak valid.',
    };
  }

  for (const item of extraction.items) {
    if (!item || typeof item !== 'object') {
      return { valid: false, reason: 'Format baris item pada hasil uraian tidak valid.' };
    }
    for (const key of FORBIDDEN_EXTRACTION_KEYS) {
      if (key in item) {
        return {
          valid: false,
          reason: `Item memuat field di luar skema (${key}).`,
        };
      }
    }
    const productMeta = PRODUCTS[item.product_type];
    if (!productMeta) {
      return { valid: false, reason: 'Produk pada hasil uraian tidak dikenali.' };
    }
    if (!productMeta.allowedPiecesPerBox.includes(Number(item.pieces_per_box))) {
      return { valid: false, reason: 'Ukuran isi per box tidak sesuai aturan produk.' };
    }
    if (!Number.isInteger(Number(item.box_quantity)) || Number(item.box_quantity) <= 0) {
      return { valid: false, reason: 'Jumlah box pada hasil uraian tidak valid.' };
    }
    if (
      item.topping_option !== null &&
      item.topping_option !== undefined &&
      !ALLOWED_TOPPING_KEYS.includes(item.topping_option)
    ) {
      return { valid: false, reason: 'Pilihan topping pada hasil uraian di luar enum yang disepakati.' };
    }
  }

  return { valid: true, reason: '' };
}

export function validateQuickChatText(rawText) {
  const raw = typeof rawText === 'string' ? rawText : '';
  const trimmed = raw.trim();

  if (!trimmed) {
    return 'Teks percakapan WhatsApp wajib ditempel sebelum diproses.';
  }

  if (raw.length > MAX_CHAT_LENGTH) {
    return `Teks percakapan maksimal ${MAX_CHAT_LENGTH} karakter.`;
  }

  const compact = trimmed.replace(/\s+/g, '');
  const hasAlphanumeric = /[a-zA-Z0-9]/.test(trimmed);
  if (compact.length < MIN_CHAT_MEANINGFUL_CHARS || !hasAlphanumeric) {
    return 'Teks terlalu singkat atau tidak memuat informasi pesanan yang dapat dibaca.';
  }

  return '';
}

export const MOCK_CHAT_PRESETS = [
  {
    id: 'preset-rina',
    label: 'Contoh 1: Multi-item + Jam',
    text: 'Kak, mau pesen takoyaki isi 10 dua box topping octopus, sama okonomiyaki satu ya. Buat hari sabtu jam 4 sore. Atas nama Rina, wa 0812-0000-1201',
  },
  {
    id: 'preset-budi',
    label: 'Contoh 2: Takoyaki Campur',
    text: 'Halo kak, saya Budi (081300002284) mau pesan takoyaki isi 5 sebanyak 3 box topping campur untuk tanggal 2026-12-10.',
  },
  {
    id: 'preset-dewi',
    label: 'Contoh 3: Okonomiyaki Keju',
    text: 'Kak pesan okonomiyaki 2 box topping keju ya, atas nama Dewi WA 085700003342 buat besok jam 5 sore.',
  },
];

function extractPhone(text) {
  const match = text.match(/(?:\+62|62|0)8[1-9][0-9\-\s]{7,13}/);
  if (!match) return null;
  return match[0].replace(/[\s-]/g, '');
}

function extractCustomerName(text) {
  const atasNama = text.match(/(?:atas nama|a\.n\.?|nama)\s+([A-Za-z][A-Za-z\s]{1,35}?)(?=[,.\n]|$|\s+(?:wa|no|hp|untuk|buat|mau|pesan))/i);
  if (atasNama) return atasNama[1].trim();

  const sayaMatch = text.match(/\bsaya\s+([A-Za-z][A-Za-z\s]{1,25}?)(?=\s*\(|\s*,|\s+mau|\s+pesan)/i);
  if (sayaMatch) return sayaMatch[1].trim();

  return null;
}

function extractTopping(segment) {
  if (/campur|mix/i.test(segment)) return 'CAMPUR';
  if (/keju|cheese/i.test(segment)) return 'KEJU';
  if (/octopus|gurita|okto/i.test(segment)) return 'OCTOPUS';
  return null;
}

function extractItemsFromChat(text, uncertainFields) {
  const items = [];
  const lower = text.toLowerCase();

  // Check Takoyaki
  if (/takoyaki|tako\b/i.test(lower)) {
    const takoSegment = lower.split(/sama\s+okonomiyaki|dan\s+okonomiyaki|,\s*okonomiyaki/i)[0] || lower;
    let piecesPerBox = 10;
    if (/isi\s*5\b|5\s*pcs/i.test(takoSegment)) piecesPerBox = 5;
    else if (/isi\s*15\b|15\s*pcs/i.test(takoSegment)) piecesPerBox = 15;
    else if (/isi\s*10\b|10\s*pcs/i.test(takoSegment)) piecesPerBox = 10;
    else uncertainFields.push('items[0].pieces_per_box');

    let boxQty = 1;
    const qtyMatch =
      takoSegment.match(/(\d+)\s*box/i) ||
      (/\bdua\s+box\b/i.test(takoSegment) ? [null, '2'] : null) ||
      (/\btiga\s+box\b/i.test(takoSegment) ? [null, '3'] : null) ||
      (/\bempat\s+box\b/i.test(takoSegment) ? [null, '4'] : null);
    if (qtyMatch) {
      boxQty = Math.max(1, Number(qtyMatch[1]));
    }

    const topping = extractTopping(takoSegment);
    if (!topping) {
      uncertainFields.push(`items[${items.length}].topping_option`);
    }

    items.push({
      product_type: 'TAKOYAKI',
      pieces_per_box: piecesPerBox,
      box_quantity: boxQty,
      qty_pcs: computeQtyPcs(boxQty, piecesPerBox),
      topping_option: topping,
      notes: '',
    });
  }

  // Check Okonomiyaki
  if (/okonomiyaki|okono\b/i.test(lower)) {
    const okonoParts = lower.split(/okonomiyaki|okono\b/i);
    const okonoSegment = okonoParts.slice(1).join(' ');
    let boxQty = 1;
    const qtyMatch =
      okonoSegment.match(/^\s*(\d+)\s*(?:box|pcs|porsi)?/i) ||
      (/^\s*satu\b/i.test(okonoSegment) ? [null, '1'] : null) ||
      (/^\s*dua\b/i.test(okonoSegment) ? [null, '2'] : null);
    if (qtyMatch) {
      boxQty = Math.max(1, Number(qtyMatch[1]));
    }

    const topping = extractTopping(okonoSegment);
    if (!topping) {
      uncertainFields.push(`items[${items.length}].topping_option`);
    }

    items.push({
      product_type: 'OKONOMIYAKI',
      pieces_per_box: 1,
      box_quantity: boxQty,
      qty_pcs: computeQtyPcs(boxQty, 1),
      topping_option: topping,
      notes: '',
    });
  }

  return items;
}

const QUICK_INPUT_STORAGE_KEY = 'sumoyaki_quick_input_state';

export function loadPersistedQuickInput() {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(QUICK_INPUT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePersistedQuickInput(state) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(QUICK_INPUT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota/access errors in restricted environments
  }
}

export function clearPersistedQuickInput() {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.removeItem(QUICK_INPUT_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function mapAiExtractError(error) {
  const status = error?.response?.status || error?.status || 0;
  const code = error?.response?.data?.error?.code || error?.code || '';

  if (status === 429 || code === 'QUOTA_EXCEEDED' || code === 'RATE_LIMITED') {
    return {
      title: 'Kuota layanan AI sedang penuh',
      message:
        'Batas permintaan layanan AI sedang tercapai. Tunggu beberapa saat untuk mencoba lagi atau lanjutkan dengan formulir manual.',
      code: 'QUOTA_EXCEEDED',
    };
  }

  if (status === 504 || code === 'TIMEOUT' || code === 'ECONNABORTED') {
    return {
      title: 'Waktu proses AI habis (Timeout)',
      message:
        'Layanan AI terlalu lama merespons. Anda dapat mencoba ulang atau melanjutkan lewat formulir manual tanpa kehilangan teks.',
      code: 'TIMEOUT',
    };
  }

  if (status === 502 || status === 503 || code === 'AI_UNAVAILABLE') {
    return {
      title: 'Layanan AI sedang tidak tersedia',
      message:
        'Layanan ekstraksi AI sedang mengalami gangguan sementara. Gunakan formulir manual agar pencatatan pesanan tidak tertunda.',
      code: 'AI_UNAVAILABLE',
    };
  }

  return {
    title: 'Gagal mengurai teks chat',
    message:
      'Terjadi kendala saat memproses teks percakapan. Silakan coba lagi atau lanjutkan lewat formulir manual.',
    code: 'EXTRACTION_FAILED',
  };
}

export async function extractChatDraftMock(rawText) {
  return simulateExtractChat(rawText);
}

export function simulateExtractChat(rawText) {
  const text = String(rawText || '').trim();
  const uncertainFields = [];
  const missingFields = [];
  const warnings = [];

  const customerName = extractCustomerName(text);
  if (!customerName) {
    missingFields.push('customer_name');
    uncertainFields.push('customer_name');
  }

  const customerWhatsapp = extractPhone(text);
  if (!customerWhatsapp) {
    missingFields.push('customer_whatsapp');
    uncertainFields.push('customer_whatsapp');
  }

  const isoDateMatch = text.match(/\b(20\d{2}-\d{2}-\d{2})\b/);
  let fulfillmentDate = isoDateMatch ? isoDateMatch[1] : null;
  if (!fulfillmentDate) {
    if (/hari\s+(?:senin|selasa|rabu|kamis|jumat|sabtu|minggu)|besok|lusa/i.test(text)) {
      fulfillmentDate = getJakartaTodayIso();
      uncertainFields.push('fulfillment_date');
      warnings.push('Tanggal disebut secara relatif di chat. Pastikan tanggal pemenuhan sudah tepat.');
    } else {
      missingFields.push('fulfillment_date');
      uncertainFields.push('fulfillment_date');
    }
  }

  const timeMatch = text.match(/\b(?:jam|pukul)\s+\d{1,2}(?:[.:]\d{2})?(?:\s*(?:pagi|siang|sore|malam))?/i);
  if (timeMatch) {
    uncertainFields.push('fulfillment_time');
    warnings.push(`Chat menyebut "${timeMatch[0]}". Jam tidak disimpan; hanya tanggal yang dicatat.`);
  }

  const items = extractItemsFromChat(text, uncertainFields);
  if (items.length === 0) {
    missingFields.push('items');
    uncertainFields.push('items');
  }

  return {
    draft_id: `mock-draft-${Date.now()}`,
    status: 'DRAFT',
    raw_text: text,
    extraction: {
      customer_name: customerName,
      customer_whatsapp: customerWhatsapp,
      fulfillment_date: fulfillmentDate,
      notes: '',
      items,
    },
    uncertain_fields: [...new Set(uncertainFields)],
    missing_fields: [...new Set(missingFields)],
    warnings,
    model_info: {
      mode: 'MOCK',
      model_name: 'mock-extractor-v1',
    },
  };
}
