import React from 'react';
import { Icon } from '../icons/SumoyakiIcons';

export default function FormErrorBanner({
  title = 'Periksa kembali isian formulir',
  message = '',
  summaryList = [],
  onDismiss,
}) {
  if (!message && (!Array.isArray(summaryList) || summaryList.length === 0)) {
    return null;
  }

  return (
    <div
      role="alert"
      data-testid="form-error-banner"
      className="rounded-xl border border-[#E7B4AE] bg-[#FDE7E4] p-4 text-[#B42318] space-y-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Icon name="alert" size={18} className="mt-0.5 text-[#B42318]" />
          <div className="space-y-1">
            <p className="text-[14px] font-bold">{title}</p>
            {message && <p className="text-[13px] text-[#8F241A]">{message}</p>}
          </div>
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup pesan kesalahan"
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#B42318] hover:bg-white/60 transition-colors"
          >
            <Icon name="x" size={16} />
          </button>
        )}
      </div>

      {summaryList.length > 0 && (
        <ul className="list-disc pl-7 space-y-0.5 text-[12px] font-semibold text-[#8F241A]">
          {summaryList.map((itemMsg, idx) => (
            <li key={`${idx}-${itemMsg}`}>{itemMsg}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
