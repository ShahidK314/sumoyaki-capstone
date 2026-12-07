import { test, expect } from '@playwright/test';
import { assertNoHorizontalOverflow } from './helpers/mockApi';

test.describe('03 - Pelacakan Pesanan Pelanggan Publik (/lacak)', () => {
  test('TS-06: Halaman /lacak menampilkan detail pesanan baca-saja tanpa nominal harga dan tanpa overflow', async ({ page }) => {
    await page.route('**/api/v1/public/order-tracking', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            order_code: 'SMY-20261206-K3M9QX',
            customer_name: 'Rina Maharani',
            fulfillment_date: '2026-12-06',
            status: 'DIPROSES',
            payment_status: 'BELUM_DIBAYAR',
            notes: 'Tambahkan sumpit 3 pasang.',
            items: [
              {
                id: 'item-1',
                product_type: 'TAKOYAKI',
                pieces_per_box: 10,
                box_quantity: 2,
                qty_pcs: 20,
                topping_option: 'OCTOPUS',
              },
              {
                id: 'item-2',
                product_type: 'OKONOMIYAKI',
                pieces_per_box: 1,
                box_quantity: 1,
                qty_pcs: 1,
                topping_option: 'KEJU',
              },
            ],
          },
        }),
      });
    });

    await page.goto('/lacak');
    await page.getByLabel(/Kode Pesanan/i).fill('SMY-20261206-K3M9QX');
    await page.getByLabel(/Nomor WhatsApp/i).fill('0812-0000-1201');
    await page.getByRole('button', { name: /Lacak Pesanan/i }).click();

    const resultSection = page.getByTestId('tracking-order-result');
    await expect(resultSection).toBeVisible();
    await expect(resultSection).toContainText('SMY-20261206-K3M9QX');
    await expect(resultSection).toContainText('Rina Maharani');
    await expect(page.getByTestId('tracking-order-status')).toContainText('Diproses');
    await expect(page.getByTestId('tracking-payment-status')).toContainText('Belum Dibayar');
    await expect(resultSection).toContainText(/baca-saja/i);

    // Pastikan tidak ada tombol edit/hapus/ubah status dan tidak ada nominal harga
    await expect(resultSection.getByRole('button', { name: /Ubah|Edit|Hapus|Batalkan/i })).toHaveCount(0);
    const resultText = await resultSection.innerText();
    expect(resultText).not.toMatch(/\bRp\s?\d|price_per_box|total_price/i);

    const { scrollWidth, innerWidth } = await assertNoHorizontalOverflow(page);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
  });

  test('TS-22: Menampilkan pesan gagal generik saat kode pesanan atau nomor WhatsApp tidak cocok', async ({ page }) => {
    await page.route('**/api/v1/public/order-tracking', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'TRACKING_VERIFICATION_FAILED',
            message: 'Kode pesanan atau nomor WhatsApp tidak cocok.',
          },
        }),
      });
    });

    await page.goto('/lacak');
    await page.getByLabel(/Kode Pesanan/i).fill('SMY-20261206-TIDAKADA');
    await page.getByLabel(/Nomor WhatsApp/i).fill('081299990000');
    await page.getByRole('button', { name: /Lacak Pesanan/i }).click();

    const errorAlert = page.getByTestId('tracking-verify-error');
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText(
      'Kode pesanan atau nomor WhatsApp tidak cocok. Periksa kembali data Anda dan coba lagi.'
    );
    await expect(page.getByTestId('tracking-order-result')).toHaveCount(0);
  });

  test('TS-27: Menampilkan pesan ramah saat rate limit 429 aktif', async ({ page }) => {
    await page.route('**/api/v1/public/order-tracking', async (route) => {
      await route.fulfill({
        status: 429,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'RATE_LIMITED',
            message: 'Terlalu banyak percobaan verifikasi.',
          },
        }),
      });
    });

    await page.goto('/lacak');
    await page.getByLabel(/Kode Pesanan/i).fill('SMY-20261206-K3M9QX');
    await page.getByLabel(/Nomor WhatsApp/i).fill('081200009999');
    await page.getByRole('button', { name: /Lacak Pesanan/i }).click();

    const errorAlert = page.getByTestId('tracking-verify-error');
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText(
      'Terlalu banyak percobaan verifikasi gagal. Silakan tunggu beberapa menit sebelum mencoba lagi.'
    );
  });
});
