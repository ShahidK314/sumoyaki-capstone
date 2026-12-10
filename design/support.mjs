import {
  C, FH, F, T, I, R, E, spacer, SHADOW, SHADOW_LG, badge, STATUS, PAY, TOP, topChip,
  button, field, card, sidebar, adminHeaderDesktop, publicHeader, publicFooter, productGlyph,
} from './lib.mjs';
import { ORDERS, pName, pcs } from './orders.mjs';
import { seigaiha, foodArt } from './art.mjs';

const sectionLabel = (t) => T(t, { s: 12, w: 700, c: C.muted, upper: true, ls: '6%' });

function choice(label, on, o = {}) {
  const { fw = true, locked, dot } = o;
  return F(`choice/${label}`, {
    dir: 'h', gap: 8, mx: 'center', cx: 'center', h: 44, fw, pad: [0, 12, 0, 12], r: 12,
    bg: on ? C.tint : C.white, stroke: on ? C.primary : C.line, sw: on ? 2 : 1,
  }, [
    ...(dot ? [E('dot', 0, 0, 10, 10, dot)] : []),
    ...(locked ? [I('lock', 15, C.primaryDark, 1.9)] : []),
    T(label, { s: 13, w: on ? 700 : 600, c: on ? C.primaryDark : C.ink }),
  ]);
}

function stepper(n) {
  const b = (ic, name) => F(`stepper/${name}`, {
    dir: 'h', w: 44, h: 44, mx: 'center', cx: 'center', bg: C.white, r: 12, stroke: C.line,
  }, [I(ic, 18, C.ink, 2)]);
  const valBox = F('val', {
    dir: 'h', w: 80, h: 44, mx: 'center', cx: 'center', bg: C.white, r: 12, stroke: C.line,
  }, [T(String(n), { s: 16, w: 700 })]);
  return F('stepper', { dir: 'h', gap: 10, cx: 'center' }, [b('minus', 'minus'), valBox, b('plus', 'plus')]);
}

function itemFormRow(idx, it, removable = false) {
  const tak = it.p === 'TAKOYAKI';
  const topLabel = TOP[it.top]?.label || 'Octopus';
  return F(`order-item-row-${idx - 1}`, { dir: 'v', gap: 16, fw: true, pad: 20, bg: C.alt, r: 14, stroke: C.line }, [
    F('head', { dir: 'h', gap: 10, cx: 'center', fw: true }, [
      productGlyph(it.p, 36),
      F('txt', { dir: 'v', fw: true }, [
        T(`Item ${idx}`, { s: 15, w: 600, f: FH }),
        T(`${pName(it.p)} · ${it.per} pcs/box · ${topLabel}`, { s: 12, c: C.muted }),
      ]),
      ...(removable
        ? [F('btn/Hapus', { dir: 'h', gap: 6, cx: 'center', h: 40, pad: [0, 12, 0, 12], bg: C.white, r: 12, stroke: C.redLine }, [
            I('x', 14, C.red, 2), T('Hapus', { s: 12, w: 700, c: C.red }),
          ])]
        : []),
    ]),
    F('produk', { dir: 'v', gap: 6, fw: true }, [
      T('Produk *', { s: 13, w: 700 }),
      F('seg', { dir: 'h', gap: 10, fw: true }, [choice('Takoyaki', tak), choice('Okonomiyaki', !tak)]),
    ]),
    F('ukuran', { dir: 'v', gap: 6, fw: true }, [
      T('Ukuran box (isi per box) *', { s: 13, w: 700 }),
      tak ? F('seg', { dir: 'h', gap: 10, fw: true }, [5, 10, 15].map((n) => choice(`${n} pcs`, n === it.per)))
          : F('seg', { dir: 'h', gap: 10, fw: true }, [choice('1 pcs', true, { locked: true })]),
      T(tak ? 'Takoyaki: 5, 10, atau 15 pcs per box.' : 'Okonomiyaki: selalu 1 pcs per box.', { s: 12, c: C.muted }),
    ]),
    F('jumlah', { dir: 'h', gap: 16, cx: 'center', fw: true }, [
      F('l', { dir: 'v', gap: 6 }, [T('Jumlah box *', { s: 13, w: 700 }), stepper(it.box)]),
      spacer(),
      F('tot', { dir: 'v', gap: 6, cx: 'max' }, [
        T('Total pcs (otomatis)', { s: 13, w: 700 }),
        F('derived', { dir: 'h', h: 44, pad: [0, 14, 0, 14], cx: 'center', gap: 8, bg: C.grayTint, r: 12 }, [
          T(`${pcs(it)} pcs`, { s: 15, w: 700 }),
          T(`= ${it.box} × ${it.per}`, { s: 12, c: C.muted }),
        ]),
      ]),
    ]),
    F('topping', { dir: 'v', gap: 6, fw: true }, [
      T('Pilihan topping *', { s: 13, w: 700 }),
      F('seg', { dir: 'h', gap: 10, fw: true }, Object.entries(TOP).map(([k, t]) => choice(t.label, it.top === k, { dot: t.dot }))),
      T('Satu pilihan per baris item. Campur adalah kombinasi acak yang dicatat sebagai satu pilihan utuh tanpa merinci jumlah tiap komponen.', { s: 12, c: C.muted, fill: true }),
    ]),
    F('item-summary-bar', { dir: 'h', cx: 'center', fw: true, pad: [10, 14, 10, 14], bg: C.white, r: 12, stroke: C.line }, [
      T(`${pName(it.p)} · Box isi ${it.per} pcs · ${it.box} box (${pcs(it)} pcs)`, { s: 13, w: 600 }),
      spacer(),
      topChip(it.top, 12),
    ]),
  ]);
}

