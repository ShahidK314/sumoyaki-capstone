import { test, expect } from '@playwright/test';
import {
  assertNoHorizontalOverflow,
  inspectHeaderBounds,
  mockAdminAuth,
} from './helpers/mockApi';

const PUBLIC_ROUTES = [
  { path: '/', label: 'Landing Page', expectedActionText: /Lacak Pesanan/i },
  { path: '/login', label: 'Login Page', expectedActionText: /Beranda/i },
  { path: '/lacak', label: 'Order Tracking Page', expectedActionText: /Baca-Saja/i },
];

const MOBILE_VIEWPORTS = [
  { width: 320, height: 640, name: '320x640' },
  { width: 360, height: 800, name: '360x800' },
  { width: 390, height: 844, name: '390x844' },
  { width: 412, height: 915, name: '412x915' },
];

test.describe('06 - Audit Header Responsif Halaman Publik (Mobile & Desktop)', () => {
  test('Header seluruh rute publik (/, /login, /lacak) tidak terpotong atau overflow pada viewport aktif proyek (Desktop & Pixel 5)', async ({
    page,
  }) => {
    await mockAdminAuth(page, { initiallyAuthenticated: false });

    for (const route of PUBLIC_ROUTES) {
      await page.goto(route.path);
      const header = page.locator('header');
      await expect(header).toBeVisible();
      await expect(header).toContainText(route.expectedActionText);

      const bounds = await inspectHeaderBounds(page);
      expect(bounds.found).toBe(true);
      expect(bounds.violations, `Pelanggaran header di ${route.path}`).toEqual([]);
      expect(bounds.maxRight).toBeLessThanOrEqual(bounds.headerRect.right + 0.5);
      expect(bounds.maxRight).toBeLessThanOrEqual(bounds.viewportWidth + 0.5);

      const { scrollWidth, innerWidth } = await assertNoHorizontalOverflow(page);
      expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);

      if (route.path === '/lacak') {
        if (bounds.viewportWidth < 640) {
          await expect(header.getByText('Baca-Saja', { exact: true })).toBeVisible();
          await expect(header.getByText('Mode Pelanggan · Baca-Saja', { exact: true })).toBeHidden();
        } else {
          await expect(header.getByText('Mode Pelanggan · Baca-Saja', { exact: true })).toBeVisible();
          await expect(header.getByText('Baca-Saja', { exact: true })).toBeHidden();
        }
      }
    }
  });

  for (const vp of MOBILE_VIEWPORTS) {
    test(`Viewport sempit ${vp.name}: header /, /login, dan /lacak rapi satu baris tanpa terpotong`, async ({
      page,
    }) => {
      await mockAdminAuth(page, { initiallyAuthenticated: false });
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of PUBLIC_ROUTES) {
        await page.goto(route.path);
        const header = page.locator('header');
        await expect(header).toBeVisible();

        const bounds = await inspectHeaderBounds(page);
        expect(bounds.found).toBe(true);
        expect(
          bounds.violations,
          `Pelanggaran header pada ${route.path} di ${vp.name}`
        ).toEqual([]);
        expect(bounds.maxRight).toBeLessThanOrEqual(bounds.headerRect.right + 0.5);
        expect(bounds.maxRight).toBeLessThanOrEqual(vp.width + 0.5);
        expect(bounds.directChildren.length).toBe(2);

        const [leftEl, rightEl] = bounds.directChildren;
        expect(leftEl.right).toBeLessThan(rightEl.left);

        if (route.path === '/lacak') {
          await expect(header.getByText('Baca-Saja', { exact: true })).toBeVisible();
          await expect(header.getByText('Mode Pelanggan · Baca-Saja', { exact: true })).toBeHidden();
        }

        const { scrollWidth, innerWidth } = await assertNoHorizontalOverflow(page);
        expect(scrollWidth).toBeLessThanOrEqual(innerWidth + 1);
      }
    });
  }
});
