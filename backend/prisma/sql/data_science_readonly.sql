-- Supabase PostgreSQL Read-Only Role & View untuk Tim Data Science (NFR-20, DP-01, DP-05)
-- Jalankan di Supabase SQL Editor atau psql sebagai role admin/postgres.
-- PENTING: Ganti placeholder <GANTI_PASSWORD_KUAT_BACA_SAJA> sebelum eksekusi; JANGAN commit password asli ke repository.

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sumoyaki_ds_readonly') THEN
    CREATE ROLE sumoyaki_ds_readonly
      LOGIN
      PASSWORD '<GANTI_PASSWORD_KUAT_BACA_SAJA>'
      NOSUPERUSER
      NOCREATEDB
      NOCREATEROLE
      NOINHERIT;
  END IF;
END
$$;

-- View baca-saja bebas PII (tanpa customer_name, customer_whatsapp, admin_users, atau raw_text)
CREATE OR REPLACE VIEW public.v_ds_order_items AS
SELECT
  o.order_code,
  o.status,
  o.payment_status,
  o.fulfillment_date,
  o.source,
  o.created_at AS order_created_at,
  oi.id AS order_item_id,
  oi.product_type,
  oi.box_quantity,
  oi.pieces_per_box,
  (oi.box_quantity * oi.pieces_per_box) AS qty_pcs,
  oi.topping_option
FROM public.orders o
JOIN public.order_items oi ON oi.order_id = o.id;

-- Cabut semua hak tulis di schema public untuk role Data Science
REVOKE ALL ON SCHEMA public FROM sumoyaki_ds_readonly;
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM sumoyaki_ds_readonly;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM sumoyaki_ds_readonly;

-- Berikan hanya hak baca (SELECT) pada view analitik serta orders & order_items
GRANT USAGE ON SCHEMA public TO sumoyaki_ds_readonly;
GRANT SELECT ON public.v_ds_order_items TO sumoyaki_ds_readonly;
GRANT SELECT ON public.orders TO sumoyaki_ds_readonly;
GRANT SELECT ON public.order_items TO sumoyaki_ds_readonly;

-- Pastikan perintah tulis (INSERT, UPDATE, DELETE, TRUNCATE) ditolak secara eksplisit
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.orders FROM sumoyaki_ds_readonly;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.order_items FROM sumoyaki_ds_readonly;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.v_ds_order_items FROM sumoyaki_ds_readonly;

COMMIT;
