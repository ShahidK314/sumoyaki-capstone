import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import OrdersPage from '../pages/OrdersPage';

describe('Halaman Daftar Pesanan (Data Tiruan)', () => {
  it('merender daftar pesanan tiruan lengkap melalui rute /admin/orders tanpa nominal harga', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getAllByRole('heading', { name: /Daftar Pesanan/i }).length).toBeGreaterThan(0);
    expect(screen.getByText(/6 pesanan/i)).toBeInTheDocument();

    const firstCard = screen.getByTestId('order-card-SMY-20261206-K3M9QX');
    expect(within(firstCard).getByText('Rina Maharani')).toBeInTheDocument();
    expect(within(firstCard).getByText(/Takoyaki · 10 pcs × 2 box/i)).toBeInTheDocument();
    expect(within(firstCard).getByText(/Okonomiyaki · 1 box/i)).toBeInTheDocument();
    expect(within(firstCard).getByText('Octopus')).toBeInTheDocument();
    expect(within(firstCard).getByText('Keju')).toBeInTheDocument();
    expect(within(firstCard).getByText(/3 box · 21 pcs/i)).toBeInTheDocument();
    expect(within(firstCard).getByText('Diproses')).toBeInTheDocument();
    expect(within(firstCard).getByText('Belum Dibayar')).toBeInTheDocument();

    const cancelledCard = screen.getByTestId('order-card-SMY-20261203-Q2V6JA');
    expect(within(cancelledCard).getByText('Siti Nurhaliza')).toBeInTheDocument();
    expect(within(cancelledCard).getByText('Dibatalkan')).toBeInTheDocument();

    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/total_price|price_per_box/i)).not.toBeInTheDocument();
  });

  it('menampilkan ringkasan jumlah pesanan per status, pembayaran, dan volume aktif tanpa pesanan dibatalkan', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <OrdersPage />
      </MemoryRouter>
    );

    expect(within(screen.getByTestId('summary-card-DIPROSES')).getByText('4')).toBeInTheDocument();
    expect(within(screen.getByTestId('summary-card-SELESAI')).getByText('1')).toBeInTheDocument();
    expect(within(screen.getByTestId('summary-card-DIBATALKAN')).getByText('1')).toBeInTheDocument();
    expect(screen.getByTestId('summary-unpaid-count')).toHaveTextContent('3');
    expect(screen.getByTestId('summary-paid-count')).toHaveTextContent('3');
    expect(screen.getByTestId('summary-active-volume')).toHaveTextContent('14 box · 90 pcs');
  });

  it('menampilkan pesan kosong yang jelas saat belum ada pesanan', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <OrdersPage orders={[]} />
      </MemoryRouter>
    );

    expect(screen.getByText(/Belum ada pesanan tercatat/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Catat Pesanan Pertama/i })).toHaveAttribute(
      'href',
      '/admin/orders/new'
    );
  });

  it('menyaring pesanan berdasarkan nama pelanggan atau kode pesanan dan bisa direset', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <OrdersPage />
      </MemoryRouter>
    );

    const searchInput = screen.getByLabelText(/Cari nama pelanggan atau kode pesanan/i);
    expect(searchInput).toHaveAttribute('type', 'text');

    fireEvent.change(searchInput, { target: { value: 'Dewi' } });
    expect(screen.getByText('(1 dari 6 pesanan)')).toBeInTheDocument();
    expect(screen.getByTestId('order-card-SMY-20261205-H4N8WP')).toBeInTheDocument();
    expect(screen.queryByTestId('order-card-SMY-20261206-K3M9QX')).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'K3M9QX' } });
    expect(screen.getByText('(1 dari 6 pesanan)')).toBeInTheDocument();
    expect(screen.getByTestId('order-card-SMY-20261206-K3M9QX')).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'TIDAKADA999' } });
    expect(screen.getByText(/Tidak ada pesanan yang cocok/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset Pencarian & Filter/i }));
    expect(screen.getByText('(6 pesanan)')).toBeInTheDocument();
    expect(screen.getByTestId('order-card-SMY-20261206-K3M9QX')).toBeInTheDocument();
  });

  it('menyaring pesanan berdasarkan status, status pembayaran, dan rentang tanggal pengantaran', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <OrdersPage />
      </MemoryRouter>
    );

    const statusSelect = screen.getByLabelText(/Filter status pesanan/i);
    expect(within(statusSelect).queryByText(/Siap Diantar/i)).not.toBeInTheDocument();
    expect(within(statusSelect).queryByText(/Diantar/i)).not.toBeInTheDocument();

    fireEvent.change(statusSelect, { target: { value: 'DIPROSES' } });
    expect(screen.getByText('(4 dari 6 pesanan)')).toBeInTheDocument();

    const paymentSelect = screen.getByLabelText(/Filter status pembayaran/i);
    fireEvent.change(paymentSelect, { target: { value: 'LUNAS' } });
    expect(screen.getByText('(2 dari 6 pesanan)')).toBeInTheDocument();
    expect(screen.getByTestId('order-card-SMY-20261205-T7B2LD')).toBeInTheDocument();
    expect(screen.getByTestId('order-card-SMY-20261207-M8X1UE')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Filter dari tanggal pengantaran/i), {
      target: { value: '2026-12-06' },
    });
    fireEvent.change(screen.getByLabelText(/Filter sampai tanggal pengantaran/i), {
      target: { value: '2026-12-07' },
    });
    expect(screen.getByText('(1 dari 6 pesanan)')).toBeInTheDocument();
    expect(screen.getByTestId('order-card-SMY-20261207-M8X1UE')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset Filter/i }));
    expect(screen.getByText('(6 pesanan)')).toBeInTheDocument();
  });

  it('mengurutkan pesanan terbaru lebih dulu dan mendukung pencarian berdasarkan nomor WhatsApp', () => {
    const unordered = [
      {
        id: 'old-1',
        order_code: 'SMY-20261201-OLD001',
        customer_name: 'Pelanggan Lama',
        customer_whatsapp: '081211112222',
        status: 'DIPROSES',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: '2026-12-08',
        created_at: '2026-12-01T08:00:00.000Z',
        items: [{ product_type: 'TAKOYAKI', box_quantity: 1, pieces_per_box: 10, topping_option: 'KEJU' }],
      },
      {
        id: 'new-1',
        order_code: 'SMY-20261210-SYCQJU',
        customer_name: 'Pelanggan Baru',
        customer_whatsapp: '081399998888',
        status: 'DIPROSES',
        payment_status: 'BELUM_DIBAYAR',
        fulfillment_date: '2026-12-11',
        created_at: '2026-12-10T14:00:00.000Z',
        items: [{ product_type: 'TAKOYAKI', box_quantity: 2, pieces_per_box: 10, topping_option: 'CAMPUR' }],
      },
    ];

    render(
      <MemoryRouter initialEntries={['/admin/orders']}>
        <OrdersPage orders={unordered} />
      </MemoryRouter>
    );

    const cards = screen.getAllByRole('article');
    expect(cards[0]).toHaveAttribute('data-testid', 'order-card-SMY-20261210-SYCQJU');
    expect(cards[1]).toHaveAttribute('data-testid', 'order-card-SMY-20261201-OLD001');

    const searchInput = screen.getByLabelText(/Cari nama pelanggan atau kode pesanan/i);
    fireEvent.change(searchInput, { target: { value: '081399998888' } });
    expect(screen.getByText('(1 dari 2 pesanan)')).toBeInTheDocument();
    expect(screen.getByTestId('order-card-SMY-20261210-SYCQJU')).toBeInTheDocument();
  });
});
