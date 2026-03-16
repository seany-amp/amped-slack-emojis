# Slack Emoji Vault v2

A modern, clean Slack emoji directory viewer built with Cloudflare Workers, React Router, and Hono.

## Features

✨ **Browse & Search**
- View all workspace emojis in a responsive grid
- Real-time search by emoji name
- Pagination (30 emojis per page)
- Copy emoji URLs to clipboard

⭐ **Favorites**
- Save favorite emojis locally
- Persistent storage (localStorage)
- Dedicated favorites view
- One-click removal

🆕 **What's New**
- See recently added emojis
- "NEW" badge on recent additions
- Sorted by creation date

🔔 **Real-Time Updates**
- Webhook integration with Slack Events API
- Automatic notifications for emoji changes
- Auto-refreshing emoji cache
- Supports add, remove, and rename events

## Architecture

- **Frontend**: React Router + React 19 + Tailwind CSS
- **Backend**: Hono on Cloudflare Workers
- **Hosting**: Cloudflare Workers (free tier)
- **Database**: localStorage for favorites

## Quick Start

### Prerequisites
- Node.js 18+
- Slack workspace with admin permissions
- Cloudflare account (free)

### Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local` with your Slack credentials:**
   ```bash
   SLACK_WORKSPACE_TOKEN=xoxb-...
   SLACK_NOTIFICATION_CHANNEL=C...
   SLACK_SIGNING_SECRET=...
   ```

3. **Run the dev server:**
   ```bash
   npm run dev
   ```

4. **Open browser:**
   ```
   http://localhost:8787
   ```

### Production Deployment

1. **Login to Cloudflare:**
   ```bash
   wrangler login
   ```

2. **Set secrets:**
   ```bash
   wrangler secret put SLACK_WORKSPACE_TOKEN
   wrangler secret put SLACK_NOTIFICATION_CHANNEL
   wrangler secret put SLACK_SIGNING_SECRET
   ```

3. **Deploy:**
   ```bash
   npm run deploy
   ```

## Configuration

See [SETUP.md](./SETUP.md) for complete setup instructions including:
- How to create a Slack app
- OAuth scopes needed
- Webhook Event Subscriptions setup
- Security best practices

## Security

✅ Slack request signature verification (HMAC-SHA256)  
✅ Timestamp validation (prevents replay attacks)  
✅ Secure secret storage (.env.local for dev, wrangler secrets for prod)  
✅ No sensitive data in source code  
✅ CORS configured  

## Build

```bash
npm run build    # Production build
npm run dev      # Development server
npm run deploy   # Deploy to Cloudflare Workers
```

## Project Structure

```
slack-emoji-viewer-v2/
├── app/
│   ├── routes/
│   │   ├── layout.tsx      # Header, nav, footer
│   │   ├── home.tsx        # Browse & search
│   │   ├── favorites.tsx   # Saved emojis
│   │   └── whats-new.tsx   # Recent emojis
│   ├── app.css             # Global styles
│   └── routes.ts           # Route configuration
├── workers/
│   └── app.ts              # Backend API & Slack integration
├── wrangler.jsonc          # Cloudflare Workers config
└── package.json
```

## Slack Scopes

The app requests these OAuth scopes:
- `admin.emoji:read` - Primary emoji list access
- `emoji:read` - Fallback emoji list access
- `chat:write` - Post notifications to channels

## Performance

- Client CSS: 14.56 kB (3.80 kB gzipped)
- Client JS: ~120 kB gzipped
- Global edge deployment: 50-100ms response times
- Zero cold starts on Cloudflare Workers

## Learn More

- [Cloudflare Workers](https://workers.cloudflare.com/)
- [Hono Framework](https://hono.dev/)
- [React Router](https://reactrouter.com/)
- [Slack API](https://api.slack.com/)
