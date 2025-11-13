# 📊 KOLLIHILLS Data Storage Checklist

## ✅ Current Supabase Storage Status

### **Database Tables (PostgreSQL)**
All data is configured to store in Supabase when backend is running:

1. ✅ **products** - Product harvest information with blockchain hashes
2. ✅ **blockchain_transactions** - VeChain transaction records
3. ✅ **qr_codes** - QR code metadata and signatures
4. ✅ **users** - User authentication data
5. ✅ **user_sessions** - Active login sessions
6. ✅ **farmer_profiles** - Farmer biographical and farm data
7. ✅ **farmer_history** - Extended farming history (timeline, yields, inputs, weather)
8. ✅ **farmer_blog_posts** - Farmer-authored data entries/stories
9. ✅ **farmer_yields** - Individual yield records by crop/season
10. ✅ **farmer_reviews** - Consumer reviews for farmers
11. ✅ **system_logs** - System audit trail
12. ✅ **user_activity_log** - User activity tracking

### **Storage Buckets (Supabase Storage)**
All files/media stored in Supabase cloud storage:

1. ✅ **qr-codes** bucket - All QR code PNG images
   - Path format: `qr-codes/{batch_id}.png`
   - Public URLs generated automatically
   
2. ✅ **farmer-blog-media** bucket - All farmer uploaded media
   - Path format: `blog/{farmer_id}/{YYYY}/{MM}/{hash}_{filename}`
   - Supports images, documents, videos
   - Public URLs with permanent storage

## 🔴 localStorage Usage (Fallback Only)

The frontend has localStorage fallbacks **ONLY when backend is unreachable**:

