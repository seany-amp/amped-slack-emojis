# Slack Emoji Vault v2 - Setup Guide

## ⚠️ IMPORTANT: Secure Token Storage

**Secrets should NEVER be hardcoded in `wrangler.jsonc` or any committed file.**

Three secrets are required:
1. `SLACK_WORKSPACE_TOKEN` (Bot User OAuth Token, xoxb-...)
2. `SLACK_NOTIFICATION_CHANNEL` (Channel ID, C...)
3. `SLACK_SIGNING_SECRET` (Signing secret for webhook verification)

## Quick Start

### Prerequisites
- Node.js 18+
- Slack workspace with admin permissions
- Cloudflare account (free tier)

### Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local` in the project root** (this is in `.gitignore`, never committed):
   ```bash
   SLACK_WORKSPACE_TOKEN=xoxb-your-token-here
   SLACK_NOTIFICATION_CHANNEL=C0123456789
   SLACK_SIGNING_SECRET=your-signing-secret
   ```

3. **Run dev server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   ```
   http://localhost:8787
   ```

### Deploy to Cloudflare Workers

1. **Login to Cloudflare:**
   ```bash
   wrangler login
   ```

2. **Set secrets securely on Cloudflare** (one command per secret):
   ```bash
   wrangler secret put SLACK_WORKSPACE_TOKEN
   # Paste: xoxb-...
   
   wrangler secret put SLACK_NOTIFICATION_CHANNEL
   # Paste: C...
   
   wrangler secret put SLACK_SIGNING_SECRET
   # Paste: ...
   ```

3. **Deploy:**
   ```bash
   npm run deploy
   ```

4. **Your app is now live at:**
   ```
   https://slack-emoji-viewer-v2.pages.dev
   ```

---

## Complete Slack App Setup

### 1. Create a Slack App

1. Go to **https://api.slack.com/apps**
2. Click **"Create New App"** → **"From scratch"**
3. **App name:** "Emoji Vault" (or your preference)
4. **Select workspace**
5. Click **"Create App"**

### 2. Request OAuth Scopes

1. Left sidebar: **"OAuth & Permissions"**
2. Scroll to **"Bot Token Scopes"**
3. Click **"Add an OAuth Scope"**
4. Add these three scopes:
   - `admin.emoji:read` (primary emoji list access)
   - `emoji:read` (fallback emoji list access)
   - `chat:write` (send notifications to channels)
5. **Save**

### 3. Install App to Workspace

1. Top of **"OAuth & Permissions"** page
2. Click **"Install to Workspace"**
3. Review permissions
4. Click **"Allow"**

### 4. Get Your Credentials

**A) Bot User OAuth Token**
- Still on **"OAuth & Permissions"** page
- Look for **"Bot User OAuth Token"**
- Click **"Copy"** button
- Format: starts with `xoxb-`
- Save as: `SLACK_WORKSPACE_TOKEN`

**B) Notification Channel ID**
- Open Slack desktop or web
- Right-click the channel where you want emoji notifications
- Select **"Copy channel ID"** (bottom of menu)
- Format: `C` followed by alphanumeric (e.g., `C1234567890`)
- Save as: `SLACK_NOTIFICATION_CHANNEL`

**C) Signing Secret** (for webhook verification)
- In app settings: **"Basic Information"**
- Scroll to **"App Credentials"**
- Find **"Signing Secret"**
- Click **"Show"** to reveal
- Save as: `SLACK_SIGNING_SECRET`

### 5. (Optional) Setup Webhooks for Real-Time Notifications

To receive emoji change notifications in Slack:

1. In app settings: **"Event Subscriptions"**
2. Toggle **"Enable Events"** to ON
3. **Request URL:** `https://slack-emoji-viewer-v2.pages.dev/api/slack/events`
   - For local testing: `http://localhost:8787/api/slack/events`
   - Slack will automatically verify this URL
