import React from 'react';

const ICON_PATHS = {
  search: 'M 17.5 11 A 6.5 6.5 0 1 1 4.5 11 A 6.5 6.5 0 1 1 17.5 11 Z M 16 16 L 20.5 20.5',
  dash: 'M 4 4 H 10.5 V 10.5 H 4 Z M 13.5 4 H 20 V 10.5 H 13.5 Z M 4 13.5 H 10.5 V 20 H 4 Z M 13.5 13.5 H 20 V 20 H 13.5 Z',
  orders: 'M 5 4 H 19 V 21 H 5 Z M 9 9 L 15 9 M 9 13 L 15 13 M 9 17 L 12 17',
  cal: 'M 4 6 H 20 V 20 H 4 Z M 4 10.5 L 20 10.5 M 8.5 3.5 L 8.5 7.5 M 15.5 3.5 L 15.5 7.5',
  chev: 'M 6 9 L 12 15 L 18 9',
  chevL: 'M 15 6 L 9 12 L 15 18',
  plus: 'M 12 5 L 12 19 M 5 12 L 19 12',
  minus: 'M 5 12 L 19 12',
  check: 'M 5 12.5 L 9.5 17 L 19 7.5',
  x: 'M 6 6 L 18 18 M 18 6 L 6 18',
  spark: 'M 12 3 L 13.8 9 L 20 11 L 13.8 13 L 12 19 L 10.2 13 L 4 11 L 10.2 9 Z M 19 17 L 19 21 M 17 19 L 21 19',
  user: 'M 16 8 A 4 4 0 1 1 8 8 A 4 4 0 1 1 16 8 Z M 4.5 20 C 4.5 15 19.5 15 19.5 20',
  eye: 'M 2.5 12 C 5 7 8.5 5.5 12 5.5 C 15.5 5.5 19 7 21.5 12 C 19 17 15.5 18.5 12 18.5 C 8.5 18.5 5 17 2.5 12 Z M 14.6 12 A 2.6 2.6 0 1 1 9.4 12 A 2.6 2.6 0 1 1 14.6 12 Z',
  alert: 'M 12 4 L 21 19.5 L 3 19.5 Z M 12 10 L 12 14 M 12 16.8 L 12 17.2',
  edit: 'M 4 20 L 8 19 L 19 8 L 16 5 L 5 16 Z',
  clock: 'M 20.5 12 A 8.5 8.5 0 1 1 3.5 12 A 8.5 8.5 0 1 1 20.5 12 Z M 12 7 L 12 12 L 15.5 14',
  chat: 'M 4 5 L 20 5 L 20 16 L 10 16 L 5 20 L 5 16 L 4 16 Z',
  lock: 'M 5 11 H 19 V 20 H 5 Z M 8 11 L 8 8 C 8 3.5 16 3.5 16 8 L 16 11',
  info: 'M 20.5 12 A 8.5 8.5 0 1 1 3.5 12 A 8.5 8.5 0 1 1 20.5 12 Z M 12 11 L 12 16 M 12 8 L 12 8.4',
  copy: 'M 8 8 H 20 V 20 H 8 Z M 16 8 L 16 4 L 4 4 L 4 16 L 8 16',
  trend: 'M 4 16 L 9 11 L 13 14 L 20 6 M 15 6 L 20 6 L 20 11',
  wa: 'M 20.5 12 A 8.5 8.5 0 1 1 3.5 12 A 8.5 8.5 0 1 1 20.5 12 Z M 9 9 C 9 13 11 15 15 15',
  receipt: 'M 6 3 L 18 3 L 18 21 L 15 19 L 12 21 L 9 19 L 6 21 Z M 9 8 L 15 8 M 9 12 L 15 12',
  home: 'M 3 10.5 L 12 3 L 21 10.5 V 20 H 15 V 14 H 9 V 20 H 3 Z',
  logout: 'M 9 21 H 5 A 2 2 0 0 1 3 19 V 5 A 2 2 0 0 1 5 3 H 9 M 16 17 L 21 12 L 16 7 M 21 12 H 9',
  trash: 'M 4 7 H 20 M 9 7 V 4 H 15 V 7 M 6 7 L 7 20 H 17 L 18 7 M 10 11 V 16 M 14 11 V 16',
  menu: 'M 4 7 H 20 M 4 12 H 20 M 4 17 H 20',
  box: 'M 12 3 L 20 7.5 V 16.5 L 12 21 L 4 16.5 V 7.5 Z M 12 12 L 20 7.5 M 12 12 L 4 7.5 M 12 12 V 21',
  download: 'M 12 4 L 12 15 M 7 10.5 L 12 15.5 L 17 10.5 M 4.5 19.5 H 19.5',
};