### What triggers localStorage mode:
- Backend server not running (http://localhost:8005 down)
- Network timeout (>7 seconds)
- Supabase connection failure

### Data that falls back to localStorage:
- Farmer data entries (`farmer_data:{farmerId}`)
- Farmer yields (`farmer_yields:{farmerId}`)
- Farmer history (`farmer_history:{farmerId}`)
- Offline mode flag (`fd_offline`)

### ⚠️ **IMPORTANT**: This is a graceful degradation feature only!
When backend is online, **ALL data goes directly to Supabase**.

## ✅ **How to Ensure Everything is in Supabase**

### **Step 1: Verify Supabase Configuration**

Check your `.env` file has correct credentials:

```env
# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-anon-key-here
SUPABASE_SERVICE_KEY=your-service-role-key-here

# VeChain Configuration
VECHAIN_NETWORK=testnet
VECHAIN_PRIVATE_KEY=your-private-key

# AI Configuration (Optional)
GROQ_API_KEY=your-groq-key
GROQ_MODEL=llama-3.1-70b-versatile
```

### **Step 2: Run Database Schema**

Ensure all tables are created in Supabase:

1. Open Supabase Dashboard → SQL Editor
2. Copy contents from `supabase_schema.sql`
3. Execute the entire script
4. Verify tables exist in Table Editor

### **Step 3: Verify Storage Buckets**

In Supabase Dashboard → Storage:

1. ✅ Check `qr-codes` bucket exists (public)
2. ✅ Check `farmer-blog-media` bucket exists (public)
3. Both should have "Public bucket" enabled for direct URL access

### **Step 4: Start the Backend Server**

```powershell
# Activate virtual environment
.\.venv\Scripts\Activate.ps1

# Install dependencies (if not done)
pip install -r requirements.txt

# Start server
python main.py
```

Expected output:
```
🚀 Starting KOLLIHILLS VeChain Blockchain Backend with Supabase...
🔗 VeChain TestNet: Enabled
💰 Wallet: 0x...
🗄️ Database: Supabase PostgreSQL
📦 Storage: Supabase Storage
🌐 Server: http://localhost:8005
```

### **Step 5: Verify Backend Connection**

Open browser to http://localhost:8005/health

Should return:
```json
{
  "status": "healthy",
  "service": "KOLLIHILLS Hill Products Blockchain Backend",
  "database": {
    "status": "healthy",
    "database": "connected",
    "storage": "connected"
  }
}
```

### **Step 6: Test Frontend Connection**

1. Open frontend at http://localhost:3000
2. Login as farmer
3. Create a new data entry in "My Farmer Data"
4. Upload an image
5. Verify in Supabase Dashboard:
   - Table Editor → `farmer_blog_posts` should show new entry
   - Storage → `farmer-blog-media` should show uploaded image

## 🔍 **How to Check if Data is in Supabase**

### **Option 1: Supabase Dashboard**
- Go to your Supabase project
- Click "Table Editor"
- Check each table for records:
  - `products`
  - `farmer_blog_posts`
  - `farmer_yields`
  - `farmer_history`
  - etc.

### **Option 2: SQL Query**
Run in SQL Editor:
```sql
-- Count all records
SELECT 
  'products' as table_name, COUNT(*) as count FROM products
UNION ALL
SELECT 'farmer_blog_posts', COUNT(*) FROM farmer_blog_posts
UNION ALL
SELECT 'farmer_yields', COUNT(*) FROM farmer_yields
UNION ALL
SELECT 'farmer_history', COUNT(*) FROM farmer_history
UNION ALL
SELECT 'qr_codes', COUNT(*) FROM qr_codes;
```

### **Option 3: Check Storage**
- Supabase Dashboard → Storage
- Click on `qr-codes` bucket → should see PNG files
- Click on `farmer-blog-media` bucket → should see uploaded images

## 🚨 **Troubleshooting: Data Not in Supabase**

### **Issue**: Frontend shows "Backend not reachable" banner
**Solution**: Start the Python backend server (Step 4 above)

### **Issue**: Backend fails to start with database error
**Solution**: 
1. Verify `.env` has correct `SUPABASE_URL` and `SUPABASE_SERVICE_KEY`
2. Run database schema again in Supabase SQL Editor
3. Check Supabase project is not paused (free tier pauses after 1 week inactivity)

### **Issue**: Images not uploading
**Solution**:
1. Verify storage buckets exist in Supabase
2. Check bucket policies allow public uploads
3. Restart backend server to reinitialize storage

### **Issue**: localStorage still being used
**Solution**:
1. Clear browser localStorage: `localStorage.clear()` in console
2. Refresh page
3. Verify backend is running with health check
4. Check network tab for API calls to `http://localhost:8005`

## ✅ **Migration from localStorage to Supabase**

If you have data currently in localStorage that needs to be migrated:

### **Step 1: Export localStorage data**
```javascript
// Run in browser console on http://localhost:3000
const farmerData = [];
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  if (key && key.startsWith('farmer_data:')) {
    const farmerId = key.split(':')[1];
    const data = JSON.parse(localStorage.getItem(key));
    farmerData.push({ farmerId, data });
  }
}
console.log(JSON.stringify(farmerData, null, 2));
// Copy output
```

### **Step 2: Import to Supabase**
1. Save exported JSON to file
2. Use Supabase SQL Editor or backend API to import
3. Clear localStorage after verification

## 📋 **Best Practices**

1. ✅ **Always run backend server** when working with the app
2. ✅ **Never rely on localStorage** for permanent storage
3. ✅ **Test backend health** before adding data
4. ✅ **Backup Supabase database** regularly (Project Settings → Database → Backups)
5. ✅ **Monitor storage usage** (free tier has limits)
6. ✅ **Use VET tokens sparingly** (testnet VET for transactions)

## 🎯 **Summary**

### **Current Configuration**: ✅ Production-Ready
- All data paths lead to Supabase (when backend online)
- Images stored in Supabase Storage (permanent URLs)
- localStorage is emergency fallback only
- No data loss when backend is running

### **Your Responsibility**: 
1. **Start backend server** before using app
2. **Verify Supabase connection** periodically
3. **Don't close backend terminal** during data entry

### **Data Persistence Guarantee**:
- ✅ **Products**: Permanent in Supabase
- ✅ **QR Codes**: Permanent in Supabase Storage
- ✅ **Blog Posts**: Permanent in Supabase
- ✅ **Images**: Permanent in Supabase Storage
- ✅ **User Auth**: Permanent in Supabase
- ✅ **Blockchain Hashes**: Permanent in Supabase + VeChain

---

**Last Updated**: November 13, 2025
**System Status**: All data configured for Supabase storage ✅
