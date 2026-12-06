import Joi from 'joi';

export const FORBIDDEN_AI_DOMAIN_KEYS = new Set([
  'price_per_box',
  'total_price',
  'topping_mode',
  'topping_type',
  'topping_components',
  'order_item_toppings',
]);

export const extractionRequestBodySchema = Joi.object({
  raw_text: Joi.string().trim().min(1).max(2000).required().messages({
    'string.empty': 'Teks percakapan WhatsApp wajib diisi.',
    'string.min': 'Teks percakapan WhatsApp tidak boleh kosong.',
    'string.max': 'Teks percakapan WhatsApp maksimal 2000 karakter.',
    'any.required': 'Teks percakapan WhatsApp wajib diisi.',
  }),
  privacy_mode: Joi.string().valid('AS_IS', 'MASKED').default('MASKED'),
  prompt_version: Joi.string().trim().max(64).optional(),
  model_config_id: Joi.string().trim().max(64).optional(),
  locale: Joi.string().trim().max(16).default('id-ID'),
});

const aiExtractedItemSchema = Joi.object({
  product_type: Joi.string().valid('TAKOYAKI', 'OKONOMIYAKI').required(),
  box_quantity: Joi.number().integer().min(1).required(),
  pieces_per_box: Joi.number().integer().required(),
  qty_pcs: Joi.number().integer().min(1).allow(null).optional(),
  topping_option: Joi.string().valid('OCTOPUS', 'KEJU', 'CAMPUR').allow(null).required(),
})
  .unknown(false)
  .custom((item, helpers) => {
    if (item.product_type === 'TAKOYAKI' && ![5, 10, 15].includes(item.pieces_per_box)) {
      return helpers.message('Takoyaki hanya menerima ukuran 5, 10, atau 15 pcs per box.');
    }
    if (item.product_type === 'OKONOMIYAKI' && item.pieces_per_box !== 1) {
      return helpers.message('Okonomiyaki hanya menerima ukuran 1 pcs per box.');
    }
    return item;
  });

export const aiServiceExtractionResponseSchema = Joi.object({
  extraction: Joi.object({
    customer_name: Joi.string().allow(null, '').required(),
    customer_whatsapp: Joi.string().allow(null, '').required(),
    fulfillment_date: Joi.string()
      .pattern(/^\d{4}-\d{2}-\d{2}$/)
      .allow(null)
      .required(),
    notes: Joi.string().allow('').default(''),
    items: Joi.array().items(aiExtractedItemSchema).required(),
  })
    .unknown(false)
    .required(),
  uncertain_fields: Joi.array().items(Joi.string()).required(),
  missing_fields: Joi.array().items(Joi.string()).required(),
  warnings: Joi.array().items(Joi.string()).required(),
  model_info: Joi.object({
    provider: Joi.string().required(),
    model: Joi.string().required(),
    prompt_version: Joi.string().required(),
  })
    .unknown(true)
    .required(),
  latency_ms: Joi.number().integer().min(0).optional(),
}).unknown(false);

export function findForbiddenAiDomainKey(obj) {
  if (Array.isArray(obj)) {
    for (const item of obj) {
      const found = findForbiddenAiDomainKey(item);
      if (found) return found;
    }
    return null;
  }
  if (obj && typeof obj === 'object') {
    for (const [key, value] of Object.entries(obj)) {
      if (FORBIDDEN_AI_DOMAIN_KEYS.has(key)) {
        return key;
      }
      const found = findForbiddenAiDomainKey(value);
      if (found) return found;
    }
  }
  return null;
}

export const updateDraftBodySchema = Joi.object({
  customer_name: Joi.string().trim().allow(null, '').max(120).optional(),
  customer_whatsapp: Joi.string().trim().allow(null, '').max(32).optional(),
  fulfillment_date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .allow(null)
    .optional(),
  notes: Joi.string().allow('').max(1000).optional(),
  items: Joi.array().items(aiExtractedItemSchema).optional(),
})
  .min(1)
  .unknown(false)
  .messages({
    'object.min': 'Minimal satu field koreksi draft harus dikirim.',
    'object.unknown': 'Field tidak diizinkan pada koreksi draft.',
  });

export function validateAiServiceResponse(payload) {
  const forbiddenKey = findForbiddenAiDomainKey(payload);
  if (forbiddenKey) {
    return {
      valid: false,
      reason: `Keluaran AI memuat field terlarang (${forbiddenKey}).`,
      value: null,
    };
  }

  const { error, value } = aiServiceExtractionResponseSchema.validate(payload, {
    abortEarly: false,
    convert: false,
  });

  if (error) {
    return {
      valid: false,
      reason: 'Struktur keluaran layanan AI tidak sesuai skema pesanan yang disepakati.',
      value: null,
    };
  }

  return { valid: true, reason: null, value };
}
