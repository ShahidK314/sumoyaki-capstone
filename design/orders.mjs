import { C, FH, F, T, I, R, E, spacer, SHADOW, SHADOW_LG, badge, STATUS, PAY, topChip, TOP, button, field, avatar, card, sidebar, profileChip, productGlyph, logoLockup, RED_BAR, goldAvatar, redSearch } from './lib.mjs';

// Fictional sample data. No prices anywhere (PRD BR-08 / AGENTS.md section 2).
export const ORDERS = [
  { code: 'SMY-20261206-K3M9QX', name: 'Rina Maharani', wa: '0812-0000-1201', status: 'DIPROSES', pay: 'BELUM_DIBAYAR', date: 'Sab, 6 Des 2026', created: '4 Des 2026, 09:12',
    items: [{ p: 'TAKOYAKI', per: 10, box: 2, top: 'OCTOPUS' }, { p: 'OKONOMIYAKI', per: 1, box: 1, top: 'KEJU' }] },
  { code: 'SMY-20261205-T7B2LD', name: 'Budi Santoso', wa: '0813-0000-2284', status: 'DIPROSES', pay: 'LUNAS', date: 'Jum, 5 Des 2026', created: '3 Des 2026, 19:40',
    items: [{ p: 'TAKOYAKI', per: 5, box: 3, top: 'CAMPUR' }] },
  { code: 'SMY-20261205-H4N8WP', name: 'Dewi Lestari', wa: '0857-0000-3342', status: 'SELESAI', pay: 'LUNAS', date: 'Jum, 5 Des 2026', created: '3 Des 2026, 13:05',
    items: [{ p: 'TAKOYAKI', per: 15, box: 1, top: 'KEJU' }] },
  { code: 'SMY-20261204-C9F5ZR', name: 'Agus Pratama', wa: '0821-0000-4417', status: 'DIPROSES', pay: 'BELUM_DIBAYAR', date: 'Kam, 4 Des 2026', created: '2 Des 2026, 21:18',
    items: [{ p: 'OKONOMIYAKI', per: 1, box: 4, top: 'OCTOPUS' }] },
  { code: 'SMY-20261203-Q2V6JA', name: 'Siti Nurhaliza', wa: '0878-0000-5560', status: 'DIBATALKAN', pay: 'BELUM_DIBAYAR', date: 'Rab, 3 Des 2026', created: '1 Des 2026, 10:27',
    items: [{ p: 'TAKOYAKI', per: 10, box: 1, top: 'CAMPUR' }] },
  { code: 'SMY-20261207-M8X1UE', name: 'Yoga Aditya', wa: '0896-0000-6673', status: 'DIPROSES', pay: 'LUNAS', date: 'Min, 7 Des 2026', created: '4 Des 2026, 08:02',
    items: [{ p: 'TAKOYAKI', per: 15, box: 2, top: 'OCTOPUS' }, { p: 'TAKOYAKI', per: 5, box: 1, top: 'KEJU' }] },
];
export const pName = (p) => (p === 'TAKOYAKI' ? 'Takoyaki' : 'Okonomiyaki');
export const sizeLabel = (it) => (it.p === 'TAKOYAKI' ? `Box isi ${it.per} pcs` : '1 pcs');
export const pcs = (it) => it.box * it.per;
const totals = (o) => ({ box: o.items.reduce((a, i) => a + i.box, 0), pcs: o.items.reduce((a, i) => a + pcs(i), 0) });

