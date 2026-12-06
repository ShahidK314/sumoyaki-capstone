const TIME_MENTION_PATTERN =
  /(?:\b(?:jam|pukul|pkl)\s*\d{1,2}(?:[:.]\d{2})?\b|\b\d{1,2}[:.]\d{2}\s*(?:wib|wita|wit)?\b)/i;

const TIME_WARNING_MESSAGE =
  'Penyebutan jam pada chat tidak disimpan ke database; hanya tanggal yang dicatat.';

function isBlank(value) {
  return value === null || value === undefined || (typeof value === 'string' && !value.trim());
}

/**
 * Deterministically compute missing_fields from extraction data without inventing any values.
 */
export function detectMissingFields(extraction = {}) {
  const missing = [];

  if (isBlank(extraction.customer_name)) {
    missing.push('customer_name');
  }
  if (isBlank(extraction.customer_whatsapp)) {
    missing.push('customer_whatsapp');
  }
  if (isBlank(extraction.fulfillment_date)) {
    missing.push('fulfillment_date');
  }

  const items = Array.isArray(extraction.items) ? extraction.items : [];
  if (items.length === 0) {
    missing.push('items');
  } else {
    items.forEach((item, index) => {
      if (isBlank(item?.topping_option)) {
        missing.push(`items[${index}].topping_option`);
      }
    });
  }

  return missing;
}

/**
 * Normalize extracted items (derive qty_pcs = box_quantity * pieces_per_box)
 * and enrich uncertain_fields, missing_fields, and warnings deterministically.
 */
export function normalizeExtractionAndUncertainty({
  rawText = '',
  extraction = {},
  uncertainFields = [],
  missingFields = [],
  warnings = [],
}) {
  const normalizedItems = (Array.isArray(extraction.items) ? extraction.items : []).map((item) => ({
    ...item,
    qty_pcs: Number(item.box_quantity) * Number(item.pieces_per_box),
  }));

  const normalizedExtraction = {
    customer_name: isBlank(extraction.customer_name) ? null : extraction.customer_name.trim(),
    customer_whatsapp: isBlank(extraction.customer_whatsapp)
      ? null
      : extraction.customer_whatsapp.trim(),
    fulfillment_date: isBlank(extraction.fulfillment_date) ? null : extraction.fulfillment_date,
    notes: typeof extraction.notes === 'string' ? extraction.notes : '',
    items: normalizedItems,
  };

  const detectedMissing = detectMissingFields(normalizedExtraction);
  const mergedMissing = Array.from(new Set([...(missingFields || []), ...detectedMissing]));

  const mergedUncertain = new Set([...(uncertainFields || []), ...mergedMissing]);
  const mergedWarnings = Array.from(new Set((warnings || []).filter(Boolean)));

  if (typeof rawText === 'string' && TIME_MENTION_PATTERN.test(rawText)) {
    mergedUncertain.add('fulfillment_time');
    const hasTimeWarning = mergedWarnings.some((w) => /jam|waktu|pukul/i.test(w));
    if (!hasTimeWarning) {
      mergedWarnings.push(TIME_WARNING_MESSAGE);
    }
  }

  return {
    extraction: normalizedExtraction,
    uncertain_fields: Array.from(mergedUncertain),
    missing_fields: mergedMissing,
    warnings: mergedWarnings,
  };
}

/**
 * Recompute uncertain_fields and missing_fields after Admin edits a draft.
 * Fields that are now filled are cleared from uncertain/missing lists.
 */
export function recomputeDraftUncertaintyAfterEdit({
  extraction = {},
  previousUncertainFields = [],
}) {
  const stillMissing = detectMissingFields(extraction);
  const missingSet = new Set(stillMissing);

  const resolvedTopLevel = new Set();
  if (!isBlank(extraction.customer_name)) resolvedTopLevel.add('customer_name');
  if (!isBlank(extraction.customer_whatsapp)) resolvedTopLevel.add('customer_whatsapp');
  if (!isBlank(extraction.fulfillment_date)) resolvedTopLevel.add('fulfillment_date');
  if (Array.isArray(extraction.items) && extraction.items.length > 0) {
    resolvedTopLevel.add('items');
  }

  const remainingUncertain = (previousUncertainFields || []).filter((field) => {
    if (resolvedTopLevel.has(field)) return false;
    const toppingMatch = /^items\[(\d+)\]\.topping_option$/.exec(field);
    if (toppingMatch) {
      const idx = Number(toppingMatch[1]);
      const item = extraction.items?.[idx];
      return !item || isBlank(item.topping_option);
    }
    return true;
  });

  for (const field of missingSet) {
    if (!remainingUncertain.includes(field)) {
      remainingUncertain.push(field);
    }
  }

  return {
    uncertain_fields: remainingUncertain,
    missing_fields: stillMissing,
  };
}
