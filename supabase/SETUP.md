# Supabase Setup Guide

This guide will help you set up Supabase as your database for dynamic content management.

## Step-by-Step Setup

### 1. Create a Supabase Project
1. Visit https://supabase.com and sign up/log in
2. Create a new project
3. Note the **Project URL** and **Anon Key** — you'll need these

### 2. Create Tables
1. In Supabase Dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy and paste the contents of `supabase/schema.sql`
4. Run the query to create tables and insert default data

### 3. Set Environment Variables
Create a `.env.local` file in the root of your project:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Replace the values with your actual Supabase credentials:
- **NEXT_PUBLIC_SUPABASE_URL**: Your project's API URL (from Settings → Configuration)
- **NEXT_PUBLIC_SUPABASE_ANON_KEY**: Your project's Anon Key (from Settings → API)
- **SUPABASE_SERVICE_ROLE_KEY**: Your Service Role Key (from Settings → API) — keep this secret!

### 4. For Render Deployment
1. Log into your Render dashboard
2. Go to your service settings
3. Add **Environment Variables** with the same keys from above
4. Redeploy your service

### 5. Verify Setup
After deployment, the app will:
- Fetch projects from the database (instead of hardcoded data)
- Fetch statements from the database (instead of hardcoded data)
- Fetch global site settings from the database (navbar, hero, headings, marquee, footer)
- Automatically use persisted data across redeployments

## Database Schema

### `projects` table
- `id`: UUID (auto-generated)
- `title`: Project name
- `tags`: Array of technology tags
- `image`: Image URL
- `year`: Year of project
- `created_at`: Auto timestamp
- `updated_at`: Auto timestamp

### `statements` table
- `id`: UUID (auto-generated)
- `statement`: The statement text
- `order`: Display order
- `created_at`: Auto timestamp
- `updated_at`: Auto timestamp

### `site_settings` table
- `id`: Text key (`main`)
- `data`: JSONB payload containing global editable UI content
- `created_at`: Auto timestamp
- `updated_at`: Auto timestamp

## Editing Content

### Option 1: Supabase Dashboard
1. Go to Supabase Dashboard → Data Editor
2. Click on `projects`, `statements`, or `site_settings` table
3. Click "Insert row" or edit existing rows
4. Changes appear immediately on your deployed site

### Option 2: Admin Panel
Open `/admin` on your site and use `ADMIN_SECRET` to update:
- Projects
- Statements
- Global site settings (navbar, hero, section headings, tech marquee, footer)

## Troubleshooting

**Data not showing up?**
- Verify environment variables are set
- Check Supabase database for inserted data
- Look at browser console and Render logs for errors

**CORS errors?**
- Ensure RLS policies allow public read access (they do by default in schema.sql)
- Check Supabase dashboard for policy errors

**Render deployment constantly resets?**
- Make sure all 3 environment variables are set in Render
- Restart the service after adding variables
- Check that Supabase URL is correct (should include https://)
