"""
Quick Database Setup for KOLLIHILLS
Creates the basic tables needed for immediate testing
"""

import os
import asyncio
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

async def create_basic_tables():
    """Create basic tables using Supabase client"""
    
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")
    
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    # Basic products table SQL
    basic_sql = """
    -- Create basic products table
    CREATE TABLE IF NOT EXISTS products (
        id BIGSERIAL PRIMARY KEY,
        batch_id VARCHAR(255) UNIQUE NOT NULL,
        product_name VARCHAR(255) NOT NULL,
        product_type VARCHAR(100) NOT NULL,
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
        blockchain_hash VARCHAR(255),
        block_number BIGINT,
        vechain_block_id VARCHAR(255),
        gas_used INTEGER,
        qr_code_url VARCHAR(255),
        qr_content TEXT,
        qr_signature VARCHAR(255),
        qr_generated_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Create blockchain transactions table
    CREATE TABLE IF NOT EXISTS blockchain_transactions (
        id BIGSERIAL PRIMARY KEY,
        batch_id VARCHAR(255) NOT NULL,
        transaction_hash VARCHAR(255) UNIQUE NOT NULL,
        vechain_block BIGINT,
        status VARCHAR(50) DEFAULT 'confirmed',
        gas_used INTEGER,
        network VARCHAR(100) DEFAULT 'VeChain TestNet',
        explorer_url TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- Create QR codes table
    CREATE TABLE IF NOT EXISTS qr_codes (
        id BIGSERIAL PRIMARY KEY,
        batch_id VARCHAR(255) UNIQUE NOT NULL,
        qr_content TEXT,
        qr_signature VARCHAR(255),
        storage_url TEXT,
        generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        metadata JSONB
    );

    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_products_batch_id ON products(batch_id);
    CREATE INDEX IF NOT EXISTS idx_blockchain_transactions_batch_id ON blockchain_transactions(batch_id);
    CREATE INDEX IF NOT EXISTS idx_qr_codes_batch_id ON qr_codes(batch_id);

    -- Enable RLS
    ALTER TABLE products ENABLE ROW LEVEL SECURITY;
    ALTER TABLE blockchain_transactions ENABLE ROW LEVEL SECURITY;
    ALTER TABLE qr_codes ENABLE ROW LEVEL SECURITY;

    -- Create policies for public read access
    CREATE POLICY IF NOT EXISTS "Public read access for products" ON products FOR SELECT USING (true);
    CREATE POLICY IF NOT EXISTS "Public read access for blockchain_transactions" ON blockchain_transactions FOR SELECT USING (true);
    CREATE POLICY IF NOT EXISTS "Public read access for qr_codes" ON qr_codes FOR SELECT USING (true);

    -- Allow service role full access
    CREATE POLICY IF NOT EXISTS "Service role full access products" ON products FOR ALL USING (auth.role() = 'service_role');
    CREATE POLICY IF NOT EXISTS "Service role full access blockchain_transactions" ON blockchain_transactions FOR ALL USING (auth.role() = 'service_role');
    CREATE POLICY IF NOT EXISTS "Service role full access qr_codes" ON qr_codes FOR ALL USING (auth.role() = 'service_role');

    SELECT 'Basic tables created successfully!' as status;
    """
    
    try:
        print("🚀 Creating basic database tables...")
        result = supabase.rpc("execute_sql", {"sql": basic_sql}).execute()
        print("✅ Tables created successfully!")
        return True
    except Exception as e:
        print(f"⚠️ Could not create tables via RPC: {e}")
        print("📋 Please copy and run this SQL in Supabase SQL Editor:")
        print(basic_sql)
        return False

if __name__ == "__main__":
    asyncio.run(create_basic_tables())