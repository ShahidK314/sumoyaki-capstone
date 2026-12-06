import { RED_BAR, C, FH, F, T, I, R, E, spacer, SHADOW, SHADOW_LG, badge, STATUS, PAY, TOP, topChip, button, field, avatar, logoMark, logoLockup, productGlyph } from './lib.mjs';
import { ORDERS, orderCard, pName, sizeLabel, pcs } from './orders.mjs';
import { seigaiha, foodArt } from './art.mjs';

// ---------- Tambah Pesanan drawer ----------
const sectionLabel = (t) => T(t, { s: 12, w: 700, c: C.muted, upper: true, ls: '6%' });
function choice(label, on, o = {}) {
  const { fw = true, locked, dot } = o;
  return F(`choice/${label}`, { dir: 'h', gap: 8, mx: 'center', cx: 'center', h: 40, fw, pad: [0, 12, 0, 12], r: 10, bg: on ? C.tint : C.white, stroke: on ? C.primary : C.line, sw: on ? 2 : 1 }, [
    ...(dot ? [E('dot', 0, 0, 8, 8, dot)] : []),
    ...(locked ? [I('lock', 14, C.muted, 1.8)] : []),
    T(label, { s: 13, w: on ? 700 : 600, c: on ? C.primaryDark : C.ink }),
  ]);
}
function stepper(n) {
  const b = (ic, name) => F(`stepper/${name}`, { dir: 'h', w: 40, h: 40, mx: 'center', cx: 'center', bg: C.white, r: 10, stroke: C.line }, [I(ic, 18, C.ink, 2)]);
  return F('stepper', { dir: 'h', gap: 10, cx: 'center' }, [b('minus', 'minus'), F('val', { dir: 'h', w: 48, h: 40, mx: 'center', cx: 'center' }, [T(String(n), { s: 18, w: 700 })]), b('plus', 'plus')]);
}
function itemForm(i, it) {
  const tak = it.p === 'TAKOYAKI';
  return F(`item-form/${i}`, { dir: 'v', gap: 14, fw: true, pad: 16, bg: C.alt, r: 14, stroke: C.line }, [
    F('head', { dir: 'h', cx: 'center', fw: true }, [T(`Item ${i}`, { s: 15, w: 700, f: FH }), spacer(), I('x', 18, C.muted, 2)]),
    F('produk', { dir: 'v', gap: 6, fw: true }, [T('Produk', { s: 13, w: 700 }),
      F('seg', { dir: 'h', gap: 8, fw: true }, [choice('Takoyaki', tak), choice('Okonomiyaki', !tak)])]),
    F('ukuran', { dir: 'v', gap: 6, fw: true }, [T('Ukuran box (isi per box)', { s: 13, w: 700 }),
      tak ? F('seg', { dir: 'h', gap: 8, fw: true }, [5, 10, 15].map((n) => choice(`${n} pcs`, n === it.per)))
          : F('seg', { dir: 'h', gap: 8, fw: true }, [choice('1 pcs', true, { locked: true })]),
      T(tak ? 'Takoyaki: 5, 10, atau 15 pcs per box.' : 'Okonomiyaki: selalu 1 pcs per box.', { s: 12, c: C.muted })]),
    F('jumlah', { dir: 'h', gap: 12, cx: 'center', fw: true }, [
      F('l', { dir: 'v', gap: 6 }, [T('Jumlah box', { s: 13, w: 700 }), stepper(it.box)]), spacer(),
      F('tot', { dir: 'v', gap: 6, cx: 'max' }, [T('Total pcs (otomatis)', { s: 13, w: 700 }),
        F('derived', { dir: 'h', h: 40, pad: [0, 14, 0, 14], cx: 'center', gap: 6, bg: C.grayTint, r: 10 }, [T(`${pcs(it)} pcs`, { s: 15, w: 700 }), T(`= ${it.box} × ${it.per}`, { s: 12, c: C.muted })])]),
    ]),
    F('topping', { dir: 'v', gap: 6, fw: true }, [T('Pilihan topping', { s: 13, w: 700 }),
      F('seg', { dir: 'h', gap: 8, fw: true }, Object.entries(TOP).map(([k, t]) => choice(t.label, it.top === k, { dot: t.dot }))),
      T('Satu pilihan per item. Campur dicatat sebagai satu kategori.', { s: 12, c: C.muted })]),
  ]);
}
function drawerShell(title, activeTab, body, footerPrimary, H = 1240) {
  const tab = (label, icon, on) => F(`tab/${label}`, { dir: 'h', gap: 8, mx: 'center', cx: 'center', fw: true, h: 48, strokeSides: [false, false, true, false], stroke: on ? C.primary : C.line, sw: on ? 3 : 1 }, [
    I(icon, 18, on ? C.primary : C.muted, 1.9), T(label, { s: 14, w: on ? 700 : 600, c: on ? C.primaryDark : C.muted }),
  ]);
  return F('drawer/Tambah Pesanan', { dir: 'v', w: 560, h: H, x: 880, y: 0, bg: C.white, fx: SHADOW_LG, clip: true }, [
    F('head', { dir: 'h', cx: 'center', fw: true, h: 72, pad: [0, 24, 0, 24] }, [
      T('Tambah Pesanan', { s: 20, w: 600, f: FH }), spacer(),
      F('close', { dir: 'h', w: 36, h: 36, mx: 'center', cx: 'center', r: 10, bg: C.bg }, [I('x', 18, C.ink, 2)]),
    ]),
    F('tabs', { dir: 'h', fw: true, pad: [0, 24, 0, 24] }, [tab('Input Manual', 'edit', activeTab === 0), tab('Input Cepat dari Chat AI', 'spark', activeTab === 1)]),
    F('body', { dir: 'v', gap: 16, fw: true, fh: true, pad: 24, clip: true }, body),
    F('footer', { dir: 'h', gap: 12, cx: 'center', fw: true, pad: [16, 24, 24, 24], strokeSides: [true, false, false, false], stroke: C.line }, [
      button('Batal', { kind: 'secondary', h: 46, w: 110 }), button(footerPrimary, { kind: 'primary', h: 46, fw: true, icon: 'check' }),
    ]),
  ]);
}
export function drawerManual(x, y) {
  const body = [
    sectionLabel('Data pelanggan'),
    field('Nama pelanggan', 'Rina Maharani'), field('Nomor WhatsApp', '0812-0000-1201', { icon: 'wa' }),
    field('Tanggal pemenuhan', 'Sabtu, 6 Des 2026', { icon: 'cal', right: 'chev', hint: 'Hanya tanggal. Jam tidak disimpan.' }),
    F('items-head', { dir: 'h', cx: 'center', fw: true }, [sectionLabel('Item pesanan'), spacer(), T('2 item', { s: 12, c: C.muted })]),
    itemForm(1, ORDERS[0].items[0]), itemForm(2, ORDERS[0].items[1]),
    button('Tambah item', { kind: 'secondary', icon: 'plus', fw: true, h: 44 }),
    F('code-note', { dir: 'h', gap: 8, cx: 'center', fw: true }, [I('info', 16, C.muted, 1.8), T('Kode pesanan dibuat otomatis: SMY-YYYYMMDD-XXXXXX. Status awal: Diproses.', { s: 12, c: C.muted, fill: true })]),
  ];
  return F('Tambah Pesanan / Tab Input Manual', { w: 1440, h: 1560, bg: C.bg, x, y, clip: true }, [R('scrim', 0, 0, 1440, 1560, '#2B1A1099'), drawerShell('Tambah Pesanan', 0, body, 'Simpan Pesanan', 1560)]);
}
function uncertainTag(txt) {
  return F(`uncertain/${txt}`, { dir: 'h', gap: 6, cx: 'center', pad: [3, 8, 3, 8], bg: C.white, r: 6, stroke: C.mustard }, [I('alert', 13, C.mustardText, 2), T(txt, { s: 11, w: 700, c: C.mustardText, name: txt })]);
}
export function drawerAI(x, y) {
  const chat = 'Kak, mau pesen takoyaki isi 10 dua box topping octopus, sama okonomiyaki satu ya. Buat hari sabtu jam 4 sore. Atas nama Rina, wa 0812-0000-1201';
  const body = [
    sectionLabel('Tempel chat pelanggan'),
    F('textarea', { dir: 'v', gap: 8, fw: true, h: 120, pad: 14, bg: C.white, r: 12, stroke: C.line }, [T(chat, { s: 14, fill: true }), spacer()]),
    F('ai-row', { dir: 'h', cx: 'center', gap: 12, fw: true }, [T('146 / 2000 karakter', { s: 12, c: C.muted }), spacer(), button('Ekstrak dengan AI', { kind: 'primary', icon: 'spark', h: 42 })]),
    F('rule', { fw: true, h: 1, bg: C.line }),
    F('res-head', { dir: 'h', cx: 'center', gap: 10, fw: true }, [sectionLabel('Draf hasil ekstraksi'), spacer(),
      F('pill', { dir: 'h', gap: 6, cx: 'center', pad: [3, 10, 3, 10], bg: C.tint, r: 999 }, [I('spark', 13, C.primaryDark, 2), T('Belum disimpan', { s: 11, w: 700, c: C.primaryDark })])]),
    F('banner', { dir: 'v', gap: 10, fw: true, pad: 14, bg: C.mustardTint, r: 12, stroke: C.mustard }, [
      F('b-head', { dir: 'h', gap: 8, cx: 'center' }, [I('alert', 18, C.mustardText, 2), T('3 field perlu Anda periksa', { s: 14, w: 700, c: C.mustardText })]),
      T('AI tidak menebak informasi yang tidak ada di chat. Periksa field bertanda kuning sebelum menyimpan.', { s: 12, c: C.mustardText, fill: true }),
      F('tags', { dir: 'h', gap: 6, wrap: true, fw: true }, [uncertainTag('fulfillment_date'), uncertainTag('items[1].topping_option'), uncertainTag('fulfillment_time')]),
    ]),
    field('Nama pelanggan', 'Rina', { hint: 'Terdeteksi dari chat' }),
    field('Nomor WhatsApp', '0812-0000-1201', { icon: 'wa' }),
    field('Tanggal pemenuhan', 'Sabtu (6 Des 2026?)', { icon: 'cal', right: 'chev', warn: true, hint: 'Ragu: chat hanya menyebut "hari sabtu". Pastikan tanggalnya.' }),
    F('time-note', { dir: 'h', gap: 8, cx: 'center', fw: true, pad: 12, bg: C.alt, r: 10, stroke: C.line }, [I('clock', 16, C.muted, 1.8),
      T('Chat menyebut "jam 4 sore". Jam tidak disimpan; hanya tanggal yang dicatat.', { s: 12, c: C.muted, fill: true })]),
    sectionLabel('Item terdeteksi'),
    F('draft-item/1', { dir: 'h', gap: 10, cx: 'center', fw: true, pad: 12, bg: C.white, r: 12, stroke: C.line }, [
      productGlyph('TAKOYAKI', 36), F('t', { dir: 'v', fw: true }, [T('Takoyaki · 10 pcs × 2 box', { s: 14, w: 700 }), T('20 pcs', { s: 12, c: C.muted })]), topChip('OCTOPUS')]),
    F('draft-item/2', { dir: 'v', gap: 10, fw: true, pad: 12, bg: '#FFF8E1', r: 12, stroke: C.mustard, sw: 1.5 }, [
      F('r', { dir: 'h', gap: 10, cx: 'center', fw: true }, [productGlyph('OKONOMIYAKI', 36), F('t', { dir: 'v', fw: true }, [T('Okonomiyaki · 1 pcs × 1 box', { s: 14, w: 700 }), T('1 pcs', { s: 12, c: C.muted })]), uncertainTag('perlu dicek')]),
      F('seg', { dir: 'h', gap: 8, fw: true }, Object.values(TOP).map((t) => choice(t.label, false, { dot: t.dot }))),
      T('Topping tidak disebut di chat. Pilih salah satu.', { s: 12, c: C.mustardText }),
    ]),
  ];
  return F('Tambah Pesanan / Tab Input Cepat Chat AI', { w: 1440, h: 1400, bg: C.bg, x, y, clip: true }, [R('scrim', 0, 0, 1440, 1400, '#2B1A1099'), drawerShell('Tambah Pesanan', 1, body, 'Konfirmasi & Simpan', 1400)]);
}

