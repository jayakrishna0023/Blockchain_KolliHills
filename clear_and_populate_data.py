"""
KOLLIHILLS Production Data Population Script
Clears existing data and populates with realistic production data:
- 25+ farmers with complete profiles
- 40+ seasonal products with blockchain records
- Land details, previous yields, farming history
- Realistic Kolli Hills agricultural data
"""

import os
import asyncio
import random
from datetime import datetime, timedelta
from dotenv import load_dotenv
from supabase_service import init_supabase_service
import hashlib
import uuid

# Load environment
load_dotenv()

# Initialize Supabase
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_KEY")
supabase_service = init_supabase_service(SUPABASE_URL, SUPABASE_KEY)
supabase = supabase_service.supabase

# Helper function to hash passwords
def hash_password(password: str) -> str:
    salt = os.getenv("PASSWORD_SALT", "kollihills_secure_salt_2025")
    return hashlib.sha256(f"{password}{salt}".encode()).hexdigest()

# Kolli Hills farmer data (realistic names and details)
FARMERS_DATA = [
    {
        "full_name": "Saravanakumar P",
        "email": "saravana.kolli@gmail.com",
        "phone": "+91 9876543210",
        "location": "Vaasalurpatty, Kolli Hills",
        "farm_name": "Sri Lakshmi Organic Farm",
        "farm_location": "Vaasalurpatty Village, Kolli Hills, Namakkal District",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 8.5,
        "organic_certified": True,
        "specialization": ["Turmeric", "Black Pepper", "Coffee"],
        "years_experience": 15,
        "bio": "Third-generation farmer specializing in organic turmeric and spices. Pioneer in natural farming methods in Vaasalurpatty region.",
        "farm_latitude": 11.3826,
        "farm_longitude": 78.3349,
        "elevation_m": 1150,
        "certifications": ["PGS Organic India", "Tamil Nadu Organic Certification"]
    },
    {
        "full_name": "Jaikumar K",
        "email": "jaikumar.hills@gmail.com",
        "phone": "+91 9876543211",
        "location": "Semmedu, Kolli Hills",
        "farm_name": "Green Valley Coffee Estate",
        "farm_location": "Semmedu Village, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 12.0,
        "organic_certified": True,
        "specialization": ["Arabica Coffee", "Jackfruit", "Tamarind"],
        "years_experience": 20,
        "bio": "Award-winning coffee grower with expertise in shade-grown Arabica. Maintains traditional farming practices passed down through generations.",
        "farm_latitude": 11.3710,
        "farm_longitude": 78.3420,
        "elevation_m": 1280,
        "certifications": ["PGS Organic", "Fair Trade Certified", "Coffee Board of India"]
    },
    {
        "full_name": "Rajadurai S",
        "email": "rajadurai.farmer@gmail.com",
        "phone": "+91 9876543212",
        "location": "Karaiyur, Kolli Hills",
        "farm_name": "Hill Pride Agro Farm",
        "farm_location": "Karaiyur Village, Near Agaya Gangai Falls",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 6.5,
        "organic_certified": False,
        "specialization": ["Pineapple", "Banana", "Millets"],
        "years_experience": 12,
        "bio": "Young progressive farmer focusing on fruit cultivation and millet revival. Active member of Kolli Hills Farmers Association.",
        "farm_latitude": 11.3645,
        "farm_longitude": 78.3512,
        "elevation_m": 1050,
        "certifications": ["Registered Farmer - Tamil Nadu"]
    },
    {
        "full_name": "Prabaharan C",
        "email": "prabaharan.kolli@gmail.com",
        "phone": "+91 9876543213",
        "location": "Belukurichi, Kolli Hills",
        "farm_name": "Sunrise Spice Garden",
        "farm_location": "Belukurichi Village, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 9.0,
        "organic_certified": True,
        "specialization": ["Black Pepper", "Cardamom", "Ginger"],
        "years_experience": 18,
        "bio": "Expert in shade-grown spice cultivation. Known for high-quality black pepper with excellent export demand.",
        "farm_latitude": 11.3789,
        "farm_longitude": 78.3287,
        "elevation_m": 1220,
        "certifications": ["PGS Organic", "Spices Board India"]
    },
    {
        "full_name": "Sakthivel R",
        "email": "sakthivel.hills@gmail.com",
        "phone": "+91 9876543214",
        "location": "Malayapuram, Kolli Hills",
        "farm_name": "Emerald Hills Farm",
        "farm_location": "Malayapuram Village, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 7.5,
        "organic_certified": True,
        "specialization": ["Hill Honey", "Jackfruit", "Tapioca"],
        "years_experience": 10,
        "bio": "Traditional honey harvester and jackfruit cultivator. Practices sustainable beekeeping with native Apis dorsata species.",
        "farm_latitude": 11.3598,
        "farm_longitude": 78.3456,
        "elevation_m": 1100,
        "certifications": ["PGS Organic", "Honey Producer License"]
    },
    {
        "full_name": "Chitra V",
        "email": "chitra.organic@gmail.com",
        "phone": "+91 9876543215",
        "location": "Ariyur Solai, Kolli Hills",
        "farm_name": "Women's Organic Collective Farm",
        "farm_location": "Ariyur Solai, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 5.0,
        "organic_certified": True,
        "specialization": ["Little Millets", "Traditional Rice", "Vegetables"],
        "years_experience": 8,
        "bio": "Leader of women farmers collective promoting traditional millet cultivation. Pioneering SHG movement in Kolli Hills.",
        "farm_latitude": 11.3712,
        "farm_longitude": 78.3390,
        "elevation_m": 1180,
        "certifications": ["PGS Organic", "Women Farmer Award 2024"]
    },
    {
        "full_name": "Kalaimani P",
        "email": "kalaimani.farmer@gmail.com",
        "phone": "+91 9876543216",
        "location": "Pavithram, Kolli Hills",
        "farm_name": "Sacred Grove Agro",
        "farm_location": "Pavithram Village, Near Temple",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 10.5,
        "organic_certified": True,
        "specialization": ["Turmeric", "Tamarind", "Mango"],
        "years_experience": 22,
        "bio": "Senior farmer and community leader. Maintains sacred grove preservation alongside farming. Expert in traditional turmeric cultivation.",
        "farm_latitude": 11.3856,
        "farm_longitude": 78.3301,
        "elevation_m": 1260,
        "certifications": ["PGS Organic", "Biodiversity Conservation Award"]
    },
    {
        "full_name": "Kasthuri C",
        "email": "kasthuri.hills@gmail.com",
        "phone": "+91 9876543217",
        "location": "Vasalurpatty, Kolli Hills",
        "farm_name": "Herbal Garden & Spices",
        "farm_location": "Vasalurpatty Village, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 4.5,
        "organic_certified": True,
        "specialization": ["Medicinal Herbs", "Black Pepper", "Lemongrass"],
        "years_experience": 14,
        "bio": "Specializes in medicinal plant cultivation and traditional healing herbs. Supplies to Ayurvedic medicine manufacturers.",
        "farm_latitude": 11.3790,
        "farm_longitude": 78.3365,
        "elevation_m": 1140,
        "certifications": ["PGS Organic", "Medicinal Plants Board"]
    },
    # Additional 17 farmers
    {
        "full_name": "Murugan M",
        "email": "murugan.kolli@gmail.com",
        "phone": "+91 9876543218",
        "location": "Solakkadu, Kolli Hills",
        "farm_name": "Hill Coffee Paradise",
        "farm_location": "Solakkadu Estate, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 15.0,
        "organic_certified": True,
        "specialization": ["Robusta Coffee", "Pepper", "Arecanut"],
        "years_experience": 25,
        "bio": "Large coffee estate owner with expertise in both Arabica and Robusta varieties. Exports to international markets.",
        "farm_latitude": 11.3678,
        "farm_longitude": 78.3489,
        "elevation_m": 1300,
        "certifications": ["PGS Organic", "Coffee Board Export License", "Rainforest Alliance"]
    },
    {
        "full_name": "Selvam K",
        "email": "selvam.organic@gmail.com",
        "phone": "+91 9876543219",
        "location": "Pulianjolai, Kolli Hills",
        "farm_name": "Tiger Valley Farms",
        "farm_location": "Pulianjolai Forest Area, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 11.0,
        "organic_certified": True,
        "specialization": ["Wild Honey", "Forest Fruits", "Bamboo"],
        "years_experience": 16,
        "bio": "Forest-based farming practitioner. Harvests wild honey and non-timber forest products sustainably.",
        "farm_latitude": 11.3623,
        "farm_longitude": 78.3578,
        "elevation_m": 1080,
        "certifications": ["Forest Produce License", "PGS Organic"]
    },
    {
        "full_name": "Anitha R",
        "email": "anitha.farmer@gmail.com",
        "phone": "+91 9876543220",
        "location": "Kumaramangalam, Kolli Hills",
        "farm_name": "Lakshmi Vegetable Farm",
        "farm_location": "Kumaramangalam Village",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 3.5,
        "organic_certified": False,
        "specialization": ["Vegetables", "Greens", "Tomato"],
        "years_experience": 6,
        "bio": "Young entrepreneur focusing on vegetable cultivation for local markets. Supplies fresh produce to Kolli Hills homestays.",
        "farm_latitude": 11.3745,
        "farm_longitude": 78.3412,
        "elevation_m": 1120,
        "certifications": ["Registered Vegetable Grower"]
    },
    {
        "full_name": "Velu S",
        "email": "velu.hills@gmail.com",
        "phone": "+91 9876543221",
        "location": "Nammiyur, Kolli Hills",
        "farm_name": "Traditional Grain Farm",
        "farm_location": "Nammiyur Village, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 8.0,
        "organic_certified": True,
        "specialization": ["Little Millet", "Foxtail Millet", "Sorghum"],
        "years_experience": 19,
        "bio": "Champion of traditional millet farming. Preserves indigenous seed varieties and promotes healthy eating.",
        "farm_latitude": 11.3801,
        "farm_longitude": 78.3423,
        "elevation_m": 1190,
        "certifications": ["PGS Organic", "Millet Mission Award"]
    },
    {
        "full_name": "Dhanalakshmi M",
        "email": "dhana.kolli@gmail.com",
        "phone": "+91 9876543222",
        "location": "Thalaiyuthu, Kolli Hills",
        "farm_name": "Hill Top Spice Garden",
        "farm_location": "Thalaiyuthu Peak Area",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 6.0,
        "organic_certified": True,
        "specialization": ["Cardamom", "Vanilla", "Clove"],
        "years_experience": 11,
        "bio": "High-altitude spice cultivator. Known for premium quality cardamom grown above 1200m elevation.",
        "farm_latitude": 11.3889,
        "farm_longitude": 78.3267,
        "elevation_m": 1350,
        "certifications": ["PGS Organic", "Spices Board India"]
    },
    {
        "full_name": "Ravi Kumar T",
        "email": "ravikumar.agro@gmail.com",
        "phone": "+91 9876543223",
        "location": "Masanampatty, Kolli Hills",
        "farm_name": "Golden Harvest Farm",
        "farm_location": "Masanampatty Village",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 9.5,
        "organic_certified": True,
        "specialization": ["Turmeric", "Ginger", "Banana"],
        "years_experience": 13,
        "bio": "Integrated farming practitioner combining turmeric, ginger, and banana cultivation with efficient land use.",
        "farm_latitude": 11.3734,
        "farm_longitude": 78.3501,
        "elevation_m": 1160,
        "certifications": ["PGS Organic", "Best Farmer Award 2023"]
    },
    {
        "full_name": "Sundari K",
        "email": "sundari.organic@gmail.com",
        "phone": "+91 9876543224",
        "location": "Vadavathur, Kolli Hills",
        "farm_name": "Nature's Bounty Farm",
        "farm_location": "Vadavathur Village, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 5.5,
        "organic_certified": True,
        "specialization": ["Jackfruit", "Mango", "Papaya"],
        "years_experience": 9,
        "bio": "Fruit orchard owner focusing on jackfruit value addition. Produces jackfruit chips and pickles.",
        "farm_latitude": 11.3667,
        "farm_longitude": 78.3445,
        "elevation_m": 1090,
        "certifications": ["PGS Organic", "Food Processing License"]
    },
    {
        "full_name": "Arumugam P",
        "email": "arumugam.farmer@gmail.com",
        "phone": "+91 9876543225",
        "location": "Manmalai, Kolli Hills",
        "farm_name": "Mountain View Estate",
        "farm_location": "Manmalai Slopes, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 13.0,
        "organic_certified": True,
        "specialization": ["Coffee", "Black Pepper", "Avocado"],
        "years_experience": 21,
        "bio": "Progressive farmer experimenting with avocado cultivation in Kolli Hills. Mentor to young farmers.",
        "farm_latitude": 11.3823,
        "farm_longitude": 78.3389,
        "elevation_m": 1240,
        "certifications": ["PGS Organic", "Innovative Farmer Award"]
    },
    {
        "full_name": "Lakshmi N",
        "email": "lakshmi.hills@gmail.com",
        "phone": "+91 9876543226",
        "location": "Kondalapatty, Kolli Hills",
        "farm_name": "Women Empowerment Farm",
        "farm_location": "Kondalapatty Village",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 4.0,
        "organic_certified": True,
        "specialization": ["Millets", "Pulses", "Vegetables"],
        "years_experience": 7,
        "bio": "Women's cooperative farm member. Focuses on food security crops and sustainable agriculture.",
        "farm_latitude": 11.3701,
        "farm_longitude": 78.3467,
        "elevation_m": 1130,
        "certifications": ["PGS Organic", "SHG Member"]
    },
    {
        "full_name": "Karthik R",
        "email": "karthik.kolli@gmail.com",
        "phone": "+91 9876543227",
        "location": "Kiliyur, Kolli Hills",
        "farm_name": "Waterfall View Farm",
        "farm_location": "Near Kiliyur Waterfall Area",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 7.0,
        "organic_certified": False,
        "specialization": ["Banana", "Tapioca", "Coconut"],
        "years_experience": 10,
        "bio": "Located near scenic Kiliyur falls. Supplies bananas to local tourist spots and markets.",
        "farm_latitude": 11.3589,
        "farm_longitude": 78.3523,
        "elevation_m": 1040,
        "certifications": ["Registered Farmer"]
    },
    {
        "full_name": "Meena S",
        "email": "meena.organic@gmail.com",
        "phone": "+91 9876543228",
        "location": "Devarmalai, Kolli Hills",
        "farm_name": "Sacred Hills Farm",
        "farm_location": "Devarmalai Sacred Grove Area",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 6.5,
        "organic_certified": True,
        "specialization": ["Medicinal Plants", "Herbs", "Spices"],
        "years_experience": 12,
        "bio": "Traditional healer and farmer. Cultivates rare medicinal plants used in tribal medicine.",
        "farm_latitude": 11.3856,
        "farm_longitude": 78.3334,
        "elevation_m": 1270,
        "certifications": ["PGS Organic", "Traditional Medicine Practitioner"]
    },
    {
        "full_name": "Balasubramanian K",
        "email": "bala.hills@gmail.com",
        "phone": "+91 9876543229",
        "location": "Kundurpatti, Kolli Hills",
        "farm_name": "Hill Pride Coffee",
        "farm_location": "Kundurpatti Coffee Estate",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 16.0,
        "organic_certified": True,
        "specialization": ["Arabica Coffee", "Robusta Coffee", "Pepper"],
        "years_experience": 28,
        "bio": "Veteran coffee planter with three decades of experience. Exports award-winning specialty coffee.",
        "farm_latitude": 11.3765,
        "farm_longitude": 78.3278,
        "elevation_m": 1310,
        "certifications": ["PGS Organic", "Specialty Coffee Association", "Export License"]
    },
    {
        "full_name": "Geetha P",
        "email": "geetha.farmer@gmail.com",
        "phone": "+91 9876543230",
        "location": "Valanadu, Kolli Hills",
        "farm_name": "Organic Spice Paradise",
        "farm_location": "Valanadu Village, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 5.0,
        "organic_certified": True,
        "specialization": ["Black Pepper", "Cardamom", "Turmeric"],
        "years_experience": 8,
        "bio": "Young farmer trained in organic spice cultivation. Active on social media promoting Kolli Hills products.",
        "farm_latitude": 11.3712,
        "farm_longitude": 78.3489,
        "elevation_m": 1170,
        "certifications": ["PGS Organic", "Digital Farmer Initiative"]
    },
    {
        "full_name": "Natarajan V",
        "email": "natarajan.kolli@gmail.com",
        "phone": "+91 9876543231",
        "location": "Velur Solai, Kolli Hills",
        "farm_name": "Green Valley Jackfruit Farm",
        "farm_location": "Velur Solai Valley",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 10.0,
        "organic_certified": True,
        "specialization": ["Jackfruit", "Tamarind", "Mango"],
        "years_experience": 17,
        "bio": "Specializes in jackfruit cultivation and value-added products. Pioneered jackfruit flour production.",
        "farm_latitude": 11.3645,
        "farm_longitude": 78.3556,
        "elevation_m": 1110,
        "certifications": ["PGS Organic", "Food Safety License"]
    },
    {
        "full_name": "Rajalakshmi T",
        "email": "rajalakshmi.organic@gmail.com",
        "phone": "+91 9876543232",
        "location": "Elagiri, Kolli Hills",
        "farm_name": "Women's Millet Collective",
        "farm_location": "Elagiri Village, Kolli Hills",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 4.5,
        "organic_certified": True,
        "specialization": ["Little Millet", "Barnyard Millet", "Finger Millet"],
        "years_experience": 6,
        "bio": "Part of women's millet revival movement. Promotes traditional grains for nutrition and sustainability.",
        "farm_latitude": 11.3778,
        "farm_longitude": 78.3401,
        "elevation_m": 1200,
        "certifications": ["PGS Organic", "Millet Mission Member"]
    },
    {
        "full_name": "Senthil Kumar R",
        "email": "senthil.hills@gmail.com",
        "phone": "+91 9876543233",
        "location": "Pappampatty, Kolli Hills",
        "farm_name": "Hill Honey & Spice Farm",
        "farm_location": "Pappampatty Forest Border",
        "tribal_community": "Malayali Tribe",
        "farm_size_acres": 8.5,
        "organic_certified": True,
        "specialization": ["Wild Honey", "Black Pepper", "Coffee"],
        "years_experience": 14,
        "bio": "Traditional honey harvester working with Apis dorsata. Combines honey harvesting with coffee cultivation.",
        "farm_latitude": 11.3612,
        "farm_longitude": 78.3534,
        "elevation_m": 1070,
        "certifications": ["PGS Organic", "Honey Producer License", "Forest Access Permit"]
    },
]

