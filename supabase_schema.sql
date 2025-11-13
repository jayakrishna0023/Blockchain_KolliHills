-- KOLLIHILLS Supabase Database Schema
-- Run this in your Supabase SQL Editor

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'product_status') THEN
        CREATE TYPE product_status AS ENUM ('active', 'archived', 'recalled');
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'transaction_status') THEN
        CREATE TYPE transaction_status AS ENUM ('pending', 'confirmed', 'failed');
    END IF;
END $$;

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    batch_id VARCHAR(255) UNIQUE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    product_type VARCHAR(100) NOT NULL, -- jackfruit, black_pepper, banana, hill_honey, etc.
    harvest_location VARCHAR(255),
    harvest_date TIMESTAMP WITH TIME ZONE,
    harvesting_method VARCHAR(255),
    farm_name VARCHAR(255),
    farmer_name VARCHAR(255),
    farmer_id UUID, -- stable farmer account identifier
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
    
    -- Advanced Quality & Testing Data
    moisture_content NUMERIC(5,2), -- percentage
    ph_level NUMERIC(4,2),
    nutritional_data JSONB, -- {protein, carbs, vitamins, minerals, etc}
    pesticide_test_result VARCHAR(50), -- 'pass', 'fail', 'pending'
    pesticide_test_date TIMESTAMP WITH TIME ZONE,
    heavy_metals_test VARCHAR(50),
    lab_test_report_url TEXT,
    microbial_test VARCHAR(50),
    
    -- Storage & Logistics
    storage_conditions TEXT, -- temperature, humidity requirements
    packaging_type VARCHAR(100),
    packaging_date TIMESTAMP WITH TIME ZONE,
    shelf_life_days INT,
    storage_temperature VARCHAR(50),
    cold_chain_required BOOLEAN DEFAULT false,
    
    -- Traceability & Compliance
    traceability_code VARCHAR(100) UNIQUE,
    food_safety_cert VARCHAR(100),
    export_license VARCHAR(100),
    fssai_license VARCHAR(50), -- India food safety
    
    -- Sustainability Metrics
    sustainability_score NUMERIC(3,1), -- 0-10 scale
    carbon_footprint_kg NUMERIC(10,2),
    water_usage_liters NUMERIC(10,2),
    biodiversity_impact_score NUMERIC(3,1),
    renewable_energy_used NUMERIC(5,2), -- percentage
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
    
    -- System fields
    status product_status DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Indexes
    CONSTRAINT batch_id_unique UNIQUE (batch_id)
);

-- Create indexes for products table
CREATE INDEX IF NOT EXISTS idx_products_batch_id ON products(batch_id);
CREATE INDEX IF NOT EXISTS idx_products_product_type ON products(product_type);
CREATE INDEX IF NOT EXISTS idx_products_harvest_date ON products(harvest_date);
CREATE INDEX IF NOT EXISTS idx_products_vechain_block_id ON products(vechain_block_id);
CREATE INDEX IF NOT EXISTS idx_products_blockchain_hash ON products(blockchain_hash);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at);
CREATE INDEX IF NOT EXISTS idx_products_farmer_id ON products(farmer_id);
CREATE INDEX IF NOT EXISTS idx_products_land_parcel_id ON products(land_parcel_id);

-- Blockchain transactions table
CREATE TABLE IF NOT EXISTS blockchain_transactions (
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
    
    -- Foreign key to products
    FOREIGN KEY (batch_id) REFERENCES products(batch_id) ON DELETE CASCADE
);

-- Create indexes for blockchain_transactions table
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_batch_id ON blockchain_transactions(batch_id);
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_tx_hash ON blockchain_transactions(transaction_hash);
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_status ON blockchain_transactions(status);
CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_created_at ON blockchain_transactions(created_at);

