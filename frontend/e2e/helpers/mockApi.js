export const MOCK_ADMIN = {
  id: 'admin-e2e-1',
  name: 'Admin Sumoyaki',
  email: 'admin@sumoyaki.id',
  role: 'ADMIN',
};

export const DASHBOARD_ALL_2026 = {
  summary: {
    data: {
      total_orders: 120,
      by_status: [
        { status: 'DIPROSES', count: 35 },
        { status: 'SELESAI', count: 85 },
        { status: 'DIBATALKAN', count: 12 },
      ],
      by_payment_status: [
        { payment_status: 'LUNAS', count: 92 },
        { payment_status: 'BELUM_DIBAYAR', count: 40 },
      ],
    },
    meta: {
      filters: { month: null, year: 2026 },
      empty: false,
      excluded_status: 'DIBATALKAN',
    },
  },
  toppings: {
    data: {
      toppings: [
        { topping_option: 'OCTOPUS', topping_frequency: 52, topping_box_count: 80, share_pct: 43 },
        { topping_option: 'KEJU', topping_frequency: 38, topping_box_count: 55, share_pct: 32 },
        { topping_option: 'CAMPUR', topping_frequency: 30, topping_box_count: 45, share_pct: 25 },
      ],
    },
    meta: { empty: false, excluded_status: 'DIBATALKAN' },
  },
  products: {
    data: {
      products: [
        { product_type: 'TAKOYAKI', order_count: 90, box_quantity: 140, qty_pcs: 1350, product_share_pct: 75 },
        { product_type: 'OKONOMIYAKI', order_count: 30, box_quantity: 40, qty_pcs: 40, product_share_pct: 25 },
      ],
      takoyaki_portions: [
        {
          label: 'Kecil',
          pieces_per_box: 5,
          order_count: 25,
          box_quantity: 40,
          qty_pcs: 200,
          takoyaki_share_pct: 28,
          toppings: [
            { topping_option: 'OCTOPUS', count: 10 },
            { topping_option: 'KEJU', count: 8 },
            { topping_option: 'CAMPUR', count: 7 },
          ],
        },
        {
          label: 'Sedang',
          pieces_per_box: 10,
          order_count: 45,
          box_quantity: 70,
          qty_pcs: 700,
          takoyaki_share_pct: 50,
          toppings: [
            { topping_option: 'OCTOPUS', count: 20 },
            { topping_option: 'KEJU', count: 15 },
            { topping_option: 'CAMPUR', count: 10 },
          ],
        },
        {
          label: 'Besar',
          pieces_per_box: 15,
          order_count: 20,
          box_quantity: 30,
          qty_pcs: 450,
          takoyaki_share_pct: 22,
          toppings: [
            { topping_option: 'OCTOPUS', count: 8 },
            { topping_option: 'KEJU', count: 7 },
            { topping_option: 'CAMPUR', count: 5 },
          ],
        },
      ],
      okonomiyaki: {
        label: 'Okonomiyaki',
        pieces_per_box: 1,
        order_count: 30,
        box_quantity: 40,
        qty_pcs: 40,
        product_share_pct: 25,
        toppings: [
          { topping_option: 'OCTOPUS', count: 14 },
          { topping_option: 'KEJU', count: 8 },
          { topping_option: 'CAMPUR', count: 8 },
        ],
      },
    },
    meta: { empty: false, excluded_status: 'DIBATALKAN' },
  },
  trends: {
    data: {
      points: [
        { week_label: 'Mgg 1', date_range: '1–7 Des 2026', order_count: 28 },
        { week_label: 'Mgg 2', date_range: '8–14 Des 2026', order_count: 34 },
        { week_label: 'Mgg 3', date_range: '15–21 Des 2026', order_count: 26 },
        { week_label: 'Mgg 4', date_range: '22–28 Des 2026', order_count: 32 },
      ],
    },
    meta: { empty: false, excluded_status: 'DIBATALKAN' },
  },
};

