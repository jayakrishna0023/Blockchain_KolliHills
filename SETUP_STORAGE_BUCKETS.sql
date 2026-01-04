-- =====================================================
-- KOLLIHILLS - SETUP STORAGE BUCKETS
-- =====================================================
-- Run this in Supabase SQL Editor to create storage buckets
-- Go to: supabase.com → Your Project → SQL Editor → New Query → Paste → Run
-- =====================================================

-- Create QR codes bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('qr-codes', 'qr-codes', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Create farmer blog media bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('farmer-blog-media', 'farmer-blog-media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Enable public access to QR codes bucket
DROP POLICY IF EXISTS "Public Access QR Codes" ON storage.objects;
CREATE POLICY "Public Access QR Codes"
ON storage.objects FOR SELECT
USING (bucket_id = 'qr-codes');

DROP POLICY IF EXISTS "Authenticated Upload QR Codes" ON storage.objects;
CREATE POLICY "Authenticated Upload QR Codes"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'qr-codes');

DROP POLICY IF EXISTS "Anon Upload QR Codes" ON storage.objects;
CREATE POLICY "Anon Upload QR Codes"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'qr-codes');

-- Enable public access to blog media bucket
DROP POLICY IF EXISTS "Public Access Blog Media" ON storage.objects;
CREATE POLICY "Public Access Blog Media"
ON storage.objects FOR SELECT
USING (bucket_id = 'farmer-blog-media');

DROP POLICY IF EXISTS "Authenticated Upload Blog Media" ON storage.objects;
CREATE POLICY "Authenticated Upload Blog Media"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'farmer-blog-media');

DROP POLICY IF EXISTS "Anon Upload Blog Media" ON storage.objects;
CREATE POLICY "Anon Upload Blog Media"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'farmer-blog-media');

SELECT 'Storage buckets created successfully!' AS status;
