import { C, FH, FB, F, T, I, R, E, spacer, badge, STATUS, PAY, TOP, topChip, button, field, logoLockup, productGlyph, SHADOW } from './lib.mjs';

export const TOKENS = [
  ['brand/red', '#AE3024', 'Sidebar, navbar, tombol utama (poster)', 'brand-red'],
  ['brand/red-dark', '#8F241A', 'State aktif / hover di permukaan merah', 'brand-red-dark'],
  ['brand/yellow', '#F9CB4B', 'Teks dan ikon di atas permukaan merah', 'brand-yellow'],
  ['brand/tint', C.tint, 'Latar item aktif, ikon container', 'brand-100'],
  ['surface/bg', C.bg, 'Latar halaman', 'cream-50'],
  ['surface/card', C.surface, 'Kartu, panel, input', 'white'],
  ['surface/alt', C.alt, 'Latar sekunder (item, widget)', 'cream-100'],
  ['line/default', C.line, 'Border dan pemisah', 'line'],
  ['text/ink', C.ink, 'Teks utama', 'ink'],
  ['text/muted', C.muted, 'Teks sekunder (kontras 5.8:1)', 'ink-muted'],
  ['status/diproses', C.mustardText, 'Teks badge Diproses (bg #FFF1CC)', 'amber'],
  ['status/selesai', C.green, 'Selesai, Lunas, aksi Selesai (bg #E3F2E1)', 'nori-700'],
  ['status/dibatalkan', C.grayText, 'Teks badge Dibatalkan (bg #EFE8DF)', 'stone-700'],
  ['danger/red', C.red, 'Belum Dibayar, aksi Batalkan (bg #FDE7E4)', 'danger'],
  ['topping/octopus', '#1E3A8A', 'Titik topping Octopus (bg #E8EEF7)', 'navy-900'],
  ['topping/keju', C.mustard, 'Titik topping Keju (bg #FFF1CC)', 'mustard-400'],
  ['topping/campur', C.primary, 'Titik topping Campur (bg #FFE9D9)', 'brand-red'],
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
      T('Sumoyaki Web App · Desain UI MVP (PRD Baseline v19)', { s: 36, w: 600, f: FH }),
      T('Dibuat dengan FigCraft untuk review PIC Frontend (Azim). Stack target: React + Vite + Tailwind CSS + Recharts. Semua data contoh fiktif.', { s: 16, c: C.muted, width: 900, lh: '150%' }),
    ]),
    F('s-colors', { dir: 'v', gap: 16 }, [h2('Palet warna hangat'), ...rows]),
    F('s-type', { dir: 'v', gap: 6, w: 1312 }, [
      h2('Tipografi'),
      type('Display / H1', 'Poppins 600 · 30–56 px · lh 112%', 'Pesanan Sumoyaki tercatat rapi', { s: 30, w: 600, f: FH }),
      type('Heading / H2', 'Poppins 600 · 16–24 px', 'Daftar Pesanan · Rekap Permintaan', { s: 20, w: 600, f: FH }),
      type('Body', 'Nunito Sans 400/600 · 14 px · lh 140%', 'Takoyaki · 10 pcs × 2 box · Octopus', { s: 14 }),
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
        button('+ Tambah Pesanan', { kind: 'primary', h: 44 }), button('Selesai', { kind: 'green', icon: 'check', h: 40 }), button('Batalkan', { kind: 'danger', icon: 'x', h: 40 }),
        button('Edit', { kind: 'secondary', icon: 'edit', h: 40 }), button('Reset', { kind: 'ghost', h: 40 }), button('Status final', { kind: 'disabled', h: 40 }),
        productGlyph('TAKOYAKI', 44), productGlyph('OKONOMIYAKI', 44),
      ]),
      F('row-c', { dir: 'h', gap: 16, w: 1312 }, [field('Input normal', 'Rina Maharani', { w: 300, fw: false }), field('Input ragu (uncertain_fields)', 'Sabtu (6 Des 2026?)', { w: 300, fw: false, warn: true, hint: 'Periksa sebelum menyimpan' }), field('Input error', 'SMY-20261206-K3M9QZ', { w: 300, fw: false, err: true })]),
    ]),
    F('s-rules', { dir: 'v', gap: 12, w: 1312 }, [
      h2('Aturan PRD yang dipatuhi desain'),
      F('rules', { dir: 'h', gap: 12, fw: true }, [
        F('c1', { dir: 'v', gap: 12, fw: true }, [
          note('Tanpa harga atau nominal uang', 'Tidak ada kolom harga, total biaya, atau metrik pendapatan. Dashboard hanya menghitung pesanan, box, dan pcs.'),
          note('Aksi status', 'Selesai dan Batalkan hanya tampil pada status Diproses. Selesai dan Dibatalkan bersifat final. Tidak ada tombol hapus.'),
          note('Topping', 'Satu pilihan per item: Octopus, Keju, atau Campur. Campur adalah satu kategori utuh. Hanya tiga pilihan ini.'),
        ]),
        F('c2', { dir: 'v', gap: 12, fw: true }, [
          note('Ukuran box', 'Takoyaki: 5, 10, atau 15 pcs. Okonomiyaki: 1 pcs. Total pcs = jumlah box × isi per box, otomatis dan tidak bisa diedit.'),
          note('Jadwal', 'fulfillment_date hanya tanggal. Jam dari chat ditandai di uncertain_fields dan tidak disimpan.'),
          note('Pembayaran vs status', 'Status pembayaran (Belum Dibayar / Lunas) dikontrol terpisah. Pesanan Dibatalkan tidak masuk metrik permintaan, tetapi tetap dihitung di ringkasan pembayaran.'),
        ]),
        F('c3', { dir: 'v', gap: 12, fw: true }, [
          note('Customer Viewer', 'Baca-saja. Kegagalan verifikasi selalu pesan generik (401 TRACKING_VERIFICATION_FAILED); rate limit 429 punya pesan sendiri.'),
          note('Kode pesanan', 'Format SMY-YYYYMMDD-XXXXXX. Kode historis SMY-001..SMY-354 tetap didukung.'),
          note('Privasi', 'Nama, nomor WhatsApp, dan teks chat tidak dicatat di log atau pesan error.'),
        ]),
      ]),
    ]),
    F('s-resp', { dir: 'v', gap: 12, w: 1312 }, [
      h2('Responsif dan routing'),
      F('resp', { dir: 'h', gap: 12, fw: true }, [
        note('Desktop ≥ 1280 px', '/admin/orders: sidebar 232 px + grid 2 kolom + panel detail 392 px. /admin/dashboard: bento grid 3 baris, filter di atas.'),
        note('Tablet 768–1279 px', 'Sidebar menjadi ikon. Panel detail menjadi drawer kanan. Grid kartu 2 kolom, bento 1–2 kolom.'),
        note('Mobile < 768 px', 'Bottom navigation (Dashboard, Pesanan, Input Chat AI). Detail pesanan menjadi bottom sheet. Kartu 1 kolom, filter bertumpuk.'),
        note('Rute', '/ (landing) · /admin/login · /admin/orders · /admin/dashboard · /pelanggan (Customer Viewer). Tambah Pesanan = drawer di /admin/orders.'),
      ]),
    ]),
    F('s-chart', { dir: 'v', gap: 8, w: 1312 }, [
      h2('Catatan Recharts'),
      T('Grafik Tren Mingguan: AreaChart, garis #AE3024 3 px, area #AE3024 pada opacity 12%, grid putus-putus #F1E6D7, tooltip bg #2B1A10. Batang progres rekap memakai div Tailwind, bukan Recharts.', { s: 14, c: C.muted, width: 1100, lh: '150%' }),
    ]),
  ]);
}