# Seasonal products from Kolli Hills
PRODUCTS_TEMPLATES = [
    # Turmeric (October-February harvest)
    {"name": "Organic Kolli Hills Turmeric", "type": "Turmeric", "season": "winter", "grade": "Premium Grade A+", "months": [10, 11, 12, 1, 2]},
    {"name": "Wild Turmeric (Kasturi Manjal)", "type": "Turmeric", "season": "winter", "grade": "Premium", "months": [11, 12, 1]},
    
    # Black Pepper (December-March harvest)
    {"name": "Organic Black Pepper Whole", "type": "Black Pepper", "season": "winter", "grade": "Premium", "months": [12, 1, 2, 3]},
    {"name": "Hill Grown Black Pepper", "type": "Black Pepper", "season": "winter", "grade": "Grade A", "months": [1, 2, 3]},
    
    # Coffee (November-February harvest)
    {"name": "Arabica Coffee Beans", "type": "Coffee", "season": "winter", "grade": "Specialty Grade", "months": [11, 12, 1, 2]},
    {"name": "Robusta Coffee Beans", "type": "Coffee", "season": "winter", "grade": "Premium", "months": [12, 1, 2]},
    
    # Jackfruit (March-July harvest)
    {"name": "Organic Jackfruit Fresh", "type": "Jackfruit", "season": "summer", "grade": "Premium", "months": [3, 4, 5, 6, 7]},
    {"name": "Jackfruit Chips", "type": "Jackfruit", "season": "summer", "grade": "Value Added", "months": [4, 5, 6]},
    
    # Honey (March-June harvest)
    {"name": "Wild Forest Honey", "type": "Hill Honey", "season": "summer", "grade": "Raw Unprocessed", "months": [3, 4, 5, 6]},
    {"name": "Rock Bee Honey (Apis Dorsata)", "type": "Hill Honey", "season": "summer", "grade": "Premium Wild", "months": [4, 5]},
    
    # Millets (September-December harvest)
    {"name": "Organic Little Millet", "type": "Millet", "season": "monsoon", "grade": "Traditional Variety", "months": [9, 10, 11, 12]},
    {"name": "Foxtail Millet", "type": "Millet", "season": "monsoon", "grade": "Organic", "months": [10, 11, 12]},
    {"name": "Barnyard Millet", "type": "Millet", "season": "monsoon", "grade": "Heirloom", "months": [9, 10, 11]},
    
    # Banana (Year-round)
    {"name": "Hill Banana (Malai Vazhai)", "type": "Banana", "season": "all", "grade": "Premium", "months": [1,2,3,4,5,6,7,8,9,10,11,12]},
    {"name": "Red Banana", "type": "Banana", "season": "all", "grade": "Organic", "months": [1,2,3,4,5,6,7,8,9,10,11,12]},
    
    # Tamarind (January-April harvest)
    {"name": "Organic Tamarind", "type": "Tamarind", "season": "winter", "grade": "Grade A", "months": [1, 2, 3, 4]},
    
    # Cardamom (August-February)
    {"name": "Green Cardamom", "type": "Cardamom", "season": "monsoon", "grade": "Premium", "months": [8, 9, 10, 11, 12, 1, 2]},
    
    # Ginger (November-March)
    {"name": "Organic Fresh Ginger", "type": "Ginger", "season": "winter", "grade": "Premium", "months": [11, 12, 1, 2, 3]},
    
    # Pineapple (June-September)
    {"name": "Hill Pineapple", "type": "Pineapple", "season": "monsoon", "grade": "Sweet Variety", "months": [6, 7, 8, 9]},
    
    # Mango (April-July)
    {"name": "Hill Mango", "type": "Mango", "season": "summer", "grade": "Premium", "months": [4, 5, 6, 7]},
]

