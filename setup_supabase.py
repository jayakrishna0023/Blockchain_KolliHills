"""
KOLLIHILLS Supabase Setup Script
Automates the setup of database and storage for the project
"""

import os
import asyncio
from dotenv import load_dotenv
from supabase_service import init_supabase_service
import json

# Load environment variables
load_dotenv()

async def setup_supabase():
    """Setup Supabase database and storage"""
    
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")
    
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("❌ SUPABASE_URL and SUPABASE_KEY must be set in .env file")
        return False
    
    print("🚀 Setting up KOLLIHILLS with Supabase...")
    print(f"📍 Supabase URL: {SUPABASE_URL}")
    
    try:
        # Initialize Supabase service
        supabase_service = init_supabase_service(SUPABASE_URL, SUPABASE_KEY)
        print("✅ Supabase client initialized")
        
        # Test connection
        health = await supabase_service.health_check()
        if health["status"] == "healthy":
            print("✅ Supabase connection healthy")
            print(f"📊 Available buckets: {health['buckets']}")
        else:
            print("⚠️ Supabase connection issues:")
            print(json.dumps(health, indent=2))
        
        # Test database operations
        try:
            stats = await supabase_service.get_system_stats()
            print("✅ Database operations working")
            print(f"📈 Current stats: {stats}")
        except Exception as e:
            print(f"⚠️ Database operations need setup: {e}")
            print("📋 Please run the SQL schema in your Supabase SQL Editor:")
            print("   File: supabase_schema.sql")
        
        print("\n🎯 Next Steps:")
        print("1. Copy and run the SQL from 'supabase_schema.sql' in Supabase SQL Editor")
        print("2. Update your .env file with the correct DATABASE_URL if using direct PostgreSQL")
        print("3. Run: python main_supabase.py")
        print("4. Test the API at: http://localhost:8002/docs")
        
        return True
        
    except Exception as e:
        print(f"❌ Setup failed: {e}")
        return False

if __name__ == "__main__":
    asyncio.run(setup_supabase())