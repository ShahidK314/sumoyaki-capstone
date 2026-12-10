import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AppRoutes } from '../App';
import AiExtractPage from '../pages/AiExtractPage';
import CreateOrderPage from '../pages/CreateOrderPage';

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

  it('memilih contoh chat tiruan dan mengekstrak draf terstruktur beserta penanda field ragu', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Contoh 2: Takoyaki Campur/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));

    expect(await screen.findByText('Budi')).toBeInTheDocument();
    expect(screen.getByText('081300002284')).toBeInTheDocument();
    expect(screen.getByText('2026-12-10')).toBeInTheDocument();
    expect(screen.getByText(/Takoyaki · 5 pcs × 3 box/i)).toBeInTheDocument();
    expect(screen.getByText('15 pcs')).toBeInTheDocument();
    expect(screen.getAllByText('Campur').length).toBeGreaterThanOrEqual(1);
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

  it('mempertahankan teks tempelan saat proses uraian, kembali ke teks chat, dan berpindah ke formulir manual', async () => {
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
    expect(await screen.findByTestId('preserved-raw-chat')).toHaveTextContent(customChat);
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue(customChat);

    // Kembali ke teks chat tetap mempertahankan teks
    fireEvent.click(await screen.findByRole('button', { name: /Kembali ke Teks Chat/i }));
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue(customChat);

    // Berpindah ke Input Manual lalu kembali ke Input Cepat Chat AI tetap mempertahankan teks
    fireEvent.click(screen.getByRole('link', { name: /Input Manual/i }));
    expect(screen.getAllByRole('heading', { name: /Catat Pesanan/i }).length).toBeGreaterThan(0);

    fireEvent.click(screen.getAllByRole('link', { name: /Input Cepat Chat AI/i })[0]);
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue(customChat);
  });

  it('menampilkan total terstruktur draft dan menolak hasil uraian di luar skema yang disepakati', async () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    expect(screen.getByTestId('draft-items-totals')).toHaveTextContent('2 baris · 3 box · 21 pcs');

    fireEvent.click(screen.getByRole('button', { name: /Contoh 2: Takoyaki Campur/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));
    expect(await screen.findByText(/satu pilihan kategori utuh/i)).toBeInTheDocument();
    unmount();

    const invalidSchemaDraft = {
      extraction: {
        customer_name: 'Rina',
        items: [
          {
            product_type: 'TAKOYAKI',
            pieces_per_box: 10,
            box_quantity: 1,
            topping_option: 'CAMPUR',
            topping_components: { octopus: 5, keju: 5 },
          },
        ],
      },
    };

    render(
      <MemoryRouter>
        <AiExtractPage initialDraftResult={invalidSchemaDraft} />
      </MemoryRouter>
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/tidak sesuai format yang disepakati/i);
    expect(screen.getByRole('link', { name: /Lanjut ke Formulir Manual/i })).toBeInTheDocument();
  });

  it('menampilkan status proses loading dan pesan gagal 429/504 tanpa menghilangkan teks chat', async () => {
    let rejectFn;
    const mockExtractor = vi.fn(
      () =>
        new Promise((_, reject) => {
          rejectFn = reject;
        })
    );

    render(
      <MemoryRouter>
        <AiExtractPage onExtract={mockExtractor} />
      </MemoryRouter>
    );

    const textarea = screen.getByLabelText(/Teks Percakapan WhatsApp/i);
    const originalText = textarea.value;
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));

    // Loading state
    expect(screen.getByRole('button', { name: /Sedang mengurai/i })).toBeDisabled();
    expect(screen.getByText(/Sedang mengurai teks chat dengan AI/i)).toBeInTheDocument();

    // Simulate 504 Timeout
    rejectFn({ response: { status: 504 } });

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Waktu proses AI habis/i);
    });
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue(originalText);
    expect(screen.getByRole('button', { name: /Coba Lagi/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Lanjut ke Formulir Manual/i })).toBeInTheDocument();
    // Draft dan kotak kuning "field perlu Anda periksa" dari percobaan lama harus dikosongkan
    expect(screen.queryByTestId('uncertain-fields-checklist')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Koreksi Draft/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Konfirmasi & Simpan Pesanan/i })
    ).not.toBeInTheDocument();
  });

  it('membuka formulir koreksi draft yang dapat diedit dan menyimpan koreksi sebagai draft tanpa membuat pesanan baru', () => {
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Koreksi Draft/i }));
    expect(screen.getByRole('form', { name: /Formulir Koreksi Draft AI/i })).toBeInTheDocument();

    // Pastikan tidak ada field harga
    expect(screen.queryByText(/Rp\s*\d/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/price_per_box|total_price/i)).not.toBeInTheDocument();

    const nameInput = screen.getByLabelText(/Nama Pelanggan/i);
    fireEvent.change(nameInput, { target: { value: 'Rina Maharani' } });

    // Pilih topping Keju untuk item ke-2 (Okonomiyaki yang sebelumnya belum ada topping)
    const kejuRadios = screen.getAllByRole('radio', { name: /Keju/i });
    fireEvent.click(kejuRadios[1]);

    fireEvent.click(screen.getByRole('button', { name: /Simpan Koreksi Draft/i }));

    // Kembali ke ringkasan draft dengan tanda Draft dikoreksi & masih Belum disimpan
    expect(screen.getByText('Rina Maharani')).toBeInTheDocument();
    expect(screen.getByText('Draft dikoreksi')).toBeInTheDocument();
    expect(screen.getByText(/^Belum disimpan$/i)).toBeInTheDocument();
    expect(screen.getByText('Keju')).toBeInTheDocument();
  });

  it('menandai field ragu dalam daftar periksa interaktif dan mengurangi tanda setelah dikoreksi', () => {
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Contoh default memiliki 3 field ragu: fulfillment_date, fulfillment_time, items[1].topping_option
    const checklist = screen.getByTestId('uncertain-fields-checklist');
    expect(checklist).toHaveTextContent(/Tanggal Pemenuhan/i);
    expect(checklist).toHaveTextContent(/Penyebutan Jam/i);
    expect(checklist).toHaveTextContent(/Item #2: Pilihan Topping/i);
    expect(screen.getByText(/3 field perlu Anda periksa/i)).toBeInTheDocument();

    // Centang Penyebutan Jam pada daftar periksa -> sisa berkurang menjadi 2
    const checkboxes = checklist.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes.length).toBe(3);
    fireEvent.click(checkboxes[1]);
    expect(screen.getByText(/2 field perlu Anda periksa/i)).toBeInTheDocument();

    // Lengkapi topping Item #2 melalui Koreksi Draft -> Item #2: Pilihan Topping hilang dari daftar
    fireEvent.click(screen.getByRole('button', { name: /Lengkapi Draft/i }));
    const kejuRadios = screen.getAllByRole('radio', { name: /Keju/i });
    fireEvent.click(kejuRadios[1]);
    fireEvent.click(screen.getByRole('button', { name: /Simpan Koreksi Draft/i }));

    const updatedChecklist = screen.getByTestId('uncertain-fields-checklist');
    expect(updatedChecklist).not.toHaveTextContent(/Item #2: Pilihan Topping/i);
  });

  it('menolak konfirmasi simpan bila data wajib draft belum lengkap dan menampilkan bagian yang harus dilengkapi', async () => {
    const confirmSpy = vi.fn();
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AiExtractPage onConfirmOrder={confirmSpy} />
      </MemoryRouter>
    );

    // Contoh default memiliki Item #2 (Okonomiyaki) tanpa topping_option
    fireEvent.click(screen.getByRole('button', { name: /Konfirmasi & Simpan Pesanan/i }));

    expect(confirmSpy).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/Data wajib belum lengkap/i);
    expect(screen.getByRole('alert')).toHaveTextContent(/Item 2:/i);
  });

  it('menyimpan pesanan dengan kode SMY-YYYYMMDD-XXXXXX, menampilkan toast sukses, dan mereset halaman ke kondisi awal', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AppRoutes />
      </MemoryRouter>
    );

    // Gunakan Contoh 2 yang semua data wajibnya lengkap
    fireEvent.click(screen.getByRole('button', { name: /Contoh 2: Takoyaki Campur/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));
    expect(await screen.findByText('Budi')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Konfirmasi & Simpan Pesanan/i }));

    const toast = await screen.findByTestId('ai-extract-success-toast');
    expect(toast).toHaveTextContent(/Pesanan SMY-\d{8}-[A-Z0-9]{6} berhasil disimpan/);

    // Seluruh state halaman kembali ke kondisi awal yang bersih
    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue('');
    expect(screen.getByText(/^Belum disimpan$/i)).toBeInTheDocument();
    expect(screen.queryByTestId('uncertain-fields-checklist')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Konfirmasi & Simpan Pesanan/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Koreksi Draft/i })).not.toBeInTheDocument();
  });

  it('mencegah konfirmasi berulang pada draft yang sama (klik ganda & setelah kembali ke halaman)', async () => {
    let resolveConfirm;
    const confirmSpy = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveConfirm = resolve;
        })
    );

    const { unmount } = render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AiExtractPage onConfirmOrder={confirmSpy} />
      </MemoryRouter>
    );

    // Pilih Contoh 2 yang lengkap
    fireEvent.click(screen.getByRole('button', { name: /Contoh 2: Takoyaki Campur/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));
    expect(await screen.findByText('Budi')).toBeInTheDocument();

    const confirmBtn = screen.getByRole('button', { name: /Konfirmasi & Simpan Pesanan/i });
    // Klik ganda cepat saat request masih berjalan
    fireEvent.click(confirmBtn);
    fireEvent.click(confirmBtn);

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(confirmSpy.mock.calls[0][0].idempotency_key).toMatch(/^mock-draft-/);

    resolveConfirm({
      order_code: 'SMY-20261210-ABC123',
      customer_name: 'Budi',
      fulfillment_date: '2026-12-10',
      status: 'DIPROSES',
    });

    const toast = await screen.findByTestId('ai-extract-success-toast');
    expect(toast).toHaveTextContent('Pesanan SMY-20261210-ABC123 berhasil disimpan');
    expect(
      screen.queryByRole('button', { name: /Konfirmasi & Simpan Pesanan/i })
    ).not.toBeInTheDocument();

    // Simulasikan navigasi keluar lalu kembali ke halaman yang sama -> tetap bersih tanpa draft lama
    unmount();
    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <AiExtractPage onConfirmOrder={confirmSpy} />
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/Teks Percakapan WhatsApp/i)).toHaveValue('');
    expect(
      screen.queryByRole('button', { name: /Konfirmasi & Simpan Pesanan/i })
    ).not.toBeInTheDocument();
    expect(confirmSpy).toHaveBeenCalledTimes(1);
  });

  it('mengarahkan ke formulir manual tanpa kehilangan teks saat AI gagal kuota (429) dan tetap bisa simpan pesanan', async () => {
    const failingExtractor = vi.fn().mockRejectedValue({ response: { status: 429 } });
    const chatText =
      'Kak pesan takoyaki isi 10 2 box topping octopus atas nama Sari WA 081299998888 untuk 2026-12-15';

    render(
      <MemoryRouter initialEntries={['/admin/ai-extract']}>
        <Routes>
          <Route path="/admin/ai-extract" element={<AiExtractPage onExtract={failingExtractor} />} />
          <Route path="/admin/orders/new" element={<CreateOrderPage />} />
        </Routes>
      </MemoryRouter>
    );

    const textarea = screen.getByLabelText(/Teks Percakapan WhatsApp/i);
    fireEvent.change(textarea, { target: { value: chatText } });
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/Kuota layanan AI sedang penuh/i);

    fireEvent.click(screen.getByRole('link', { name: /Lanjut ke Formulir Manual/i }));

    // Halaman Catat Pesanan tampil dengan teks chat asli terjaga
    expect(screen.getAllByRole('heading', { name: /Catat Pesanan/i }).length).toBeGreaterThan(0);
    const fallbackBox = screen.getByTestId('manual-fallback-raw-chat');
    expect(fallbackBox).toHaveTextContent(chatText);
    expect(fallbackBox).toHaveTextContent(/Kuota layanan AI sedang penuh/i);

    // Formulir manual tetap berfungsi penuh untuk menyimpan pesanan
    fireEvent.change(screen.getByLabelText(/Nama Pelanggan/i), { target: { value: 'Sari' } });
    fireEvent.change(screen.getByLabelText(/Nomor WhatsApp/i), { target: { value: '081299998888' } });
    fireEvent.change(screen.getByLabelText(/Tanggal Pemenuhan/i), { target: { value: '2026-12-15' } });
    fireEvent.click(screen.getByRole('button', { name: /Simpan Pesanan/i }));

    expect(await screen.findByTestId('mock-order-code')).toHaveTextContent(
      /^SMY-20261215-[A-Z0-9]{6}$/
    );
  });

  it('mereset banner error timeout saat teks diubah atau preset dipilih, dan membatalkan request berjalan via AbortController', async () => {
    const signals = [];
    let rejectFirst;
    const mockExtractor = vi.fn(
      (_text, opts) =>
        new Promise((_resolve, reject) => {
          signals.push(opts?.signal);
          rejectFirst = reject;
        })
    );

    render(
      <MemoryRouter>
        <AiExtractPage onExtract={mockExtractor} />
      </MemoryRouter>
    );

    const textarea = screen.getByLabelText(/Teks Percakapan WhatsApp/i);

    // 1) Request pertama gagal 504 -> banner error tampil
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));
    rejectFirst({ response: { status: 504 } });
    expect(await screen.findByRole('alert')).toHaveTextContent(/Waktu proses AI habis/i);

    // 2) Mengetik perubahan teks langsung menghapus banner error
    fireEvent.change(textarea, { target: { value: 'Halo kak pesan takoyaki 1 box isi 10 keju' } });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    // 3) Request kedua berjalan lalu pengguna klik preset Contoh 2 -> signal dibatalkan & reject lama diabaikan
    fireEvent.click(screen.getByRole('button', { name: /Ekstrak dengan AI/i }));
    expect(signals[1]?.aborted).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: /Contoh 2: Takoyaki Campur/i }));
    expect(signals[1]?.aborted).toBe(true);

    // Simulasikan timeout lama dari request kedua yang terlambat tiba -> tidak boleh memunculkan alert error
    rejectFirst({ response: { status: 504 } });
    await Promise.resolve();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
