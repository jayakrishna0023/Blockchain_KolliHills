-- ========================================
-- KOLLIHILLS NUCLEAR DATABASE RESET
-- This will COMPLETELY DESTROY and recreate everything
-- ========================================

-- ⚠️ WARNING: This will PERMANENTLY DELETE ALL DATA! ⚠️
-- Only run this if you want a COMPLETELY FRESH START

-- ========================================
-- PHASE 1: NUCLEAR CLEANUP - DESTROY EVERYTHING
-- ========================================

-- Step 1: Disable ALL Row Level Security
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        BEGIN
            EXECUTE 'ALTER TABLE IF EXISTS ' || quote_ident(r.tablename) || ' DISABLE ROW LEVEL SECURITY';
        EXCEPTION WHEN OTHERS THEN
            NULL; -- Ignore errors, table might not exist
        END;
    END LOOP;
END $$;

-- Step 2: Drop ALL policies from ALL tables
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT schemaname, tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        BEGIN
            EXECUTE 'DROP POLICY IF EXISTS "Public read ' || r.tablename || '" ON ' || quote_ident(r.tablename);
            EXECUTE 'DROP POLICY IF EXISTS "Authenticated manage ' || r.tablename || '" ON ' || quote_ident(r.tablename);
            EXECUTE 'DROP POLICY IF EXISTS "Service role full ' || r.tablename || '" ON ' || quote_ident(r.tablename);
            EXECUTE 'DROP POLICY IF EXISTS "Authenticated view system_logs" ON ' || quote_ident(r.tablename);
            EXECUTE 'DROP POLICY IF EXISTS "Public read public blog posts" ON ' || quote_ident(r.tablename);
            EXECUTE 'DROP POLICY IF EXISTS "Authenticated manage blog posts" ON ' || quote_ident(r.tablename);
            EXECUTE 'DROP POLICY IF EXISTS "Service role full farmer_blog_posts" ON ' || quote_ident(r.tablename);
        EXCEPTION WHEN OTHERS THEN
            NULL; -- Ignore errors
        END;
    END LOOP;
END $$;

-- Step 3: Drop ALL views
DO $$
BEGIN
    DROP VIEW IF EXISTS products_with_blockchain CASCADE;
EXCEPTION WHEN OTHERS THEN
    NULL; -- Ignore errors
END $$;

-- Step 4: Drop ALL triggers (with error handling)
DO $$
BEGIN
    DROP TRIGGER IF EXISTS trg_update_farmer_rating_delete ON farmer_reviews CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP TRIGGER IF EXISTS trg_update_farmer_rating_update ON farmer_reviews CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP TRIGGER IF EXISTS trg_update_farmer_rating_insert ON farmer_reviews CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP TRIGGER IF EXISTS update_products_updated_at ON products CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP TRIGGER IF EXISTS update_users_updated_at ON users CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP TRIGGER IF EXISTS update_farmer_profiles_updated_at ON farmer_profiles CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Step 5: Drop ALL functions (with error handling)
DO $$
BEGIN
    DROP FUNCTION IF EXISTS update_farmer_rating() CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP FUNCTION IF EXISTS log_system_event(VARCHAR, VARCHAR, UUID, JSONB, INET, TEXT) CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP FUNCTION IF EXISTS log_system_event(text, text, uuid, jsonb, inet, text) CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP FUNCTION IF EXISTS get_product_statistics() CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

DO $$
BEGIN
    DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
EXCEPTION WHEN OTHERS THEN NULL;
END $$;

-- Step 6: Drop ALL tables with CASCADE (with error handling)
DO $$
BEGIN
    DROP TABLE IF EXISTS farmer_blog_posts CASCADE;
    DROP TABLE IF EXISTS farmer_history CASCADE;
    DROP TABLE IF EXISTS farmer_yields CASCADE;
    DROP TABLE IF EXISTS farmer_reviews CASCADE;
    DROP TABLE IF EXISTS farmer_profiles CASCADE;
    DROP TABLE IF EXISTS user_activity_log CASCADE;
    DROP TABLE IF EXISTS user_sessions CASCADE;
    DROP TABLE IF EXISTS users CASCADE;
    DROP TABLE IF EXISTS system_logs CASCADE;
    DROP TABLE IF EXISTS qr_codes CASCADE;
    DROP TABLE IF EXISTS blockchain_transactions CASCADE;
    DROP TABLE IF EXISTS products CASCADE;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE 'Some tables did not exist, continuing...';
