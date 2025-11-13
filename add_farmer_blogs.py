"""
Add Farmer Blog Posts with Land Details and Previous Season Yields
This script ONLY adds blog posts - does NOT delete anything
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

# Blog post templates with farming stories
BLOG_TEMPLATES = [
    {
        "title": "Successful {crop} Harvest - {month} {year}",
        "content": """This season's {crop} harvest has been exceptional! We implemented traditional organic farming methods combined with modern precision techniques. The results exceeded our expectations with a yield of {yield_kg}kg from our {land_size} hectare farm.

🌱 **Farming Approach:**
- Used organic compost and natural fertilizers
- Maintained proper irrigation schedule
- Regular monitoring for pests and diseases
- Harvested at optimal maturity stage

📊 **Season Highlights:**
- Total Yield: {yield_kg} kg
- Quality Grade: {quality}
- Weather Conditions: {weather}
- Soil Health: Excellent after crop rotation

💰 **Market Performance:**
- Sold to: {buyer}
- Price: ₹{price}/kg
- Total Revenue: ₹{revenue}

Looking forward to next season with even better results!""",
        "tags": ["harvest", "organic", "success story"]
    },
    {
        "title": "Organic {crop} Cultivation Journey - {month} Season",
        "content": """Sharing our experience with organic {crop} cultivation this season. Our farm in Kolli Hills at {elevation}m elevation provides ideal growing conditions.

🏞️ **Farm Details:**
- Location: Kolli Hills, Namakkal District
- Elevation: {elevation} meters
- Soil Type: {soil_type}
- Farm Size: {land_size} hectares
- Climate: {microclimate}

🌾 **Cultivation Process:**
We followed traditional methods passed down through generations:
- Prepared soil with organic compost
- Used natural pest control methods
- Maintained biodiversity with intercropping
- Regular soil testing and amendments

📈 **Results:**
- Harvested: {yield_kg} kg
- Quality: {quality} grade
- Processed using: {processing}
- Storage: {storage_days} days in optimal conditions

This sustainable approach not only gave us great yields but also maintained soil health for future crops!""",
        "tags": ["organic farming", "sustainability", "traditional methods"]
    },
    {
        "title": "Weather Impact on {crop} - Lessons from {month}",
        "content": """This season taught us valuable lessons about weather adaptation. Our {crop} cultivation faced interesting challenges and we learned how to overcome them.

☁️ **Weather Conditions:**
- Temperature: {weather}
- Rainfall: Adequate for growth
- Humidity: Perfect for Kolli Hills crops
- Microclimate: {microclimate}

🌱 **Adaptation Strategies:**
- Adjusted irrigation based on rainfall
- Protected plants during extreme weather
- Used mulching to retain soil moisture
- Implemented drainage systems

✅ **Outcome:**
Despite initial concerns, we achieved {yield_kg}kg yield with excellent {quality} quality. The crop was sold to {buyer} at ₹{price} per kg.

Key takeaway: Understanding your land and climate is crucial for successful farming!""",
        "tags": ["weather", "climate adaptation", "farming tips"]
    },
    {
        "title": "From Planting to Market - {crop} Journey",
        "content": """Taking you through the complete journey of our {crop} from planting to market. This transparent approach is what makes Kolli Hills farming special.

📅 **Timeline:**
- **Planting**: Started in early season
- **Growth Period**: {processing_days} days of careful monitoring
- **Harvest**: {month} {year}
- **Processing**: {processing}
- **Quality Check**: Achieved {quality} grade
- **Storage**: {storage_days} days
- **Sale**: Successfully sold to {buyer}

💡 **Key Success Factors:**
1. Quality seeds from trusted sources
2. Organic farming practices
3. Regular monitoring and care
4. Proper post-harvest handling
5. Quality grading and certification

📦 **Final Results:**
- Total Yield: {yield_kg} kg
- Quality Grade: {quality}
- Price Achieved: ₹{price}/kg
- Customer: {buyer}