-- QR Codes metadata table
CREATE TABLE IF NOT EXISTS qr_codes (
    id BIGSERIAL PRIMARY KEY,
    batch_id VARCHAR(255) UNIQUE NOT NULL,
    qr_content TEXT,
    qr_signature VARCHAR(255),
    storage_url TEXT, -- Supabase Storage URL
    storage_path VARCHAR(255), -- Path in storage bucket
    file_size INTEGER,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    metadata JSONB, -- Additional QR metadata
    
    -- Foreign key to products
    FOREIGN KEY (batch_id) REFERENCES products(batch_id) ON DELETE CASCADE
);

-- Create indexes for qr_codes table
CREATE INDEX IF NOT EXISTS idx_qr_codes_batch_id ON qr_codes(batch_id);
CREATE INDEX IF NOT EXISTS idx_qr_codes_signature ON qr_codes(qr_signature);
CREATE INDEX IF NOT EXISTS idx_qr_codes_generated_at ON qr_codes(generated_at);

-- System logs table (for audit trail)
CREATE TABLE IF NOT EXISTS system_logs (
    id BIGSERIAL PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL, -- 'product_created', 'qr_generated', 'blockchain_verified', etc.
    batch_id VARCHAR(255),
    user_id UUID,
    event_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for system_logs table
CREATE INDEX IF NOT EXISTS idx_system_logs_event_type ON system_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_system_logs_batch_id ON system_logs(batch_id);
CREATE INDEX IF NOT EXISTS idx_system_logs_created_at ON system_logs(created_at);

-- Update trigger for products table
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create update trigger
DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Function to get product statistics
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

-- Function to log system events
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

-- Row Level Security (RLS) Policies
-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE blockchain_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_logs ENABLE ROW LEVEL SECURITY;

-- Public read access for products (for QR verification)
CREATE POLICY "Public read access for products" ON products
    FOR SELECT USING (true);

-- Public read access for blockchain transactions
CREATE POLICY "Public read access for blockchain_transactions" ON blockchain_transactions
    FOR SELECT USING (true);

-- Public read access for QR codes
CREATE POLICY "Public read access for qr_codes" ON qr_codes
    FOR SELECT USING (true);

-- Allow authenticated users to insert/update products
CREATE POLICY "Authenticated users can manage products" ON products
    FOR ALL USING (auth.role() = 'authenticated');

-- Allow authenticated users to manage blockchain transactions
CREATE POLICY "Authenticated users can manage blockchain_transactions" ON blockchain_transactions
    FOR ALL USING (auth.role() = 'authenticated');

-- Allow authenticated users to manage QR codes
CREATE POLICY "Authenticated users can manage qr_codes" ON qr_codes
    FOR ALL USING (auth.role() = 'authenticated');

-- Allow authenticated users to view system logs
CREATE POLICY "Authenticated users can view system_logs" ON system_logs
    FOR SELECT USING (auth.role() = 'authenticated');

-- Allow service role to manage everything
CREATE POLICY "Service role full access products" ON products
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access blockchain_transactions" ON blockchain_transactions
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access qr_codes" ON qr_codes
    FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role full access system_logs" ON system_logs
    FOR ALL USING (auth.role() = 'service_role');

-- Create views for common queries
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

-- Grant permissions on the view
GRANT SELECT ON products_with_blockchain TO anon, authenticated, service_role;

-- Insert sample data (optional)
-- INSERT INTO products (
--     batch_id, product_name, product_type, harvest_location, 
--     harvest_date, farm_name, farmer_name, weight, price, quality_grade, organic_cert
-- ) VALUES (
--     'KOLLIHILLS-SAMPLE-001', 
--     'Premium Organic Jackfruit', 
--     'Jackfruit',
--     'Kollihills Organic Farm, Western Ghats',
--     NOW() - INTERVAL '2 days',
--     'Green Valley Organic Farm',
--     'Rajesh Kumar',
--     2.5,
--     299.99,
--     'Grade A Premium',
--     'Certified Organic India'
-- );

-- Add comments to tables
COMMENT ON TABLE products IS 'Hill products with blockchain traceability';
COMMENT ON TABLE blockchain_transactions IS 'VeChain blockchain transaction records';
COMMENT ON TABLE qr_codes IS 'QR code metadata and storage information';
COMMENT ON TABLE system_logs IS 'System event audit trail';

-- Add comments to important columns
COMMENT ON COLUMN products.batch_id IS 'Unique identifier for product batch';
COMMENT ON COLUMN products.vechain_block_id IS 'VeChain blockchain block ID';
COMMENT ON COLUMN products.qr_signature IS 'Permanent QR code signature for verification';
COMMENT ON COLUMN products.farmer_id IS 'Foreign key referencing farmer account user id';
COMMENT ON COLUMN products.farm_latitude IS 'Captured farm latitude for authenticity';
COMMENT ON COLUMN products.farm_longitude IS 'Captured farm longitude for authenticity';
COMMENT ON COLUMN products.elevation_m IS 'Elevation in meters for terroir context';
COMMENT ON COLUMN products.soil_type IS 'Soil classification improving product provenance';
COMMENT ON COLUMN products.microclimate IS 'Microclimate description text';
COMMENT ON COLUMN products.land_parcel_id IS 'Local land registry or internal parcel identifier';
COMMENT ON COLUMN products.geo_json IS 'GeoJSON geometry for precise land boundary';
COMMENT ON COLUMN qr_codes.storage_url IS 'Public URL for QR code image in Supabase Storage';

-- Final verification
SELECT 'Database schema created successfully!' as status;

-- ========================================
-- AUTHENTICATION & USER TABLES (must come first)
-- ========================================

-- Users table for custom authentication
CREATE TABLE IF NOT EXISTS users (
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

-- User sessions table
CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(500) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address VARCHAR(50),
  user_agent TEXT
);

-- User activity log
CREATE TABLE IF NOT EXISTS user_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  activity_type VARCHAR(100) NOT NULL,
  activity_description TEXT,
  ip_address VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for auth tables
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_user_id ON user_activity_log(user_id);

-- ========================================
-- FARMER TABLES - Drop existing and recreate with correct schema
-- ========================================

-- Drop dependent tables first (in reverse dependency order)
DROP TABLE IF EXISTS farmer_blog_posts CASCADE;
DROP TABLE IF EXISTS farmer_history CASCADE;
DROP TABLE IF EXISTS farmer_yields CASCADE;
DROP TABLE IF EXISTS farmer_reviews CASCADE;
DROP TABLE IF EXISTS farmer_profiles CASCADE;

-- Farmer profile table (unified version with both auth and provenance fields)
CREATE TABLE farmer_profiles (
    farmer_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    
    -- Basic Info
    full_name VARCHAR(255) NOT NULL,
    bio TEXT,
    years_experience INT,
    
    -- Farm Details (from old auth schema)
    farm_name VARCHAR(255),
    farm_location VARCHAR(255),
    farm_size_acres DECIMAL(10,2),
    tribal_community VARCHAR(100),
    certification_number VARCHAR(100),
    organic_certified BOOLEAN DEFAULT FALSE,
    verified_badge BOOLEAN DEFAULT FALSE,
    
    -- Extended Certifications & Specialization
    certifications JSONB,
    specialization TEXT[],
    
    -- Farm Location & Geography
    farm_latitude NUMERIC(9,6),
    farm_longitude NUMERIC(9,6),
    elevation_m INT,
    land_coordinates JSONB, -- polygon or point GeoJSON
    farm_size_hectares NUMERIC(10,2),
    total_cultivated_area NUMERIC(10,2),
    
    -- Farming Practices
    irrigation_type VARCHAR(100), -- drip, sprinkler, rain-fed, etc
    farming_techniques TEXT[], -- organic, permaculture, integrated pest mgmt
    crop_rotation_practiced BOOLEAN DEFAULT false,
    composting_method TEXT,
    seed_variety_preservation BOOLEAN DEFAULT false,
    
    -- Infrastructure
    weather_station_installed BOOLEAN DEFAULT false,
    soil_testing_frequency VARCHAR(50),
    storage_facility_capacity_kg NUMERIC(10,2),
    cold_storage_available BOOLEAN DEFAULT false,
    processing_unit_available BOOLEAN DEFAULT false,
    
    -- Business & Operations
    annual_production_kg NUMERIC(12,2),
    export_markets TEXT[], -- countries/regions
    supply_chain_partners JSONB,
    certifications_held TEXT[], -- ISO, HACCP, organic body names
    awards_received JSONB,
    
    -- Financial
    insurance_coverage BOOLEAN DEFAULT false,
    insurance_provider VARCHAR(255),
    bank_account_verified BOOLEAN DEFAULT false,
    avg_annual_revenue_inr NUMERIC(12,2),
    
    -- Technology Adoption
    uses_mobile_app BOOLEAN DEFAULT false,
    iot_sensors_deployed INT DEFAULT 0,
    blockchain_transactions INT DEFAULT 0,
    
    -- Ratings & Reviews
    average_rating NUMERIC(3,2) DEFAULT 0,
    total_reviews INT DEFAULT 0,
    total_products_registered INT DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_product_registered TIMESTAMP WITH TIME ZONE
);

-- Create indexes for farmer_profiles
CREATE INDEX idx_farmer_profiles_farmer_id ON farmer_profiles(farmer_id);
CREATE INDEX idx_farmer_profiles_created_at ON farmer_profiles(created_at);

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

CREATE INDEX IF NOT EXISTS idx_farmer_reviews_farmer_id ON farmer_reviews(farmer_id);
CREATE INDEX IF NOT EXISTS idx_farmer_reviews_rating ON farmer_reviews(rating);
CREATE INDEX IF NOT EXISTS idx_farmer_reviews_created_at ON farmer_reviews(created_at);

-- Enable RLS on auth tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Public read users" ON users FOR SELECT USING (true);
CREATE POLICY "Authenticated manage users" ON users FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Service role full users" ON users FOR ALL USING (auth.role() = 'service_role');

-- RLS Policies for sessions
CREATE POLICY "Public read sessions" ON user_sessions FOR SELECT USING (true);
CREATE POLICY "Authenticated manage sessions" ON user_sessions FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Service role full sessions" ON user_sessions FOR ALL USING (auth.role() = 'service_role');

-- RLS Policies for activity log
CREATE POLICY "Public read activity" ON user_activity_log FOR SELECT USING (true);
CREATE POLICY "Authenticated manage activity" ON user_activity_log FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Service role full activity" ON user_activity_log FOR ALL USING (auth.role() = 'service_role');

-- Enable RLS on farmer tables
ALTER TABLE farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read farmer_profiles" ON farmer_profiles FOR SELECT USING (true);
CREATE POLICY "Public read farmer_reviews" ON farmer_reviews FOR SELECT USING (true);

CREATE POLICY "Authenticated manage farmer_profiles" ON farmer_profiles FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated manage farmer_reviews" ON farmer_reviews FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Service role full farmer_profiles" ON farmer_profiles FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role full farmer_reviews" ON farmer_reviews FOR ALL USING (auth.role() = 'service_role');

COMMENT ON TABLE farmer_profiles IS 'Extended farmer identity & provenance profile';
COMMENT ON TABLE farmer_reviews IS 'Consumer or stakeholder reviews for farmer produce';
COMMENT ON COLUMN farmer_reviews.rating IS 'Rating 1-5 scale';
COMMENT ON COLUMN farmer_profiles.average_rating IS 'Rolling average rating updated by trigger';

-- Optional trigger to update farmer_profiles aggregate rating
CREATE OR REPLACE FUNCTION update_farmer_rating() RETURNS TRIGGER AS $$
BEGIN
    UPDATE farmer_profiles fp
        SET average_rating = COALESCE((SELECT AVG(rating)::NUMERIC(3,2) FROM farmer_reviews fr WHERE fr.farmer_id = NEW.farmer_id),0),
                total_reviews = (SELECT COUNT(*) FROM farmer_reviews fr WHERE fr.farmer_id = NEW.farmer_id)
    WHERE fp.farmer_id = NEW.farmer_id;
    RETURN NEW;
END; $$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_farmer_rating_insert ON farmer_reviews;
CREATE TRIGGER trg_update_farmer_rating_insert AFTER INSERT ON farmer_reviews
FOR EACH ROW EXECUTE FUNCTION update_farmer_rating();

DROP TRIGGER IF EXISTS trg_update_farmer_rating_update ON farmer_reviews;
CREATE TRIGGER trg_update_farmer_rating_update AFTER UPDATE ON farmer_reviews
FOR EACH ROW EXECUTE FUNCTION update_farmer_rating();

DROP TRIGGER IF EXISTS trg_update_farmer_rating_delete ON farmer_reviews;
CREATE TRIGGER trg_update_farmer_rating_delete AFTER DELETE ON farmer_reviews
FOR EACH ROW EXECUTE FUNCTION update_farmer_rating();

-- ========================================
-- FARMER YIELDS TABLE
-- Tracks yearly yields per crop/land parcel with processing & storage details
-- ========================================
CREATE TABLE farmer_yields (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL,
    crop_name VARCHAR(255) NOT NULL, -- e.g. "Black Pepper", "Jackfruit", "Hill Honey"
    yield_amount_kg NUMERIC(10,2) NOT NULL, -- total yield in kg
    yield_month VARCHAR(50) NOT NULL, -- e.g. "October 2025", "Q1 2025"
    harvest_date TIMESTAMP WITH TIME ZONE,
    
    -- Land & location details for this specific yield
    land_parcel_id VARCHAR(100),
    land_coordinates TEXT, -- lat,lng or formatted
    elevation_m INT,
    soil_type VARCHAR(100),
    microclimate TEXT,
    
    -- Processing details
    processing_method VARCHAR(255), -- "sun-dried", "fermented", "cold-pressed", etc
    processing_facility VARCHAR(255),
    processing_date TIMESTAMP WITH TIME ZONE,
    processing_duration_days INT,
    
    -- Storage details
    storage_location VARCHAR(255),
    storage_conditions TEXT,
    storage_temperature VARCHAR(50),
    storage_duration_days INT,
    
    -- Quality metrics
    quality_grade VARCHAR(50), -- "Premium", "Grade A", "Standard"
    moisture_content NUMERIC(5,2),
    quality_notes TEXT,
    
    -- Additional notes & metadata
    notes TEXT,
    photos_urls TEXT[], -- array of photo URLs
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(farmer_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_farmer_yields_farmer_id ON farmer_yields(farmer_id);
CREATE INDEX IF NOT EXISTS idx_farmer_yields_crop ON farmer_yields(crop_name);
CREATE INDEX IF NOT EXISTS idx_farmer_yields_month ON farmer_yields(yield_month);
CREATE INDEX IF NOT EXISTS idx_farmer_yields_created ON farmer_yields(created_at);

ALTER TABLE farmer_yields ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read farmer_yields" ON farmer_yields FOR SELECT USING (true);
CREATE POLICY "Authenticated manage farmer_yields" ON farmer_yields FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Service role full farmer_yields" ON farmer_yields FOR ALL USING (auth.role() = 'service_role');

COMMENT ON TABLE farmer_yields IS 'Farmer yearly yield records with land, processing & storage details';
COMMENT ON COLUMN farmer_yields.yield_amount_kg IS 'Total yield amount in kilograms';
COMMENT ON COLUMN farmer_yields.yield_month IS 'Month or season of yield (e.g. October 2025)';
COMMENT ON COLUMN farmer_yields.processing_method IS 'How the crop was processed (sun-dried, fermented, etc)';
COMMENT ON COLUMN farmer_yields.notes IS 'Additional farmer notes about this yield';

-- ========================================
-- FARMER HISTORY TABLE
-- Stores extended biography, land, previous yields, inputs, weather logs, timeline
-- ========================================
CREATE TABLE farmer_history (
    farmer_id UUID PRIMARY KEY,
    biography TEXT,
    region TEXT,
    since INT,
    land JSONB,              -- { parcelId, coordinates, elevationM, soilType, size, microclimate }
    previous_yields JSONB,   -- [ { season, crop, amountKg } ]
    inputs_used JSONB,       -- [ { date, type, name, qty, notes } ]
    weather_logs JSONB,      -- [ { month, temp, rainfall, humidity, notes } ]
    timeline JSONB,          -- [ { date, event, details } ]
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(farmer_id) ON DELETE CASCADE
);

ALTER TABLE farmer_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read farmer_history" ON farmer_history FOR SELECT USING (true);
CREATE POLICY "Authenticated manage farmer_history" ON farmer_history FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Service role full farmer_history" ON farmer_history FOR ALL USING (auth.role() = 'service_role');

COMMENT ON TABLE farmer_history IS 'Extended farmer biography and farming history with land, inputs, weather, and timeline';

-- ========================================
-- FARMER BLOG POSTS TABLE
-- Persistent farmer-authored stories with optional media and public visibility
-- ========================================
CREATE TABLE farmer_blog_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id UUID NOT NULL,
    -- Core story fields
    title VARCHAR(255),
    content TEXT,                -- long-form story/notes
    is_public BOOLEAN DEFAULT TRUE,

    -- Optional crop/yield context (aligns with yields fields for rich cards)
    crop_name VARCHAR(255),
    yield_amount_kg NUMERIC(10,2),
    yield_month VARCHAR(50),
    harvest_date TIMESTAMP WITH TIME ZONE,
    
    -- Land & location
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

    -- Quality metrics
    quality_grade VARCHAR(50),
    moisture_content NUMERIC(5,2),
    quality_notes TEXT,

    -- Media & tagging
    photos_urls TEXT[],
    tags TEXT[],
    cover_image_url TEXT,

    -- Deep provenance additions
    land_details JSONB,          -- { soil_depth_cm, slope, drainage, soil_ph, soil_moisture_pct }
    irrigation_events JSONB,     -- [ { date, method, volume_liters, notes } ]
    processing_steps JSONB,      -- [ { step, date, details, duration_hours } ]

    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    FOREIGN KEY (farmer_id) REFERENCES farmer_profiles(farmer_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_farmer_blog_posts_farmer_id ON farmer_blog_posts(farmer_id);
CREATE INDEX IF NOT EXISTS idx_farmer_blog_posts_created ON farmer_blog_posts(created_at);
CREATE INDEX IF NOT EXISTS idx_farmer_blog_posts_public ON farmer_blog_posts(is_public);
CREATE INDEX IF NOT EXISTS idx_farmer_blog_posts_crop ON farmer_blog_posts(crop_name);

ALTER TABLE farmer_blog_posts ENABLE ROW LEVEL SECURITY;

-- Public can read only posts marked public
CREATE POLICY "Public read public blog posts" ON farmer_blog_posts
    FOR SELECT USING (is_public = TRUE);

-- Authenticated users can manage blog posts (demo-wide; tighten to ownership as needed)
CREATE POLICY "Authenticated manage blog posts" ON farmer_blog_posts
    FOR ALL USING (auth.role() = 'authenticated');

-- Service role full access
CREATE POLICY "Service role full farmer_blog_posts" ON farmer_blog_posts
    FOR ALL USING (auth.role() = 'service_role');

COMMENT ON TABLE farmer_blog_posts IS 'Farmer-authored blog posts with optional crop/yield context and media';
COMMENT ON COLUMN farmer_blog_posts.is_public IS 'If true, post is visible to public stories page';