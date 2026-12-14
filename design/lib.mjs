// Sumoyaki design DSL: tiny helpers that emit FigCraft `node.create` trees (1:1 synced with React frontend).
export const C = {
  bg: '#FBF4EA', surface: '#FFFFFF', alt: '#FFF6EC', line: '#EADCCB', lineStrong: '#D8C5B0',
  ink: '#2B1A10', muted: '#6F5A4A', hint: '#756050',
  primary: '#AE3024', primaryDark: '#8F241A', brand: '#AE3024', brandDark: '#8F241A', gold: '#F9CB4B', goldDim: '#FFE9D9', tint: '#FFE9D9',
  mustard: '#F4B63F', mustardTint: '#FFF1CC', mustardText: '#7A4E00',
  green: '#2F6B3F', greenTint: '#E3F2E1',
  red: '#B42318', redTint: '#FDE7E4', redLine: '#E7B4AE',
  grayTint: '#EFE8DF', grayText: '#5B4A3C',
  octoTint: '#E8EEF7', octoText: '#1E3A8A', navy: '#1E3A8A',
  white: '#FFFFFF',
};
export const FH = 'Poppins';
export const FB = 'Nunito Sans';

export function T(text, o = {}) {
  const { s = 14, w = 500, c = C.ink, f = FB, fill = false, width, align, lh = '140%', name, ls, upper } = o;
  const props = {
    fontFamily: f, fontSize: s, fontWeight: w, fill: c, lineHeight: lh,
    textAutoResize: fill || width ? 'height' : 'widthAndHeight',
    sizingH: fill ? 'fill' : width ? 'fixed' : 'hug', sizingV: 'hug',
  };
  if (align) props.textAlign = align;
  if (ls) props.letterSpacing = ls;
  if (upper) props.textCase = 'upper';
  const n = { type: 'text', name: name ?? text.replace(/\n/g, ' ').slice(0, 30), text, props };
  if (width) n.width = width;
  if (o.x != null) n.x = o.x;
  if (o.y != null) n.y = o.y;
  return n;
}

export function F(name, o = {}, children = []) {
  const { dir, w, h, gap = 0, pad = 0, bg, r = 0, stroke, sw = 1, mx, cx, fw, fh, clip, fx, x, y, wrap, op, strokeSides } = o;
  const props = {
    fill: bg ?? 'none', cornerRadius: r,
    sizingH: fw ? 'fill' : w != null ? 'fixed' : 'hug',
    sizingV: fh ? 'fill' : h != null ? 'fixed' : 'hug',
    clip: !!clip,
  };
  if (dir) {
    props.layout = dir === 'v' ? 'vertical' : 'horizontal';
    props.gap = gap; props.padding = pad;
    if (mx) props.mainAlign = mx;
    if (cx) props.crossAlign = cx;
    if (wrap) props.wrap = true;
  }
  if (stroke) { props.stroke = stroke; props.strokeWeight = sw; props.strokeAlign = 'inside'; }
  if (strokeSides) props.strokeSides = strokeSides;
  if (fx) props.effects = fx;
  if (op != null) props.opacity = op;
  const n = { type: 'frame', name, props, children };
  if (w != null) n.width = w;
  if (h != null) n.height = h;
  if (x != null) n.x = x;
  if (y != null) n.y = y;
  return n;
}

export const R = (name, x, y, w, h, fill, r = 0, extra = {}) =>
  ({ type: 'rectangle', name, x, y, width: w, height: h, props: { fill, cornerRadius: r, ...extra } });
export const E = (name, x, y, w, h, fill, extra = {}) =>
  ({ type: 'ellipse', name, x, y, width: w, height: h, props: { fill, ...extra } });
export const spacer = () => F('spacer', { fw: true, h: 1 });

export const SHADOW = [{ type: 'dropShadow', color: '#2B1A1014', offset: [0, 2], radius: 8 }];
export const SHADOW_LG = [{ type: 'dropShadow', color: '#2B1A102E', offset: [0, 8], radius: 24 }];

