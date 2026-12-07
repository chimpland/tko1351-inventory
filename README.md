# TKO 1351 — Inventory, Team Ops & Zoom Team Chat Bot

Interactive 3D/2D shop inventory (`95` bins / `264` parts / `BAT-01..12` batteries), live Google Sheets sync, and a live **Zoom Team Chat Bot + Team Ops Board** backed by Cloudflare Workers + Cloudflare D1.

- **Live Web App:** https://chimpland.github.io/tko1351-inventory/
- **Live Zoom Bot Server:** https://tko1351-zoom-bot.chimpodoro-party.workers.dev
- **Zoom Bot Endpoint URL:** `https://tko1351-zoom-bot.chimpodoro-party.workers.dev/zoom/bot`
- **Zoom OAuth Redirect URL:** `https://tko1351-zoom-bot.chimpodoro-party.workers.dev/zoom/authorize`

## Structure

- `src/` — Frontend modular source (`data-model.js`, `scene-builder.js`, `ui-widgets.js`, `sheets-sync.js`, `ops-zoom.js`, `official-demo-shell.js`, `official-demo.css`)
- `scripts/build.mjs` — Compiles `src/` into the self-contained GitHub Pages `index.html`
- `scripts/export-catalog.mjs` — Exports the 95-bin shop catalog into `worker/src/inventory-catalog.js`
- `worker/` — Cloudflare Worker + D1 (`tko1351-ops-db`) powering both real Zoom Team Chat webhooks and the dashboard API

## Build & Deploy

```bash
# Rebuild catalog + GitHub Pages bundle
node scripts/export-catalog.mjs
node scripts/build.mjs

# Deploy Cloudflare Worker
cd worker && wrangler deploy
```

## Connecting Real Zoom Team Chat

### Option A — 2-Minute Instant Push (Zoom Official Incoming Webhook App)
1. Install Zoom's official **Incoming Webhook** app from https://marketplace.zoom.us/.
2. In your TKO Zoom Team Chat channel, type `/inc connect TKO-Ops`.
3. Open **Team Ops & Zoom Bot → Connect Zoom** on the dashboard and paste the Endpoint URL + Verification Token to start pushing briefs and alerts immediately.

### Option B — Full Interactive `/tko` Bot (Zoom Marketplace General App)
1. Open https://marketplace.zoom.us/develop/create → create a **General App**.
2. Set **OAuth Redirect URL** to `https://tko1351-zoom-bot.chimpodoro-party.workers.dev/zoom/authorize`.
3. Under **Features → Surface**, enable **Team Chat** and **Team Chat Subscription**:
   - Slash command: `/tko`
   - Bot Endpoint URL: `https://tko1351-zoom-bot.chimpodoro-party.workers.dev/zoom/bot`
4. Set the 4 Zoom secrets on Cloudflare Workers:
   ```bash
   cd worker
   wrangler secret put ZOOM_SECRET_TOKEN
   wrangler secret put ZOOM_CLIENT_ID
   wrangler secret put ZOOM_CLIENT_SECRET
   wrangler secret put ZOOM_BOT_JID
   ```
5. Click **Local Test → Install** in Zoom Marketplace (internal account install — no public Marketplace review required), then type `/tko help` in Zoom Team Chat.
