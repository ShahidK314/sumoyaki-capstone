import {
  C, FH, F, T, I, R, E, spacer, STATUS, TOP, button, card,
  sidebar, adminHeaderDesktop, adminTopbarMobile, adminBottomNav,
} from './lib.mjs';

// Fictional, internally consistent sample numbers matching MOCK_DASHBOARD_DATA in frontend/src/utils/mockDashboardService.js
const D = {
  total: 214, diproses: 28, selesai: 186, cancelled: 4, lunas: 181, belum: 37,
  totalBoxes: 412, takoBoxes: 344, okoBoxes: 68,
  totalPcs: 3228, takoPcs: 3160, okoPcs: 68,
  products: [['Takoyaki', 168, C.primary], ['Okonomiyaki', 46, C.mustard]],
  toppings: [
    ['Octopus', 92, 158, 43, TOP.OCTOPUS],
    ['Keju', 71, 132, 33, TOP.KEJU],
    ['Campur', 51, 122, 24, TOP.CAMPUR],
  ],
  sizes: [
    { k: 'Kecil', per: 5, orders: 52, box: 118, pcs: 590, share: 31, top: [21, 18, 13] },
    { k: 'Sedang', per: 10, orders: 81, box: 164, pcs: 1640, share: 48, top: [34, 27, 20] },
    { k: 'Besar', per: 15, orders: 35, box: 62, pcs: 930, share: 21, top: [14, 11, 10] },
  ],
  okonomiyaki: { orders: 46, box: 68, pcs: 68, share: 21, top: [23, 15, 8] },
  weeks: ['Mgg 1', 'Mgg 2', 'Mgg 3', 'Mgg 4', 'Mgg 5', 'Mgg 6', 'Mgg 7', 'Mgg 8'],
  series: [9, 11, 10, 13, 12, 16, 15, 14],
  lastRange: '30 Nov–6 Des 2026',
};
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function bar(label, val, max, color, w, total, chipMeta = null) {
  const pct = total ? Math.round((val / total) * 100) : null;
  const labelNode = chipMeta
    ? F(`badge/${label}`, { dir: 'h', pad: [2, 10, 2, 10], bg: chipMeta.bg, r: 999 }, [T(label, { s: 12, w: 700, c: chipMeta.fg })])
    : T(label, { s: 14, w: 600 });

  return F(`bar/${label}`, { dir: 'v', gap: 6, w }, [
    F('row', { dir: 'h', cx: 'center', fw: true, gap: 8 }, [
      E('swatch', 0, 0, 10, 10, color),
      labelNode,
      spacer(),
      T(String(val), { s: 14, w: 700 }),
      ...(pct != null ? [T(`${pct}%`, { s: 12, c: C.muted })] : []),
    ]),
    F('track', { w, h: 8, bg: C.grayTint, r: 999 }, [
      R('fill', 0, 0, Math.max(6, (val / Math.max(1, max)) * w), 8, color, 999),
    ]),
  ]);
}

const cardTitle = (title, sub, icon, onDark) =>
  F('card-title', { dir: 'h', gap: 12, cx: 'center', fw: true }, [
    F('ic', { dir: 'h', w: 36, h: 36, mx: 'center', cx: 'center', r: 12, bg: onDark ? '#FFFFFF33' : C.tint }, [
      I(icon, 19, onDark ? C.white : C.primary, 1.9),
    ]),
    F('t', { dir: 'v', fw: true }, [
      T(title, { s: 16, w: 600, f: FH, c: onDark ? C.white : C.ink }),
      ...(sub ? [T(sub, { s: 12, c: onDark ? '#FFE9D9' : C.muted })] : []),
    ]),
  ]);

