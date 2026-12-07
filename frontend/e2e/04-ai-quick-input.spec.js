import { test, expect } from '@playwright/test';
import { assertNoHorizontalOverflow, mockAdminAuth } from './helpers/mockApi';

test.describe('04 - Input Cepat Chat AI (/admin/ai-extract)', () => {
  test.beforeEach(async ({ page }) => {
    await mockAdminAuth(page, { initiallyAuthenticated: true });
    await page.addInitScript(() => {
      window.sessionStorage.removeItem('sumoyaki_quick_input_state');
    });
  });

  test('TS-08: Ekstraksi chat menampilkan draf terstruktur dan indikator field ragu (uncertain_fields)', async ({ page }) => {
    await page.route('**/api/v1/ai/extractions', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            draft_id: 'draft-e2e-uncertain-1',
            status: 'DRAFT',
            raw_text:
              'Kak pesan takoyaki isi 10 dua box octopus dan okonomiyaki 1 ya buat sabtu jam 4 sore atas nama Rina WA 081200001201',
            extraction: {
              customer_name: 'Rina',
              customer_whatsapp: '081200001201',
              fulfillment_date: '2026-12-12',
              notes: '',
              items: [
                {
                  product_type: 'TAKOYAKI',
                  pieces_per_box: 10,
                  box_quantity: 2,
                  qty_pcs: 20,
                  topping_option: 'OCTOPUS',
                },
                {
                  product_type: 'OKONOMIYAKI',
                  pieces_per_box: 1,
                  box_quantity: 1,
                  qty_pcs: 1,
                  topping_option: null,
                },
              ],
            },
            uncertain_fields: ['fulfillment_time', 'items[1].topping_option'],
            missing_fields: [],
            warnings: [
              'Chat menyebut "jam 4 sore". Jam tidak disimpan; hanya tanggal yang dicatat.',
            ],
          },
        }),
      });
    });

    await page.goto('/admin/ai-extract');

    await page.getByLabel(/Teks Percakapan WhatsApp/i).fill(
      'Kak pesan takoyaki isi 10 dua box octopus dan okonomiyaki 1 ya buat sabtu jam 4 sore atas nama Rina WA 081200001201'
    );
    await page.getByRole('button', { name: /Ekstrak dengan AI/i }).click();

    await expect(page.getByText('Belum disimpan', { exact: true })).toBeVisible();
    await expect(page.getByTestId('preserved-raw-chat')).toContainText('jam 4 sore');
    await expect(page.getByText(/Jam tidak disimpan; hanya tanggal yang dicatat/i)).toBeVisible();
    await expect(page.getByText('Penyebutan Jam')).toBeVisible();
    await expect(page.getByText('Item #2: Pilihan Topping')).toBeVisible();

    const { scrollWidth, innerWidth } = await assertNoHorizontalOverflow(page);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
  });

  test('TS-09: Fallback mulus ke formulir manual saat AI service gagal (503) tanpa kehilangan teks chat', async ({ page }) => {
    await page.route('**/api/v1/ai/extractions', async (route) => {
      await route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'AI_UNAVAILABLE',
            message: 'Layanan AI sedang tidak tersedia.',
          },
        }),
      });
    });

    await page.goto('/admin/ai-extract');
    const sampleChat =
      'Halo kak, saya Andi WA 081355556666 pesan takoyaki isi 15 2 box keju tanggal 2026-12-20';
    await page.getByLabel(/Teks Percakapan WhatsApp/i).fill(sampleChat);
    await page.getByRole('button', { name: /Ekstrak dengan AI/i }).click();

    await expect(page.getByText(/Layanan AI sedang tidak tersedia/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Coba Lagi/i })).toBeVisible();

    const manualFallbackLink = page.getByRole('link', { name: /Lanjut ke Formulir Manual/i });
    await expect(manualFallbackLink).toBeVisible();
    await manualFallbackLink.click();

    await expect(page).toHaveURL(/\/admin\/orders\/new$/);
    await expect(page.getByTestId('manual-fallback-raw-chat')).toContainText(sampleChat);
  });

  test('TS-21: Pencegahan submit ganda & idempotensi konfirmasi draft AI', async ({ page }) => {
    let confirmCalls = 0;

    await page.route('**/api/v1/ai/extractions', async (route) => {
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            draft_id: 'draft-e2e-idempotent-99',
            status: 'DRAFT',
            raw_text:
              'Halo kak, saya Budi (081300002284) mau pesan takoyaki isi 5 sebanyak 3 box topping campur untuk tanggal 2026-12-10.',
            extraction: {
              customer_name: 'Budi',
              customer_whatsapp: '081300002284',
              fulfillment_date: '2026-12-10',
              notes: '',
              items: [
                {
                  product_type: 'TAKOYAKI',
                  pieces_per_box: 5,
                  box_quantity: 3,
                  qty_pcs: 15,
                  topping_option: 'CAMPUR',
                },
              ],
            },
            uncertain_fields: [],
            missing_fields: [],
            warnings: [],
          },
        }),
      });
    });

    await page.route('**/api/v1/ai/drafts/draft-e2e-idempotent-99/confirm', async (route) => {
      confirmCalls += 1;
      await new Promise((resolve) => setTimeout(resolve, 250));
      await route.fulfill({
        status: 201,
        contentType: 'application/json',
        body: JSON.stringify({
          data: {
            idempotent: confirmCalls > 1,
            order: {
              id: 'order-e2e-99',
              order_code: 'SMY-20261210-BDI99X',
              customer_name: 'Budi',
              customer_whatsapp: '081300002284',
              fulfillment_date: '2026-12-10',
              status: 'DIPROSES',
              payment_status: 'BELUM_DIBAYAR',
              source: 'AI_CHAT',
              items: [
                {
                  id: 'item-e2e-99',
                  product_type: 'TAKOYAKI',
                  pieces_per_box: 5,
                  box_quantity: 3,
                  qty_pcs: 15,
                  topping_option: 'CAMPUR',
                },
              ],
            },
          },
        }),
      });
    });

    await page.goto('/admin/ai-extract');
    await page.getByLabel(/Teks Percakapan WhatsApp/i).fill(
      'Halo kak, saya Budi (081300002284) mau pesan takoyaki isi 5 sebanyak 3 box topping campur untuk tanggal 2026-12-10.'
    );
    await page.getByRole('button', { name: /Ekstrak dengan AI/i }).click();

    const confirmBtn = page.getByRole('button', { name: /Konfirmasi & Simpan Pesanan/i });
    await expect(confirmBtn).toBeVisible();

    // Klik cepat dua kali untuk memastikan guard submit ganda mencegah request duplikat
    await confirmBtn.evaluate((el) => {
      el.click();
      el.click();
    });

    const confirmedCard = page.getByTestId('confirmed-order-card');
    await expect(confirmedCard).toBeVisible();
    await expect(confirmedCard).toContainText('SMY-20261210-BDI99X');
    await expect(confirmedCard).toContainText('DIPROSES');
    expect(confirmCalls).toBe(1);
  });
});