// ---------- 04a: Catat Pesanan (/admin/orders/new) 1:1 with CreateOrderPage.jsx ----------
export function createOrderDesktop(x, y) {
  const W = 1440, H = 1460;
  const contentW = W - 248 - 56; // 1136
  const formW = contentW - 340 - 24; // 772
  const sampleItem = { p: 'TAKOYAKI', per: 10, box: 1, top: 'OCTOPUS' };

  const formCard = card('create-order-form', { dir: 'v', w: formW, clip: true }, [
    F('form-header', { dir: 'v', gap: 16, fw: true, pad: [20, 28, 0, 28], strokeSides: [false, false, true, false], stroke: C.line }, [
      F('top', { dir: 'h', cx: 'center', gap: 16, fw: true }, [
        F('t', { dir: 'v', gap: 2, fw: true }, [
          T('Tambah Pesanan Baru', { s: 20, w: 600, f: FH }),
          T('Catat identitas pelanggan, jadwal pemenuhan, serta item pesanan.', { s: 13, c: C.muted }),
        ]),
        F('badges', { dir: 'h', gap: 8 }, [
          badge('status', { ...STATUS.DIPROSES, label: 'Status Awal: Diproses' }),
          badge('payment', PAY.BELUM_DIBAYAR),
        ]),
      ]),
      F('mode-tabs', { dir: 'h', w: 380 }, [
        F('tab/Input Manual', { dir: 'h', gap: 8, mx: 'center', cx: 'center', fw: true, h: 46, strokeSides: [false, false, true, false], stroke: C.primary, sw: 3 }, [
          I('edit', 18, C.primary, 2), T('Input Manual', { s: 14, w: 700, c: C.primaryDark }),
        ]),
        F('tab/Input Chat AI', { dir: 'h', gap: 8, mx: 'center', cx: 'center', fw: true, h: 46, strokeSides: [false, false, true, false], stroke: C.line }, [
          I('spark', 17, C.muted, 1.9), T('Input Chat AI', { s: 14, w: 600, c: C.muted }),
        ]),
      ]),
    ]),
    F('form-body', { dir: 'v', gap: 24, fw: true, pad: 28 }, [
      F('sec-pelanggan', { dir: 'v', gap: 14, fw: true }, [
        F('h', { dir: 'h', cx: 'center', fw: true }, [
          sectionLabel('DATA PELANGGAN'),
          spacer(),
          T('Digunakan untuk identitas & pelacakan pesanan', { s: 12, c: C.muted }),
        ]),
        F('grid', { dir: 'h', gap: 16, fw: true }, [
          field('Nama pelanggan *', 'Contoh: Ibu Rina', { icon: 'user', placeholder: true, h: 44, hint: 'Nama pemesan sesuai percakapan atau buku pesanan.' }),
          field('Nomor WhatsApp *', '08xx-xxxx-xxxx', { icon: 'wa', placeholder: true, h: 44, hint: 'Otomatis dinormalisasi ke format +62 untuk verifikasi pelacakan.' }),
        ]),
      ]),
      F('rule-1', { fw: true, h: 1, bg: C.line }),
      F('sec-jadwal', { dir: 'v', gap: 14, fw: true }, [
        F('h', { dir: 'h', cx: 'center', fw: true }, [
          sectionLabel('JADWAL PEMENUHAN & CATATAN'),
          spacer(),
          T('Zona waktu: Asia/Jakarta (WIB)', { s: 12, c: C.muted }),
        ]),
        F('grid', { dir: 'h', gap: 16, fw: true }, [
          field('Tanggal pemenuhan *', 'dd/mm/yyyy', { icon: 'cal', right: 'cal', placeholder: true, h: 44, hint: 'Format tampilan DD/MM/YYYY (Asia/Jakarta). Hanya tanggal yang disimpan; tidak ada kolom jam.' }),
          field('Catatan pesanan (opsional)', 'Catatan tambahan pengantaran atau kemasan', { placeholder: true, h: 44, hint: 'Opsional untuk keterangan umum pesanan (bukan rincian komponen topping).' }),
        ]),
      ]),
      F('rule-2', { fw: true, h: 1, bg: C.line }),
      F('sec-items', { dir: 'v', gap: 14, fw: true }, [
        F('h', { dir: 'h', cx: 'center', fw: true }, [
          sectionLabel('ITEM PESANAN'),
          spacer(),
          T('1 baris item · 1 box · 10 pcs', { s: 12, w: 700, c: C.muted }),
        ]),
        itemFormRow(1, sampleItem),
        button('Tambah Baris Item', { kind: 'secondary', icon: 'plus', fw: true, h: 44 }),
      ]),
      F('code-info', { dir: 'h', gap: 10, cx: 'center', fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
        I('info', 17, C.primary, 1.9),
        T('Kode pesanan unik (SMY-YYYYMMDD-XXXXXX) dibuat otomatis setelah pesanan berhasil disimpan. Satu transaksi dapat memuat beberapa kombinasi produk, ukuran box, dan topping.', { s: 12, c: C.muted, fill: true }),
      ]),
      F('footer-actions', { dir: 'h', gap: 12, mx: 'max', cx: 'center', fw: true, pad: [16, 0, 0, 0], strokeSides: [true, false, false, false], stroke: C.line }, [
        button('Reset Formulir', { kind: 'secondary', h: 46 }),
        button('Simpan Pesanan', { kind: 'primary', icon: 'check', h: 46 }),
      ]),
    ]),
  ]);

  const previewCard = card('order-summary-preview', { dir: 'v', gap: 16, w: 340, pad: 20 }, [
    F('top', { dir: 'h', cx: 'center', fw: true }, [
      F('t', { dir: 'v', gap: 2 }, [
        T('PRATINJAU RINGKASAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
        T('Draf Pesanan Baru', { s: 17, w: 600, f: FH }),
      ]),
      spacer(),
      F('draft-pill', { dir: 'h', pad: [4, 10, 4, 10], bg: C.alt, r: 999, stroke: C.line }, [T('Belum disimpan', { s: 11, w: 700, c: C.muted })]),
    ]),
    F('badges', { dir: 'h', gap: 8 }, [badge('status', STATUS.DIPROSES, 11), badge('payment', PAY.BELUM_DIBAYAR, 11)]),
    F('customer-box', { dir: 'v', gap: 8, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
      F('r1', { dir: 'h', gap: 8, cx: 'center' }, [I('user', 15, C.muted), T('Nama pelanggan belum diisi', { s: 13, w: 700 })]),
      F('r2', { dir: 'h', gap: 8, cx: 'center' }, [I('wa', 15, C.muted), T('Nomor WhatsApp belum diisi', { s: 13, c: C.muted })]),
      F('r3', { dir: 'h', gap: 8, cx: 'center' }, [I('cal', 15, C.muted), T('Belum dipilih', { s: 13, c: C.muted })]),
    ]),
    F('items-head', { dir: 'h', cx: 'center', fw: true }, [
      T('ITEM PESANAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
      spacer(),
      T('1 BOX · 10 PCS', { s: 11, w: 700, c: C.muted, ls: '6%' }),
    ]),
    F('preview-item', { dir: 'h', gap: 10, cx: 'center', fw: true, pad: 12, bg: C.white, r: 12, stroke: C.line }, [
      productGlyph('TAKOYAKI', 32),
      F('t', { dir: 'v', fw: true }, [
        T('Takoyaki', { s: 13, w: 700 }),
        T('Box isi 10 pcs · 1 box · 10 pcs', { s: 12, c: C.muted, fill: true }),
      ]),
      topChip('OCTOPUS', 11),
    ]),
  ]);

  return F('Catat Pesanan / Desktop 1440 (Input Manual)', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('new', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop('Catat Pesanan', 'Formulir pencatatan pesanan manual terpadu untuk Takoyaki dan Okonomiyaki'),
      F('content', { dir: 'h', gap: 24, fw: true, fh: true, pad: 28 }, [
        formCard,
        previewCard,
      ]),
    ]),
  ]);
}

