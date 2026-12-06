// Utilitas jadwal pemenuhan sesuai Q-16 (Asia/Jakarta, tampilan DD/MM/YYYY) dan Q-34 (hanya tanggal).

const ID_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function getJakartaTodayIso(now = new Date()) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

export function isValidIsoDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return false;
  }
  const [y, m, d] = value.trim().split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function formatDateDisplayId(isoDate) {
  if (!isValidIsoDateString(isoDate)) return '';
  const [y, m, d] = isoDate.trim().split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayName = ID_DAYS[dt.getUTCDay()];
  const dd = String(d).padStart(2, '0');
  const mm = String(m).padStart(2, '0');
  return `${dayName}, ${dd}/${mm}/${y}`;
}

export function validateFulfillmentDate(value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (!trimmed) {
    return 'Tanggal pemenuhan wajib diisi.';
  }
  if (!isValidIsoDateString(trimmed)) {
    return 'Format tanggal pemenuhan tidak valid (gunakan tanggal kalender yang sah).';
  }
  return '';
}

export function detectTimeMentionWarning(uncertainFields = [], rawChatText = '') {
  const hasUncertainTimeFlag =
    Array.isArray(uncertainFields) &&
    uncertainFields.some(
      (f) =>
        typeof f === 'string' &&
        (f.includes('fulfillment_time') ||
          f.includes('fulfillment_date.waktu') ||
          f === 'fulfillment_date')
    );

  const timeRegex = /\b(jam\s*\d{1,2}([.:]\d{2})?|pukul\s*\d{1,2}|pagi|siang|sore|malam)\b/i;
  const match = typeof rawChatText === 'string' ? rawChatText.match(timeRegex) : null;

  if (!hasUncertainTimeFlag && !match) {
    return null;
  }

  return {
    flagged: true,
    matchedPhrase: match ? match[0] : null,
    message: match
      ? `Teks menyebut waktu ("${match[0]}"), periksa jadwal manual. Jam tidak disimpan ke database.`
      : 'Perlu diperiksa Admin: teks percakapan memuat informasi waktu/jadwal yang perlu dipastikan. Hanya tanggal yang dicatat.',
  };
}
