import {
  C, FH, F, T, I, R, E, spacer, SHADOW, badge, STATUS, PAY, topChip, button, card,
  sidebar, adminHeaderDesktop, adminTopbarMobile, adminBottomNav, productGlyph,
} from './lib.mjs';

// Fictional sample data matching MOCK_ORDERS in frontend/src/utils/mockOrderService.js (6 orders, no prices).
export const ORDERS = [
  { code: 'SMY-20261206-K3M9QX', name: 'Rina Maharani', wa: '081200001201', status: 'DIPROSES', pay: 'BELUM_DIBAYAR', date: 'Minggu, 06/12/2026', created: '04 Des 2026, 09.12 · Admin Sumoyaki', notes: 'Tambahkan sumpit 3 pasang.', source: 'Input Manual Admin',
    items: [{ p: 'TAKOYAKI', per: 10, box: 2, top: 'OCTOPUS' }, { p: 'OKONOMIYAKI', per: 1, box: 1, top: 'KEJU' }] },
  { code: 'SMY-20261205-T7B2LD', name: 'Budi Santoso', wa: '081300002284', status: 'DIPROSES', pay: 'LUNAS', date: 'Sabtu, 05/12/2026', created: '03 Des 2026, 19.40 · Admin Sumoyaki', notes: '', source: 'Input Cepat Chat AI',
    items: [{ p: 'TAKOYAKI', per: 5, box: 3, top: 'CAMPUR' }] },
  { code: 'SMY-20261205-H4N8WP', name: 'Dewi Lestari', wa: '085700003342', status: 'SELESAI', pay: 'LUNAS', date: 'Sabtu, 05/12/2026', created: '03 Des 2026, 13.05 · Admin Sumoyaki', notes: 'Saus dipisah.', source: 'Input Manual Admin',
    items: [{ p: 'TAKOYAKI', per: 15, box: 1, top: 'KEJU' }] },
  { code: 'SMY-20261204-C9F5ZR', name: 'Agus Pratama', wa: '082100004417', status: 'DIPROSES', pay: 'BELUM_DIBAYAR', date: 'Jumat, 04/12/2026', created: '02 Des 2026, 21.18 · Admin Sumoyaki', notes: '', source: 'Input Manual Admin',
    items: [{ p: 'OKONOMIYAKI', per: 1, box: 4, top: 'OCTOPUS' }] },
  { code: 'SMY-20261203-Q2V6JA', name: 'Siti Nurhaliza', wa: '087800005560', status: 'DIBATALKAN', pay: 'BELUM_DIBAYAR', date: 'Kamis, 03/12/2026', created: '01 Des 2026, 10.27 · Admin Sumoyaki', notes: 'Dibatalkan pelanggan.', source: 'Input Cepat Chat AI',
    items: [{ p: 'TAKOYAKI', per: 10, box: 1, top: 'CAMPUR' }] },
  { code: 'SMY-20261207-M8X1UE', name: 'Yoga Aditya', wa: '089600006673', status: 'DIPROSES', pay: 'LUNAS', date: 'Senin, 07/12/2026', created: '04 Des 2026, 08.02 · Admin Sumoyaki', notes: '', source: 'Input Manual Admin',
    items: [{ p: 'TAKOYAKI', per: 15, box: 2, top: 'OCTOPUS' }, { p: 'TAKOYAKI', per: 5, box: 1, top: 'KEJU' }] },
];

export const pName = (p) => (p === 'TAKOYAKI' ? 'Takoyaki' : 'Okonomiyaki');
export const sizeLabel = (it) => (it.p === 'TAKOYAKI' ? `Box isi ${it.per} pcs` : '1 pcs / box');
export const pcs = (it) => it.box * it.per;
const totals = (o) => ({ box: o.items.reduce((a, i) => a + i.box, 0), pcs: o.items.reduce((a, i) => a + pcs(i), 0) });

