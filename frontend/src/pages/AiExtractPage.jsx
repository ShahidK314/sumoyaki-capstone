import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminShell from '../components/layout/AdminShell';
import AiDraftResultPanel from '../components/orders/AiDraftResultPanel';
import AiDraftCorrectionForm from '../components/orders/AiDraftCorrectionForm';
import FormErrorBanner from '../components/orders/FormErrorBanner';
import { Icon } from '../components/icons/SumoyakiIcons';
import { PRODUCTS, buildOrderItemPayload } from '../constants/orderDomain';
import { normalizeWhatsappNumber } from '../utils/whatsappUtils';
import { validateFullOrderForm, mapApiErrorToFormState } from '../utils/orderFormValidation';
import { simulateCreateOrder } from '../utils/mockOrderService';
import { scrollElementIntoViewOrTop } from '../utils/scrollUtils';
import apiClient from '../api/apiClient';
import {
  MAX_CHAT_LENGTH,
  MOCK_CHAT_PRESETS,
  clearPersistedQuickInput,
  extractChatDraftMock,
  loadPersistedQuickInput,
  mapAiExtractError,
  savePersistedQuickInput,
  simulateExtractChat,
  validateExtractionSchema,
  validateQuickChatText,
} from '../utils/mockAiExtractService';

const DEFAULT_USE_API = import.meta.env.MODE !== 'test';

async function extractChatDraftViaApi(rawText, { signal } = {}) {
  const response = await apiClient.post('/ai/extractions', { raw_text: rawText }, { signal });
  return response?.data?.data;
}

function isAbortedRequestError(err) {
  return (
    err?.code === 'ERR_CANCELED' ||
    err?.name === 'AbortError' ||
    err?.name === 'CanceledError'
  );
}

async function confirmAiDraftViaApi(payload, draftResult) {
  const draftId = draftResult?.draft_id || payload?.draft_id;
  const response = await apiClient.post(`/ai/drafts/${encodeURIComponent(draftId)}/confirm`, payload);
  return response?.data?.data?.order || response?.data?.data;
}

