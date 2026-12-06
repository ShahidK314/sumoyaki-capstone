// Normalisasi nomor WhatsApp ke format internasional +62 sesuai Q-14.

export function normalizeWhatsappNumber(rawInput) {
  if (typeof rawInput !== 'string') return '';
  const trimmed = rawInput.trim();
  if (!trimmed || /[^0-9+\s\-().]/.test(trimmed)) {
    return '';
  }

  const plusCount = (trimmed.match(/\+/g) || []).length;
  if (plusCount > 1 || (plusCount === 1 && !trimmed.startsWith('+'))) {
    return '';
  }

  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('620')) return `+62${digits.slice(3)}`;
  if (digits.startsWith('62')) return `+${digits}`;
  if (digits.startsWith('0')) return `+62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `+62${digits}`;
  return `+${digits}`;
}

export function isValidIndonesianWhatsapp(normalized) {
  return typeof normalized === 'string' && /^\+628[1-9][0-9]{6,11}$/.test(normalized);
}
