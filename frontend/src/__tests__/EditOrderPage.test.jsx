import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppRoutes } from '../App';
import EditOrderPage from '../pages/EditOrderPage';

describe('Halaman Form Ubah Pesanan (Data Tiruan)', () => {
  it('terisi otomatis dengan data pesanan yang dibuka dan tidak menampilkan field status maupun harga', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX/edit']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/Nama pelanggan/i)).toHaveValue('Rina Maharani');
    expect(screen.getByLabelText(/Nomor WhatsApp/i)).toHaveValue('081200001201');
    expect(screen.getByLabelText(/Tanggal pemenuhan/i)).toHaveValue('2026-12-06');
    expect(screen.getByTestId('edit-item-row-0')).toBeInTheDocument();
    expect(screen.getByTestId('edit-item-row-1')).toBeInTheDocument();

    expect(screen.queryByLabelText(/Filter status pesanan/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/total_price|price_per_box/i)).not.toBeInTheDocument();
  });

  it('mempertahankan kode pesanan yang sama saat disimpan dan menjaga isian bila validasi gagal', async () => {
    const onUpdateOrder = vi.fn().mockResolvedValue({
      order_code: 'SMY-20261206-K3M9QX',
      customer_name: 'Rina Wijaya',
      customer_whatsapp: '6281200001201',
      fulfillment_date: '2026-12-08',
    });

    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261206-K3M9QX/edit']}>
        <Routes>
          <Route
            path="/admin/orders/:orderCode/edit"
            element={<EditOrderPage onUpdateOrder={onUpdateOrder} />}
          />
        </Routes>
      </MemoryRouter>
    );

    const nameInput = screen.getByLabelText(/Nama pelanggan/i);
    const waInput = screen.getByLabelText(/Nomor WhatsApp/i);

    fireEvent.change(nameInput, { target: { value: '' } });
    fireEvent.change(waInput, { target: { value: '081299998888' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Perubahan/i }));

    expect(screen.getByText(/Periksa kembali isian formulir ubah pesanan/i)).toBeInTheDocument();
    expect(waInput).toHaveValue('081299998888');
    expect(onUpdateOrder).not.toHaveBeenCalled();

    fireEvent.change(nameInput, { target: { value: 'Rina Wijaya' } });
    fireEvent.change(screen.getByLabelText(/Tanggal pemenuhan/i), {
      target: { value: '2026-12-08' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Perubahan/i }));

    await waitFor(() => {
      expect(onUpdateOrder).toHaveBeenCalledTimes(1);
    });

    expect(onUpdateOrder).toHaveBeenCalledWith(
      'SMY-20261206-K3M9QX',
      expect.objectContaining({
        customer_name: 'Rina Wijaya',
        customer_whatsapp: '+6281299998888',
        fulfillment_date: '2026-12-08',
      })
    );
    expect(screen.getByTestId('edit-order-success')).toHaveTextContent(
      'Perubahan pesanan SMY-20261206-K3M9QX berhasil disimpan'
    );
  });

  it('menolak pengubahan pesanan dengan status final', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261205-H4N8WP/edit']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Pesanan berstatus final tidak dapat diubah/i })
    ).toBeInTheDocument();
  });
});
