import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import { Icon, ProductGlyph } from '../components/icons/SumoyakiIcons';
import { PRODUCTS, TOPPING_OPTIONS } from '../constants/orderDomain';
import {
  MAX_CHAT_LENGTH,
  MOCK_CHAT_PRESETS,
  clearPersistedQuickInput,
  loadPersistedQuickInput,
  savePersistedQuickInput,
  simulateExtractChat,
  validateQuickChatText,
} from '../utils/mockAiExtractService';

export default function AiExtractPage() {
  const initialPersisted = loadPersistedQuickInput();
  const [rawText, setRawText] = useState(
    () => initialPersisted?.rawText ?? MOCK_CHAT_PRESETS[0].text
  );
  const [textError, setTextError] = useState('');
  const [draftResult, setDraftResult] = useState(
    () => initialPersisted?.draftResult ?? simulateExtractChat(MOCK_CHAT_PRESETS[0].text)
  );
  const [activeStep, setActiveStep] = useState(() => initialPersisted?.activeStep || 'paste');

  useEffect(() => {
    savePersistedQuickInput({ rawText, draftResult, activeStep });
  }, [rawText, draftResult, activeStep]);

  const handleSelectPreset = (presetText) => {
    setRawText(presetText);
    setTextError('');
  };

  const handleTextChange = (e) => {
    const nextVal = e.target.value;
    setRawText(nextVal);
    if (textError) {
      setTextError(validateQuickChatText(nextVal));
    }
  };

  const handleExtract = (e) => {
    e.preventDefault();
    const error = validateQuickChatText(rawText);
    if (error) {
      setTextError(error);
      return;
    }
    setTextError('');
    const result = simulateExtractChat(rawText);
    setDraftResult(result);
    setActiveStep('review');
  };

  const extraction = draftResult?.extraction;
  const uncertainFields = draftResult?.uncertain_fields || [];
  const warnings = draftResult?.warnings || [];

  return (
    <AdminShell
      title="Input Cepat Chat AI"
      subtitle="Tempel percakapan WhatsApp pelanggan untuk diurai menjadi draf pesanan."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Chat Paste Area */}
        <section
          aria-label="Area Tempel Chat WhatsApp"
          className="lg:col-span-5 bg-white rounded-2xl border border-[#E6D5C3] p-5 sm:p-6 shadow-sm space-y-5 h-fit"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
                Tempel Chat Pelanggan
              </h2>
              <p className="text-[12px] text-[#6F5A4A]">
                Mode data tiruan aktif sebelum layanan AI backend terhubung.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFE9D9] text-[#8F241A] text-[11px] font-bold">
              <Icon name="spark" size={13} />
              Mock AI
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-[12px] font-semibold text-[#6F5A4A]">Pilih contoh chat tiruan:</p>
            <div className="flex flex-wrap gap-2">
              {MOCK_CHAT_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.text)}
                  className="px-3 py-1.5 rounded-xl border border-[#E6D5C3] bg-[#FBF4EA] hover:bg-[#FFE9D9] hover:border-[#AE3024] text-[12px] font-semibold text-[#2B1A10] transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleExtract} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="chat-raw-text"
                className="block text-[13px] font-bold text-[#2B1A10]"
              >
                Teks Percakapan WhatsApp
              </label>
              <textarea
                id="chat-raw-text"
                rows={6}
                value={rawText}
                onChange={handleTextChange}
                aria-invalid={Boolean(textError)}
                aria-describedby={textError ? 'chat-raw-text-error' : undefined}
                placeholder="Tempel chat pesanan WhatsApp di sini..."
                className={`w-full rounded-xl border bg-white px-3.5 py-3 text-[14px] text-[#2B1A10] placeholder:text-[#9A8472] focus:outline-none focus:ring-2 ${
                  textError
                    ? 'border-[#B42318] focus:ring-[#B42318]/25 focus:border-[#B42318]'
                    : 'border-[#D8C3AE] focus:ring-[#AE3024]/30 focus:border-[#AE3024]'
                }`}
              />
              {textError && (
                <p
                  id="chat-raw-text-error"
                  role="alert"
                  className="text-[12px] font-semibold text-[#B42318]"
                >
                  {textError}
                </p>
              )}
              <div className="flex items-center justify-between text-[12px] text-[#6F5A4A]">
                <span className={rawText.length > MAX_CHAT_LENGTH ? 'text-[#B42318] font-bold' : ''}>
                  {rawText.length} / {MAX_CHAT_LENGTH} karakter
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setRawText('');
                    setTextError('');
                    clearPersistedQuickInput();
                  }}
                  className="text-[#AE3024] font-semibold hover:underline cursor-pointer"
                >
                  Bersihkan teks
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] text-white font-bold text-[14px] transition-colors cursor-pointer"
              >
                <Icon name="spark" size={18} />
                Ekstrak dengan AI
              </button>
              <Link
                to="/admin/orders/new"
                state={{
                  initialDraft: {
                    ...(draftResult?.extraction || {}),
                    raw_text: rawText,
                  },
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl border border-[#D8C3AE] bg-[#FBF4EA] hover:bg-[#F3E6D8] text-[#2B1A10] font-semibold text-[13px] transition-colors"
              >
                <Icon name="edit" size={16} />
                Input Manual
              </Link>
            </div>
          </form>
        </section>

        {/* Right Column: Draft Result Preview */}
        <section
          aria-label="Draf Hasil Ekstraksi"
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E6D5C3] p-5 sm:p-6 shadow-sm space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFE3D5]">
            <div>
              <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
                Draf Hasil Ekstraksi
              </h2>
              <p className="text-[12px] text-[#6F5A4A]">
                Draf belum disimpan sebagai pesanan sampai Anda memeriksanya.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {activeStep === 'review' && (
                <button
                  type="button"
                  onClick={() => setActiveStep('paste')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#D8C3AE] bg-[#FBF4EA] hover:bg-[#F3E6D8] text-[#2B1A10] text-[12px] font-semibold cursor-pointer"
                >
                  <Icon name="edit" size={13} />
                  Kembali ke Teks Chat
                </button>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE9D9] text-[#8F241A] text-[12px] font-bold">
                <Icon name="spark" size={14} />
                Belum disimpan
              </span>
            </div>
          </div>

          {rawText.trim() && (
            <div
              data-testid="preserved-raw-chat"
              className="rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] p-3.5 space-y-1"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                Teks Chat Asli Tersimpan
              </p>
              <p className="text-[13px] text-[#2B1A10] whitespace-pre-wrap break-words">{rawText}</p>
            </div>
          )}

          {!extraction ? (
            <div className="rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] p-6 text-center text-[14px] text-[#6F5A4A]">
              Tempel teks chat WhatsApp lalu tekan <strong>Ekstrak dengan AI</strong> untuk melihat draf pesanan.
            </div>
          ) : (
            <div className="space-y-5">
              {uncertainFields.length > 0 && (
                <div
                  role="status"
                  className="rounded-xl bg-[#FFF8E1] border border-[#F4B63F] p-4 space-y-2.5"
                >
                  <div className="flex items-center gap-2 text-[#7A4E00] font-bold text-[14px]">
                    <Icon name="alert" size={18} />
                    <span>{uncertainFields.length} field perlu Anda periksa</span>
                  </div>
                  <p className="text-[12px] text-[#7A4E00]">
                    Sistem tidak menebak informasi yang tidak jelas di chat. Periksa bagian bertanda kuning sebelum menyimpan.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {uncertainFields.map((field) => (
                      <span
                        key={field}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white border border-[#F4B63F] text-[11px] font-bold text-[#7A4E00]"
                      >
                        <Icon name="alert" size={12} />
                        {field}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Customer & Date Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                    Nama Pelanggan
                  </p>
                  <p className="mt-1 text-[14px] font-bold text-[#2B1A10]">
                    {extraction.customer_name || (
                      <span className="text-[#7A4E00] italic">Belum terdeteksi</span>
                    )}
                  </p>
                </div>

                <div className="rounded-xl bg-[#FBF4EA] border border-[#E6D5C3] p-3.5">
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
                <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                  Item Terdeteksi ({extraction.items.length})
                </h3>

                {extraction.items.length === 0 ? (
                  <div className="rounded-xl bg-[#FFF8E1] border border-[#F4B63F] p-4 text-[13px] text-[#7A4E00]">
                    Belum ada item produk yang dikenali dari chat. Periksa kembali teks atau gunakan formulir manual.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {extraction.items.map((item, idx) => {
                      const productMeta = PRODUCTS[item.product_type];
                      const toppingMeta = item.topping_option
                        ? TOPPING_OPTIONS[item.topping_option]
                        : null;
                      const isToppingUncertain = !toppingMeta;

                      return (
                        <div
                          key={`${item.product_type}-${idx}`}
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 ${
                            isToppingUncertain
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
                              <p className="text-[12px] text-[#6F5A4A]">{item.qty_pcs} pcs</p>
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
              </div>
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
