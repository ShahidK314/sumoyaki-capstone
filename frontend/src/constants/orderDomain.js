// Domain constants aligned strictly with AGENTS.md, docs/PRD.md, and design/sumoyaki-ui.figcraft.
// Out of scope MVP: NO price_per_box, NO total_price, NO Polos/Sosis, NO component breakdown.

export const PRODUCTS = {
  TAKOYAKI: {
    value: 'TAKOYAKI',
    label: 'Takoyaki',
    allowedPiecesPerBox: [5, 10, 15],
    defaultPiecesPerBox: 10,
    helperText: 'Takoyaki: 5, 10, atau 15 pcs per box.',
  },
  OKONOMIYAKI: {
    value: 'OKONOMIYAKI',
    label: 'Okonomiyaki',
    allowedPiecesPerBox: [1],
    defaultPiecesPerBox: 1,
    helperText: 'Okonomiyaki: selalu 1 pcs per box.',
  },
};

export const TOPPING_OPTIONS = {
  OCTOPUS: {
    value: 'OCTOPUS',
    label: 'Octopus',
    dotColor: '#1E3A8A',
    bgColor: '#E8EEF7',
    textColor: '#1E3A8A',
  },
  KEJU: {
    value: 'KEJU',
    label: 'Keju',
    dotColor: '#F4B63F',
    bgColor: '#FFF1CC',
    textColor: '#7A4E00',
  },
  CAMPUR: {
    value: 'CAMPUR',
    label: 'Campur',
    dotColor: '#AE3024',
    bgColor: '#FFE9D9',
    textColor: '#8F241A',
  },
};

export const ORDER_STATUS = {
  DIPROSES: {
    value: 'DIPROSES',
    label: 'Diproses',
    bgColor: '#FFF1CC',
    textColor: '#7A4E00',
    dotColor: '#F4B63F',
  },
  SELESAI: {
    value: 'SELESAI',
    label: 'Selesai',
    bgColor: '#E3F2E1',
    textColor: '#2F6B3F',
    dotColor: '#2F6B3F',
  },
  DIBATALKAN: {
    value: 'DIBATALKAN',
    label: 'Dibatalkan',
    bgColor: '#EFE8DF',
    textColor: '#5B4A3C',
    dotColor: '#8C7B6C',
  },
};

export const PAYMENT_STATUS = {
  BELUM_DIBAYAR: {
    value: 'BELUM_DIBAYAR',
    label: 'Belum Dibayar',
    bgColor: '#FDE7E4',
    textColor: '#B42318',
    dotColor: '#B42318',
  },
  LUNAS: {
    value: 'LUNAS',
    label: 'Lunas',
    bgColor: '#E3F2E1',
    textColor: '#2F6B3F',
    dotColor: '#2F6B3F',
  },
};

export function createEmptyOrderItem(idSuffix = 1) {
  return {
    localId: `item-${idSuffix}-${Date.now()}`,
    product_type: 'TAKOYAKI',
    pieces_per_box: 10,
    box_quantity: 1,
    topping_option: 'OCTOPUS',
    notes: '',
  };
}

export function computeQtyPcs(boxQuantity, piecesPerBox) {
  const boxes = Number(boxQuantity);
  const perBox = Number(piecesPerBox);
  if (!Number.isInteger(boxes) || !Number.isInteger(perBox) || boxes <= 0 || perBox <= 0) {
    return 0;
  }
  return boxes * perBox;
}

export function computeOrderTotals(items = []) {
  const list = Array.isArray(items) ? items : [];
  let totalBoxes = 0;
  let totalPcs = 0;
  for (const item of list) {
    const boxes = Number(item?.box_quantity);
    if (Number.isInteger(boxes) && boxes > 0) {
      totalBoxes += boxes;
    }
    totalPcs += item?.qty_pcs ?? computeQtyPcs(item?.box_quantity, item?.pieces_per_box);
  }
  return { totalBoxes, totalPcs };
}

export function resolvePiecesPerBoxForProduct(nextProduct, currentPiecesPerBox) {
  if (nextProduct === 'OKONOMIYAKI') {
    return PRODUCTS.OKONOMIYAKI.defaultPiecesPerBox;
  }
  const current = Number(currentPiecesPerBox);
  return PRODUCTS.TAKOYAKI.allowedPiecesPerBox.includes(current)
    ? current
    : PRODUCTS.TAKOYAKI.defaultPiecesPerBox;
}

export function mapItemsToFormState(rawItems, { prefix = 'item', defaultTopping = 'OCTOPUS' } = {}) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return [createEmptyOrderItem(1)];
  }
  return rawItems.map((it, idx) => ({
    localId: it.id || `${prefix}-${idx + 1}-${Date.now()}`,
    product_type: it.product_type || 'TAKOYAKI',
    pieces_per_box: Number(it.pieces_per_box) || PRODUCTS.TAKOYAKI.defaultPiecesPerBox,
    box_quantity: Number(it.box_quantity) || 1,
    topping_option: it.topping_option || defaultTopping,
    notes: it.notes || '',
  }));
}

export function validateProductAndBox(item) {
  const errors = {};
  const productMeta = PRODUCTS[item?.product_type];

  if (!productMeta) {
    errors.product_type = 'Pilih produk Takoyaki atau Okonomiyaki.';
  } else {
    const perBox = Number(item?.pieces_per_box);
    if (!productMeta.allowedPiecesPerBox.includes(perBox)) {
      errors.pieces_per_box =
        item.product_type === 'TAKOYAKI'
          ? 'Ukuran box Takoyaki hanya boleh 5, 10, atau 15 pcs.'
          : 'Ukuran box Okonomiyaki hanya boleh 1 pcs.';
    }
  }

  const rawBoxes = item?.box_quantity;
  const parsedBoxes = Number(rawBoxes);
  if (rawBoxes === '' || rawBoxes === null || rawBoxes === undefined || Number.isNaN(parsedBoxes)) {
    errors.box_quantity = 'Jumlah box wajib diisi.';
  } else if (!Number.isInteger(parsedBoxes) || parsedBoxes <= 0) {
    errors.box_quantity = 'Jumlah box harus berupa bilangan bulat lebih dari 0.';
  } else if (parsedBoxes > 500) {
    errors.box_quantity = 'Jumlah box maksimal 500 box per baris item.';
  }

  return errors;
}

export const ALLOWED_TOPPING_KEYS = ['OCTOPUS', 'KEJU', 'CAMPUR'];

export function validateToppingOption(toppingOption) {
  if (!toppingOption || !ALLOWED_TOPPING_KEYS.includes(toppingOption)) {
    return 'Pilih satu topping yang valid: Octopus, Keju, atau Campur.';
  }
  return '';
}

export function validateOrderItem(item) {
  const errors = validateProductAndBox(item);
  const toppingErr = validateToppingOption(item?.topping_option);
  if (toppingErr) {
    errors.topping_option = toppingErr;
  }
  return errors;
}

export function buildOrderItemPayload(item) {
  const payload = {
    product_type: item.product_type,
    box_quantity: Number(item.box_quantity),
    pieces_per_box: Number(item.pieces_per_box),
    topping_option: item.topping_option,
  };
  if (item.notes && item.notes.trim()) {
    payload.notes = item.notes.trim();
  }
  return payload;
}
