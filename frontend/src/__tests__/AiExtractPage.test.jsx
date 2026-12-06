import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';

describe('Halaman Input Cepat Chat AI (Data Tiruan)', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
  });
  it('merender halaman Input Cepat melalui rute /admin/ai-extract tanpa field harga', () => {
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getAllByRole('heading', { name: /Input Cepat Chat AI/i }).length).toBeGreaterThan(0);
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ekstrak dengan AI/i })).toBeInTheDocument();
    expect(screen.getByText(/^Belum disimpan$/i)).toBeInTheDocument();

    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/price_per_box|total_price/i)).not.toBeInTheDocument();
  });

  it('memilih contoh chat tiruan dan mengekstrak draf terstruktur beserta penanda field ragu', () => {
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Contoh 2: Takoyaki Campur/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));

    expect(screen.getByText('Budi')).toBeInTheDocument();
    expect(screen.getByText('081300002284')).toBeInTheDocument();
    expect(screen.getByText('2026-12-10')).toBeInTheDocument();
    expect(screen.getByText(/Takoyaki · 5 pcs × 3 box/i)).toBeInTheDocument();
    expect(screen.getByText('15 pcs')).toBeInTheDocument();
    expect(screen.getByText('Campur')).toBeInTheDocument();
  });

  it('menampilkan warna badge Octopus #1E3A8A dan menandai penyebutan jam pada contoh default', () => {
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const octopusBadge = screen.getByText('Octopus');
    expect(octopusBadge).toHaveStyle({ color: '#1E3A8A', backgroundColor: '#E8EEF7' });
    expect(screen.getByText(/Jam tidak disimpan; hanya tanggal yang dicatat/i)).toBeInTheDocument();
  });

  it('menolak teks kosong, terlalu singkat/simbol saja, dan melebihi 2000 karakter dengan pesan jelas', () => {
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const textarea = screen.getByLabelText(/Teks Percakapan WhatsApp/i);
    const submitBtn = screen.getByRole('button', { name: /Ekstrak dengan AI/i });

    // Empty / whitespace
    fireEvent.change(textarea, { target: { value: '   \n  ' } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/wajib ditempel/i);
    expect(textarea).toHaveAttribute('aria-invalid', 'true');

    // Too short / symbols only
    fireEvent.change(textarea, { target: { value: 'hai' } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/terlalu singkat/i);

    fireEvent.change(textarea, { target: { value: '!!! ??? --- ===' } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/terlalu singkat/i);

    // Over 2000 characters
    fireEvent.change(textarea, { target: { value: 'a'.repeat(2001) } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent(/maksimal 2000 karakter/i);
  });

  it('mempertahankan teks tempelan saat proses uraian, kembali ke teks chat, dan berpindah ke formulir manual', () => {
    const customChat =
      'Halo kak, saya Andi WA 081234567890 pesan takoyaki isi 15 2 box topping keju tanggal 2026-12-12.';
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    const textarea = screen.getByLabelText(/Teks Percakapan WhatsApp/i);
    fireEvent.change(textarea, { target: { value: customChat } });
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));

    // Teks tetap tampil di textarea dan di panel teks asli tersimpan
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue(customChat);
    expect(screen.getByTestId('preserved-raw-chat')).toHaveTextContent(customChat);

    // Kembali ke teks chat tetap mempertahankan teks
    fireEvent.click(screen.getByRole('button', { name: /Kembali ke Teks Chat/i }));
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue(customChat);

    // Berpindah ke Input Manual lalu kembali ke Input Cepat Chat AI tetap mempertahankan teks
    fireEvent.click(screen.getByRole('link', { name: /Input Manual/i }));
    expect(screen.getAllByRole('heading', { name: /Catat Pesanan/i }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole('link', { name: /Input Cepat Chat AI/i })[0]);
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue(customChat);
  });
});