async def clear_existing_data():
    """Clear existing test data from database"""
    print("\n🗑️  CLEARING EXISTING DATA...")
    
    try:
        # Clear in reverse order of dependencies
        tables_to_clear = [
            'farmer_reviews',
            'farmer_yields',
            'farmer_blog_posts',
            'farmer_history',
            'qr_codes',
            'blockchain_transactions',
            'products',
            'farmer_profiles',
            'user_sessions',
            'user_activity_log',
            'users',
            'system_logs'
        ]
        
        for table in tables_to_clear:
            try:
                result = supabase.table(table).delete().neq('id', '00000000-0000-0000-0000-000000000000').execute()
                print(f"   ✓ Cleared {table}")
            except Exception as e:
                print(f"   ⚠ Warning clearing {table}: {e}")
        
        print("✅ Database cleared successfully!\n")
    except Exception as e:
        print(f"❌ Error clearing data: {e}\n")
        raise

async def create_admin_users():
    """Create admin and test users for all roles"""
    print("👑 CREATING ADMIN & TEST USERS...")
    
    admin_users = [
        {
            "email": "admin@kollihills.com",
            "password": "Admin@2024",
            "full_name": "Admin User",
            "role": "admin",
            "phone": "+91 9999999999",
            "location": "Kolli Hills Administration",
        },
        {
            "email": "consumer@test.com",
            "password": "Consumer@2024",
            "full_name": "Test Consumer",
            "role": "consumer",
            "phone": "+91 8888888888",
            "location": "Chennai, Tamil Nadu",
        },
        {
            "email": "distributor@test.com",
            "password": "Distributor@2024",
            "full_name": "Test Distributor",
            "role": "distributor",
            "phone": "+91 7777777777",
            "location": "Namakkal, Tamil Nadu",
        }
    ]
    
    created_users = {}
    
    for user_data in admin_users:
        try:
            user_insert = {
                "email": user_data["email"],
                "password_hash": hash_password(user_data["password"]),
                "full_name": user_data["full_name"],
                "role": user_data["role"],
                "phone": user_data["phone"],
                "location": user_data["location"],
                "is_verified": True,
                "is_active": True
            }
            
            result = supabase.table('users').insert(user_insert).execute()
            created_users[user_data["role"]] = result.data[0]
            
            print(f"   ✓ Created {user_data['role']}: {user_data['email']} (Password: {user_data['password']})")
        except Exception as e:
            print(f"   ⚠ Error creating {user_data['email']}: {e}")
    
    print(f"✅ Created {len(created_users)} admin/test users\n")
    return created_users

