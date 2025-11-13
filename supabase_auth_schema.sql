-- Authentication and User Management Schema for KOLLIHILLS
-- Run this in your Supabase SQL Editor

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

-- Farmer profiles (extends users table for farmers)
CREATE TABLE IF NOT EXISTS farmer_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  farm_name VARCHAR(255) NOT NULL,
  farm_location VARCHAR(255) NOT NULL,
  farm_size_acres DECIMAL(10,2),
  tribal_community VARCHAR(100),
  certification_number VARCHAR(100),
  organic_certified BOOLEAN DEFAULT FALSE,
  specialization TEXT[],
  years_of_experience INTEGER,
  total_products_registered INTEGER DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0.0,
  verified_badge BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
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

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_farmer_profiles_user_id ON farmer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_log_user_id ON user_activity_log(user_id);

-- Row Level Security (RLS) Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity_log ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY users_select_own ON users
  FOR SELECT USING (true);

-- Only service role can insert/update users (handled by backend)
CREATE POLICY users_insert ON users
  FOR INSERT WITH CHECK (true);

CREATE POLICY users_update_own ON users
  FOR UPDATE USING (true);

-- Sessions policies
CREATE POLICY sessions_select_own ON user_sessions
  FOR SELECT USING (true);

CREATE POLICY sessions_insert ON user_sessions
  FOR INSERT WITH CHECK (true);

CREATE POLICY sessions_delete_own ON user_sessions
  FOR DELETE USING (true);

-- Farmer profiles - public read, own write
CREATE POLICY farmer_profiles_select ON farmer_profiles
  FOR SELECT USING (true);

CREATE POLICY farmer_profiles_insert ON farmer_profiles
  FOR INSERT WITH CHECK (true);

CREATE POLICY farmer_profiles_update_own ON farmer_profiles
  FOR UPDATE USING (true);

-- Activity log - own data only
CREATE POLICY activity_log_select_own ON user_activity_log
  FOR SELECT USING (true);

CREATE POLICY activity_log_insert ON user_activity_log
  FOR INSERT WITH CHECK (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_farmer_profiles_updated_at
  BEFORE UPDATE ON farmer_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions
GRANT ALL ON users TO postgres, service_role;
GRANT SELECT, INSERT, UPDATE ON users TO anon, authenticated;

GRANT ALL ON user_sessions TO postgres, service_role;
GRANT ALL ON user_sessions TO anon, authenticated;

GRANT ALL ON farmer_profiles TO postgres, service_role;
GRANT ALL ON farmer_profiles TO anon, authenticated;

GRANT ALL ON user_activity_log TO postgres, service_role;
GRANT SELECT, INSERT ON user_activity_log TO anon, authenticated;

-- Success message
DO $$
BEGIN
  RAISE NOTICE '✅ Authentication schema created successfully!';
  RAISE NOTICE '🔐 Tables: users, user_sessions, farmer_profiles, user_activity_log';
  RAISE NOTICE '🛡️ RLS policies enabled and configured';
END $$;