// ---------- order card ----------
export function orderCard(o, w, selected = false, fh = false) {
  const t = totals(o);
  const itemLines = o.items.slice(0, 2).map((it) =>
    F(`item/${pName(it.p)}`, { dir: 'h', gap: 10, cx: 'center', fw: true }, [
      productGlyph(it.p, 32),
      F('txt', { dir: 'v', fw: true }, [
        T(`${pName(it.p)} · ${it.p === 'TAKOYAKI' ? `${it.per} pcs × ${it.box} box` : `${it.box} box`}`, { s: 14, w: 700, fill: true }),
        T(`${pcs(it)} pcs`, { s: 12, c: C.muted }),
      ]),
      topChip(it.top, 11),
    ]));
  const actions = o.status === 'DIPROSES'
    ? F('actions', { dir: 'h', gap: 10, fw: true }, [
        button('Selesai', { kind: 'green', icon: 'check', fw: true, h: 38, name: 'action/Selesai' }),
        button('Batalkan', { kind: 'danger', icon: 'x', fw: true, h: 38, name: 'action/Batalkan' }),
      ])
    : F('final-note', { dir: 'h', gap: 8, cx: 'center', fw: true, h: 38, pad: [0, 12, 0, 12], bg: C.alt, r: 10 }, [
        I('lock', 16, C.muted, 1.8), T('Status final, tidak dapat diubah', { s: 12, c: C.muted }),
      ]);
  return F(`order-card/${o.code}`, {
    dir: 'v', gap: 12, w, fh, pad: 16, bg: selected ? '#FFF4EA' : C.white, r: 16,
    stroke: selected ? C.primary : C.line, sw: selected ? 2 : 1, fx: selected ? SHADOW : null,
  }, [
    F('top', { dir: 'h', cx: 'center', fw: true }, [T(o.code, { s: 12, w: 700, c: C.muted, ls: '2%' }), spacer(), badge('status', STATUS[o.status])]),
    T(o.name, { s: 18, w: 600, f: FH, fill: true }),
    F('items', { dir: 'v', gap: 8, fw: true }, [
      ...itemLines,
      ...(o.items.length > 2 ? [T(`+${o.items.length - 2} item lain`, { s: 12, c: C.muted })] : []),
    ]),
    F('rule', { fw: true, h: 1, bg: C.line }),
    F('meta', { dir: 'h', cx: 'center', gap: 8, fw: true }, [
      I('cal', 16, C.muted, 1.8), T(o.date, { s: 12, w: 600, c: C.muted }), spacer(),
      T(`${t.box} box · ${t.pcs} pcs`, { s: 12, w: 700 }),
    ]),
    F('pay', { dir: 'h', cx: 'center', fw: true }, [T('Pembayaran', { s: 12, c: C.muted }), spacer(), badge('payment', PAY[o.pay])]),
    ...(fh ? [F('grow', { fw: true, fh: true })] : []),
    actions,
  ]);
}

