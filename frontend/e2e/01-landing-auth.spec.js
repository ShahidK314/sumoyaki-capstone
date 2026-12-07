import { test, expect } from '@playwright/test';
import {
  assertNoHorizontalOverflow,
  mockAdminAuth,
  mockDashboardApi,
} from './helpers/mockApi';

test.describe('01 - Landing Page, Aksesibilitas & Autentikasi Admin', () => {
  test('TS-13: Landing Page tampil tanpa overflow horizontal, memiliki skip link, dan navigasi ke /lacak & /login', async ({ page }) => {
    await mockAdminAuth(page, { initiallyAuthenticated: false });
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: /Pesanan Sumoyaki tercatat rapi/i })
    ).toBeVisible();

    // Cek tidak ada overflow horizontal (Desktop & Mobile Pixel 5)
    const { scrollWidth, innerWidth } = await assertNoHorizontalOverflow(page);
    expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);

    // Cek skip link aksesibilitas
    const skipLink = page.getByRole('link', { name: /Lewati ke konten utama/i });
    await expect(skipLink).toHaveAttribute('href', '#main-content');

    // Navigasi ke halaman pelacakan publik /lacak
    await page.getByRole('link', { name: /Masuk sebagai Pelanggan/i }).click();
    await expect(page).toHaveURL(/\/lacak$/);
    await expect(
      page.getByRole('heading', { name: /Lacak Status Pesanan Sumoyaki/i })
    ).toBeVisible();

    // Kembali ke Beranda lalu navigasi ke /login
    await page.getByRole('link', { name: /Beranda Sumoyaki/i }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.getByRole('link', { name: /Login Admin/i }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByRole('heading', { name: /Login Admin Sumoyaki/i })
    ).toBeVisible();
  });

  test('TS-07: Rute /admin* terlindungi saat belum login, lalu dapat diakses setelah login dan terkunci kembali setelah logout', async ({ page }) => {
    await mockAdminAuth(page, { initiallyAuthenticated: false });
    await mockDashboardApi(page);

    // Akses /admin/orders tanpa sesi -> harus redirect ke /login
    await page.goto('/admin/orders');
    await expect(page).toHaveURL(/\/login$/);
    await expect(
      page.getByText(/Silakan login sebagai Admin untuk mengakses halaman tersebut/i)
    ).toBeVisible();

    // Uji gagal login dengan kredensial salah
    await page.getByLabel(/Email Admin/i).fill('admin@sumoyaki.id');
    await page.locator('#admin-password').fill('salah123');
    await page.getByRole('button', { name: /Masuk ke Area Admin/i }).click();
    await expect(
      page.getByText(/Email atau kata sandi tidak sesuai/i)
    ).toBeVisible();

    // Login berhasil -> redirect kembali ke rute tujuan (/admin/orders)
    await page.locator('#admin-password').fill('Sumoyaki2026!');
    await page.getByRole('button', { name: /Masuk ke Area Admin/i }).click();
    await expect(page).toHaveURL(/\/admin\/orders$/);
    await expect(
      page.getByRole('heading', { name: /Daftar Pesanan/i }).first()
    ).toBeVisible();

    // Logout Admin (tombol terlihat berbeda antara Desktop & Mobile header)
    const logoutBtn = page.getByRole('button', { name: /Keluar Akun/i }).locator('visible=true').first();
    await logoutBtn.click();

    await expect(page).toHaveURL(/\/login$/);

    // Pastikan rute /admin/dashboard kembali terkunci setelah logout
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });
});
