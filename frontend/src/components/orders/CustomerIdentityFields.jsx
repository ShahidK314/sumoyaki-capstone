import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';
import { normalizeWhatsappNumber } from '../../utils/whatsappUtils';

export default function CustomerIdentityFields({
  customerName,
  customerWhatsapp,
  nameError = '',
  whatsappError = '',
  onChangeName,
  onChangeWhatsapp,
  onBlurName,
  onBlurWhatsapp,
}) {
  const normalizedPreview = !whatsappError && customerWhatsapp.trim()
    ? normalizeWhatsappNumber(customerWhatsapp)
    : '';

  return (
    <section aria-labelledby="section-pelanggan" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3
          id="section-pelanggan"
          className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#6F5A4A]"
        >
          Data Pelanggan
        </h3>
        <span className="text-[12px] text-[#6F5A4A]">Digunakan untuk identitas & pelacakan pesanan</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Nama Pelanggan */}
        <div className="space-y-1.5">
          <label htmlFor="customer_name" className="block text-[13px] font-bold text-[#2B1A10]">
            Nama pelanggan <span className="text-[#B42318]">*</span>
          </label>
          <div className="relative flex items-center">
            <span
              className={`pointer-events-none absolute left-3.5 ${
                nameError ? 'text-[#B42318]' : 'text-[#6F5A4A]'
              }`}
            >
              <Icon name="user" size={18} />
            </span>
            <input
              id="customer_name"
              name="customer_name"
              type="text"
              autoComplete="name"
              value={customerName}
              onChange={(e) => onChangeName(e.target.value)}
              onBlur={onBlurName}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'customer_name_error' : 'customer_name_hint'}
              placeholder="Contoh: Ibu Rina"
              className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-white text-[14px] text-[#2B1A10] placeholder:text-[#756050] transition-colors ${
                nameError
                  ? 'border-[1.5px] border-[#B42318]'
                  : 'border border-[#EADCCB]'
              }`}
            />
          </div>
          {nameError ? (
            <p
              id="customer_name_error"
              role="alert"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              <Icon name="alert" size={14} />
              <span>{nameError}</span>
            </p>
          ) : (
            <p id="customer_name_hint" className="text-[12px] text-[#6F5A4A]">
              Nama pemesan sesuai percakapan atau buku pesanan.
            </p>
          )}
        </div>

        {/* Nomor WhatsApp */}
        <div className="space-y-1.5">
          <label htmlFor="customer_whatsapp" className="block text-[13px] font-bold text-[#2B1A10]">
            Nomor WhatsApp <span className="text-[#B42318]">*</span>
          </label>
          <div className="relative flex items-center">
            <span
              className={`pointer-events-none absolute left-3.5 ${
                whatsappError ? 'text-[#B42318]' : 'text-[#6F5A4A]'
              }`}
            >
              <Icon name="wa" size={18} />
            </span>
            <input
              id="customer_whatsapp"
              name="customer_whatsapp"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={customerWhatsapp}
              onChange={(e) => onChangeWhatsapp(e.target.value)}
              onBlur={onBlurWhatsapp}
              aria-invalid={Boolean(whatsappError)}
              aria-describedby={whatsappError ? 'customer_whatsapp_error' : 'customer_whatsapp_hint'}
              placeholder="08xx-xxxx-xxxx"
              className={`w-full min-h-[44px] pl-10 pr-3.5 rounded-xl bg-white text-[14px] text-[#2B1A10] placeholder:text-[#756050] transition-colors ${
                whatsappError
                  ? 'border-[1.5px] border-[#B42318]'
                  : 'border border-[#EADCCB]'
              }`}
            />
          </div>
          {whatsappError ? (
            <p
              id="customer_whatsapp_error"
              role="alert"
              className="flex items-center gap-1.5 text-[12px] font-semibold text-[#B42318]"
            >
              <Icon name="alert" size={14} />
              <span>{whatsappError}</span>
            </p>
          ) : normalizedPreview && /^\+628[1-9][0-9]{6,11}$/.test(normalizedPreview) ? (
            <p id="customer_whatsapp_hint" className="text-[12px] text-[#2F6B3F] font-semibold">
              Akan disimpan sebagai format standar: <code className="font-bold">{normalizedPreview}</code>
            </p>
          ) : (
            <p id="customer_whatsapp_hint" className="text-[12px] text-[#6F5A4A]">
              Otomatis dinormalisasi ke format <code className="font-semibold">+62</code> untuk verifikasi pelacakan.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