export function filterBar(w, compact) {
  const dd = (label, val, icon, name, fillContainer = false) => F(`filter/${name}`, {
    dir: 'h', gap: compact ? 6 : 8, cx: 'center', h: 44,
    pad: [0, 10, 0, 10], bg: C.white, r: 12, stroke: C.line, fw: fillContainer,
  }, [
    ...(icon ? [I(icon, 15, C.muted, 1.9)] : []),
    T(label, { s: 13, c: C.muted }),
    T(val, { s: 13, w: 700 }),
    ...(fillContainer ? [spacer()] : []),
    I('chev', 15, C.muted, 2),
  ]);
  const note = F('note', { dir: 'h', gap: 8, cx: 'center', fw: !compact }, [
    I('info', 16, C.muted, 1.8),
    T('Pesanan Dibatalkan tidak dihitung dalam metrik permintaan.', { s: 12, c: C.muted, fill: !compact, width: compact ? 320 : undefined }),
  ]);
  if (compact) {
    return F('filter-bar', { dir: 'v', gap: 8, fw: true }, [
      F('two', { dir: 'h', gap: 8, cx: 'center', fw: true }, [
        dd('Bulan:', 'Semua', 'cal', 'Bulan', true),
        dd('Tahun:', '2026', null, 'Tahun', false),
        button('Reset', { kind: 'ghost', h: 44, s: 13, name: 'button/Reset' }),
      ]),
      note,
    ]);
  }
  return F('filter-bar', { dir: 'h', gap: 10, cx: 'center', w }, [
    dd('Bulan:', 'Semua', 'cal', 'Bulan'),
    dd('Tahun:', '2026', null, 'Tahun'),
    button('Reset', { kind: 'ghost', h: 44, name: 'button/Reset' }),
    spacer(),
    note,
  ]);
}

function statusCountPill(st, text) {
  return F(`status-pill/${st.label}`, { dir: 'h', gap: 6, cx: 'center', pad: [4, 10, 4, 10], bg: st.bg, r: 999 }, [
    E('dot', 0, 0, 8, 8, st.dot),
    T(text, { s: 12, w: 700, c: st.fg }),
  ]);
}

function recapCard(w) {
  const inner = w - 48, col = w >= 600 ? (inner - 24) / 2 : inner;
  const product = F('by-product', { dir: 'v', gap: 14, w: col }, [
    T('PRODUK', { s: 12, w: 700, c: C.muted, ls: '6%' }),
    ...D.products.map(([l, v, c]) => bar(l, v, D.total, c, col, D.total)),
  ]);
  const topping = F('by-topping', { dir: 'v', gap: 14, w: col }, [
    T('TOPPING', { s: 12, w: 700, c: C.muted, ls: '6%' }),
    ...D.toppings.map(([l, v, , , meta]) => bar(l, v, D.total, meta.dot, col, D.total, meta)),
  ]);

  const statusRow = w >= 600
    ? F('status-summary', { dir: 'h', cx: 'center', fw: true, gap: 12 }, [
        F('active', { dir: 'h', gap: 12, cx: 'center' }, [
          T(String(D.total), { s: 44, w: 600, f: FH, lh: '100%' }),
          T('pesanan aktif\n(Diproses + Selesai)', { s: 12, c: C.muted }),
        ]),
        spacer(),
        F('pills', { dir: 'h', gap: 8, wrap: true }, [
          statusCountPill(STATUS.DIPROSES, `Diproses: ${D.diproses}`),
          statusCountPill(STATUS.SELESAI, `Selesai: ${D.selesai}`),
          statusCountPill(STATUS.DIBATALKAN, `Dibatalkan: ${D.cancelled} (dikecualikan)`),
        ]),
      ])
    : F('status-summary', { dir: 'v', gap: 10, fw: true }, [
        F('active', { dir: 'h', gap: 12, cx: 'center' }, [
          T(String(D.total), { s: 40, w: 600, f: FH, lh: '100%' }),
          T('pesanan aktif\n(Diproses + Selesai)', { s: 12, c: C.muted }),
        ]),
        F('pills', { dir: 'h', gap: 6, wrap: true, fw: true }, [
          statusCountPill(STATUS.DIPROSES, `Diproses: ${D.diproses}`),
          statusCountPill(STATUS.SELESAI, `Selesai: ${D.selesai}`),
          statusCountPill(STATUS.DIBATALKAN, `Dibatalkan: ${D.cancelled} (dikecualikan)`),
        ]),
      ]);

  return card('card/Rekap Permintaan', { dir: 'v', gap: 20, w, pad: 24 }, [
    cardTitle('Rekap Permintaan', 'Total pesanan berdasarkan produk dan topping', 'orders'),
    statusRow,
    w >= 600 ? F('cols', { dir: 'h', gap: 24, fw: true }, [product, topping]) : F('cols', { dir: 'v', gap: 20, fw: true }, [product, topping]),
  ]);
}

