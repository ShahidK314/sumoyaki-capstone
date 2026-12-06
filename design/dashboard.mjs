import { C, FH, F, T, I, R, E, spacer, badge, STATUS, PAY, TOP, button, avatar, card, sidebar, profileChip, logoLockup, RED_BAR, goldAvatar } from './lib.mjs';
import { bottomNav } from './orders.mjs';

// Fictional, internally consistent sample numbers (demand metrics exclude DIBATALKAN; payment summary includes it).
const D = {
  total: 214, cancelled: 4, lunas: 181, belum: 37,
  products: [['Takoyaki', 168, C.primary], ['Okonomiyaki', 46, C.mustard]],
  toppings: [['Octopus', 92, C.navy], ['Keju', 71, C.mustard], ['Campur', 51, C.primary]],
  sizes: [
    { k: 'Kecil', per: 5, orders: 52, box: 118, pcs: 590, top: [21, 18, 13] },
    { k: 'Sedang', per: 10, orders: 81, box: 164, pcs: 1640, top: [34, 27, 20] },
    { k: 'Besar', per: 15, orders: 35, box: 62, pcs: 930, top: [14, 11, 10] },
  ],
  okonomiyaki: { orders: 46, box: 68, pcs: 68, top: [23, 15, 8] },
  weeks: ['Mgg 1', 'Mgg 2', 'Mgg 3', 'Mgg 4', 'Mgg 5', 'Mgg 6', 'Mgg 7', 'Mgg 8'],
  series: [9, 11, 10, 13, 12, 16, 15, 14],
  lastRange: '30 Nov–6 Des 2026',
};
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

function bar(label, val, max, color, w, total) {
  const pct = total ? Math.round((val / total) * 100) : null;
  return F(`bar/${label}`, { dir: 'v', gap: 6, w }, [
    F('row', { dir: 'h', cx: 'center', fw: true, gap: 8 }, [
      E('swatch', 0, 0, 10, 10, color), T(label, { s: 14, w: 600 }), spacer(),
      T(String(val), { s: 14, w: 700 }), ...(pct != null ? [T(`${pct}%`, { s: 12, c: C.muted })] : []),
    ]),
    F('track', { w, h: 8, bg: C.grayTint, r: 4 }, [R('fill', 0, 0, Math.max(6, (val / max) * w), 8, color, 4)]),
  ]);
}
const cardTitle = (title, sub, icon, onDark) =>
  F('card-title', { dir: 'h', gap: 10, cx: 'center', fw: true }, [
    F('ic', { dir: 'h', w: 36, h: 36, mx: 'center', cx: 'center', r: 12, bg: onDark ? '#FFFFFF2E' : C.tint }, [I(icon, 20, onDark ? C.white : C.primary, 1.9)]),
    F('t', { dir: 'v', fw: true }, [T(title, { s: 16, w: 600, f: FH, c: onDark ? C.white : C.ink }), ...(sub ? [T(sub, { s: 12, c: onDark ? '#FFE9D9' : C.muted })] : [])]),
  ]);

export function filterBar(w, compact) {
  const dd = (label, val, icon, name) => F(`filter/${name}`, { dir: 'h', gap: compact ? 4 : 8, cx: 'center', h: 42, pad: compact ? [0, 8, 0, 8] : [0, 12, 0, 12], bg: C.white, r: 10, stroke: C.line, fw: compact }, [
    ...(icon ? [I(icon, 16, C.muted, 2)] : []), T(label, { s: 13, c: C.muted }), T(val, { s: 14, w: 700, fill: compact }), I('chev', 16, C.muted, 2),
  ]);
  const note = F('note', { dir: 'h', gap: 8, cx: 'center', fw: !compact }, [
    I('info', 16, C.muted, 1.8), T('Pesanan Dibatalkan tidak dihitung dalam metrik permintaan.', { s: 12, c: C.muted, fill: !compact, width: compact ? 300 : undefined }),
  ]);
  if (compact) {
    return F('filter-bar', { dir: 'v', gap: 8, fw: true }, [F('two', { dir: 'h', gap: 8, cx: 'center', fw: true }, [dd('Bulan:', 'Semua', null, 'Bulan'), dd('Tahun:', '2026', null, 'Tahun'), button('Reset', { kind: 'ghost', h: 42, name: 'button/Reset filter' })]), note]);
  }
  return F('filter-bar', { dir: 'h', gap: 12, cx: 'center', w, wrap: false }, [
    dd('Bulan:', 'Semua', 'cal', 'Bulan'), dd('Tahun:', '2026', null, 'Tahun'),
    button('Reset', { kind: 'ghost', h: 42, name: 'button/Reset filter' }), spacer(), note,
  ]);
}

