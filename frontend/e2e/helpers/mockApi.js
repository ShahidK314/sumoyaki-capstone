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

export async function mockOrdersApi(page, { onExport = null, exportDelayMs = 0 } = {}) {
  const ordersStore = [
    {
      id: 'ord-e2e-1',
      order_code: 'SMY-20261206-K3M9QX',
      customer_name: 'Rina Maharani',
      customer_whatsapp: '081200001201',
      fulfillment_date: '2026-12-06',
      status: 'DIPROSES',
      payment_status: 'BELUM_DIBAYAR',
      source: 'MANUAL',
      notes: 'Tanpa saos pedas',
      created_at: '2026-12-05T08:30:00.000Z',
      items: [
        {
          id: 'item-e2e-1',
          product_type: 'TAKOYAKI',
          pieces_per_box: 10,
          box_quantity: 2,
          qty_pcs: 20,
          topping_option: 'OCTOPUS',
        },
      ],
      status_logs: [
        {
          id: 'log-e2e-1',
          previous_status: null,
          new_status: 'DIPROSES',
          changed_at: '2026-12-05T08:30:00.000Z',
          notes: 'Pesanan dicatat',
        },
      ],
    },
    {
      id: 'ord-e2e-2',
      order_code: 'SMY-20261205-T7B2LD',
      customer_name: 'Budi Santoso',
      customer_whatsapp: '081300002284',
      fulfillment_date: '2026-12-05',
      status: 'SELESAI',
      payment_status: 'LUNAS',
      source: 'MANUAL',
      notes: '',
      created_at: '2026-12-04T10:15:00.000Z',
      items: [
        {
          id: 'item-e2e-2',
          product_type: 'OKONOMIYAKI',
          pieces_per_box: 1,
          box_quantity: 2,
          qty_pcs: 2,
          topping_option: 'CAMPUR',
        },
      ],
      status_logs: [
        {
          id: 'log-e2e-2',
          previous_status: 'DIPROSES',
          new_status: 'SELESAI',
          changed_at: '2026-12-05T15:00:00.000Z',
          notes: 'Pesanan selesai',
        },
      ],
    },
  ];

  await page.route(/\/api\/v1\/orders(\/.*|\?.*)?$/, async (route) => {
    const req = route.request();
    const method = req.method();
    const url = new URL(req.url());
    const pathname = url.pathname;

    // Export Excel: GET /api/v1/orders/export
    if (pathname.endsWith('/api/v1/orders/export') && method === 'GET') {
      const params = Object.fromEntries(url.searchParams.entries());
      onExport?.(params);
      if (exportDelayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, exportDelayMs));
      }
      await route.fulfill({
        status: 200,
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': 'attachment; filename="sumoyaki-pesanan-20261224.xlsx"',
          'Access-Control-Expose-Headers': 'Content-Disposition',
        },
        body: Buffer.from('PK\x03\x04sumoyaki-mock-xlsx'),
      });
      return;
    }

    // Collection: GET /api/v1/orders or POST /api/v1/orders
    if (pathname.endsWith('/api/v1/orders')) {
      if (method === 'GET') {
        const q = (url.searchParams.get('q') || '').trim().toLowerCase();
        const status = url.searchParams.get('status') || '';
        const paymentStatus = url.searchParams.get('payment_status') || '';
        const filtered = ordersStore.filter((ord) => {
          if (status && ord.status !== status) return false;
          if (paymentStatus && ord.payment_status !== paymentStatus) return false;
          if (q) {
            const match =
              ord.customer_name.toLowerCase().includes(q) ||
              ord.order_code.toLowerCase().includes(q) ||
              ord.customer_whatsapp.includes(q);
            if (!match) return false;
          }
          return true;
        });
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            data: filtered,
            meta: { page: 1, per_page: 20, total: filtered.length },
          }),
        });
        return;
      }

      if (method === 'POST') {
        const body = req.postDataJSON() || {};
        const dateCompact = String(body.fulfillment_date || '2026-12-15').replace(/-/g, '');
        const newOrder = {
          id: `ord-e2e-${Date.now()}`,
          order_code: `SMY-${dateCompact}-E2E99A`,
          customer_name: body.customer_name,
          customer_whatsapp: body.customer_whatsapp,
          fulfillment_date: body.fulfillment_date,
          status: 'DIPROSES',
          payment_status: 'BELUM_DIBAYAR',
          source: 'MANUAL',
          notes: body.notes || '',
          created_at: new Date().toISOString(),
          items: (body.items || []).map((item, idx) => ({
            id: `item-new-${idx}`,
            ...item,
            qty_pcs: Number(item.box_quantity) * Number(item.pieces_per_box),
          })),
          status_logs: [
            {
              id: 'log-new-1',
              previous_status: null,
              new_status: 'DIPROSES',
              changed_at: new Date().toISOString(),
              notes: 'Pesanan dicatat',
            },
          ],
        };
        ordersStore.unshift(newOrder);
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({ data: newOrder }),
        });
        return;
      }
    }

    // Sub-resources: /api/v1/orders/:code[/status|/payment-status]
    const subMatch = pathname.match(/\/api\/v1\/orders\/([^/]+?)(?:\/(status|payment-status))?$/);
    if (subMatch) {
      const code = decodeURIComponent(subMatch[1]);
      const action = subMatch[2] || null;
      const target = ordersStore.find((o) => o.order_code === code || o.id === code);

      if (!target) {
        await route.fulfill({
          status: 404,
          contentType: 'application/json',
          body: JSON.stringify({
            error: { code: 'ORDER_NOT_FOUND', message: 'Pesanan tidak ditemukan.' },
          }),
        });
        return;
      }

      if (method === 'GET' && !action) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: target }),
        });
        return;
      }

      if (method === 'PATCH' && !action) {
        const body = req.postDataJSON() || {};
        target.customer_name = body.customer_name ?? target.customer_name;
        target.customer_whatsapp = body.customer_whatsapp ?? target.customer_whatsapp;
        target.fulfillment_date = body.fulfillment_date ?? target.fulfillment_date;
        target.notes = body.notes ?? target.notes;
        if (Array.isArray(body.items)) {
          target.items = body.items.map((item, idx) => ({
            id: `item-upd-${idx}`,
            ...item,
            qty_pcs: Number(item.box_quantity) * Number(item.pieces_per_box),
          }));
        }
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: target }),
        });
        return;
      }

      if (method === 'PATCH' && action === 'payment-status') {
        const body = req.postDataJSON() || {};
        target.payment_status = body.payment_status || target.payment_status;
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: target }),
        });
        return;
      }

      if (method === 'PATCH' && action === 'status') {
        const body = req.postDataJSON() || {};
        const prev = target.status;
        target.status = body.status || target.status;
        target.status_logs = [
          ...(target.status_logs || []),
          {
            id: `log-${Date.now()}`,
            previous_status: prev,
            new_status: target.status,
            changed_at: new Date().toISOString(),
            notes: body.notes || '',
          },
        ];
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ data: target }),
        });
        return;
      }
    }

    await route.continue();
  });
}