// ---------- icons (24px grid, absolute path commands only so they can be scaled) ----------
const circ = (cx, cy, r) => {
  const c = +(0.5523 * r).toFixed(3);
  return `M ${cx + r} ${cy} C ${cx + r} ${cy + c} ${cx + c} ${cy + r} ${cx} ${cy + r} C ${cx - c} ${cy + r} ${cx - r} ${cy + c} ${cx - r} ${cy} C ${cx - r} ${cy - c} ${cx - c} ${cy - r} ${cx} ${cy - r} C ${cx + c} ${cy - r} ${cx + r} ${cy - c} ${cx + r} ${cy} Z `;
};
const rect = (x, y, w, h) => `M ${x} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z `;
const ICONS = {
  search: circ(11, 11, 6.5) + 'M 16 16 L 20.5 20.5',
  dash: rect(4, 4, 6.5, 6.5) + rect(13.5, 4, 6.5, 6.5) + rect(4, 13.5, 6.5, 6.5) + rect(13.5, 13.5, 6.5, 6.5),
  orders: rect(5, 4, 14, 17) + 'M 9 9 L 15 9 M 9 13 L 15 13 M 9 17 L 12 17',
  cal: rect(4, 6, 16, 14) + 'M 4 10.5 L 20 10.5 M 8.5 3.5 L 8.5 7.5 M 15.5 3.5 L 15.5 7.5',
  chev: 'M 6 9 L 12 15 L 18 9',
  chevL: 'M 15 6 L 9 12 L 15 18',
  plus: 'M 12 5 L 12 19 M 5 12 L 19 12',
  minus: 'M 5 12 L 19 12',
  check: 'M 5 12.5 L 9.5 17 L 19 7.5',
  x: 'M 6 6 L 18 18 M 18 6 L 6 18',
  spark: 'M 12 3 L 13.8 9 L 20 11 L 13.8 13 L 12 19 L 10.2 13 L 4 11 L 10.2 9 Z M 19 17 L 19 21 M 17 19 L 21 19',
  user: circ(12, 8, 4) + 'M 4.5 20 C 4.5 15 19.5 15 19.5 20',
  eye: 'M 2.5 12 C 5 7 8.5 5.5 12 5.5 C 15.5 5.5 19 7 21.5 12 C 19 17 15.5 18.5 12 18.5 C 8.5 18.5 5 17 2.5 12 Z ' + circ(12, 12, 2.6),
  alert: 'M 12 4 L 21 19.5 L 3 19.5 Z M 12 10 L 12 14 M 12 16.8 L 12 17.2',
  arrow: 'M 5 12 L 19 12 M 13 6 L 19 12 L 13 18',
  edit: 'M 4 20 L 8 19 L 19 8 L 16 5 L 5 16 Z',
  clock: circ(12, 12, 8.5) + 'M 12 7 L 12 12 L 15.5 14',
  menu: 'M 4 7 L 20 7 M 4 12 L 20 12 M 4 17 L 20 17',
  chat: 'M 4 5 L 20 5 L 20 16 L 10 16 L 5 20 L 5 16 L 4 16 Z',
  lock: rect(5, 11, 14, 9) + 'M 8 11 L 8 8 C 8 3.5 16 3.5 16 8 L 16 11',
  info: circ(12, 12, 8.5) + 'M 12 11 L 12 16 M 12 8 L 12 8.4',
  copy: rect(8, 8, 12, 12) + 'M 16 8 L 16 4 L 4 4 L 4 16 L 8 16',
  trend: 'M 4 16 L 9 11 L 13 14 L 20 6 M 15 6 L 20 6 L 20 11',
  wa: circ(12, 12, 8.5) + 'M 9 9 C 9 13 11 15 15 15',
  receipt: 'M 6 3 L 18 3 L 18 21 L 15 19 L 12 21 L 9 19 L 6 21 Z M 9 8 L 15 8 M 9 12 L 15 12',
  home: 'M 3 10.5 L 12 3 L 21 10.5 L 21 20 L 15 20 L 15 14 L 9 14 L 9 20 L 3 20 Z',
  logout: 'M 9 21 L 4 21 L 4 3 L 9 3 M 16 17 L 21 12 L 16 7 M 21 12 L 9 12',
};
export function I(kind, size = 20, color = C.ink, sw = 1.8) {
  const k = size / 24;
  const path = (ICONS[kind] || ICONS.info).replace(/-?\d*\.?\d+/g, (n) => String(+(n * k).toFixed(2)));
  return {
    type: 'frame', name: `icon/${kind}`, width: size, height: size,
    props: { fill: 'none', sizingH: 'fixed', sizingV: 'fixed' },
    children: [{ type: 'vector', name: kind, path, x: 0, y: 0,
      props: { fill: 'none', stroke: color, strokeWeight: sw, strokeCap: 'round', strokeJoin: 'round' } }],
  };
}

