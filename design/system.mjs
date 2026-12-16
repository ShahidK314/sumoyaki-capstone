import { C, FH, FB, F, T, I, R, E, spacer, badge, STATUS, PAY, TOP, topChip, button, field, logoLockup, productGlyph } from './lib.mjs';

export const TOKENS = [
  ['brand/red', '#AE3024', 'Sidebar, header, tombol utama, kartu pembayaran', 'brand-red'],
  ['brand/red-dark', '#8F241A', 'State aktif / hover di atas permukaan merah', 'brand-red-dark'],
  ['brand/yellow', '#F9CB4B', 'Teks dan aksen di atas permukaan merah', 'brand-yellow'],
  ['brand/tint', C.tint, 'Latar radio aktif, ikon container', 'brand-100'],
  ['surface/bg', C.bg, 'Latar dasar halaman', 'cream-50'],
  ['surface/card', C.surface, 'Kartu utama, panel, input', 'white'],
  ['surface/alt', C.alt, 'Latar sekunder (baris item, footer publik)', 'cream-100'],
  ['line/default', C.line, 'Border kartu dan pemisah', 'line'],
  ['text/ink', C.ink, 'Teks utama (kontras > 13:1)', 'ink'],
  ['text/muted', C.muted, 'Teks sekunder (kontras 5.8:1 WCAG AA)', 'ink-muted'],
  ['status/diproses', C.mustardText, 'Teks badge Diproses (bg #FFF1CC)', 'amber'],
  ['status/selesai', C.green, 'Selesai, Lunas, aksi Tandai Selesai (bg #E3F2E1)', 'nori-700'],
  ['status/dibatalkan', C.grayText, 'Teks badge Dibatalkan (bg #EFE8DF)', 'stone-700'],
  ['danger/red', C.red, 'Belum Dibayar, validasi error, aksi Batalkan (bg #FDE7E4)', 'danger'],
  ['topping/octopus', '#1E3A8A', 'Badge & titik topping Octopus (bg #E8EEF7)', 'navy-900'],
  ['topping/keju', C.mustard, 'Badge & titik topping Keju (bg #FFF1CC)', 'mustard-400'],
  ['topping/campur', C.primary, 'Badge & titik topping Campur (bg #FFE9D9)', 'brand-red'],
];

