import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { normalizeWhatsappNumber } from '../utils/whatsappUtils';
import { validateToppingOption, buildOrderItemPayload } from '../constants/orderDomain';

describe('Halaman Formulir Catat Pesanan (Tasks 1-4)', () => {
  it('merender kerangka formulir Catat Pesanan dengan multi-item dan tanpa field harga', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { name: /Tambah Pesanan Baru/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nama pelanggan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nomor WhatsApp/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tanggal pemenuhan/i)).toBeInTheDocument();
    expect(screen.getByTestId('order-item-row-0')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Tambah Baris Item/i }));
    expect(screen.getByTestId('order-item-row-1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Hapus Item 2/i }));
    expect(screen.queryByTestId('order-item-row-1')).not.toBeInTheDocument();

    expect(screen.queryByText(/harga per box/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/total harga/i)).not.toBeInTheDocument();
  });

  it('menormalisasi nomor WhatsApp ke +62 dan memvalidasi input nama & WhatsApp pelanggan', () => {
    expect(normalizeWhatsappNumber('0812-3456-7890')).toBe('+6281234567890');
    expect(normalizeWhatsappNumber('6281300002284')).toBe('+6281300002284');
    expect(normalizeWhatsappNumber('+62 857 0000 3342')).toBe('+6285700003342');
    expect(normalizeWhatsappNumber('abc123')).toBe('');

    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const nameInput = screen.getByLabelText(/Nama pelanggan/i);
    const waInput = screen.getByLabelText(/Nomor WhatsApp/i);

    fireEvent.blur(nameInput);
    expect(screen.getByText(/Nama pelanggan wajib diisi/i)).toBeInTheDocument();

    fireEvent.change(waInput, { target: { value: '12345' } });
    fireEvent.blur(waInput);
    expect(screen.getByText(/Masukkan nomor WhatsApp Indonesia yang valid/i)).toBeInTheDocument();

    fireEvent.change(nameInput, { target: { value: 'Rina Maharani' } });
    fireEvent.change(waInput, { target: { value: '0812-0000-1201' } });
    fireEvent.blur(waInput);

    expect(screen.queryByText(/Nama pelanggan wajib diisi/i)).not.toBeInTheDocument();
    expect(screen.getAllByText('+6281200001201').length).toBeGreaterThanOrEqual(1);
  });

  it('mengatur ukuran box sesuai BR-10 (Takoyaki 5/10/15 pcs, Okonomiyaki terkunci 1 pcs) dan menghitung qty_pcs otomatis', () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByTestId('derived-qty-pcs-0')).toHaveTextContent('10 pcs');

    fireEvent.click(screen.getByRole('radio', { name: '15 pcs' }));
    fireEvent.click(screen.getByRole('button', { name: /Tambah jumlah box Item 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Tambah jumlah box Item 1/i }));
    expect(screen.getByTestId('derived-qty-pcs-0')).toHaveTextContent('45 pcs');

    fireEvent.click(screen.getByRole('radio', { name: 'Okonomiyaki' }));
    expect(screen.getByTestId('okonomiyaki-locked-size-0')).toHaveTextContent('1 pcs');
    expect(screen.queryByRole('radio', { name: '15 pcs' })).not.toBeInTheDocument();
    expect(screen.getByTestId('derived-qty-pcs-0')).toHaveTextContent('3 pcs');

    const boxInput = screen.getByRole('spinbutton', { name: /Jumlah box/i });
    fireEvent.change(boxInput, { target: { value: '0' } });
    fireEvent.blur(boxInput);
    expect(
      screen.getByText(/Jumlah box harus berupa bilangan bulat lebih dari 0/i)
    ).toBeInTheDocument();
  });

  it('menyediakan hanya 3 pilihan topping (Octopus, Keju, Campur) per baris item tanpa Polos/Sosis atau jumlah komponen', () => {
    expect(validateToppingOption('OCTOPUS')).toBe('');
    expect(validateToppingOption('KEJU')).toBe('');
    expect(validateToppingOption('CAMPUR')).toBe('');
    expect(validateToppingOption('POLOS')).not.toBe('');
    expect(validateToppingOption('SOSIS')).not.toBe('');

    const payload = buildOrderItemPayload({
      product_type: 'TAKOYAKI',
      box_quantity: 2,
      pieces_per_box: 10,
      topping_option: 'CAMPUR',
    });
    expect(payload).toEqual({
      product_type: 'TAKOYAKI',
      box_quantity: 2,
      pieces_per_box: 10,
      topping_option: 'CAMPUR',
    });
    expect(payload).not.toHaveProperty('order_item_toppings');

    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.queryByText(/Polos/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Sosis/i)).not.toBeInTheDocument();

    // Tambah baris item kedua dengan pilihan topping berbeda
    fireEvent.click(screen.getByRole('button', { name: /Tambah Baris Item/i }));

    const row0 = screen.getByTestId('order-item-row-0');
    const row1 = screen.getByTestId('order-item-row-1');

    fireEvent.click(within(row0).getByRole('radio', { name: 'Campur' }));
    fireEvent.click(within(row1).getByRole('radio', { name: 'Keju' }));

    expect(screen.getByTestId('item-summary-bar-0')).toHaveTextContent(/topping_option: CAMPUR/i);
    expect(screen.getByTestId('item-summary-bar-1')).toHaveTextContent(/topping_option: KEJU/i);
  });

  it('memvalidasi tanggal pemenuhan (DD/MM/YYYY WIB), tanpa field jam, serta menampilkan peringatan bila draft AI menyebut waktu', async () => {
    const { default: CreateOrderPage } = await import('../pages/CreateOrderPage');

    const { container, unmount } = render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <CreateOrderPage />
      </MemoryRouter>
    );

    // Pastikan tidak ada input bertipe time atau datetime-local
    expect(container.querySelector('input[type="time"]')).toBeNull();
    expect(container.querySelector('input[type="datetime-local"]')).toBeNull();

    const dateInput = screen.getByLabelText(/Tanggal pemenuhan/i);
    fireEvent.blur(dateInput);
    expect(screen.getByText(/Tanggal pemenuhan wajib diisi/i)).toBeInTheDocument();

    fireEvent.change(dateInput, { target: { value: '2026-12-06' } });
    fireEvent.blur(dateInput);
    expect(screen.queryByText(/Tanggal pemenuhan wajib diisi/i)).not.toBeInTheDocument();
    expect(screen.getByTestId('formatted-fulfillment-date')).toHaveTextContent('06/12/2026');

    unmount();

    // Render dengan draft AI yang menyebut "jam 4 sore"
    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <CreateOrderPage
          initialDraft={{
            customer_name: 'Rina',
            fulfillment_date: '2026-12-06',
            uncertain_fields: ['fulfillment_date.waktu'],
            raw_text: 'Pesan takoyaki 2 box buat besok jam 4 sore ya',
          }}
        />
      </MemoryRouter>
    );

    expect(screen.getByTestId('fulfillment-time-warning')).toHaveTextContent(
      /Teks menyebut waktu/i
    );
  });

  it('menampilkan ringkasan validasi per kolom saat submit gagal dan memetakan error 422/500 API tanpa bocor stack trace', async () => {
    const { default: CreateOrderPage } = await import('../pages/CreateOrderPage');

    const rejectingApi = async () => {
      const err = new Error('Validation failed');
      err.response = {
        status: 422,
        data: {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validasi request gagal',
            details: [
              { field: 'customer_whatsapp', message: 'Nomor WhatsApp sudah tidak aktif.' },
              { field: 'items[0].box_quantity', message: 'Jumlah box melebihi kapasitas.' },
            ],
          },
        },
      };
      throw err;
    };

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <CreateOrderPage onSubmitOrder={rejectingApi} />
      </MemoryRouter>
    );

    // Klik Simpan Pesanan saat form kosong -> ringkasan error + error per kolom muncul
    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));
    expect(screen.getByTestId('form-error-banner')).toHaveTextContent(/kolom yang perlu diperbaiki/i);
    expect(screen.getAllByText(/Nama pelanggan wajib diisi/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Nomor WhatsApp pelanggan wajib diisi/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Tanggal pemenuhan wajib diisi/i).length).toBeGreaterThanOrEqual(1);

    // Isi data valid secara lokal lalu submit -> error 422 dari API dipetakan ke masing-masing field
    fireEvent.change(screen.getByLabelText(/Nama pelanggan/i), { target: { value: 'Ibu Rina' } });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), { target: { value: '081234567890' } });
    fireEvent.change(screen.getByLabelText(/Tanggal pemenuhan/i), { target: { value: '2026-12-06' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));

    expect(await screen.findByTestId('form-error-banner')).toHaveTextContent(/Periksa kembali kolom yang ditandai/i);
    expect(screen.getAllByText(/Nomor WhatsApp sudah tidak aktif/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Jumlah box melebihi kapasitas/i).length).toBeGreaterThanOrEqual(1);

    unmount();

    // Error 500 dengan stack trace sensitif disaring menjadi pesan ramah pengguna
    const crashingApi = async () => {
      const err = new Error('Crash');
      err.response = {
        status: 500,
        data: {
          error: {
            code: 'INTERNAL_ERROR',
            message: 'PrismaClientKnownRequestError at Object.execute (sql stack)',
          },
        },
      };
      throw err;
    };

    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <CreateOrderPage
          initialDraft={{
            customer_name: 'Budi Santoso',
            customer_whatsapp: '081300002284',
            fulfillment_date: '2026-12-06',
          }}
          onSubmitOrder={crashingApi}
        />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));
    const banner = await screen.findByTestId('form-error-banner');
    expect(banner).toHaveTextContent(/Terjadi kendala saat memproses pesanan di server/i);
    expect(banner).not.toHaveTextContent(/PrismaClientKnownRequestError/i);
  });

  it('mensimulasikan simpan pesanan dan menghasilkan kode mock SMY-YYYYMMDD-XXXXXX saat formulir valid dikirim', async () => {
    const { generateMockOrderCode, simulateCreateOrder } = await import(
      '../utils/mockOrderService'
    );

    const sampleCode = generateMockOrderCode('2026-12-06');
    expect(sampleCode).toMatch(/^SMY-20261206-[A-Z0-9]{6}$/);

    const mockResult = simulateCreateOrder({
      customer_name: 'Rina Maharani',
      customer_whatsapp: '+6281200001201',
      fulfillment_date: '2026-12-06',
      items: [
        {
          product_type: 'TAKOYAKI',
          box_quantity: 2,
          pieces_per_box: 10,
          topping_option: 'OCTOPUS',
        },
      ],
    });
    expect(mockResult.status).toBe('DIPROSES');
    expect(mockResult.payment_status).toBe('BELUM_DIBAYAR');
    expect(mockResult.source).toBe('MANUAL');
    expect(mockResult.items[0].qty_pcs).toBe(20);
    expect(mockResult).not.toHaveProperty('total_price');

    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Nama pelanggan/i), {
      target: { value: 'Rina Maharani' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '0812-0000-1201' },
    });
    fireEvent.change(screen.getByLabelText(/Tanggal pemenuhan/i), {
      target: { value: '2026-12-06' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));

    const successBanner = await screen.findByTestId('order-save-success');
    expect(successBanner).toHaveTextContent(/Pesanan berhasil disimpan \(Simulasi Mock\)/i);
    expect(screen.getByTestId('mock-order-code').textContent).toMatch(
      /^SMY-20261206-[A-Z0-9]{6}$/
    );

    // Klik Catat Pesanan Baru untuk mereset form dan banner sukses
    fireEvent.click(screen.getByRole('button', { name: /Catat Pesanan Baru/i }));
    expect(screen.queryByTestId('order-save-success')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/Nama pelanggan/i)).toHaveValue('');
  });

  it('menampilkan ringkasan detail pesanan mock sebelum dan sesudah disimpan tanpa nominal harga', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const preview = screen.getByTestId('order-summary-preview');
    expect(preview).toHaveTextContent(/Pratinjau Ringkasan/i);
    expect(preview).toHaveTextContent(/Belum disimpan/i);

    fireEvent.change(screen.getByLabelText(/Nama pelanggan/i), {
      target: { value: 'Dewi Lestari' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '0857-0000-3342' },
    });
    fireEvent.change(screen.getByLabelText(/Tanggal pemenuhan/i), {
      target: { value: '2026-12-06' },
    });

    // Live preview memperbarui identitas dan item
    expect(preview).toHaveTextContent('Dewi Lestari');
    expect(preview).toHaveTextContent('+6285700003342');
    expect(preview).toHaveTextContent('06/12/2026');
    expect(screen.getByTestId('summary-item-0')).toHaveTextContent('Box isi 10 pcs · 1 box · 10 pcs');

    // Simpan -> preview beralih menjadi Detail Pesanan Tersimpan dengan kode mock
    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));
    await screen.findByTestId('order-save-success');

    expect(preview).toHaveTextContent(/Detail Pesanan Tersimpan/i);
    expect(preview).toHaveTextContent(/SMY-20261206-[A-Z0-9]{6}/);
    expect(preview).not.toHaveTextContent(/Rp/i);
  });

  it('mempertahankan seluruh isian form (multi-item, catatan, identitas) saat validasi frontend maupun request API gagal', async () => {
    const { default: CreateOrderPage } = await import('../pages/CreateOrderPage');

    let shouldFail = true;
    const apiHandler = async (payload) => {
      if (shouldFail) {
        const err = new Error('Network Error');
        err.code = 'ERR_NETWORK';
        throw err;
      }
      return {
        order_code: 'SMY-20261206-RETRY1',
        status: 'DIPROSES',
        payment_status: 'BELUM_DIBAYAR',
        ...payload,
      };
    };

    render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <CreateOrderPage onSubmitOrder={apiHandler} />
      </MemoryRouter>
    );

    // Isi nama, catatan, tambah item ke-2 (Okonomiyaki Keju 3 box), tapi tanggal sengaja dikosongkan
    fireEvent.change(screen.getByLabelText(/Nama pelanggan/i), { target: { value: 'Agus Pratama' } });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), { target: { value: '0821-0000-4417' } });
    fireEvent.change(screen.getByRole('textbox', { name: /Catatan pesanan/i }), { target: { value: 'Jangan terlalu matang' } });

    fireEvent.click(screen.getByRole('button', { name: /Tambah Baris Item/i }));
    const row1 = screen.getByTestId('order-item-row-1');
    fireEvent.click(within(row1).getByRole('radio', { name: 'Okonomiyaki' }));
    fireEvent.click(within(row1).getByRole('radio', { name: 'Keju' }));
    fireEvent.click(within(row1).getByRole('button', { name: /Tambah jumlah box Item 2/i }));

    // 1) Gagal validasi frontend (tanggal kosong) -> semua isian lain tetap utuh
    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));
    expect(screen.getByTestId('form-error-banner')).toBeInTheDocument();
    expect(screen.getByLabelText(/Nama pelanggan/i)).toHaveValue('Agus Pratama');
    expect(screen.getByLabelText(/Nomor WhatsApp/i)).toHaveValue('0821-0000-4417');
    expect(screen.getByRole('textbox', { name: /Catatan pesanan/i })).toHaveValue('Jangan terlalu matang');
    expect(screen.getByTestId('order-item-row-1')).toBeInTheDocument();
    expect(screen.getByTestId('item-summary-bar-1')).toHaveTextContent('Okonomiyaki · Box isi 1 pcs · 2 box (2 pcs)');

    // 2) Lengkapi tanggal, lalu request API gagal (ERR_NETWORK) -> semua isian tetap utuh
    fireEvent.change(screen.getByLabelText(/Tanggal pemenuhan/i), { target: { value: '2026-12-06' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));

    expect(await screen.findByTestId('form-error-banner')).toHaveTextContent(/Tidak dapat terhubung ke server/i);
    expect(screen.getByLabelText(/Nama pelanggan/i)).toHaveValue('Agus Pratama');
    expect(screen.getByLabelText(/Tanggal pemenuhan/i)).toHaveValue('2026-12-06');
    expect(screen.getByRole('textbox', { name: /Catatan pesanan/i })).toHaveValue('Jangan terlalu matang');
    expect(screen.getByTestId('order-item-row-1')).toBeInTheDocument();

    // 3) Kirim ulang saat jaringan pulih -> langsung berhasil tanpa isi ulang form
    shouldFail = false;
    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));
    expect(await screen.findByTestId('order-save-success')).toHaveTextContent('SMY-20261206-RETRY1');
  });

  it('menyediakan struktur responsif mobile/desktop tanpa overflow horizontal dan tap target >= 44px', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/admin/orders/new']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Outer shell mencegah horizontal overflow di mobile
    const shellRoot = container.firstChild;
    expect(shellRoot.className).toContain('overflow-x-hidden');

    // Navigasi mobile & desktop tersedia
    expect(screen.getByLabelText('Navigasi Admin')).toBeInTheDocument();
    expect(screen.getByLabelText('Navigasi Bawah Mobile')).toBeInTheDocument();

    // Tombol utama dan input memakai min-h >= 44px
    const submitBtn = screen.getByRole('button', { name: /Simpan Pesanan/i });
    expect(submitBtn.className).toContain('min-h-[46px]');
    expect(screen.getByLabelText(/Nama pelanggan/i).className).toContain('min-h-[44px]');
  });

  it('menggulir otomatis ke banner error validasi dan banner sukses simpan pesanan secara aman di jsdom', async () => {
    const scrollIntoViewMock = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    try {
      render(
        <MemoryRouter initialEntries={['/admin/orders/new']}>
          <AppRoutes />
        </MemoryRouter>
      );

      // 1) Submit saat form kosong -> auto-scroll ke banner error validasi
      fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));
      expect(screen.getByTestId('form-error-banner')).toBeInTheDocument();
      expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });

      scrollIntoViewMock.mockClear();

      // 2) Isi form valid lalu submit -> auto-scroll ke banner hijau sukses
      fireEvent.change(screen.getByLabelText(/Nama pelanggan/i), {
        target: { value: 'Rina Maharani' },
      });
      fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
        target: { value: '0812-0000-1201' },
      });
      fireEvent.change(screen.getByLabelText(/Tanggal pemenuhan/i), {
        target: { value: '2026-12-06' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));

      await screen.findByTestId('order-save-success');
      expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });
});