// ---------- order detail (shared desktop panel / mobile sheet) ----------
export function detailBody(o, w, opts = {}) {
  const t = totals(o);
  const sec = (title) => T(title, { s: 12, w: 700, c: C.muted, upper: true, ls: '6%' });
  const itemCard = (it, i) => F(`detail-item/${i + 1}`, { dir: 'v', gap: 10, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
    F('head', { dir: 'h', gap: 10, cx: 'center', fw: true }, [
      productGlyph(it.p, 36),
      F('t', { dir: 'v', fw: true }, [T(pName(it.p), { s: 15, w: 700, f: FH }), T(`Item ${i + 1}`, { s: 12, c: C.muted })]),
      topChip(it.top, 12),
    ]),
    F('grid', { dir: 'h', gap: 8, fw: true }, [
      kv('Ukuran box', sizeLabel(it)), kv('Jumlah box', `${it.box} box`), kv('Total pcs', `${pcs(it)} pcs`),
    ]),
  ]);
  const kv = (k, v) => F(`kv/${k}`, { dir: 'v', gap: 2, fw: true }, [T(k, { s: 11, c: C.muted }), T(v, { s: 14, w: 700 })]);
  const seg = F('payment-control', { dir: 'h', fw: true, h: 44, pad: 4, bg: C.grayTint, r: 12, gap: 4 }, [
    ...['BELUM_DIBAYAR', 'LUNAS'].map((k) => {
      const on = o.pay === k;
      return F(`pay-opt/${PAY[k].label}`, { dir: 'h', gap: 6, fw: true, fh: true, mx: 'center', cx: 'center', r: 9, bg: on ? C.white : null, stroke: on ? C.line : null, fx: on ? SHADOW : null }, [
        ...(on ? [E('dot', 0, 0, 8, 8, PAY[k].dot)] : []), T(PAY[k].label, { s: 13, w: on ? 700 : 600, c: on ? C.ink : C.muted }),
      ]);
    }),
  ]);
  const hist = [
    { t: 'Pesanan dibuat · status Diproses', d: o.created, on: true },
    { t: `Status pembayaran: ${PAY[o.pay].label}`, d: 'Diperbarui Admin', on: o.pay === 'LUNAS' },
    ...(o.status === 'DIPROSES' ? [{ t: 'Menunggu diselesaikan', d: 'Belum ada perubahan status', on: false }] : []),
  ];
  const hrow = (h, i) => F(`history/${i + 1}`, { dir: 'h', gap: 12, fw: true }, [
    F('rail', { dir: 'v', gap: 0, cx: 'center', w: 12 }, [E('node', 0, 0, 12, 12, h.on ? C.primary : C.white, { stroke: h.on ? C.primary : C.line, strokeWeight: 2 })]),
    F('txt', { dir: 'v', fw: true, pad: [0, 0, 6, 0] }, [T(h.t, { s: 13, w: 700, fill: true }), T(h.d, { s: 12, c: C.muted })]),
  ]);
  return F('detail-body', { dir: 'v', gap: 18, fw: true, w }, [
    F('head', { dir: 'v', gap: 8, fw: true }, [
      F('code-row', { dir: 'h', cx: 'center', gap: 8, fw: true }, [
        T(o.code, { s: 13, w: 700, c: C.muted, ls: '2%' }), I('copy', 16, C.muted, 1.8), spacer(),
      ]),
      T(o.name, { s: 24, w: 600, f: FH, fill: true }),
      F('contact', { dir: 'h', gap: 8, cx: 'center' }, [I('wa', 16, C.muted), T(o.wa, { s: 13, c: C.muted })]),
      F('badges', { dir: 'h', gap: 8, wrap: true, fw: true }, [badge('status', STATUS[o.status]), badge('payment', PAY[o.pay])]),
    ]),
    F('rule', { fw: true, h: 1, bg: C.line }),
    sec(`Item pesanan · ${t.box} box · ${t.pcs} pcs`),
    F('items', { dir: 'v', gap: 10, fw: true }, o.items.map(itemCard)),
    F('date-block', { dir: 'h', gap: 12, cx: 'center', fw: true, pad: 14, bg: C.white, r: 12, stroke: C.line }, [
      I('cal', 20, C.primary, 1.9),
      F('t', { dir: 'v', fw: true }, [T('Tanggal pemenuhan', { s: 12, c: C.muted }), T(o.date, { s: 15, w: 700 })]),
    ]),
    sec('Status pembayaran'),
    seg,
    T('Dapat diubah terpisah dari status pesanan.', { s: 12, c: C.muted, fill: true }),
    sec('Riwayat status'),
    F('history', { dir: 'v', gap: 0, fw: true }, hist.map(hrow)),
  ]);
}
export function detailFooter(o) {
  return o.status === 'DIPROSES'
    ? F('detail-footer', { dir: 'h', gap: 10, fw: true }, [
        button('Edit', { kind: 'secondary', icon: 'edit', w: 110, h: 46, name: 'action/Edit' }),
        button('Tandai Selesai', { kind: 'green', icon: 'check', fw: true, h: 46, name: 'action/Tandai Selesai' }),
      ])
    : F('detail-footer', { dir: 'h', gap: 10, fw: true }, [button('Edit', { kind: 'disabled', icon: 'edit', fw: true, h: 46, name: 'action/Edit (disabled)' })]);
}
export function detailPanel(o, w, h) {
  return F('detail-panel', { dir: 'v', w, h, bg: C.white, r: 20, stroke: C.line, clip: true }, [
    F('scroll', { dir: 'v', fw: true, fh: true, pad: 24 }, [detailBody(o, w - 48)]),
    F('sticky-footer', { dir: 'v', fw: true, pad: [16, 24, 24, 24], bg: C.white, strokeSides: [true, false, false, false], stroke: C.line }, [detailFooter(o)]),
  ]);
}