export function systemPage(x, y) {
  const W = 1440;
  const h2 = (t) => T(t, { s: 22, w: 600, f: FH });
  const sw = (t) => F(`swatch/${t[0]}`, { dir: 'h', gap: 12, cx: 'center', w: 319, pad: 10, bg: C.white, r: 12, stroke: C.line }, [
    F('chip', { w: 44, h: 44, bg: t[1], r: 10, stroke: '#00000014' }),
    F('t', { dir: 'v', fw: true }, [T(t[0], { s: 13, w: 700 }), T(`${t[1]} · ${t[3]}`, { s: 11, c: C.muted }), T(t[2], { s: 11, c: C.muted, fill: true })]),
  ]);
  const rows = [];
  for (let i = 0; i < TOKENS.length; i += 4) rows.push(F(`swatch-row/${i / 4 + 1}`, { dir: 'h', gap: 12 }, TOKENS.slice(i, i + 4).map(sw)));
  const type = (name, spec, sample, o) => F(`type/${name}`, { dir: 'h', gap: 24, cx: 'center', fw: true, pad: [10, 0, 10, 0], strokeSides: [false, false, true, false], stroke: C.line }, [
    T(name, { s: 12, w: 700, c: C.muted, width: 150 }), T(spec, { s: 12, c: C.muted, width: 210 }), T(sample, o),
  ]);
  const note = (t, d) => F(`note/${t}`, { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [T(t, { s: 14, w: 700 }), T(d, { s: 13, c: C.muted, fill: true, lh: '150%' })]);
  return F('Design System / Tokens and Handoff', { dir: 'v', gap: 36, w: W, pad: 64, bg: C.bg, x, y }, [
    F('hero', { dir: 'v', gap: 10 }, [
      logoLockup(44, 26),
      T('Sumoyaki Web App · Desain UI MVP Final (Selaras 1:1 dengan Frontend)', { s: 34, w: 600, f: FH }),
      T('Sistem desain kuliner/POS modern Sumoyaki (Takoyaki & Okonomiyaki). Stack: React 19 + Vite + Tailwind CSS v4 + Recharts. Seluruh data contoh fiktif dan bebas nominal harga.', { s: 16, c: C.muted, width: 960, lh: '150%' }),
    ]),
    F('s-colors', { dir: 'v', gap: 16 }, [h2('Palet warna hangat'), ...rows]),
    F('s-type', { dir: 'v', gap: 6, w: 1312 }, [
      h2('Tipografi'),
      type('Display / H1', 'Poppins 600 · 32–50 px · lh 112%', 'Pesanan Sumoyaki tercatat rapi', { s: 30, w: 600, f: FH }),
      type('Heading / H2', 'Poppins 600 · 16–24 px', 'Daftar Pesanan · Rekap Permintaan', { s: 20, w: 600, f: FH }),
      type('Body', 'Nunito Sans 500/600 · 14 px · lh 140%', 'Takoyaki · 10 pcs × 2 box · Octopus', { s: 14, w: 500 }),
      type('Label / Meta', 'Nunito Sans 700 · 12 px · uppercase tracking 6%', 'ITEM PESANAN · 3 BOX · 21 PCS', { s: 12, w: 700, c: C.muted, ls: '6%' }),
    ]),
    F('s-components', { dir: 'v', gap: 16 }, [
      h2('Komponen inti'),
      F('row-a', { dir: 'h', gap: 12, cx: 'center', wrap: true, w: 1312 }, [
        badge('status', STATUS.DIPROSES), badge('status', STATUS.SELESAI), badge('status', STATUS.DIBATALKAN),
        badge('payment', PAY.BELUM_DIBAYAR), badge('payment', PAY.LUNAS),
        topChip('OCTOPUS'), topChip('KEJU'), topChip('CAMPUR'),
      ]),
      F('row-b', { dir: 'h', gap: 12, cx: 'center', wrap: true, w: 1312 }, [
        button('Tambah Pesanan', { kind: 'primary', icon: 'plus', h: 44 }),
        button('Tandai Selesai', { kind: 'green', icon: 'check', h: 44 }),
        button('Batalkan Pesanan', { kind: 'danger', icon: 'x', h: 44 }),
        button('Lihat Detail', { kind: 'soft', h: 44 }),
        button('Reset', { kind: 'ghost', h: 44 }),
        button('Status Terkunci', { kind: 'disabled', icon: 'lock', h: 44 }),
        productGlyph('TAKOYAKI', 44), productGlyph('OKONOMIYAKI', 44),
      ]),
      F('row-c', { dir: 'h', gap: 16, w: 1312 }, [
        field('Input normal', 'Rina Maharani', { icon: 'user', w: 320, fw: false }),
        field('Input ragu (uncertain_fields)', '2026-12-08', { icon: 'cal', w: 320, fw: false, warn: true, hint: 'Periksa jadwal sebelum menyimpan' }),
        field('Input error', 'SMY-20261206-TIDAKADA', { icon: 'receipt', w: 320, fw: false, err: true, hint: 'Kode pesanan atau nomor WhatsApp tidak cocok.' }),
      ]),
    ]),
    F('s-rules', { dir: 'v', gap: 12, w: 1312 }, [
      h2('Aturan PRD yang dipatuhi desain & kode web'),
      F('rules', { dir: 'h', gap: 12, fw: true }, [
        F('c1', { dir: 'v', gap: 12, fw: true }, [
          note('Tanpa harga atau nominal uang', 'Tidak ada kolom harga, total biaya, atau metrik pendapatan. Aplikasi hanya menghitung pesanan, box, dan pcs.'),
          note('Aksi status terpisah', 'Tandai Selesai dan Batalkan Pesanan hanya aktif pada status Diproses. Selesai dan Dibatalkan bersifat terminal.'),
          note('Topping', 'Satu pilihan per baris item: Octopus (#1E3A8A / #E8EEF7), Keju, atau Campur. Tanpa Polos dan tanpa Sosis.'),
        ]),
        F('c2', { dir: 'v', gap: 12, fw: true }, [
          note('Ukuran box (BR-10)', 'Takoyaki: 5, 10, atau 15 pcs. Okonomiyaki: terkunci 1 pcs. Total pcs = jumlah box × isi per box.'),
          note('Jadwal (Q-34)', 'fulfillment_date hanya menyimpan tanggal (DD/MM/YYYY WIB). Penyebutan jam dari chat ditandai di uncertain_fields.'),
          note('Pembayaran vs metrik permintaan', 'Status pembayaran (Belum Dibayar / Lunas) dikontrol terpisah. Pesanan Dibatalkan dikecualikan dari metrik permintaan tetapi tetap dihitung pada Status Pembayaran.'),
        ]),
        F('c3', { dir: 'v', gap: 12, fw: true }, [
          note('Customer Viewer (/lacak)', 'Baca-saja. Kegagalan verifikasi selalu pesan generik (401 TRACKING_VERIFICATION_FAILED); rate limit 429 memiliki pesan ramah sendiri.'),
          note('Kode pesanan (BR-03)', 'Format SMY-YYYYMMDD-XXXXXX dibuat otomatis saat pesanan disimpan. Kode tetap saat diedit.'),
          note('Navigasi Admin (FR-26)', '5 menu konsisten di sidebar desktop, drawer mobile, & bottom nav mobile: Daftar Pesanan, Catat Pesanan, Dashboard, Input Cepat Chat AI, Analisis.'),
        ]),
      ]),
    ]),
    F('s-resp', { dir: 'v', gap: 12, w: 1312 }, [
      h2('Responsif dan routing 1:1'),
      F('resp', { dir: 'h', gap: 12, fw: true }, [
        note('Desktop ≥ 1280 px', 'Sidebar merah 248 px + header merah 76 px (profil Admin + Keluar Akun). Konten max-w-6xl terpusat.'),
        note('Tablet 768–1279 px', 'Topbar ringkas + bottom navigation 5 menu. Grid kartu pesanan & dashboard 2 kolom tanpa overflow horizontal.'),
        note('Mobile 390 px', 'Topbar ringkas + bottom navigation 5 menu (pill aktif kuning). Semua kontrol memiliki tinggi sentuh ≥ 44 px.'),
        note('Rute Web', '/ · /login · /lacak · /admin/dashboard (Operasional) · /admin/analytics (Analisis) · /admin/orders · /admin/orders/new · /admin/orders/:orderCode · /admin/ai-extract'),
      ]),
    ]),
    F('s-chart', { dir: 'v', gap: 8, w: 1312 }, [
      h2('Catatan Struktur Dashboard vs Analisis & Recharts'),
      T('Dashboard (/admin/dashboard) berfokus operasional harian: Rekap Permintaan, Status Pembayaran, serta Ringkasan Produksi & Pintasan Cepat. Halaman Analisis (/admin/analytics) menampilkan Grafik Tren Permintaan Mingguan lebar penuh (Recharts AreaChart, garis #AE3024 3 px, area 12%, grid #F1E6D7, tooltip #2B1A10) beserta ringkasan metrik tren, 3 kartu ukuran Takoyaki (Kecil/Sedang/Besar), kartu Okonomiyaki (1 pcs/box), dan Proporsi Topping & Rekomendasi Stok.', { s: 14, c: C.muted, width: 1220, lh: '150%' }),
    ]),
  ]);
}
