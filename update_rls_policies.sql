-- KOLLIHILLS - RLS Policy Updates for Custom Authentication
-- Run this in Supabase SQL Editor to enable browser-based custom auth
-- This allows the anon key to manage user sessions and update users

-- ============================================
-- Drop existing restrictive policies
-- ============================================

-- Drop old session policies that require authenticated role
DROP POLICY IF EXISTS "Authenticated manage sessions" ON user_sessions;

-- Drop old user update policy
DROP POLICY IF EXISTS "Authenticated manage users" ON users;

-- ============================================
-- Create permissive policies for custom auth
-- ============================================

-- Allow anon to INSERT sessions (for custom login)
CREATE POLICY "Anon can create sessions" ON user_sessions
    FOR INSERT WITH CHECK (true);

-- Allow anon to DELETE sessions (for logout)
CREATE POLICY "Anon can delete sessions" ON user_sessions
    FOR DELETE USING (true);

-- Allow anon to UPDATE users (for last_login, etc.)
CREATE POLICY "Anon can update users" ON users
    FOR UPDATE USING (true);

-- Allow anon to INSERT users (for registration)
CREATE POLICY "Anon can register users" ON users
    FOR INSERT WITH CHECK (true);

-- ============================================
-- Products - Allow anon to manage (for product creation)
-- ============================================

DROP POLICY IF EXISTS "Authenticated users can manage products" ON products;

CREATE POLICY "Anon can manage products" ON products
    FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Blockchain transactions - Allow anon to manage
-- ============================================

DROP POLICY IF EXISTS "Authenticated users can manage blockchain_transactions" ON blockchain_transactions;

CREATE POLICY "Anon can manage blockchain_transactions" ON blockchain_transactions
    FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- QR codes - Allow anon to manage
-- ============================================

DROP POLICY IF EXISTS "Authenticated users can manage qr_codes" ON qr_codes;

CREATE POLICY "Anon can manage qr_codes" ON qr_codes
    FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Farmer profiles - Allow anon to manage
-- ============================================

DROP POLICY IF EXISTS "Authenticated manage farmer_profiles" ON farmer_profiles;

CREATE POLICY "Anon can manage farmer_profiles" ON farmer_profiles
    FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Farmer yields - Allow anon to manage
-- ============================================

DROP POLICY IF EXISTS "Authenticated manage farmer_yields" ON farmer_yields;

CREATE POLICY "Anon can manage farmer_yields" ON farmer_yields
    FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Farmer blog posts - Allow anon to manage
-- ============================================

DROP POLICY IF EXISTS "Authenticated manage farmer_blog_posts" ON farmer_blog_posts;

CREATE POLICY "Anon can manage farmer_blog_posts" ON farmer_blog_posts
    FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Farmer history - Allow anon to manage
-- ============================================

DROP POLICY IF EXISTS "Authenticated manage farmer_history" ON farmer_history;

CREATE POLICY "Anon can manage farmer_history" ON farmer_history
    FOR ALL USING (true) WITH CHECK (true);

-- ============================================
-- Confirm success
-- ============================================

SELECT 'RLS policies updated for custom authentication!' AS status;
