import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';
import { TOPPING_OPTIONS } from '../../constants/orderDomain';

export const formatInt = (value) => {
  const num = Number(value) || 0;
  return num.toLocaleString('id-ID');
};

export function MetricProgressBar({
  label,
  value,
  max,
  color,
  badgeBg,
  badgeText,
  totalForPct = null,
}) {
  const safeMax = max > 0 ? max : 1;
  const pctForBar =
    value > 0 ? Math.max(4, Math.min(100, Math.round((value / safeMax) * 100))) : 0;
  const pct = totalForPct && totalForPct > 0 ? Math.round((value / totalForPct) * 100) : null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-[14px]">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
          {badgeBg ? (
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] font-bold"
              style={{ backgroundColor: badgeBg, color: badgeText || color }}
            >
              {label}
            </span>
          ) : (
            <span className="font-semibold text-[#2B1A10] truncate">{label}</span>
          )}
        </div>
        <div className="flex items-baseline gap-1.5 shrink-0 tabular-nums">
          <span className="font-bold text-[#2B1A10]">{formatInt(value)}</span>
          {pct !== null && <span className="text-[12px] text-[#6F5A4A]">{pct}%</span>}
        </div>
      </div>
      <div
        role="progressbar"
        aria-label={`Proporsi ${label}`}
        aria-valuenow={pct ?? pctForBar}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full rounded-full bg-[#EFE8DF] overflow-hidden"
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${pctForBar}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export function CardHeader({ title, subtitle, icon, onDark = false }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
          onDark ? 'bg-white/20 text-white' : 'bg-[#FFE9D9] text-[#AE3024]'
        }`}
      >
        <Icon name={icon} size={19} />
      </span>
      <div className="min-w-0">
        <h2
          className={`font-heading text-[16px] font-semibold leading-snug ${
            onDark ? 'text-white' : 'text-[#2B1A10]'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p className={`text-[12px] ${onDark ? 'text-[#FFE9D9]' : 'text-[#6F5A4A]'}`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}

export default function ProductPortionCard({
  title,
  piecesPerBox,
  categoryLabel = 'Takoyaki',
  portionLabel = 'Porsi dari Takoyaki',
  orderCount = 0,
  boxQuantity = 0,
  qtyPcs = 0,
  sharePct = 0,
  toppings = {},
  className = '',
}) {
  const safeOrders = Number(orderCount) || 0;
  const safeBoxes = Number(boxQuantity) || 0;
  const derivedPcs = Number(qtyPcs) || safeBoxes * (Number(piecesPerBox) || 0);
  const toppingItems = [
    { key: 'OCTOPUS', token: TOPPING_OPTIONS.OCTOPUS },
    { key: 'KEJU', token: TOPPING_OPTIONS.KEJU },
    { key: 'CAMPUR', token: TOPPING_OPTIONS.CAMPUR },
  ];

  return (
    <article
      aria-label={`Kartu ${title}`}
      className={`rounded-2xl bg-white border border-[#EADCCB] shadow-2xs p-5 sm:p-6 space-y-3.5 ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="font-heading text-[16px] font-semibold text-[#2B1A10]">{title}</h2>
          <span className="inline-flex items-center rounded-full bg-[#FFE9D9] px-2.5 py-0.5 text-[12px] font-bold text-[#8F241A]">
            {piecesPerBox} pcs / box
          </span>
        </div>
        <span className="text-[12px] font-semibold text-[#6F5A4A] shrink-0">{categoryLabel}</span>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="font-heading text-[36px] font-semibold leading-none text-[#2B1A10] tabular-nums">
          {formatInt(safeOrders)}
        </span>
        <span className="text-[13px] text-[#6F5A4A]">pesanan</span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-0.5">
        <div className="min-w-0">
          <p className="text-[11px] leading-tight text-[#6F5A4A]">Jumlah box</p>
          <p className="text-[15px] font-bold text-[#2B1A10] tabular-nums mt-0.5">
            {formatInt(boxQuantity)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] leading-tight text-[#6F5A4A]">Total pcs</p>
          <p className="text-[15px] font-bold text-[#2B1A10] tabular-nums mt-0.5">
            {formatInt(derivedPcs)}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] leading-tight text-[#6F5A4A]">{portionLabel}</p>
          <p className="text-[15px] font-bold text-[#2B1A10] tabular-nums mt-0.5">{sharePct}%</p>
        </div>
      </div>

      <hr className="border-[#EADCCB]" />

      <div className="space-y-2.5">
        {toppingItems.map(({ key, token }) => (
          <MetricProgressBar
            key={key}
            label={token.label}
            value={Number(toppings?.[key]) || 0}
            max={safeOrders}
            color={token.dotColor}
            badgeBg={token.bgColor}
            badgeText={token.textColor}
          />
        ))}
      </div>
    </article>
  );
}
