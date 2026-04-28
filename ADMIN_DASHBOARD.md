# Admin Dashboard Documentation

## Overview

A comprehensive admin dashboard has been created that allows you to manage and edit **100% of the content** on your portfolio website. All changes can be automatically committed and pushed to GitHub directly from the dashboard.

## Access the Admin Dashboard

The admin dashboard is accessible at: **`/admin`** (or add the admin link in the navbar)

### Authentication
- **Default Password**: `admin123`
- ⚠️ **IMPORTANT**: Change this password in `app/admin/page.tsx` for production use!

## Features

### 1. **Navigation Management**
- Edit navbar logo text
- Manage navigation links (About, Works, Contact, etc.)
- Add/edit social media links (GitHub, LinkedIn, Twitter, etc.)

### 2. **Hero Section**
- Edit top-left section: label, title, subtitle
- Edit center button text
- Edit bottom-right section: label, title, subtitle

### 3. **About Section**
- Edit section label and title
- Manage philosophy statements (add/remove/edit statements in the horizontal scroll)

### 4. **Works Section**
- Edit section label and title
- Manage projects:
  - Project title
  - Project image URL
  - Year
  - Description
  - Technology tags (comma-separated)
  - Add/delete projects

### 5. **Footer Section**
- Edit CTA (Call-to-Action):
  - First text
  - Highlighted text
  - Email address
  - Email subject
- Manage footer links

## Git Operations (Commit & Push)

### Save Changes to Website
1. Edit any content in the dashboard
2. Click **"Save All Changes"** button (bottom-right)
3. Changes are saved to `content.json`

### Commit to Git
1. Enter a commit message in the "Git Operations" section
2. Click **"Commit Changes"** to save to git without pushing
3. Click **"Commit & Push"** to commit and immediately push to GitHub

### Real-time Git Status
- **Branch**: Shows your current git branch
- **Uncommitted Changes Count**: View how many files have unsaved changes
- **Last Commit**: See the most recent commit message
- **Refresh Status**: Keep it updated

## File Structure

```
content.json                    # All editable content stored here
app/admin/page.tsx             # Admin dashboard UI
app/api/content/route.ts       # API for reading/writing content
app/api/git/commit/route.ts    # API for git operations
lib/git.ts                      # Git utilities
hooks/use-content.ts           # React hook to load content
```

## How It Works

### Flow Diagram
```
┌─────────────────────────────────────────────────┐
│     Admin Dashboard (/admin)                     │
│  - Edit all website content                      │
│  - Password protected                            │
└──────────────┬──────────────────────────────────┘
               │
               ▼
        ┌──────────────┐
        │ Save Changes │
        └──────┬───────┘
               │
               ▼
        ┌─────────────────────┐
        │  content.json       │
        │  (Updated)          │
        └──────┬──────────────┘
               │
         ┌─────┴─────┐
         │            │
         ▼            ▼
    ┌────────┐   ┌──────────────┐
    │ Website │   │ Git Commit   │
    │ Shows   │   │ & Push       │
    │Updates  │   │ to GitHub    │
    └────────┘   └──────────────┘
```

### Component Architecture
1. **Admin Dashboard** reads/writes to `content.json`
2. **API Routes** handle file I/O and git operations
3. **useContent Hook** fetches content from `/api/content`
4. **Components** (Hero, About, Works, Footer, Navbar) render content from the hook
5. **Git Integration** commits changes and pushes to GitHub

## Usage Examples

### Editing Hero Section
1. Go to `/admin`
2. Enter password: `admin123`
3. Click "Hero Section" tab
4. Edit the section labels, titles, and subtitles
5. Change button text if needed
6. Click "Save All Changes"

### Adding a New Project
1. Go to `/admin` > "Works Section" tab
2. Scroll to "Projects" section
3. Fill in project details:
   - Title: "My New Project"
   - Image URL: "/path/to/image.jpg"
   - Year: "2025"
   - Description: "Project description"
   - Tags: "React, TypeScript, Next.js"
4. Save changes

### Committing to GitHub
1. Edit any content
2. Click "Save All Changes"
3. In "Git Operations" section, type: `"Update portfolio content"`
4. Click "Commit & Push"
5. Changes automatically pushed to GitHub!

## Security Considerations

### Currently
- Simple password authentication (changeable in code)
- No rate limiting
- File-based storage

### Recommendations for Production
1. **Change the password** in `app/admin/page.tsx`:
   ```typescript
   const ADMIN_PASSWORD = "your-secure-password"
   ```

2. **Add proper authentication**:
   - Use NextAuth.js
   - Integrate with GitHub OAuth
   - Add session tokens

3. **Add rate limiting** to API routes

4. **Add backup system** for content.json

5. **Enable HTTPS only**

6. **Add audit logging** for who changed what and when

## Troubleshooting

### Changes don't show on website
- Make sure to click "Save All Changes" button
- Hard refresh your browser (Ctrl+Shift+R or Cmd+Shift+R)
- Check browser console for errors

### Git commit fails
- Check git status: Refresh Status button
- Ensure git is configured: `git config --global user.email` and `git config --global user.name`
- Check if there are uncommitted changes

### Admin password not working
- Default is `admin123`
- Make sure caps lock is off
- Password is case-sensitive

### Content.json corruption
- Restore from git: `git checkout content.json`
- Or revert last commit: `git revert HEAD`

## Environment Variables

No special environment variables needed for local development. For production with GitHub authentication, you may want to add:

```
NEXT_PUBLIC_GITHUB_REPO_URL=https://github.com/your-username/your-repo
GITHUB_TOKEN=your-github-token (for API operations)
```

## API Endpoints

### GET /api/content
Returns current content.json as JSON

```bash
curl http://localhost:3000/api/content
```

### POST /api/content
Updates content.json with new content

```bash
curl -X POST http://localhost:3000/api/content \
  -H "Content-Type: application/json" \
  -d @content.json
```

### GET /api/git/commit
Returns current git status (branch, changes, last commit)

```bash
curl http://localhost:3000/api/git/commit
```

### POST /api/git/commit
Commits changes with optional push to remote

```bash
curl -X POST http://localhost:3000/api/git/commit \
  -H "Content-Type: application/json" \
  -d '{"message": "Update content", "push": true}'
```

## License

Same as the main project.

## Support

For issues or feature requests, contact the development team.