function paymentCard(w) {
  const inner = w - 48, total = D.lunas + D.belum;
  const tile = (label, n, hint) => F(`tile/${label}`, { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.brandDark, r: 12, stroke: '#FFFFFF26' }, [
    T(label, { s: 13, w: 700, c: '#FFE9D9' }),
    T(String(n), { s: 28, w: 600, f: FH, c: C.white, lh: '110%' }),
    T(hint, { s: 12, c: '#FFE9D9' }),
  ]);
  return F('card/Status Pembayaran', { dir: 'v', gap: 18, w, pad: 24, bg: C.primary, r: 16, stroke: C.brandDark, clip: true }, [
    cardTitle('Status Pembayaran', 'Dipisahkan dari status pesanan', 'receipt', true),
    F('big', { dir: 'h', gap: 12, cx: 'center' }, [
      T(String(total), { s: 44, w: 600, f: FH, c: C.white, lh: '100%' }),
      T(`total pesanan operasional\n(termasuk ${D.cancelled} Dibatalkan)`, { s: 12, c: '#FFE9D9' }),
    ]),
    F('split', { w: inner, h: 12, bg: '#FFFFFF40', r: 999 }, [R('lunas', 0, 0, (D.lunas / total) * inner, 12, C.white, 999)]),
    F('tiles', { dir: 'h', gap: 12, fw: true }, [
      tile('Lunas', D.lunas, `${Math.round((D.lunas / total) * 100)}% dari total`),
      tile('Belum Dibayar', D.belum, `${Math.round((D.belum / total) * 100)}% dari total`),
    ]),
  ]);
}