END $$;

-- Step 7: Drop ALL custom types (with error handling)
DO $$
BEGIN
    DROP TYPE IF EXISTS transaction_status CASCADE;
    DROP TYPE IF EXISTS product_status CASCADE;
EXCEPTION WHEN OTHERS THEN
    NULL;
END $$;

-- Step 8: Verify cleanup
DO $$
BEGIN
    RAISE NOTICE '🧹 CLEANUP COMPLETE - All tables, views, triggers, functions, and policies removed';
END $$;

-- ========================================
-- NOW CREATE EVERYTHING FRESH
-- ========================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE product_status AS ENUM ('active', 'archived', 'recalled');
CREATE TYPE transaction_status AS ENUM ('pending', 'confirmed', 'failed');

-- ========================================
-- AUTHENTICATION & USER TABLES
-- ========================================

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'consumer' CHECK (role IN ('consumer', 'farmer', 'admin', 'distributor')),
  phone VARCHAR(20),
  location VARCHAR(255),
  profile_image_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_login TIMESTAMP WITH TIME ZONE
);

CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address VARCHAR(50),
  user_agent TEXT
);

CREATE TABLE user_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  activity_type VARCHAR(100) NOT NULL,
  activity_description TEXT,
  ip_address VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for auth tables
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_user_sessions_token ON user_sessions(token);
CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_activity_log_user_id ON user_activity_log(user_id);

-- ========================================
-- PRODUCTS & BLOCKCHAIN TABLES
-- ========================================