// ---------- brand ----------
export function logoMark(size = 36) {
  const k = size / 36, red = C.brand, gold = C.gold;
  const leg = (d) => ({ type: 'vector', name: 'tentacle', path: d.replace(/-?\d*\.?\d+/g, (n) => String(+(n * k).toFixed(2))), x: 0, y: 0,
    props: { fill: 'none', stroke: red, strokeWeight: Math.max(1.6, 2.4 * k), strokeCap: 'round', strokeJoin: 'round' } });
  return F('logo-mark', { w: size, h: size, clip: true, r: size / 2 }, [
    E('badge', 0, 0, size, size, gold),
    E('head', 10 * k, 5 * k, 16 * k, 17 * k, red),
    E('eye-l', 13.2 * k, 12 * k, 3.4 * k, 3.4 * k, gold),
    E('eye-r', 19.4 * k, 12 * k, 3.4 * k, 3.4 * k, gold),
    leg('M 12 21 C 8 24 8 28 5 29'), leg('M 15 22 C 14 26 12 30 11 32'),
    leg('M 21 22 C 22 26 24 30 25 32'), leg('M 24 21 C 28 24 28 28 31 29'),
  ]);
}
export const wordmark = (s = 20, c = C.ink) => T('Sumoyaki', { s, w: 700, f: FH, c, name: 'wordmark' });
export const logoLockup = (size = 36, ts = 20, c = C.ink) =>
  F('logo', { dir: 'h', gap: 10, cx: 'center' }, [logoMark(size), wordmark(ts, c)]);

export function productGlyph(product, size = 40) {
  const k = size / 40;
  const kids = product === 'TAKOYAKI'
    ? [E('ball', 8 * k, 8 * k, 24 * k, 24 * k, '#D98A2B', { stroke: '#8A4B12', strokeWeight: 1.5 }),
       E('shine', 13 * k, 12 * k, 7 * k, 5 * k, '#FFFFFF73'),
       { type: 'vector', name: 'sauce', path: `M ${14 * k} ${24 * k} L ${26 * k} ${18 * k} M ${16 * k} ${28 * k} L ${28 * k} ${22 * k}`, x: 0, y: 0,
         props: { fill: 'none', stroke: '#6B3410', strokeWeight: 2, strokeCap: 'round' } }]
    : [E('pancake', 5 * k, 11 * k, 30 * k, 19 * k, '#E6A951', { stroke: '#8A4B12', strokeWeight: 1.5 }),
       { type: 'vector', name: 'sauce', path: `M ${11 * k} ${22 * k} L ${17 * k} ${17 * k} L ${23 * k} ${23 * k} L ${29 * k} ${18 * k}`, x: 0, y: 0,
         props: { fill: 'none', stroke: '#6B3410', strokeWeight: 2, strokeCap: 'round', strokeJoin: 'round' } }];
  return F(`glyph/${product}`, { w: size, h: size, bg: C.alt, r: 12, stroke: C.line }, kids);
}