export function Icon({ name, size = 20, className = '', strokeWidth = 1.9 }) {
  const d = ICON_PATHS[name] || ICON_PATHS.info;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

export function LogoMark({ size = 36, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      className={`shrink-0 rounded-full ${className}`}
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="18" fill="#F9CB4B" />
      <ellipse cx="18" cy="13.5" rx="8" ry="8.5" fill="#AE3024" />
      <circle cx="14.9" cy="13.7" r="1.7" fill="#F9CB4B" />
      <circle cx="21.1" cy="13.7" r="1.7" fill="#F9CB4B" />
      <path d="M 12 21 C 8 24 8 28 5 29" stroke="#AE3024" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 15 22 C 14 26 12 30 11 32" stroke="#AE3024" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 21 22 C 22 26 24 30 25 32" stroke="#AE3024" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 24 21 C 28 24 28 28 31 29" stroke="#AE3024" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function LogoLockup({
  size = 36,
  textClass = 'text-[#F9CB4B] text-[19px]',
  iconClass = '',
  className = '',
}) {
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <LogoMark size={size} className={iconClass} />
      <span className={`font-heading font-bold tracking-tight whitespace-nowrap ${textClass}`}>
        Sumoyaki
      </span>
    </span>
  );
}

export function ProductGlyph({ productType = 'TAKOYAKI', size = 40 }) {
  const isTakoyaki = productType === 'TAKOYAKI';
  return (
    <span
      style={{ width: size, height: size }}
      className="inline-flex shrink-0 items-center justify-center rounded-xl border border-[#EADCCB] bg-[#FFF6EC]"
      aria-hidden="true"
    >
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        {isTakoyaki ? (
          <>
            <circle cx="20" cy="20" r="12" fill="#D98A2B" stroke="#8A4B12" strokeWidth="1.5" />
            <ellipse cx="16.5" cy="14.5" rx="3.5" ry="2.5" fill="#FFFFFF" fillOpacity="0.45" />
            <path d="M 14 24 L 26 18 M 16 28 L 28 22" stroke="#6B3410" strokeWidth="2" strokeLinecap="round" />
          </>
        ) : (
          <>
            <ellipse cx="20" cy="20.5" rx="15" ry="9.5" fill="#E6A951" stroke="#8A4B12" strokeWidth="1.5" />
            <path
              d="M 11 22 L 17 17 L 23 23 L 29 18"
              stroke="#6B3410"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
      </svg>
    </span>
  );
}

export function SeigaihaPattern({ id = 'seigaiha-pattern', className = '' }) {
  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      width="100%"
      height="100%"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} x="0" y="0" width="76" height="38" patternUnits="userSpaceOnUse">
          <g fill="#AE3024" stroke="#8F241A" strokeWidth="1.4">
            <circle cx="38" cy="38" r="38" />
            <circle cx="38" cy="38" r="27.4" />
            <circle cx="38" cy="38" r="16.7" />
            <circle cx="0" cy="19" r="38" />
            <circle cx="0" cy="19" r="27.4" />
            <circle cx="0" cy="19" r="16.7" />
            <circle cx="76" cy="19" r="38" />
            <circle cx="76" cy="19" r="27.4" />
            <circle cx="76" cy="19" r="16.7" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function TakoBallSvg({ cx, cy, r }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#D98A2B" stroke="#6B3410" strokeWidth="2" />
      <ellipse cx={cx} cy={cy - 0.31 * r} rx={0.72 * r} ry={0.55 * r} fill="#6B3410" fillOpacity="0.9" />
      <ellipse cx={cx + 0.35 * r} cy={cy - 0.62 * r} rx={0.17 * r} ry={0.1 * r} fill="#FFFFFF" fillOpacity="0.35" />
      <polyline
        points={`${cx - 0.6 * r},${cy - 0.45 * r} ${cx - 0.3 * r},${cy - 0.12 * r} ${cx - 0.05 * r},${cy - 0.5 * r} ${cx + 0.25 * r},${cy - 0.15 * r} ${cx + 0.55 * r},${cy - 0.5 * r}`}
        fill="none"
        stroke="#FFF3D6"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx={cx - 0.5 * r + 2} cy={cy + 0.1 * r + 1.6} rx="2" ry="1.6" fill="#25402A" />
      <ellipse cx={cx + 0.1 * r + 2} cy={cy + 0.2 * r + 1.6} rx="2" ry="1.6" fill="#25402A" />
      <ellipse cx={cx - 0.15 * r + 1.75} cy={cy - 0.7 * r + 1.4} rx="1.75" ry="1.4" fill="#25402A" />
      <ellipse cx={cx + 0.45 * r + 1.75} cy={cy + 1.4} rx="1.75" ry="1.4" fill="#25402A" />
      <ellipse cx={cx - 0.1 * r + 1.5} cy={cy + 0.5 * r + 1.2} rx="1.5" ry="1.2" fill="#25402A" />
      <polyline
        points={`${cx + 0.2 * r},${cy + 0.45 * r} ${cx + 0.35 * r},${cy + 0.25 * r} ${cx + 0.5 * r},${cy + 0.42 * r}`}
        fill="none"
        stroke="#F0B07A"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

export function SumoyakiFoodIllustration({ className = '' }) {
  return (
    <svg
      viewBox="0 0 460 340"
      fill="none"
      className={`select-none ${className}`}
      aria-hidden="true"
    >
      {/* Plate shadow + ceramic plate */}
      <ellipse cx="168" cy="296" rx="150" ry="38" fill="#2B1A10" fillOpacity="0.2" />
      <ellipse cx="160" cy="281" rx="150" ry="43" fill="#FFFFFF" stroke="#EADCCB" strokeWidth="2" />
      <ellipse cx="160" cy="281" rx="126" ry="29" fill="#FBF4EA" />

      {/* Okonomiyaki savory pancake */}
      <ellipse cx="160" cy="260" rx="120" ry="48" fill="#B8721F" stroke="#6B3410" strokeWidth="2" />
      <ellipse cx="160" cy="244" rx="120" ry="48" fill="#E6A951" stroke="#6B3410" strokeWidth="2" />
      <ellipse cx="160" cy="243" rx="102" ry="37" fill="#7A3A12" />

      {/* Mayo zigzags */}
      <polyline
        points="84,256 118,222 152,256 186,222 220,256 246,228"
        fill="none"
        stroke="#FFF3D6"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="92,238 126,208 160,238 194,208 228,238"
        fill="none"
        stroke="#FFF3D6"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Aonori & Katsuobushi */}
      {[
        [100, 232, 3.5],
        [140, 244, 3],
        [178, 226, 3.5],
        [214, 240, 3],
        [124, 218, 2.5],
        [196, 252, 3],
        [236, 226, 2.5],
        [160, 258, 2.5],
      ].map(([x, y, s], idx) => (
        <ellipse key={idx} cx={x + s} cy={y + s * 0.8} rx={s} ry={s * 0.8} fill="#25402A" />
      ))}
      {[
        [110, 250],
        [170, 236],
        [210, 222],
        [150, 220],
      ].map(([x, y], idx) => (
        <polyline
          key={idx}
          points={`${x},${y} ${x + 8},${y - 8} ${x + 14},${y}`}
          fill="none"
          stroke="#F0B07A"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {/* Bamboo skewer & 3 Takoyaki balls */}
      <line x1="250" y1="300" x2="440" y2="24" stroke="#D8B27A" strokeWidth="5" strokeLinecap="round" />
      <TakoBallSvg cx={300} cy={228} r={40} />
      <TakoBallSvg cx={352} cy={148} r={42} />
      <TakoBallSvg cx={404} cy={70} r={40} />
    </svg>
  );
}
