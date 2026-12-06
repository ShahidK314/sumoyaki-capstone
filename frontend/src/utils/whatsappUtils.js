// Normalisasi dan validasi nomor WhatsApp sesuai Q-14 & NFR-05 (format internasional +62).

export function normalizeWhatsappNumber(rawInput) {
  if (typeof rawInput !== 'string') return '';
  const trimmed = rawInput.trim();
  if (!trimmed) return '';

  // Hanya izinkan karakter pemisah wajar (spasi, tanda hubung, titik, kurung, tanda + di awal)
  if (/[^0-9+\s\-().]/.test(trimmed)) {
    return '';
  }

  const plusCount = (trimmed.match(/\+/g) || []).length;
  if (plusCount > 1 || (plusCount === 1 && !trimmed.startsWith('+'))) {
    return '';
  }

  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';

  if (digits.startsWith('620')) {
    return `+62${digits.slice(3)}`;
  }
  if (digits.startsWith('62')) {
    return `+${digits}`;
  }
  if (digits.startsWith('0')) {
    return `+62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `+62${digits}`;
  }

  return `+${digits}`;
}

export function validateCustomerName(rawName) {
  const trimmed = typeof rawName === 'string' ? rawName.trim() : '';
  if (!trimmed) {
    return 'Nama pelanggan wajib diisi.';
  }
  if (trimmed.length < 2) {
    return 'Nama pelanggan minimal 2 karakter.';
  }
  if (trimmed.length > 100) {
    return 'Nama pelanggan maksimal 100 karakter.';
  }
  return '';
}

export function validateCustomerWhatsapp(rawWhatsapp) {
  const trimmed = typeof rawWhatsapp === 'string' ? rawWhatsapp.trim() : '';
  if (!trimmed) {
    return 'Nomor WhatsApp pelanggan wajib diisi.';
  }

  const normalized = normalizeWhatsappNumber(trimmed);
  if (!normalized || !/^\+628[1-9][0-9]{6,11}$/.test(normalized)) {
    return 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 0812-3456-7890 atau +6281234567890).';
  }

  return '';
}