// ---------- shared controls ----------
export function summaryCard(label, n, st, w) {
  return F(`summary/${label}`, { dir: 'v', gap: 6, w, fw: w == null, pad: 14, bg: C.white, r: 14, stroke: C.line }, [
    F('l', { dir: 'h', gap: 8, cx: 'center' }, [E('dot', 0, 0, 8, 8, st.dot), T(label, { s: 13, w: 700, c: C.muted })]),
    T(String(n), { s: 28, w: 600, f: FH, lh: '110%' }),
  ]);
}
export const statusDropdown = (w, fw, val = 'Semua status') => F('filter/Status', { dir: 'h', gap: 8, cx: 'center', h: 44, w, fw, pad: [0, 14, 0, 14], bg: C.white, r: 10, stroke: C.line }, [
  T('Status:', { s: 13, c: C.muted }), T(val, { s: 14, w: 700, fill: true }), I('chev', 18, C.muted, 2),
]);
export const addButton = (o = {}) => button(o.label ?? 'Tambah Pesanan', { kind: 'primary', icon: 'plus', h: 44, name: 'button/+ Tambah Pesanan', ...o });

export function ordersDesktop(x, y, selectedIdx = 0) {
  const W = 1440, H = 1360;
  const left = 736, right = 392;
  const cw = (left - 24) / 2;
  const cards = ORDERS.map((o, i) => orderCard(o, cw, i === selectedIdx));
  const rows = [];
  for (let i = 0; i < cards.length; i += 2) rows.push(F(`grid-row/${i / 2 + 1}`, { dir: 'h', gap: 24 }, cards.slice(i, i + 2)));
  return F('Admin Orders / Desktop 1440', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('orders', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      F('header', { dir: 'h', gap: 16, cx: 'center', fw: true, h: 76, pad: [0, 28, 0, 28], ...RED_BAR() }, [
        redSearch('Cari nama pelanggan atau kode pesanan', 400),
        F('filter/Tanggal pengantaran', { dir: 'h', gap: 10, cx: 'center', h: 44, pad: [0, 14, 0, 14], bg: C.brandDark, r: 10, stroke: C.gold }, [
          I('cal', 18, C.gold, 2), T('Tanggal pengantaran:', { s: 13, c: C.goldDim }), T('Semua tanggal', { s: 14, w: 700, c: C.gold }), I('chev', 16, C.gold, 2),
        ]),
        spacer(), profileChip(),
      ]),
      F('content', { dir: 'v', gap: 20, fw: true, fh: true, pad: 28 }, [
        F('controls', { dir: 'h', gap: 16, cx: 'center', fw: true }, [
          summaryCard('Diproses', 12, STATUS.DIPROSES, 190), summaryCard('Selesai', 202, STATUS.SELESAI, 190), summaryCard('Dibatalkan', 4, STATUS.DIBATALKAN, 190),
          spacer(), statusDropdown(200), addButton(),
        ]),
        F('master-detail', { dir: 'h', gap: 24, fw: true, fh: true }, [
          F('master', { dir: 'v', gap: 14, w: left }, [
            F('list-head', { dir: 'h', cx: 'center', fw: true }, [
              T('Daftar Pesanan', { s: 18, w: 600, f: FH }), T('  218 pesanan', { s: 13, c: C.muted }), spacer(),
              T('Urutkan: Terbaru', { s: 13, w: 600, c: C.muted }), I('chev', 16, C.muted, 2),
            ]),
            F('grid', { dir: 'v', gap: 24 }, rows),
          ]),
          detailPanel(ORDERS[selectedIdx], right, 1060),
        ]),
      ]),
    ]),
  ]);
}