async def create_farmers():
    """Create farmer accounts with complete profiles"""
    print("👨‍🌾 CREATING FARMER ACCOUNTS...")
    
    farmer_ids = {}
    
    for farmer_data in FARMERS_DATA:
        try:
            # Create user account
            user_data = {
                "email": farmer_data["email"],
                "password_hash": hash_password("Kolli@2024"),  # Default password
                "full_name": farmer_data["full_name"],
                "role": "farmer",
                "phone": farmer_data["phone"],
                "location": farmer_data["location"],
                "is_verified": True,
                "is_active": True
            }
            
            user_result = supabase.table('users').insert(user_data).execute()
            user_id = user_result.data[0]['id']
            
            # Create farmer profile
            profile_data = {
                "user_id": user_id,
                "farmer_id": user_id,
                "full_name": farmer_data["full_name"],
                "bio": farmer_data["bio"],
                "years_experience": farmer_data["years_experience"],
                "certifications": farmer_data["certifications"],
                "specialization": farmer_data["specialization"],
                "farm_latitude": farmer_data["farm_latitude"],
                "farm_longitude": farmer_data["farm_longitude"],
                "elevation_m": farmer_data["elevation_m"],
                "farm_size_hectares": farmer_data["farm_size_acres"] * 0.404686,  # Convert to hectares
                "total_cultivated_area": farmer_data["farm_size_acres"] * 0.404686 * 0.85,
                "irrigation_type": random.choice(["Rain-fed with drip", "Natural springs", "Borewell with drip"]),
                "farming_techniques": ["Organic", "Natural Farming", "Intercropping"],
                "crop_rotation_practiced": True,
                "organic_certified": farmer_data["organic_certified"],
                "average_rating": round(random.uniform(4.2, 4.9), 1),
                "total_reviews": random.randint(5, 25)
            }
            
            profile_result = supabase.table('farmer_profiles').insert(profile_data).execute()
            
            farmer_ids[farmer_data["full_name"]] = user_id
            
            print(f"   ✓ Created farmer: {farmer_data['full_name']}")
            print(f"      Email: {farmer_data['email']}")
            print(f"      Password: Kolli@2024")
            
        except Exception as e:
            print(f"   ❌ Error creating {farmer_data['full_name']}: {e}")
    
    print(f"\n✅ Created {len(farmer_ids)} farmers\n")
    return farmer_ids

