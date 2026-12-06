import Joi from 'joi';

export const analyticsFilterQuerySchema = Joi.object({
  month: Joi.number().integer().min(1).max(12).allow('', null).empty('').optional().messages({
    'number.base': 'Filter month harus berupa angka bulat 1 sampai 12.',
    'number.integer': 'Filter month harus berupa angka bulat 1 sampai 12.',
    'number.min': 'Filter month minimal 1 (Januari).',
    'number.max': 'Filter month maksimal 12 (Desember).',
  }),
  year: Joi.number().integer().min(2000).max(2100).allow('', null).empty('').optional().messages({
    'number.base': 'Filter year harus berupa tahun 4 digit yang valid.',
    'number.integer': 'Filter year harus berupa tahun 4 digit yang valid.',
    'number.min': 'Filter year minimal 2000.',
    'number.max': 'Filter year maksimal 2100.',
  }),
}).unknown(false);
