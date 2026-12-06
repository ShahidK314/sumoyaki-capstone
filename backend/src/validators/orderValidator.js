import Joi from 'joi';
import { normalizeWhatsappNumber, isValidIndonesianWhatsapp } from '../utils/whatsapp.js';

export const PRODUCT_TYPES = ['TAKOYAKI', 'OKONOMIYAKI'];
export const TOPPING_OPTIONS = ['OCTOPUS', 'KEJU', 'CAMPUR'];
export const ALLOWED_PIECES_BY_PRODUCT = {
  TAKOYAKI: [5, 10, 15],
  OKONOMIYAKI: [1],
};

function isValidIsoCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

const whatsappValidator = (value, helpers) => {
  const normalized = normalizeWhatsappNumber(value);
  if (!isValidIndonesianWhatsapp(normalized)) {
    return helpers.error('any.invalid');
  }
  return normalized;
};

const isoDateValidator = (value, helpers) => {
  if (!isValidIsoCalendarDate(value)) {
    return helpers.error('any.invalid');
  }
  return value;
};

export const orderItemSchema = Joi.object({
  product_type: Joi.string()
    .valid(...PRODUCT_TYPES)
    .required()
    .messages({
      'any.only': 'Produk harus TAKOYAKI atau OKONOMIYAKI.',
      'any.required': 'Produk item wajib diisi.',
    }),
  box_quantity: Joi.number().integer().min(1).max(500).required().messages({
    'number.base': 'Jumlah box harus berupa angka bulat.',
    'number.integer': 'Jumlah box harus berupa angka bulat.',
    'number.min': 'Jumlah box minimal 1.',
    'number.max': 'Jumlah box maksimal 500.',
    'any.required': 'Jumlah box wajib diisi.',
  }),
  pieces_per_box: Joi.number().integer().required().messages({
    'number.base': 'Ukuran box (isi per box) harus berupa angka.',
    'any.required': 'Ukuran box (isi per box) wajib diisi.',
  }),
  topping_option: Joi.string()
    .valid(...TOPPING_OPTIONS)
    .required()
    .messages({
      'any.only': 'Pilihan topping hanya boleh OCTOPUS, KEJU, atau CAMPUR.',
      'any.required': 'Pilihan topping wajib diisi.',
    }),
  notes: Joi.string().trim().max(250).allow('', null).optional(),
})
  .custom((item, helpers) => {
    const allowedSizes = ALLOWED_PIECES_BY_PRODUCT[item.product_type];
    if (allowedSizes && !allowedSizes.includes(item.pieces_per_box)) {
      const msg =
        item.product_type === 'TAKOYAKI'
          ? 'Ukuran box Takoyaki hanya boleh 5, 10, atau 15 pcs.'
          : 'Ukuran box Okonomiyaki hanya boleh 1 pcs.';
      return helpers.message(msg, { path: [...helpers.state.path, 'pieces_per_box'] });
    }
    return item;
  })
  .unknown(false);

export const createOrderBodySchema = Joi.object({
  customer_name: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'Nama pelanggan wajib diisi.',
    'string.min': 'Nama pelanggan minimal 2 karakter.',
    'string.max': 'Nama pelanggan maksimal 100 karakter.',
    'any.required': 'Nama pelanggan wajib diisi.',
  }),
  customer_whatsapp: Joi.string().trim().required().custom(whatsappValidator).messages({
    'string.empty': 'Nomor WhatsApp pelanggan wajib diisi.',
    'any.invalid': 'Format nomor WhatsApp Indonesia tidak valid.',
    'any.required': 'Nomor WhatsApp pelanggan wajib diisi.',
  }),
  fulfillment_date: Joi.string().trim().required().custom(isoDateValidator).messages({
    'string.empty': 'Tanggal pemenuhan wajib diisi.',
    'any.invalid': 'Tanggal pemenuhan harus berupa tanggal kalender YYYY-MM-DD yang valid.',
    'any.required': 'Tanggal pemenuhan wajib diisi.',
  }),
  notes: Joi.string().trim().max(500).allow('', null).optional().messages({
    'string.max': 'Catatan pesanan maksimal 500 karakter.',
  }),
  items: Joi.array().items(orderItemSchema).min(1).max(50).required().messages({
    'array.min': 'Pesanan wajib memiliki minimal satu baris item.',
    'array.max': 'Pesanan maksimal 50 baris item.',
    'any.required': 'Daftar item pesanan wajib diisi.',
  }),
}).unknown(false);

function formatPath(pathArr) {
  if (!Array.isArray(pathArr) || pathArr.length === 0) return 'body';
  return pathArr.reduce((acc, part) => {
    if (typeof part === 'number') return `${acc}[${part}]`;
    return acc ? `${acc}.${part}` : String(part);
  }, '');
}

export function formatJoiErrorDetails(joiError) {
  if (!joiError || !Array.isArray(joiError.details)) return [];
  return joiError.details.map((d) => {
    const fieldPath = Array.isArray(d.context?.path) ? d.context.path : d.path;
    return {
      field: formatPath(fieldPath),
      message: d.message.replace(/"/g, ''),
    };
  });
}

export function validateCreateOrderPayload(payload) {
  const { error, value } = createOrderBodySchema.validate(payload, {
    abortEarly: false,
    convert: true,
  });

  if (error) {
    return {
      valid: false,
      error: {
        statusCode: 422,
        body: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Data pesanan belum valid. Periksa kembali field yang ditandai.',
            details: formatJoiErrorDetails(error),
          },
        },
      },
    };
  }

  return { valid: true, value };
}

export function validateRequest(schemas = {}) {
  return (req, res, next) => {
    const allDetails = [];
    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue;
      const { error, value } = schemas[part].validate(req[part], {
        abortEarly: false,
        convert: true,
      });
      if (error) {
        allDetails.push(...formatJoiErrorDetails(error));
      } else {
        req[part] = value;
      }
    }

    if (allDetails.length > 0) {
      return res.status(422).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Permintaan tidak valid. Periksa kembali field yang ditandai.',
          details: allDetails,
        },
      });
    }

    return next();
  };
}