// ---------- OrderCard (1:1 with frontend/src/components/orders/OrderCard.jsx) ----------
export function orderCard(o, w) {
  const t = totals(o);
  const isCancelled = o.status === 'DIBATALKAN';
  const itemLines = o.items.slice(0, 2).map((it) =>
    F(`item/${pName(it.p)}`, { dir: 'h', gap: 10, cx: 'center', fw: true }, [
      productGlyph(it.p, 34),
      F('txt', { dir: 'v', fw: true }, [
        T(`${pName(it.p)} · ${it.p === 'TAKOYAKI' ? `${it.per} pcs × ${it.box} box` : `${it.box} box`}`, { s: 14, w: 700, fill: true }),
        T(`${pcs(it)} pcs`, { s: 12, c: C.muted }),
      ]),
      topChip(it.top, 12),
    ])
  );

  return F(`order-card/${o.code}`, {
    dir: 'v', gap: 12, w, pad: 18, bg: isCancelled ? '#FAF6F0' : C.white, r: 16,
    stroke: isCancelled ? '#E5D7C6' : C.line, fx: isCancelled ? null : SHADOW,
  }, [
    F('top', { dir: 'h', cx: 'center', fw: true }, [
      T(o.code, { s: 12, w: 700, c: C.muted, ls: '2%' }),
      spacer(),
      badge('status', STATUS[o.status]),
    ]),
    T(o.name, { s: 18, w: 600, f: FH, fill: true }),
    F('items', { dir: 'v', gap: 10, fw: true }, itemLines),
    F('rule', { fw: true, h: 1, bg: C.line }),
    F('meta', { dir: 'h', cx: 'center', gap: 8, fw: true }, [
      I('cal', 15, C.muted, 1.8),
      T(o.date, { s: 12, w: 600, c: C.muted }),
      spacer(),
      T(`${t.box} box · ${t.pcs} pcs`, { s: 12, w: 700 }),
    ]),
    F('pay', { dir: 'h', cx: 'center', fw: true }, [
      T('Pembayaran', { s: 12, c: C.muted }),
      spacer(),
      badge('payment', PAY[o.pay]),
    ]),
    ...(isCancelled
      ? [F('cancelled-note', { dir: 'h', gap: 6, cx: 'center', fw: true, pad: [6, 12, 6, 12], bg: C.grayTint, r: 12, stroke: '#E5D7C6' }, [
          I('lock', 13, C.grayText, 1.8),
          T('Dikecualikan dari metrik permintaan', { s: 11, w: 600, c: C.grayText }),
        ])]
      : []),
    F('actions', { dir: 'h', gap: 10, fw: true }, [
      button('Lihat Detail', { kind: 'soft', fw: true, h: 44, s: 13, name: 'action/Lihat Detail' }),
      F('action/Kelola Status', { dir: 'h', mx: 'center', cx: 'center', fw: true, h: 44, bg: C.white, r: 12, stroke: C.line }, [
        T('Kelola Status', { s: 13, w: 700, c: C.primary }),
      ]),
    ]),
  ]);
}

