import { test, expect } from '@playwright/test';
import {
  assertNoHorizontalOverflow,
  mockAdminAuth,
  mockDashboardApi,
} from './helpers/mockApi';

test.describe('05 - Dashboard & Analisis Permintaan (/admin)', () => {
  test('TS-26, TS-18, TS-19, TS-20: Konsistensi KPI Dashboard operasional, halaman Analisis mendalam, Filter hanya Bulan/Tahun + Reset, dan pengecualian DIBATALKAN', async ({ page }) => {
    const requestedParams = [];
    await mockAdminAuth(page, { initiallyAuthenticated: true });
    await mockDashboardApi(page, {
      onRequest: (endpoint, params) => {
        requestedParams.push({ endpoint, ...params });
      },
    });

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/dashboard$/);

    const grid = page.getByTestId('dashboard-bento-grid');
    await expect(grid).toBeVisible();
    await expect(
      page.getByText('Ringkasan operasional & status pesanan Sumoyaki').locator('visible=true').first()
    ).toBeVisible();

    // Cek pada viewport mobile (<1280px): tombol menu kiri atas dan topbar tidak menumpuk di atas judul "Halo, Admin"
    const viewport = page.viewportSize();
    if (viewport && viewport.width < 1280) {
      const mobileMenuBtn = page.getByRole('button', { name: /Buka menu navigasi/i });
      const mobileTitle = page.getByRole('heading', { name: 'Halo, Admin' }).locator('visible=true').first();
      const logoutBtn = page.getByRole('button', { name: /Keluar Akun/i }).locator('visible=true').first();
      const [menuBox, titleBox, logoutBox] = await Promise.all([
        mobileMenuBtn.boundingBox(),
        mobileTitle.boundingBox(),
        logoutBtn.boundingBox(),
      ]);
      expect(menuBox).not.toBeNull();
      expect(titleBox).not.toBeNull();
      expect(logoutBox).not.toBeNull();
      expect(menuBox.y + menuBox.height).toBeLessThanOrEqual(titleBox.y);
      expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(logoutBox.x);
    }

    // TS-18: Filter Dashboard HANYA Bulan, Tahun, dan Reset (dilarang ada dropdown Produk/Topping)
    const filterSection = page.getByRole('region', { name: /Filter Dashboard/i });
    await expect(filterSection.locator('select')).toHaveCount(2);
    await expect(filterSection.getByLabel(/Filter Bulan/i)).toBeVisible();
    await expect(filterSection.getByLabel(/Filter Tahun/i)).toBeVisible();
    await expect(filterSection.getByRole('button', { name: 'Reset' })).toBeVisible();
    await expect(filterSection.getByLabel(/Produk|Topping/i)).toHaveCount(0);

    // TS-20: Pesanan DIBATALKAN (12) dikecualikan dari total_orders (120 = 35+85), tetapi tetap dihitung pada Status Pembayaran (92+40 = 132)
    await expect(
      page.getByText(/Pesanan Dibatalkan tidak dihitung dalam metrik permintaan/i)
    ).toBeVisible();
    await expect(grid).toContainText('120');
    const paymentCard = page.getByRole('article', { name: /Status Pembayaran/i });
    await expect(paymentCard).toContainText('132');
    await expect(paymentCard).toContainText('92');
    await expect(paymentCard).toContainText('40');

    // Ringkasan Produksi & Pintasan Cepat di Dashboard (termasuk 4 varian box & kemasan)
    const prodCard = page.getByRole('article', {
      name: /Kartu Ringkasan Produksi dan Pintasan Cepat/i,
    });
    await expect(prodCard).toBeVisible();
    await expect(prodCard.getByRole('link', { name: /Analisis Lengkap/i })).toHaveAttribute(
      'href',
      '/admin/analytics'
    );
    const dashboardBoxSection = prodCard.getByRole('region', {
      name: /Ringkasan Jumlah Box dan Kemasan per Ukuran/i,
    });
    await expect(dashboardBoxSection).toBeVisible();
    await expect(dashboardBoxSection.getByTestId('dashboard-packaging-TAKOYAKI_5')).toContainText('40');
    await expect(dashboardBoxSection.getByTestId('dashboard-packaging-TAKOYAKI_10')).toContainText('70');
    await expect(dashboardBoxSection.getByTestId('dashboard-packaging-TAKOYAKI_15')).toContainText('30');
    await expect(dashboardBoxSection.getByTestId('dashboard-packaging-OKONOMIYAKI_1')).toContainText('40');
    await expect(dashboardBoxSection.getByRole('link', { name: /Detail stok kemasan/i })).toHaveAttribute(
      'href',
      '/admin/analytics#rekomendasi-stok-kemasan'
    );

    // TS-19: Ubah filter Bulan ke Desember (12) -> KPI berubah ke data Desember (18 aktif, 21 pembayaran)
    requestedParams.length = 0;
    await filterSection.getByLabel(/Filter Bulan/i).selectOption('12');
    await expect(grid).toHaveAttribute('data-active-period', '12-2026');
    await expect(grid).toContainText('18');
    await expect(paymentCard).toContainText('21');
    expect(requestedParams.some((r) => r.endpoint === 'summary' && r.month === '12' && r.year === '2026')).toBe(true);

    // Klik Reset -> kembali ke ALL-2026 (120 aktif)
    await filterSection.getByRole('button', { name: 'Reset' }).click();
    await expect(grid).toHaveAttribute('data-active-period', 'ALL-2026');
    await expect(grid).toContainText('120');

    // Navigasi ke /admin/analytics melalui tombol pintasan Analisis Lengkap
    await prodCard.getByRole('link', { name: /Analisis Lengkap/i }).click();
    await expect(page).toHaveURL(/\/admin\/analytics$/);

    const analyticsGrid = page.getByTestId('analytics-bento-grid');
    await expect(analyticsGrid).toBeVisible();
    await expect(
      page.getByText('Analisis Permintaan').locator('visible=true').first()
    ).toBeVisible();

    // TS-26: Grafik Tren Mingguan lebar penuh, 3 kartu ukuran Takoyaki, Okonomiyaki (1 pcs/box), dan Proporsi Topping & Rekomendasi Stok
    const weeklyTrendCard = page.getByRole('article', {
      name: /Grafik Tren Permintaan Mingguan/i,
    });
    await expect(weeklyTrendCard).toBeVisible();
    await expect(weeklyTrendCard).toContainText('Tren Permintaan Mingguan');
    await expect(weeklyTrendCard).toHaveClass(/xl:col-span-3/);

    await expect(page.getByRole('article', { name: 'Kartu Kecil' })).toContainText('5 pcs / box');
    await expect(page.getByRole('article', { name: 'Kartu Sedang' })).toContainText('10 pcs / box');
    await expect(page.getByRole('article', { name: 'Kartu Besar' })).toContainText('15 pcs / box');

    const okonomiyakiCard = page.getByRole('article', { name: 'Kartu Okonomiyaki' });
    await expect(okonomiyakiCard).toBeVisible();
    await expect(okonomiyakiCard).toContainText('1 pcs / box');
    await expect(okonomiyakiCard).toContainText('30');

    // Warna token Octopus wajib #1E3A8A (rgb(30, 58, 138)) berlatar #E8EEF7 (rgb(232, 238, 247))
    const octopusBadge = okonomiyakiCard.getByText('Octopus', { exact: true });
    await expect(octopusBadge).toHaveCSS('color', 'rgb(30, 58, 138)');
    await expect(octopusBadge).toHaveCSS('background-color', 'rgb(232, 238, 247)');

    await expect(
      page.getByRole('article', { name: /Kartu Proporsi Topping dan Rekomendasi Stok/i })
    ).toBeVisible();

    const packagingCard = page.getByRole('article', {
      name: /Kartu Rekomendasi Stok Kardus dan Kemasan/i,
    });
    await expect(packagingCard).toBeVisible();
    await expect(packagingCard.getByTestId('packaging-card-TAKOYAKI_5')).toContainText('12');
    await expect(packagingCard.getByTestId('packaging-card-TAKOYAKI_10')).toContainText('21');
    await expect(packagingCard.getByTestId('packaging-card-TAKOYAKI_15')).toContainText('9');
    await expect(packagingCard.getByTestId('packaging-card-OKONOMIYAKI_1')).toContainText('12');
    await expect(packagingCard).toContainText('bukan prediksi time-series');

    const { scrollWidth, innerWidth } = await assertNoHorizontalOverflow(page);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
  });
});
