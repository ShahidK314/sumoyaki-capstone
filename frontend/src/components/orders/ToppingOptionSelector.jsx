import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';
import {
  PRODUCTS,
  TOPPING_OPTIONS,
  ALLOWED_TOPPING_KEYS,
  computeQtyPcs,
} from '../../constants/orderDomain';

export function ToppingChip({ toppingKey, toppingOption }) {
  const resolvedKey = toppingKey ?? toppingOption;
  const meta = TOPPING_OPTIONS[resolvedKey];
  if (!meta) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-bold bg-[#FDE7E4] text-[#B42318]">
        Belum dipilih
      </span>
    );
  }

  return (
    <span
      data-testid={`topping-chip-${resolvedKey}`}
      style={{
        backgroundColor: meta.bgColor,
        color: meta.textColor,
      }}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-bold shrink-0"
    >
      <span
        style={{ backgroundColor: meta.dotColor }}
        className="h-2 w-2 rounded-full shrink-0"
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}

export default function ToppingOptionSelector({
  index,
  item,
  error = '',
  onChangeTopping,
}) {
  const productMeta = PRODUCTS[item.product_type] || PRODUCTS.TAKOYAKI;
  const qtyPcs = computeQtyPcs(item.box_quantity, item.pieces_per_box);
  const selectedMeta = TOPPING_OPTIONS[item.topping_option];

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <span
          id={`item-${index}-topping-label`}
          className="block text-[13px] font-bold text-[#2B1A10]"
        >
          Pilihan topping <span className="text-[#B42318]">*</span>
        </span>

        <div
          role="radiogroup"
          aria-labelledby={`item-${index}-topping-label`}
          className="grid grid-cols-3 gap-2 sm:gap-2.5"
        >
          {ALLOWED_TOPPING_KEYS.map((key) => {
            const opt = TOPPING_OPTIONS[key];
            const selected = item.topping_option === key;

            return (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChangeTopping(key)}
                className={`min-h-[44px] px-2 sm:px-3 rounded-xl text-[12px] sm:text-[13px] transition-colors flex items-center justify-center gap-1.5 sm:gap-2 cursor-pointer ${
                  selected
                    ? 'bg-[#FFE9D9] border-2 border-[#AE3024] text-[#8F241A] font-bold'
                    : 'bg-white border border-[#EADCCB] text-[#2B1A10] font-semibold hover:bg-[#FBF4EA]'
                }`}
              >
                <span
                  style={{ backgroundColor: opt.dotColor }}
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  aria-hidden="true"
                />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {error ? (
          <p role="alert" className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B42318]">
            <Icon name="alert" size={14} />
            <span>{error}</span>
          </p>
        ) : (
          <p className="text-[12px] text-[#6F5A4A]">
            Satu pilihan per baris item. <strong>Campur</strong> adalah kombinasi acak yang dicatat sebagai satu pilihan utuh tanpa merinci jumlah tiap komponen.
          </p>
        )}
      </div>

      {/* Ringkasan Baris Item (produk, ukuran box, jumlah box, total pcs, topping_option) */}
      <div
        data-testid={`item-summary-bar-${index}`}
        className="rounded-xl bg-white border border-[#EADCCB] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="text-[13px] text-[#2B1A10]">
          <span className="font-bold">{productMeta.label}</span>
          <span className="text-[#6F5A4A]"> · Box isi {item.pieces_per_box} pcs</span>
          <span className="text-[#6F5A4A]"> · {item.box_quantity || 0} box</span>
          <span className="font-bold text-[#2B1A10]"> ({qtyPcs} pcs)</span>
          {selectedMeta && (
            <span className="sr-only"> · topping_option: {selectedMeta.value}</span>
          )}
        </div>
        <ToppingChip toppingKey={item.topping_option} />
      </div>
    </div>
  );
}