function productionQuickActionsCard(w, compact = false) {
  const inner = w - 48;
  const leftW = compact ? inner : Math.round((inner - 20) * 0.58);
  const rightW = compact ? inner : inner - 20 - leftW;
  const kpiW = compact ? inner : (leftW - 14) / 2;
  const actW = compact ? inner : (rightW - 32 - 10) / 2;

  const kpiTile = (title, value, unit, sub, bg = C.bg) =>
    F(`kpi/${title}`, { dir: 'v', gap: 6, w: kpiW, pad: 16, bg, r: 12, stroke: C.line }, [
      T(title.toUpperCase(), { s: 11, w: 700, c: C.muted, ls: '6%' }),
      F('val', { dir: 'h', gap: 6, cx: 'center' }, [
        T(value, { s: unit ? 28 : 17, w: 600, f: FH, lh: '115%' }),
        ...(unit ? [T(unit, { s: 13, w: 600, c: C.muted })] : []),
      ]),
      T(sub, { s: 12, c: C.muted, fill: true }),
    ]);

  const shortcut = (label, desc, icon, primary = false) =>
    F(`shortcut/${label}`, {
      dir: 'h', gap: 10, cx: 'center', w: actW, pad: [10, 12, 10, 12],
      bg: primary ? C.primary : C.white, r: 12, stroke: primary ? C.brandDark : C.line,
    }, [
      F('ic', { dir: 'h', w: 34, h: 34, mx: 'center', cx: 'center', r: 10, bg: primary ? '#FFFFFF26' : C.tint }, [
        I(icon, 17, primary ? C.gold : C.primary, 1.9),
      ]),
      F('txt', { dir: 'v', gap: 1, fw: true }, [
        T(label, { s: 13, w: 700, c: primary ? C.white : C.ink }),
        T(desc, { s: 11, c: primary ? '#FFE9D9' : C.muted }),
      ]),
    ]);

  const kpiGrid = compact
    ? F('kpis', { dir: 'v', gap: 10, w: leftW }, [
        kpiTile('Total Produksi Aktif', fmt(D.totalBoxes), 'box', `Takoyaki ${fmt(D.takoBoxes)} box · Okonomiyaki ${fmt(D.okoBoxes)} box`),
        kpiTile('Total Pcs Produksi', fmt(D.totalPcs), 'pcs', `Takoyaki ${fmt(D.takoPcs)} pcs · Okonomiyaki ${fmt(D.okoPcs)} pcs`),
        kpiTile('Varian Ukuran Terlaris', 'Takoyaki Sedang (10 pcs)', '', '81 pesanan · 164 box (48% porsi Takoyaki)', C.alt),
        kpiTile('Topping Terlaris', 'Octopus (43%)', '', '92 pesanan aktif · 158 box', C.alt),
      ])
    : F('kpis', { dir: 'v', gap: 14, w: leftW }, [
        F('r1', { dir: 'h', gap: 14, fw: true }, [
          kpiTile('Total Produksi Aktif', fmt(D.totalBoxes), 'box', `Takoyaki ${fmt(D.takoBoxes)} box · Okonomiyaki ${fmt(D.okoBoxes)} box`),
          kpiTile('Total Pcs Produksi', fmt(D.totalPcs), 'pcs', `Takoyaki ${fmt(D.takoPcs)} pcs · Okonomiyaki ${fmt(D.okoPcs)} pcs`),
        ]),
        F('r2', { dir: 'h', gap: 14, fw: true }, [
          kpiTile('Varian Ukuran Terlaris', 'Takoyaki Sedang (10 pcs)', '', '81 pesanan · 164 box (48% porsi Takoyaki)', C.alt),
          kpiTile('Topping Terlaris', 'Octopus (43%)', '', '92 pesanan aktif · 158 box', C.alt),
        ]),
      ]);

  const quickBox = F('quick-actions', { dir: 'v', gap: 12, w: rightW, pad: 16, bg: C.bg, r: 12, stroke: C.line }, [
    F('head', { dir: 'v', gap: 2, fw: true }, [
      T('PINTASAN CEPAT OPERASIONAL', { s: 11, w: 700, c: C.muted, ls: '6%' }),
      T('Akses langsung ke alur pencatatan dan analisis mendalam.', { s: 12, c: C.muted, fill: true }),
    ]),
    ...(compact
      ? [
          shortcut('Daftar Pesanan', 'Pantau status & pembayaran', 'orders'),
          shortcut('Catat Pesanan', 'Input pesanan manual', 'edit', true),
          shortcut('Input Cepat Chat AI', 'Ekstrak chat WhatsApp', 'spark'),
          shortcut('Analisis Lengkap', 'Distribusi box & tren mingguan', 'trend'),
        ]
      : [
          F('row-a', { dir: 'h', gap: 10, fw: true }, [
            shortcut('Daftar Pesanan', 'Pantau status & bayar', 'orders'),
            shortcut('Catat Pesanan', 'Input pesanan manual', 'edit', true),
          ]),
          F('row-b', { dir: 'h', gap: 10, fw: true }, [
            shortcut('Input Cepat Chat AI', 'Ekstrak chat WA', 'spark'),
            shortcut('Analisis Lengkap', 'Box & tren mingguan', 'trend'),
          ]),
        ]),
  ]);

  return card('card/Ringkasan Produksi dan Pintasan Cepat', { dir: 'v', gap: 18, w, pad: 24 }, [
    cardTitle('Ringkasan Produksi & Pintasan Cepat', 'Volume produksi aktif, varian favorit, dan akses cepat operasional harian', 'dash'),
    compact
      ? F('body', { dir: 'v', gap: 16, fw: true }, [kpiGrid, quickBox])
      : F('body', { dir: 'h', gap: 20, fw: true }, [kpiGrid, quickBox]),
  ]);
}

