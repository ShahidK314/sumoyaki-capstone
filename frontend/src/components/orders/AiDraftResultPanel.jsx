import React from 'react';
import { Link } from 'react-router-dom';
import { Icon, ProductGlyph } from '../icons/SumoyakiIcons';
import { PRODUCTS, TOPPING_OPTIONS, computeQtyPcs } from '../../constants/orderDomain';
import { validateExtractionSchema } from '../../utils/mockAiExtractService';

function describeUncertainField(field) {
  if (field === 'customer_name') {
    return { label: 'Nama Pelanggan', hint: 'Belum terdeteksi dari teks chat' };
  }
  if (field === 'customer_whatsapp') {
    return { label: 'Nomor WhatsApp', hint: 'Belum terdeteksi atau format belum lengkap' };
  }
  if (field === 'fulfillment_date') {
    return { label: 'Tanggal Pemenuhan', hint: 'Tanggal belum pasti atau masih disebut relatif' };
  }
  if (field === 'fulfillment_time') {
    return {
      label: 'Penyebutan Jam',
      hint: 'Jam tidak disimpan ke database; pastikan tanggal sudah tepat',
    };
  }
  if (field === 'items') {
    return { label: 'Daftar Item Pesanan', hint: 'Belum ada item produk yang dikenali' };
  }
  const toppingMatch = field.match(/^items\[(\d+)\]\.topping_option$/);
  if (toppingMatch) {
    return {
      label: `Item #${Number(toppingMatch[1]) + 1}: Pilihan Topping`,
      hint: 'Topping belum terdeteksi (Octopus / Keju / Campur)',
    };
  }
  const sizeMatch = field.match(/^items\[(\d+)\]\.pieces_per_box$/);
  if (sizeMatch) {
    return {
      label: `Item #${Number(sizeMatch[1]) + 1}: Ukuran Isi per Box`,
      hint: 'Ukuran box belum disebutkan jelas di chat',
    };
  }
  return { label: field, hint: 'Perlu diperiksa manual sebelum disimpan' };
}