// ---------- badges & chips ----------
export const STATUS = {
  DIPROSES: { bg: C.mustardTint, fg: C.mustardText, dot: C.mustard, label: 'Diproses' },
  SELESAI: { bg: C.greenTint, fg: C.green, dot: C.green, label: 'Selesai' },
  DIBATALKAN: { bg: C.grayTint, fg: C.grayText, dot: '#8C7B6C', label: 'Dibatalkan' },
};
export const PAY = {
  BELUM_DIBAYAR: { bg: C.redTint, fg: C.red, dot: C.red, label: 'Belum Dibayar' },
  LUNAS: { bg: C.greenTint, fg: C.green, dot: C.green, label: 'Lunas' },
};
export function badge(kind, st, s = 12) {
  return F(`badge/${kind}/${st.label}`, { dir: 'h', gap: 6, cx: 'center', pad: [4, 10, 4, 10], bg: st.bg, r: 999 }, [
    E('dot', 0, 0, 8, 8, st.dot, {}),
    T(st.label, { s, w: 700, c: st.fg }),
  ]);
}
export const TOP = {
  OCTOPUS: { bg: C.octoTint, fg: C.octoText, dot: C.navy, label: 'Octopus' },
  KEJU: { bg: C.mustardTint, fg: C.mustardText, dot: C.mustard, label: 'Keju' },
  CAMPUR: { bg: C.tint, fg: C.primaryDark, dot: C.primary, label: 'Campur' },
};
export function topChip(key, s = 12) {
  const t = TOP[key];
  return F(`topping/${t.label}`, { dir: 'h', gap: 6, cx: 'center', pad: [4, 10, 4, 10], bg: t.bg, r: 999 }, [
    E('dot', 0, 0, 8, 8, t.dot), T(t.label, { s, w: 700, c: t.fg }),
  ]);
}

// ---------- buttons & fields ----------
export function button(label, o = {}) {
  const { kind = 'primary', h = 44, icon, fw, s = 14, w, name } = o;
  const k = {
    primary: { bg: C.primary, fg: C.white, stroke: null },
    green: { bg: C.green, fg: C.white, stroke: null },
    secondary: { bg: C.white, fg: C.ink, stroke: C.line },
    soft: { bg: C.alt, fg: C.ink, stroke: C.line },
    danger: { bg: C.redTint, fg: C.red, stroke: C.redLine },
    ghost: { bg: C.white, fg: C.primaryDark, stroke: C.line },
    disabled: { bg: C.grayTint, fg: C.grayText, stroke: C.line },
  }[kind];
  const kids = [];
  if (icon) kids.push(I(icon, 17, k.fg, 2));
  kids.push(T(label, { s, w: 700, c: k.fg }));
  return F(name ?? `button/${label}`, { dir: 'h', gap: 8, mx: 'center', cx: 'center', h, w, fw, pad: [0, 16, 0, 16], bg: k.bg, r: 12, stroke: k.stroke }, kids);
}
export function field(label, value, o = {}) {
  const { icon, right, rightText, placeholder, fw = true, w, h = 46, hint, warn, name, err } = o;
  const inner = [];
  if (icon) inner.push(I(icon, 18, err ? C.red : warn ? C.mustardText : C.muted, 1.8));
  inner.push(T(value, { s: 14, c: placeholder ? C.hint : C.ink, fill: true }));
  if (rightText) {
    inner.push(F('action-right', { dir: 'h', gap: 4, cx: 'center', pad: [4, 8, 4, 8], r: 8 }, [
      ...(right ? [I(right, 15, C.muted, 1.8)] : []),
      T(rightText, { s: 12, w: 700, c: C.muted }),
    ]));
  } else if (right) {
    inner.push(I(right, 18, C.muted, 1.8));
  }
  const box = F(`input/${name ?? label ?? value}`, {
    dir: 'h', gap: 10, cx: 'center', h, fw, w, pad: [0, 14, 0, 14], bg: warn ? '#FFF8E1' : C.white, r: 12,
    stroke: err ? C.red : warn ? C.mustard : C.line, sw: warn || err ? 1.5 : 1,
  }, inner);
  const kids = [];
  if (label) kids.push(T(label, { s: 13, w: 700, c: C.ink }));
  kids.push(box);
  if (hint) kids.push(T(hint, { s: 12, c: err ? C.red : warn ? C.mustardText : C.muted, fill: true }));
  return F(`field/${name ?? label ?? value}`, { dir: 'v', gap: 6, fw, w }, kids);
}
export const avatar = (txt, s = 36) =>
  F('avatar', { dir: 'h', w: s, h: s, mx: 'center', cx: 'center', bg: C.tint, r: s / 2, stroke: '#F4C9AD' }, [T(txt, { s: s * 0.36, w: 700, c: C.primaryDark })]);