// ---------- Landing ----------
function stepRow(label, on, done) {
  return F(`step/${label}`, { dir: 'h', gap: 12, cx: 'center', fw: true }, [
    F('dot', { dir: 'h', w: 24, h: 24, mx: 'center', cx: 'center', r: 12, bg: done ? C.green : on ? C.mustard : C.white, stroke: done || on ? null : C.line }, done ? [I('check', 14, C.white, 2.4)] : []),
    T(label, { s: 14, w: on || done ? 700 : 600, c: on || done ? C.ink : C.muted }),
  ]);
}

function trackShortcut(s = 13, h = 40) {
  return F('nav-cta/Lacak Pesanan', { dir: 'h', gap: 8, cx: 'center', h, pad: [0, 14, 0, 14], bg: C.brandDark, r: 10, stroke: C.gold }, [
    I('receipt', 16, C.gold, 2),
    T('Lacak Pesanan', { s, w: 700, c: C.gold }),
  ]);
}

function floatingOrderCard(o, w, x, y, compact = false) {
  const pad = compact ? 12 : 16;
  return F(`floating-order/${o.code}`, { dir: 'v', gap: compact ? 8 : 10, w, x, y, pad, bg: C.white, r: 16, stroke: C.line, fx: [{ type: 'dropShadow', color: '#2B1A1038', offset: [0, 10], radius: 24 }] }, [
    F('top', { dir: 'h', cx: 'center', fw: true }, [
      T(o.code, { s: 11, w: 700, c: C.muted, ls: '2%' }), spacer(), badge('status', STATUS[o.status], 11),
    ]),
    ...o.items.map((it, i) => F(`item/${i + 1}`, { dir: 'h', gap: 10, cx: 'center', fw: true }, [
      productGlyph(it.p, compact ? 28 : 32),
      F('t', { dir: 'v', fw: true }, [
        T(pName(it.p), { s: compact ? 12 : 13, w: 700 }),
        T(it.p === 'TAKOYAKI' ? `${it.per} pcs × ${it.box} box` : `${it.per} pcs`, { s: 11, c: C.muted }),
      ]),
      topChip(it.top, 11),
    ])),
  ]);
}

