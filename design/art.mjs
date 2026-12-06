import { C, F, E, R } from './lib.mjs';

// Seigaiha (Japanese wave) pattern: rows drawn top to bottom, each scale filled with the ground colour so lower rows overlap upper ones.
export function seigaiha(name, w, h, r, ground, line, x = 0, y = 0) {
  const kids = [];
  const rows = Math.ceil(h / (r / 2)) + 2;
  const cols = Math.ceil(w / (2 * r)) + 2;
  for (let j = 0; j < rows; j++) {
    const cy = j * (r / 2) - r / 2;
    for (let i = -1; i < cols; i++) {
      const cx = i * 2 * r + (j % 2 ? r : 0);
      [1, 0.72, 0.44].forEach((f, n) =>
        kids.push(E(`wave-${j}-${i}-${n}`, cx - r * f, cy - r * f, 2 * r * f, 2 * r * f, ground, { stroke: line, strokeWeight: 1.4 })));
    }
  }
  return F(name, { w, h, clip: true, x, y }, kids);
}

const zig = (name, pts, color, sw) => ({ type: 'vector', name, points: pts, closed: false, x: 0, y: 0, props: { fill: 'none', stroke: color, strokeWeight: sw, strokeCap: 'round', strokeJoin: 'round' } });
const dots = (k, list, color = '#25402A') => list.map(([x, y, s], i) => E(`nori-${i}`, x * k, y * k, s * k, s * k * 0.8, color));

function takoBall(cx, cy, r, k) {
  const c = (v) => v * k;
  return [
    E('ball', c(cx - r), c(cy - r), c(2 * r), c(2 * r), '#D98A2B', { stroke: '#6B3410', strokeWeight: 2 }),
    E('sauce', c(cx - 0.72 * r), c(cy - 0.86 * r), c(1.44 * r), c(1.1 * r), '#6B3410E6'),
    E('shine', c(cx + 0.18 * r), c(cy - 0.72 * r), c(0.34 * r), c(0.2 * r), '#FFFFFF59'),
    zig('mayo', [[cx - 0.6 * r, cy - 0.45 * r], [cx - 0.3 * r, cy - 0.12 * r], [cx - 0.05 * r, cy - 0.5 * r], [cx + 0.25 * r, cy - 0.15 * r], [cx + 0.55 * r, cy - 0.5 * r]].map(([x, y]) => [c(x), c(y)]), '#FFF3D6', Math.max(1.6, 2.2 * k)),
    ...dots(k, [[cx - 0.5 * r, cy + 0.1 * r, 4], [cx + 0.1 * r, cy + 0.2 * r, 4], [cx - 0.15 * r, cy - 0.7 * r, 3.5], [cx + 0.45 * r, cy + 0.0 * r, 3.5], [cx - 0.1 * r, cy + 0.5 * r, 3]].map(([x, y, s]) => [x, y, s])),
    zig('bonito', [[cx + 0.2 * r, cy + 0.45 * r], [cx + 0.35 * r, cy + 0.25 * r], [cx + 0.5 * r, cy + 0.42 * r]].map(([x, y]) => [c(x), c(y)]), '#F0B07A', Math.max(1.2, 1.6 * k)),
  ];
}

// Takoyaki on a bamboo skewer + okonomiyaki on a plate. Unit box 460 x 340, scaled by k.
export function foodArt(k = 1) {
  const c = (v) => v * k;
  const kids = [];
  // plate shadow + plate
  kids.push(E('plate-shadow', c(18), c(258), c(300), c(76), '#2B1A1033'));
  kids.push(E('plate', c(10), c(238), c(300), c(86), '#FFFFFF', { stroke: '#EADCCB', strokeWeight: 2 }));
  kids.push(E('plate-inner', c(34), c(252), c(252), c(58), '#FBF4EA'));
  // okonomiyaki: edge, top, sauce, mayo, nori, bonito
  kids.push(E('oko-edge', c(40), c(212), c(240), c(96), '#B8721F', { stroke: '#6B3410', strokeWeight: 2 }));
  kids.push(E('oko-top', c(40), c(196), c(240), c(96), '#E6A951', { stroke: '#6B3410', strokeWeight: 2 }));
  kids.push(E('oko-sauce', c(58), c(206), c(204), c(74), '#7A3A12'));
  [[84, 256, 118, 222, 152, 256, 186, 222, 220, 256, 246, 228], [92, 238, 126, 208, 160, 238, 194, 208, 228, 238]].forEach((p, i) => {
    const pts = []; for (let n = 0; n < p.length; n += 2) pts.push([c(p[n]), c(p[n + 1])]);
    kids.push(zig(`oko-mayo-${i + 1}`, pts, '#FFF3D6', Math.max(1.8, 2.8 * k)));
  });
  kids.push(...dots(k, [[100, 232, 7], [140, 244, 6], [178, 226, 7], [214, 240, 6], [124, 218, 5], [196, 252, 6], [236, 226, 5], [160, 258, 5]]));
  kids.push(...[[110, 250], [170, 236], [210, 222], [150, 220]].map(([x, y], i) => zig(`oko-bonito-${i}`, [[c(x), c(y)], [c(x + 8), c(y - 8)], [c(x + 14), c(y)]], '#F0B07A', Math.max(1.2, 1.8 * k))));
  // skewer
  kids.push(zig('skewer', [[c(250), c(300)], [c(440), c(24)]], '#D8B27A', Math.max(3, 5 * k)));
  // takoyaki balls along the skewer
  [[300, 228, 40], [352, 148, 42], [404, 70, 40]].forEach(([x, y, r], i) => kids.push(F(`takoyaki-${i + 1}`, { w: c(460), h: c(340) }, takoBall(x, y, r, k))));
  return F('illustration/Takoyaki dan Okonomiyaki', { w: c(460), h: c(340) }, kids);
}