async def create_farmer_history(farmer_ids):
    """Create farming history for each farmer"""
    print("📜 CREATING FARMER HISTORY...")
    
    for farmer_name, farmer_id in farmer_ids.items():
        farmer_data = next((f for f in FARMERS_DATA if f["full_name"] == farmer_name), None)
        if not farmer_data:
            continue
        
        # Create timeline events
        current_year = datetime.now().year
        timeline = []
        
        start_year = current_year - farmer_data["years_experience"]
        
        # Major events
        timeline.append({
            "date": f"{start_year}-01-15",
            "event": "Started farming in Kolli Hills",
            "details": f"Began cultivation on {farmer_data['farm_size_acres']} acres"
        })
        
        if farmer_data["organic_certified"]:
            cert_year = start_year + random.randint(2, 5)
            timeline.append({
                "date": f"{cert_year}-06-20",
                "event": "Received Organic Certification",
                "details": "PGS Organic India certification achieved"
            })
        
        # Recent events
        timeline.append({
            "date": f"{current_year-1}-10-15",
            "event": "Record harvest season",
            "details": f"Highest yield of {farmer_data['specialization'][0]}"
        })
        
        timeline.append({
            "date": f"{current_year}-03-01",
            "event": "Joined blockchain traceability program",
            "details": "Started using KOLLIHILLS blockchain platform"
        })
        
        # Previous yields
        prev_yields = []
        for spec in farmer_data["specialization"][:3]:
            for year_back in range(1, 4):
                prev_yields.append({
                    "season": f"{current_year - year_back}",
                    "crop": spec,
                    "amountKg": random.randint(500, 3000)
                })
        
        history_data = {
            "farmer_id": farmer_id,
            "biography": farmer_data["bio"],
            "region": farmer_data["location"],
            "since": start_year,
            "land": {
                "parcelId": f"KH-{random.randint(1000, 9999)}-{farmer_name[:3].upper()}",
                "coordinates": f"{farmer_data['farm_latitude']}, {farmer_data['farm_longitude']}",
                "elevationM": farmer_data["elevation_m"],
                "soilType": random.choice(["Red Loamy", "Black Cotton", "Laterite"]),
                "size": f"{farmer_data['farm_size_acres']} acres",
                "microclimate": random.choice(["Humid tropical", "Monsoon influenced", "Moderate rainfall"])
            },
            "previous_yields": prev_yields,
            "inputs_used": [
                {"date": f"{current_year}-02-01", "type": "Fertilizer", "name": "Vermicompost", "qty": "500 kg", "notes": "Self-produced"},
                {"date": f"{current_year}-04-15", "type": "Pest Control", "name": "Neem oil spray", "qty": "50 liters", "notes": "Organic"},
                {"date": f"{current_year}-06-20", "type": "Bio-fertilizer", "name": "Jeevamrutham", "qty": "200 liters", "notes": "Traditional"}
            ],
            "weather_logs": [
                {"month": "January", "temp": "18-25°C", "rainfall": "Low", "humidity": "60%", "notes": "Ideal for harvest"},
                {"month": "June", "temp": "20-28°C", "rainfall": "Heavy", "humidity": "85%", "notes": "Monsoon season"},
                {"month": "October", "temp": "19-26°C", "rainfall": "Moderate", "humidity": "70%", "notes": "Post-monsoon"}
            ],
            "timeline": timeline
        }
        
        try:
            supabase.table('farmer_history').insert(history_data).execute()
            print(f"   ✓ Created history for {farmer_name}")
        except Exception as e:
            print(f"   ⚠ Warning for {farmer_name}: {e}")
    
    print("✅ Farmer history created\n")

