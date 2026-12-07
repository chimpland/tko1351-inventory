// index.js — TKO 1351 Zoom Team Chat Bot & Central Ops Cloudflare Worker

import {
  ensureSeeded,
  getFullState,
  handleBotCommand,
  handleBotAction,
  stripCardMeta,
  normalizeSubteam,
  subteamLabel,
} from './bot-engine.js';
import { INVENTORY_CATALOG } from './inventory-catalog.js';
import {
  computeUrlValidation,
  verifyZoomRequest,
  sendZoomChatbotMessage,
  sendZoomIncomingWebhook,
} from './zoom-client.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-TKO-User',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

function nowIso() {
  return new Date().toISOString();
}

function shortId(prefix) {
  const num = Math.floor(100 + Math.random() * 900);
  const tail = Date.now().toString(36).slice(-2).toUpperCase();
  return `${prefix}-${num}${tail}`;
}

// In-memory webhook dedupe cache (prevents duplicate mutations on Zoom's 3x retries)
const recentEventKeys = new Map();
function isDuplicateEvent(key) {
  const now = Date.now();
  for (const [k, ts] of recentEventKeys) {
    if (now - ts > 120_000) recentEventKeys.delete(k);
  }
  if (recentEventKeys.has(key)) return true;
  recentEventKeys.set(key, now);
  return false;
}

async function getIncomingWebhookConfig(db, env) {
  if (env.ZOOM_INCOMING_WEBHOOK_URL) {
    return {
      url: env.ZOOM_INCOMING_WEBHOOK_URL,
      token: env.ZOOM_INCOMING_WEBHOOK_TOKEN || '',
      source: 'secret',
    };
  }
  const rows = await db
    .prepare("SELECT key, value FROM settings WHERE key IN ('incoming_webhook_url', 'incoming_webhook_token')")
    .all();
  const map = Object.fromEntries((rows.results || []).map((r) => [r.key, r.value]));
  if (map.incoming_webhook_url) {
    return { url: map.incoming_webhook_url, token: map.incoming_webhook_token || '', source: 'settings' };
  }
  return null;
}

async function maybePushIncomingWebhook(db, env, cardContent, force = false) {
  const cfg = await getIncomingWebhookConfig(db, env);
  if (!cfg) return { pushed: false, reason: 'not_configured' };
  if (!force) {
    const autoRow = await db.prepare("SELECT value FROM settings WHERE key = 'auto_push_zoom'").first();
    if (!autoRow || autoRow.value !== '1') return { pushed: false, reason: 'auto_push_off' };
  }
  try {
    await sendZoomIncomingWebhook(cfg.url, cfg.token, cardContent);
    return { pushed: true };
  } catch (err) {
    return { pushed: false, error: err.message };
  }
}

function buildHealth(request, env, stateConfig = {}) {
  const origin = new URL(request.url).origin;
  const hasBotCreds = Boolean(env.ZOOM_CLIENT_ID && env.ZOOM_CLIENT_SECRET && env.ZOOM_BOT_JID);
  const hasSecretToken = Boolean(env.ZOOM_SECRET_TOKEN || env.ZOOM_VERIFICATION_TOKEN);
  const hasIncoming = Boolean(env.ZOOM_INCOMING_WEBHOOK_URL || stateConfig.incomingWebhookConfigured);
  return {
    ok: true,
    service: 'tko1351-zoom-bot',
    botEndpointUrl: `${origin}/zoom/bot`,
    oauthRedirectUrl: `${origin}/zoom/authorize`,
    catalogSlots: INVENTORY_CATALOG.length,
    zoomBotReady: hasBotCreds && hasSecretToken,
    zoomCredentialsConfigured: hasBotCreds,
    zoomWebhookSecretConfigured: hasSecretToken,
    incomingWebhookConfigured: hasIncoming,
    autoPushZoom: Boolean(stateConfig.autoPushZoom),
    mode: hasBotCreds && hasSecretToken ? 'live_zoom_bot' : hasIncoming ? 'incoming_webhook' : 'sandbox_ready',
  };
}