// ---------- 04b: Input Cepat Chat AI (/admin/ai-extract) 1:1 with AiExtractPage.jsx ----------
export function aiExtractDesktop(x, y) {
  const W = 1440, H = 1220;
  const contentW = W - 248 - 56; // 1136
  const leftW = 456, rightW = contentW - leftW - 24; // 656
  const chat = 'Kak, mau pesen takoyaki isi 10 dua box topping octopus, sama okonomiyaki satu ya. Buat hari sabtu jam 4 sore. Atas nama Rina, wa 0812-0000-1201';

  const presetBtn = (t) => F(`preset/${t}`, { dir: 'h', cx: 'center', h: 38, pad: [0, 12, 0, 12], bg: C.bg, r: 12, stroke: C.line }, [
    T(t, { s: 12, w: 600 }),
  ]);

  const checkRow = (title, hint) => F(`check/${title}`, { dir: 'h', gap: 10, cx: 'center', fw: true, pad: [10, 12, 10, 12], bg: C.white, r: 10, stroke: C.mustard }, [
    R('checkbox', 0, 0, 16, 16, C.white, 4, { stroke: C.muted, strokeWeight: 1.5 }),
    F('t', { dir: 'v', fw: true }, [
      T(title, { s: 12, w: 700, c: C.mustardText }),
      T(hint, { s: 11, c: C.muted }),
    ]),
  ]);

  const leftCol = card('paste-chat-panel', { dir: 'v', gap: 18, w: leftW, pad: 24 }, [
    F('head', { dir: 'h', cx: 'center', gap: 10, fw: true }, [
      F('t', { dir: 'v', gap: 2, fw: true }, [
        T('Tempel Chat Pelanggan', { s: 18, w: 600, f: FH }),
        T('Tempel teks chat WhatsApp lalu jalankan ekstraksi AI untuk membuat draf pesanan.', { s: 12, c: C.muted, fill: true }),
      ]),
      F('ai-pill', { dir: 'h', gap: 6, cx: 'center', pad: [4, 10, 4, 10], bg: C.tint, r: 999 }, [
        I('spark', 13, C.primaryDark, 2), T('AI Draf', { s: 11, w: 700, c: C.primaryDark }),
      ]),
    ]),
    F('presets', { dir: 'v', gap: 8, fw: true }, [
      T('Pilih contoh chat tiruan:', { s: 12, w: 600, c: C.muted }),
      F('wrap', { dir: 'h', gap: 8, wrap: true, fw: true }, [
        presetBtn('Contoh 1: Multi-item + Jam'),
        presetBtn('Contoh 2: Takoyaki Campur'),
        presetBtn('Contoh 3: Okonomiyaki Keju'),
      ]),
    ]),
    F('textarea-field', { dir: 'v', gap: 6, fw: true }, [
      T('Teks Percakapan WhatsApp', { s: 13, w: 700 }),
      F('textarea', { dir: 'v', fw: true, h: 148, pad: 14, bg: C.white, r: 12, stroke: C.line }, [
        T(chat, { s: 14, fill: true, lh: '150%' }),
      ]),
      F('counter', { dir: 'h', cx: 'center', fw: true }, [
        T('143 / 2000 karakter', { s: 12, c: C.muted }),
        spacer(),
        T('Bersihkan teks', { s: 12, w: 700, c: C.primary }),
      ]),
    ]),
    F('btns', { dir: 'h', gap: 12, fw: true }, [
      button('Ekstrak dengan AI', { kind: 'primary', icon: 'spark', fw: true, h: 46 }),
      button('Input Manual', { kind: 'soft', icon: 'edit', h: 46, s: 13 }),
    ]),
  ]);

  const rightCol = card('draft-result-panel', { dir: 'v', gap: 18, w: rightW, pad: 24 }, [
    F('head', { dir: 'h', cx: 'center', gap: 14, fw: true, pad: [0, 0, 12, 0], strokeSides: [false, false, true, false], stroke: C.line }, [
      F('t', { dir: 'v', gap: 2, fw: true }, [
        T('Draf Hasil Ekstraksi', { s: 18, w: 600, f: FH }),
        T('Draf belum disimpan sebagai pesanan sampai Anda memeriksanya.', { s: 12, c: C.muted, fill: true }),
      ]),
      F('actions', { dir: 'h', gap: 8, cx: 'center' }, [
        F('btn/Koreksi Draft', { dir: 'h', gap: 6, cx: 'center', h: 40, pad: [0, 14, 0, 14], bg: C.white, r: 12, stroke: C.primary }, [
          I('edit', 13, C.primary, 2), T('Koreksi Draft', { s: 12, w: 700, c: C.primary }),
        ]),
        F('pill/Belum disimpan', { dir: 'h', gap: 6, cx: 'center', pad: [5, 12, 5, 12], bg: C.tint, r: 999 }, [
          I('spark', 14, C.primaryDark, 2), T('Belum disimpan', { s: 12, w: 700, c: C.primaryDark }),
        ]),
      ]),
    ]),
    F('preserved-chat', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
      T('TEKS CHAT ASLI TERSIMPAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
      T(chat, { s: 13, fill: true }),
    ]),
    F('uncertain-checklist', { dir: 'v', gap: 10, fw: true, pad: 16, bg: '#FFF8E1', r: 12, stroke: C.mustard }, [
      F('top', { dir: 'h', cx: 'center', fw: true }, [
        F('l', { dir: 'h', gap: 8, cx: 'center' }, [I('alert', 18, C.mustardText, 2), T('3 field perlu Anda periksa', { s: 14, w: 700, c: C.mustardText })]),
        spacer(),
        F('btn/Lengkapi Draft', { dir: 'h', gap: 6, cx: 'center', h: 36, pad: [0, 12, 0, 12], bg: C.white, r: 10, stroke: C.mustard }, [
          I('edit', 13, C.mustardText, 2), T('Lengkapi Draft', { s: 12, w: 700, c: C.mustardText }),
        ]),
      ]),
      T('Sistem tidak menebak informasi yang tidak jelas di chat. Periksa daftar periksa berikut sebelum menyimpan:', { s: 12, c: C.mustardText, fill: true }),
      checkRow('Tanggal Pemenuhan', 'Tanggal belum pasti atau masih disebut relatif'),
      checkRow('Penyebutan Jam', 'Jam tidak disimpan ke database; pastikan tanggal sudah tepat'),
      checkRow('Item #2: Pilihan Topping', 'Topping belum terdeteksi (Octopus / Keju / Campur)'),
    ]),
    F('summary-3col', { dir: 'h', gap: 12, fw: true }, [
      F('c1', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
        T('NAMA PELANGGAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
        T('Rina', { s: 14, w: 700 }),
      ]),
      F('c2', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
        T('NOMOR WHATSAPP', { s: 11, w: 700, c: C.muted, ls: '6%' }),
        F('r', { dir: 'h', gap: 6, cx: 'center' }, [I('wa', 15, C.ink), T('081200001201', { s: 14, w: 700 })]),
      ]),
      F('c3', { dir: 'v', gap: 4, fw: true, pad: 14, bg: '#FFF8E1', r: 12, stroke: C.mustard }, [
        T('TANGGAL PEMENUHAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
        F('r', { dir: 'h', gap: 6, cx: 'center' }, [I('cal', 15, C.ink), T('2026-12-08', { s: 14, w: 700 })]),
      ]),
    ]),
    F('warn-1', { dir: 'h', gap: 8, cx: 'center', fw: true, pad: [10, 14, 10, 14], bg: C.bg, r: 12, stroke: C.line }, [
      I('clock', 15, C.muted), T('Tanggal disebut secara relatif di chat. Pastikan tanggal pemenuhan sudah tepat.', { s: 12, c: C.muted }),
    ]),
    F('warn-2', { dir: 'h', gap: 8, cx: 'center', fw: true, pad: [10, 14, 10, 14], bg: C.bg, r: 12, stroke: C.line }, [
      I('clock', 15, C.muted), T('Chat menyebut "jam 4 sore". Jam tidak disimpan; hanya tanggal yang dicatat.', { s: 12, c: C.muted }),
    ]),
    F('items-head', { dir: 'h', cx: 'center', fw: true }, [
      T('ITEM TERDETEKSI (2)', { s: 13, w: 700, c: C.muted, ls: '5%' }),
      spacer(),
      T('2 baris · 3 box · 21 pcs', { s: 12, w: 700, c: C.muted }),
    ]),
    F('item-1', { dir: 'h', gap: 12, cx: 'center', fw: true, pad: 14, bg: C.white, r: 12, stroke: C.line }, [
      productGlyph('TAKOYAKI', 38),
      F('t', { dir: 'v', fw: true }, [T('Takoyaki · 10 pcs × 2 box', { s: 14, w: 700 }), T('20 pcs', { s: 12, c: C.muted })]),
      topChip('OCTOPUS', 12),
    ]),
    F('item-2', { dir: 'h', gap: 12, cx: 'center', fw: true, pad: 14, bg: '#FFF8E1', r: 12, stroke: C.mustard }, [
      productGlyph('OKONOMIYAKI', 38),
      F('t', { dir: 'v', fw: true }, [T('Okonomiyaki · 1 pcs × 1 box', { s: 14, w: 700 }), T('1 pcs', { s: 12, c: C.muted })]),
      F('warn-chip', { dir: 'h', gap: 6, cx: 'center', pad: [4, 10, 4, 10], bg: C.white, r: 8, stroke: C.mustard }, [
        I('alert', 12, C.mustardText, 2), T('Topping perlu dipilih', { s: 11, w: 700, c: C.mustardText }),
      ]),
    ]),
    F('confirm-footer', { dir: 'h', cx: 'center', gap: 12, fw: true, pad: [16, 0, 0, 0], strokeSides: [true, false, false, false], stroke: C.line }, [
      T('Pastikan seluruh data wajib sudah benar sebelum menyimpan ke daftar pesanan.', { s: 12, c: C.muted, fill: true }),
      button('Konfirmasi & Simpan Pesanan', { kind: 'primary', icon: 'check', h: 46 }),
    ]),
  ]);

  return F('Input Cepat Chat AI / Desktop 1440', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('ai', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop('Input Cepat Chat AI', 'Tempel percakapan WhatsApp pelanggan untuk diurai menjadi draf pesanan.'),
      F('content', { dir: 'h', gap: 24, fw: true, fh: true, pad: 28 }, [
        leftCol,
        rightCol,
      ]),
    ]),
  ]);
}

