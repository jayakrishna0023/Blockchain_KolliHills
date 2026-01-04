# 🚀 Vercel Deployment Guide for KolliHills

This guide explains how to deploy the KolliHills Blockchain application to Vercel.
Since we have migrated to a **Serverless Architecture** (Supabase + React), no Python server is required.

## Prerequisites

1.  **GitHub Repository**: Ensure your code is pushed to GitHub.
2.  **Vercel Account**: Sign up at [vercel.com](https://vercel.com).
3.  **Supabase Project**: You need your Supabase URL and Anon Key.

## Step 1: Prepare Your Project

Your project is already configured for Vercel!
-   `vercel.json`: Handles routing for the Single Page Application (SPA).
-   `vite.config.ts`: Configured to build to the `dist` folder.
-   `package.json`: Contains the correct `build` command.

## Step 2: Import to Vercel

1.  Log in to your Vercel Dashboard.
2.  Click **"Add New..."** -> **"Project"**.
3.  Select your GitHub repository (`Kolli_block` or similar).
4.  Click **"Import"**.

## Step 3: Configure Project Settings

Vercel will auto-detect that this is a **Vite** project.

-   **Framework Preset**: `Vite` (should be auto-selected).
-   **Root Directory**: `./` (default).
-   **Build Command**: `npm run build` (default).
-   **Output Directory**: `dist` (default).

## Step 4: Environment Variables (CRITICAL)

You must add your Supabase credentials so the app can connect to the database.

Expand the **"Environment Variables"** section and add the following:

| Name | Value |
| :--- | :--- |
| `VITE_SUPABASE_URL` | Your Supabase URL (e.g., `https://xyz.supabase.co`) |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase Anon/Public Key |

*Note: You can find these in your Supabase Dashboard under Project Settings -> API.*

## Step 5: Deploy

1.  Click **"Deploy"**.
2.  Wait for the build to complete (usually 1-2 minutes).
3.  Once finished, you will get a live URL (e.g., `https://kollihills-blockchain.vercel.app`).

## Troubleshooting

### "404 Not Found" on Refresh
If you refresh a page like `/login` and get a 404 error, it means the `vercel.json` rewrite rules aren't working.
-   **Fix**: Ensure `vercel.json` is in the root of your repository (it is currently there).

### "Connection Refused" or API Errors
-   **Fix**: Check your Environment Variables in Vercel. Ensure `VITE_SUPABASE_URL` is correct and has no trailing spaces.
-   **Fix**: Ensure you have run the SQL scripts (`FIX_RLS_NOW.sql` and `SETUP_STORAGE_BUCKETS.sql`) in your Supabase Dashboard.

### "Build Failed"
-   **Fix**: Check the build logs in Vercel. If it's a TypeScript error, you might need to set `CI=false` in the Environment Variables to ignore warnings, though fixing the errors is better.