function summarySection(compact = false) {
  const sCard = (st, n) => F(`summary/${st.label}`, { dir: 'v', gap: 6, fw: true, pad: compact ? 12 : 16, bg: C.white, r: 16, stroke: C.line, fx: SHADOW }, [
    F('l', { dir: 'h', gap: 8, cx: 'center' }, [E('dot', 0, 0, 10, 10, st.dot), T(st.label, { s: compact ? 12 : 13, w: 700, c: C.muted })]),
    T(String(n), { s: compact ? 24 : 28, w: 600, f: FH, lh: '110%' }),
  ]);

  const payStrip = compact
    ? F('payment-volume-strip', { dir: 'v', gap: 6, fw: true, pad: [10, 14, 10, 14], bg: C.alt, r: 12, stroke: C.line }, [
        F('pay-counts', { dir: 'h', gap: 14, cx: 'center' }, [
          F('unpaid', { dir: 'h', gap: 6, cx: 'center' }, [E('dot', 0, 0, 8, 8, PAY.BELUM_DIBAYAR.dot), T('Belum Dibayar: 3', { s: 12, w: 700 })]),
          F('paid', { dir: 'h', gap: 6, cx: 'center' }, [E('dot', 0, 0, 8, 8, PAY.LUNAS.dot), T('Lunas: 3', { s: 12, w: 700 })]),
        ]),
        T('Pesanan aktif: 14 box · 90 pcs', { s: 12, w: 600, c: C.muted }),
      ])
    : F('payment-volume-strip', { dir: 'h', cx: 'center', fw: true, pad: [10, 16, 10, 16], bg: C.alt, r: 12, stroke: C.line }, [
        F('pay-counts', { dir: 'h', gap: 16, cx: 'center' }, [
          F('unpaid', { dir: 'h', gap: 6, cx: 'center' }, [E('dot', 0, 0, 8, 8, PAY.BELUM_DIBAYAR.dot), T('Belum Dibayar: 3', { s: 13, w: 700 })]),
          F('paid', { dir: 'h', gap: 6, cx: 'center' }, [E('dot', 0, 0, 8, 8, PAY.LUNAS.dot), T('Lunas: 3', { s: 13, w: 700 })]),
        ]),
        spacer(),
        T('Pesanan aktif: 14 box · 90 pcs', { s: 13, w: 600, c: C.muted }),
      ]);

  return F('summary-bar', { dir: 'v', gap: 12, fw: true }, [
    F('cards', { dir: 'h', gap: compact ? 10 : 16, fw: true }, [
      sCard(STATUS.DIPROSES, 4),
      sCard(STATUS.SELESAI, 1),
      sCard(STATUS.DIBATALKAN, 1),
    ]),
    payStrip,
  ]);
}

function filtersCard(compact = false) {
  const filterCol = (label, val, iconRight = 'chev') => F(`filter/${label}`, { dir: 'v', gap: 6, fw: true }, [
    T(label, { s: 12, w: 700, c: C.muted }),
    F('ctrl', { dir: 'h', cx: 'center', fw: true, h: 44, pad: [0, 12, 0, 12], bg: C.white, r: 12, stroke: C.line }, [
      T(val, { s: 13, w: 600, fill: true }),
      I(iconRight, 16, C.muted, 1.9),
    ]),
  ]);

  if (compact) {
    return card('filters-bar', { dir: 'v', gap: 12, fw: true, pad: 16 }, [
      filterCol('Status Pesanan', 'Semua status'),
      filterCol('Status Pembayaran', 'Semua pembayaran'),
      filterCol('Dari Tanggal', 'dd/mm/yyyy', 'cal'),
      filterCol('Sampai Tanggal', 'dd/mm/yyyy', 'cal'),
    ]);
  }

  return card('filters-bar', { dir: 'h', gap: 12, fw: true, pad: 16 }, [
    filterCol('Status Pesanan', 'Semua status'),
    filterCol('Status Pembayaran', 'Semua pembayaran'),
    filterCol('Dari Tanggal', 'dd/mm/yyyy', 'cal'),
    filterCol('Sampai Tanggal', 'dd/mm/yyyy', 'cal'),
  ]);
}