function recapCard(w) {
  const inner = w - 48, col = w >= 600 ? (inner - 32) / 2 : inner;
  const product = F('by-product', { dir: 'v', gap: 14, w: col }, [
    T('Produk', { s: 12, w: 700, c: C.muted, upper: true, ls: '6%' }),
    ...D.products.map(([l, v, c]) => bar(l, v, D.total, c, col, D.total)),
  ]);
  const topping = F('by-topping', { dir: 'v', gap: 14, w: col }, [
    T('Topping', { s: 12, w: 700, c: C.muted, upper: true, ls: '6%' }),
    ...D.toppings.map(([l, v, c]) => bar(l, v, D.total, c, col, D.total)),
  ]);
  return card('card/Rekap Produk dan Topping', { dir: 'v', gap: 20, w, pad: 24 }, [
    cardTitle('Rekap Permintaan', 'Total pesanan berdasarkan produk dan topping', 'orders'),
    F('total', { dir: 'h', gap: 10, cx: 'center' }, [T(String(D.total), { s: 44, w: 600, f: FH, lh: '100%' }), T('pesanan aktif\n(Diproses + Selesai)', { s: 12, c: C.muted })]),
    w >= 600 ? F('cols', { dir: 'h', gap: 32, fw: true }, [product, topping]) : F('cols', { dir: 'v', gap: 20, fw: true }, [product, topping]),
  ]);
}
function paymentCard(w) {
  const inner = w - 48, total = D.lunas + D.belum;
  const tile = (label, n, hint) => F(`tile/${label}`, { dir: 'v', gap: 4, fw: true, pad: 14, bg: '#FFFFFF29', r: 14 }, [
    T(label, { s: 13, w: 700, c: '#FFE9D9' }), T(String(n), { s: 28, w: 600, f: FH, c: C.white, lh: '110%' }), T(hint, { s: 12, c: '#FFE9D9' }),
  ]);
  return F('card/Status Pembayaran', { dir: 'v', gap: 18, w, pad: 24, bg: C.primary, r: 16, clip: true }, [
    cardTitle('Status Pembayaran', 'Dipisahkan dari status pesanan', 'receipt', true),
    F('big', { dir: 'h', gap: 10, cx: 'center' }, [T(String(total), { s: 44, w: 600, f: FH, c: C.white, lh: '100%' }), T('total pesanan operasional\n(termasuk 4 Dibatalkan)', { s: 12, c: '#FFE9D9' })]),
    F('split', { w: inner, h: 12, bg: '#FFFFFF40', r: 6 }, [R('lunas', 0, 0, (D.lunas / total) * inner, 12, C.white, 6)]),
    F('tiles', { dir: 'h', gap: 12, fw: true }, [
      tile('Lunas', D.lunas, `${Math.round((D.lunas / total) * 100)}% dari total`),
      tile('Belum Dibayar', D.belum, `${Math.round((D.belum / total) * 100)}% dari total`),
    ]),
  ]);
}
function sizeCard(s, w, o = {}) {
  const inner = w - 48, names = ['Octopus', 'Keju', 'Campur'];
  const { title = s.k, pill = `${s.per} pcs / box`, right = 'Takoyaki', portionLabel = 'Porsi dari Takoyaki', portion = Math.round((s.orders / 168) * 100) } = o;
  return card(`card/${o.name ?? `Takoyaki ${s.k}`}`, { dir: 'v', gap: 14, w, pad: 24 }, [
    F('head', { dir: 'h', cx: 'center', fw: true, gap: 8 }, [
      T(title, { s: 16, w: 600, f: FH }), F('pill', { dir: 'h', pad: [3, 10, 3, 10], bg: C.tint, r: 999 }, [T(pill, { s: 12, w: 700, c: C.primaryDark })]), spacer(),
      T(right, { s: 12, c: C.muted }),
    ]),
    F('big', { dir: 'h', gap: 8, cx: 'center' }, [T(String(s.orders), { s: 36, w: 600, f: FH, lh: '100%' }), T('pesanan', { s: 13, c: C.muted })]),
    F('meta', { dir: 'h', gap: 16, fw: true }, [
      F('b', { dir: 'v' }, [T('Jumlah box', { s: 11, c: C.muted }), T(fmt(s.box), { s: 15, w: 700 })]),
      F('p', { dir: 'v' }, [T('Total pcs', { s: 11, c: C.muted }), T(fmt(s.pcs), { s: 15, w: 700 })]),
      F('s', { dir: 'v' }, [T(portionLabel, { s: 11, c: C.muted }), T(`${portion}%`, { s: 15, w: 700 })]),
    ]),
    F('rule', { fw: true, h: 1, bg: C.line }),
    F('toppings', { dir: 'v', gap: 10, fw: true }, s.top.map((v, i) => bar(names[i], v, s.orders, Object.values(TOP)[i].dot, inner, null))),
  ]);
}
export function chart(w, h) {
  const n = D.weeks.length, L = 32, B = 26, Tp = 14, Rg = 14, pw = w - L - Rg, ph = h - B - Tp, max = 20;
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
  D.weeks.forEach((m, i) => kids.push(T(m, { s: 11, c: C.muted, width: 40, align: 'center', x: px(i) - 20, y: h - 18 })));
  const last = D.series[n - 1], tx = Math.min(px(n - 1) - 80, w - 170);
  kids.push(F('tooltip', { dir: 'v', gap: 0, x: tx, y: py(last) - 70, pad: [8, 12, 8, 12], bg: C.ink, r: 10 }, [T(D.lastRange, { s: 11, c: '#E9D8C6' }), T(`${last} pesanan`, { s: 13, w: 700, c: C.white })]));
  return F('recharts/AreaChart - Tren Mingguan', { w, h }, kids);
}
function trendCard(w, h) {
  return card('card/Tren Permintaan Mingguan', { dir: 'v', gap: 16, w, pad: 24 }, [
    F('head', { dir: 'h', cx: 'center', fw: true }, [cardTitle('Tren Permintaan Mingguan', 'Jumlah pesanan aktif per minggu', 'trend'), spacer()]),
    chart(w - 48, h),
  ]);
}
const okoCard = (w) => sizeCard(D.okonomiyaki, w, { title: 'Okonomiyaki', pill: '1 pcs / box', right: 'Produk', portionLabel: 'Porsi Produk', portion: 21, name: 'Okonomiyaki' });