function sizeCard(s, w, o = {}) {
  const inner = w - 48;
  const topKeys = ['OCTOPUS', 'KEJU', 'CAMPUR'];
  const { title = s.k, pill = `${s.per} pcs / box`, right = 'Takoyaki', portionLabel = 'Porsi dari Takoyaki', portion = s.share } = o;
  return card(`card/${o.name ?? `Takoyaki ${s.k}`}`, { dir: 'v', gap: 14, w, pad: 24 }, [
    F('head', { dir: 'h', cx: 'center', fw: true, gap: 8 }, [
      T(title, { s: 16, w: 600, f: FH }),
      F('pill', { dir: 'h', pad: [3, 10, 3, 10], bg: C.tint, r: 999 }, [T(pill, { s: 12, w: 700, c: C.primaryDark })]),
      spacer(),
      T(right, { s: 12, w: 600, c: C.muted }),
    ]),
    F('big', { dir: 'h', gap: 8, cx: 'center' }, [T(String(s.orders), { s: 36, w: 600, f: FH, lh: '100%' }), T('pesanan', { s: 13, c: C.muted })]),
    F('meta', { dir: 'h', gap: 16, fw: true }, [
      F('b', { dir: 'v', fw: true }, [T('Jumlah box', { s: 11, c: C.muted }), T(fmt(s.box), { s: 15, w: 700 })]),
      F('p', { dir: 'v', fw: true }, [T('Total pcs', { s: 11, c: C.muted }), T(fmt(s.pcs), { s: 15, w: 700 })]),
      F('s', { dir: 'v', fw: true }, [T(portionLabel, { s: 11, c: C.muted }), T(`${portion}%`, { s: 15, w: 700 })]),
    ]),
    F('rule', { fw: true, h: 1, bg: C.line }),
    F('toppings', { dir: 'v', gap: 10, fw: true }, s.top.map((v, i) => {
      const meta = TOP[topKeys[i]];
      return bar(meta.label, v, s.orders, meta.dot, inner, null, meta);
    })),
  ]);
}

export function chart(w, h) {
  const n = D.weeks.length, L = 34, B = 26, Tp = 14, Rg = 18, pw = w - L - Rg, ph = h - B - Tp, max = 20;
  const px = (i) => L + (i / (n - 1)) * pw, py = (v) => Tp + ph - (v / max) * ph;
  const kids = [];
  [0, 5, 10, 15, 20].forEach((v) => {
    kids.push({ type: 'line', name: `grid-${v}`, x: L, y: py(v), width: pw, props: { stroke: v === 0 ? C.line : '#F1E6D7', strokeWeight: 1, dashes: v === 0 ? [] : [3, 4] } });
    kids.push(T(String(v), { s: 11, c: C.muted, width: 24, align: 'right', x: 0, y: py(v) - 8 }));
  });
  const pts = D.series.map((v, i) => [px(i), py(v)]);
  kids.push({ type: 'vector', name: 'area', points: [[px(0), py(0)], ...pts, [px(n - 1), py(0)]], closed: true, x: 0, y: 0, props: { fill: '#AE30241F', stroke: 'none' } });
  kids.push({ type: 'vector', name: 'line', points: pts, closed: false, x: 0, y: 0, props: { fill: 'none', stroke: C.primary, strokeWeight: 3, strokeCap: 'round', strokeJoin: 'round' } });
  pts.forEach(([x, y], i) => kids.push(E(`point-${D.weeks[i]}`, x - (i === n - 1 ? 6 : 3.5), y - (i === n - 1 ? 6 : 3.5), i === n - 1 ? 12 : 7, i === n - 1 ? 12 : 7, C.white, { stroke: C.primary, strokeWeight: i === n - 1 ? 3 : 2 })));
  D.weeks.forEach((m, i) => kids.push(T(m, { s: 11, c: C.muted, width: 42, align: 'center', x: px(i) - 21, y: h - 18 })));
  const last = D.series[n - 1], tx = Math.min(px(n - 1) - 86, w - 170);
  kids.push(F('tooltip', { dir: 'v', gap: 2, x: tx, y: py(last) - 66, pad: [8, 12, 8, 12], bg: C.ink, r: 12 }, [
    T(D.lastRange, { s: 11, c: '#E9D8C6' }),
    T(`${last} pesanan`, { s: 13, w: 700, c: C.white }),
  ]));
  return F('recharts/AreaChart - Tren Mingguan', { w, h }, kids);
}