export default function AiDraftResultPanel({
  draftResult,
  rawText,
  checkedFields = [],
  onToggleCheckedField,
  onEditDraft,
}) {
  if (!draftResult) {
    return (
      <div className="rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] p-6 text-center text-[14px] text-[#6F5A4A]">
        Tempel teks chat WhatsApp lalu tekan <strong>Ekstrak dengan AI</strong> untuk melihat draf pesanan.
      </div>
    );
  }

  const schemaCheck = validateExtractionSchema(draftResult);
  if (!schemaCheck.valid) {
    return (
      <div
        role="alert"
        className="rounded-xl bg-[#FDE7E4] border border-[#F5B7B1] p-4 space-y-2.5 text-[#8A1C13]"
      >
        <div className="flex items-center gap-2 font-bold text-[14px]">
          <Icon name="alert" size={18} />
          <span>Hasil uraian tidak sesuai format yang disepakati</span>
        </div>
        <p className="text-[13px]">
          {schemaCheck.reason} Hasil perlu diperiksa manual dan tidak ada pesanan yang tersimpan otomatis.
        </p>
        <Link
          to="/admin/orders/new"
          state={{ initialDraft: { raw_text: rawText } }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#AE3024] text-white text-[12px] font-bold hover:bg-[#8F241A]"
        >
          <Icon name="edit" size={14} />
          Lanjut ke Formulir Manual
        </Link>
      </div>
    );
  }

  const { extraction, uncertain_fields: uncertainFields = [], warnings = [], model_info: modelInfo } =
    draftResult;
  const items = extraction.items || [];
  const totalBoxes = items.reduce((sum, it) => sum + Number(it.box_quantity || 0), 0);
  const totalPcs = items.reduce(
    (sum, it) => sum + computeQtyPcs(it.box_quantity, it.pieces_per_box),
    0
  );
  const hasCampur = items.some((it) => it.topping_option === 'CAMPUR');

  const uncheckedCount = uncertainFields.filter((f) => !checkedFields.includes(f)).length;

  return (
    <div className="space-y-5">
      {uncertainFields.length > 0 && (
        <section
          role="status"
          aria-label="Daftar Periksa Field Ragu"
          className="rounded-xl bg-[#FFF8E1] border border-[#F4B63F] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#7A4E00] font-bold text-[14px]">
              <Icon name="alert" size={18} />
              <span>
                {uncheckedCount > 0
                  ? `${uncheckedCount} field perlu Anda periksa`
                  : 'Semua field ragu telah ditandai selesai diperiksa'}
              </span>
            </div>
            {onEditDraft && (
              <button
                type="button"
                onClick={onEditDraft}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#F4B63F] text-[11px] font-bold text-[#7A4E00] hover:bg-[#FFF1CC] cursor-pointer"
              >
                <Icon name="edit" size={12} />
                Lengkapi Draft
              </button>
            )}
          </div>
          <p className="text-[12px] text-[#7A4E00]">
            Sistem tidak menebak informasi yang tidak jelas di chat. Periksa daftar periksa berikut sebelum menyimpan:
          </p>
          <ul className="space-y-2" data-testid="uncertain-fields-checklist">
            {uncertainFields.map((field) => {
              const { label, hint } = describeUncertainField(field);
              const isChecked = checkedFields.includes(field);
              return (
                <li
                  key={field}
                  className={`rounded-lg border px-3 py-2 transition-colors ${
                    isChecked
                      ? 'bg-[#E3F2E1]/70 border-[#9CC997] text-[#2F6B3F]'
                      : 'bg-white border-[#F4B63F] text-[#2B1A10]'
                  }`}
                >
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => onToggleCheckedField?.(field)}
                      className="mt-0.5 h-4 w-4 accent-[#AE3024] rounded cursor-pointer"
                    />
                    <div className="min-w-0 flex-1">
                      <span
                        className={`block text-[12px] font-bold ${
                          isChecked ? 'line-through text-[#2F6B3F]' : 'text-[#7A4E00]'
                        }`}
                      >
                        {label}
                      </span>
                      <span className="block text-[11px] text-[#6F5A4A]">{hint}</span>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Customer & Date Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div
          className={`rounded-xl border p-3.5 ${
            uncertainFields.includes('customer_name')
              ? 'bg-[#FFF8E1] border-[#F4B63F]'
              : 'bg-[#FBF4EA] border-[#E6D5C3]'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
            Nama Pelanggan
          </p>
          <p className="mt-1 text-[14px] font-bold text-[#2B1A10]">
            {extraction.customer_name || (
              <span className="text-[#7A4E00] italic">Belum terdeteksi</span>
            )}
          </p>
        </div>

        <div
          className={`rounded-xl border p-3.5 ${
            uncertainFields.includes('customer_whatsapp')
              ? 'bg-[#FFF8E1] border-[#F4B63F]'
              : 'bg-[#FBF4EA] border-[#E6D5C3]'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
            Nomor WhatsApp
          </p>
          <p className="mt-1 text-[14px] font-bold text-[#2B1A10] inline-flex items-center gap-1.5">
            <Icon name="wa" size={15} />
            {extraction.customer_whatsapp || (
              <span className="text-[#7A4E00] italic">Belum terdeteksi</span>
            )}
          </p>
        </div>

        <div
          className={`rounded-xl border p-3.5 ${
            uncertainFields.includes('fulfillment_date')
              ? 'bg-[#FFF8E1] border-[#F4B63F]'
              : 'bg-[#FBF4EA] border-[#E6D5C3]'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
            Tanggal Pemenuhan
          </p>
          <p className="mt-1 text-[14px] font-bold text-[#2B1A10] inline-flex items-center gap-1.5">
            <Icon name="cal" size={15} />
            {extraction.fulfillment_date || (
              <span className="text-[#7A4E00] italic">Perlu diisi manual</span>
            )}
          </p>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="space-y-1.5">
          {warnings.map((warn, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] px-3.5 py-2.5 text-[12px] text-[#6F5A4A]"
            >
              <Icon name="clock" size={15} />
              <span>{warn}</span>
            </div>
          ))}
        </div>
      )}

      {/* Detected Items */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#6F5A4A]">
            Item Terdeteksi ({items.length})
          </h3>
          <span
            data-testid="draft-items-totals"
            className="text-[12px] font-bold text-[#6F5A4A]"
          >
            {items.length} baris · {totalBoxes} box · {totalPcs} pcs
          </span>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl bg-[#FFF8E1] border border-[#F4B63F] p-4 text-[13px] text-[#7A4E00]">
            Belum ada item produk yang dikenali dari chat. Periksa kembali teks atau gunakan formulir manual.
          </div>
        ) : (
          <div className="space-y-2.5">
            {items.map((item, idx) => {
              const productMeta = PRODUCTS[item.product_type];
              const toppingMeta = item.topping_option
                ? TOPPING_OPTIONS[item.topping_option]
                : null;
              const isToppingUncertain =
                !toppingMeta || uncertainFields.includes(`items[${idx}].topping_option`);
              const isSizeUncertain = uncertainFields.includes(`items[${idx}].pieces_per_box`);
              const isItemUncertain = isToppingUncertain || isSizeUncertain;
              const itemQtyPcs = computeQtyPcs(item.box_quantity, item.pieces_per_box);

              return (
                <div
                  key={`${item.product_type}-${idx}`}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                    isItemUncertain
                      ? 'bg-[#FFF8E1] border-[#F4B63F]'
                      : 'bg-white border-[#E6D5C3]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <ProductGlyph productType={item.product_type} size={38} />
                    <div>
                      <p className="text-[14px] font-bold text-[#2B1A10]">
                        {productMeta?.label || item.product_type} · {item.pieces_per_box} pcs ×{' '}
                        {item.box_quantity} box
                      </p>
                      <p className="text-[12px] text-[#6F5A4A]">{itemQtyPcs} pcs</p>
                    </div>
                  </div>

                  {toppingMeta ? (
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-bold"
                      style={{
                        backgroundColor: toppingMeta.bgColor,
                        color: toppingMeta.textColor,
                      }}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: toppingMeta.dotColor }}
                      />
                      {toppingMeta.label}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#F4B63F] text-[11px] font-bold text-[#7A4E00]">
                      <Icon name="alert" size={12} />
                      Topping perlu dipilih
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {hasCampur && (
          <p className="text-[12px] text-[#6F5A4A]">
            Topping <strong>Campur</strong> dicatat sebagai satu pilihan kategori utuh tanpa rincian jumlah per komponen.
          </p>
        )}
      </div>

      {modelInfo?.model_name && (
        <div className="pt-2 border-t border-[#EFE3D5] flex items-center justify-between text-[11px] text-[#6F5A4A]">
          <span>Sumber uraian: {modelInfo.model_name}</span>
          <span>Status: Draf (belum tersimpan)</span>
        </div>
      )}
    </div>
  );
}