function heroVisualDesktop() {
  const art = foodArt(0.84);
  art.x = 104; art.y = 32;
  return F('visual/Hero Kuliner Sumoyaki', { w: 536, h: 530, bg: C.brand, r: 28, clip: true, stroke: C.brandDark }, [
    seigaiha('seigaiha-waves', 536, 210, 38, C.brand, C.brandDark, 0, 320),
    E('gold-glow', 164, 34, 288, 288, '#F9CB4B26'),
    E('gold-ring', 178, 48, 260, 260, '#F9CB4B', { stroke: '#FFF3D6', strokeWeight: 3 }),
    E('gold-inner', 194, 64, 228, 228, '#FCE08B'),
    art,
    floatingOrderCard(ORDERS[0], 348, 24, 318, false),
  ]);
}

function heroVisualMobile() {
  const art = foodArt(0.58);
  art.x = 64; art.y = 18;
  return F('visual/Hero Kuliner Mobile', { w: 350, h: 386, bg: C.brand, r: 22, clip: true, stroke: C.brandDark }, [
    seigaiha('seigaiha-waves', 350, 150, 30, C.brand, C.brandDark, 0, 236),
    E('gold-ring', 96, 20, 190, 190, '#F9CB4B', { stroke: '#FFF3D6', strokeWeight: 2.5 }),
    E('gold-inner', 108, 32, 166, 166, '#FCE08B'),
    art,
    floatingOrderCard(ORDERS[0], 314, 18, 212, true),
  ]);
}

