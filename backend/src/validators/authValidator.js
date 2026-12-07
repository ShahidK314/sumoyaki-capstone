import Joi from 'joi';

export const loginBodySchema = Joi.object({
  email: Joi.string().trim().email({ tlds: false }).required().messages({
    'string.empty': 'Email Admin wajib diisi.',
    'any.required': 'Email Admin wajib diisi.',
    'string.email': 'Format email tidak valid.',
  }),
  password: Joi.string().min(6).required().messages({
    'string.empty': 'Kata sandi wajib diisi.',
    'any.required': 'Kata sandi wajib diisi.',
    'string.min': 'Kata sandi minimal 6 karakter.',
  }),
}).unknown(false);