async def create_products(farmer_ids):
    """Create 40+ seasonal products with blockchain records"""
    print("📦 CREATING PRODUCTS WITH BLOCKCHAIN RECORDS...")
    
    current_date = datetime.now()
    products_created = 0
    target_products = 45  # Create 45 products
    
    farmer_list = list(farmer_ids.items())
    
    for i in range(target_products):
        # Select random farmer
        farmer_name, farmer_id = random.choice(farmer_list)
        farmer_data = next((f for f in FARMERS_DATA if f["full_name"] == farmer_name), None)
        
        # Select product based on current or recent season
        current_month = current_date.month
        suitable_products = [p for p in PRODUCTS_TEMPLATES if current_month in p["months"]]
        
        if not suitable_products:
            suitable_products = PRODUCTS_TEMPLATES
        
        product_template = random.choice(suitable_products)
        
        # Generate harvest date (within last 6 months)
        days_ago = random.randint(30, 180)
        harvest_date = current_date - timedelta(days=days_ago)
        processing_date = harvest_date + timedelta(days=random.randint(1, 7))
        expiry_date = processing_date + timedelta(days=random.randint(180, 730))
        
        # Generate batch ID
        batch_id = f"KOLLIHILLS-{harvest_date.strftime('%Y%m%d')}-{str(uuid.uuid4())[:8].upper()}"
        
        # Generate blockchain hash (simulated)
        blockchain_hash = "0x" + hashlib.sha256(f"{batch_id}{datetime.utcnow().isoformat()}".encode()).hexdigest()
        block_number = 8500000 + random.randint(1000, 50000)
        vechain_block_id = f"0x{hashlib.sha256(str(block_number).encode()).hexdigest()[:16]}"
        
        # Product data
        product_data = {
            "batch_id": batch_id,
            "product_name": product_template["name"],
            "product_type": product_template["type"],
            "harvest_location": farmer_data["farm_location"],
            "harvest_date": harvest_date.isoformat(),
            "harvesting_method": random.choice(["Hand picked", "Traditional harvest", "Selective picking"]),
            "farm_name": farmer_data["farm_name"],
            "farmer_name": farmer_name,
            "farmer_id": farmer_id,
            "farm_latitude": farmer_data["farm_latitude"],
            "farm_longitude": farmer_data["farm_longitude"],
            "elevation_m": farmer_data["elevation_m"],
            "soil_type": random.choice(["Red Loamy", "Black Cotton", "Laterite"]),
            "microclimate": random.choice(["Humid tropical", "Monsoon influenced"]),
            "land_parcel_id": f"KH-{random.randint(1000, 9999)}",
            "weight": round(random.uniform(10, 500), 2),
            "processing_facility": random.choice([
                "On-farm processing unit",
                "Kolli Hills Cooperative Center",
                "Village Processing Unit",
                farmer_data["farm_name"]
            ]),
            "processing_date": processing_date.isoformat(),
            "expiry_date": expiry_date.isoformat(),
            "quality_grade": product_template["grade"],
            "price": round(random.uniform(50, 2000), 2),
            "organic_cert": "PGS Organic India" if farmer_data["organic_certified"] else "Conventional",
            "blockchain_hash": blockchain_hash,
            "block_number": block_number,
            "vechain_block_id": vechain_block_id,
            "gas_used": random.randint(18000, 25000),
            "qr_code_url": f"/api/qr/{batch_id}",
            "moisture_content": round(random.uniform(8, 15), 2) if product_template["type"] in ["Turmeric", "Ginger", "Coffee"] else None,
            "storage_conditions": random.choice(["Cool dry place", "Refrigerated", "Room temperature"]),
            "storage_temperature": f"{random.randint(15, 25)}°C",
            "traceability_code": f"TR-{batch_id[-8:]}",
            "status": "active"
        }
        
        try:
            # Insert product
            product_result = supabase.table('products').insert(product_data).execute()
            
            # Insert blockchain transaction
            tx_data = {
                "batch_id": batch_id,
                "transaction_hash": blockchain_hash,
                "vechain_block": block_number,
                "status": "confirmed",
                "gas_used": product_data["gas_used"],
                "network": "VeChain TestNet",
                "explorer_url": f"https://explore-testnet.vechain.org/transactions/{blockchain_hash}"
            }
            supabase.table('blockchain_transactions').insert(tx_data).execute()
            
            products_created += 1
            print(f"   ✓ [{products_created}/{target_products}] {product_template['name']} - {farmer_name}")
            
        except Exception as e:
            print(f"   ❌ Error creating product: {e}")
    
    print(f"\n✅ Created {products_created} products with blockchain records\n")