function featureCard(icon, title, desc, fw = true) {
  return F(`feature/${title}`, { dir: 'h', gap: 14, cx: 'center', fw, pad: 18, bg: C.white, r: 16, stroke: C.line }, [
    F('ic', { dir: 'h', w: 44, h: 44, mx: 'center', cx: 'center', r: 12, bg: C.tint }, [I(icon, 22, C.primary, 1.9)]),
    F('txt', { dir: 'v', gap: 2, fw: true }, [
      T(title, { s: 15, w: 600, f: FH, fill: true }),
      T(desc, { s: 13, c: C.muted, fill: true }),
    ]),
  ]);
}

export function landingDesktop(x, y) {
  return F('Landing / Desktop 1440', { dir: 'v', w: 1440, h: 940, bg: C.bg, x, y, clip: true }, [
    F('header', { dir: 'h', cx: 'center', fw: true, h: 80, pad: [0, 72, 0, 72], ...RED_BAR() }, [
      logoLockup(40, 22, C.gold), spacer(), trackShortcut(14, 42),
    ]),
    F('hero', { dir: 'h', gap: 56, cx: 'center', fw: true, pad: [36, 72, 28, 72] }, [
      F('copy', { dir: 'v', gap: 22, fw: true }, [
        F('eyebrow', { dir: 'h', pad: [5, 14, 5, 14], bg: C.tint, r: 999 }, [T('Takoyaki & Okonomiyaki', { s: 13, w: 700, c: C.primaryDark })]),
        T('Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai.', { s: 52, w: 600, f: FH, lh: '112%', fill: true, c: C.ink }),
        T('Admin mencatat produk, topping, dan jadwal pesanan di satu tempat. Pelanggan cukup memasukkan kode pesanan untuk melihat statusnya.', { s: 17, c: C.muted, fill: true, lh: '150%' }),
        F('cta', { dir: 'h', gap: 14 }, [
          button('Login Admin', { kind: 'primary', h: 54, s: 16, icon: 'lock', name: 'button/Login Admin' }),
          button('Masuk sebagai Pelanggan', { kind: 'secondary', h: 54, s: 16, icon: 'user', name: 'button/Masuk sebagai Pelanggan' }),
        ]),
      ]),
      heroVisualDesktop(),
    ]),
    F('features-row', { dir: 'h', gap: 20, fw: true, pad: [0, 72, 24, 72] }, [
      featureCard('spark', 'Input Cepat Chat AI', 'Ekstrak pesanan dari chat WhatsApp'),
      featureCard('dash', 'Rekap Produksi Rapi', 'Pantau porsi Takoyaki & Okonomiyaki'),
      featureCard('receipt', 'Lacak Status Pelanggan', 'Cek progres baca-saja via kode pesanan'),
    ]),
    F('foot', { dir: 'h', fw: true, pad: [0, 72, 24, 72] }, [T('Aplikasi pencatatan pesanan UMKM Sumoyaki', { s: 12, c: C.muted })]),
  ]);
}