export function dashboardDesktop(x, y) {
  const W = 1440, H = 1290;
  return F('Admin Dashboard / Desktop 1440', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('dash', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      F('header', { dir: 'h', gap: 16, cx: 'center', fw: true, h: 76, pad: [0, 28, 0, 28], ...RED_BAR() }, [
        F('title', { dir: 'v' }, [T('Halo, Admin', { s: 20, w: 600, f: FH, c: C.gold }), T('Ringkasan permintaan Sumoyaki', { s: 13, c: C.gold })]),
        spacer(), profileChip(),
      ]),
      F('content', { dir: 'v', gap: 16, fw: true, fh: true, pad: 28 }, [
        filterBar(1152, false),
        F('row-1', { dir: 'h', gap: 16, fw: true }, [recapCard(720), paymentCard(416)]),
        F('row-2', { dir: 'h', gap: 16, fw: true }, D.sizes.map((s) => sizeCard(s, (1152 - 32) / 3))),
        F('row-3', { dir: 'h', gap: 16, fw: true }, [trendCard(2 * ((1152 - 32) / 3) + 16, 219), okoCard((1152 - 32) / 3)]),
      ]),
    ]),
  ]);
}
export function dashboardMobile(x, y) {
  const W = 390, H = 2900, cw = W - 32;
  return F('Admin Dashboard / Mobile 390', { dir: 'v', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    F('topbar', { dir: 'h', cx: 'center', fw: true, h: 64, pad: [0, 16, 0, 16], ...RED_BAR() }, [logoLockup(30, 17, C.gold), spacer(), goldAvatar('AD', 34)]),
    F('scroll', { dir: 'v', gap: 14, fw: true, fh: true, pad: 16, clip: true }, [
      F('title', { dir: 'v' }, [T('Dashboard', { s: 22, w: 600, f: FH }), T('Ringkasan permintaan Sumoyaki', { s: 13, c: C.muted })]),
      filterBar(cw, true),
      recapCard(cw), paymentCard(cw), ...D.sizes.map((s) => sizeCard(s, cw)), okoCard(cw), trendCard(cw, 200),
    ]),
    bottomNav('dash'),
  ]);
}