async def create_farmer_yields(farmer_ids):
    """Create comprehensive farmer yields data matching their products"""
    print("🌾 CREATING FARMER YIELDS & HARVEST RECORDS...")
    
    current_date = datetime.now()
    yields_created = 0
    
    # Each farmer gets 3-5 yield records for different crops they specialize in
    for farmer_name, farmer_id in farmer_ids.items():
        farmer_data = next((f for f in FARMERS_DATA if f["full_name"] == farmer_name), None)
        if not farmer_data:
            continue
        
        # Get farmer's specialization crops
        specialization_crops = farmer_data["specialization"]
        num_yields = random.randint(3, 5)  # 3-5 yields per farmer
        
        for i in range(num_yields):
            # Select a crop from their specialization
            crop_name = random.choice(specialization_crops)
            
            # Generate harvest date (within last 12 months)
            days_ago = random.randint(30, 365)
            harvest_date = current_date - timedelta(days=days_ago)
            processing_date = harvest_date + timedelta(days=random.randint(1, 5))
            sale_date = processing_date + timedelta(days=random.randint(5, 30))
            
            # Yield amount based on crop type
            yield_amounts = {
                "Turmeric": (500, 2000),
                "Coffee": (300, 1500),
                "Black Pepper": (200, 800),
                "Cardamom": (100, 400),
                "Ginger": (600, 2500),
                "Pineapple": (1000, 5000),
                "Banana": (1500, 6000),
                "Jackfruit": (800, 3000),
                "Tamarind": (400, 1500),
                "Honey": (50, 300),
                "Millets": (300, 1200),
                "Arabica Coffee": (300, 1500)
            }
            
            min_yield, max_yield = yield_amounts.get(crop_name, (100, 1000))
            yield_amount = round(random.uniform(min_yield, max_yield), 2)
            
            # Price per kg based on crop
            price_per_kg = {
                "Turmeric": (80, 150),
                "Coffee": (400, 800),
                "Black Pepper": (500, 900),
                "Cardamom": (1200, 2000),
                "Ginger": (40, 80),
                "Pineapple": (30, 60),
                "Banana": (20, 40),
                "Jackfruit": (25, 50),
                "Tamarind": (60, 120),
                "Honey": (350, 600),
                "Millets": (50, 100),
                "Arabica Coffee": (400, 800)
            }
            
            min_price, max_price = price_per_kg.get(crop_name, (50, 200))
            sale_price = round(random.uniform(min_price, max_price), 2)
            total_revenue = round(yield_amount * sale_price, 2)
            
            # Quality grades
            quality_grades = ["Premium", "Grade A", "Grade A+", "Export Quality", "Standard"]
            
            # Buyers based on crop
            buyers = [
                "Kolli Hills Organic Cooperative",
                "Chennai Export House",
                "Local Market - Namakkal",
                "Organic Store Chain - Chennai",
                "Direct Consumer Sales",
                "Agricultural Marketing Board",
                "Spice Trading Company",
                "Coffee Roasters - Bangalore"
            ]
            
            # Payment methods
            payment_methods = ["Bank Transfer", "Cash", "UPI", "Cooperative Payment"]
            payment_statuses = ["Paid", "Paid", "Paid", "Pending"]  # Mostly paid
            
            # Storage and processing details
            processing_methods = {
                "Turmeric": "Boiled, dried, polished",
                "Coffee": "Pulped, fermented, sun-dried",
                "Black Pepper": "Harvested, dried, cleaned",
                "Cardamom": "Harvested, cured, graded",
                "Ginger": "Washed, dried",
                "Pineapple": "Fresh harvest",
                "Banana": "Fresh harvest",
                "Jackfruit": "Fresh/dried",
                "Tamarind": "De-shelled, cleaned",
                "Honey": "Extracted, filtered",
                "Millets": "Threshed, cleaned"
            }
            
            storage_locations = [
                f"{farmer_data['farm_name']} - On-farm storage",
                "Village Cold Storage Unit",
                "Kolli Hills Cooperative Warehouse",
                "Private Warehouse - Farm premises"
            ]
            
            yield_data = {
                "farmer_id": farmer_id,
                "crop_name": crop_name,
                "yield_amount_kg": yield_amount,
                "yield_month": harvest_date.strftime("%B %Y"),
                "harvest_date": harvest_date.isoformat(),
                
                # Land & Location
                "land_parcel_id": f"KH-{random.randint(1000, 9999)}",
                "land_coordinates": f"{farmer_data['farm_latitude']}, {farmer_data['farm_longitude']}",
                "elevation_m": farmer_data["elevation_m"] + random.randint(-50, 50),
                "soil_type": random.choice(["Red Loamy", "Black Cotton", "Laterite", "Forest Soil"]),
                "microclimate": "Humid tropical with monsoon influence",
                
                # Processing
                "processing_method": processing_methods.get(crop_name, "Traditional processing"),
                "processing_facility": random.choice([farmer_data['farm_name'], "Village Processing Unit", "Cooperative Center"]),
                "processing_date": processing_date.isoformat(),
                "processing_duration_days": random.randint(3, 15),
                
                # Storage
                "storage_location": random.choice(storage_locations),
                "storage_conditions": random.choice(["Cool dry place", "Cold storage", "Ambient storage", "Controlled atmosphere"]),
                "storage_temperature": f"{random.randint(15, 25)}°C",
                "storage_duration_days": random.randint(30, 180),
                
                # Quality
                "quality_grade": random.choice(quality_grades),
                "moisture_content": round(random.uniform(8, 15), 2) if crop_name in ["Turmeric", "Ginger", "Coffee", "Millets"] else None,
                "quality_notes": f"Excellent quality {crop_name} from {harvest_date.strftime('%B %Y')} harvest. Meets export standards.",
                
                # Sales & Economics
                "sale_price_inr": sale_price,
                "sale_price_unit": "kg",
                "buyer_name": random.choice(buyers),
                "buyer_contact": f"+91 {random.randint(7000000000, 9999999999)}",
                "sale_date": sale_date.isoformat(),
                "payment_status": random.choice(payment_statuses),
                "payment_method": random.choice(payment_methods),
                
                # Additional Info
                "notes": f"Harvest from {farmer_data['farm_location']}. Organic cultivation methods used. Total revenue: ₹{total_revenue:,.2f}",
                "photos_urls": [
                    f"/images/yields/{crop_name.lower().replace(' ', '_')}_1.jpg",
                    f"/images/yields/{crop_name.lower().replace(' ', '_')}_2.jpg"
                ]
            }
            
            try:
                supabase.table('farmer_yields').insert(yield_data).execute()
                yields_created += 1
                print(f"   ✓ [{yields_created}] {farmer_name} - {crop_name}: {yield_amount}kg @ ₹{sale_price}/kg")
            except Exception as e:
                print(f"   ❌ Error creating yield for {farmer_name}: {e}")
    
    print(f"\n✅ Created {yields_created} farmer yield records (avg 3-5 per farmer)\n")