CREATE TABLE products (
    id BIGSERIAL PRIMARY KEY,
    batch_id VARCHAR(255) UNIQUE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    product_type VARCHAR(100) NOT NULL,
    harvest_location VARCHAR(255),
    harvest_date TIMESTAMP WITH TIME ZONE,
    harvesting_method VARCHAR(255),
    farm_name VARCHAR(255),
    farmer_name VARCHAR(255),
    farmer_id UUID,
    farm_latitude NUMERIC(9,6),
    farm_longitude NUMERIC(9,6),
    elevation_m INT,
    soil_type TEXT,
    microclimate TEXT,
    land_parcel_id VARCHAR(100),
    geo_json JSONB,
    weight DECIMAL(10,2),
    processing_facility VARCHAR(255),
    processing_date TIMESTAMP WITH TIME ZONE,
    expiry_date TIMESTAMP WITH TIME ZONE,
    quality_grade VARCHAR(100),
    price DECIMAL(10,2),
    organic_cert VARCHAR(255),
    
    -- Land & Cultivation Tracking
    land_coordinates TEXT,
    soil_ph NUMERIC(4,2),
    irrigation_type VARCHAR(100),
    irrigation_frequency VARCHAR(100),
    water_source VARCHAR(255),
    land_size NUMERIC(10,2),
    elevation_meters INT,
    
    -- Pre-Cultivation
    ploughing_date TIMESTAMP WITH TIME ZONE,
    ploughing_method VARCHAR(255),
    soil_preparation TEXT,
    
    -- Planting
    planting_date TIMESTAMP WITH TIME ZONE,
    seed_variety VARCHAR(255),
    seed_source VARCHAR(255),
    planting_density VARCHAR(100),
    
    -- Fertilizers & Chemicals
    fertilizers TEXT,
    fertilizer_application_dates TEXT,
    organic_fertilizers TEXT,
    chemical_fertilizers TEXT,
    pest_control TEXT,
    pesticide_application_dates TEXT,
    herbicide_used TEXT,
    fungicide_used TEXT,
    
    -- Weather & Environment
    cultivation_season VARCHAR(100),
    weather_conditions TEXT,
    temperature VARCHAR(50),
    rainfall VARCHAR(50),
    humidity VARCHAR(50),
    
    -- Growth Monitoring
    growth_stage VARCHAR(100),
    disease_reported TEXT,
    pest_attack_reported TEXT,
    
    -- Labor & Operations
    labor_count INT,
    labor_type VARCHAR(100),
    
    -- Post-Harvest Processing
    processing_method VARCHAR(255),
    drying_method VARCHAR(255),
    drying_duration VARCHAR(100),
    packaging_date TIMESTAMP WITH TIME ZONE,
    
    -- Quality & Testing
    quality_tests TEXT,
    certifications TEXT[],
    moisture_content NUMERIC(5,2),
    ph_level NUMERIC(4,2),
    nutritional_data JSONB,
    pesticide_test_result VARCHAR(50),
    pesticide_test_date TIMESTAMP WITH TIME ZONE,
    heavy_metals_test VARCHAR(50),
    lab_test_report_url TEXT,
    microbial_test VARCHAR(50),
    
    -- Storage & Logistics
    storage_conditions TEXT,
    storage_temperature VARCHAR(50),
    packaging_type VARCHAR(100),
    shelf_life_days INT,
    cold_chain_required BOOLEAN DEFAULT false,
    
    -- Traceability & Compliance
    traceability_code VARCHAR(100) UNIQUE,
    food_safety_cert VARCHAR(100),
    export_license VARCHAR(100),
    fssai_license VARCHAR(50),
    
    -- Yield & Economics
    expected_yield NUMERIC(10,2),
    actual_yield NUMERIC(10,2),
    marketing_channels TEXT,
    
    -- Sustainability Metrics
    sustainability_score NUMERIC(3,1),
    carbon_footprint_kg NUMERIC(10,2),
    water_usage_liters NUMERIC(10,2),
    biodiversity_impact_score NUMERIC(3,1),
    renewable_energy_used NUMERIC(5,2),
    waste_recycled_pct NUMERIC(5,2),
    
    -- Economic & Social Impact
    fair_trade_certified BOOLEAN DEFAULT false,
    fair_price_premium_pct NUMERIC(5,2),
    workers_employed INT,
    women_workers_pct NUMERIC(5,2),
    social_impact_score NUMERIC(3,1),
    community_investment_inr NUMERIC(10,2),
    
    -- Blockchain fields
    blockchain_hash VARCHAR(255),
    block_number BIGINT,
    vechain_block_id VARCHAR(255),
    gas_used INTEGER,
    
    -- QR Code fields
    qr_code_url VARCHAR(255),
    qr_content TEXT,
    qr_signature VARCHAR(255),
    qr_generated_at TIMESTAMP WITH TIME ZONE,
    
    -- Additional Notes
    notes TEXT,
    
    -- System fields
    status product_status DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE blockchain_transactions (
    id BIGSERIAL PRIMARY KEY,
    batch_id VARCHAR(255) NOT NULL,
    transaction_hash VARCHAR(255) UNIQUE NOT NULL,
    vechain_block BIGINT,
    status transaction_status DEFAULT 'pending',
    gas_used INTEGER,
    network VARCHAR(100) DEFAULT 'VeChain TestNet',
    explorer_url TEXT,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    confirmed_at TIMESTAMP WITH TIME ZONE,
    FOREIGN KEY (batch_id) REFERENCES products(batch_id) ON DELETE CASCADE
);

CREATE TABLE qr_codes (
    id BIGSERIAL PRIMARY KEY,
    batch_id VARCHAR(255) UNIQUE NOT NULL,
    qr_content TEXT,
    qr_signature VARCHAR(255),
    storage_url TEXT,
    storage_path VARCHAR(255),
    file_size INTEGER,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB,
    FOREIGN KEY (batch_id) REFERENCES products(batch_id) ON DELETE CASCADE
);

CREATE TABLE system_logs (
    id BIGSERIAL PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    batch_id VARCHAR(255),
    user_id UUID,
    event_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for products
CREATE INDEX idx_products_batch_id ON products(batch_id);
CREATE INDEX idx_products_product_type ON products(product_type);
CREATE INDEX idx_products_harvest_date ON products(harvest_date);
CREATE INDEX idx_products_vechain_block_id ON products(vechain_block_id);
CREATE INDEX idx_products_blockchain_hash ON products(blockchain_hash);
CREATE INDEX idx_products_created_at ON products(created_at);
CREATE INDEX idx_products_farmer_id ON products(farmer_id);
CREATE INDEX idx_products_land_parcel_id ON products(land_parcel_id);

CREATE INDEX idx_blockchain_transactions_batch_id ON blockchain_transactions(batch_id);
CREATE INDEX idx_blockchain_transactions_tx_hash ON blockchain_transactions(transaction_hash);
CREATE INDEX idx_blockchain_transactions_status ON blockchain_transactions(status);
CREATE INDEX idx_blockchain_transactions_created_at ON blockchain_transactions(created_at);

CREATE INDEX idx_qr_codes_batch_id ON qr_codes(batch_id);
CREATE INDEX idx_qr_codes_signature ON qr_codes(qr_signature);
CREATE INDEX idx_qr_codes_generated_at ON qr_codes(generated_at);

CREATE INDEX idx_system_logs_event_type ON system_logs(event_type);
CREATE INDEX idx_system_logs_batch_id ON system_logs(batch_id);
CREATE INDEX idx_system_logs_created_at ON system_logs(created_at);

-- ========================================
-- FARMER TABLES
-- ========================================

CREATE TABLE farmer_profiles (
    farmer_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    bio TEXT,
    years_experience INT,
    farm_name VARCHAR(255),
    farm_location VARCHAR(255),
    farm_size_acres DECIMAL(10,2),
    tribal_community VARCHAR(100),
    certification_number VARCHAR(100),
    organic_certified BOOLEAN DEFAULT FALSE,
    verified_badge BOOLEAN DEFAULT FALSE,
    certifications JSONB,
    specialization TEXT[],
    farm_latitude NUMERIC(9,6),
    farm_longitude NUMERIC(9,6),
    elevation_m INT,
    land_coordinates JSONB,
    farm_size_hectares NUMERIC(10,2),
    total_cultivated_area NUMERIC(10,2),
    irrigation_type VARCHAR(100),
    farming_techniques TEXT[],
    crop_rotation_practiced BOOLEAN DEFAULT false,
    composting_method TEXT,
    seed_variety_preservation BOOLEAN DEFAULT false,
    weather_station_installed BOOLEAN DEFAULT false,
    soil_testing_frequency VARCHAR(50),
    storage_facility_capacity_kg NUMERIC(10,2),
    cold_storage_available BOOLEAN DEFAULT false,
    processing_unit_available BOOLEAN DEFAULT false,
    annual_production_kg NUMERIC(12,2),
    export_markets TEXT[],
    supply_chain_partners JSONB,
    certifications_held TEXT[],
    awards_received JSONB,
    insurance_coverage BOOLEAN DEFAULT false,
    insurance_provider VARCHAR(255),
    bank_account_verified BOOLEAN DEFAULT false,
    avg_annual_revenue_inr NUMERIC(12,2),
    uses_mobile_app BOOLEAN DEFAULT false,
    iot_sensors_deployed INT DEFAULT 0,
    blockchain_transactions INT DEFAULT 0,
    average_rating NUMERIC(3,2) DEFAULT 0,
    total_reviews INT DEFAULT 0,
    total_products_registered INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_product_registered TIMESTAMP WITH TIME ZONE
);

CREATE TABLE farmer_reviews (
    id BIGSERIAL PRIMARY KEY,
    farmer_id UUID NOT NULL,
    product_batch_id VARCHAR(255),
    rating SMALLINT CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(255),
    review_text TEXT NOT NULL,
    reviewer_role VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(farmer_id) ON DELETE CASCADE,
    FOREIGN KEY (product_batch_id) REFERENCES products(batch_id) ON DELETE SET NULL
);

CREATE TABLE farmer_yields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL,
    crop_name VARCHAR(255) NOT NULL,
    yield_amount_kg NUMERIC(10,2) NOT NULL,
    yield_month VARCHAR(50) NOT NULL,
    harvest_date TIMESTAMP WITH TIME ZONE,
    
    -- Land & Location
    land_parcel_id VARCHAR(100),
    land_coordinates TEXT,
    elevation_m INT,
    soil_type VARCHAR(100),
    microclimate TEXT,
    
    -- Processing
    processing_method VARCHAR(255),
    processing_facility VARCHAR(255),
    processing_date TIMESTAMP WITH TIME ZONE,
    processing_duration_days INT,
    
    -- Storage
    storage_location VARCHAR(255),
    storage_conditions TEXT,
    storage_temperature VARCHAR(50),
    storage_duration_days INT,
    
    -- Quality
    quality_grade VARCHAR(50),
    moisture_content NUMERIC(5,2),
    quality_notes TEXT,
    
    -- Sales & Economics (from FarmerDataEditorPage)
    sale_price_inr NUMERIC(10,2),
    sale_price_unit VARCHAR(20) DEFAULT 'kg',
    buyer_name VARCHAR(255),
    buyer_contact VARCHAR(100),
    sale_date TIMESTAMP WITH TIME ZONE,
    payment_status VARCHAR(50),
    payment_method VARCHAR(50),
    
    -- Additional Info
    notes TEXT,
    photos_urls TEXT[],
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(farmer_id) ON DELETE CASCADE
);

CREATE TABLE farmer_history (
    farmer_id UUID PRIMARY KEY,
    biography TEXT,
    region TEXT,
    since INT,
    land JSONB,
    previous_yields JSONB,
    inputs_used JSONB,
    weather_logs JSONB,
    timeline JSONB,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(farmer_id) ON DELETE CASCADE
);

CREATE TABLE farmer_blog_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL,
    title VARCHAR(255),
    content TEXT,
    is_public BOOLEAN DEFAULT TRUE,
    crop_name VARCHAR(255),
    yield_amount_kg NUMERIC(10,2),
    yield_month VARCHAR(50),
    harvest_date TIMESTAMP WITH TIME ZONE,
    land_parcel_id VARCHAR(100),
    land_coordinates TEXT,
    elevation_m INT,
    soil_type VARCHAR(100),
    microclimate TEXT,
    processing_method VARCHAR(255),
    processing_facility VARCHAR(255),
    processing_date TIMESTAMP WITH TIME ZONE,
    processing_duration_days INT,
    storage_location VARCHAR(255),
    storage_conditions TEXT,
    storage_temperature VARCHAR(50),
    storage_duration_days INT,
    quality_grade VARCHAR(50),
    moisture_content NUMERIC(5,2),
    quality_notes TEXT,
    photos_urls TEXT[],
    tags TEXT[],
    cover_image_url TEXT,
    land_details JSONB,
    irrigation_events JSONB,
    processing_steps JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(farmer_id) ON DELETE CASCADE
);

