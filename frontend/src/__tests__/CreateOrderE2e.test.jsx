import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CreateOrderPage from '../pages/CreateOrderPage';
import { apiClient } from '../api/apiClient';
import { createManualOrder } from '../api/ordersApi';

describe('Uji End-to-End UI Formulir Catat Pesanan ke API Client (CAT-19)', () => {
  it('mengirim payload tervalidasi melalui createManualOrder dan menampilkan detail pesanan tersimpan', async () => {
    const postSpy = vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        data: {
          id: 'ord-e2e-1',
          order_code: 'SMY-20261206-E2E999',
          status: 'DIPROSES',
          payment_status: 'BELUM_DIBAYAR',
          source: 'MANUAL',
          customer_name: 'Rina Maharani',
          customer_whatsapp: '+6281200001201',
          fulfillment_date: '2026-12-06',
          items: [
            {
              id: 'itm-1',
              product_type: 'TAKOYAKI',
              box_quantity: 2,
              pieces_per_box: 10,
              qty_pcs: 20,
              topping_option: 'OCTOPUS',
            },
          ],
        },
      },
    });

    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <CreateOrderPage onSubmitOrder={createManualOrder} />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Nama pelanggan/i), {
      target: { value: 'Rina Maharani' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '0812-0000-1201' },
    });
    fireEvent.change(screen.getByLabelText(/Tanggal pemenuhan/i), {
      target: { value: '2026-12-06' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Tambah jumlah box Item 1/i }));

    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));

    const successBanner = await screen.findByTestId('order-save-success');
    expect(successBanner).toHaveTextContent('SMY-20261206-E2E999');
    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(postSpy).toHaveBeenCalledWith('/orders', {
      customer_name: 'Rina Maharani',
      customer_whatsapp: '+6281200001201',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          topping_option: 'OCTOPUS',
        },
      ],
    });

    const preview = screen.getByTestId('order-summary-preview');
    expect(preview).toHaveTextContent('SMY-20261206-E2E999');
    expect(preview).toHaveTextContent('Box isi 10 pcs · 2 box · 20 pcs');

    postSpy.mockRestore();
  });
});