Proud to contribute to Kolli Hills' reputation for premium quality agricultural products!""",
        "tags": ["farming journey", "quality", "transparency"]
    },
    {
        "title": "Soil Health & {crop} Productivity",
        "content": """Soil health is the foundation of successful farming. Here's how we maintained and improved our soil for this season's {crop} cultivation.

🌍 **Our Soil Profile:**
- Type: {soil_type}
- pH Level: Optimal for {crop}
- Organic Matter: Rich from years of composting
- Elevation: {elevation}m

🔄 **Soil Management Practices:**
- Regular organic compost addition
- Crop rotation with legumes
- Green manuring
- Minimal tillage to preserve soil structure
- Natural pest control to maintain soil microbes

📊 **This Season's Results:**
The improved soil health directly contributed to our success:
- Yield: {yield_kg} kg from {land_size} hectares
- Quality: Premium {quality} grade
- Plant Health: Robust with minimal disease
- Revenue: ₹{revenue} from {buyer}

Investing in soil health is investing in future harvests. The land gives back what we put into it!""",
        "tags": ["soil health", "organic matter", "sustainable farming"]
    }
]

async def add_farmer_blogs():
    """Add realistic farmer blog posts with land and yield details"""
    print("="*70)
    print("📝 ADDING FARMER BLOG POSTS")
    print("="*70)
    
    try:
        # Get all farmers
        farmers_result = supabase.table('farmer_profiles').select('farmer_id, full_name, farm_latitude, farm_longitude, elevation_m, farm_size_hectares').execute()
        farmers = farmers_result.data
        
        if not farmers:
            print("❌ No farmers found in database!")
            return
        
        print(f"\n✅ Found {len(farmers)} farmers")
        
        # Get existing yields for each farmer to write about
        yields_result = supabase.table('farmer_yields').select('*').execute()
        yields_by_farmer = {}
        for yield_record in yields_result.data:
            farmer_id = yield_record['farmer_id']
            if farmer_id not in yields_by_farmer:
                yields_by_farmer[farmer_id] = []
            yields_by_farmer[farmer_id].append(yield_record)
        
        total_blogs = 0
        
        for farmer in farmers:
            farmer_id = farmer['farmer_id']
            farmer_name = farmer['full_name']
            
            # Get farmer's yields
            farmer_yields = yields_by_farmer.get(farmer_id, [])
            
            if not farmer_yields:
                print(f"   ⚠ {farmer_name}: No yields found, skipping")
                continue
            
            print(f"\n👨‍🌾 {farmer_name}:")
            
            # Create 2-4 blog posts per farmer based on their actual yields
            num_blogs = min(len(farmer_yields), random.randint(2, 4))
            selected_yields = random.sample(farmer_yields, num_blogs)
            
            for yield_data in selected_yields:
                # Select random blog template
                template = random.choice(BLOG_TEMPLATES)
                
                # Calculate revenue
                revenue = round(yield_data['yield_amount_kg'] * yield_data['sale_price_inr'], 2)
                
                # Format date - handle various datetime formats
                harvest_date_str = yield_data['harvest_date']
                # Remove 'Z' timezone and microseconds if present
                if 'Z' in harvest_date_str:
                    harvest_date_str = harvest_date_str.replace('Z', '')
                if '+' in harvest_date_str:
                    harvest_date_str = harvest_date_str.split('+')[0]
                # Parse datetime (remove extra microseconds if > 6 digits)
                if '.' in harvest_date_str:
                    main_part, micro_part = harvest_date_str.split('.')
                    # Pad or trim microseconds to exactly 6 digits
                    micro_part = micro_part[:6].ljust(6, '0')
                    harvest_date_str = f"{main_part}.{micro_part}"
                harvest_date = datetime.fromisoformat(harvest_date_str)
                
                # Fill template with actual data
                title = template['title'].format(
                    crop=yield_data['crop_name'],
                    month=harvest_date.strftime('%B'),
                    year=harvest_date.year
                )
                
                content = template['content'].format(
                    crop=yield_data['crop_name'],
                    month=harvest_date.strftime('%B'),
                    year=harvest_date.year,
                    yield_kg=yield_data['yield_amount_kg'],
                    land_size=farmer.get('farm_size_hectares', 3.0),
                    quality=yield_data.get('quality_grade', 'Premium'),
                    weather=random.choice(["Cool and misty", "Moderate temperature", "Warm with good humidity"]),
                    buyer=yield_data.get('buyer_name', 'Local Market'),
                    price=yield_data['sale_price_inr'],
                    revenue=f"{revenue:,.2f}",
                    elevation=farmer.get('elevation_m', 1100),
                    soil_type=yield_data.get('soil_type', 'Red Loamy'),
                    microclimate=yield_data.get('microclimate', 'High Humidity, Moderate Temperature'),
                    processing=yield_data.get('processing_method', 'Traditional methods'),
                    storage_days=yield_data.get('storage_duration_days', 30),
                    processing_days=yield_data.get('processing_duration_days', 7)
                )
                
                # Create blog post
                blog_data = {
                    "farmer_id": farmer_id,
                    "title": title,
                    "content": content,
                    "is_public": True,
                    "crop_name": yield_data['crop_name'],
                    "yield_amount_kg": yield_data['yield_amount_kg'],
                    "yield_month": yield_data['yield_month'],
                    "harvest_date": yield_data['harvest_date'],
                    "land_parcel_id": yield_data.get('land_parcel_id'),
                    "land_coordinates": yield_data.get('land_coordinates'),
                    "elevation_m": yield_data.get('elevation_m'),
                    "soil_type": yield_data.get('soil_type'),
                    "microclimate": yield_data.get('microclimate'),
                    "processing_method": yield_data.get('processing_method'),
                    "processing_facility": yield_data.get('processing_facility'),
                    "processing_date": yield_data.get('processing_date'),
                    "processing_duration_days": yield_data.get('processing_duration_days'),
                    "storage_location": yield_data.get('storage_location'),
                    "storage_conditions": yield_data.get('storage_conditions'),
                    "storage_temperature": yield_data.get('storage_temperature'),
                    "storage_duration_days": yield_data.get('storage_duration_days'),
                    "quality_grade": yield_data.get('quality_grade'),
                    "moisture_content": yield_data.get('moisture_content'),
                    "quality_notes": yield_data.get('quality_notes'),
                    "tags": template['tags'],
                    "land_details": {
                        "coordinates": yield_data.get('land_coordinates'),
                        "elevation_m": yield_data.get('elevation_m'),
                        "soil_type": yield_data.get('soil_type'),
                        "farm_size": farmer.get('farm_size_hectares'),
                        "microclimate": yield_data.get('microclimate')
                    },
                    "created_at": (harvest_date + timedelta(days=random.randint(5, 20))).isoformat()
                }
                
                # Insert blog post
                supabase.table('farmer_blog_posts').insert(blog_data).execute()
                total_blogs += 1
                
                print(f"      ✓ Blog: {title[:50]}...")
        
        print("\n" + "="*70)
        print(f"✅ BLOG POSTS ADDED SUCCESSFULLY!")
        print(f"   • Total Farmers: {len(farmers)}")
        print(f"   • Total Blog Posts: {total_blogs}")
        print(f"   • Average Posts per Farmer: {total_blogs/len([f for f in farmers if f['farmer_id'] in yields_by_farmer]):.1f}")
        print("="*70)
        
    except Exception as e:
        print(f"❌ Error adding blogs: {e}")
        import traceback
        traceback.print_exc()
        raise

if __name__ == "__main__":
    asyncio.run(add_farmer_blogs())