export function landingMobile(x, y) {
  return F('Landing / Mobile 390', { dir: 'v', w: 390, h: 1210, bg: C.bg, x, y, clip: true }, [
    F('header', { dir: 'h', cx: 'center', fw: true, h: 68, pad: [0, 16, 0, 16], ...RED_BAR() }, [
      logoLockup(32, 18, C.gold), spacer(), trackShortcut(12, 36),
    ]),
    F('hero', { dir: 'v', gap: 16, fw: true, pad: [20, 20, 28, 20] }, [
      F('eyebrow', { dir: 'h', pad: [4, 12, 4, 12], bg: C.tint, r: 999 }, [T('Takoyaki & Okonomiyaki', { s: 12, w: 700, c: C.primaryDark })]),
      T('Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai.', { s: 30, w: 600, f: FH, lh: '115%', fill: true }),
      T('Admin mencatat produk, topping, dan jadwal pesanan di satu tempat. Pelanggan melihat statusnya dengan kode pesanan.', { s: 14, c: C.muted, fill: true, lh: '150%' }),
      button('Login Admin', { kind: 'primary', h: 50, s: 15, icon: 'lock', fw: true, name: 'button/Login Admin' }),
      button('Masuk sebagai Pelanggan', { kind: 'secondary', h: 50, s: 15, icon: 'user', fw: true, name: 'button/Masuk sebagai Pelanggan' }),
      heroVisualMobile(),
      F('features', { dir: 'v', gap: 12, fw: true }, [
        featureCard('spark', 'Input Cepat Chat AI', 'Ekstrak pesanan dari chat WhatsApp'),
        featureCard('dash', 'Rekap Produksi Rapi', 'Pantau porsi Takoyaki & Okonomiyaki'),
        featureCard('receipt', 'Lacak Status Pelanggan', 'Cek progres baca-saja via kode pesanan'),
      ]),
    ]),
  ]);
}