export async function assertNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  return overflow;
}

export async function inspectHeaderBounds(page) {
  return page.evaluate(() => {
    const header = document.querySelector('header');
    if (!header) {
      return { found: false, viewportWidth: window.innerWidth, elements: [], violations: ['<header> tidak ditemukan'] };
    }

    const headerRect = header.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const allElements = [header, ...header.querySelectorAll('*')];
    const elements = [];
    const violations = [];

    for (const el of allElements) {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
        continue;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        continue;
      }

      const tag = el.tagName.toLowerCase();
      const label = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
      const item = {
        tag,
        label,
        left: Number(rect.left.toFixed(2)),
        right: Number(rect.right.toFixed(2)),
        top: Number(rect.top.toFixed(2)),
        bottom: Number(rect.bottom.toFixed(2)),
        width: Number(rect.width.toFixed(2)),
        height: Number(rect.height.toFixed(2)),
      };
      elements.push(item);

      if (rect.left < headerRect.left - 0.5 || rect.left < -0.5) {
        violations.push(`${tag} ("${label}") left=${item.left} < headerLeft=${headerRect.left.toFixed(2)}`);
      }
      if (rect.right > headerRect.right + 0.5) {
        violations.push(`${tag} ("${label}") right=${item.right} > headerRight=${headerRect.right.toFixed(2)}`);
      }
      if (rect.right > viewportWidth + 0.5) {
        violations.push(`${tag} ("${label}") right=${item.right} > viewportWidth=${viewportWidth}`);
      }
      if (rect.top < headerRect.top - 0.5 || rect.bottom > headerRect.bottom + 0.5) {
        violations.push(
          `${tag} ("${label}") vertical [${item.top}, ${item.bottom}] keluar dari header [${headerRect.top.toFixed(2)}, ${headerRect.bottom.toFixed(2)}]`
        );
      }
      if (!(el instanceof SVGElement) && el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
        violations.push(`${tag} ("${label}") scrollWidth=${el.scrollWidth} > clientWidth=${el.clientWidth}`);
      }
    }

    const row = header.firstElementChild;
    const directChildren = row
      ? Array.from(row.children)
          .map((child) => {
            const r = child.getBoundingClientRect();
            return {
              text: (child.textContent || '').replace(/\s+/g, ' ').trim(),
              left: Number(r.left.toFixed(2)),
              right: Number(r.right.toFixed(2)),
              top: Number(r.top.toFixed(2)),
              bottom: Number(r.bottom.toFixed(2)),
              width: Number(r.width.toFixed(2)),
              height: Number(r.height.toFixed(2)),
            };
          })
          .filter((c) => c.width > 0 && c.height > 0)
      : [];

    if (directChildren.length >= 2) {
      const [leftEl, rightEl] = directChildren;
      if (leftEl.right > rightEl.left + 0.5) {
        violations.push(
          `Elemen kiri ("${leftEl.text}", right=${leftEl.right}) bertabrakan dengan elemen kanan ("${rightEl.text}", left=${rightEl.left})`
        );
      }
    }

    return {
      found: true,
      viewportWidth,
      headerRect: {
        left: Number(headerRect.left.toFixed(2)),
        right: Number(headerRect.right.toFixed(2)),
        top: Number(headerRect.top.toFixed(2)),
        bottom: Number(headerRect.bottom.toFixed(2)),
        width: Number(headerRect.width.toFixed(2)),
        height: Number(headerRect.height.toFixed(2)),
      },
      directChildren,
      elementCount: elements.length,
      maxRight: Math.max(...elements.map((e) => e.right), 0),
      violations,
    };
  });
}