async def main():
    """Main execution function"""
    print("="*70)
    print("🏔️  KOLLIHILLS PRODUCTION DATA POPULATION")
    print("="*70)
    print(f"\nDate: {datetime.now().strftime('%B %d, %Y %H:%M:%S')}")
    print(f"Target: 25 farmers, 45 products\n")
    print("="*70)
    
    try:
        # Step 1: Clear existing data
        await clear_existing_data()
        
        # Step 2: Create admin and test users
        admin_users = await create_admin_users()
        
        # Step 3: Create farmers
        farmer_ids = await create_farmers()
        
        # Step 4: Create farmer history
        await create_farmer_history(farmer_ids)
        
        # Step 5: Create products
        await create_products(farmer_ids)
        
        # Step 6: Create farmer yields
        await create_farmer_yields(farmer_ids)
        
        print("="*70)
        print("✅ PRODUCTION DATA POPULATION COMPLETE!")
        print("="*70)
        print("\n📊 SUMMARY:")
        print(f"   • Farmers Created: {len(farmer_ids)}")
        print(f"   • Products Created: ~45 with blockchain records")
        print(f"   • Farmer Yields: ~75-125 harvest records")
        print(f"   • Farmer History: Complete land & timeline data")
        print(f"   • All with complete profiles, yields, and processing details")
        
        print("\n🔐 LOGIN CREDENTIALS:")
        print("\n   👑 ADMIN ACCESS:")
        print("      Email: admin@kollihills.com")
        print("      Password: Admin@2024")
        
        print("\n   🛒 CONSUMER ACCESS:")
        print("      Email: consumer@test.com")
        print("      Password: Consumer@2024")
        
        print("\n   🚚 DISTRIBUTOR ACCESS:")
        print("      Email: distributor@test.com")
        print("      Password: Distributor@2024")
        
        print("\n   �‍🌾 FARMER ACCESS (Default Password: Kolli@2024):")
        print("      saravana.kolli@gmail.com")
        print("      jaikumar.hills@gmail.com")
        print("      rajadurai.farmer@gmail.com")
        print("      (+ 22 more farmers...)")
        
        print("\n" + "="*70)
        
    except Exception as e:
        print(f"\n❌ FATAL ERROR: {e}")
        raise

if __name__ == "__main__":
    asyncio.run(main())