// ---------- 02d: Ubah Pesanan (/admin/orders/:orderCode/edit) 1:1 with EditOrderPage.jsx ----------
export function editOrderDesktop(x, y) {
  const W = 1440, H = 1860;
  const o = ORDERS[0];
  const contentW = W - 248 - 56; // 1136
  const formW = 744, previewW = contentW - formW - 24; // 368

  const formCol = F('edit-order-form', { dir: 'v', gap: 20, w: formW }, [
    card('sec-pelanggan', { dir: 'v', gap: 16, fw: true, pad: 24 }, [
      F('head', { dir: 'v', gap: 2, fw: true }, [
        T('Identitas Pelanggan', { s: 17, w: 600, f: FH }),
        T('Status pesanan dan status pembayaran tidak diubah melalui halaman ini.', { s: 13, c: C.muted }),
      ]),
      F('grid', { dir: 'h', gap: 16, fw: true }, [
        field('Nama pelanggan *', o.name, { icon: 'user', h: 44 }),
        field('Nomor WhatsApp *', o.wa, { icon: 'wa', h: 44 }),
      ]),
    ]),
    card('sec-items', { dir: 'v', gap: 16, fw: true, pad: 24 }, [
      F('head', { dir: 'h', cx: 'center', gap: 12, fw: true }, [
        F('t', { dir: 'v', gap: 2, fw: true }, [
          T('Daftar Item Pesanan', { s: 17, w: 600, f: FH }),
          T('Takoyaki 5/10/15 pcs per box, Okonomiyaki 1 pcs per box.', { s: 13, c: C.muted }),
        ]),
        button('Tambah Baris Item', { kind: 'soft', icon: 'plus', h: 44, s: 13 }),
      ]),
      itemFormRow(1, o.items[0], true),
      itemFormRow(2, o.items[1], true),
    ]),
    card('sec-jadwal', { dir: 'v', gap: 16, fw: true, pad: 24 }, [
      F('grid', { dir: 'h', gap: 16, fw: true }, [
        field('Tanggal pemenuhan *', '06/12/2026', { icon: 'cal', right: 'cal', h: 44, hint: 'Format tampilan DD/MM/YYYY (Asia/Jakarta). Hanya tanggal yang disimpan.' }),
        field('Catatan pesanan (opsional)', o.notes, { h: 44, hint: 'Opsional untuk keterangan umum pesanan.' }),
      ]),
    ]),
    F('footer-actions', { dir: 'h', gap: 12, mx: 'max', cx: 'center', fw: true }, [
      button('Batal', { kind: 'secondary', h: 46 }),
      button('Simpan Perubahan', { kind: 'primary', icon: 'check', h: 46 }),
    ]),
  ]);

  const previewCard = card('order-summary-preview', { dir: 'v', gap: 16, w: previewW, pad: 20 }, [
    F('top', { dir: 'h', cx: 'center', fw: true }, [
      F('t', { dir: 'v', gap: 2 }, [
        T('PRATINJAU RINGKASAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
        T('Pratinjau Perubahan', { s: 17, w: 600, f: FH }),
      ]),
      spacer(),
      F('draft-pill', { dir: 'h', pad: [4, 10, 4, 10], bg: C.alt, r: 999, stroke: C.line }, [T('Belum disimpan', { s: 11, w: 700, c: C.muted })]),
    ]),
    F('badges', { dir: 'h', gap: 8 }, [badge('status', STATUS[o.status], 11), badge('payment', PAY[o.pay], 11)]),
    F('customer-box', { dir: 'v', gap: 8, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
      F('r1', { dir: 'h', gap: 8, cx: 'center' }, [I('user', 15, C.muted), T(o.name, { s: 13, w: 700 })]),
      F('r2', { dir: 'h', gap: 8, cx: 'center' }, [I('wa', 15, C.muted), T(o.wa, { s: 13, c: C.muted })]),
      F('r3', { dir: 'h', gap: 8, cx: 'center' }, [I('cal', 15, C.muted), T(o.date, { s: 13, c: C.muted })]),
    ]),
    F('items-head', { dir: 'h', cx: 'center', fw: true }, [
      T('ITEM PESANAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
      spacer(),
      T('3 BOX · 21 PCS', { s: 11, w: 700, c: C.muted, ls: '6%' }),
    ]),
    ...o.items.map((it, i) => F(`preview-item-${i + 1}`, { dir: 'h', gap: 10, cx: 'center', fw: true, pad: 12, bg: C.white, r: 12, stroke: C.line }, [
      productGlyph(it.p, 32),
      F('t', { dir: 'v', fw: true }, [
        T(pName(it.p), { s: 13, w: 700 }),
        T(`Box isi ${it.per} pcs · ${it.box} box · ${pcs(it)} pcs`, { s: 12, c: C.muted, fill: true }),
      ]),
      topChip(it.top, 11),
    ])),
  ]);

  return F('Admin Edit Order / Desktop 1440', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('orders', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop(`Ubah Pesanan · ${o.code}`, 'Perbaiki data pelanggan, item, atau jadwal pemenuhan tanpa membuat kode pesanan baru.'),
      F('content', { dir: 'v', gap: 20, fw: true, fh: true, pad: 28 }, [
        F('top-actions', { dir: 'h', cx: 'center', fw: true }, [
          button('Kembali ke Detail Pesanan', { kind: 'secondary', icon: 'chevL', h: 44, s: 13 }),
          spacer(),
          F('code-badge', { dir: 'h', gap: 6, cx: 'center', pad: [8, 14, 8, 14], bg: C.alt, r: 12, stroke: C.line }, [
            T('Kode Tetap:', { s: 13, w: 700 }),
            T(o.code, { s: 13, w: 700, ls: '2%' }),
          ]),
        ]),
        F('edit-grid', { dir: 'h', gap: 24, fw: true }, [formCol, previewCard]),
      ]),
    ]),
  ]);
}

// ---------- 04c: Input Cepat Chat AI - Error & Toast Sukses States ----------
function aiPastePanel(w, rawText, countText) {
  const presetBtn = (t) => F(`preset/${t}`, { dir: 'h', cx: 'center', h: 38, pad: [0, 12, 0, 12], bg: C.bg, r: 12, stroke: C.line }, [
    T(t, { s: 12, w: 600 }),
  ]);
  return card('paste-chat-panel', { dir: 'v', gap: 18, w, pad: 24 }, [
    F('head', { dir: 'h', cx: 'center', gap: 10, fw: true }, [
      F('t', { dir: 'v', gap: 2, fw: true }, [
        T('Tempel Chat Pelanggan', { s: 18, w: 600, f: FH }),
        T('Tempel teks chat WhatsApp lalu jalankan ekstraksi AI untuk membuat draf pesanan.', { s: 12, c: C.muted, fill: true }),
      ]),
      F('ai-pill', { dir: 'h', gap: 6, cx: 'center', pad: [4, 10, 4, 10], bg: C.tint, r: 999 }, [
        I('spark', 13, C.primaryDark, 2), T('AI Draf', { s: 11, w: 700, c: C.primaryDark }),
      ]),
    ]),
    F('presets', { dir: 'v', gap: 8, fw: true }, [
      T('Pilih contoh chat tiruan:', { s: 12, w: 600, c: C.muted }),
      F('wrap', { dir: 'h', gap: 8, wrap: true, fw: true }, [
        presetBtn('Contoh 1: Multi-item + Jam'),
        presetBtn('Contoh 2: Takoyaki Campur'),
        presetBtn('Contoh 3: Okonomiyaki Keju'),
      ]),
    ]),
    F('textarea-field', { dir: 'v', gap: 6, fw: true }, [
      T('Teks Percakapan WhatsApp', { s: 13, w: 700 }),
      F('textarea', { dir: 'v', fw: true, h: 148, pad: 14, bg: C.white, r: 12, stroke: C.line }, [
        T(rawText || 'Tempel chat pesanan WhatsApp di sini...', { s: 14, c: rawText ? C.ink : C.hint, fill: true, lh: '150%' }),
      ]),
      F('counter', { dir: 'h', cx: 'center', fw: true }, [
        T(countText, { s: 12, c: C.muted }),
        spacer(),
        T('Bersihkan teks', { s: 12, w: 700, c: C.primary }),
      ]),
    ]),
    F('btns', { dir: 'h', gap: 12, fw: true }, [
      button('Ekstrak dengan AI', { kind: 'primary', icon: 'spark', fw: true, h: 46 }),
      button('Input Manual', { kind: 'soft', icon: 'edit', h: 46, s: 13 }),
    ]),
  ]);
}

