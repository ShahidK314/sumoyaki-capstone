import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import OrderTrackingPage from '../pages/OrderTrackingPage';

describe('Halaman Pelacakan Pesanan Pelanggan (/lacak)', () => {
  it('merender form verifikasi kode pesanan dan nomor WhatsApp tanpa perlu login maupun field harga', () => {
    render(
      <MemoryRouter initialEntries={['/lacak']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(
      screen.getByRole('heading', { name: /Lacak Status Pesanan Sumoyaki/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Kode Pesanan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nomor WhatsApp/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Lacak Pesanan/i })).toBeInTheDocument();

    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/price_per_box|total_price/i)).not.toBeInTheDocument();
  });

  it('memvalidasi input kosong atau format nomor WhatsApp tidak valid', () => {
    render(
      <MemoryRouter initialEntries={['/lacak']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));
    expect(screen.getByText(/Kode pesanan wajib diisi/i)).toBeInTheDocument();
    expect(screen.getByText(/Nomor WhatsApp pelanggan wajib diisi/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Kode Pesanan/i), {
      target: { value: 'SMY-20261206-K3M9QX' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '12345' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));
    expect(screen.getByText(/Masukkan nomor WhatsApp Indonesia yang valid/i)).toBeInTheDocument();
  });

  it('menampilkan detail pesanan baca-saja dengan warna Octopus #1E3A8A setelah verifikasi cocok', async () => {
    render(
      <MemoryRouter initialEntries={['/lacak']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Kode Pesanan/i), {
      target: { value: 'smy-20261206-k3m9qx' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '0812-0000-1201' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));

    const result = await screen.findByTestId('tracking-order-result');
    expect(result).toHaveTextContent('SMY-20261206-K3M9QX');
    expect(result).toHaveTextContent('Rina Maharani');
    expect(result).toHaveTextContent('Takoyaki · 10 pcs × 2 box');
    expect(result).toHaveTextContent('20 pcs');
    expect(screen.getByTestId('tracking-order-status')).toHaveTextContent('Diproses');
    expect(screen.getByTestId('tracking-payment-status')).toHaveTextContent('Belum Dibayar');

    const octopusBadge = screen.getByText('Octopus');
    expect(octopusBadge).toHaveStyle({ color: '#1E3A8A', backgroundColor: '#E8EEF7' });

    // Tidak ada tombol ubah/batalkan atau status terlarang
    expect(screen.queryByRole('button', { name: /Ubah|Batalkan|Selesai/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Siap Diantar|Diantar/i)).not.toBeInTheDocument();
  });

  it('menampilkan pesan gagal yang sama dan umum saat kode tidak ada atau nomor tidak cocok tanpa membocorkan detail', async () => {
    render(
      <MemoryRouter initialEntries={['/lacak']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Kasus 1: Kode tidak ada
    fireEvent.change(screen.getByLabelText(/Kode Pesanan/i), {
      target: { value: 'SMY-20261206-XXXXXX' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '081200001201' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));

    const err1 = (await screen.findByTestId('tracking-verify-error')).textContent;
    expect(err1).toMatch(/Kode pesanan atau nomor WhatsApp tidak cocok/i);
    expect(screen.queryByTestId('tracking-order-result')).not.toBeInTheDocument();

    // Kasus 2: Kode ada tapi nomor WhatsApp salah -> pesan harus identik umum
    fireEvent.change(screen.getByLabelText(/Kode Pesanan/i), {
      target: { value: 'SMY-20261206-K3M9QX' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '089999999999' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));

    const err2 = (await screen.findByTestId('tracking-verify-error')).textContent;
    expect(err2).toBe(err1);
    expect(screen.queryByTestId('tracking-order-result')).not.toBeInTheDocument();
  });

  it('menampilkan rincian lengkap multi-item, jadwal bahasa Indonesia, catatan, dan status Selesai/Dibatalkan secara baca-saja', async () => {
    render(
      <MemoryRouter initialEntries={['/lacak']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Pesanan multi-item (Takoyaki + Okonomiyaki) dengan catatan
    fireEvent.change(screen.getByLabelText(/Kode Pesanan/i), {
      target: { value: 'SMY-20261206-K3M9QX' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '081200001201' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));

    const result = await screen.findByTestId('tracking-order-result');
    expect(result).toHaveTextContent('2 baris · 3 box · 21 pcs');
    expect(result).toHaveTextContent('Okonomiyaki · 1 pcs × 1 box');
    expect(result).toHaveTextContent('Keju');
    expect(result).toHaveTextContent('06/12/2026');
    expect(result).toHaveTextContent('Tambahkan sumpit 3 pasang.');
    expect(result).not.toHaveTextContent(/Polos|Sosis/i);

    // Reset dan cek pesanan berstatus Dibatalkan dengan topping Campur
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan Lain/i }));
    expect(screen.queryByTestId('tracking-order-result')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Kode Pesanan/i), {
      target: { value: 'SMY-20261203-Q2V6JA' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '087800005560' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));

    const cancelledResult = await screen.findByTestId('tracking-order-result');
    expect(cancelledResult).toHaveTextContent('Siti Nurhaliza');
    expect(cancelledResult).toHaveTextContent('Campur');
    expect(screen.getByTestId('tracking-order-status')).toHaveTextContent('Dibatalkan');
    expect(screen.getByTestId('tracking-payment-status')).toHaveTextContent('Belum Dibayar');
    expect(screen.getByTestId('tracking-order-progress')).toHaveTextContent('Pesanan dibatalkan');
    expect(screen.queryByRole('button', { name: /Ubah|Batalkan|Selesai/i })).not.toBeInTheDocument();

    // Cek pesanan berstatus Selesai dan Lunas
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan Lain/i }));
    fireEvent.change(screen.getByLabelText(/Kode Pesanan/i), {
      target: { value: 'SMY-20261205-H4N8WP' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '085700003342' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));

    const completedResult = await screen.findByTestId('tracking-order-result');
    expect(completedResult).toHaveTextContent('Dewi Lestari');
    expect(screen.getByTestId('tracking-order-status')).toHaveTextContent('Selesai');
    expect(screen.getByTestId('tracking-payment-status')).toHaveTextContent('Lunas');
    expect(screen.getByTestId('tracking-order-progress')).toHaveTextContent('Selesai');
    expect(screen.queryByText(/Siap Diantar|Diantar/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ubah|Batalkan|Selesai/i })).not.toBeInTheDocument();
  });

  it('menghapus detail sebelumnya saat verifikasi ulang gagal, tidak membocorkan pesan server, dan menangani 429 secara umum', async () => {
    let attempt = 0;
    const mockVerify = async () => {
      attempt += 1;
      if (attempt === 1) {
        return {
          ok: true,
          order: {
            order_code: 'SMY-20261206-K3M9QX',
            customer_name: 'Rina Maharani',
            fulfillment_date: '2026-12-06',
            status: 'DIPROSES',
            payment_status: 'BELUM_DIBAYAR',
            notes: '',
            items: [
              {
                id: 'item-1',
                product_type: 'TAKOYAKI',
                pieces_per_box: 10,
                box_quantity: 2,
                topping_option: 'OCTOPUS',
              },
            ],
          },
        };
      }
      if (attempt === 2) {
        return {
          ok: false,
          status: 401,
          code: 'TRACKING_VERIFICATION_FAILED',
          message: 'Nomor WhatsApp salah untuk kode ini',
        };
      }
      const err = new Error('Too Many Requests');
      err.response = { status: 429 };
      throw err;
    };

    render(
      <MemoryRouter>
        <OrderTrackingPage onVerifyTracking={mockVerify} />
      </MemoryRouter>
    );

    // Percobaan 1: berhasil menampilkan detail
    fireEvent.change(screen.getByLabelText(/Kode Pesanan/i), {
      target: { value: 'SMY-20261206-K3M9QX' },
    });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '081200001201' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Lacak Pesanan/i }));

    expect(await screen.findByTestId('tracking-order-result')).toBeInTheDocument();

    // Percobaan 2: gagal 401 -> detail sebelumnya harus hilang dan pesan server spesifik tidak boleh bocor
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), {
      target: { value: '089900001111' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^Lacak Pesanan$/i }));

    const errBanner = await screen.findByTestId('tracking-verify-error');
    expect(errBanner).toHaveTextContent(
      /Kode pesanan atau nomor WhatsApp tidak cocok\. Periksa kembali data Anda dan coba lagi\./i
    );
    expect(errBanner).not.toHaveTextContent(/Nomor WhatsApp salah untuk kode ini/i);
    expect(screen.queryByTestId('tracking-order-result')).not.toBeInTheDocument();

    // Percobaan 3: 429 rate limit -> pesan penolakan sementara yang umum
    fireEvent.click(screen.getByRole('button', { name: /^Lacak Pesanan$/i }));
    const limitBanner = await screen.findByTestId('tracking-verify-error');
    expect(limitBanner).toHaveTextContent(/Terlalu banyak percobaan verifikasi gagal/i);
    expect(screen.queryByTestId('tracking-order-result')).not.toBeInTheDocument();
  });

  it('memiliki struktur responsif (tap target >= 44px) dan seluruh teks antarmuka berbahasa Indonesia', async () => {
    render(
      <MemoryRouter initialEntries={['/lacak']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const submitBtn = screen.getByRole('button', { name: /^Lacak Pesanan$/i });
    expect(submitBtn.className).toMatch(/min-h-\[46px\]/);
    expect(submitBtn.className).toMatch(/w-full/);

    const codeInput = screen.getByLabelText(/Kode Pesanan/i);
    const waInput = screen.getByLabelText(/Nomor WhatsApp/i);
    expect(codeInput.className).toMatch(/min-h-\[46px\]/);
    expect(waInput.className).toMatch(/min-h-\[46px\]/);

    fireEvent.change(codeInput, { target: { value: 'SMY-20261206-K3M9QX' } });
    fireEvent.change(waInput, { target: { value: '081200001201' } });
    fireEvent.click(submitBtn);

    await screen.findByTestId('tracking-order-result');
    const resetBtn = screen.getByRole('button', { name: /Lacak Pesanan Lain/i });
    expect(resetBtn.className).toMatch(/min-h-\[44px\]/);
    expect(screen.getByText(/Mode Pelanggan/i)).toBeInTheDocument();
    expect(screen.getByText(/Halaman ini bersifat baca-saja/i)).toBeInTheDocument();
  });
});
