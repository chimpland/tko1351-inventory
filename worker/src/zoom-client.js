// zoom-client.js — Zero-dependency Zoom Team Chat Bot crypto & REST API client for Cloudflare Workers

const encoder = new TextEncoder();

async function hmacSha256Hex(secret, message) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  if (aBytes.length !== bBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

export async function computeUrlValidation(plainToken, secretToken) {
  const encryptedToken = await hmacSha256Hex(secretToken, String(plainToken || ''));
  return { plainToken, encryptedToken };
}

export async function verifyZoomRequest(rawBody, headers, env) {
  const secretToken = env.ZOOM_SECRET_TOKEN || '';
  const legacyToken = env.ZOOM_VERIFICATION_TOKEN || '';

  const signature = headers.get('x-zm-signature') || '';
  const timestamp = headers.get('x-zm-request-timestamp') || '';

  if (secretToken && signature && timestamp) {
    // Guard against replay attacks (> 5 minutes skew)
    const tsNum = Number(timestamp);
    const nowSec = Math.floor(Date.now() / 1000);
    if (Number.isFinite(tsNum) && Math.abs(nowSec - tsNum) > 300) {
      return { ok: false, reason: 'stale_timestamp' };
    }
    const expected = `v0=${await hmacSha256Hex(secretToken, `v0:${timestamp}:${rawBody}`)}`;
    if (timingSafeEqualStr(signature, expected)) {
      return { ok: true, mode: 'hmac_v0' };
    }
    return { ok: false, reason: 'invalid_signature' };
  }

  // Fallback for legacy Team Chat Verification Token header if explicitly configured
  const authHeader = headers.get('authorization') || '';
  if (legacyToken && authHeader && timingSafeEqualStr(authHeader, legacyToken)) {
    return { ok: true, mode: 'legacy_token' };
  }

  if (!secretToken && !legacyToken) {
    return { ok: false, reason: 'unconfigured_secret' };
  }
  return { ok: false, reason: 'missing_signature_headers' };
}

let cachedToken = null;
let cachedTokenExpiresAt = 0;

export async function getZoomBotToken(env) {
  const clientId = env.ZOOM_CLIENT_ID || '';
  const clientSecret = env.ZOOM_CLIENT_SECRET || '';
  if (!clientId || !clientSecret) {
    throw new Error('ZOOM_CLIENT_ID and ZOOM_CLIENT_SECRET are not configured');
  }
  const now = Date.now();
  if (cachedToken && now < cachedTokenExpiresAt) {
    return cachedToken;
  }

  const basic = btoa(`${clientId}:${clientSecret}`);
  const res = await fetch('https://zoom.us/oauth/token?grant_type=client_credentials', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(`Zoom OAuth failed (${res.status}): ${data.reason || data.error || JSON.stringify(data)}`);
  }
  const ttlMs = Math.max(60, (Number(data.expires_in) || 3600) - 120) * 1000;
  cachedToken = data.access_token;
  cachedTokenExpiresAt = now + ttlMs;
  return cachedToken;
}

export async function sendZoomChatbotMessage(env, { robotJid, toJid, accountId, userJid, content }) {
  const token = await getZoomBotToken(env);
  const body = {
    robot_jid: robotJid || env.ZOOM_BOT_JID,
    to_jid: toJid,
    account_id: accountId,
    content,
  };
  if (userJid) body.user_jid = userJid;

  const res = await fetch('https://api.zoom.us/v2/im/chat/messages', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Zoom send message failed (${res.status}): ${text}`);
  }
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

export async function sendZoomIncomingWebhook(webhookUrl, verificationToken, cardContent) {
  if (!webhookUrl) throw new Error('Incoming webhook URL is required');
  let url;
  try {
    url = new URL(webhookUrl);
  } catch {
    throw new Error('Invalid Incoming Webhook URL');
  }
  // Zoom's official Incoming Webhook app uses ?format=full for rich head/body cards
  if (url.hostname.endsWith('zoom.us') && !url.searchParams.has('format')) {
    url.searchParams.set('format', 'full');
  }
  const headers = { 'Content-Type': 'application/json' };
  if (verificationToken) headers.Authorization = verificationToken;

  const payload = url.searchParams.get('format') === 'full'
    ? cardContent
    : { text: flattenCardToText(cardContent) };

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`Zoom Incoming Webhook failed (${res.status}): ${text}`);
  }
  return { ok: true, status: res.status, response: text };
}

export function flattenCardToText(card) {
  if (!card) return '';
  const lines = [];
  if (card.head?.text) lines.push(`*${card.head.text}*`);
  if (card.head?.sub_head?.text) lines.push(card.head.sub_head.text);
  for (const item of card.body || []) {
    if (item.type === 'message' && item.text) {
      lines.push(item.text);
    } else if (item.type === 'fields' && Array.isArray(item.items)) {
      for (const f of item.items) {
        lines.push(`${f.key}: ${f.value}`);
      }
    } else if (item.type === 'section' && Array.isArray(item.sections)) {
      for (const s of item.sections) {
        if (s.text) lines.push(s.text);
      }
    }
  }
  return lines.join('\n');
}