export function aiExtractErrorDesktop(x, y) {
  const W = 1440, H = 900;
  const contentW = W - 248 - 56;
  const leftW = 456, rightW = contentW - leftW - 24;
  const chat = 'Kak, mau pesen takoyaki isi 10 dua box topping octopus, sama okonomiyaki satu ya. Buat hari sabtu jam 4 sore. Atas nama Rina, wa 0812-0000-1201';

  const rightCol = card('draft-error-panel', { dir: 'v', gap: 18, w: rightW, pad: 24 }, [
    F('head', { dir: 'h', cx: 'center', gap: 14, fw: true, pad: [0, 0, 12, 0], strokeSides: [false, false, true, false], stroke: C.line }, [
      F('t', { dir: 'v', gap: 2, fw: true }, [
        T('Draf Hasil Ekstraksi', { s: 18, w: 600, f: FH }),
        T('Draf belum disimpan sebagai pesanan sampai Anda memeriksanya.', { s: 12, c: C.muted, fill: true }),
      ]),
      F('pill/Belum disimpan', { dir: 'h', gap: 6, cx: 'center', pad: [5, 12, 5, 12], bg: C.tint, r: 999 }, [
        I('spark', 14, C.primaryDark, 2), T('Belum disimpan', { s: 12, w: 700, c: C.primaryDark }),
      ]),
    ]),
    F('preserved-chat', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
      T('TEKS CHAT ASLI TERSIMPAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
      T(chat, { s: 13, fill: true }),
    ]),
    F('extract-error-alert', { dir: 'v', gap: 12, fw: true, pad: 16, bg: C.redTint, r: 12, stroke: '#F5B7B1' }, [
      F('title', { dir: 'h', gap: 8, cx: 'center', fw: true }, [
        I('alert', 18, '#8A1C13', 2),
        T('Layanan ekstraksi AI sedang tidak tersedia', { s: 14, w: 700, c: '#8A1C13' }),
      ]),
      T('Permintaan ekstraksi gagal diproses atau melebihi batas waktu. Teks chat asli Anda tetap aman — silakan coba lagi atau lanjutkan ke formulir input manual.', { s: 13, c: '#8A1C13', fill: true, lh: '150%' }),
      F('actions', { dir: 'h', gap: 10 }, [
        F('btn/Coba Lagi', { dir: 'h', mx: 'center', cx: 'center', h: 44, pad: [0, 16, 0, 16], bg: C.white, r: 12, stroke: C.red }, [
          T('Coba Lagi', { s: 12, w: 700, c: C.red }),
        ]),
        button('Lanjut ke Formulir Manual', { kind: 'primary', icon: 'edit', h: 44, s: 12 }),
      ]),
    ]),
    F('empty-draft-note', { dir: 'v', gap: 6, cx: 'center', fw: true, pad: 28, bg: C.bg, r: 12, stroke: C.line }, [
      T('Belum ada draf ekstraksi', { s: 14, w: 700, c: C.ink }),
      T('Jalankan ulang ekstraksi AI atau gunakan formulir manual untuk mencatat pesanan ini.', { s: 12, c: C.muted, align: 'center', fill: true }),
    ]),
  ]);

  return F('Input Cepat Chat AI / Desktop 1440 - Error', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('ai', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop('Input Cepat Chat AI', 'Tempel percakapan WhatsApp pelanggan untuk diurai menjadi draf pesanan.'),
      F('content', { dir: 'h', gap: 24, fw: true, fh: true, pad: 28 }, [
        aiPastePanel(leftW, chat, '143 / 2000 karakter'),
        rightCol,
      ]),
    ]),
  ]);
}

export function aiExtractSuccessToastDesktop(x, y) {
  const W = 1440, H = 900;
  const contentW = W - 248 - 56;
  const leftW = 456, rightW = contentW - leftW - 24;
  const o = ORDERS[0];

  const toast = F('ai-extract-success-toast', { dir: 'h', gap: 16, cx: 'center', fw: true, pad: [14, 16, 14, 16], bg: C.greenTint, r: 16, stroke: '#9CC997' }, [
    F('left', { dir: 'h', gap: 10, cx: 'center', fw: true }, [
      F('check-dot', { dir: 'h', w: 28, h: 28, mx: 'center', cx: 'center', bg: C.green, r: 14 }, [I('check', 15, C.white, 2.4)]),
      F('txt', { dir: 'v', gap: 2, fw: true }, [
        T(`Pesanan ${o.code} berhasil disimpan`, { s: 14, w: 700, c: '#1E4628' }),
        T(`Pesanan untuk ${o.name} (2026-12-06) tercatat dengan status awal DIPROSES.`, { s: 12, c: '#1E4628', fill: true }),
      ]),
    ]),
    F('actions', { dir: 'h', gap: 8, cx: 'center' }, [
      button('Lihat Detail Pesanan', { kind: 'green', h: 38, s: 12 }),
      F('btn/Ke Daftar Pesanan', { dir: 'h', cx: 'center', h: 38, pad: [0, 14, 0, 14], bg: C.white, r: 12, stroke: '#9CC997' }, [
        T('Ke Daftar Pesanan', { s: 12, w: 700, c: C.green }),
      ]),
      F('btn/Tutup', { dir: 'h', w: 38, h: 38, mx: 'center', cx: 'center', r: 12 }, [I('x', 16, C.green, 2)]),
    ]),
  ]);

  const rightCol = card('draft-empty-panel', { dir: 'v', gap: 18, w: rightW, pad: 24 }, [
    F('head', { dir: 'h', cx: 'center', gap: 14, fw: true, pad: [0, 0, 12, 0], strokeSides: [false, false, true, false], stroke: C.line }, [
      F('t', { dir: 'v', gap: 2, fw: true }, [
        T('Draf Hasil Ekstraksi', { s: 18, w: 600, f: FH }),
        T('Draf belum disimpan sebagai pesanan sampai Anda memeriksanya.', { s: 12, c: C.muted, fill: true }),
      ]),
      F('pill/Belum disimpan', { dir: 'h', gap: 6, cx: 'center', pad: [5, 12, 5, 12], bg: C.tint, r: 999 }, [
        I('spark', 14, C.primaryDark, 2), T('Belum disimpan', { s: 12, w: 700, c: C.primaryDark }),
      ]),
    ]),
    F('empty-state', { dir: 'v', gap: 10, cx: 'center', mx: 'center', fw: true, pad: 44, bg: C.bg, r: 14, stroke: C.line }, [
      F('ic', { dir: 'h', w: 48, h: 48, mx: 'center', cx: 'center', r: 14, bg: C.tint }, [I('spark', 22, C.primary, 1.9)]),
      T('Siap untuk chat pesanan berikutnya', { s: 16, w: 600, f: FH }),
      T('Tempel percakapan WhatsApp pelanggan di panel kiri lalu tekan Ekstrak dengan AI untuk membuat draf pesanan baru.', { s: 13, c: C.muted, align: 'center', fill: true }),
    ]),
  ]);

  return F('Input Cepat Chat AI / Desktop 1440 - Toast Sukses', { dir: 'h', w: W, h: H, bg: C.bg, x, y, clip: true }, [
    sidebar('ai', H),
    F('main', { dir: 'v', fw: true, fh: true }, [
      adminHeaderDesktop('Input Cepat Chat AI', 'Tempel percakapan WhatsApp pelanggan untuk diurai menjadi draf pesanan.'),
      F('content', { dir: 'v', gap: 20, fw: true, fh: true, pad: 28 }, [
        toast,
        F('cols', { dir: 'h', gap: 24, fw: true }, [
          aiPastePanel(leftW, '', '0 / 2000 karakter'),
          rightCol,
        ]),
      ]),
    ]),
  ]);
}

// ---------- 05c: Halaman 404 (*) 1:1 with NotFoundPage.jsx ----------
export function notFoundDesktop(x, y) {
  return F('Not Found 404 / Desktop 1440', { dir: 'v', w: 1440, h: 900, bg: C.bg, x, y, clip: true }, [
    publicHeader(1440, 144, trackShortcut(13, 44)),
    F('main', { dir: 'h', fw: true, fh: true, mx: 'center', cx: 'center', pad: [40, 24, 40, 24] }, [
      card('not-found-card', { dir: 'v', gap: 20, w: 672, cx: 'center', pad: 40 }, [
        F('ic', { dir: 'h', w: 56, h: 56, mx: 'center', cx: 'center', r: 16, bg: C.tint }, [I('alert', 28, C.primary, 2)]),
        F('copy', { dir: 'v', gap: 8, cx: 'center', fw: true }, [
          T('KESALAHAN 404', { s: 12, w: 700, c: C.primaryDark, ls: '7%' }),
          T('Halaman Tidak Ditemukan', { s: 30, w: 600, f: FH, align: 'center' }),
          T('Alamat halaman yang Anda buka tidak tersedia atau sudah dipindahkan. Silakan kembali ke beranda atau lacak pesanan Anda.', { s: 15, c: C.muted, align: 'center', width: 460, lh: '155%' }),
        ]),
        F('actions', { dir: 'h', gap: 12, mx: 'center', cx: 'center' }, [
          button('Kembali ke Beranda', { kind: 'primary', icon: 'home', h: 46, s: 14 }),
          button('Lacak Pesanan', { kind: 'secondary', icon: 'receipt', h: 46, s: 14 }),
        ]),
      ]),
    ]),
    publicFooter(1440, 144),
  ]);
}

// ---------- 05a: Landing Page (/) 1:1 with LandingPage.jsx ----------
function trackShortcut(s = 13, h = 44) {
  return F('nav-cta/Lacak Pesanan', { dir: 'h', gap: 8, cx: 'center', h, pad: [0, 14, 0, 14], bg: C.brandDark, r: 12, stroke: C.gold }, [
    I('receipt', 16, C.gold, 2),
    T('Lacak Pesanan', { s, w: 700, c: C.gold }),
  ]);
}

