import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';
import {
  formatDateDisplayId,
  getJakartaTodayIso,
  detectTimeMentionWarning,
} from '../../utils/dateUtils';

export default function FulfillmentDateField({
  fulfillmentDate,
  orderNotes,
  dateError = '',
  notesError = '',
  uncertainFields = [],
  rawChatText = '',
  onChangeDate,
  onBlurDate,
  onChangeNotes,
}) {
  const formattedIdDate = formatDateDisplayId(fulfillmentDate);
  const timeWarning = detectTimeMentionWarning(uncertainFields, rawChatText);
  const hasDateUncertainty =
    Array.isArray(uncertainFields) && uncertainFields.includes('fulfillment_date');

  const handleSelectToday = () => {
    onChangeDate(getJakartaTodayIso());
  };

  return (
    <section aria-labelledby="section-jadwal" className="space-y-4 border-t border-[#EADCCB] pt-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3
          id="section-jadwal"
          className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]"
        >
          Jadwal Pemenuhan & Catatan
        </h3>
        <span className="text-[12px] text-[#6F5A4A]">Zona waktu: Asia/Jakarta (WIB)</span>
      </div>

      {timeWarning && (
        <div
          role="status"
          data-testid="fulfillment-time-warning"
          className="flex items-start gap-2.5 rounded-xl bg-[#FFF1CC] border border-[#F4B63F] p-3.5 text-[12px] text-[#7A4E00]"
        >
          <Icon name="clock" size={17} className="mt-0.5 text-[#7A4E00]" />
          <div className="space-y-0.5">
            <p className="font-bold">Perlu diperiksa Admin: Teks menyebut waktu, periksa jadwal</p>
            <p>{timeWarning.message}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="fulfillment_date" className="block text-[13px] font-bold text-[#2B1A10]">
              Tanggal pemenuhan <span className="text-[#B42318]">*</span>
            </label>
            <button
              type="button"
              onClick={handleSelectToday}
              className="min-h-[36px] px-2 -mr-2 rounded-lg text-[12px] font-bold text-[#8F241A] hover:bg-[#FFE9D9]/60 hover:underline transition-colors cursor-pointer"
            >
              Pilih Hari Ini (WIB)
            </button>
          </div>

          <div className="relative flex items-center">
            <span
              className={`pointer-events-none absolute left-3.5 ${
                dateError
                  ? 'text-[#B42318]'
                  : hasDateUncertainty
                  ? 'text-[#7A4E00]'
                  : 'text-[#6F5A4A]'
              }`}
            >
              <Icon name="cal" size={18} />
            </span>
            <input
              id="fulfillment_date"
              name="fulfillment_date"
              type="date"
              value={fulfillmentDate}
              onChange={(e) => onChangeDate(e.target.value)}
              onBlur={onBlurDate}
              aria-invalid={Boolean(dateError)}
              aria-describedby={dateError ? 'fulfillment_date_error' : 'fulfillment_date_hint'}
              className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl text-[14px] text-[#2B1A10] transition-colors ${
                dateError
                  ? 'bg-white border-[1.5px] border-[#B42318]'
                  : hasDateUncertainty
                  ? 'bg-[#FFF8E1] border-[1.5px] border-[#F4B63F]'
                  : 'bg-white border border-[#EADCCB]'
              }`}
            />
          </div>

          {dateError ? (
            <p
              id="fulfillment_date_error"
              role="alert"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              <Icon name="alert" size={14} />
              <span>{dateError}</span>
            </p>
          ) : formattedIdDate ? (
            <p
              id="fulfillment_date_hint"
              data-testid="formatted-fulfillment-date"
              className="text-[12px] font-semibold text-[#2F6B3F]"
            >
              Jadwal terpilih: <span>{formattedIdDate}</span> (WIB · hanya tanggal, tanpa jam)
            </p>
          ) : (
            <p id="fulfillment_date_hint" className="text-[12px] text-[#6F5A4A]">
              Format tampilan DD/MM/YYYY (Asia/Jakarta). Hanya tanggal yang disimpan; tidak ada kolom jam.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="order_notes" className="block text-[13px] font-bold text-[#2B1A10]">
            Catatan pesanan <span className="font-normal text-[#6F5A4A]">(opsional)</span>
          </label>
          <input
            id="order_notes"
            name="notes"
            type="text"
            value={orderNotes}
            onChange={(e) => onChangeNotes(e.target.value)}
            aria-invalid={Boolean(notesError)}
            aria-describedby={notesError ? 'order_notes_error' : 'order_notes_hint'}
            placeholder="Catatan tambahan pengantaran atau kemasan"
            className={`w-full min-h-[44px] px-3.5 rounded-xl bg-white text-[14px] text-[#2B1A10] placeholder:text-[#756050] ${
              notesError ? 'border-[1.5px] border-[#B42318]' : 'border border-[#EADCCB]'
            }`}
          />
          {notesError ? (
            <p
              id="order_notes_error"
              role="alert"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              <Icon name="alert" size={14} />
              <span>{notesError}</span>
            </p>
          ) : (
            <p id="order_notes_hint" className="text-[12px] text-[#6F5A4A]">
              Opsional untuk keterangan umum pesanan (bukan rincian komponen topping).
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