export default function AiExtractPage({
  initialDraftResult = null,
  onExtract = DEFAULT_USE_API ? extractChatDraftViaApi : extractChatDraftMock,
  onConfirmOrder = DEFAULT_USE_API ? confirmAiDraftViaApi : null,
}) {
  const initialPersisted = loadPersistedQuickInput();
  const hasPersistedDraft = Boolean(initialPersisted && 'draftResult' in initialPersisted);
  const [rawText, setRawText] = useState(
    () => initialPersisted?.rawText ?? MOCK_CHAT_PRESETS[0].text
  );
  const [textError, setTextError] = useState('');
  const [draftResult, setDraftResult] = useState(
    () =>
      initialDraftResult ??
      (hasPersistedDraft
        ? initialPersisted.draftResult
        : simulateExtractChat(MOCK_CHAT_PRESETS[0].text))
  );
  const [activeStep, setActiveStep] = useState(() => initialPersisted?.activeStep || 'paste');
  const [processStatus, setProcessStatus] = useState('idle');
  const [extractError, setExtractError] = useState(null);
  const [isEditingDraft, setIsEditingDraft] = useState(false);
  const [checkedUncertainFields, setCheckedUncertainFields] = useState([]);
  const [confirmBanner, setConfirmBanner] = useState({ title: '', message: '', summaryList: [] });
  const [isConfirming, setIsConfirming] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(
    () =>
      initialDraftResult?.confirmed_order ||
      initialPersisted?.confirmedOrder ||
      initialPersisted?.draftResult?.confirmed_order ||
      null
  );
  const [successToast, setSuccessToast] = useState(null);
  const confirmLockRef = useRef(false);
  const extractAbortRef = useRef(null);
  const successToastRef = useRef(null);
  const confirmBannerRef = useRef(null);

  useEffect(() => {
    if (!successToast) return;
    scrollElementIntoViewOrTop(successToastRef.current);
  }, [successToast]);

  useEffect(() => {
    if (!confirmBanner.message && confirmBanner.summaryList.length === 0) return;
    scrollElementIntoViewOrTop(confirmBannerRef.current);
  }, [confirmBanner]);

  const cancelInFlightExtraction = () => {
    if (extractAbortRef.current) {
      extractAbortRef.current.abort();
      extractAbortRef.current = null;
    }
  };

  useEffect(() => () => cancelInFlightExtraction(), []);

  useEffect(() => {
    savePersistedQuickInput({ rawText, draftResult, activeStep, confirmedOrder });
  }, [rawText, draftResult, activeStep, confirmedOrder]);

  const handleSelectPreset = (presetText) => {
    cancelInFlightExtraction();
    setRawText(presetText);
    setTextError('');
    setExtractError(null);
    setSuccessToast(null);
    setProcessStatus('idle');
  };

  const handleTextChange = (e) => {
    const nextVal = e.target.value;
    cancelInFlightExtraction();
    setRawText(nextVal);
    setExtractError(null);
    setSuccessToast(null);
    setProcessStatus((prev) => (prev === 'error' || prev === 'loading' ? 'idle' : prev));
    if (textError) {
      setTextError(validateQuickChatText(nextVal));
    }
  };

  const runExtraction = async () => {
    const error = validateQuickChatText(rawText);
    if (error) {
      setTextError(error);
      return;
    }
    cancelInFlightExtraction();
    const controller = new AbortController();
    extractAbortRef.current = controller;

    setTextError('');
    setExtractError(null);
    setProcessStatus('loading');
    try {
      const result = await onExtract(rawText, { signal: controller.signal });
      if (controller.signal.aborted || extractAbortRef.current !== controller) {
        return;
      }
      extractAbortRef.current = null;
      setDraftResult(result);
      setCheckedUncertainFields([]);
      setConfirmBanner({ title: '', message: '', summaryList: [] });
      setConfirmedOrder(null);
      setProcessStatus('success');
      setActiveStep('review');
      setIsEditingDraft(false);
    } catch (err) {
      if (
        controller.signal.aborted ||
        extractAbortRef.current !== controller ||
        isAbortedRequestError(err)
      ) {
        return;
      }
      extractAbortRef.current = null;
      setDraftResult(null);
      setCheckedUncertainFields([]);
      setConfirmBanner({ title: '', message: '', summaryList: [] });
      setConfirmedOrder(null);
      setIsEditingDraft(false);
      setExtractError(mapAiExtractError(err));
      setProcessStatus('error');
    }
  };

  const handleSaveDraftCorrection = (correctedExtraction) => {
    setDraftResult((prev) => {
      if (!prev) return prev;
      const nextUncertain = (prev.uncertain_fields || []).filter((field) => {
        if (field === 'customer_name' && correctedExtraction.customer_name) return false;
        if (field === 'customer_whatsapp' && correctedExtraction.customer_whatsapp) return false;
        if (field === 'fulfillment_date' && correctedExtraction.fulfillment_date) return false;
        if (field === 'items' && correctedExtraction.items.length > 0) return false;
        const toppingMatch = field.match(/^items\[(\d+)\]\.topping_option$/);
        if (toppingMatch) {
          const idx = Number(toppingMatch[1]);
          if (correctedExtraction.items[idx]?.topping_option) return false;
        }
        const sizeMatch = field.match(/^items\[(\d+)\]\.pieces_per_box$/);
        if (sizeMatch) {
          const idx = Number(sizeMatch[1]);
          const item = correctedExtraction.items[idx];
          if (
            item &&
            PRODUCTS[item.product_type]?.allowedPiecesPerBox.includes(Number(item.pieces_per_box))
          ) {
            return false;
          }
        }
        return true;
      });
      setCheckedUncertainFields((prevChecked) =>
        prevChecked.filter((field) => nextUncertain.includes(field))
      );
      return {
        ...prev,
        status: 'DRAFT',
        is_corrected: true,
        extraction: correctedExtraction,
        uncertain_fields: nextUncertain,
      };
    });
    setConfirmBanner({ title: '', message: '', summaryList: [] });
    setIsEditingDraft(false);
  };

  const handleConfirmSaveOrder = async () => {
    if (
      !draftResult?.extraction ||
      confirmLockRef.current ||
      isConfirming ||
      confirmedOrder ||
      draftResult.status === 'CONFIRMED'
    ) {
      return;
    }

    const schemaCheck = validateExtractionSchema(draftResult);
    if (!schemaCheck.valid) {
      setConfirmBanner({
        title: 'Draf tidak dapat dikonfirmasi',
        message: schemaCheck.reason,
        summaryList: [],
      });
      return;
    }

    const extraction = draftResult.extraction;
    const normalizedItems = (extraction.items || []).map((item, idx) => ({
      ...item,
      localId: item.localId || `confirm-item-${idx}`,
    }));

    const validation = validateFullOrderForm({
      customerName: extraction.customer_name || '',
      customerWhatsapp: extraction.customer_whatsapp || '',
      fulfillmentDate: extraction.fulfillment_date || '',
      orderNotes: extraction.notes || '',
      items: normalizedItems,
    });

    if (!validation.isValid) {
      setConfirmBanner({
        title: `Data wajib belum lengkap (${validation.summaryList.length} bagian perlu dilengkapi)`,
        message: 'Pesanan tidak dapat disimpan sebelum seluruh data wajib dilengkapi melalui Koreksi Draft.',
        summaryList: validation.summaryList,
      });
      return;
    }

    confirmLockRef.current = true;
    setConfirmBanner({ title: '', message: '', summaryList: [] });
    setIsConfirming(true);

    const payload = {
      source: 'AI_CHAT',
      draft_id: draftResult.draft_id || null,
      idempotency_key: draftResult.draft_id || undefined,
      customer_name: extraction.customer_name.trim(),
      customer_whatsapp: normalizeWhatsappNumber(extraction.customer_whatsapp),
      fulfillment_date: extraction.fulfillment_date,
      notes: (extraction.notes || '').trim(),
      items: normalizedItems.map(buildOrderItemPayload),
    };

    try {
      const created = onConfirmOrder
        ? await onConfirmOrder(payload, draftResult)
        : simulateCreateOrder(payload);

      setSuccessToast({
        orderCode: created?.order_code || '',
        customerName: created?.customer_name || payload.customer_name,
        fulfillmentDate: created?.fulfillment_date || payload.fulfillment_date,
      });
      setRawText('');
      setTextError('');
      setDraftResult(null);
      setConfirmedOrder(null);
      setConfirmBanner({ title: '', message: '', summaryList: [] });
      setCheckedUncertainFields([]);
      setIsEditingDraft(false);
      setExtractError(null);
      setProcessStatus('idle');
      setActiveStep('paste');
      clearPersistedQuickInput();
    } catch (err) {
      const mapped = mapApiErrorToFormState(err, normalizedItems);
      setConfirmBanner({
        title: mapped.bannerTitle,
        message: mapped.bannerMessage,
        summaryList: mapped.summaryList,
      });
    } finally {
      confirmLockRef.current = false;
      setIsConfirming(false);
    }
  };

  const handleToggleCheckedField = (field) => {
    setCheckedUncertainFields((prev) =>
      prev.includes(field) ? prev.filter((item) => item !== field) : [...prev, field]
    );
  };

  const handleExtract = (e) => {
    e.preventDefault();
    runExtraction();
  };

  const isExtracting = processStatus === 'loading';

  return (
    <AdminShell
      title="Input Cepat Chat AI"
      subtitle="Tempel percakapan WhatsApp pelanggan untuk diurai menjadi draf pesanan."
    >
      {successToast && (
        <div
          ref={successToastRef}
          role="status"
          aria-live="polite"
          data-testid="ai-extract-success-toast"
          className="scroll-mt-4 mb-5 rounded-2xl bg-[#E3F2E1] border border-[#9CC997] px-4 py-3.5 text-[#1E4628] shadow-xs flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2F6B3F] text-white mt-0.5">
              <Icon name="check" size={15} />
            </span>
            <div className="space-y-0.5 min-w-0">
              <p className="text-[14px] font-bold">
                Pesanan <span className="font-mono">{successToast.orderCode}</span> berhasil disimpan
              </p>
              <p className="text-[12px]">
                Pesanan untuk <strong>{successToast.customerName}</strong> ({successToast.fulfillmentDate}) tercatat dengan status awal <strong>DIPROSES</strong>.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {successToast.orderCode && (
              <Link
                to={`/admin/orders/${successToast.orderCode}`}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#2F6B3F] text-white text-[12px] font-bold hover:bg-[#245330] transition-colors"
              >
                Lihat Detail Pesanan
              </Link>
            )}
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-white border border-[#9CC997] text-[#2F6B3F] text-[12px] font-bold hover:bg-[#F3FAF2] transition-colors"
            >
              Ke Daftar Pesanan
            </Link>
            <button
              type="button"
              onClick={() => setSuccessToast(null)}
              aria-label="Tutup notifikasi sukses"
              className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] rounded-xl text-[#2F6B3F] hover:bg-[#D1EBD0] transition-colors cursor-pointer"
            >
              <Icon name="x" size={16} />
            </button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Chat Paste Area */}
        <section
          aria-label="Area Tempel Chat WhatsApp"
          className="lg:col-span-5 min-w-0 bg-white rounded-2xl border border-[#EADCCB] p-5 sm:p-6 shadow-xs space-y-5 h-fit"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
                Tempel Chat Pelanggan
              </h2>
              <p className="text-[12px] text-[#6F5A4A]">
                Tempel teks chat WhatsApp lalu jalankan ekstraksi AI untuk membuat draf pesanan.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFE9D9] text-[#8F241A] text-[11px] font-bold shrink-0">
              <Icon name="spark" size={13} />
              <span>AI Draf</span>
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
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#EADCCB] bg-[#FBF4EA] hover:bg-[#FFE9D9] hover:border-[#AE3024] text-[12px] font-semibold text-[#2B1A10] transition-colors cursor-pointer"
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
                className={`w-full rounded-xl border bg-white px-3.5 py-3 text-[14px] text-[#2B1A10] placeholder:text-[#756050] focus-visible:outline-none focus-visible:ring-2 ${
                  textError
                    ? 'border-[#B42318] focus-visible:ring-[#B42318]/25 focus-visible:border-[#B42318]'
                    : 'border-[#EADCCB] focus-visible:ring-[#AE3024]/30 focus-visible:border-[#AE3024]'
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
                <span className={`tabular-nums ${rawText.length > MAX_CHAT_LENGTH ? 'text-[#B42318] font-bold' : ''}`}>
                  {rawText.length} / {MAX_CHAT_LENGTH} karakter
                </span>
                <button
                  type="button"
                  onClick={() => {
                    cancelInFlightExtraction();
                    setRawText('');
                    setTextError('');
                    setExtractError(null);
                    setProcessStatus('idle');
                    clearPersistedQuickInput();
                  }}
                  className="min-h-[36px] px-2 -mr-2 rounded-lg text-[#AE3024] font-semibold hover:bg-[#FFE9D9]/50 hover:underline transition-colors cursor-pointer"
                >
                  Bersihkan teks
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                disabled={isExtracting}
                className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] disabled:bg-[#C97B72] disabled:cursor-not-allowed text-white font-bold text-[14px] transition-colors cursor-pointer"
              >
                <Icon name="spark" size={18} />
                {isExtracting ? 'Sedang mengurai...' : 'Ekstrak dengan AI'}
              </button>
              <Link
                to="/admin/orders/new"
                state={{
                  initialDraft: {
                    ...(draftResult?.extraction || {}),
                    raw_text: rawText,
                  },
                }}
                className="inline-flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl border border-[#EADCCB] bg-[#FFF6EC] hover:bg-[#FFE9D9] hover:border-[#D8C5B0] text-[#2B1A10] font-bold text-[13px] transition-colors"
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
          className="lg:col-span-7 min-w-0 bg-white rounded-2xl border border-[#EADCCB] p-5 sm:p-6 shadow-xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EADCCB]">
            <div>
              <h2 className="font-heading text-[18px] font-semibold text-[#2B1A10]">
                Draf Hasil Ekstraksi
              </h2>
              <p className="text-[12px] text-[#6F5A4A]">
                Draf belum disimpan sebagai pesanan sampai Anda memeriksanya.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeStep === 'review' && (
                <button
                  type="button"
                  onClick={() => setActiveStep('paste')}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-[#EADCCB] bg-[#FBF4EA] hover:bg-[#F3E6D8] text-[#2B1A10] text-[12px] font-semibold transition-colors cursor-pointer"
                >
                  <Icon name="edit" size={13} />
                  Kembali ke Teks Chat
                </button>
              )}
              {draftResult?.extraction && !isEditingDraft && !confirmedOrder && (
                <button
                  type="button"
                  onClick={() => setIsEditingDraft(true)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl border border-[#AE3024] bg-white hover:bg-[#FFE9D9] text-[#AE3024] text-[12px] font-bold transition-colors cursor-pointer"
                >
                  <Icon name="edit" size={13} />
                  Koreksi Draft
                </button>
              )}
              {draftResult?.is_corrected && !confirmedOrder && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E3F2E1] text-[#2F6B3F] text-[11px] font-bold">
                  <Icon name="check" size={12} />
                  Draft dikoreksi
                </span>
              )}
              {confirmedOrder ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E3F2E1] text-[#2F6B3F] text-[12px] font-bold">
                  <Icon name="check" size={14} />
                  Tersimpan · {confirmedOrder.order_code}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE9D9] text-[#8F241A] text-[12px] font-bold">
                  <Icon name="spark" size={14} />
                  Belum disimpan
                </span>
              )}
            </div>
          </div>

          {rawText.trim() && (
            <div
              data-testid="preserved-raw-chat"
              className="rounded-xl bg-[#FFF6EC] border border-[#EADCCB] p-3.5 space-y-1"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#6F5A4A]">
                Teks Chat Asli Tersimpan
              </p>
              <p className="text-[13px] text-[#2B1A10] whitespace-pre-wrap break-words">{rawText}</p>
            </div>
          )}

          {isExtracting && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl bg-[#FFF8E1] border border-[#F4B63F] p-4 flex items-center gap-3 text-[13px] font-semibold text-[#7A4E00]"
            >
              <Icon name="spark" size={18} />
              <span>Sedang mengurai teks chat dengan AI... Mohon tunggu sebentar.</span>
            </div>
          )}

          {extractError && !isExtracting && (
            <div
              role="alert"
              className="rounded-xl bg-[#FDE7E4] border border-[#F5B7B1] p-4 space-y-3 text-[#8A1C13]"
            >
              <div className="flex items-center gap-2 font-bold text-[14px]">
                <Icon name="alert" size={18} />
                <span>{extractError.title}</span>
              </div>
              <p className="text-[13px]">{extractError.message}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={runExtraction}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white border border-[#B42318] text-[#B42318] text-[12px] font-bold hover:bg-[#FFF5F4] transition-colors cursor-pointer"
                >
                  Coba Lagi
                </button>
                <Link
                  to="/admin/orders/new"
                  state={{
                    initialDraft: {
                      raw_text: rawText,
                      fallback_reason: extractError.title,
                    },
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#AE3024] text-white text-[12px] font-bold hover:bg-[#8F241A] transition-colors"
                >
                  <Icon name="edit" size={14} />
                  Lanjut ke Formulir Manual
                </Link>
              </div>
            </div>
          )}

          {isEditingDraft && draftResult?.extraction ? (
            <AiDraftCorrectionForm
              draftResult={draftResult}
              rawText={rawText}
              onSaveCorrection={handleSaveDraftCorrection}
              onCancel={() => setIsEditingDraft(false)}
            />
          ) : (
            <>
              <FormErrorBanner
                containerRef={confirmBannerRef}
                title={confirmBanner.title}
                message={confirmBanner.message}
                summaryList={confirmBanner.summaryList}
              />

              {confirmedOrder && (
                <div
                  role="status"
                  data-testid="confirmed-order-card"
                  className="rounded-xl bg-[#E3F2E1] border border-[#9CC997] p-4 space-y-2 text-[#1E4628]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-[14px]">
                      <Icon name="check" size={18} />
                      <span>Pesanan berhasil dikonfirmasi &amp; disimpan</span>
                    </div>
                    <span className="font-mono text-[13px] font-bold bg-white px-2.5 py-0.5 rounded-lg border border-[#9CC997]">
                      {confirmedOrder.order_code}
                    </span>
                  </div>
                  <p className="text-[12px]">
                    Pesanan untuk <strong>{confirmedOrder.customer_name}</strong> ({confirmedOrder.fulfillment_date}) tercatat dengan status awal <strong>DIPROSES</strong>.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      to={`/admin/orders/${confirmedOrder.order_code}`}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#2F6B3F] text-white text-[12px] font-bold hover:bg-[#245330] transition-colors"
                    >
                      Lihat Detail Pesanan
                    </Link>
                    <Link
                      to="/admin/orders"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-white border border-[#9CC997] text-[#2F6B3F] text-[12px] font-bold hover:bg-[#F3FAF2] transition-colors"
                    >
                      Ke Daftar Pesanan
                    </Link>
                  </div>
                </div>
              )}

              <AiDraftResultPanel
                draftResult={draftResult}
                rawText={rawText}
                checkedFields={checkedUncertainFields}
                onToggleCheckedField={handleToggleCheckedField}
                onEditDraft={confirmedOrder ? undefined : () => setIsEditingDraft(true)}
              />

              {draftResult?.extraction && !confirmedOrder && (
                <div className="pt-4 border-t border-[#EFE3D5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[12px] text-[#6F5A4A]">
                    Pastikan seluruh data wajib sudah benar sebelum menyimpan ke daftar pesanan.
                  </p>
                  <button
                    type="button"
                    onClick={handleConfirmSaveOrder}
                    disabled={isConfirming}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-xl bg-[#AE3024] hover:bg-[#8F241A] disabled:bg-[#C97B72] disabled:cursor-not-allowed text-white font-bold text-[14px] transition-colors cursor-pointer shrink-0"
                  >
                    <Icon name="check" size={18} />
                    {isConfirming ? 'Menyimpan pesanan...' : 'Konfirmasi & Simpan Pesanan'}
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