// ---------------------------------------------------------------- Zoom OAuth Redirect (required by Marketplace General App)
function handleZoomAuthorize(request) {
  const url = new URL(request.url);
  const hasCode = Boolean(url.searchParams.get('code'));
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>TKO 1351 Zoom Bot — Connected</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #eef9fc; color: #0e5a78; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 20px; }
  .card { max-width: 440px; background: #fff; border: 1px solid #b7e2ee; border-radius: 12px; padding: 24px; box-shadow: 0 8px 24px rgba(14,90,120,0.08); }
  h1 { margin: 0 0 8px; font-size: 20px; }
  p { margin: 0 0 14px; font-size: 14px; line-height: 1.5; color: #476c7e; }
  code { background: #eef9fc; padding: 2px 6px; border-radius: 5px; color: #0e5a78; }
  a { display: inline-block; padding: 9px 14px; border-radius: 8px; background: #1c8ea6; color: #fff; text-decoration: none; font-size: 13.5px; }
</style>
</head>
<body>
  <div class="card">
    <h1>TKO 1351 Zoom Bot ${hasCode ? 'Installed' : 'Ready'}</h1>
    <p>${hasCode
      ? 'Zoom Team Chat authorization succeeded. Open any TKO Zoom Team Chat channel and type <code>/tko help</code> or <code>/tko brief</code>.'
      : 'This OAuth redirect URL is active for the TKO 1351 Zoom Team Chat General App.'}</p>
    <a href="https://chimpland.github.io/tko1351-inventory/">Open TKO 1351 Dashboard</a>
  </div>
</body>
</html>`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

// ---------------------------------------------------------------- Real Zoom Team Chat Webhook Handler
async function handleZoomWebhook(request, env, ctx) {
  const rawBody = await request.text();
  let body;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return json({ error: 'Invalid JSON payload' }, 400);
  }

  const event = body.event || '';

  // 1. Zoom Endpoint URL Validation handshake (must respond synchronously with HMAC-SHA256)
  if (event === 'endpoint.url_validation') {
    const plainToken = body.payload?.plainToken;
    if (!plainToken) return json({ error: 'Missing plainToken' }, 400);
    if (!env.ZOOM_SECRET_TOKEN) {
      return json(
        {
          error: 'ZOOM_SECRET_TOKEN is not configured yet. Run: wrangler secret put ZOOM_SECRET_TOKEN',
        },
        503
      );
    }
    const result = await computeUrlValidation(plainToken, env.ZOOM_SECRET_TOKEN);
    return json(result, 200);
  }

  // 2. Verify Zoom webhook authenticity
  const auth = await verifyZoomRequest(rawBody, request.headers, env);
  if (!auth.ok) {
    return json({ error: 'Unauthorized Zoom webhook', reason: auth.reason }, 401);
  }

  // 3. Dedupe Zoom retry deliveries
  const payload = body.payload || {};
  const dedupeKey = `${event}:${body.event_ts || ''}:${payload.messageId || payload.timestamp || payload.cmd || ''}`;
  if (isDuplicateEvent(dedupeKey)) {
    return json({ ok: true, deduped: true }, 200);
  }

  // 4. Acknowledge immediately (<3s rule) and execute DB + Zoom API reply in ctx.waitUntil
  const work = (async () => {
    try {
      if (event === 'bot_notification') {
        const cmdText = payload.cmd || '';
        const cardRes = await handleBotCommand(env.DB, env, cmdText, {
          userName: payload.userName || 'Zoom User',
          channel: payload.channelName || 'Zoom Chat',
          source: 'zoom',
        });
        if (env.ZOOM_CLIENT_ID && env.ZOOM_CLIENT_SECRET && payload.toJid && payload.accountId) {
          await sendZoomChatbotMessage(env, {
            robotJid: payload.robotJid || env.ZOOM_BOT_JID,
            toJid: payload.toJid,
            accountId: payload.accountId,
            userJid: payload.userJid,
            content: stripCardMeta(cardRes),
          });
        }
      } else if (event === 'interactive_message_actions') {
        const actionVal = payload.actionItem?.value || '';
        const cardRes = await handleBotAction(env.DB, env, actionVal, {
          userName: payload.userName || 'Zoom User',
          channel: payload.channelName || 'Zoom Chat',
          source: 'zoom',
        });
        if (env.ZOOM_CLIENT_ID && env.ZOOM_CLIENT_SECRET && payload.toJid && payload.accountId) {
          await sendZoomChatbotMessage(env, {
            robotJid: payload.robotJid || env.ZOOM_BOT_JID,
            toJid: payload.toJid,
            accountId: payload.accountId,
            userJid: payload.userJid,
            content: stripCardMeta(cardRes),
          });
        }
      } else if (event === 'team_chat.app_mention') {
        const obj = payload.object || {};
        const cardRes = await handleBotCommand(env.DB, env, obj.message || 'help', {
          userName: obj.sender_name || obj.sender || 'Zoom User',
          channel: obj.channel_name || 'Zoom Chat',
          source: 'zoom',
        });
        const toJid = obj.to_jid || payload.toJid;
        const accountId = payload.account_id || payload.accountId;
        if (env.ZOOM_CLIENT_ID && env.ZOOM_CLIENT_SECRET && toJid && accountId) {
          await sendZoomChatbotMessage(env, {
            robotJid: env.ZOOM_BOT_JID,
            toJid,
            accountId,
            content: stripCardMeta(cardRes),
          });
        }
      } else if (event === 'bot_installed') {
        await ensureSeeded(env.DB);
        const welcome = await handleBotCommand(env.DB, env, '/tko help', {
          userName: payload.userName || 'Zoom Admin',
          channel: 'Zoom Install',
          source: 'zoom',
        });
        if (env.ZOOM_CLIENT_ID && env.ZOOM_CLIENT_SECRET && payload.userJid && payload.accountId) {
          await sendZoomChatbotMessage(env, {
            robotJid: payload.robotJid || env.ZOOM_BOT_JID,
            toJid: payload.userJid,
            accountId: payload.accountId,
            userJid: payload.userJid,
            content: stripCardMeta(welcome),
          });
        }
      }
    } catch (err) {
      console.error('Zoom async webhook handler error:', err);
    }
  })();

  ctx.waitUntil(work);
  return json({ ok: true, event }, 200);
}

// ---------------------------------------------------------------- Main Fetch Router
export default {
  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    try {
      // Zoom endpoints
      if (path === '/zoom/authorize' && request.method === 'GET') {
        return handleZoomAuthorize(request);
      }
      if ((path === '/zoom/bot' || path === '/zoom/webhook') && request.method === 'POST') {
        return handleZoomWebhook(request, env, ctx);
      }

      // Health & root
      if ((path === '/' || path === '/api/health') && request.method === 'GET') {
        await ensureSeeded(env.DB);
        const setRows = await env.DB
          .prepare("SELECT key, value FROM settings WHERE key IN ('incoming_webhook_url', 'auto_push_zoom')")
          .all();
        const setMap = Object.fromEntries((setRows.results || []).map((r) => [r.key, r.value]));
        return json(
          buildHealth(request, env, {
            incomingWebhookConfigured: Boolean(setMap.incoming_webhook_url),
            autoPushZoom: setMap.auto_push_zoom === '1',
          })
        );
      }

      // Full dashboard state
      if (path === '/api/state' && request.method === 'GET') {
        const state = await getFullState(env.DB);
        return json({ ...state, health: buildHealth(request, env, state.config) });
      }

      // Live Zoom Chat Simulator endpoints (executes exact same bot engine + D1!)
      if (path === '/api/sim/command' && request.method === 'POST') {
        const body = await request.json();
        const card = await handleBotCommand(env.DB, env, body.command || '/tko help', {
          userName: body.userName || 'You',
          channel: body.channel || '#tko-build',
          source: 'sandbox',
        });
        let pushResult = null;
        if (body.pushToZoom) {
          pushResult = await maybePushIncomingWebhook(env.DB, env, stripCardMeta(card), true);
        }
        const state = await getFullState(env.DB);
        return json({ ok: true, card, pushResult, state, health: buildHealth(request, env, state.config) });
      }

      if (path === '/api/sim/action' && request.method === 'POST') {
        const body = await request.json();
        const card = await handleBotAction(env.DB, env, body.value || '', {
          userName: body.userName || 'You',
          channel: body.channel || '#tko-build',
          source: 'sandbox',
        });
        const state = await getFullState(env.DB);
        return json({ ok: true, card, state, health: buildHealth(request, env, state.config) });
      }

      // Objectives CRUD
      if (path === '/api/objectives' && request.method === 'POST') {
        await ensureSeeded(env.DB);
        const b = await request.json();
        const title = String(b.title || '').trim();
        if (!title) return json({ error: 'Title is required' }, 400);
        const subteam = normalizeSubteam(b.subteam, 'mech');
        const status = ['open', 'blocked', 'done'].includes(b.status) ? b.status : 'open';
        const id = shortId('OBJ');
        const ts = nowIso();
        await env.DB
          .prepare(
            `INSERT INTO objectives (id, subteam, title, status, owner, mentor_ask, due_session, slot_ref, created_by, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            subteam,
            title,
            status,
            String(b.owner || '').trim(),
            String(b.mentorAsk || '').trim(),
            String(b.dueSession || '').trim(),
            String(b.slotRef || '').trim(),
            String(b.createdBy || 'Dashboard').trim(),
            ts,
            ts
          )
          .run();

        if (b.pushToZoom || status === 'blocked') {
          ctx.waitUntil(
            maybePushIncomingWebhook(
              env.DB,
              env,
              {
                head: { text: `${status === 'blocked' ? '🔴 Blocker' : '🔵 Objective'} — ${id} (${subteamLabel(subteam)})` },
                body: [{ type: 'message', text: `${title}${b.owner ? ` (${b.owner})` : ''}` }],
              },
              Boolean(b.pushToZoom)
            )
          );
        }
        const state = await getFullState(env.DB);
        return json({ ok: true, id, state });
      }

      const objMatch = path.match(/^\/api\/objectives\/([A-Za-z0-9_-]+)$/);
      if (objMatch) {
        const id = objMatch[1];
        if (request.method === 'PATCH') {
          const b = await request.json();
          const row = await env.DB.prepare('SELECT * FROM objectives WHERE id = ?').bind(id).first();
          if (!row) return json({ error: 'Not found' }, 404);
          const status = ['open', 'blocked', 'done'].includes(b.status) ? b.status : row.status;
          const title = b.title != null ? String(b.title).trim() : row.title;
          const owner = b.owner != null ? String(b.owner).trim() : row.owner;
          const mentorAsk = b.mentorAsk != null ? String(b.mentorAsk).trim() : row.mentor_ask;
          await env.DB
            .prepare('UPDATE objectives SET status = ?, title = ?, owner = ?, mentor_ask = ?, updated_at = ? WHERE id = ?')
            .bind(status, title, owner, mentorAsk, nowIso(), id)
            .run();
          const state = await getFullState(env.DB);
          return json({ ok: true, state });
        }
        if (request.method === 'DELETE') {
          await env.DB.prepare('DELETE FROM objectives WHERE id = ?').bind(id).run();
          const state = await getFullState(env.DB);
          return json({ ok: true, state });
        }
      }

      // Handoffs CRUD
      if (path === '/api/handoffs' && request.method === 'POST') {
        await ensureSeeded(env.DB);
        const b = await request.json();
        const title = String(b.title || '').trim();
        if (!title) return json({ error: 'Title is required' }, 400);
        const fromSub = normalizeSubteam(b.fromSubteam, 'cad');
        const toSub = normalizeSubteam(b.toSubteam, 'mech');
        const id = shortId('HO');
        const ts = nowIso();
        await env.DB
          .prepare(
            `INSERT INTO handoffs (id, from_subteam, to_subteam, title, due_session, status, owner, created_by, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)`
          )
          .bind(id, fromSub, toSub, title, String(b.dueSession || '').trim(), String(b.owner || '').trim(), 'Dashboard', ts, ts)
          .run();
        const state = await getFullState(env.DB);
        return json({ ok: true, id, state });
      }

      const hoMatch = path.match(/^\/api\/handoffs\/([A-Za-z0-9_-]+)$/);
      if (hoMatch) {
        const id = hoMatch[1];
        if (request.method === 'PATCH') {
          const b = await request.json();
          const status = ['pending', 'acked', 'done'].includes(b.status) ? b.status : 'acked';
          await env.DB.prepare('UPDATE handoffs SET status = ?, updated_at = ? WHERE id = ?').bind(status, nowIso(), id).run();
          const state = await getFullState(env.DB);
          return json({ ok: true, state });
        }
        if (request.method === 'DELETE') {
          await env.DB.prepare('DELETE FROM handoffs WHERE id = ?').bind(id).run();
          const state = await getFullState(env.DB);
          return json({ ok: true, state });
        }
      }

      // Decisions CRUD
      if (path === '/api/decisions' && request.method === 'POST') {
        await ensureSeeded(env.DB);
        const b = await request.json();
        const statement = String(b.statement || '').trim();
        if (!statement) return json({ error: 'Decision statement is required' }, 400);
        const subteam = normalizeSubteam(b.subteam, 'mech');
        const id = shortId('DEC');
        await env.DB
          .prepare(
            `INSERT INTO decisions (id, subteam, statement, rationale, artifact_url, decided_by, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(id, subteam, statement, String(b.rationale || '').trim(), String(b.artifactUrl || '').trim(), String(b.decidedBy || 'Team').trim(), nowIso())
          .run();
        const state = await getFullState(env.DB);
        return json({ ok: true, id, state });
      }

      const decMatch = path.match(/^\/api\/decisions\/([A-Za-z0-9_-]+)$/);
      if (decMatch && request.method === 'DELETE') {
        await env.DB.prepare('DELETE FROM decisions WHERE id = ?').bind(decMatch[1]).run();
        const state = await getFullState(env.DB);
        return json({ ok: true, state });
      }

      // Part Needs CRUD
      if (path === '/api/needs' && request.method === 'POST') {
        await ensureSeeded(env.DB);
        const b = await request.json();
        const part = String(b.part || '').trim();
        if (!part) return json({ error: 'Part name is required' }, 400);
        const id = shortId('REQ');
        const ts = nowIso();
        await env.DB
          .prepare(
            `INSERT INTO needs (id, qty, part, slot_ref, url, subteam, status, requested_by, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, 'requested', ?, ?, ?)`
          )
          .bind(
            id,
            String(b.qty || '1').trim(),
            part,
            String(b.slotRef || '').trim(),
            String(b.url || '').trim(),
            normalizeSubteam(b.subteam, 'mech'),
            String(b.requestedBy || 'Team').trim(),
            ts,
            ts
          )
          .run();
        const state = await getFullState(env.DB);
        return json({ ok: true, id, state });
      }

      const needMatch = path.match(/^\/api\/needs\/([A-Za-z0-9_-]+)$/);
      if (needMatch) {
        const id = needMatch[1];
        if (request.method === 'PATCH') {
          const b = await request.json();
          const status = ['requested', 'ordered', 'arrived'].includes(b.status) ? b.status : 'arrived';
          await env.DB.prepare('UPDATE needs SET status = ?, updated_at = ? WHERE id = ?').bind(status, nowIso(), id).run();
          const state = await getFullState(env.DB);
          return json({ ok: true, state });
        }
        if (request.method === 'DELETE') {
          await env.DB.prepare('DELETE FROM needs WHERE id = ?').bind(id).run();
          const state = await getFullState(env.DB);
          return json({ ok: true, state });
        }
      }

      // 15-sec Shop Shift Handoff
      if (path === '/api/shifts' && request.method === 'POST') {
        await ensureSeeded(env.DB);
        const b = await request.json();
        const id = shortId('SHF');
        const subteam = normalizeSubteam(b.subteam, 'mech');
        await env.DB
          .prepare(
            `INSERT INTO shifts (id, subteam, done_text, half_text, hold_text, author, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            subteam,
            String(b.doneText || '').trim(),
            String(b.halfText || '').trim(),
            String(b.holdText || '').trim(),
            String(b.author || 'Shop').trim(),
            nowIso()
          )
          .run();
        if (b.pushToZoom) {
          ctx.waitUntil(
            maybePushIncomingWebhook(
              env.DB,
              env,
              {
                head: { text: `Shift Handoff — ${subteamLabel(subteam)}` },
                body: [
                  {
                    type: 'fields',
                    items: [
                      { key: '✅ Done', value: String(b.doneText || '—'), short: false },
                      { key: '🛠️ Half-Built', value: String(b.halfText || '—'), short: false },
                      { key: "⚠️ Don't Touch Yet", value: String(b.holdText || 'None'), short: false },
                    ],
                  },
                ],
              },
              true
            )
          );
        }
        const state = await getFullState(env.DB);
        return json({ ok: true, id, state });
      }

      // Sync a single slot status/battery override from 3D UI to D1
      const slotMatch = path.match(/^\/api\/slots\/([A-Za-z0-9_-]+)$/);
      if (slotMatch && request.method === 'POST') {
        const slotId = slotMatch[1];
        const b = await request.json();
        const status = ['ok', 'low', 'out', ''].includes(b.status) ? (b.status || '') : '';
        const batteryState = ['ready', 'charging', 'quarantine', ''].includes(b.batteryState) ? (b.batteryState || '') : '';
        await env.DB
          .prepare(
            `INSERT INTO slot_overrides (slot_id, status, battery_state, note, updated_by, updated_at)
             VALUES (?, ?, ?, '', ?, ?)
             ON CONFLICT(slot_id) DO UPDATE SET
               status = CASE WHEN excluded.status != '' THEN excluded.status ELSE slot_overrides.status END,
               battery_state = CASE WHEN excluded.battery_state != '' THEN excluded.battery_state ELSE slot_overrides.battery_state END,
               updated_by = excluded.updated_by,
               updated_at = excluded.updated_at`
          )
          .bind(slotId, status, batteryState, String(b.updatedBy || 'Shop UI'), nowIso())
          .run();
        const state = await getFullState(env.DB);
        return json({ ok: true, state });
      }

      // Configure Zoom Incoming Webhook (Path A — 2-minute live test into real Zoom Team Chat!)
      if (path === '/api/zoom/incoming-webhook' && request.method === 'POST') {
        const b = await request.json();
        const ts = nowIso();
        if (b.clear) {
          await env.DB.batch([
            env.DB.prepare("DELETE FROM settings WHERE key IN ('incoming_webhook_url', 'incoming_webhook_token')"),
            env.DB.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('auto_push_zoom', '0', ?)").bind(ts),
          ]);
        } else {
          const ops = [];
          if (b.url) {
            ops.push(
              env.DB
                .prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('incoming_webhook_url', ?, ?)")
                .bind(String(b.url).trim(), ts)
            );
          }
          if (b.token !== undefined) {
            ops.push(
              env.DB
                .prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('incoming_webhook_token', ?, ?)")
                .bind(String(b.token).trim(), ts)
            );
          }
          if (typeof b.autoPushZoom === 'boolean') {
            ops.push(
              env.DB
                .prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('auto_push_zoom', ?, ?)")
                .bind(b.autoPushZoom ? '1' : '0', ts)
            );
          }
          if (ops.length) await env.DB.batch(ops);
        }
        const state = await getFullState(env.DB);
        return json({ ok: true, state, health: buildHealth(request, env, state.config) });
      }

      // Push a live brief or custom test card out to Zoom Team Chat via Incoming Webhook
      if (path === '/api/zoom/push' && request.method === 'POST') {
        const b = await request.json().catch(() => ({}));
        const command = b.command || '/tko recap';
        const cardRes = await handleBotCommand(env.DB, env, command, {
          userName: b.userName || 'Dashboard Push',
          channel: 'Zoom Incoming Webhook',
          source: 'push',
        });
        const pushRes = await maybePushIncomingWebhook(env.DB, env, stripCardMeta(cardRes), true);
        if (!pushRes.pushed) {
          return json({ ok: false, error: pushRes.error || 'Incoming Webhook is not configured yet.' }, 400);
        }
        const state = await getFullState(env.DB);
        return json({ ok: true, pushRes, state });
      }

      // Clear demo data for fresh season launch
      if (path === '/api/clear-board' && request.method === 'POST') {
        await env.DB.batch([
          env.DB.prepare('DELETE FROM objectives'),
          env.DB.prepare('DELETE FROM handoffs'),
          env.DB.prepare('DELETE FROM decisions'),
          env.DB.prepare('DELETE FROM needs'),
          env.DB.prepare('DELETE FROM shifts'),
          env.DB.prepare('DELETE FROM slot_overrides'),
          env.DB.prepare('DELETE FROM chat_log'),
          env.DB.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES ('seeded', '1', ?)").bind(nowIso()),
        ]);
        const state = await getFullState(env.DB);
        return json({ ok: true, state });
      }

      return json({ error: 'Not found' }, 404);
    } catch (err) {
      return json({ error: err?.message || 'Internal error' }, 500);
    }
  },
};