// ---------- Login Admin ----------
function loginBrandPill(label) {
  return F(`pill/${label}`, { dir: 'h', gap: 6, cx: 'center', pad: [5, 12, 5, 12], bg: C.brandDark, r: 999, stroke: C.gold }, [
    E('dot', 0, 0, 6, 6, C.gold),
    T(label, { s: 12, w: 700, c: C.gold }),
  ]);
}

export function loginDesktop(x, y, error = false) {
  const art = foodArt(0.68);
  art.x = 138; art.y = 176;
  const form = F('form-card', { dir: 'v', gap: 18, w: 460, pad: 36, bg: C.white, r: 16, stroke: C.line, fx: SHADOW }, [
    T('Login Admin', { s: 30, w: 600, f: FH }),
    T('Masuk dengan akun Admin Sumoyaki.', { s: 15, c: C.muted }),
    ...(error ? [F('error', { dir: 'h', gap: 10, cx: 'center', fw: true, pad: 12, bg: C.redTint, r: 10, stroke: C.redLine }, [I('alert', 18, C.red, 2), T('Username atau kata sandi salah.', { s: 13, w: 700, c: C.red, fill: true })])] : []),
    field('Username', 'admin', { icon: 'user', err: error }),
    field('Kata sandi', '••••••••••', { icon: 'lock', right: 'eye', err: error }),
    button('Masuk', { kind: 'primary', h: 50, s: 15, fw: true, name: 'button/Masuk' }),
    F('back', { dir: 'h', gap: 6, cx: 'center', mx: 'center', fw: true }, [I('chevL', 16, C.primaryDark, 2), T('Kembali ke beranda', { s: 14, w: 700, c: C.primaryDark })]),
  ]);
  return F(`Login Admin / Desktop 1440${error ? ' - Error' : ''}`, { dir: 'h', w: 1440, h: 900, bg: C.bg, x, y, clip: true }, [
    F('left', { w: 600, h: 900, bg: C.brand, clip: true }, [
      seigaiha('seigaiha-bg', 600, 900, 46, C.brand, C.brandDark, 0, 0),
      E('frame-glow', 140, 146, 320, 320, '#8F241AA6'),
      E('frame-ring', 160, 166, 280, 280, C.brandDark, { stroke: C.gold, strokeWeight: 3 }),
      E('frame-accent', 178, 184, 244, 244, '#F9CB4B29', { stroke: '#F9CB4B80', strokeWeight: 1.5 }),
      art,
      F('mark', { dir: 'h', gap: 10, cx: 'center', x: 56, y: 48 }, [logoMark(44), T('Sumoyaki', { s: 22, w: 700, f: FH, c: C.gold })]),
      F('copy', { dir: 'v', gap: 16, w: 488, x: 56, y: 544 }, [
        F('pills', { dir: 'h', gap: 8, wrap: true, fw: true }, [
          loginBrandPill('Ekstraksi Chat AI'),
          loginBrandPill('Kontrol Status'),
          loginBrandPill('Rekap Permintaan'),
        ]),
        T('Kelola pesanan tanpa tercecer di chat.', { s: 34, w: 600, f: FH, c: C.white, fill: true, lh: '120%' }),
        T('Masuk untuk mencatat pesanan, memantau status, dan melihat rekap permintaan.', { s: 15, c: '#FFE9D9', fill: true, lh: '150%' }),
      ]),
    ]),
    F('right', { dir: 'h', fw: true, fh: true, mx: 'center', cx: 'center' }, [form]),
  ]);
}

export function loginMobile(x, y) {
  return F('Login Admin / Mobile 390', { dir: 'v', w: 390, h: 844, bg: C.bg, x, y, clip: true }, [
    F('header', { dir: 'h', cx: 'center', fw: true, h: 68, pad: [0, 20, 0, 20], ...RED_BAR() }, [logoLockup(34, 19, C.gold)]),
    F('body', { dir: 'v', fw: true, fh: true, mx: 'center', pad: [28, 20, 28, 20] }, [
      F('form-card', { dir: 'v', gap: 18, fw: true, pad: 24, bg: C.white, r: 16, stroke: C.line, fx: SHADOW }, [
        T('Login Admin', { s: 26, w: 600, f: FH }),
        T('Masuk dengan akun Admin Sumoyaki.', { s: 14, c: C.muted, fill: true }),
        field('Username', 'admin', { icon: 'user' }),
        field('Kata sandi', '••••••••••', { icon: 'lock', right: 'eye' }),
        button('Masuk', { kind: 'primary', h: 50, s: 15, fw: true, name: 'button/Masuk' }),
        F('back', { dir: 'h', gap: 6, cx: 'center', mx: 'center', fw: true }, [I('chevL', 16, C.primaryDark, 2), T('Kembali ke beranda', { s: 14, w: 700, c: C.primaryDark })]),
      ]),
    ]),
  ]);
}

