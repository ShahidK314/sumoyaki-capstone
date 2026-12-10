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

  it('memuat pesanan dari API saat mode API aktif, menangani 409 ORDER_LOCKED, dan kembali ke halaman detail setelah sukses', async () => {
    const fetchOrderMock = vi.fn().mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440077',
      order_code: 'SMY-20261211-87ZY9J',
      customer_name: 'Nadia Putri',
      customer_whatsapp: '081234567891',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      fulfillment_date: '2026-12-11',
      notes: 'tanpa saus pedas',
      items: [
        {
          id: 'item-1',
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          topping_option: 'CAMPUR',
        },
      ],
    });
    const updateOrderMock = vi
      .fn()
      .mockRejectedValueOnce({
        response: {
          status: 409,
          data: {
            error: {
              code: 'ORDER_LOCKED',
              message: 'Pesanan yang sudah dibatalkan tidak dapat diubah.',
            },
          },
        },
      })
      .mockResolvedValueOnce({
        order_code: 'SMY-20261211-87ZY9J',
        customer_name: 'Nadia Updated',
        customer_whatsapp: '+6281234567891',
        fulfillment_date: '2026-12-12',
      });

    render(
      <MemoryRouter initialEntries={['/admin/orders/SMY-20261211-87ZY9J/edit']}>
        <Routes>
          <Route
            path="/admin/orders/:orderCode/edit"
            element={
              <EditOrderPage
                useApi
                fetchOrder={fetchOrderMock}
                onUpdateOrder={updateOrderMock}
              />
            }
          />
          <Route
            path="/admin/orders/:orderCode"
            element={<div data-testid="order-detail-redirect">Halaman Detail Pesanan</div>}
          />
        </Routes>
      </MemoryRouter>
    );

    expect(await screen.findByLabelText(/Nama pelanggan/i)).toHaveValue('Nadia Putri');
    expect(fetchOrderMock).toHaveBeenCalledWith(
      'SMY-20261211-87ZY9J',
      expect.objectContaining({ signal: expect.any(AbortSignal) })
    );

    // 1) Simulasi 409 ORDER_LOCKED -> tampilkan pesan error jelas
    fireEvent.change(screen.getByLabelText(/Nama pelanggan/i), {
      target: { value: 'Nadia Updated' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Perubahan/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/tidak dapat diubah/i);

    // 2) Submit ulang berhasil -> arahkan kembali ke /admin/orders/SMY-20261211-87ZY9J
    fireEvent.click(screen.getByRole('button', { name: /Simpan Perubahan/i }));
    expect(await screen.findByTestId('order-detail-redirect')).toBeInTheDocument();
  });
});
