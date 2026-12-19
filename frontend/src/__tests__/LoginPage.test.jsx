import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';

describe('Halaman Login Admin dengan Validasi', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('menampilkan validasi Bahasa Indonesia saat email atau kata sandi kosong atau tidak valid', async () => {
    const onLogin = vi.fn();

    render(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage onLogin={onLogin} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Area Admin/i }));
    expect(screen.getByText(/Email Admin wajib diisi/i)).toBeInTheDocument();
    expect(screen.getByText(/Kata sandi wajib diisi/i)).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Email Admin/i), {
      target: { value: 'bukan-email' },
    });
    fireEvent.change(screen.getByLabelText(/^Kata Sandi$/i), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Area Admin/i }));

    expect(screen.getByText(/Format email tidak valid/i)).toBeInTheDocument();
    expect(screen.getByText(/Kata sandi minimal 6 karakter/i)).toBeInTheDocument();
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('menampilkan pesan error ramah pengguna saat kredensial ditolak (401) tanpa menyimpan token di browser', async () => {
    const onLogin = vi.fn().mockRejectedValue({
      normalized: { status: 401, code: 'INVALID_CREDENTIALS' },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage onLogin={onLogin} />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Email Admin/i), {
      target: { value: 'admin@sumoyaki.id' },
    });
    fireEvent.change(screen.getByLabelText(/^Kata Sandi$/i), {
      target: { value: 'salah123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Area Admin/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/Email atau kata sandi tidak sesuai/i)
      ).toBeInTheDocument();
    });

    expect(window.localStorage.length).toBe(0);
    expect(window.sessionStorage.length).toBe(0);
  });

  it('mengarahkan ke area Admin setelah login berhasil', async () => {
    const onLogin = vi.fn().mockResolvedValue({ id: 'adm-1', name: 'Pemilik Sumoyaki' });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={onLogin} />} />
          <Route path="/admin/dashboard" element={<div>Area Dashboard Admin</div>} />
        </Routes>
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/Email Admin/i), {
      target: { value: 'admin@sumoyaki.id' },
    });
    fireEvent.change(screen.getByLabelText(/^Kata Sandi$/i), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Area Admin/i }));

    await waitFor(() => {
      expect(screen.getByText(/Area Dashboard Admin/i)).toBeInTheDocument();
    });
    expect(onLogin).toHaveBeenCalledWith({
      email: 'admin@sumoyaki.id',
      password: 'rahasia123',
    });
  });

  it('menyediakan tautan Masuk sebagai Pelanggan menuju /lacak tanpa menduplikasi form pelacakan', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>
    );

    const customerLink = screen.getByRole('link', { name: /Masuk sebagai Pelanggan/i });
    expect(customerLink).toHaveAttribute('href', '/lacak');
    expect(screen.queryByLabelText(/Kode Pesanan/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Nomor WhatsApp/i)).not.toBeInTheDocument();
  });

  it('menampilkan pemberitahuan saat diarahkan dari rute Admin serta pesan ramah saat timeout atau gangguan server', async () => {
    const onLogin = vi
      .fn()
      .mockRejectedValueOnce({ normalized: { status: 504, code: 'REQUEST_TIMEOUT' } })
      .mockRejectedValueOnce({ normalized: { status: 500, code: 'INTERNAL_ERROR' } });

    render(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: '/admin/orders' } }]}>
        <LoginPage onLogin={onLogin} />
      </MemoryRouter>
    );

    expect(
      screen.getByText(/Silakan login sebagai Admin untuk mengakses halaman tersebut/i)
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Email Admin/i), {
      target: { value: 'admin@sumoyaki.id' },
    });
    fireEvent.change(screen.getByLabelText(/^Kata Sandi$/i), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Area Admin/i }));

    await waitFor(() => {
      expect(screen.getByText(/Waktu tunggu permintaan habis/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Area Admin/i }));

    await waitFor(() => {
      expect(screen.getByText(/Server sedang mengalami gangguan sementara/i)).toBeInTheDocument();
    });
  });

  it('mengatur atribut input email ramah iOS (autoCapitalize, autoCorrect, trim) saat mengetik dan submit', async () => {
    const onLogin = vi.fn().mockResolvedValue({ id: 'adm-1', name: 'Pemilik Sumoyaki' });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={onLogin} />} />
          <Route path="/admin/dashboard" element={<div>Area Dashboard Admin</div>} />
        </Routes>
      </MemoryRouter>
    );

    const emailInput = screen.getByLabelText(/Email Admin/i);
    expect(emailInput).toHaveAttribute('autocapitalize', 'none');
    expect(emailInput).toHaveAttribute('autocorrect', 'off');
    expect(emailInput).toHaveAttribute('inputmode', 'email');

    fireEvent.change(emailInput, { target: { value: '  admin@sumoyaki.id  ' } });
    fireEvent.blur(emailInput);
    expect(emailInput).toHaveValue('admin@sumoyaki.id');

    fireEvent.change(screen.getByLabelText(/^Kata Sandi$/i), {
      target: { value: 'rahasia123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Masuk ke Area Admin/i }));

    await waitFor(() => {
      expect(onLogin).toHaveBeenCalledWith({
        email: 'admin@sumoyaki.id',
        password: 'rahasia123',
      });
    });
  });
});