export function ordersDesktop(x, y) {
  const W = 1440, H = 1460;
  const contentW = W - 248 - 56; // 1136
  const cw = (contentW - 16) / 2;
  const cards = ORDERS.map((o) => orderCard(o, cw));
  const rows = [];
  for (let i = 0; i < cards.length; i += 2) {
    rows.push(F(`grid-row/${i / 2 + 1}`, { dir: 'h', gap: 16, fw: true }, cards.slice(i, i + 2)));
  }

  return F('Admin Orders / Desktop 1440', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('orders', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop('Daftar Pesanan', 'Pantau seluruh pesanan Sumoyaki beserta status pengerjaan dan pembayarannya.'),
      F('content', { dir: 'v', gap: 20, fw: true, fh: true, pad: 28 }, [
        summarySection(false),
        F('search-and-add', { dir: 'h', cx: 'center', gap: 16, fw: true }, [
          F('search', { dir: 'h', gap: 10, cx: 'center', w: 448, h: 44, pad: [0, 14, 0, 14], bg: C.white, r: 12, stroke: C.line, fx: SHADOW }, [
            I('search', 18, C.muted, 1.9),
            T('Cari nama pelanggan atau kode pesanan', { s: 14, c: C.hint, fill: true }),
          ]),
          spacer(),
          button('Tambah Pesanan', { kind: 'primary', icon: 'plus', h: 44, name: 'button/Tambah Pesanan' }),
        ]),
        filtersCard(false),
        F('list-head', { dir: 'h', cx: 'center', gap: 8, fw: true }, [
          T('Semua Pesanan', { s: 18, w: 600, f: FH }),
          T('(6 pesanan)', { s: 13, c: C.muted }),
        ]),
        F('orders-grid', { dir: 'v', gap: 16, fw: true }, rows),
      ]),
    ]),
  ]);
}

export function ordersMobile(x, y) {
  const W = 390, H = 1940, cw = W - 32;
  return F('Admin Orders / Mobile 390', { dir: 'v', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    adminTopbarMobile(),
    F('scroll', { dir: 'v', gap: 14, fw: true, fh: true, pad: 16, clip: true }, [
      F('title', { dir: 'v', gap: 2, fw: true }, [
        T('Daftar Pesanan', { s: 22, w: 600, f: FH }),
        T('Pantau seluruh pesanan Sumoyaki beserta status pengerjaan dan pembayarannya.', { s: 13, c: C.muted, fill: true }),
      ]),
      summarySection(true),
      F('search', { dir: 'h', gap: 10, cx: 'center', fw: true, h: 44, pad: [0, 14, 0, 14], bg: C.white, r: 12, stroke: C.line }, [
        I('search', 18, C.muted, 1.9),
        T('Cari nama pelanggan atau kode pesanan', { s: 14, c: C.hint, fill: true }),
      ]),
      button('Tambah Pesanan', { kind: 'primary', icon: 'plus', fw: true, h: 44, name: 'button/Tambah Pesanan' }),
      filtersCard(true),
      F('list-head', { dir: 'h', cx: 'center', gap: 6, fw: true }, [
        T('Semua Pesanan', { s: 18, w: 600, f: FH }),
        T('(6 pesanan)', { s: 13, c: C.muted }),
      ]),
      ...ORDERS.slice(0, 3).map((o) => orderCard(o, cw)),
    ]),
    adminBottomNav('orders'),
  ]);
}

