import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import PaymentStatusCard from '../components/dashboard/PaymentStatusCard';

describe('Komponen Ringkasan Status Pembayaran (Task 3)', () => {
  it('menampilkan total pesanan operasional termasuk Dibatalkan serta angka dan persentase Lunas/Belum Dibayar', () => {
    render(
      <PaymentStatusCard
        paymentSummary={{
          total_operational_orders: 218,
          LUNAS: 181,
          BELUM_DIBAYAR: 37,
        }}
        cancelledCount={4}
      />
    );

    const card = screen.getByRole('article', { name: 'Kartu Status Pembayaran' });
    expect(card).toHaveClass('bg-[#AE3024]');
    expect(card).toHaveTextContent('218');
    expect(card).toHaveTextContent('termasuk 4 Dibatalkan');
    expect(card).toHaveTextContent('Lunas');
    expect(card).toHaveTextContent('181');
    expect(card).toHaveTextContent('83% dari total');
    expect(card).toHaveTextContent('Belum Dibayar');
    expect(card).toHaveTextContent('37');
    expect(card).toHaveTextContent('17% dari total');

    const progress = screen.getByRole('progressbar', { name: 'Proporsi pesanan Lunas' });
    expect(progress).toHaveAttribute('aria-valuenow', '83');
    expect(card.textContent).not.toMatch(/Rp\s?\d|refund|price/i);
  });

  it('menangani data kosong (0 pesanan) dengan aman tanpa NaN%', () => {
    render(
      <PaymentStatusCard
        paymentSummary={{
          total_operational_orders: 0,
          LUNAS: 0,
          BELUM_DIBAYAR: 0,
        }}
        cancelledCount={0}
      />
    );

    const card = screen.getByRole('article', { name: 'Kartu Status Pembayaran' });
    expect(card).toHaveTextContent('termasuk 0 Dibatalkan');
    expect(card).toHaveTextContent('0% dari total');
    expect(card.textContent).not.toContain('NaN');
  });
});