export function ordersMobile(x, y) {
  const W = 390, H = 1700, cw = W - 32;
  return F('Admin Orders / Mobile 390', { dir: 'v', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    F('topbar', { dir: 'h', cx: 'center', fw: true, h: 64, pad: [0, 16, 0, 16], ...RED_BAR() }, [
      logoLockup(30, 17, C.gold), spacer(), goldAvatar('AD', 34),
    ]),
    F('scroll', { dir: 'v', gap: 14, fw: true, fh: true, pad: 16, clip: true }, [
      F('search', { dir: 'h', gap: 10, cx: 'center', fw: true, h: 44, pad: [0, 14, 0, 14], bg: C.white, r: 10, stroke: C.line }, [
        I('search', 18, C.muted, 2), T('Cari nama atau kode pesanan', { s: 14, c: C.hint, fill: true }),
      ]),
      F('filter/Tanggal pengantaran', { dir: 'h', gap: 10, cx: 'center', fw: true, h: 44, pad: [0, 14, 0, 14], bg: C.white, r: 10, stroke: C.line }, [
        I('cal', 18, C.muted, 2), T('Tanggal pengantaran:', { s: 13, c: C.muted }), T('Semua', { s: 14, w: 700, fill: true }), I('chev', 16, C.muted, 2),
      ]),
      F('summary', { dir: 'h', gap: 8, fw: true }, [
        summaryCard('Diproses', 12, STATUS.DIPROSES), summaryCard('Selesai', 202, STATUS.SELESAI), summaryCard('Batal', 4, STATUS.DIBATALKAN),
      ]),
      F('controls', { dir: 'h', gap: 10, fw: true }, [statusDropdown(null, true, 'Semua'), addButton({ name: 'button/+ Tambah', label: 'Tambah' })]),
      T('Daftar Pesanan · 218', { s: 16, w: 600, f: FH }),
      ...ORDERS.slice(0, 4).map((o, i) => orderCard(o, cw, i === 0)),
    ]),
    bottomNav('orders'),
  ]);
}
export function bottomNav(active) {
  const it = (k, label, icon) => {
    const on = k === active;
    return F(`tab/${label}`, { dir: 'v', gap: 4, fw: true, cx: 'center', mx: 'center', fh: true }, [
      F('pill', { dir: 'h', w: 52, h: 28, mx: 'center', cx: 'center', r: 14, bg: on ? C.brandDark : null, stroke: on ? C.gold : null }, [I(icon, 22, C.gold, on ? 2.1 : 1.8)]), T(label, { s: 11, w: on ? 700 : 600, c: C.gold }),
    ]);
  };
  return F('bottom-nav', { dir: 'h', fw: true, h: 72, ...RED_BAR(false), pad: [0, 8, 0, 8] }, [
    it('dash', 'Dashboard', 'dash'), it('orders', 'Pesanan', 'orders'), it('ai', 'Input Chat AI', 'spark'),
  ]);
}
export function ordersSheet(x, y) {
  const W = 390, H = 844;
  const o = ORDERS[0];
  return F('Admin Orders / Mobile 390 - Detail Sheet', { w: W, h: H, bg: C.bg, x, y, clip: true }, [
    R('scrim', 0, 0, W, H, '#2B1A1099'),
    F('sheet', { dir: 'v', w: W, h: 760, y: 84, bg: C.white, r: 24, clip: true }, [
      F('grab', { dir: 'h', fw: true, mx: 'center', pad: [10, 0, 6, 0] }, [F('handle', { w: 40, h: 4, bg: C.line, r: 2 })]),
      F('scroll', { dir: 'v', fw: true, fh: true, pad: [8, 20, 16, 20], clip: true }, [detailBody(o, W - 40)]),
      F('sticky-footer', { dir: 'v', fw: true, pad: [14, 20, 22, 20], bg: C.white, strokeSides: [true, false, false, false], stroke: C.line }, [detailFooter(o)]),
    ]),
  ]);
}