// ---------- Order Detail Page (/admin/orders/:orderCode) 1:1 with OrderDetailPage.jsx ----------
export function orderDetailDesktop(x, y) {
  const W = 1440, H = 1160;
  const o = ORDERS[0];
  const t = totals(o);

  const kv = (k, v) => F(`kv/${k}`, { dir: 'v', gap: 2, fw: true }, [T(k, { s: 11, c: C.muted }), T(v, { s: 13, w: 700 })]);

  const itemCard = (it, i) => F(`detail-item/${i + 1}`, { dir: 'v', gap: 12, fw: true, pad: 16, bg: C.alt, r: 12, stroke: C.line }, [
    F('head', { dir: 'h', gap: 12, cx: 'center', fw: true }, [
      productGlyph(it.p, 36),
      F('t', { dir: 'v', fw: true }, [T(pName(it.p), { s: 15, w: 700, f: FH }), T(`Item ${i + 1}`, { s: 12, c: C.muted })]),
      topChip(it.top, 12),
    ]),
    F('grid', { dir: 'h', gap: 8, fw: true }, [
      kv('Ukuran box', sizeLabel(it)),
      kv('Jumlah box', `${it.box} box`),
      kv('Total pcs', `${pcs(it)} pcs`),
    ]),
  ]);

  return F('Admin Order Detail / Desktop 1440', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('orders', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop(`Detail Pesanan · ${o.code}`, 'Periksa rincian produk, ukuran box, pilihan topping, jadwal pemenuhan, dan riwayat status.'),
      F('content', { dir: 'v', gap: 20, fw: true, fh: true, pad: 28 }, [
        F('top-actions', { dir: 'h', cx: 'center', fw: true }, [
          button('Kembali ke Daftar Pesanan', { kind: 'secondary', icon: 'chevL', h: 44, s: 13 }),
          spacer(),
          button('Ubah Pesanan', { kind: 'primary', icon: 'edit', h: 44, s: 14 }),
        ]),
        F('detail-grid', { dir: 'h', gap: 20, fw: true }, [
          F('left-col', { dir: 'v', gap: 20, w: 744 }, [
            card('customer-and-items', { dir: 'v', gap: 16, fw: true, pad: 24 }, [
              F('head', { dir: 'h', cx: 'center', fw: true }, [
                F('who', { dir: 'v', gap: 4 }, [
                  T(o.code, { s: 12, w: 700, c: C.muted, ls: '2%' }),
                  T(o.name, { s: 24, w: 600, f: FH }),
                  F('wa', { dir: 'h', gap: 6, cx: 'center' }, [I('wa', 16, C.muted), T(o.wa, { s: 14, c: C.muted })]),
                ]),
                spacer(),
                F('badges', { dir: 'h', gap: 8 }, [badge('status', STATUS[o.status]), badge('payment', PAY[o.pay])]),
              ]),
              F('rule', { fw: true, h: 1, bg: C.line }),
              F('items-head', { dir: 'h', cx: 'center', fw: true }, [
                T('ITEM PESANAN', { s: 12, w: 700, c: C.muted, ls: '6%' }),
                spacer(),
                T(`${t.box} box · ${t.pcs} pcs`, { s: 13, w: 700 }),
              ]),
              ...o.items.map(itemCard),
            ]),
            card('status-detail-section', { dir: 'v', gap: 16, fw: true, pad: 24 }, [
              F('head', { dir: 'h', cx: 'center', fw: true }, [
                F('title', { dir: 'h', gap: 10, cx: 'center' }, [
                  F('ic', { dir: 'h', w: 36, h: 36, mx: 'center', cx: 'center', r: 12, bg: C.tint }, [I('receipt', 18, C.primary)]),
                  F('t', { dir: 'v' }, [
                    T('Detail Status Pesanan', { s: 16, w: 600, f: FH }),
                    T('Posisi pengerjaan dan status pembayaran dikelola secara terpisah.', { s: 12, c: C.muted }),
                  ]),
                ]),
                spacer(),
                F('src', { dir: 'h', pad: [4, 10, 4, 10], bg: C.alt, r: 999, stroke: C.line }, [T(o.source, { s: 11, w: 700, c: C.muted })]),
              ]),
              F('two-cards', { dir: 'h', gap: 12, fw: true }, [
                F('st-card', { dir: 'v', gap: 8, fw: true, pad: 16, bg: C.alt, r: 12, stroke: C.line }, [
                  F('r', { dir: 'h', cx: 'center', fw: true }, [T('STATUS PESANAN', { s: 11, w: 700, c: C.muted, ls: '5%' }), spacer(), badge('status', STATUS[o.status])]),
                  T('Pesanan aktif diproses. Dapat ditandai Selesai atau Dibatalkan.', { s: 12, c: C.muted, fill: true }),
                ]),
                F('pay-card', { dir: 'v', gap: 8, fw: true, pad: 16, bg: C.alt, r: 12, stroke: C.line }, [
                  F('r', { dir: 'h', cx: 'center', fw: true }, [T('STATUS PEMBAYARAN', { s: 11, w: 700, c: C.muted, ls: '5%' }), spacer(), badge('payment', PAY[o.pay])]),
                  T('Menunggu konfirmasi pelunasan dari pelanggan.', { s: 12, c: C.muted, fill: true }),
                ]),
              ]),
              F('transition-ctrl', { dir: 'v', gap: 12, fw: true, pad: 16, bg: C.bg, r: 12, stroke: C.line }, [
                T('Kontrol Ubah Status Pesanan', { s: 13, w: 700 }),
                T('Transisi yang sah hanya dari Diproses menjadi Selesai atau Dibatalkan.', { s: 12, c: C.muted }),
                F('row', { dir: 'h', gap: 10, fw: true }, [
                  F('reason', { dir: 'h', cx: 'center', fw: true, h: 44, pad: [0, 14, 0, 14], bg: C.white, r: 12, stroke: C.line }, [
                    T('Alasan perubahan status (opsional)', { s: 13, c: C.hint }),
                  ]),
                  button('Tandai Selesai', { kind: 'green', icon: 'check', h: 44, s: 13 }),
                  button('Batalkan Pesanan', { kind: 'danger', icon: 'x', h: 44, s: 13 }),
                ]),
              ]),
              F('payment-ctrl', { dir: 'v', gap: 12, fw: true, pad: 16, bg: C.bg, r: 12, stroke: C.line }, [
                T('Kontrol Status Pembayaran', { s: 13, w: 700 }),
                T('Dikelola terpisah dari status pesanan dan tetap dapat diperbarui meski pesanan sudah Selesai atau Dibatalkan.', { s: 12, c: C.muted, fill: true }),
                F('btns', { dir: 'h', gap: 10, fw: true }, [
                  F('btn-unpaid', { dir: 'h', gap: 8, mx: 'center', cx: 'center', fw: true, h: 44, bg: C.redTint, r: 12, stroke: C.red }, [
                    E('dot', 0, 0, 8, 8, C.red), T('Tandai Belum Dibayar', { s: 13, w: 700, c: C.red }),
                  ]),
                  F('btn-paid', { dir: 'h', gap: 8, mx: 'center', cx: 'center', fw: true, h: 44, bg: C.white, r: 12, stroke: C.line }, [
                    E('dot', 0, 0, 8, 8, C.green), T('Tandai Lunas', { s: 13, w: 700, c: C.ink }),
                  ]),
                ]),
              ]),
            ]),
          ]),
          card('right-col', { dir: 'v', gap: 16, w: 372, pad: 24 }, [
            F('date-row', { dir: 'h', gap: 12, cx: 'center', fw: true }, [
              F('ic', { dir: 'h', w: 40, h: 40, mx: 'center', cx: 'center', r: 12, bg: C.tint }, [I('cal', 20, C.primary)]),
              F('t', { dir: 'v' }, [T('Tanggal pemenuhan', { s: 12, c: C.muted }), T(o.date, { s: 15, w: 700 })]),
            ]),
            F('notes', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
              T('CATATAN PESANAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
              T(o.notes, { s: 13 }),
            ]),
            F('rule', { fw: true, h: 1, bg: C.line }),
            T('RIWAYAT PERUBAHAN STATUS', { s: 12, w: 700, c: C.muted, ls: '6%' }),
            F('hist-1', { dir: 'h', gap: 12, fw: true }, [
              E('node', 0, 0, 12, 12, C.primary),
              F('t', { dir: 'v', gap: 2, fw: true }, [
                T('Dibuat · Diproses', { s: 13, w: 700 }),
                T(o.created, { s: 12, c: C.muted }),
                T('Pesanan dicatat ke sistem', { s: 12, c: C.grayText }),
              ]),
            ]),
          ]),
        ]),
      ]),
    ]),
  ]);
}
