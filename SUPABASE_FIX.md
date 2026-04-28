# RENDER DEPLOYMENT FIX: Supabase Integration

## Problem Solved
Your website was experiencing data loss on every Render redeploy because:
1. **No database integration** — all content was hardcoded in React components
2. **No persistence layer** — each deploy just pulled the same code with hardcoded data
3. **Missing Supabase setup** — no connection to any external data store

## What Was Added

### 1. **Supabase Client Integration**
- Added `@supabase/supabase-js` package for database connectivity
- Created `lib/supabase.ts` — client initialization with environment variables
- Set up `.env.local` and `.env.example` templates

### 2. **Database Schema**
- Created `supabase/schema.sql` with two tables:
  - `projects` — stores portfolio projects (title, tags, image, year)
  - `statements` — stores about section statements with display order
- Includes Row Level Security (RLS) policies for public read access
- Pre-loaded with your existing data

### 3. **API Routes**
- `/api/projects` — fetches all projects from Supabase
- `/api/statements` — fetches all statements from Supabase

### 4. **Dynamic Components**
- **Updated Works component** — now fetches projects from Supabase instead of hardcoded array
- **Updated About component** — now fetches statements from Supabase instead of hardcoded array
- Both components include fallback data if Supabase is not configured

## How to Set Up

### Quick Start (3 steps)

**Step 1: Create Supabase Project**
1. Go to https://supabase.com → Sign up/Log in
2. Click "New Project"
3. Save your **Project URL** and **Anon Key** (from Settings → API)

**Step 2: Run Database Schema**
1. In Supabase Dashboard, go to **SQL Editor**
2. Click **New Query**
3. Copy contents of `supabase/schema.sql` and paste into editor
4. Click **Run**
5. Verify tables and data appear in **Data Editor**

**Step 3: Configure Render Environment**
1. Log into Render Dashboard
2. Go to your service → **Settings**
3. Click **Environment** → **Add Environment Variable**
4. Add these three variables (get values from Supabase):
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key
   SUPABASE_SERVICE_ROLE_KEY = your-service-role-key
   ```
5. **Redeploy** your service

### Verify Setup
After redeploy:
- Projects and statements should load from Supabase
- No more data loss on redeployment
- Data persists between deploys

## How to Edit Content

### Option A: Supabase Dashboard (Easiest)
1. Go to Supabase Dashboard
2. Click **Data Editor**
3. Select `projects` or `statements` table
4. Click "Insert row" or edit existing rows
5. Changes appear live on your Render site within seconds

### Option B: Via SQL
Use the SQL Editor in Supabase:
```sql
-- Add a new project
INSERT INTO projects (title, tags, image, year)
VALUES ('Project Name', ARRAY['Tag1', 'Tag2'], '/image.jpg', '2024');

-- Update a project
UPDATE projects SET tags = ARRAY['NewTag1', 'NewTag2'] WHERE title = 'Project Name';

-- Add a statement
INSERT INTO statements (statement, "order")
VALUES ('Your statement here', 6);
```

## Environment Variables Explained

| Variable | Source | Public? | Usage |
|----------|--------|---------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Settings → Configuration | Yes | API endpoint (safe to expose) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Settings → API | Yes | Client-side authentication (limited permissions by RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Settings → API | **NO** | Backend admin access (keep secret!) |

## File Structure
```
supabase/
├── schema.sql          # Database tables and initial data
└── SETUP.md           # Detailed setup guide

app/api/
├── projects/route.ts   # GET /api/projects
└── statements/route.ts # GET /api/statements

lib/
└── supabase.ts        # Supabase client initialization

components/
├── works.tsx          # Now fetches from /api/projects
└── about.tsx          # Now fetches from /api/statements
```

## Troubleshooting

**Q: Data still resetting on redeploy?**
- ✓ Check all 3 env vars are set in Render
- ✓ Verify SUPABASE_URL format: `https://xxx.supabase.co`
- ✓ Restart Render service after adding env vars
- ✓ Check Supabase dashboard for actual data in tables

**Q: Components showing fallback data?**
- Check browser console for errors
- Verify API routes respond: visit `https://your-site/api/projects`
- Ensure RLS policies are enabled in Supabase

**Q: Environment variables not being used?**
- Render env vars take effect only after **redeploy**
- Not a simple restart — full redeploy required
- Check Render logs: Settings → Logs

**Q: How do I add/edit projects?**
- Fastest: Use Supabase Data Editor
- Or insert SQL via Supabase SQL Editor
- Changes take effect immediately (no redeploy needed)

## Next Steps (Optional)

1. **Admin Panel** — Add a protected `/admin` page for web-based content editing
2. **Authentication** — Require login to edit content in the admin panel
3. **Validation** — Add data validation and error handling to API routes
4. **Images** — Use Supabase Storage for direct file uploads instead of URLs

For more details, see `supabase/SETUP.md`
