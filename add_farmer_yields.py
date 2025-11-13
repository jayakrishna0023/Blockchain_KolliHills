"""
Add Farmer Yields Data to Existing Farmers
This script ONLY adds yields/harvest records - does NOT delete anything
"""

import os
import asyncio
import random
from datetime import datetime, timedelta
from dotenv import load_dotenv
from supabase_service import init_supabase_service

# Load environment
load_dotenv()

# Initialize Supabase
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_KEY")
supabase_service = init_supabase_service(SUPABASE_URL, SUPABASE_KEY)
supabase = supabase_service.supabase

# Crop data with realistic yields for Kolli Hills
CROP_YIELDS = {
    "Turmeric": {
        "yield_per_acre": (800, 1200),  # kg
        "season": "October - February",
        "processing": ["Boiling", "Drying", "Polishing"],
        "storage_days": (60, 180),
        "quality_grades": ["A Grade", "Premium", "Export Quality"],
        "price_range": (180, 280),  # INR per kg
        "buyers": ["Spice Traders", "Export Houses", "Organic Stores", "Direct Market"]
    },
    "Coffee": {
        "yield_per_acre": (300, 600),
        "season": "November - February",
        "processing": ["Pulping", "Fermentation", "Drying", "Grading"],
        "storage_days": (30, 90),
        "quality_grades": ["AA Grade", "A Grade", "Premium Arabica"],
        "price_range": (350, 550),
        "buyers": ["Coffee Exporters", "Roasters", "Specialty Cafes", "Direct Sales"]
    },
    "Black Pepper": {
        "yield_per_acre": (150, 300),
        "season": "December - March",
        "processing": ["Sun Drying", "Cleaning", "Grading"],
        "storage_days": (90, 180),
        "quality_grades": ["Bold", "Medium", "Light"],
        "price_range": (450, 650),
        "buyers": ["Spice Exporters", "Wholesale Markets", "Organic Stores"]
    },
    "Jackfruit": {
        "yield_per_acre": (1000, 2000),
        "season": "March - July",
        "processing": ["Cleaning", "Ripening", "Packaging"],
        "storage_days": (5, 15),
        "quality_grades": ["Premium", "Grade A", "Grade B"],
        "price_range": (30, 60),
        "buyers": ["Local Markets", "Fruit Vendors", "Processing Units"]
    },
    "Pineapple": {
        "yield_per_acre": (800, 1500),
        "season": "April - June",
        "processing": ["Cleaning", "Grading", "Packaging"],
        "storage_days": (7, 21),
        "quality_grades": ["Premium", "Grade A"],
        "price_range": (25, 45),
        "buyers": ["Wholesale Markets", "Fruit Vendors", "Juice Units"]
    },
    "Honey": {
        "yield_per_acre": (50, 150),
        "season": "March - June",
        "processing": ["Extraction", "Filtering", "Bottling"],
        "storage_days": (180, 365),
        "quality_grades": ["Wild Forest Honey", "Organic", "Raw Honey"],
        "price_range": (400, 700),
        "buyers": ["Organic Stores", "Direct Sales", "Export Houses"]
    },
    "Tamarind": {
        "yield_per_acre": (400, 800),
        "season": "February - May",
        "processing": ["Shelling", "Deseeding", "Packaging"],
        "storage_days": (90, 180),
        "quality_grades": ["Seedless", "Grade A", "Export Quality"],
        "price_range": (60, 120),
        "buyers": ["Wholesale Markets", "Food Processors", "Exporters"]
    },
    "Millets": {
        "yield_per_acre": (300, 600),
        "season": "September - December",
        "processing": ["Threshing", "Cleaning", "Milling"],
        "storage_days": (60, 120),
        "quality_grades": ["Organic", "Traditional", "Premium"],
        "price_range": (40, 80),
        "buyers": ["Health Food Stores", "Organic Markets", "Direct Sales"]
    },
    "Cardamom": {
        "yield_per_acre": (40, 100),
        "season": "August - December",
        "processing": ["Drying", "Cleaning", "Grading"],
        "storage_days": (120, 240),
        "quality_grades": ["Bold", "Medium", "Premium"],
        "price_range": (800, 1500),
        "buyers": ["Spice Exporters", "Wholesale Markets", "Specialty Stores"]
    },
    "Ginger": {
        "yield_per_acre": (600, 1200),
        "season": "October - January",
        "processing": ["Washing", "Drying", "Grading"],
        "storage_days": (30, 90),
        "quality_grades": ["Fresh Grade A", "Premium", "Export"],
        "price_range": (80, 150),
        "buyers": ["Wholesale Markets", "Spice Traders", "Export Houses"]
    }
}

