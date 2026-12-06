import React from 'react';
import ProductPortionCard from './ProductPortionCard';

export default function OkonomiyakiCard({ data = {}, className = '' }) {
  const safeData = data || {};
  return (
    <ProductPortionCard
      title={safeData.title || 'Okonomiyaki'}
      piecesPerBox={safeData.pieces_per_box ?? 1}
      categoryLabel="Produk"
      portionLabel="Porsi Produk"
      orderCount={safeData.order_count ?? 0}
      boxQuantity={safeData.box_quantity ?? 0}
      qtyPcs={safeData.qty_pcs ?? 0}
      sharePct={safeData.product_share_pct ?? 0}
      toppings={safeData.toppings || {}}
      className={className}
    />
  );
}