function trendCard(w, h, withSummary = false) {
  const metricPill = (label, val, accent = false) =>
    F(`metric/${label}`, {
      dir: 'v', gap: 2, pad: [8, 14, 8, 14],
      bg: accent ? C.alt : C.bg, r: 12, stroke: accent ? '#F3C6BE' : C.line,
    }, [
      T(label.toUpperCase(), { s: 10, w: 700, c: accent ? C.primaryDark : C.muted, ls: '5%' }),
      T(val, { s: 16, w: 600, f: FH, c: accent ? C.primary : C.ink }),
    ]);

  const head = withSummary
    ? F('trend-header', { dir: 'h', gap: 16, cx: 'center', fw: true }, [
        cardTitle('Tren Permintaan Mingguan', 'Jumlah pesanan aktif per minggu', 'trend'),
        spacer(),
        F('trend-metrics', { dir: 'h', gap: 10 }, [
          metricPill('Minggu Pengantaran', '8 minggu'),
          metricPill('Rata-rata / Minggu', '12,5 pesanan'),
          metricPill('Pekan Puncak', 'Mgg 6 (16 pesanan)', true),
        ]),
      ])
    : cardTitle('Tren Permintaan Mingguan', 'Jumlah pesanan aktif per minggu', 'trend');

  return card('card/Tren Permintaan Mingguan', { dir: 'v', gap: 16, w, pad: 24 }, [
    head,
    chart(w - 48, h),
  ]);
}

function toppingRecommendationCard(w) {
  const inner = w - 48;
  const ranks = [
    { label: 'Prioritas 1 (Utama)', bg: C.tint, fg: C.primaryDark },
    { label: 'Prioritas 2 (Menengah)', bg: C.mustardTint, fg: C.mustardText },
    { label: 'Prioritas 3 (Pendukung)', bg: C.octoTint, fg: C.octoText },
  ];

  const rows = D.toppings.map(([label, orders, boxes, , meta], idx) =>
    F(`rank/${label}`, { dir: 'v', gap: 8, fw: true, pad: 14, bg: C.bg, r: 12, stroke: C.line }, [
      F('top', { dir: 'h', cx: 'center', fw: true }, [
        F('rank-pill', { dir: 'h', pad: [2, 10, 2, 10], bg: ranks[idx].bg, r: 999 }, [
          T(ranks[idx].label, { s: 11, w: 700, c: ranks[idx].fg }),
        ]),
        spacer(),
        T(`${orders} pesanan · ${boxes} box`, { s: 12, c: C.muted }),
      ]),
      bar(label, orders, D.total, meta.dot, inner - 28, D.total, meta),
    ])
  );

  return card('card/Proporsi Topping dan Rekomendasi Stok', { dir: 'v', gap: 16, w, pad: 24 }, [
    cardTitle('Proporsi Topping & Rekomendasi Stok', 'Distribusi permintaan topping (Campur, Keju, Octopus) untuk prioritas persiapan bahan', 'spark'),
    ...rows,
    F('rec-box', { dir: 'v', gap: 6, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
      F('rec-head', { dir: 'h', gap: 8, cx: 'center' }, [
        I('info', 15, C.primaryDark, 1.9),
        T('Rekomendasi Prioritas Stok Bahan Baku', { s: 13, w: 700, c: C.primaryDark }),
      ]),
      T('Permintaan tertinggi berada pada topping Octopus (43%), diikuti Keju (33%) dan Campur (24%). Prioritaskan kesiapan bahan baku utama terlebih dahulu sambil menjaga cadangan topping lainnya sesuai proporsi permintaan aktif.', {
        s: 12, c: C.ink, fill: true, lh: '150%',
      }),
    ]),
  ]);
}

const okoCard = (w) => sizeCard(D.okonomiyaki, w, { title: 'Okonomiyaki', pill: '1 pcs / box', right: 'Produk', portionLabel: 'Porsi Produk', portion: 21, name: 'Okonomiyaki' });

