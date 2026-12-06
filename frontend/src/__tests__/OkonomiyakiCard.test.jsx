import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import OkonomiyakiCard from '../components/dashboard/OkonomiyakiCard';

describe('Kartu Produk Okonomiyaki (Task 6)', () => {
  it('merender kartu khusus Okonomiyaki 1 pcs / box dengan jumlah box, total pcs, porsi produk, dan 3 bar topping utuh', () => {
    render(
      <OkonomiyakiCard
        data={{
          title: 'Okonomiyaki',
          pieces_per_box: 1,
          order_count: 46,
          box_quantity: 68,
          qty_pcs: 68,
          product_share_pct: 21,
          toppings: { OCTOPUS: 23, KEJU: 15, CAMPUR: 8 },
        }}
      />
    );

    const card = screen.getByRole('article', { name: 'Kartu Okonomiyaki' });
    expect(within(card).getByText('Okonomiyaki')).toBeInTheDocument();
    expect(within(card).getByText('1 pcs / box')).toBeInTheDocument();
    expect(within(card).getByText('Produk')).toBeInTheDocument();
    expect(within(card).getByText('46')).toBeInTheDocument();
    expect(within(card).getAllByText('68')).toHaveLength(2);
    expect(within(card).getByText('21%')).toBeInTheDocument();
    expect(within(card).getByText('Porsi Produk')).toBeInTheDocument();

    const octBadge = within(card).getByText('Octopus');
    expect(octBadge).toHaveStyle({ backgroundColor: '#E8EEF7', color: '#1E3A8A' });
    expect(within(card).getByText('Keju')).toBeInTheDocument();
    expect(within(card).getByText('Campur')).toBeInTheDocument();
    expect(card.textContent).not.toMatch(/Polos|Sosis|Rp\s?\d|price_per_box|total_price/i);
  });

  it('menghitung total pcs turunan 1 pcs/box ketika qty_pcs tidak dikirim dan menangani nilai kosong', () => {
    render(
      <OkonomiyakiCard
        data={{
          order_count: 12,
          box_quantity: 15,
          product_share_pct: 18,
          toppings: { OCTOPUS: 6, KEJU: 4, CAMPUR: 2 },
        }}
      />
    );

    const card = screen.getByRole('article', { name: 'Kartu Okonomiyaki' });
    expect(within(card).getByText('1 pcs / box')).toBeInTheDocument();
    expect(within(card).getAllByText('15')).toHaveLength(2); // Jumlah box & Total pcs
    expect(within(card).getByText('18%')).toBeInTheDocument();
  });
});
