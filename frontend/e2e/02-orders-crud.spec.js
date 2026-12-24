import { test, expect } from '@playwright/test';
import { assertNoHorizontalOverflow, mockAdminAuth, mockOrdersApi } from './helpers/mockApi';

test.describe('02 - Pencatatan Pesanan Manual, Pencarian/Filter, Edit & Status Terpisah', () => {
  test.beforeEach(async ({ page }) => {
    await mockAdminAuth(page, { initiallyAuthenticated: true });
    await mockOrdersApi(page);
  });

  test('TS-01 & TS-02: Catat pesanan manual sesuai aturan domain (CAMPUR utuh, tanpa Polos/Sosis, Okonomiyaki 1 pcs/box, warna Octopus #1E3A8A, tanpa harga)', async ({ page }) => {
    await page.goto('/admin/orders/new');

    await expect(
      page.getByRole('heading', { name: /Tambah Pesanan Baru/i })
    ).toBeVisible();

    // Tidak boleh ada nominal harga di halaman catat pesanan
    const pageText = await page.locator('main').innerText();
    expect(pageText).not.toMatch(/\bRp\s?\d|price_per_box|total_price/i);

    // Cek pilihan topping hanya Octopus, Keju, Campur (tanpa Polos/Sosis)
    const toppingGroup0 = page.getByRole('radiogroup', { name: /Pilihan topping/i }).first();
    const toppingRadios = toppingGroup0.getByRole('radio');
    await expect(toppingRadios).toHaveCount(3);
    await expect(toppingGroup0.getByRole('radio', { name: 'Octopus' })).toBeVisible();
    await expect(toppingGroup0.getByRole('radio', { name: 'Keju' })).toBeVisible();
    await expect(toppingGroup0.getByRole('radio', { name: 'Campur' })).toBeVisible();
    await expect(toppingGroup0.getByRole('radio', { name: /Polos|Sosis/i })).toHaveCount(0);

    // Verifikasi warna aksen badge Octopus wajib #1E3A8A (rgb(30, 58, 138)) berlatar #E8EEF7 (rgb(232, 238, 247))
    const octopusChip = page.getByTestId('topping-chip-OCTOPUS').first();
    await expect(octopusChip).toHaveCSS('color', 'rgb(30, 58, 138)');
    await expect(octopusChip).toHaveCSS('background-color', 'rgb(232, 238, 247)');

    // Isi identitas pelanggan & jadwal
    await page.getByLabel(/Nama Pelanggan/i).fill('Nadia Kusuma');
    await page.getByLabel(/Nomor WhatsApp/i).fill('0812-3456-7890');
    await page.getByLabel(/Tanggal Pemenuhan/i).fill('2026-12-15');

    // Item 1: Takoyaki 10 pcs x 2 box topping Campur
    await toppingGroup0.getByRole('radio', { name: 'Campur' }).click();
    await page.locator('#item-0-box-quantity').fill('2');
    await expect(page.getByTestId('derived-qty-pcs-0')).toContainText('20 pcs');

    // Tambah Item 2: Okonomiyaki -> ukuran box otomatis terkunci 1 pcs
    await page.getByRole('button', { name: /Tambah Baris Item/i }).click();
    const productGroup1 = page.getByRole('radiogroup', { name: /Produk/i }).nth(1);
    await productGroup1.getByRole('radio', { name: 'Okonomiyaki' }).click();
    await expect(page.getByTestId('okonomiyaki-locked-size-1')).toContainText('1 pcs');
    await page.locator('#item-1-box-quantity').fill('3');
    await expect(page.getByTestId('derived-qty-pcs-1')).toContainText('3 pcs');

    // Simpan pesanan manual
    await page.getByRole('button', { name: /Simpan Pesanan/i }).click();

    // Verifikasi hasil penyimpanan dengan format SMY-YYYYMMDD-XXXXXX serta banner sukses terlihat di viewport (auto-scroll)
    const successBanner = page.getByTestId('order-save-success');
    await expect(successBanner).toBeVisible();
    await expect(successBanner).toBeInViewport();
    await expect(page.getByText(/Pesanan berhasil disimpan/i).first()).toBeVisible();
    await expect(page.getByTestId('mock-order-code')).toHaveText(/^SMY-20261215-[A-Z0-9]{6}$/);

    const { scrollWidth, innerWidth } = await assertNoHorizontalOverflow(page);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
  });

  test('TS-04: Pencarian, filter status/pembayaran, reset, dan ubah pesanan dengan kode tetap', async ({ page }) => {
    await page.goto('/admin/orders');

    // Cari berdasarkan nama pelanggan
    const searchInput = page.getByLabel(/Cari nama pelanggan atau kode pesanan/i);
    await searchInput.fill('Rina Maharani');
    await expect(page.getByText('SMY-20261206-K3M9QX')).toBeVisible();
    await expect(page.getByText('SMY-20261205-T7B2LD')).toHaveCount(0);

    // Filter status Selesai -> tidak cocok dengan Rina (Diproses) -> tampil state kosong & Reset
    await page.getByLabel(/Filter status pesanan/i).selectOption('SELESAI');
    await expect(page.getByText(/Tidak ada pesanan yang cocok/i)).toBeVisible();
    await page.getByRole('button', { name: /Reset Pencarian & Filter/i }).click();

    // Filter status pembayaran Lunas
    await page.getByLabel(/Filter status pembayaran/i).selectOption('LUNAS');
    await expect(page.getByText('Budi Santoso')).toBeVisible();
    await expect(page.getByText('Rina Maharani')).toHaveCount(0);

    // Reset filter lalu buka detail & edit pesanan DIPROSES (SMY-20261206-K3M9QX)
    await page.getByRole('button', { name: /Reset Filter/i }).click();
    await page.goto('/admin/orders/SMY-20261206-K3M9QX/edit');

    await expect(page.getByText('Kode Tetap:')).toBeVisible();
    await expect(page.getByText('SMY-20261206-K3M9QX', { exact: true })).toBeVisible();

    const nameInput = page.getByLabel(/Nama Pelanggan/i);
    await nameInput.fill('Rina Maharani Updated');
    await page.getByRole('button', { name: /Simpan Perubahan/i }).click();

    await expect(page).toHaveURL(/\/admin\/orders\/SMY-20261206-K3M9QX$/);
    await expect(page.getByTestId('status-summary-card')).toBeVisible();
    await expect(page.getByText('SMY-20261206-K3M9QX').locator('visible=true').first()).toBeVisible();
    await expect(page.getByText('Rina Maharani Updated').locator('visible=true').first()).toBeVisible();
  });

  test('TS-05: Status pesanan dan status pembayaran dikelola terpisah serta status terminal terkunci', async ({ page }) => {
    await page.goto('/admin/orders/SMY-20261206-K3M9QX');

    const statusCard = page.getByTestId('status-summary-card');
    const paymentCard = page.getByTestId('payment-summary-card');

    await expect(statusCard).toContainText('Diproses');
    await expect(paymentCard).toContainText('Belum Dibayar');

    // Ubah status pembayaran ke Lunas -> status pesanan tetap Diproses
    await page.getByRole('button', { name: /Tandai Lunas/i }).click();
    await expect(paymentCard).toContainText('Lunas');
    await expect(statusCard).toContainText('Diproses');

    // Ubah status pesanan ke Selesai -> status menjadi terminal (terkunci) sementara pembayaran tetap Lunas
    await page.getByRole('button', { name: /Tandai Selesai/i }).click();
    await expect(statusCard).toContainText('Selesai');
    await expect(statusCard).toContainText(/Status terminal/i);
    await expect(paymentCard).toContainText('Lunas');
    await expect(page.getByText(/Status Final · Tidak Dapat Diubah/i)).toBeVisible();
  });

  test('TS-EXPORT: Tombol Export Excel di /admin/orders mengikuti filter aktif, menampilkan loading/disabled, mengunduh .xlsx tanpa harga, dan rapi di viewport sempit', async ({ page }) => {
    const exportCalls = [];
    await mockOrdersApi(page, {
      onExport: (params) => exportCalls.push(params),
      exportDelayMs: 250,
    });

    await page.goto('/admin/orders');

    const exportBtn = page.getByRole('button', { name: /Export Excel/i });
    await expect(exportBtn).toBeVisible();

    const pageText = await page.locator('main').innerText();
    expect(pageText).not.toMatch(/\bRp\s?\d|price_per_box|total_price/i);

    // Terapkan filter aktif sebelum klik Export Excel
    await page.getByLabel(/Filter status pesanan/i).selectOption('SELESAI');
    await page.getByLabel(/Filter status pembayaran/i).selectOption('LUNAS');
    await page.getByLabel(/Cari nama pelanggan atau kode pesanan/i).fill('Budi');
    await expect(page.getByText('SMY-20261205-T7B2LD')).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await exportBtn.click();

    // State loading & disabled saat menyiapkan file
    const busyBtn = page.getByRole('button', { name: /Menyiapkan file/i });
    await expect(busyBtn).toBeDisabled();
    await expect(busyBtn).toHaveAttribute('aria-busy', 'true');

    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('sumoyaki-pesanan-20261224.xlsx');
    expect(exportCalls).toHaveLength(1);
    expect(exportCalls[0]).toEqual({
      q: 'Budi',
      status: 'SELESAI',
      payment_status: 'LUNAS',
      sort: 'created_at:desc',
    });

    // Kembali aktif setelah selesai
    await expect(page.getByRole('button', { name: /Export Excel/i })).toBeEnabled();

    // Cek responsif tombol Export Excel pada viewport sempit 360x800 dan 390x844
    for (const vp of [
      { width: 360, height: 800 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await expect(page.getByRole('button', { name: /Export Excel/i })).toBeVisible();
      const { scrollWidth, innerWidth } = await assertNoHorizontalOverflow(page);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
    }
  });
});