export function dashboardDesktop(x, y) {
  const W = 1440, H = 920;
  const contentW = W - 248 - 56; // 1136
  const colW = (contentW - 32) / 3; // 368
  const span2W = colW * 2 + 16; // 752
  return F('Admin Dashboard / Desktop 1440', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('dash', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop('Halo, Admin', 'Ringkasan operasional & status pesanan Sumoyaki'),
      F('content', { dir: 'v', gap: 16, fw: true, fh: true, pad: 28 }, [
        filterBar(contentW, false),
        F('row-1', { dir: 'h', gap: 16, fw: true }, [recapCard(span2W), paymentCard(colW)]),
        productionQuickActionsCard(contentW, false),
      ]),
    ]),
  ]);
}

export function dashboardMobile(x, y) {
  const W = 390, H = 1960, cw = W - 32;
  return F('Admin Dashboard / Mobile 390', { dir: 'v', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    adminTopbarMobile(),
    F('scroll', { dir: 'v', gap: 14, fw: true, fh: true, pad: 16, clip: true }, [
      F('title', { dir: 'v', gap: 2 }, [
        T('Halo, Admin', { s: 22, w: 600, f: FH }),
        T('Ringkasan operasional & status pesanan Sumoyaki', { s: 13, c: C.muted }),
      ]),
      filterBar(cw, true),
      recapCard(cw),
      paymentCard(cw),
      productionQuickActionsCard(cw, true),
    ]),
    adminBottomNav('dash'),
  ]);
}

export function analyticsDesktop(x, y) {
  const W = 1440, H = 1440;
  const contentW = W - 248 - 56; // 1136
  const colW = (contentW - 32) / 3; // 368
  const span2W = colW * 2 + 16; // 752
  return F('Admin Analisis / Desktop 1440', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('analytics', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop('Analisis Permintaan', 'Distribusi ukuran box, rincian topping, dan tren mingguan Sumoyaki'),
      F('content', { dir: 'v', gap: 16, fw: true, fh: true, pad: 28 }, [
        filterBar(contentW, false),
        trendCard(contentW, 240, true),
        F('row-2', { dir: 'h', gap: 16, fw: true }, D.sizes.map((s) => sizeCard(s, colW))),
        F('row-3', { dir: 'h', gap: 16, fw: true }, [okoCard(colW), toppingRecommendationCard(span2W)]),
      ]),
    ]),
  ]);
}

export function dashboardAnalyticsErrorDesktop(x, y) {
  const W = 1440, H = 900;
  const contentW = W - 248 - 56; // 1136
  return F('Admin Analisis / Desktop 1440 - Error (502)', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('analytics', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop('Analisis Permintaan', 'Distribusi ukuran box, rincian topping, dan tren mingguan Sumoyaki'),
      F('content', { dir: 'v', gap: 16, fw: true, fh: true, pad: 28 }, [
        filterBar(contentW, false),
        F('error-state/502', { dir: 'v', gap: 16, fw: true, pad: 32, bg: '#FFF8F6', r: 16, stroke: '#F3C6BE' }, [
          F('head', { dir: 'h', gap: 14, fw: true }, [
            F('ic', { dir: 'h', w: 40, h: 40, mx: 'center', cx: 'center', r: 12, bg: C.tint }, [I('info', 20, C.primary, 1.9)]),
            F('txt', { dir: 'v', gap: 4, fw: true }, [
              T('Layanan analisis sedang tidak tersedia', { s: 18, w: 600, f: FH }),
              T('Sumber hasil analisis belum dapat dijangkau saat ini (502 ANALYTICS_UNAVAILABLE). Anda tetap dapat mencatat dan mengelola pesanan seperti biasa.', { s: 14, c: C.muted, fill: true, lh: '155%' }),
            ]),
          ]),
          F('actions', { dir: 'h', gap: 12 }, [
            button('Coba Lagi', { kind: 'primary', h: 44, s: 14 }),
            button('Buka Daftar Pesanan', { kind: 'secondary', h: 44, s: 14 }),
          ]),
        ]),
      ]),
    ]),
  ]);
}