function heroOrderPreviewCard(w, compact = false) {
  return F('preview-order/SMY-20261206-K3M9QX', {
    dir: 'v', gap: compact ? 8 : 10, w, pad: 16, bg: C.white, r: 16, stroke: C.line, fx: SHADOW_LG,
  }, [
    F('top', { dir: 'h', cx: 'center', fw: true }, [
      T('SMY-20261206-K3M9QX', { s: 11, w: 700, c: C.muted, ls: '2%' }),
      spacer(),
      badge('status', STATUS.DIPROSES, 11),
    ]),
    F('item-1', { dir: 'h', gap: 10, cx: 'center', fw: true }, [
      productGlyph('TAKOYAKI', 32),
      F('t', { dir: 'v', fw: true }, [
        T('Takoyaki', { s: 13, w: 700 }),
        T('10 pcs × 2 box · 20 pcs', { s: 11, c: C.muted }),
      ]),
      topChip('OCTOPUS', 11),
    ]),
    F('rule', { fw: true, h: 1, bg: '#F3E8DA' }),
    F('item-2', { dir: 'h', gap: 10, cx: 'center', fw: true }, [
      productGlyph('OKONOMIYAKI', 32),
      F('t', { dir: 'v', fw: true }, [
        T('Okonomiyaki', { s: 13, w: 700 }),
        T('1 pcs × 1 box · 1 pcs', { s: 11, c: C.muted }),
      ]),
      topChip('KEJU', 11),
    ]),
  ]);
}

function heroVisualDesktop() {
  const art = foodArt(0.72);
  art.x = 64; art.y = 14;
  return F('visual/Hero Kuliner Sumoyaki', { w: 456, h: 484, bg: C.brand, r: 26, clip: true, stroke: C.brandDark, fx: SHADOW_LG }, [
    seigaiha('seigaiha-waves', 456, 190, 38, C.brand, C.brandDark, 0, 294),
    E('gold-ring', 108, 22, 240, 240, '#F9CB4B', { stroke: '#FFF3D6', strokeWeight: 3 }),
    E('gold-inner', 124, 38, 208, 208, '#FCE08B'),
    art,
    { ...heroOrderPreviewCard(408, false), x: 24, y: 274 },
  ]);
}

function heroVisualMobile() {
  const art = foodArt(0.58);
  art.x = 46; art.y = 12;
  return F('visual/Hero Kuliner Mobile', { w: 358, h: 422, bg: C.brand, r: 26, clip: true, stroke: C.brandDark, fx: SHADOW }, [
    seigaiha('seigaiha-waves', 358, 160, 32, C.brand, C.brandDark, 0, 262),
    E('gold-ring', 75, 18, 208, 208, '#F9CB4B', { stroke: '#FFF3D6', strokeWeight: 3 }),
    E('gold-inner', 89, 32, 180, 180, '#FCE08B'),
    art,
    { ...heroOrderPreviewCard(318, true), x: 20, y: 224 },
  ]);
}

function featureCard(icon, title, desc, fw = true) {
  return card(`feature/${title}`, { dir: 'h', gap: 14, cx: 'center', fw, pad: 18 }, [
    F('ic', { dir: 'h', w: 44, h: 44, mx: 'center', cx: 'center', r: 12, bg: C.tint }, [I(icon, 22, C.primary, 1.9)]),
    F('txt', { dir: 'v', gap: 2, fw: true }, [
      T(title, { s: 15, w: 600, f: FH, fill: true }),
      T(desc, { s: 13, c: C.muted, fill: true }),
    ]),
  ]);
}

export function landingDesktop(x, y) {
  return F('Landing / Desktop 1440', { dir: 'v', w: 1440, h: 900, bg: C.bg, x, y, clip: true }, [
    publicHeader(1440, 144, trackShortcut(13, 44)),
    F('main', { dir: 'v', gap: 36, fw: true, fh: true, pad: [40, 144, 32, 144] }, [
      F('hero', { dir: 'h', gap: 48, cx: 'center', fw: true }, [
        F('copy', { dir: 'v', gap: 20, fw: true }, [
          T('TAKOYAKI & OKONOMIYAKI · SISTEM PESANAN UMKM', { s: 13, w: 700, c: C.primaryDark, ls: '8%' }),
          T('Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai.', { s: 50, w: 600, f: FH, lh: '112%', fill: true, c: C.ink }),
          T('Admin mencatat produk, ukuran box, topping, dan jadwal pesanan di satu tempat. Pelanggan cukup memasukkan kode pesanan dan nomor WhatsApp untuk melihat statusnya tanpa akun.', { s: 17, c: C.muted, fill: true, lh: '155%' }),
          F('cta', { dir: 'h', gap: 12 }, [
            button('Login Admin', { kind: 'primary', h: 50, s: 15, icon: 'lock', name: 'button/Login Admin' }),
            button('Masuk sebagai Pelanggan', { kind: 'secondary', h: 50, s: 15, icon: 'user', name: 'button/Masuk sebagai Pelanggan' }),
          ]),
        ]),
        heroVisualDesktop(),
      ]),
      F('features-row', { dir: 'h', gap: 20, fw: true }, [
        featureCard('spark', 'Input Cepat Chat AI', 'Ekstrak percakapan pesanan WhatsApp menjadi draf terstruktur.'),
        featureCard('dash', 'Rekap Produksi Rapi', 'Pantau porsi Takoyaki dan Okonomiyaki tanpa tercecer.'),
        featureCard('receipt', 'Lacak Status Pelanggan', 'Cek progres baca-saja via kode pesanan dan nomor WhatsApp.'),
      ]),
    ]),
    publicFooter(1440, 144, 'Aplikasi pencatatan pesanan UMKM Sumoyaki'),
  ]);
}

export function landingMobile(x, y) {
  return F('Landing / Mobile 390', { dir: 'v', w: 390, h: 1280, bg: C.bg, x, y, clip: true }, [
    publicHeader(390, 16, trackShortcut(12, 40)),
    F('main', { dir: 'v', gap: 20, fw: true, fh: true, pad: [24, 16, 24, 16] }, [
      T('TAKOYAKI & OKONOMIYAKI · SISTEM PESANAN UMKM', { s: 12, w: 700, c: C.primaryDark, ls: '7%', fill: true }),
      T('Pesanan Sumoyaki tercatat rapi, dari chat sampai selesai.', { s: 32, w: 600, f: FH, lh: '114%', fill: true }),
      T('Admin mencatat produk, ukuran box, topping, dan jadwal pesanan di satu tempat. Pelanggan cukup memasukkan kode pesanan dan nomor WhatsApp untuk melihat statusnya tanpa akun.', { s: 15, c: C.muted, fill: true, lh: '150%' }),
      F('ctas', { dir: 'v', gap: 10, fw: true }, [
        button('Login Admin', { kind: 'primary', h: 50, s: 15, icon: 'lock', fw: true, name: 'button/Login Admin' }),
        button('Masuk sebagai Pelanggan', { kind: 'secondary', h: 50, s: 15, icon: 'user', fw: true, name: 'button/Masuk sebagai Pelanggan' }),
      ]),
      heroVisualMobile(),
      F('features', { dir: 'v', gap: 12, fw: true }, [
        featureCard('spark', 'Input Cepat Chat AI', 'Ekstrak percakapan pesanan WhatsApp menjadi draf terstruktur.'),
        featureCard('dash', 'Rekap Produksi Rapi', 'Pantau porsi Takoyaki dan Okonomiyaki tanpa tercecer.'),
        featureCard('receipt', 'Lacak Status Pelanggan', 'Cek progres baca-saja via kode pesanan dan nomor WhatsApp.'),
      ]),
    ]),
    publicFooter(390, 16, 'Aplikasi pencatatan pesanan UMKM Sumoyaki'),
  ]);
}

// ---------- 05b: Login Admin (/login) 1:1 with LoginPage.jsx ----------
function loginBrandPill(label) {
  return F(`pill/${label}`, { dir: 'h', gap: 6, cx: 'center', pad: [4, 10, 4, 10], bg: C.brandDark, r: 999, stroke: C.gold }, [
    E('dot', 0, 0, 6, 6, C.gold),
    T(label, { s: 11, w: 700, c: C.gold }),
  ]);
}

function homeShortcut() {
  return F('nav-cta/Beranda', { dir: 'h', gap: 8, cx: 'center', h: 44, pad: [0, 14, 0, 14], bg: C.brandDark, r: 12, stroke: C.gold }, [
    I('home', 16, C.gold, 2),
    T('Beranda', { s: 13, w: 700, c: C.gold }),
  ]);
}

