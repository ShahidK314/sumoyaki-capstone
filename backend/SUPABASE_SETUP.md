# Panduan Supabase PostgreSQL, Akses Baca-Saja Data Science, dan Backup Manual (`NFR-08`, `C-03`)

## 1. Penyiapan Proyek Supabase & Migrasi Skema

1. Buat proyek baru di [Supabase Dashboard](https://supabase.com/dashboard) (region produksi aktif: `ap-southeast-1` Singapore).
2. Salin connection string PostgreSQL ke environment variable server (`backend/.env` untuk lokal, Railway Variables di produksi aktif, atau Render Environment Variables untuk backup):
   - `DATABASE_URL=postgresql://postgres:<PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres?sslmode=require`
   - **Larangan keras:** Jangan pernah menaruh `DATABASE_URL` atau kredensial Supabase di `frontend/` (`VITE_*`) maupun melakukan commit file `.env`.
3. Jalankan generasi Prisma Client 7.x dan dorong skema (`admin_users`, `orders`, `order_items`, `order_status_logs`, `ai_extraction_drafts`):

```powershell
cd backend
npx prisma generate
npx prisma db push
```

## 2. Kredensial & Akses Baca-Saja Khusus Data Science (`NFR-20`, `DP-01`)

Tim Data Science hanya diizinkan membaca data (`orders`, `order_items`, dan view bebas-PII `v_ds_order_items` dengan kolom `topping_option`, `box_quantity`, `pieces_per_box`, `qty_pcs`).

1. Buka **Supabase SQL Editor** dan jalankan skrip [`prisma/sql/data_science_readonly.sql`](./prisma/sql/data_science_readonly.sql) setelah mengganti placeholder `<GANTI_PASSWORD_KUAT_BACA_SAJA>` dengan password kuat.
2. Simpan connection string khusus role tersebut pada `data-science/.env` (lihat template [`data-science/.env.example`](../data-science/.env.example)):
   - `DATA_SCIENCE_DATABASE_URL=postgresql://sumoyaki_ds_readonly:<PASSWORD>@db.<PROJECT_REF>.supabase.co:5432/postgres?sslmode=require`

### Verifikasi Hak Baca-Saja (Uji Tolak Write)

Jalankan query berikut menggunakan koneksi `sumoyaki_ds_readonly` untuk membuktikan `SELECT` berhasil dan `INSERT`/`UPDATE`/`DELETE` ditolak (`permission denied`):

```sql
-- Harus BERHASIL:
SELECT order_code, product_type, box_quantity, pieces_per_box, qty_pcs, topping_option
FROM public.v_ds_order_items
LIMIT 5;

-- Harus DITOLAK (ERROR: permission denied for table orders):
INSERT INTO public.orders (id, order_code, customer_name, customer_whatsapp, fulfillment_date)
VALUES (gen_random_uuid(), 'SMY-TEST-RO', 'Test', '62800000000', CURRENT_DATE);

UPDATE public.orders SET status = 'SELESAI' WHERE order_code = 'SMY-001';
DELETE FROM public.orders WHERE order_code = 'SMY-001';
```

## 3. Batasan Paket Free Supabase & Kewajiban Backup Manual (`NFR-08`, `C-03`)

Paket Free Supabase **tidak** menyediakan backup otomatis harian dan **dapat menjeda (pause) proyek** setelah periode tidak aktif (~7 hari tanpa trafik).

### Prosedur Backup Manual Berkala (Minimal Mingguan)

Simpan hasil dump di penyimpanan lokal terenkripsi / Google Drive tim (jangan pernah commit ke Git):

```powershell
# Backup skema + data penuh dalam format custom PostgreSQL
pg_dump "$env:DATABASE_URL" `
  --format=custom `
  --no-owner `
  --no-acl `
  --file="sumoyaki-backup-$(Get-Date -Format 'yyyyMMdd-HHmm').dump"
```

### Prosedur Pemulihan (Recovery)

1. Jika proyek Supabase berstatus *Paused*, buka Supabase Dashboard lalu klik **Restore / Unpause project** dan tunggu hingga status kembali *Active*.
2. Pulihkan database dari berkas `.dump` terbaru ke target `DATABASE_URL`:

```powershell
pg_restore `
  --dbname="$env:DATABASE_URL" `
  --clean `
  --if-exists `
  --no-owner `
  --no-acl `
  "sumoyaki-backup-YYYYMMDD-HHmm.dump"
```

3. Jalankan ulang `backend/prisma/sql/data_science_readonly.sql` apabila role/view perlu dibuat ulang pada proyek baru, lalu verifikasi aplikasi lewat `GET /api/v1/health`.