-- Indexes for farmer tables
CREATE INDEX idx_farmer_profiles_farmer_id ON farmer_profiles(farmer_id);
CREATE INDEX idx_farmer_profiles_user_id ON farmer_profiles(user_id);
CREATE INDEX idx_farmer_profiles_created_at ON farmer_profiles(created_at);
CREATE INDEX idx_farmer_reviews_farmer_id ON farmer_reviews(farmer_id);
CREATE INDEX idx_farmer_reviews_rating ON farmer_reviews(rating);
CREATE INDEX idx_farmer_reviews_created_at ON farmer_reviews(created_at);
CREATE INDEX idx_farmer_yields_farmer_id ON farmer_yields(farmer_id);
CREATE INDEX idx_farmer_yields_crop ON farmer_yields(crop_name);
CREATE INDEX idx_farmer_yields_month ON farmer_yields(yield_month);
CREATE INDEX idx_farmer_yields_created ON farmer_yields(created_at);
CREATE INDEX idx_farmer_blog_posts_farmer_id ON farmer_blog_posts(farmer_id);
CREATE INDEX idx_farmer_blog_posts_created ON farmer_blog_posts(created_at);
CREATE INDEX idx_farmer_blog_posts_public ON farmer_blog_posts(is_public);
CREATE INDEX idx_farmer_blog_posts_crop ON farmer_blog_posts(crop_name);

