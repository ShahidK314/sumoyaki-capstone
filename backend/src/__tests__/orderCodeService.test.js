import { describe, it, expect, vi } from 'vitest';
import {
  formatOrderCode,
  isValidOrderCode,
  executeWithUniqueOrderCode,
  OrderCodeConflictError,
} from '../services/orderCodeService.js';

describe('Order Code Service (BR-03, NFR-18)', () => {
  it('menghasilkan kode berformat SMY-YYYYMMDD-XXXXXX sesuai fulfillmentDate', () => {
    const code = formatOrderCode('2026-12-06');
    expect(code).toMatch(/^SMY-20261206-[A-Z0-9]{6}$/);
    expect(isValidOrderCode(code)).toBe(true);
  });

  it('tetap mendukung format kode historis SMY-001..SMY-354 untuk seeding dan pengujian', () => {
    expect(isValidOrderCode('SMY-001')).toBe(true);
    expect(isValidOrderCode('SMY-354')).toBe(true);
    expect(isValidOrderCode('INVALID-123')).toBe(false);
  });

  it('melakukan retry saat terjadi bentrok unique constraint (P2002) lalu berhasil', async () => {
    const codes = ['SMY-20261206-AAAAAA', 'SMY-20261206-BBBBBB'];
    let idx = 0;

    const createWithCode = vi
      .fn()
      .mockRejectedValueOnce({ code: 'P2002' })
      .mockResolvedValueOnce({ id: 'order-1', order_code: 'SMY-20261206-BBBBBB' });

    const result = await executeWithUniqueOrderCode({
      fulfillmentDate: '2026-12-06',
      createWithCode,
      codeGenerator: () => codes[idx++],
      maxAttempts: 3,
    });

    expect(createWithCode).toHaveBeenCalledTimes(2);
    expect(result.order_code).toBe('SMY-20261206-BBBBBB');
  });

  it('melempar 409 ORDER_CODE_CONFLICT bila seluruh percobaan bentrok', async () => {
    const createWithCode = vi.fn().mockRejectedValue({ code: 'P2002' });

    await expect(
      executeWithUniqueOrderCode({
        fulfillmentDate: '2026-12-06',
        createWithCode,
        maxAttempts: 3,
      })
    ).rejects.toMatchObject({
      name: 'OrderCodeConflictError',
      statusCode: 409,
      code: 'ORDER_CODE_CONFLICT',
    });
    expect(createWithCode).toHaveBeenCalledTimes(3);
  });

  it('meneruskan error non-bentrok tanpa melakukan retry', async () => {
    const dbDownError = new Error('Connection terminated');
    const createWithCode = vi.fn().mockRejectedValue(dbDownError);

    await expect(
      executeWithUniqueOrderCode({
        fulfillmentDate: '2026-12-06',
        createWithCode,
        maxAttempts: 3,
      })
    ).rejects.toThrow('Connection terminated');
    expect(createWithCode).toHaveBeenCalledTimes(1);
  });
});