export const card = (name, o, kids) => F(name, { bg: C.white, r: 16, stroke: C.line, fx: SHADOW, ...o }, kids);

// ---------- page chrome (1:1 with AdminShell & PublicShell) ----------
export function sidebar(active, h) {
  const item = (key, label, icon) => {
    const on = key === active;
    return F(`nav/${label}`, { dir: 'h', gap: 12, cx: 'center', fw: true, h: 44, pad: [0, 14, 0, 14], bg: on ? C.brandDark : null, r: 12, stroke: on ? C.gold : null }, [
      I(icon, 20, on ? C.gold : C.goldDim, on ? 2.1 : 1.8), T(label, { s: 14, w: on ? 700 : 600, c: on ? C.gold : C.goldDim }),
    ]);
  };
  return F('sidebar', { dir: 'v', w: 248, h, gap: 6, pad: 20, bg: C.brand, strokeSides: [false, true, false, false], stroke: C.brandDark }, [
    F('brand', { dir: 'h', cx: 'center', pad: [0, 0, 18, 0] }, [logoLockup(38, 20, C.gold)]),
    item('orders', 'Daftar Pesanan', 'orders'),
    item('new', 'Catat Pesanan', 'edit'),
    item('dash', 'Dashboard', 'dash'),
    item('ai', 'Input Cepat Chat AI', 'spark'),
    item('analytics', 'Analisis', 'trend'),
    F('spacer', { fw: true, fh: true }),
    F('widget/Aturan Operasional', { dir: 'v', gap: 8, fw: true, pad: 16, bg: C.brandDark, r: 16, stroke: C.gold }, [
      F('widget-icon', { dir: 'h', w: 36, h: 36, mx: 'center', cx: 'center', bg: C.brand, r: 12, stroke: C.gold }, [I('receipt', 18, C.gold, 1.9)]),
      T('Aturan Operasional', { s: 14, w: 600, f: FH, fill: true, c: C.gold }),
      T('Takoyaki tersedia 5, 10, atau 15 pcs per box. Okonomiyaki selalu 1 pcs per box. Tanpa nominal harga.', { s: 12, c: C.goldDim, fill: true, lh: '150%' }),
    ]),
  ]);
}

export const RED_BAR = (bottom = true) => ({ bg: C.brand, strokeSides: bottom ? [false, false, true, false] : [true, false, false, false], stroke: C.brandDark });

export const goldAvatar = (txt, s = 32) =>
  F('avatar', { dir: 'h', w: s, h: s, mx: 'center', cx: 'center', bg: C.brand, r: s / 2, stroke: C.gold }, [T(txt, { s: Math.round(s * 0.36), w: 700, c: C.gold })]);

export function adminHeaderDesktop(title, subtitle) {
  return F('header', { dir: 'h', gap: 16, cx: 'center', fw: true, h: 76, pad: [0, 28, 0, 28], ...RED_BAR() }, [
    F('title', { dir: 'v', gap: 2 }, [
      T(title, { s: 20, w: 600, f: FH, c: C.gold }),
      ...(subtitle ? [T(subtitle, { s: 13, c: C.goldDim })] : []),
    ]),
    spacer(),
    F('profile-group', { dir: 'h', gap: 12, cx: 'center' }, [
      F('profile/Admin', { dir: 'h', gap: 10, cx: 'center', pad: [6, 14, 6, 6], bg: C.brandDark, r: 999, stroke: C.gold }, [
        goldAvatar('AD', 32),
        F('who', { dir: 'v' }, [T('Admin Sumoyaki', { s: 13, w: 700, c: C.gold }), T('Pemilik Usaha', { s: 11, c: C.goldDim })]),
      ]),
      F('button/Keluar Akun', { dir: 'h', gap: 8, cx: 'center', h: 44, pad: [0, 16, 0, 16], bg: C.brandDark, r: 12, stroke: C.gold }, [
        I('logout', 16, C.gold, 2), T('Keluar Akun', { s: 13, w: 700, c: C.gold }),
      ]),
    ]),
  ]);
}