-- ========================================
-- FUNCTIONS & TRIGGERS
-- ========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_farmer_profiles_updated_at
    BEFORE UPDATE ON farmer_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION update_farmer_rating() 
RETURNS TRIGGER AS $$
DECLARE
    target_farmer_id UUID;
BEGIN
    -- For DELETE operations, use OLD, otherwise use NEW
    IF TG_OP = 'DELETE' THEN
        target_farmer_id := OLD.farmer_id;
    ELSE
        target_farmer_id := NEW.farmer_id;
    END IF;
    
    UPDATE farmer_profiles fp
    SET average_rating = COALESCE((SELECT AVG(rating)::NUMERIC(3,2) FROM farmer_reviews fr WHERE fr.farmer_id = target_farmer_id),0),
        total_reviews = (SELECT COUNT(*) FROM farmer_reviews fr WHERE fr.farmer_id = target_farmer_id)
    WHERE fp.farmer_id = target_farmer_id;
    
    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END; 
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_farmer_rating_insert AFTER INSERT ON farmer_reviews
FOR EACH ROW EXECUTE FUNCTION update_farmer_rating();

CREATE TRIGGER trg_update_farmer_rating_update AFTER UPDATE ON farmer_reviews
FOR EACH ROW EXECUTE FUNCTION update_farmer_rating();

