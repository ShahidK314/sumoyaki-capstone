import Joi from 'joi';
import { normalizeWhatsappNumber, isValidIndonesianWhatsapp } from '../utils/whatsapp.js';
import { redactPii } from '../utils/piiRedaction.js';

// Mendukung format kode pesanan baru (BR-03) dan kode historis SMY-001..SMY-354.
const ORDER_CODE_PATTERN = /^(SMY-\d{8}-[A-Z0-9]{6}|SMY-\d{3,6})$/;

const orderTrackingSchema = Joi.object({
  order_code: Joi.string()
    .trim()
    .uppercase()
    .pattern(ORDER_CODE_PATTERN)
    .required()
    .messages({
      'string.base': 'Kode pesanan harus berupa teks.',
      'string.empty': 'Kode pesanan wajib diisi.',
      'string.pattern.base': 'Format kode pesanan tidak valid (contoh: SMY-20261206-A1B2C3 atau SMY-001).',
      'any.required': 'Kode pesanan wajib diisi.',
    }),
  customer_whatsapp: Joi.string()
    .trim()
    .custom((value, helpers) => {
      const normalized = normalizeWhatsappNumber(value);
      if (!isValidIndonesianWhatsapp(normalized)) {
        return helpers.error('any.invalid');
      }
      return normalized;
    })
    .required()
    .messages({
      'string.base': 'Nomor WhatsApp harus berupa teks.',
      'string.empty': 'Nomor WhatsApp wajib diisi.',
      'any.invalid': 'Format nomor WhatsApp Indonesia tidak valid (contoh: 0812xxxxxxxx atau +62812xxxxxxxx).',
      'any.required': 'Nomor WhatsApp wajib diisi.',
    }),
}).options({ abortEarly: false, stripUnknown: true });

export function validateOrderTrackingPayload(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return {
      ok: false,
      statusCode: 400,
      code: 'BAD_REQUEST',
      message: 'Body permintaan harus berupa objek JSON yang valid.',
      details: [],
    };
  }

  const rawCode = typeof body.order_code === 'string' ? body.order_code.trim() : '';
  const rawWhatsapp =
    typeof body.customer_whatsapp === 'string' ? body.customer_whatsapp.trim() : '';

  if (!rawCode || !rawWhatsapp) {
    return {
      ok: false,
      statusCode: 400,
      code: 'BAD_REQUEST',
      message: 'Kode pesanan dan nomor WhatsApp wajib diisi.',
      details: [],
    };
  }

  const { error, value } = orderTrackingSchema.validate({
    order_code: rawCode,
    customer_whatsapp: rawWhatsapp,
  });

  if (error) {
    return {
      ok: false,
      statusCode: 422,
      code: 'VALIDATION_ERROR',
      message: 'Format kode pesanan atau nomor WhatsApp tidak valid.',
      details: error.details.map((d) => ({
        field: d.path.join('.'),
        message: redactPii(d.message),
      })),
    };
  }

  return {
    ok: true,
    value,
  };
}
