import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import {
  DemandRecapCard,
  ProductPortionCard,
} from '../components/dashboard/DashboardCards';

describe('Komponen Rekap Produk, Ukuran Porsi Takoyaki, & Topping (Task 4)', () => {
  it('merender kartu Rekap Permintaan dengan bar progres Produk dan 3 Topping utuh', () => {
    render(
      <DemandRecapCard
        totalOrders={214}
        byStatus={{ DIPROSES: 28, SELESAI: 186, DIBATALKAN: 4 }}
        products={[
          { product_type: 'TAKOYAKI', order_count: 168 },
          { product_type: 'OKONOMIYAKI', order_count: 46 },
        ]}
        toppings={[
          { topping_option: 'OCTOPUS', order_count: 92 },
          { topping_option: 'KEJU', order_count: 71 },
          { topping_option: 'CAMPUR', order_count: 51 },
        ]}
      />
    );

    const card = screen.getByRole('article', { name: 'Kartu Rekap Permintaan' });
    expect(within(card).getByRole('progressbar', { name: 'Proporsi Takoyaki' })).toHaveAttribute(
      'aria-valuenow',
      '79'
    );
    expect(within(card).getByRole('progressbar', { name: 'Proporsi Okonomiyaki' })).toHaveAttribute(
      'aria-valuenow',
      '21'
    );
    expect(within(card).getByRole('progressbar', { name: 'Proporsi Octopus' })).toHaveAttribute(
      'aria-valuenow',
      '43'
    );
    expect(within(card).getByRole('progressbar', { name: 'Proporsi Keju' })).toHaveAttribute(
      'aria-valuenow',
      '33'
    );
    expect(within(card).getByRole('progressbar', { name: 'Proporsi Campur' })).toHaveAttribute(
      'aria-valuenow',
      '24'
    );

    const octBadge = within(card).getByText('Octopus');
    expect(octBadge).toHaveStyle({ backgroundColor: '#E8EEF7', color: '#1E3A8A' });
    expect(card.textContent).not.toMatch(/Polos|Sosis|Rp\s?\d|price/i);
  });

  it('merender kartu ukuran porsi Takoyaki dengan jumlah box, total pcs turunan, porsi, dan bar topping', () => {
    render(
      <ProductPortionCard
        title="Sedang"
        piecesPerBox={10}
        categoryLabel="Takoyaki"
        portionLabel="Porsi dari Takoyaki"
        orderCount={81}
        boxQuantity={164}
        sharePct={48}
        toppings={{ OCTOPUS: 34, KEJU: 27, CAMPUR: 20 }}
      />
    );

    const card = screen.getByRole('article', { name: 'Kartu Sedang' });
    expect(within(card).getByText('10 pcs / box')).toBeInTheDocument();
    expect(within(card).getByText('81')).toBeInTheDocument();
    expect(within(card).getByText('164')).toBeInTheDocument();
    expect(within(card).getByText('1.640')).toBeInTheDocument();
    expect(within(card).getByText('48%')).toBeInTheDocument();
    expect(within(card).getByText('Octopus')).toHaveStyle({
      backgroundColor: '#E8EEF7',
      color: '#1E3A8A',
    });
    expect(within(card).getByText('Campur')).toBeInTheDocument();
  });
});
