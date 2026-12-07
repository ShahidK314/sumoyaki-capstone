import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';
import { PRODUCTS, computeQtyPcs } from '../../constants/orderDomain';

export default function ProductAndBoxSelector({
  index,
  item,
  errors = {},
  onChangeProduct,
  onChangePiecesPerBox,
  onChangeBoxQuantity,
  onBlurBoxQuantity,
}) {
  const isTakoyaki = item.product_type === 'TAKOYAKI';
  const productMeta = PRODUCTS[item.product_type] || PRODUCTS.TAKOYAKI;
  const qtyPcs = computeQtyPcs(item.box_quantity, item.pieces_per_box);
  const numericBoxes = Number(item.box_quantity);

  const handleDecrement = () => {
    const current = Number.isInteger(numericBoxes) && numericBoxes > 1 ? numericBoxes - 1 : 1;
    onChangeBoxQuantity(current);
  };

  const handleIncrement = () => {
    const current = Number.isInteger(numericBoxes) && numericBoxes >= 1 ? numericBoxes + 1 : 1;
    onChangeBoxQuantity(Math.min(500, current));
  };

  return (
    <div className="space-y-4">
      {/* Pemilih Produk */}
      <div className="space-y-1.5">
        <span
          id={`item-${index}-product-label`}
          className="block text-[13px] font-bold text-[#2B1A10]"
        >
          Produk <span className="text-[#B42318]">*</span>
        </span>
        <div
          role="radiogroup"
          aria-labelledby={`item-${index}-product-label`}
          className="grid grid-cols-2 gap-2.5"
        >
          {Object.values(PRODUCTS).map((prod) => {
            const selected = item.product_type === prod.value;
            return (
              <button
                key={prod.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChangeProduct(prod.value)}
                className={`min-h-[44px] px-3 rounded-xl text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  selected
                    ? 'bg-[#FFE9D9] border-2 border-[#AE3024] text-[#8F241A] font-bold'
                    : 'bg-white border border-[#EADCCB] text-[#2B1A10] font-semibold hover:bg-[#FBF4EA]'
                }`}
              >
                <span>{prod.label}</span>
              </button>
            );
          })}
        </div>
        {errors.product_type && (
          <p role="alert" className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B42318]">
            <Icon name="alert" size={14} />
            <span>{errors.product_type}</span>
          </p>
        )}
      </div>

      {/* Ukuran Box (isi per box) sesuai BR-10 */}
      <div className="space-y-1.5">
        <span
          id={`item-${index}-size-label`}
          className="block text-[13px] font-bold text-[#2B1A10]"
        >
          Ukuran box (isi per box) <span className="text-[#B42318]">*</span>
        </span>

        {isTakoyaki ? (
          <div
            role="radiogroup"
            aria-labelledby={`item-${index}-size-label`}
            className="grid grid-cols-3 gap-2 sm:gap-2.5"
          >
            {PRODUCTS.TAKOYAKI.allowedPiecesPerBox.map((size) => {
              const selected = Number(item.pieces_per_box) === size;
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => onChangePiecesPerBox(size)}
                  className={`min-h-[44px] px-2 sm:px-3 rounded-xl text-[13px] transition-colors flex items-center justify-center cursor-pointer ${
                    selected
                      ? 'bg-[#FFE9D9] border-2 border-[#AE3024] text-[#8F241A] font-bold'
                      : 'bg-white border border-[#EADCCB] text-[#2B1A10] font-semibold hover:bg-[#FBF4EA]'
                  }`}
                >
                  {size} pcs
                </button>
              );
            })}
          </div>
        ) : (
          <div
            aria-labelledby={`item-${index}-size-label`}
            data-testid={`okonomiyaki-locked-size-${index}`}
            className="min-h-[44px] px-3.5 rounded-xl bg-[#FFE9D9] border-2 border-[#AE3024] text-[#8F241A] text-[13px] font-bold flex items-center justify-center gap-2"
          >
            <Icon name="lock" size={15} className="text-[#8F241A]" />
            <span>1 pcs</span>
          </div>
        )}

        {errors.pieces_per_box ? (
          <p role="alert" className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B42318]">
            <Icon name="alert" size={14} />
            <span>{errors.pieces_per_box}</span>
          </p>
        ) : (
          <p className="text-[12px] text-[#6F5A4A]">{productMeta.helperText}</p>
        )}
      </div>

      {/* Jumlah Box & Total Pcs Otomatis */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor={`item-${index}-box-quantity`}
            className="block text-[13px] font-bold text-[#2B1A10]"
          >
            Jumlah box <span className="text-[#B42318]">*</span>
          </label>
          <div className="inline-flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleDecrement}
              aria-label={`Kurangi jumlah box Item ${index + 1}`}
              className="h-[44px] w-[44px] inline-flex items-center justify-center rounded-xl bg-white border border-[#EADCCB] text-[#2B1A10] hover:bg-[#FBF4EA] transition-colors cursor-pointer"
            >
              <Icon name="minus" size={18} />
            </button>
            <input
              id={`item-${index}-box-quantity`}
              name={`items[${index}].box_quantity`}
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              value={item.box_quantity}
              onChange={(e) => {
                const raw = e.target.value;
                onChangeBoxQuantity(raw === '' ? '' : Number(raw));
              }}
              onBlur={onBlurBoxQuantity}
              aria-invalid={Boolean(errors.box_quantity)}
              aria-describedby={errors.box_quantity ? `item-${index}-box-error` : undefined}
              className={`h-[44px] w-20 text-center rounded-xl bg-white text-[16px] font-bold text-[#2B1A10] tabular-nums ${
                errors.box_quantity
                  ? 'border-[1.5px] border-[#B42318]'
                  : 'border border-[#EADCCB]'
              }`}
            />
            <button
              type="button"
              onClick={handleIncrement}
              aria-label={`Tambah jumlah box Item ${index + 1}`}
              className="h-[44px] w-[44px] inline-flex items-center justify-center rounded-xl bg-white border border-[#EADCCB] text-[#2B1A10] hover:bg-[#FBF4EA] transition-colors cursor-pointer"
            >
              <Icon name="plus" size={18} />
            </button>
          </div>
          {errors.box_quantity && (
            <p
              id={`item-${index}-box-error`}
              role="alert"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              <Icon name="alert" size={14} />
              <span>{errors.box_quantity}</span>
            </p>
          )}
        </div>

        <div className="space-y-1.5 sm:text-right">
          <span className="block text-[13px] font-bold text-[#2B1A10]">
            Total pcs (otomatis)
          </span>
          <output
            htmlFor={`item-${index}-box-quantity`}
            data-testid={`derived-qty-pcs-${index}`}
            aria-label={`Total pcs Item ${index + 1}`}
            className="w-full sm:w-auto min-h-[44px] px-3.5 inline-flex items-center justify-between sm:justify-start gap-2 rounded-xl bg-[#EFE8DF] text-[#2B1A10] tabular-nums"
          >
            <span className="text-[15px] font-bold">{qtyPcs} pcs</span>
            <span className="text-[12px] text-[#6F5A4A]">
              = {qtyPcs > 0 ? `${item.box_quantity} × ${item.pieces_per_box}` : 'isi jumlah box > 0'}
            </span>
          </output>
        </div>
      </div>
    </div>
  );
}