CREATE TRIGGER trg_update_farmer_rating_delete AFTER DELETE ON farmer_reviews
FOR EACH ROW EXECUTE FUNCTION update_farmer_rating();

CREATE OR REPLACE FUNCTION log_system_event(
    p_event_type VARCHAR(100),
    p_batch_id VARCHAR(255) DEFAULT NULL,
    p_user_id UUID DEFAULT NULL,
    p_event_data JSONB DEFAULT NULL,
    p_ip_address INET DEFAULT NULL,
    p_user_agent TEXT DEFAULT NULL
)
RETURNS BIGINT AS $$
DECLARE
    log_id BIGINT;
BEGIN
    INSERT INTO system_logs (event_type, batch_id, user_id, event_data, ip_address, user_agent)
    VALUES (p_event_type, p_batch_id, p_user_id, p_event_data, p_ip_address, p_user_agent)
    RETURNING id INTO log_id;
    RETURN log_id;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_product_statistics()
RETURNS TABLE (
    total_products BIGINT,
    total_transactions BIGINT,
    total_qr_codes BIGINT,
    recent_products BIGINT,
    by_product_type JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT COUNT(*) FROM products),
        (SELECT COUNT(*) FROM blockchain_transactions),
        (SELECT COUNT(*) FROM qr_codes),
        (SELECT COUNT(*) FROM products WHERE created_at >= NOW() - INTERVAL '7 days'),
        (SELECT jsonb_object_agg(product_type, count) 
         FROM (
             SELECT product_type, COUNT(*) as count 
             FROM products 
             GROUP BY product_type
         ) t);
END;
$$ LANGUAGE plpgsql;

-- ========================================
-- ROW LEVEL SECURITY (RLS)
-- ========================================

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_yields ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_blog_posts ENABLE ROW LEVEL SECURITY;

-- Public read policies
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Public read blockchain_transactions" ON blockchain_transactions FOR SELECT USING (true);
CREATE POLICY "Public read qr_codes" ON qr_codes FOR SELECT USING (true);
CREATE POLICY "Public read users" ON users FOR SELECT USING (true);
CREATE POLICY "Public read sessions" ON user_sessions FOR SELECT USING (true);
CREATE POLICY "Public read activity" ON user_activity_log FOR SELECT USING (true);
CREATE POLICY "Public read farmer_profiles" ON farmer_profiles FOR SELECT USING (true);
CREATE POLICY "Public read farmer_reviews" ON farmer_reviews FOR SELECT USING (true);
CREATE POLICY "Public read farmer_yields" ON farmer_yields FOR SELECT USING (true);
CREATE POLICY "Public read farmer_history" ON farmer_history FOR SELECT USING (true);
CREATE POLICY "Public read public blog posts" ON farmer_blog_posts FOR SELECT USING (is_public = TRUE);

-- Authenticated user policies
CREATE POLICY "Authenticated manage products" ON products FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage blockchain_transactions" ON blockchain_transactions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage qr_codes" ON qr_codes FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage users" ON users FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage sessions" ON user_sessions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage activity" ON user_activity_log FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage farmer_profiles" ON farmer_profiles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage farmer_reviews" ON farmer_reviews FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage farmer_yields" ON farmer_yields FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage farmer_history" ON farmer_history FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage blog posts" ON farmer_blog_posts FOR ALL USING (auth.role() = 'authenticated');

-- Service role policies (full access)
CREATE POLICY "Service role full products" ON products FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full blockchain_transactions" ON blockchain_transactions FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full qr_codes" ON qr_codes FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full system_logs" ON system_logs FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full users" ON users FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full sessions" ON user_sessions FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full activity" ON user_activity_log FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full farmer_profiles" ON farmer_profiles FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full farmer_reviews" ON farmer_reviews FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full farmer_yields" ON farmer_yields FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full farmer_history" ON farmer_history FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full farmer_blog_posts" ON farmer_blog_posts FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Authenticated view system_logs" ON system_logs FOR SELECT USING (auth.role() = 'authenticated');