// ---------- Customer Viewer ----------
const custHeader = (w, pad) => F('header', { dir: 'h', cx: 'center', fw: true, h: 76, pad: [0, pad, 0, pad], ...RED_BAR() }, [
  logoLockup(36, 19, C.gold), spacer(), T('Mode pelanggan · baca-saja', { s: 12, w: 700, c: C.gold }),
]);
export function customerVerify(x, y, state = 'default') {
  const msg = state === 'error' ? 'Kode pesanan atau nomor WhatsApp tidak cocok. Periksa kembali.'
    : state === 'limit' ? 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.' : null;
  const err = state === 'error';
  const form = F('verify-card', { dir: 'v', gap: 18, w: 480, pad: 32, bg: C.white, r: 20, stroke: C.line }, [
    F('ic', { dir: 'h', w: 48, h: 48, mx: 'center', cx: 'center', r: 14, bg: C.tint }, [I('receipt', 24, C.primary, 1.9)]),
    T('Lacak Pesanan', { s: 28, w: 600, f: FH }),
    T('Masukkan kode pesanan dan nomor WhatsApp yang Anda gunakan saat memesan.', { s: 15, c: C.muted, fill: true, lh: '150%' }),
    ...(msg ? [F('error', { dir: 'h', gap: 10, cx: 'center', fw: true, pad: 12, bg: C.redTint, r: 10, stroke: C.redLine }, [I('alert', 18, C.red, 2), T(msg, { s: 13, w: 700, c: C.red, fill: true })])] : []),
    field('Kode pesanan', err ? 'SMY-20261206-K3M9QZ' : 'SMY-YYYYMMDD-XXXXXX', { icon: 'receipt', placeholder: !err, err }),
    field('Nomor WhatsApp', err ? '0812-0000-9999' : '08xx-xxxx-xxxx', { icon: 'wa', placeholder: !err, err }),
    button('Lacak Pesanan', { kind: state === 'limit' ? 'disabled' : 'primary', h: 50, s: 15, fw: true, name: 'button/Lacak Pesanan' }),
    F('note', { dir: 'h', gap: 8, cx: 'center', fw: true }, [I('lock', 14, C.muted, 1.8), T('Halaman ini hanya untuk melihat pesanan. Tidak ada data yang dapat diubah.', { s: 12, c: C.muted, fill: true })]),
  ]);
  const suffix = { default: '', error: ' - Verifikasi Gagal (401)', limit: ' - Rate Limit (429)' }[state];
  return F(`Customer / Verifikasi Desktop 1440${suffix}`, { dir: 'v', w: 1440, h: 900, bg: C.bg, x, y, clip: true }, [
    custHeader(1440, 72), F('center', { dir: 'h', fw: true, fh: true, mx: 'center', cx: 'center' }, [form]),
  ]);
}
function resultCard(o, w) {
  const itemRow = (it, i) => F(`item/${i + 1}`, { dir: 'h', gap: 12, cx: 'center', fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
    productGlyph(it.p, 40),
    F('t', { dir: 'v', fw: true }, [T(pName(it.p), { s: 15, w: 700, f: FH }), T(`${sizeLabel(it)} · ${it.box} box · ${pcs(it)} pcs`, { s: 13, c: C.muted, fill: true })]),
    topChip(it.top),
  ]);
  return F('result-card', { dir: 'v', gap: 18, w, pad: w > 500 ? 32 : 20, bg: C.white, r: 20, stroke: C.line }, [
    F('top', { dir: 'v', gap: 6, fw: true }, [T('Kode pesanan', { s: 12, w: 700, c: C.muted, upper: true, ls: '6%' }), T(o.code, { s: 22, w: 600, f: FH })]),
    F('badges', { dir: 'h', gap: 8, wrap: true, fw: true }, [badge('status', STATUS[o.status], 13), badge('payment', PAY[o.pay], 13)]),
    F('rule', { fw: true, h: 1, bg: C.line }),
    T('Item pesanan', { s: 12, w: 700, c: C.muted, upper: true, ls: '6%' }),
    F('items', { dir: 'v', gap: 10, fw: true }, o.items.map(itemRow)),
    F('date', { dir: 'h', gap: 12, cx: 'center', fw: true, pad: 14, bg: C.white, r: 12, stroke: C.line }, [I('cal', 20, C.primary, 1.9), F('t', { dir: 'v' }, [T('Tanggal pemenuhan', { s: 12, c: C.muted }), T(o.date, { s: 15, w: 700 })])]),
    F('progress', { dir: 'v', gap: 10, fw: true }, [T('Perkembangan pesanan', { s: 12, w: 700, c: C.muted, upper: true, ls: '6%' }), stepRow('Pesanan dicatat', false, true), stepRow('Sedang diproses', true, false), stepRow('Selesai', false, false)]),
    F('readonly', { dir: 'h', gap: 8, cx: 'center', fw: true, pad: 12, bg: C.grayTint, r: 10 }, [I('lock', 16, C.grayText, 1.8), T('Tampilan baca-saja. Hubungi Sumoyaki bila ada perubahan.', { s: 12, c: C.grayText, fill: true })]),
  ]);
}
export function customerResult(x, y) {
  return F('Customer / Hasil Desktop 1440', { dir: 'v', w: 1440, h: 1000, bg: C.bg, x, y, clip: true }, [
    custHeader(1440, 72),
    F('center', { dir: 'v', gap: 16, fw: true, fh: true, cx: 'center', pad: [40, 0, 0, 0] }, [
      F('back', { dir: 'h', gap: 6, cx: 'center', w: 640 }, [I('chevL', 16, C.primaryDark, 2), T('Cari pesanan lain', { s: 14, w: 700, c: C.primaryDark })]),
      resultCard(ORDERS[0], 640),
    ]),
  ]);
}
export function customerVerifyMobile(x, y) {
  return F('Customer / Verifikasi Mobile 390', { dir: 'v', w: 390, h: 844, bg: C.bg, x, y, clip: true }, [
    F('header', { dir: 'h', cx: 'center', fw: true, h: 64, pad: [0, 16, 0, 16], ...RED_BAR() }, [logoLockup(30, 17, C.gold)]),
    F('body', { dir: 'v', gap: 16, fw: true, pad: 20 }, [
      F('ic', { dir: 'h', w: 44, h: 44, mx: 'center', cx: 'center', r: 14, bg: C.tint }, [I('receipt', 22, C.primary, 1.9)]),
      T('Lacak Pesanan', { s: 26, w: 600, f: FH }),
      T('Masukkan kode pesanan dan nomor WhatsApp yang Anda gunakan saat memesan.', { s: 14, c: C.muted, fill: true, lh: '150%' }),
      field('Kode pesanan', 'SMY-YYYYMMDD-XXXXXX', { icon: 'receipt', placeholder: true }),
      field('Nomor WhatsApp', '08xx-xxxx-xxxx', { icon: 'wa', placeholder: true }),
      button('Lacak Pesanan', { kind: 'primary', h: 50, s: 15, fw: true }),
      F('note', { dir: 'h', gap: 8, cx: 'center', fw: true }, [I('lock', 14, C.muted, 1.8), T('Hanya untuk melihat pesanan (baca-saja).', { s: 12, c: C.muted, fill: true })]),
    ]),
  ]);
}
export function customerResultMobile(x, y) {
  return F('Customer / Hasil Mobile 390', { dir: 'v', w: 390, h: 900, bg: C.bg, x, y, clip: true }, [
    F('header', { dir: 'h', cx: 'center', fw: true, h: 64, pad: [0, 16, 0, 16], ...RED_BAR() }, [logoLockup(30, 17, C.gold)]),
    F('body', { dir: 'v', gap: 14, fw: true, pad: 16 }, [
      F('back', { dir: 'h', gap: 6, cx: 'center' }, [I('chevL', 16, C.primaryDark, 2), T('Cari pesanan lain', { s: 14, w: 700, c: C.primaryDark })]),
      resultCard(ORDERS[0], 358),
    ]),
  ]);
}