export function adminTopbarMobile() {
  return F('topbar', { dir: 'h', cx: 'center', fw: true, h: 64, pad: [0, 16, 0, 16], ...RED_BAR() }, [
    F('left-group', { dir: 'h', gap: 8, cx: 'center' }, [
      F('button/Menu', { dir: 'h', w: 44, h: 44, mx: 'center', cx: 'center', bg: C.brandDark, r: 12, stroke: C.gold }, [
        I('menu', 20, C.gold, 2),
      ]),
      logoLockup(32, 18, C.gold),
    ]),
    spacer(),
    F('actions', { dir: 'h', gap: 8, cx: 'center' }, [
      F('admin-pill', { dir: 'h', gap: 6, cx: 'center', pad: [4, 10, 4, 6], bg: C.brandDark, r: 999, stroke: C.gold }, [
        goldAvatar('AD', 24),
      ]),
      F('button/Keluar', { dir: 'h', gap: 6, cx: 'center', h: 44, pad: [0, 12, 0, 12], bg: C.brandDark, r: 12, stroke: C.gold }, [
        I('logout', 15, C.gold, 2), T('Keluar', { s: 12, w: 700, c: C.gold }),
      ]),
    ]),
  ]);
}

export function adminBottomNav(active) {
  const it = (k, label, icon) => {
    const on = k === active;
    return F(`tab/${label}`, { dir: 'v', gap: 4, fw: true, cx: 'center', mx: 'center', fh: true }, [
      F('pill', { dir: 'h', w: 44, h: 24, mx: 'center', cx: 'center', r: 999, bg: on ? C.brandDark : null, stroke: on ? C.gold : null }, [
        I(icon, 18, on ? C.gold : C.goldDim, on ? 2.1 : 1.8),
      ]),
      T(label, { s: 11, w: on ? 700 : 600, c: on ? C.gold : C.goldDim }),
    ]);
  };
  return F('bottom-nav', { dir: 'h', fw: true, h: 70, ...RED_BAR(false), pad: [0, 6, 0, 6] }, [
    it('orders', 'Pesanan', 'orders'),
    it('new', 'Catat', 'edit'),
    it('dash', 'Dashboard', 'dash'),
    it('ai', 'Input AI', 'spark'),
    it('analytics', 'Analisis', 'trend'),
  ]);
}

export function publicHeader(w, pad, rightNode) {
  return F('header', { dir: 'h', cx: 'center', fw: true, h: w >= 768 ? 76 : 64, pad: [0, pad, 0, pad], ...RED_BAR() }, [
    logoLockup(w >= 768 ? 38 : 34, w >= 768 ? 21 : 19, C.gold),
    spacer(),
    ...(rightNode ? [rightNode] : []),
  ]);
}

export function publicFooter(w, pad, note = 'Sumoyaki · Pencatatan & Pelacakan Pesanan Takoyaki dan Okonomiyaki') {
  if (w < 768) {
    return F('footer', { dir: 'v', gap: 4, cx: 'center', fw: true, pad: [14, pad, 14, pad], bg: C.alt, strokeSides: [true, false, false, false], stroke: C.line }, [
      T(note, { s: 11, w: 600, c: C.muted, align: 'center', width: w - 2 * pad }),
      T('Takoyaki 5 / 10 / 15 pcs · Okonomiyaki 1 pcs', { s: 11, w: 600, c: C.muted }),
    ]);
  }
  return F('footer', { dir: 'h', cx: 'center', fw: true, h: 52, pad: [0, pad, 0, pad], bg: C.alt, strokeSides: [true, false, false, false], stroke: C.line }, [
    T(note, { s: 12, w: 600, c: C.muted }),
    spacer(),
    T('Takoyaki 5 / 10 / 15 pcs · Okonomiyaki 1 pcs', { s: 12, w: 600, c: C.muted }),
  ]);
}