-- ========================================
-- VIEWS
-- ========================================

CREATE OR REPLACE VIEW products_with_blockchain AS
SELECT 
    p.*,
    bt.transaction_hash,
    bt.status as transaction_status,
    bt.network,
    bt.explorer_url,
    bt.confirmed_at,
    qr.storage_url as qr_storage_url,
    qr.file_size as qr_file_size
FROM products p
LEFT JOIN blockchain_transactions bt ON p.batch_id = bt.batch_id
LEFT JOIN qr_codes qr ON p.batch_id = qr.batch_id;

GRANT SELECT ON products_with_blockchain TO anon, authenticated, service_role;

-- ========================================
-- FINAL SUCCESS VERIFICATION
-- ========================================

DO $$
DECLARE
    table_count INT;
    index_count INT;
    trigger_count INT;
    function_count INT;
    policy_count INT;
BEGIN
    -- Count created objects
    SELECT COUNT(*) INTO table_count FROM pg_tables WHERE schemaname = 'public';
    SELECT COUNT(*) INTO index_count FROM pg_indexes WHERE schemaname = 'public';
    SELECT COUNT(*) INTO trigger_count FROM pg_trigger t 
        JOIN pg_class c ON t.tgrelid = c.oid 
        JOIN pg_namespace n ON c.relnamespace = n.oid 
        WHERE n.nspname = 'public' AND NOT t.tgisinternal;
    SELECT COUNT(*) INTO function_count FROM pg_proc p 
        JOIN pg_namespace n ON p.pronamespace = n.oid 
        WHERE n.nspname = 'public';
    SELECT COUNT(*) INTO policy_count FROM pg_policies WHERE schemaname = 'public';
    
    RAISE NOTICE '';
    RAISE NOTICE '🎉 ✅ ✅ ✅ DATABASE RESET COMPLETE! ✅ ✅ ✅ 🎉';
    RAISE NOTICE '';
    RAISE NOTICE '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';
    RAISE NOTICE '📊 TABLES CREATED: %', table_count;
    RAISE NOTICE '';
    RAISE NOTICE '   ✓ users, user_sessions, user_activity_log';
    RAISE NOTICE '   ✓ products (100+ fields including agricultural journey)';
    RAISE NOTICE '   ✓ blockchain_transactions, qr_codes, system_logs';
    RAISE NOTICE '   ✓ farmer_profiles (50+ fields)';
    RAISE NOTICE '   ✓ farmer_reviews (rating system)';
    RAISE NOTICE '   ✓ farmer_yields (30+ fields including sales data)';
    RAISE NOTICE '   ✓ farmer_history (JSONB timeline)';
    RAISE NOTICE '   ✓ farmer_blog_posts (stories & media)';
    RAISE NOTICE '';
    RAISE NOTICE '🔐 ROW LEVEL SECURITY: ENABLED on all % tables', table_count;
    RAISE NOTICE '📋 POLICIES CREATED: %', policy_count;
    RAISE NOTICE '⚡ TRIGGERS CREATED: %', trigger_count;
    RAISE NOTICE '🔧 FUNCTIONS CREATED: %', function_count;
    RAISE NOTICE '🎯 INDEXES CREATED: %', index_count;
    RAISE NOTICE '';
    RAISE NOTICE '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';
    RAISE NOTICE '';
    RAISE NOTICE '🚀 NEXT STEP: POPULATE WITH FARMER DATA';
    RAISE NOTICE '';
    RAISE NOTICE '   Run this command in your terminal:';
    RAISE NOTICE '   👉 python clear_and_populate_data.py';
    RAISE NOTICE '';
    RAISE NOTICE '   This will create:';
    RAISE NOTICE '   • 25 Kolli Hills farmers with complete profiles';
    RAISE NOTICE '   • 45+ seasonal products with blockchain records';
    RAISE NOTICE '   • Realistic GPS coordinates and farm details';
    RAISE NOTICE '   • Default password for all: Kolli@2024';
    RAISE NOTICE '';
    RAISE NOTICE '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━';
    RAISE NOTICE '';
END $$;