4. Under **"Subscribe to bot events"**, add:
   - `emoji_changed`
5. **Save**
6. If asked to reinstall app, click **"Reinstall"**

---

## Configuration Files

### `.env.local` (NOT committed - this is your local file)
```
SLACK_WORKSPACE_TOKEN=xoxb-...
SLACK_NOTIFICATION_CHANNEL=C...
SLACK_SIGNING_SECRET=...
```
- Created by you, **never shared**
- File is in `.gitignore`
- Each developer has their own
- Used for local development

### `wrangler.jsonc` (Safe to commit - empty placeholders)
```json
{
  "vars": {
    "SLACK_WORKSPACE_TOKEN": "",
    "SLACK_NOTIFICATION_CHANNEL": "",
    "SLACK_SIGNING_SECRET": ""
  }
}
```
- Has empty placeholders only
- **Safe to commit to git**
- Values come from `.env.local` (dev) or `wrangler secret` (production)

### Production Secrets (encrypted on Cloudflare)
```bash
wrangler secret put KEY
```
- Stored securely on Cloudflare
- Not in any file
- Encrypted
- Automatically injected at runtime

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| No emojis showing | Check `.env.local` has correct `SLACK_WORKSPACE_TOKEN` |
| "Unauthorized" error | Token may be wrong; regenerate in Slack app settings |
| Webhook not working | Verify `SLACK_SIGNING_SECRET` is correct |
| "Install app" message | Go to app settings → "Install to Workspace" |
| Signature validation error | Check signing secret matches Slack app settings |

---

## Security Checklist

✅ `.env.local` is in `.gitignore` (never committed)  
✅ `wrangler.jsonc` has only empty placeholders  
✅ Secrets stored in `.env.local` for local development  
✅ Secrets stored via `wrangler secret` for production  
✅ Signing secret verified for all webhook requests  
✅ No secrets in git history  

---

## Project Structure

```
slack-emoji-viewer-v2/
├── app/
│   ├── routes/
│   │   ├── layout.tsx          # Header, navigation, footer
│   │   ├── home.tsx            # Browse & search page
│   │   ├── favorites.tsx       # Saved emojis
│   │   └── whats-new.tsx       # Recently added emojis
│   ├── app.css                 # Global styles (clean design)
│   └── routes.ts               # Route configuration
├── workers/
│   └── app.ts                  # Backend API & Slack webhook
├── wrangler.jsonc              # Cloudflare Workers config
├── .env.local                  # Your local secrets (not committed)
├── .gitignore                  # Protects .env.local
├── README.md                   # Project overview
├── SETUP.md                    # This file
└── package.json
```

---

## Build Commands

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server (http://localhost:8787)
npm run build    # Production build
npm run deploy   # Deploy to Cloudflare
```

---

## What Each Feature Does

### Browse Page
- View all workspace emojis in a responsive grid
- Search by emoji name in real-time
- Copy emoji URL to clipboard
- Add/remove from favorites with one click
- Pagination (30 emojis per page)

### Favorites Page
- View your saved favorite emojis
- Data persists in localStorage
- Remove favorites with one click

### What's New Page
- See recently added emojis
- "NEW" badge on recent additions
- Sorted by creation date

### Webhook
- Listens for `emoji_changed` events from Slack
- Posts notifications when:
  - New emoji is added (🎉)
  - Emoji is removed (🗑️)
  - Emoji is renamed (✏️)
- Automatically refreshes emoji cache
- Request signature verified for security

---

## Performance

- Build time: ~1 second
- Client CSS: 14.56 kB (3.80 kB gzipped)
- Client JS: ~120 kB gzipped
- Global edge deployment: 50-100ms response times
- Zero cold starts on Cloudflare Workers

---

## Need Help?

- [Slack API Documentation](https://api.slack.com/)
- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [React Router](https://reactrouter.com/)
- [Hono Framework](https://hono.dev/)