export function loginDesktop(x, y, error = false) {
  const art = foodArt(0.56);
  art.x = 76; art.y = 48;

  const leftPanel = F('brand-panel', { w: 410, h: 580, bg: C.brand, clip: true, strokeSides: [false, true, false, false], stroke: C.brandDark }, [
    seigaiha('seigaiha-bg', 410, 580, 40, C.brand, C.brandDark, 0, 0),
    E('frame-ring', 101, 44, 208, 208, C.brandDark, { stroke: C.gold, strokeWeight: 3 }),
    E('frame-accent', 117, 60, 176, 176, '#F9CB4B26', { stroke: '#F9CB4B73', strokeWeight: 1.5 }),
    art,
    F('copy', { dir: 'v', gap: 12, w: 346, x: 32, y: 318 }, [
      F('pills', { dir: 'h', gap: 6, wrap: true, fw: true }, [
        loginBrandPill('Ekstraksi Chat AI'),
        loginBrandPill('Kontrol Status'),
        loginBrandPill('Rekap Permintaan'),
      ]),
      T('Kelola pesanan tanpa tercecer di chat.', { s: 24, w: 600, f: FH, c: C.white, fill: true, lh: '125%' }),
      T('Masuk untuk mencatat pesanan, memantau status pengerjaan, dan melihat rekap permintaan Takoyaki serta Okonomiyaki.', { s: 13, c: '#FFE9D9', fill: true, lh: '150%' }),
    ]),
  ]);

  const rightForm = F('login-form-panel', { dir: 'v', gap: 18, w: 570, h: 580, mx: 'center', pad: 40, bg: C.white }, [
    F('head', { dir: 'v', gap: 4, fw: true }, [
      T('AREA PEMILIK USAHA', { s: 12, w: 700, c: C.primaryDark, ls: '7%' }),
      T('Login Admin Sumoyaki', { s: 28, w: 600, f: FH }),
      T('Masuk dengan akun Admin untuk mengelola pesanan, input cepat chat AI, dan dashboard analisis.', { s: 14, c: C.muted, fill: true, lh: '150%' }),
    ]),
    ...(error
      ? [F('error', { dir: 'h', gap: 10, cx: 'center', fw: true, pad: 12, bg: C.redTint, r: 12, stroke: C.redLine }, [
          I('alert', 18, C.red, 2),
          T('Email atau kata sandi tidak sesuai. Silakan periksa kembali dan coba lagi.', { s: 13, w: 700, c: C.red, fill: true }),
        ])]
      : []),
    field('Email Admin', error ? 'admin@sumoyaki.id' : 'admin@sumoyaki.id', { icon: 'user', placeholder: !error, err: error }),
    field('Kata Sandi', error ? '••••••••' : 'Masukkan kata sandi', { icon: 'lock', right: 'eye', rightText: 'Lihat', placeholder: !error, err: error }),
    button('Masuk ke Area Admin', { kind: 'primary', icon: 'lock', h: 48, s: 15, fw: true, name: 'button/Masuk ke Area Admin' }),
    F('customer-alt', { dir: 'h', cx: 'center', gap: 12, fw: true, pad: [16, 0, 0, 0], strokeSides: [true, false, false, false], stroke: C.line }, [
      T('Bukan Admin? Cek status pesanan Anda tanpa akun.', { s: 13, c: C.muted, fill: true }),
      button('Masuk sebagai Pelanggan', { kind: 'soft', icon: 'user', h: 44, s: 13 }),
    ]),
  ]);

  const splitCard = F('login-card', { dir: 'h', w: 980, h: 580, bg: C.white, r: 24, stroke: C.line, clip: true, fx: SHADOW_LG }, [
    leftPanel,
    rightForm,
  ]);

  return F(`Login Admin / Desktop 1440${error ? ' - Error' : ''}`, { dir: 'v', w: 1440, h: 900, bg: C.bg, x, y, clip: true }, [
    publicHeader(1440, 144, homeShortcut()),
    F('main', { dir: 'h', fw: true, fh: true, mx: 'center', cx: 'center' }, [splitCard]),
    publicFooter(1440, 144),
  ]);
}

export function loginMobile(x, y) {
  return F('Login Admin / Mobile 390', { dir: 'v', w: 390, h: 844, bg: C.bg, x, y, clip: true }, [
    publicHeader(390, 16, homeShortcut()),
    F('body', { dir: 'v', fw: true, fh: true, mx: 'center', pad: [24, 16, 24, 16] }, [
      F('form-card', { dir: 'v', gap: 18, fw: true, pad: 24, bg: C.white, r: 24, stroke: C.line, fx: SHADOW }, [
        F('head', { dir: 'v', gap: 4, fw: true }, [
          T('AREA PEMILIK USAHA', { s: 12, w: 700, c: C.primaryDark, ls: '7%' }),
          T('Login Admin Sumoyaki', { s: 24, w: 600, f: FH }),
          T('Masuk dengan akun Admin untuk mengelola pesanan, input cepat chat AI, dan dashboard analisis.', { s: 14, c: C.muted, fill: true, lh: '150%' }),
        ]),
        field('Email Admin', 'admin@sumoyaki.id', { icon: 'user', placeholder: true }),
        field('Kata Sandi', 'Masukkan kata sandi', { icon: 'lock', right: 'eye', rightText: 'Lihat', placeholder: true }),
        button('Masuk ke Area Admin', { kind: 'primary', icon: 'lock', h: 48, s: 15, fw: true }),
        F('alt', { dir: 'v', gap: 10, fw: true, pad: [14, 0, 0, 0], strokeSides: [true, false, false, false], stroke: C.line }, [
          T('Bukan Admin? Cek status pesanan Anda tanpa akun.', { s: 13, c: C.muted, fill: true }),
          button('Masuk sebagai Pelanggan', { kind: 'soft', icon: 'user', h: 44, s: 13, fw: true }),
        ]),
      ]),
    ]),
    publicFooter(390, 16),
  ]);
}

// ---------- 06: Customer Viewer (/lacak) 1:1 with OrderTrackingPage.jsx ----------
function customerModePill() {
  return F('mode-pill', { dir: 'h', gap: 6, cx: 'center', pad: [6, 12, 6, 12], bg: C.brandDark, r: 999, stroke: C.gold }, [
    I('lock', 13, C.gold, 2),
    T('Mode Pelanggan · Baca-Saja', { s: 12, w: 700, c: C.gold }),
  ]);
}

function stepRow(label, on, done) {
  return F(`step/${label}`, { dir: 'h', gap: 10, cx: 'center', fw: true }, [
    F('dot', {
      dir: 'h', w: 24, h: 24, mx: 'center', cx: 'center', r: 12,
      bg: done ? C.green : on ? C.mustard : C.white, stroke: done || on ? null : C.lineStrong,
    }, done ? [I('check', 13, C.white, 2.4)] : on ? [E('core', 0, 0, 8, 8, C.ink)] : []),
    T(label, { s: 13, w: on || done ? 700 : 600, c: on || done ? C.ink : C.muted }),
  ]);
}

