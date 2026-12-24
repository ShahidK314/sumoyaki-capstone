import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ExportOrdersButton, { EXPORT_FALLBACK_ERROR } from '../components/orders/ExportOrdersButton';
import OrdersPage from '../pages/OrdersPage';

const apiGet = vi.fn();
vi.mock('../api/apiClient', () => ({
  default: { get: (...args) => apiGet(...args) },
  apiClient: { get: (...args) => apiGet(...args) },
}));

// Import after the mock so ordersApi uses the mocked client.
const { exportOrdersExcel, parseContentDispositionFilename, buildDefaultExportFilename } = await import(
  '../api/ordersApi'
);

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('Tombol Export Excel daftar pesanan', () => {
  beforeEach(() => {
    apiGet.mockReset();
  });

  it('mengirim filter aktif, menampilkan loading, lalu mengunduh file', async () => {
    const pending = deferred();
    const exportFn = vi.fn(() => pending.promise);
    const onDownload = vi.fn();
    const filters = { status: 'DIPROSES', payment_status: 'LUNAS', sort: 'created_at:desc' };

    render(<ExportOrdersButton filters={filters} exportFn={exportFn} onDownload={onDownload} />);

    fireEvent.click(screen.getByRole('button', { name: /Export Excel/i }));

    const busyButton = await screen.findByRole('button', { name: /Menyiapkan file/i });
    expect(busyButton).toBeDisabled();
    expect(busyButton).toHaveAttribute('aria-busy', 'true');
    expect(exportFn).toHaveBeenCalledWith(filters);

    const blob = new Blob(['x']);
    pending.resolve({ blob, filename: 'sumoyaki-pesanan-20261224.xlsx' });

    await waitFor(() =>
      expect(onDownload).toHaveBeenCalledWith(blob, 'sumoyaki-pesanan-20261224.xlsx')
    );
    expect(screen.getByRole('button', { name: /Export Excel/i })).toBeEnabled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('menampilkan pesan error dari server dalam Bahasa Indonesia', async () => {
    const exportFn = vi.fn().mockRejectedValue({
      normalized: { message: 'Data terlalu banyak untuk diekspor (maksimal 5000 baris item).' },
    });
    const onDownload = vi.fn();

    render(<ExportOrdersButton exportFn={exportFn} onDownload={onDownload} />);
    fireEvent.click(screen.getByRole('button', { name: /Export Excel/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Data terlalu banyak untuk diekspor/);
    expect(onDownload).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Export Excel/i })).toBeEnabled();
  });

  it('menampilkan pesan fallback bila error tanpa pesan', async () => {
    const exportFn = vi.fn().mockRejectedValue(new Error('boom'));
    render(<ExportOrdersButton exportFn={exportFn} onDownload={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /Export Excel/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(EXPORT_FALLBACK_ERROR);
  });

  it('halaman Daftar Pesanan meneruskan filter yang sedang aktif ke export', async () => {
    const exportOrders = vi.fn().mockResolvedValue({ blob: new Blob(['x']), filename: 'f.xlsx' });
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock');
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    try {
      render(
        <MemoryRouter initialEntries={['/admin/orders']}>
          <OrdersPage exportOrders={exportOrders} />
        </MemoryRouter>
      );

      fireEvent.change(screen.getByLabelText('Filter status pesanan'), { target: { value: 'SELESAI' } });
      fireEvent.change(screen.getByLabelText('Filter status pembayaran'), { target: { value: 'LUNAS' } });
      fireEvent.change(screen.getByLabelText(/Cari nama pelanggan/i), { target: { value: ' SMY ' } });
      fireEvent.click(screen.getByRole('button', { name: /Export Excel/i }));

      await waitFor(() => expect(exportOrders).toHaveBeenCalledTimes(1));
      expect(exportOrders).toHaveBeenCalledWith({
        q: 'SMY',
        status: 'SELESAI',
        payment_status: 'LUNAS',
        fulfillment_date_from: undefined,
        fulfillment_date_to: undefined,
        sort: 'created_at:desc',
      });
      await waitFor(() => expect(clickSpy).toHaveBeenCalled());
    } finally {
      clickSpy.mockRestore();
      URL.createObjectURL = originalCreate;
      URL.revokeObjectURL = originalRevoke;
    }
  });
});

describe('exportOrdersExcel (modul Axios terpusat)', () => {
  beforeEach(() => {
    apiGet.mockReset();
  });

  it('memanggil /orders/export dengan responseType blob, tanpa param kosong atau paginasi', async () => {
    const blob = new Blob(['x']);
    apiGet.mockResolvedValue({
      data: blob,
      headers: { 'content-disposition': 'attachment; filename="sumoyaki-pesanan-20261224.xlsx"' },
    });

    const result = await exportOrdersExcel({
      status: 'DIPROSES',
      q: '',
      payment_status: undefined,
      page: 2,
      per_page: 20,
    });

    expect(apiGet).toHaveBeenCalledWith('/orders/export', {
      params: { sort: 'created_at:desc', status: 'DIPROSES' },
      responseType: 'blob',
      headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
    });
    expect(result).toEqual({ blob, filename: 'sumoyaki-pesanan-20261224.xlsx' });
  });

  it('memakai nama file default bila header Content-Disposition tidak terbaca', async () => {
    apiGet.mockResolvedValue({ data: new Blob(['x']), headers: {} });
    const result = await exportOrdersExcel({});
    expect(result.filename).toMatch(/^sumoyaki-pesanan-\d{8}\.xlsx$/);
    expect(buildDefaultExportFilename(new Date('2026-12-24T18:00:00.000Z'))).toBe(
      'sumoyaki-pesanan-20261225.xlsx'
    );
  });

  it('membaca pesan error JSON dari body Blob', async () => {
    const error = new Error('Request failed');
    error.response = {
      status: 422,
      data: new Blob([
        JSON.stringify({ error: { code: 'EXPORT_LIMIT_EXCEEDED', message: 'Data terlalu banyak untuk diekspor.' } }),
      ]),
    };
    error.normalized = { status: 422, code: 'INTERNAL_ERROR', message: 'Terjadi kendala saat memproses permintaan.' };
    apiGet.mockRejectedValue(error);

    await expect(exportOrdersExcel({})).rejects.toBe(error);
    expect(error.normalized.code).toBe('EXPORT_LIMIT_EXCEEDED');
    expect(error.normalized.message).toBe('Data terlalu banyak untuk diekspor.');
  });

  it('parseContentDispositionFilename menolak nama file dengan path', () => {
    expect(parseContentDispositionFilename('attachment; filename="a.xlsx"')).toBe('a.xlsx');
    expect(parseContentDispositionFilename('attachment; filename="../x.xlsx"')).toBeNull();
    expect(parseContentDispositionFilename(undefined)).toBeNull();
  });
});
