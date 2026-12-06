import { describe, expect, it } from 'vitest';
import {
  detectMissingFields,
  normalizeExtractionAndUncertainty,
  recomputeDraftUncertaintyAfterEdit,
} from '../utils/extractionUncertainty.js';

describe('extractionUncertainty', () => {
  it('detects missing customer_name, customer_whatsapp, fulfillment_date, and null topping_option without inventing values', () => {
    const extraction = {
      customer_name: null,
      customer_whatsapp: '',
      fulfillment_date: null,
      notes: '',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          topping_option: null,
        },
      ],
    };

    const missing = detectMissingFields(extraction);
    expect(missing).toEqual([
      'customer_name',
      'customer_whatsapp',
      'fulfillment_date',
      'items[0].topping_option',
    ]);
  });

  it('normalizes qty_pcs and marks fulfillment_time + warning when chat mentions time', () => {
    const result = normalizeExtractionAndUncertainty({
      rawText: 'Kak pesan takoyaki 3 box isi 5 campur buat besok pukul 16.30 WIB',
      extraction: {
        customer_name: 'Siti',
        customer_whatsapp: null,
        fulfillment_date: '2026-12-11',
        notes: '',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 3,
            pieces_per_box: 5,
            qty_pcs: null,
            topping_option: 'CAMPUR',
          },
        ],
      },
      uncertainFields: [],
      missingFields: [],
      warnings: [],
    });

    expect(result.extraction.items[0].qty_pcs).toBe(15);
    expect(result.extraction.customer_whatsapp).toBeNull();
    expect(result.missing_fields).toContain('customer_whatsapp');
    expect(result.uncertain_fields).toContain('customer_whatsapp');
    expect(result.uncertain_fields).toContain('fulfillment_time');
    expect(result.warnings.some((w) => /jam/i.test(w))).toBe(true);
  });

  it('clears uncertain_fields and missing_fields when Admin fills in missing values', () => {
    const updated = recomputeDraftUncertaintyAfterEdit({
      extraction: {
        customer_name: 'Siti',
        customer_whatsapp: '081234567890',
        fulfillment_date: '2026-12-11',
        items: [
          {
            product_type: 'TAKOYAKI',
            box_quantity: 3,
            pieces_per_box: 5,
            topping_option: 'OCTOPUS',
          },
        ],
      },
      previousUncertainFields: [
        'customer_whatsapp',
        'items[0].topping_option',
        'fulfillment_time',
      ],
    });

    expect(updated.missing_fields).toEqual([]);
    expect(updated.uncertain_fields).toEqual(['fulfillment_time']);
  });
});
