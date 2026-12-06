import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import OrderStatusSummary from '../components/dashboard/OrderStatusSummary';

describe('Komponen Ringkasan Pesanan per Status (Task 2)', () => {
  it('menampilkan total pesanan aktif (Diproses + Selesai) dan memisahkan Dibatalkan sesuai model 3 status', () => {
    render(
      <OrderStatusSummary
        totalOrders={214}
        byStatus={{ DIPROSES: 28, SELESAI: 186, DIBATALKAN: 4 }}
      />
    );

    const container = screen.getByLabelText('Ringkasan Pesanan per Status');
    expect(container).toHaveTextContent('214');
    expect(container).toHaveTextContent('Diproses: 28');
    expect(container).toHaveTextContent('Selesai: 186');
    expect(container).toHaveTextContent('Dibatalkan: 4 (dikecualikan)');

    expect(container.textContent).not.toMatch(/Siap Diantar|Diantar|Rp\s?\d|price/i);
  });

  it('menghitung total aktif dari Diproses + Selesai jika totalOrders tidak dikirim dan menangani nilai 0', () => {
    render(<OrderStatusSummary byStatus={{ DIPROSES: 0, SELESAI: 0, DIBATALKAN: 0 }} />);

    const container = screen.getByLabelText('Ringkasan Pesanan per Status');
    expect(container).toHaveTextContent('0');
    expect(container).toHaveTextContent('Diproses: 0');
    expect(container).toHaveTextContent('Selesai: 0');
    expect(container).toHaveTextContent('Dibatalkan: 0 (dikecualikan)');
  });
});
