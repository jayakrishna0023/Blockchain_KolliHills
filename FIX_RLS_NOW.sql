-- =====================================================
-- KOLLIHILLS - FIX RLS POLICIES FOR BROWSER AUTH
-- =====================================================
-- Run this ENTIRE script in Supabase SQL Editor
-- Go to: supabase.com → Your Project → SQL Editor → New Query → Paste → Run
-- =====================================================

-- OPTION 1: DISABLE RLS (Simplest - Less Secure but works for development)
-- Uncomment these lines if you want to completely disable RLS:

ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions DISABLE ROW LEVEL SECURITY;
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes DISABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_yields DISABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_blog_posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log DISABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_reviews DISABLE ROW LEVEL SECURITY;

-- Confirm success
SELECT 'RLS DISABLED - All operations should work now!' AS status;

-- =====================================================
-- ALTERNATIVE: If you want to keep RLS enabled with permissive policies,
-- comment out the DISABLE lines above and run the script below instead:
-- =====================================================

/*
-- Drop existing policies that block anon access
DROP POLICY IF EXISTS "Authenticated manage users" ON users;
DROP POLICY IF EXISTS "Authenticated manage sessions" ON user_sessions;
DROP POLICY IF EXISTS "Authenticated users can manage products" ON products;
DROP POLICY IF EXISTS "Authenticated users can manage blockchain_transactions" ON blockchain_transactions;
DROP POLICY IF EXISTS "Authenticated users can manage qr_codes" ON qr_codes;
DROP POLICY IF EXISTS "Authenticated manage farmer_profiles" ON farmer_profiles;
DROP POLICY IF EXISTS "Authenticated manage farmer_yields" ON farmer_yields;
DROP POLICY IF EXISTS "Authenticated manage farmer_blog_posts" ON farmer_blog_posts;
DROP POLICY IF EXISTS "Authenticated manage farmer_history" ON farmer_history;

-- Create fully permissive policies
CREATE POLICY "Allow all on users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on user_sessions" ON user_sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on products" ON products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on blockchain_transactions" ON blockchain_transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on qr_codes" ON qr_codes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on farmer_profiles" ON farmer_profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on farmer_yields" ON farmer_yields FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on farmer_blog_posts" ON farmer_blog_posts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all on farmer_history" ON farmer_history FOR ALL USING (true) WITH CHECK (true);

SELECT 'Permissive RLS policies created!' AS status;
*/
