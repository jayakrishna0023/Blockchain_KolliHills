# 🚀 Render.com Backend Deployment Guide

## Prerequisites
- ✅ GitHub repository pushed (jayakrishna0023/Blockchain_KolliHills)
- ✅ Supabase project created and running
- ✅ VeChain wallet/keys ready
- ✅ `requirements.txt` file in repository root

---

## Step 1: Create Render Account

1. Go to [https://render.com](https://render.com)
2. Click **"Get Started for Free"**
3. Sign up with GitHub (recommended for easy deployment)
4. Authorize Render to access your repositories

---

## Step 2: Create New Web Service

1. From Render Dashboard, click **"New +"** button
2. Select **"Web Service"**
3. Connect your GitHub repository:
   - Repository: `jayakrishna0023/Blockchain_KolliHills`
   - Click **"Connect"**

---

## Step 3: Configure Web Service

Fill in the following settings:

### Basic Settings
- **Name**: `kolli-backend` (or your preferred name)
- **Region**: Singapore (closest to your location)
- **Branch**: `main`
- **Root Directory**: Leave blank (repository root)
- **Runtime**: `Python 3`

### Build & Deploy Settings
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Instance Settings
- **Instance Type**: 
  - ✅ **Free** (for testing, sleeps after 15 min inactivity)
  - OR **Starter ($7/month)** (always-on, better performance)

---

## Step 4: Add Environment Variables

Click **"Advanced"** → **"Add Environment Variable"**

Add these variables (get values from your Supabase project):

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your-service-role-key
VECHAIN_NODE_URL=https://testnet.vechain.org
VECHAIN_PRIVATE_KEY=your-private-key
VECHAIN_CONTRACT_ADDRESS=your-contract-address
PORT=10000
```

### 🔑 Where to Find Supabase Keys:
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click **Settings** → **API**
4. Copy:
   - `URL` → Use as SUPABASE_URL
   - `service_role` key (secret) → Use as SUPABASE_KEY

---

## Step 5: Deploy

1. Click **"Create Web Service"**
2. Render will:
   - Clone your repository
   - Install dependencies from `requirements.txt`
   - Start your FastAPI server
   - Assign a URL like: `https://kolli-backend.onrender.com`

3. **Wait 2-5 minutes** for initial deployment

---

## Step 6: Verify Backend is Running

### Check Deployment Logs:
- Look for: `INFO: Uvicorn running on http://0.0.0.0:10000`
- Should say: `Application startup complete`

### Test API Endpoint:
Open in browser: `https://kolli-backend.onrender.com/docs`
- Should see FastAPI Swagger documentation
- If you see "Not Found", wait a bit longer

---

## Step 7: Update Frontend API URL

Once backend is deployed and running, update your frontend:

1. Copy your Render backend URL: `https://kolli-backend.onrender.com`

2. Open `src/services/api-simple.ts`

3. Update line 5:
   ```typescript
   // Change from:
   const BASE_URL = 'http://localhost:8005';
   
   // To:
   const BASE_URL = 'https://kolli-backend.onrender.com';
   ```

4. Commit and push:
   ```bash
   git add src/services/api-simple.ts
   git commit -m "Update API URL for production backend"
   git push
   ```

5. Vercel will automatically redeploy your frontend with new URL

---

## Step 8: Configure CORS (if needed)

If frontend can't connect to backend, update `main.py`:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://your-vercel-app.vercel.app",  # Your Vercel URL
        "http://localhost:5173"  # Local development
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

---

## 🎯 Important Notes

### Free Tier Limitations:
- ⚠️ **Sleeps after 15 minutes** of inactivity
- First request after sleep takes 30-60 seconds to wake up
- 750 hours/month free (enough for 24/7 if only one service)

### Upgrading to Paid:
- **$7/month Starter**: Always-on, no sleep
- Better for production with real users

### Monitoring:
- Check logs in Render dashboard
- View metrics and uptime
- Get email alerts on failures

---

## 🐛 Troubleshooting

### "Application failed to start"
- Check logs for error messages
- Verify all environment variables are set
- Ensure `requirements.txt` has all dependencies

### "Port already in use"
- Render automatically assigns PORT
- Make sure start command uses `$PORT` variable

### "Import errors"
- Add missing packages to `requirements.txt`
- Redeploy service

### "Database connection failed"
- Double-check SUPABASE_URL and SUPABASE_KEY
- Verify Supabase project is active

---

## 📊 Cost Summary

| Option | Cost | Uptime | Speed |
|--------|------|--------|-------|
| **Free Tier** | $0/month | Sleeps after 15min | Slower startup |
| **Starter** | $7/month | 24/7 always-on | Fast response |

**Recommendation**: Start with Free tier for testing, upgrade to Starter for production.

---

## ✅ Next Steps After Deployment

1. ✅ Test all API endpoints: `/docs`
2. ✅ Update frontend API URL
3. ✅ Test login flow end-to-end
4. ✅ Test product registration
5. ✅ Test blockchain verification
6. ✅ Monitor logs for errors

---

## 🆘 Need Help?

- Render Docs: [https://render.com/docs](https://render.com/docs)
- Render Support: [https://render.com/support](https://render.com/support)
- FastAPI Docs: [https://fastapi.tiangolo.com](https://fastapi.tiangolo.com)

---

**Your backend URL will be**: `https://kolli-backend.onrender.com` (or similar)

**Copy this URL** and update it in `src/services/api-simple.ts` once deployment completes!