function trackingVerifyCard(w, state = 'default', compact = false) {
  const msg = state === 'error'
    ? 'Kode pesanan atau nomor WhatsApp tidak cocok. Periksa kembali data Anda dan coba lagi.'
    : state === 'limit'
    ? 'Terlalu banyak percobaan verifikasi gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.'
    : null;
  const filled = state !== 'default';

  const inputs = compact
    ? F('inputs', { dir: 'v', gap: 14, fw: true }, [
        field('Kode Pesanan', filled ? 'SMY-20261206-K3M9QX' : 'SMY-YYYYMMDD-XXXXXX', { icon: 'receipt', placeholder: !filled }),
        field('Nomor WhatsApp', filled ? '0812-0000-1201' : '08xx-xxxx-xxxx', { icon: 'wa', placeholder: !filled }),
      ])
    : F('inputs', { dir: 'h', gap: 16, fw: true }, [
        field('Kode Pesanan', filled ? 'SMY-20261206-K3M9QX' : 'SMY-YYYYMMDD-XXXXXX', { icon: 'receipt', placeholder: !filled }),
        field('Nomor WhatsApp', filled ? '0812-0000-1201' : '08xx-xxxx-xxxx', { icon: 'wa', placeholder: !filled }),
      ]);

  const footerRow = compact
    ? F('submit-row', { dir: 'v', gap: 10, fw: true }, [
        button('Lacak Pesanan', { kind: 'primary', icon: 'search', h: 46, fw: true }),
        F('note', { dir: 'h', gap: 6, cx: 'center', fw: true }, [
          I('lock', 14, C.muted, 1.8),
          T('Halaman ini hanya untuk melihat pesanan. Tidak ada data yang dapat diubah.', { s: 12, c: C.muted, fill: true }),
        ]),
      ])
    : F('submit-row', { dir: 'h', cx: 'center', gap: 12, fw: true }, [
        F('note', { dir: 'h', gap: 6, cx: 'center' }, [
          I('lock', 14, C.muted, 1.8),
          T('Halaman ini hanya untuk melihat pesanan. Tidak ada data yang dapat diubah.', { s: 12, c: C.muted }),
        ]),
        spacer(),
        button('Lacak Pesanan', { kind: 'primary', icon: 'search', h: 46 }),
      ]);

  return card('verify-card', { dir: 'v', gap: 20, w, pad: compact ? 24 : 32 }, [
    F('head', { dir: 'h', gap: 14, fw: true }, [
      F('ic', { dir: 'h', w: 44, h: 44, mx: 'center', cx: 'center', r: 12, bg: C.tint }, [I('receipt', 22, C.primary, 1.9)]),
      F('t', { dir: 'v', gap: 4, fw: true }, [
        T('Lacak Status Pesanan Sumoyaki', { s: compact ? 22 : 28, w: 600, f: FH, fill: true }),
        T('Masukkan kode pesanan dan nomor WhatsApp yang Anda gunakan saat memesan untuk melihat rincian pesanan tanpa perlu login.', { s: 14, c: C.muted, fill: true, lh: '150%' }),
      ]),
    ]),
    inputs,
    ...(msg
      ? [F('error-banner', { dir: 'h', gap: 10, cx: 'center', fw: true, pad: 14, bg: C.redTint, r: 12, stroke: C.redLine }, [
          I('alert', 18, C.red, 2),
          T(msg, { s: 13, w: 700, c: C.red, fill: true }),
        ])]
      : []),
    footerRow,
  ]);
}

function trackingResultCard(o, w, compact = false) {
  const itemRow = (it, i) => F(`item/${i + 1}`, { dir: 'h', gap: 12, cx: 'center', fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
    productGlyph(it.p, 40),
    F('t', { dir: 'v', fw: true }, [
      T(`${pName(it.p)} · ${it.per} pcs × ${it.box} box`, { s: 14, w: 700 }),
      T(`${pcs(it)} pcs`, { s: 12, c: C.muted }),
    ]),
    topChip(it.top, 12),
  ]);

  const summaryBoxes = compact
    ? F('meta-grid', { dir: 'v', gap: 10, fw: true }, [
        F('date', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
          T('JADWAL PEMENUHAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
          F('r', { dir: 'h', gap: 6, cx: 'center' }, [I('cal', 16, C.primary), T(o.date, { s: 14, w: 700 })]),
        ]),
        F('vol', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
          T('RINGKASAN JUMLAH', { s: 11, w: 700, c: C.muted, ls: '6%' }),
          T('2 baris · 3 box · 21 pcs', { s: 14, w: 700 }),
        ]),
      ])
    : F('meta-grid', { dir: 'h', gap: 12, fw: true }, [
        F('date', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
          T('JADWAL PEMENUHAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
          F('r', { dir: 'h', gap: 6, cx: 'center' }, [I('cal', 16, C.primary), T(o.date, { s: 14, w: 700 })]),
        ]),
        F('vol', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.alt, r: 12, stroke: C.line }, [
          T('RINGKASAN JUMLAH', { s: 11, w: 700, c: C.muted, ls: '6%' }),
          T('2 baris · 3 box · 21 pcs', { s: 14, w: 700 }),
        ]),
      ]);

  return card('tracking-order-result', { dir: 'v', gap: 18, w, pad: compact ? 24 : 32 }, [
    F('head', { dir: compact ? 'v' : 'h', gap: 12, fw: true, pad: [0, 0, 14, 0], strokeSides: [false, false, true, false], stroke: C.line }, [
      F('who', { dir: 'v', gap: 2, fw: true }, [
        T('KODE PESANAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
        T(o.code, { s: 22, w: 600, f: FH }),
        T(`Pemesan: ${o.name}`, { s: 13, c: C.muted }),
      ]),
      F('badges', { dir: 'h', gap: 10 }, [badge('status', STATUS[o.status]), badge('payment', PAY[o.pay])]),
    ]),
    summaryBoxes,
    T('RINCIAN ITEM PESANAN', { s: 12, w: 700, c: C.muted, ls: '6%' }),
    F('items', { dir: 'v', gap: 10, fw: true }, o.items.map(itemRow)),
    F('notes', { dir: 'v', gap: 4, fw: true, pad: 14, bg: C.bg, r: 12, stroke: C.line }, [
      T('CATATAN PESANAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
      T(o.notes, { s: 13 }),
    ]),
    F('progress', { dir: 'v', gap: 10, fw: true, pad: 16, bg: C.bg, r: 12, stroke: C.line }, [
      T('PERKEMBANGAN PESANAN', { s: 11, w: 700, c: C.muted, ls: '6%' }),
      stepRow('Pesanan dicatat', false, true),
      stepRow('Sedang diproses', true, false),
      stepRow('Selesai', false, false),
    ]),
    F('footer', { dir: compact ? 'v' : 'h', cx: compact ? undefined : 'center', gap: 12, fw: true, pad: [12, 0, 0, 0], strokeSides: [true, false, false, false], stroke: C.line }, [
      F('note', { dir: 'h', gap: 6, cx: 'center', fw: compact }, [
        I('lock', 14, C.muted, 1.8),
        T('Halaman ini bersifat baca-saja. Hubungi Admin Sumoyaki jika ada perubahan pesanan.', { s: 12, c: C.muted, fill: compact }),
      ]),
      ...(compact ? [] : [spacer()]),
      button('Lacak Pesanan Lain', { kind: 'soft', h: 44, s: 13, fw: compact }),
    ]),
  ]);
}

export function customerVerify(x, y, state = 'default') {
  const suffix = { default: '', error: ' - Verifikasi Gagal (401)', limit: ' - Rate Limit (429)' }[state];
  return F(`Customer / Verifikasi Desktop 1440${suffix}`, { dir: 'v', w: 1440, h: 900, bg: C.bg, x, y, clip: true }, [
    publicHeader(1440, 144, customerModePill()),
    F('main', { dir: 'v', fw: true, fh: true, cx: 'center', pad: [44, 0, 44, 0] }, [
      trackingVerifyCard(768, state, false),
    ]),
    publicFooter(1440, 144, 'Sumoyaki · Pelacakan Pesanan Pelanggan (Baca-Saja)'),
  ]);
}

export function customerResult(x, y) {
  return F('Customer / Hasil Desktop 1440', { dir: 'v', w: 1440, h: 1260, bg: C.bg, x, y, clip: true }, [
    publicHeader(1440, 144, customerModePill()),
    F('main', { dir: 'v', gap: 24, fw: true, fh: true, cx: 'center', pad: [40, 0, 40, 0] }, [
      trackingVerifyCard(768, 'filled', false),
      trackingResultCard(ORDERS[0], 768, false),
    ]),
    publicFooter(1440, 144, 'Sumoyaki · Pelacakan Pesanan Pelanggan (Baca-Saja)'),
  ]);
}

export function customerVerifyMobile(x, y) {
  return F('Customer / Verifikasi Mobile 390', { dir: 'v', w: 390, h: 844, bg: C.bg, x, y, clip: true }, [
    publicHeader(390, 16, customerModePill()),
    F('main', { dir: 'v', fw: true, fh: true, pad: [24, 16, 24, 16] }, [
      trackingVerifyCard(358, 'default', true),
    ]),
    publicFooter(390, 16, 'Sumoyaki · Pelacakan Pesanan Pelanggan (Baca-Saja)'),
  ]);
}

export function customerResultMobile(x, y) {
  return F('Customer / Hasil Mobile 390', { dir: 'v', w: 390, h: 1440, bg: C.bg, x, y, clip: true }, [
    publicHeader(390, 16, customerModePill()),
    F('main', { dir: 'v', gap: 20, fw: true, fh: true, pad: [20, 16, 20, 16] }, [
      trackingVerifyCard(358, 'filled', true),
      trackingResultCard(ORDERS[0], 358, true),
    ]),
    publicFooter(390, 16, 'Sumoyaki · Pelacakan Pesanan Pelanggan (Baca-Saja)'),
  ]);
}
