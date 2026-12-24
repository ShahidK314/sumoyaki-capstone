import React, { useState } from 'react';
import { Icon } from '../icons/SumoyakiIcons';
import { exportOrdersExcel } from '../../api/ordersApi';
import { triggerFileDownload } from '../../utils/downloadUtils';

export const EXPORT_FALLBACK_ERROR = 'Gagal mengekspor daftar pesanan. Silakan coba lagi.';

export default function ExportOrdersButton({
  filters = {},
  exportFn = exportOrdersExcel,
  onDownload = triggerFileDownload,
  className = '',
}) {
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setErrorMessage('');
    try {
      const { blob, filename } = await exportFn(filters);
      onDownload(blob, filename);
    } catch (err) {
      setErrorMessage(err?.normalized?.message || EXPORT_FALLBACK_ERROR);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className={`flex flex-col items-stretch sm:items-end gap-1.5 ${className}`}>
      <button
        type="button"
        onClick={handleExport}
        disabled={isExporting}
        aria-busy={isExporting}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#EADCCB] bg-white hover:bg-[#FFF6EC] disabled:opacity-60 disabled:cursor-wait text-[#2B1A10] text-[14px] font-bold shadow-2xs transition-colors cursor-pointer shrink-0"
      >
        <Icon name="download" size={18} />
        <span>{isExporting ? 'Menyiapkan file...' : 'Export Excel'}</span>
      </button>
      {errorMessage && (
        <p
          role="alert"
          className="max-w-xs rounded-lg border border-[#F3B7B1] bg-[#FDE7E4] px-3 py-2 text-[12px] font-semibold text-[#8A1C13]"
        >
          {errorMessage}
        </p>
      )}
    </div>
  );
}
