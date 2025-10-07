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
    weight DECIMAL(10,2),
    processing_facility VARCHAR(255),
    processing_date TIMESTAMP WITH TIME ZONE,
    expiry_date TIMESTAMP WITH TIME ZONE,
    quality_grade VARCHAR(100),
    price DECIMAL(10,2),
    organic_cert VARCHAR(255),
    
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
COMMENT ON COLUMN qr_codes.storage_url IS 'Public URL for QR code image in Supabase Storage';

-- Final verification
SELECT 'Database schema created successfully!' as status;