async def add_farmer_yields():
    """Add realistic farmer yields data to existing farmers"""
    print("="*70)
    print("🌾 ADDING FARMER YIELDS DATA")
    print("="*70)
    
    try:
        # Get all farmers
        farmers_result = supabase.table('farmer_profiles').select('farmer_id, full_name, specialization, farm_size_hectares').execute()
        farmers = farmers_result.data
        
        if not farmers:
            print("❌ No farmers found in database!")
            return
        
        print(f"\n✅ Found {len(farmers)} farmers")
        
        total_yields = 0
        
        for farmer in farmers:
            farmer_id = farmer['farmer_id']
            farmer_name = farmer['full_name']
            specializations = farmer.get('specialization', [])
            farm_size = farmer.get('farm_size_hectares', 3.0)
            
            if not specializations:
                print(f"   ⚠ {farmer_name}: No specialization, skipping")
                continue
            
            print(f"\n👨‍🌾 {farmer_name}:")
            print(f"   Farm Size: {farm_size} hectares")
            print(f"   Specialization: {', '.join(specializations)}")
            
            # Create 3-6 yield records per farmer (past months)
            num_yields = random.randint(3, 6)
            
            for i in range(num_yields):
                # Pick a crop from their specialization
                crop = random.choice(specializations)
                
                if crop not in CROP_YIELDS:
                    continue
                
                crop_data = CROP_YIELDS[crop]
                
                # Calculate harvest date (random past month)
                months_ago = random.randint(1, 8)
                harvest_date = datetime.now() - timedelta(days=months_ago * 30 + random.randint(0, 20))
                
                # Calculate yield based on farm size
                acres = farm_size * 2.47  # Convert hectares to acres
                min_yield, max_yield = crop_data['yield_per_acre']
                yield_amount = round(random.uniform(min_yield * acres * 0.7, max_yield * acres * 0.9), 2)
                
                # Random processing and storage
                processing_method = random.choice(crop_data['processing'])
                quality_grade = random.choice(crop_data['quality_grades'])
                storage_days_range = crop_data['storage_days']
                storage_duration = random.randint(storage_days_range[0], storage_days_range[1])
                
                # Sale details
                price_range = crop_data['price_range']
                sale_price = round(random.uniform(price_range[0], price_range[1]), 2)
                buyer_name = random.choice(crop_data['buyers'])
                
                # Processing date (few days after harvest)
                processing_date = harvest_date + timedelta(days=random.randint(1, 5))
                sale_date = processing_date + timedelta(days=random.randint(5, 15))
                
                # Create yield record
                yield_data = {
                    "farmer_id": farmer_id,
                    "crop_name": crop,
                    "yield_amount_kg": yield_amount,
                    "yield_month": harvest_date.strftime("%B %Y"),
                    "harvest_date": harvest_date.isoformat(),
                    "land_parcel_id": f"KH-{farmer_name.split()[0][:3].upper()}-{random.randint(1, 5)}",
                    "land_coordinates": f"{random.uniform(11.35, 11.40):.6f},{random.uniform(78.32, 78.36):.6f}",
                    "elevation_m": random.randint(900, 1400),
                    "soil_type": random.choice(["Red Loamy", "Sandy Loam", "Clay Loam", "Mountain Soil"]),
                    "microclimate": random.choice(["High Humidity, Moderate Temp", "Cool Misty Climate", "Warm Tropical"]),
                    "processing_method": processing_method,
                    "processing_facility": random.choice([f"{farmer_name.split()[0]} Farm Processing", "Village Processing Center", "Community Facility"]),
                    "processing_date": processing_date.isoformat(),
                    "processing_duration_days": random.randint(2, 10),
                    "storage_location": random.choice(["Farm Storage", "Cold Storage", "Warehouse", "On-site Godown"]),
                    "storage_conditions": random.choice(["Cool & Dry", "Temperature Controlled", "Natural Ventilation"]),
                    "storage_temperature": random.choice(["15-20°C", "20-25°C", "Ambient"]),
                    "storage_duration_days": storage_duration,
                    "quality_grade": quality_grade,
                    "moisture_content": round(random.uniform(8, 14), 2),
                    "quality_notes": f"Good quality {crop.lower()}, {quality_grade.lower()} standard",
                    "sale_price_inr": sale_price,
                    "sale_price_unit": "kg",
                    "buyer_name": buyer_name,
                    "buyer_contact": f"+91 {random.randint(9000000000, 9999999999)}",
                    "sale_date": sale_date.isoformat(),
                    "payment_status": random.choice(["Paid", "Paid", "Paid", "Pending"]),
                    "payment_method": random.choice(["Bank Transfer", "Cash", "UPI", "Cheque"]),
                    "notes": f"Harvested from parcel during {crop_data['season']}. Quality maintained throughout processing.",
                    "photos_urls": []
                }
                
                # Insert yield record
                supabase.table('farmer_yields').insert(yield_data).execute()
                total_yields += 1
                
                print(f"      ✓ {crop}: {yield_amount}kg @ ₹{sale_price}/kg → {buyer_name}")
        
        print("\n" + "="*70)
        print(f"✅ YIELDS DATA ADDED SUCCESSFULLY!")
        print(f"   • Total Farmers: {len(farmers)}")
        print(f"   • Total Yield Records: {total_yields}")
        print(f"   • Average Records per Farmer: {total_yields/len(farmers):.1f}")
        print("="*70)
        
    except Exception as e:
        print(f"❌ Error adding yields: {e}")
        raise

if __name__ == "__main__":
    asyncio.run(add_farmer_yields())