export const DASHBOARD_DEC_2026 = {
  summary: {
    data: {
      total_orders: 18,
      by_status: [
        { status: 'DIPROSES', count: 6 },
        { status: 'SELESAI', count: 12 },
        { status: 'DIBATALKAN', count: 3 },
      ],
      by_payment_status: [
        { payment_status: 'LUNAS', count: 14 },
        { payment_status: 'BELUM_DIBAYAR', count: 7 },
      ],
    },
    meta: {
      filters: { month: 12, year: 2026 },
      empty: false,
      excluded_status: 'DIBATALKAN',
    },
  },
  toppings: {
    data: {
      toppings: [
        { topping_option: 'OCTOPUS', topping_frequency: 9, topping_box_count: 14, share_pct: 50 },
        { topping_option: 'KEJU', topping_frequency: 5, topping_box_count: 8, share_pct: 28 },
        { topping_option: 'CAMPUR', topping_frequency: 4, topping_box_count: 6, share_pct: 22 },
      ],
    },
    meta: { empty: false, excluded_status: 'DIBATALKAN' },
  },
  products: {
    data: {
      products: [
        { product_type: 'TAKOYAKI', order_count: 13, box_quantity: 21, qty_pcs: 195, product_share_pct: 72 },
        { product_type: 'OKONOMIYAKI', order_count: 5, box_quantity: 7, qty_pcs: 7, product_share_pct: 28 },
      ],
      takoyaki_portions: [
        {
          label: 'Kecil',
          pieces_per_box: 5,
          order_count: 4,
          box_quantity: 6,
          qty_pcs: 30,
          takoyaki_share_pct: 31,
          toppings: [
            { topping_option: 'OCTOPUS', count: 2 },
            { topping_option: 'KEJU', count: 1 },
            { topping_option: 'CAMPUR', count: 1 },
          ],
        },
        {
          label: 'Sedang',
          pieces_per_box: 10,
          order_count: 6,
          box_quantity: 10,
          qty_pcs: 100,
          takoyaki_share_pct: 46,
          toppings: [
            { topping_option: 'OCTOPUS', count: 3 },
            { topping_option: 'KEJU', count: 2 },
            { topping_option: 'CAMPUR', count: 1 },
          ],
        },
        {
          label: 'Besar',
          pieces_per_box: 15,
          order_count: 3,
          box_quantity: 5,
          qty_pcs: 75,
          takoyaki_share_pct: 23,
          toppings: [
            { topping_option: 'OCTOPUS', count: 1 },
            { topping_option: 'KEJU', count: 1 },
            { topping_option: 'CAMPUR', count: 1 },
          ],
        },
      ],
      okonomiyaki: {
        label: 'Okonomiyaki',
        pieces_per_box: 1,
        order_count: 5,
        box_quantity: 7,
        qty_pcs: 7,
        product_share_pct: 28,
        toppings: [
          { topping_option: 'OCTOPUS', count: 3 },
          { topping_option: 'KEJU', count: 1 },
          { topping_option: 'CAMPUR', count: 1 },
        ],
      },
    },
    meta: { empty: false, excluded_status: 'DIBATALKAN' },
  },
  trends: {
    data: {
      points: [
        { week_label: 'Mgg 1', date_range: '1–7 Des 2026', order_count: 7 },
        { week_label: 'Mgg 2', date_range: '8–14 Des 2026', order_count: 11 },
      ],
    },
    meta: { empty: false, excluded_status: 'DIBATALKAN' },
  },
};

export async function mockAdminAuth(page, { initiallyAuthenticated = true } = {}) {
  let authenticated = initiallyAuthenticated;

  await page.route('**/api/v1/auth/me', async (route) => {
    if (authenticated) {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: { admin: MOCK_ADMIN } }),
      });
    } else {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: { code: 'UNAUTHORIZED', message: 'Sesi Admin tidak ditemukan.' },
        }),
      });
    }
  });

  await page.route('**/api/v1/auth/login', async (route) => {
    const body = route.request().postDataJSON() || {};
    if (body.email === 'admin@sumoyaki.id' && body.password === 'Sumoyaki2026!') {
      authenticated = true;
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ data: { admin: MOCK_ADMIN } }),
      });
    } else {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Email atau kata sandi tidak sesuai.',
          },
        }),
      });
    }
  });

  await page.route('**/api/v1/auth/logout', async (route) => {
    authenticated = false;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ data: { logged_out: true } }),
    });
  });

  return {
    setAuthenticated: (val) => {
      authenticated = val;
    },
  };
}

export async function mockDashboardApi(page, { onRequest } = {}) {
  await page.route('**/api/v1/dashboard/summary*', async (route) => {
    const url = new URL(route.request().url());
    const month = url.searchParams.get('month');
    const year = url.searchParams.get('year');
    onRequest?.('summary', { month, year });
    const payload = month === '12' ? DASHBOARD_DEC_2026.summary : DASHBOARD_ALL_2026.summary;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(payload),
    });
  });

  await page.route('**/api/v1/analytics/toppings*', async (route) => {
    const url = new URL(route.request().url());
    const month = url.searchParams.get('month');
    const year = url.searchParams.get('year');
    onRequest?.('toppings', { month, year });
    const payload = month === '12' ? DASHBOARD_DEC_2026.toppings : DASHBOARD_ALL_2026.toppings;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(payload),
    });
  });

  await page.route('**/api/v1/analytics/products*', async (route) => {
    const url = new URL(route.request().url());
    const month = url.searchParams.get('month');
    const year = url.searchParams.get('year');
    onRequest?.('products', { month, year });
    const payload = month === '12' ? DASHBOARD_DEC_2026.products : DASHBOARD_ALL_2026.products;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(payload),
    });
  });

  await page.route('**/api/v1/analytics/trends*', async (route) => {
    const url = new URL(route.request().url());
    const month = url.searchParams.get('month');
    const year = url.searchParams.get('year');
    onRequest?.('trends', { month, year });
    const payload = month === '12' ? DASHBOARD_DEC_2026.trends : DASHBOARD_ALL_2026.trends;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(payload),
    });
  });
}

export async function assertNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  return overflow;
}
