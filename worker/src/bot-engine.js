// bot-engine.js — TKO 1351 Zoom Team Chat Bot command parser, D1 ops store, and Zoom Card builder

import { INVENTORY_CATALOG } from './inventory-catalog.js';

export const SUBTEAMS = [
  { key: 'mech', label: 'Mech' },
  { key: 'cad', label: 'CAD' },
  { key: 'elec', label: 'Elec' },
  { key: 'sw', label: 'Software' },
  { key: 'drive', label: 'Drive' },
  { key: 'leads', label: 'Leads' },
];

const SUBTEAM_ALIASES = {
  mech: 'mech', mechanical: 'mech', fab: 'mech', fabrication: 'mech', build: 'mech', intake: 'mech', climber: 'mech', elevator: 'mech', shooter: 'mech',
  cad: 'cad', design: 'cad', onshape: 'cad',
  elec: 'elec', electrical: 'elec', wiring: 'elec', controls: 'elec', pneumatics: 'elec',
  sw: 'sw', software: 'sw', code: 'sw', prog: 'sw', programming: 'sw', auto: 'sw', vision: 'sw',
  drive: 'drive', strategy: 'drive', scout: 'drive', scouting: 'drive', pit: 'drive',
  leads: 'leads', lead: 'leads', captains: 'leads', captain: 'leads', ops: 'leads', business: 'leads', all: 'leads',
};

const SUBTEAM_LABELS = Object.fromEntries(SUBTEAMS.map((s) => [s.key, s.label]));

export function normalizeSubteam(raw, fallback = 'mech') {
  if (!raw) return fallback;
  const key = String(raw).toLowerCase().replace(/^[@#]/, '').replace(/[^a-z0-9]/g, '');
  return SUBTEAM_ALIASES[key] || fallback;
}

export function isSubteamToken(raw) {
  if (!raw) return false;
  const key = String(raw).toLowerCase().replace(/^[@#]/, '').replace(/[^a-z0-9]/g, '');
  return Boolean(SUBTEAM_ALIASES[key]);
}

export function subteamLabel(key) {
  return SUBTEAM_LABELS[key] || String(key || 'Team').toUpperCase();
}

function nowIso() {
  return new Date().toISOString();
}

function shortId(prefix) {
  const num = Math.floor(100 + Math.random() * 900);
  const tail = Date.now().toString(36).slice(-2).toUpperCase();
  return `${prefix}-${num}${tail}`;
}

export function getSiteUrl(env) {
  return (env && env.SITE_URL) || 'https://chimpland.github.io/tko1351-inventory/';
}

function slotDeepLink(env, slotId) {
  const base = getSiteUrl(env).replace(/\/?$/, '/');
  return `${base}?slot=${encodeURIComponent(slotId)}`;
}

// ---------------------------------------------------------------- Seed starter TKO data (first boot only)
export async function ensureSeeded(db) {
  const row = await db.prepare("SELECT value FROM settings WHERE key = 'seeded'").first();
  if (row) return;
  const ts = nowIso();
  const batch = [
    db.prepare(
      `INSERT OR IGNORE INTO objectives (id, subteam, title, status, owner, mentor_ask, due_session, slot_ref, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind('OBJ-101', 'cad', 'Freeze intake side-plate DXF for router', 'open', '@maya', 'Mech mentor check on belt tensioner clearance', 'Thu Shop', 'LMB-SHEET', 'Seed', ts, ts),
    db.prepare(
      `INSERT OR IGNORE INTO objectives (id, subteam, title, status, owner, mentor_ask, due_session, slot_ref, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind('OBJ-102', 'elec', 'Crimp & test CAN IDs 11-14 on elevator carriage', 'blocked', '@devon', '', 'Thu Shop', 'EL-1B', 'Seed', ts, ts),
    db.prepare(
      `INSERT OR IGNORE INTO objectives (id, subteam, title, status, owner, mentor_ask, due_session, slot_ref, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind('OBJ-103', 'sw', 'Tune swerve heading PID & verify Limelight pose', 'open', '@alex', '', 'Sat Standup', 'BAT-01', 'Seed', ts, ts),
    db.prepare(
      `INSERT OR IGNORE INTO handoffs (id, from_subteam, to_subteam, title, due_session, status, owner, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind('HO-201', 'cad', 'mech', 'Release Rev-4 intake gusset DXF to CNC queue', 'Thu 3:30 PM', 'pending', '@maya', 'Seed', ts, ts),
    db.prepare(
      `INSERT OR IGNORE INTO handoffs (id, from_subteam, to_subteam, title, due_session, status, owner, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind('HO-202', 'elec', 'sw', 'Power bus + CANivore loop verified for auto tuning', 'Sat 10:00 AM', 'pending', '@devon', 'Seed', ts, ts),
    db.prepare(
      `INSERT OR IGNORE INTO decisions (id, subteam, statement, rationale, artifact_url, decided_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind('DEC-301', 'mech', 'Switched intake rollers to 2" compliant flex wheels', 'Rigid rollers jammed on off-angle coral/game-piece pickup during bench tests.', '', '@maya', ts),
    db.prepare(
      `INSERT OR IGNORE INTO decisions (id, subteam, statement, rationale, artifact_url, decided_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind('DEC-302', 'sw', 'Standardized all drivetrain + elevator encoders on CANivore bus', 'Reduced roboRIO CAN utilization from 78% to 31% under load.', '', '@alex', ts),
    db.prepare(
      `INSERT OR IGNORE INTO shifts (id, subteam, done_text, half_text, hold_text, author, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind('SHF-401', 'mech', 'FL & RL swerve modules bolted + Loctited', 'Intake roller shaft cut; awaiting spacers', 'Do NOT drive chassis — FR CAN wire unclipped', '@maya', ts),
    db.prepare(
      `INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES ('seeded', '1', ?)`
    ).bind(ts),
  ];
  await db.batch(batch);
}

// ---------------------------------------------------------------- Live Inventory View (Catalog + D1 overrides)
export async function getInventoryWithOverrides(db) {
  const { results: overrides = [] } = await db.prepare('SELECT * FROM slot_overrides').all();
  const map = new Map(overrides.map((o) => [o.slot_id, o]));

  return INVENTORY_CATALOG.map((slot) => {
    const ov = map.get(slot.id);
    if (!ov) return slot;
    const next = { ...slot };
    if (next.battery && ov.battery_state) {
      next.battery = { ...next.battery, state: ov.battery_state };
    }
    if (ov.status) {
      next.overrideStatus = ov.status;
      next.items = (slot.items || []).map((it, idx) =>
        idx === 0 ? { ...it, status: ov.status, qty: ov.status === 'out' ? 0 : ov.status === 'low' ? Math.max(1, (it.min || 2) - 1) : Math.max(it.qty || 10, (it.min || 1) * 2) } : it
      );
    }
    return next;
  });
}

function getSlotStatus(slot) {
  if (slot.battery) return slot.battery.state || 'ready';
  if (slot.overrideStatus) return slot.overrideStatus;
  let worst = 'ok';
  for (const it of slot.items || []) {
    const st = it.status || ((it.qty ?? 0) <= 0 ? 'out' : (it.qty ?? 0) < (it.min ?? 1) ? 'low' : 'ok');
    if (st === 'out') return 'out';
    if (st === 'low') worst = 'low';
  }
  return worst;
}

export function searchCatalog(slots, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const scored = [];
  for (const s of slots) {
    const hayId = s.id.toLowerCase();
    const hayTitle = `${s.title} ${s.label} ${s.fixture} ${s.breadcrumb}`.toLowerCase();
    const hayAliases = (s.aliases || []).join(' ').toLowerCase();
    const hayItems = (s.items || []).map((i) => `${i.name} ${i.sku} ${i.vendor}`).join(' ').toLowerCase();
    const full = `${hayId} ${hayTitle} ${hayAliases} ${hayItems}`;

    let score = 0;
    let allMatch = true;
    for (const t of terms) {
      if (hayId === t) score += 120;
      else if (hayId.includes(t)) score += 60;
      else if (hayTitle.includes(t)) score += 35;
      else if (hayAliases.includes(t)) score += 30;
      else if (hayItems.includes(t)) score += 25;
      else {
        allMatch = false;
        break;
      }
    }
    if (allMatch && score > 0) scored.push({ slot: s, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((x) => x.slot);
}

// ---------------------------------------------------------------- Zoom Card helpers
function makeCard(title, subtitle, bodyItems, meta = {}) {
  const content = {
    head: subtitle
      ? { text: title, sub_head: { text: subtitle } }
      : { text: title },
    body: bodyItems,
  };
  return { content, meta };
}

export function stripCardMeta(cardResult) {
  return cardResult.content || cardResult;
}

function formatStatusIcon(status) {
  if (status === 'done') return '✅';
  if (status === 'blocked') return '🔴';
  if (status === 'acked') return '👀';
  if (status === 'pending') return '⏳';
  if (status === 'arrived') return '📦';
  return '🔵';
}

// ---------------------------------------------------------------- Full State Snapshot (for Dashboard UI)
export async function getFullState(db) {
  await ensureSeeded(db);
  const [objRes, hoRes, decRes, needRes, shiftRes, ovRes, logRes, setRes] = await Promise.all([
    db.prepare('SELECT * FROM objectives ORDER BY CASE status WHEN "blocked" THEN 0 WHEN "open" THEN 1 ELSE 2 END, updated_at DESC').all(),
    db.prepare('SELECT * FROM handoffs ORDER BY CASE status WHEN "pending" THEN 0 WHEN "acked" THEN 1 ELSE 2 END, updated_at DESC').all(),
    db.prepare('SELECT * FROM decisions ORDER BY created_at DESC LIMIT 40').all(),
    db.prepare('SELECT * FROM needs ORDER BY CASE status WHEN "requested" THEN 0 WHEN "ordered" THEN 1 ELSE 2 END, updated_at DESC').all(),
    db.prepare('SELECT * FROM shifts ORDER BY created_at DESC LIMIT 12').all(),
    db.prepare('SELECT * FROM slot_overrides').all(),
    db.prepare('SELECT * FROM chat_log ORDER BY id DESC LIMIT 30').all(),
    db.prepare("SELECT key, value FROM settings WHERE key IN ('incoming_webhook_url', 'auto_push_zoom', 'sheet_url')").all(),
  ]);

  const settingsMap = Object.fromEntries((setRes.results || []).map((r) => [r.key, r.value]));
  const chatLog = (logRes.results || []).reverse().map((r) => {
    let parsed = null;
    try { parsed = JSON.parse(r.card_json); } catch {}
    return {
      id: r.id,
      source: r.source,
      channel: r.channel,
      userName: r.user_name,
      commandText: r.command_text,
      card: parsed,
      createdAt: r.created_at,
    };
  });

  return {
    objectives: objRes.results || [],
    handoffs: hoRes.results || [],
    decisions: decRes.results || [],
    needs: needRes.results || [],
    shifts: shiftRes.results || [],
    slotOverrides: ovRes.results || [],
    chatLog,
    config: {
      incomingWebhookConfigured: Boolean(settingsMap.incoming_webhook_url),
      autoPushZoom: settingsMap.auto_push_zoom === '1',
      sheetUrl: settingsMap.sheet_url || '',
    },
  };
}

// ---------------------------------------------------------------- Command Handlers
async function cmdHelp(env) {
  return makeCard(
    'TKO 1351 — Zoom Team Chat Bot',
    'Meeting-to-meeting ops + live shop inventory in one command',
    [
      {
        type: 'fields',
        items: [
          { key: '/tko brief [subteam]', value: '60-sec walk-in brief: goals, blockers, handoffs, shop status', short: false },
          { key: '/tko goal <subteam> <task> [@owner]', value: 'Add build objective (WIP cap: 3/subteam)', short: false },
          { key: '/tko handoff <from->to> <item> [by ...]', value: 'Track cross-subteam dependency & notify lead', short: false },
          { key: '/tko decide <subteam> <call> — <why>', value: 'Log permanent decision to Engineering Pit Binder', short: false },
          { key: '/tko block <subteam> <reason>', value: 'Light up a red blocker on the Ops Board', short: false },
          { key: '/tko stock <part>', value: 'Search all 95 bins + 3D corridor link + reorder button', short: false },
          { key: '/tko bat [BAT-01 ready|charging|quarantine]', value: 'Check or update BAT-01..12 readiness', short: false },
          { key: '/tko need <qty> <part> [url]', value: 'Add part request to Orders/Deliveries queue', short: false },
          { key: '/tko shift <subteam> done | half | hold', value: 'Log 3-line shift handoff (Done / Half-Built / Don\'t Touch)', short: false },
          { key: '/tko done <ID> · /tko lowstock · /tko recap', value: 'Close items, check low bins, or build carryover recap', short: false },
        ],
      },
      {
        type: 'actions',
        items: [
          { text: 'Walk-in Brief', value: 'cmd:brief', style: 'Primary' },
          { text: 'Low Stock', value: 'cmd:lowstock', style: 'Default' },
          { text: 'Batteries', value: 'cmd:bat', style: 'Default' },
          { text: 'Standup Recap', value: 'cmd:recap', style: 'Default' },
        ],
      },
    ],
    { linkUrl: getSiteUrl(env) }
  );
}

async function cmdBrief(db, env, rawSubteam) {
  const filterSub = rawSubteam && isSubteamToken(rawSubteam) ? normalizeSubteam(rawSubteam) : null;
  const objs = filterSub
    ? (await db.prepare("SELECT * FROM objectives WHERE subteam = ? AND status != 'done' ORDER BY CASE status WHEN 'blocked' THEN 0 ELSE 1 END, updated_at DESC").bind(filterSub).all()).results || []
    : (await db.prepare("SELECT * FROM objectives WHERE status != 'done' ORDER BY CASE status WHEN 'blocked' THEN 0 ELSE 1 END, updated_at DESC LIMIT 8").all()).results || [];

  const handoffs = filterSub
    ? (await db.prepare("SELECT * FROM handoffs WHERE (from_subteam = ? OR to_subteam = ?) AND status != 'done' ORDER BY updated_at DESC LIMIT 5").bind(filterSub, filterSub).all()).results || []
    : (await db.prepare("SELECT * FROM handoffs WHERE status != 'done' ORDER BY updated_at DESC LIMIT 5").all()).results || [];

  const latestShift = filterSub
    ? await db.prepare('SELECT * FROM shifts WHERE subteam = ? ORDER BY created_at DESC LIMIT 1').bind(filterSub).first()
    : await db.prepare('SELECT * FROM shifts ORDER BY created_at DESC LIMIT 1').first();

  const slots = await getInventoryWithOverrides(db);
  const lowCount = slots.filter((s) => !s.battery && ['low', 'out'].includes(getSlotStatus(s))).length;
  const bats = slots.filter((s) => s.battery);
  const readyBats = bats.filter((b) => b.battery.state === 'ready').length;
  const chargingBats = bats.filter((b) => b.battery.state === 'charging').length;
  const quarBats = bats.filter((b) => b.battery.state === 'quarantine').length;

  const body = [];
  const objLines = objs.length
    ? objs.map((o) => `${formatStatusIcon(o.status)} [${o.id}] ${subteamLabel(o.subteam)}: ${o.title}${o.owner ? ` (${o.owner})` : ''}${o.mentor_ask ? ` — Mentor ask: ${o.mentor_ask}` : ''}`).join('\n')
    : 'All clear — no open objectives.';
  body.push({ type: 'message', text: `*Active Objectives (${objs.length}${filterSub ? '/3 WIP' : ''})*\n${objLines}` });

  if (handoffs.length) {
    const hoLines = handoffs
      .map((h) => `${formatStatusIcon(h.status)} [${h.id}] ${subteamLabel(h.from_subteam)} → ${subteamLabel(h.to_subteam)}: ${h.title}${h.due_session ? ` (${h.due_session})` : ''}`)
      .join('\n');
    body.push({ type: 'message', text: `*Cross-Subteam Handoffs*\n${hoLines}` });
  }

  if (latestShift) {
    body.push({
      type: 'fields',
      items: [
        { key: `Last Shift (${subteamLabel(latestShift.subteam)}) — Done`, value: latestShift.done_text || '—', short: false },
        { key: 'Half-Built', value: latestShift.half_text || '—', short: true },
        { key: "Don't Touch Yet", value: latestShift.hold_text || '—', short: true },
      ],
    });
  }

  body.push({
    type: 'fields',
    items: [
      { key: 'Shop Batteries', value: `${readyBats} Ready · ${chargingBats} Charging · ${quarBats} Quarantine`, short: true },
      { key: 'Low / Out Bins', value: `${lowCount} bins need attention`, short: true },
    ],
  });

  const actionItems = [];
  if (objs[0]) actionItems.push({ text: `Done ${objs[0].id}`, value: `obj_done:${objs[0].id}`, style: 'Primary' });
  if (handoffs[0] && handoffs[0].status === 'pending') {
    actionItems.push({ text: `Ack ${handoffs[0].id}`, value: `ho_ack:${handoffs[0].id}`, style: 'Default' });
  }
  actionItems.push({ text: 'Low Stock', value: 'cmd:lowstock', style: 'Default' });
  actionItems.push({ text: 'Batteries', value: 'cmd:bat', style: 'Default' });

  body.push({ type: 'actions', items: actionItems.slice(0, 4) });

  return makeCard(
    filterSub ? `TKO 1351 — ${subteamLabel(filterSub)} Walk-In Brief` : 'TKO 1351 — Team Walk-In Brief',
    `60-second continuity check · ${getSiteUrl(env)}`,
    body,
    { slotIds: objs.map((o) => o.slot_ref).filter(Boolean) }
  );
}

async function cmdGoal(db, env, args, userName) {
  const tokens = args.trim().split(/\s+/).filter(Boolean);
  if (tokens.length < 2) {
    return makeCard('Usage: /tko goal', 'Example: /tko goal mech mount intake rollers @maya', [
      { type: 'message', text: 'Specify a subteam (mech, cad, elec, sw, drive, leads) and the objective text.' },
    ]);
  }
  const subteam = isSubteamToken(tokens[0]) ? normalizeSubteam(tokens.shift()) : 'mech';
  let owner = '';
  const kept = [];
  for (const t of tokens) {
    if (t.startsWith('@') && !owner) owner = t;
    else kept.push(t);
  }
  const title = kept.join(' ').trim();
  if (!title) {
    return makeCard('Missing objective text', 'Example: /tko goal cad freeze elevator gussets @maya', []);
  }

  const openCountRow = await db
    .prepare("SELECT COUNT(*) as cnt FROM objectives WHERE subteam = ? AND status != 'done'")
    .bind(subteam)
    .first();
  const currentCount = Number(openCountRow?.cnt || 0);

  const id = shortId('OBJ');
  const ts = nowIso();
  await db
    .prepare(
      `INSERT INTO objectives (id, subteam, title, status, owner, mentor_ask, due_session, slot_ref, created_by, created_at, updated_at)
       VALUES (?, ?, ?, 'open', ?, '', '', '', ?, ?, ?)`
    )
    .bind(id, subteam, title, owner || userName || '', userName || 'Zoom', ts, ts)
    .run();

  const wipWarning = currentCount >= 3
    ? `\n⚠️ WIP check: ${subteamLabel(subteam)} now has ${currentCount + 1}/3 active goals — close or archive a stale one before adding more.`
    : '';

  return makeCard(
    `Objective Added — ${id}`,
    `${subteamLabel(subteam)} · ${currentCount + 1}/3 active WIP`,
    [
      { type: 'message', text: `🔵 *${title}*${owner ? ` (${owner})` : ''}${wipWarning}` },
      {
        type: 'actions',
        items: [
          { text: 'Mark Done', value: `obj_done:${id}`, style: 'Primary' },
          { text: 'Flag Blocked', value: `obj_block:${id}`, style: 'Danger' },
          { text: `${subteamLabel(subteam)} Brief`, value: `cmd:brief ${subteam}`, style: 'Default' },
        ],
      },
    ]
  );
}

async function cmdBlock(db, args, userName) {
  const trimmed = args.trim();
  if (!trimmed) {
    return makeCard('Usage: /tko block', 'Example: /tko block climber waiting on 1/4" polycarb', []);
  }
  const tokens = trimmed.split(/\s+/);
  // Allow blocking an existing OBJ-xxx ID directly
  if (/^OBJ-/i.test(tokens[0])) {
    const id = tokens[0].toUpperCase();
    const existing = await db.prepare('SELECT * FROM objectives WHERE id = ?').bind(id).first();
    if (!existing) {
      return makeCard('Objective not found', `No objective matching ${id}`, []);
    }
    const note = tokens.slice(1).join(' ').trim();
    const nextTitle = note ? `${existing.title} [Blocked: ${note}]` : existing.title;
    await db
      .prepare("UPDATE objectives SET status = 'blocked', title = ?, updated_at = ? WHERE id = ?")
      .bind(nextTitle, nowIso(), id)
      .run();
    return makeCard(
      `🔴 Blocker Flagged — ${id}`,
      `${subteamLabel(existing.subteam)} · Lit up on Shop Board`,
      [
        { type: 'message', text: nextTitle },
        {
          type: 'actions',
          items: [
            { text: 'Unblock', value: `obj_open:${id}`, style: 'Default' },
            { text: 'Mark Done', value: `obj_done:${id}`, style: 'Primary' },
          ],
        },
      ]
    );
  }

  const subteam = isSubteamToken(tokens[0]) ? normalizeSubteam(tokens.shift()) : 'mech';
  const reason = tokens.join(' ').trim() || trimmed;
  const id = shortId('OBJ');
  const ts = nowIso();
  await db
    .prepare(
      `INSERT INTO objectives (id, subteam, title, status, owner, mentor_ask, due_session, slot_ref, created_by, created_at, updated_at)
       VALUES (?, ?, ?, 'blocked', ?, '', '', '', ?, ?, ?)`
    )
    .bind(id, subteam, reason, userName || '', userName || 'Zoom', ts, ts)
    .run();

  return makeCard(
    `🔴 Blocker Logged — ${id}`,
    `${subteamLabel(subteam)} · Pinned red on TKO Ops Board`,
    [
      { type: 'message', text: `*Blocked:* ${reason}` },
      {
        type: 'actions',
        items: [
          { text: 'Unblock', value: `obj_open:${id}`, style: 'Default' },
          { text: 'Mark Done', value: `obj_done:${id}`, style: 'Primary' },
        ],
      },
    ]
  );
}

async function cmdDone(db, args) {
  const id = args.trim().split(/\s+/)[0]?.toUpperCase() || '';
  if (!id) {
    return makeCard('Usage: /tko done <ID>', 'Example: /tko done OBJ-101 or /tko done HO-201', []);
  }
  const ts = nowIso();
  if (id.startsWith('OBJ-')) {
    const row = await db.prepare('SELECT * FROM objectives WHERE id = ?').bind(id).first();
    if (!row) return makeCard('Not found', `No objective with ID ${id}`, []);
    await db.prepare("UPDATE objectives SET status = 'done', updated_at = ? WHERE id = ?").bind(ts, id).run();
    return makeCard(`✅ Completed — ${id}`, subteamLabel(row.subteam), [
      { type: 'message', text: `Closed objective: *${row.title}*` },
      { type: 'actions', items: [{ text: 'Reopen', value: `obj_open:${id}`, style: 'Default' }, { text: 'Team Brief', value: 'cmd:brief', style: 'Primary' }] },
    ]);
  }
  if (id.startsWith('HO-')) {
    const row = await db.prepare('SELECT * FROM handoffs WHERE id = ?').bind(id).first();
    if (!row) return makeCard('Not found', `No handoff with ID ${id}`, []);
    await db.prepare("UPDATE handoffs SET status = 'done', updated_at = ? WHERE id = ?").bind(ts, id).run();
    return makeCard(`✅ Handoff Complete — ${id}`, `${subteamLabel(row.from_subteam)} → ${subteamLabel(row.to_subteam)}`, [
      { type: 'message', text: `*${row.title}* marked complete.` },
    ]);
  }
  if (id.startsWith('REQ-')) {
    const row = await db.prepare('SELECT * FROM needs WHERE id = ?').bind(id).first();
    if (!row) return makeCard('Not found', `No part request with ID ${id}`, []);
    await db.prepare("UPDATE needs SET status = 'arrived', updated_at = ? WHERE id = ?").bind(ts, id).run();
    return makeCard(`📦 Part Request Arrived — ${id}`, `${row.qty}× ${row.part}`, [
      { type: 'message', text: `Marked arrived on the TKO dashboard.` },
    ]);
  }
  return makeCard('Unrecognized ID', 'Use an ID like OBJ-101, HO-201, or REQ-101.', []);
}

async function cmdHandoff(db, args, userName) {
  const raw = args.trim();
  // Match "cad->mech ..." or "cad -> mech ..." or "cad to mech ..."
  const arrowMatch = raw.match(/^([a-z]+)\s*(?:->|→|=>|to)\s*([a-z]+)\s+(.+)$/i);
  if (!arrowMatch) {
    return makeCard('Usage: /tko handoff', 'Example: /tko handoff elec->sw CAN IDs 11-14 by Thu 4pm', []);
  }
  const fromSub = normalizeSubteam(arrowMatch[1], 'cad');
  const toSub = normalizeSubteam(arrowMatch[2], 'mech');
  let rest = arrowMatch[3].trim();
  let due = '';
  const byMatch = rest.match(/\s+by\s+(.+)$/i);
  if (byMatch) {
    due = byMatch[1].trim();
    rest = rest.slice(0, byMatch.index).trim();
  }
  const id = shortId('HO');
  const ts = nowIso();
  await db
    .prepare(
      `INSERT INTO handoffs (id, from_subteam, to_subteam, title, due_session, status, owner, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)`
    )
    .bind(id, fromSub, toSub, rest, due, userName || '', userName || 'Zoom', ts, ts)
    .run();

  return makeCard(
    `Handoff Created — ${id}`,
    `${subteamLabel(fromSub)} → ${subteamLabel(toSub)}${due ? ` · Due ${due}` : ''}`,
    [
      { type: 'message', text: `⏳ *${rest}*` },
      {
        type: 'actions',
        items: [
          { text: 'Acknowledge', value: `ho_ack:${id}`, style: 'Default' },
          { text: 'Mark Done', value: `ho_done:${id}`, style: 'Primary' },
        ],
      },
    ]
  );
}

async function cmdDecide(db, args, userName) {
  const raw = args.trim();
  const tokens = raw.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) {
    return makeCard('Usage: /tko decide', 'Example: /tko decide intake 2" flex wheels — rigid jammed off-angle', []);
  }
  const subteam = isSubteamToken(tokens[0]) ? normalizeSubteam(tokens.shift()) : 'mech';
  const rest = tokens.join(' ');
  let statement = rest;
  let rationale = '';
  const sep = rest.match(/\s+(?:—|--|-|\||because)\s+/i);
  if (sep) {
    statement = rest.slice(0, sep.index).trim();
    rationale = rest.slice(sep.index + sep[0].length).trim();
  }
  const id = shortId('DEC');
  const ts = nowIso();
  await db
    .prepare(
      `INSERT INTO decisions (id, subteam, statement, rationale, artifact_url, decided_by, created_at)
       VALUES (?, ?, ?, ?, '', ?, ?)`
    )
    .bind(id, subteam, statement, rationale, userName || 'Zoom', ts)
    .run();

  return makeCard(
    `Decision Locked — ${id}`,
    `${subteamLabel(subteam)} · Saved to Engineering Pit Binder`,
    [
      {
        type: 'fields',
        items: [
          { key: 'Decision', value: statement, short: false },
          { key: 'Why / Tradeoff', value: rationale || 'Logged via Zoom Team Chat', short: false },
          { key: 'Logged by', value: userName || 'Team', short: true },
        ],
      },
    ]
  );
}

async function cmdStock(db, env, query) {
  const q = query.trim();
  if (!q) {
    return makeCard('Usage: /tko stock <part or bin>', 'Example: /tko stock hex bearing  or  /tko stock MC-1A', []);
  }
  const slots = await getInventoryWithOverrides(db);
  const matches = searchCatalog(slots, q).slice(0, 4);
  if (!matches.length) {
    return makeCard(`No bins matched "${q}"`, 'Try a broader keyword (e.g. bearing, 10-32, polycarb, battery, wire)', [
      {
        type: 'actions',
        items: [
          { text: `Request "${q.slice(0, 18)}"`, value: `need_quick:${q.slice(0, 48)}`, style: 'Primary' },
          { text: 'Low Stock List', value: 'cmd:lowstock', style: 'Default' },
        ],
      },
    ]);
  }

  const top = matches[0];
  const fields = matches.map((s) => {
    const st = getSlotStatus(s);
    const badge = st === 'out' || st === 'quarantine' ? '🔴 OUT' : st === 'low' || st === 'charging' ? '🟡 LOW' : '🟢 OK';
    const previewItems = (s.items || []).slice(0, 2).map((i) => `${i.name} (${i.qty}${i.unit ? ' ' + i.unit : ''})`).join(', ');
    return {
      key: `${s.id} · ${s.fixture} (${badge})`,
      value: `${s.title}${previewItems ? ` — ${previewItems}` : ''}\n3D map: ${slotDeepLink(env, s.id)}`,
      short: false,
    };
  });

  return makeCard(
    `Shop Stock — "${q}" (${matches.length} match${matches.length === 1 ? '' : 'es'})`,
    `Top bin: ${top.id} · ${top.breadcrumb}`,
    [
      { type: 'fields', items: fields },
      {
        type: 'actions',
        items: [
          { text: `Flag ${top.id} Low`, value: `stock_low:${top.id}`, style: 'Danger' },
          { text: `Order ${top.id}`, value: `stock_need:${top.id}`, style: 'Primary' },
          { text: `Mark ${top.id} Full`, value: `stock_ok:${top.id}`, style: 'Default' },
        ],
      },
    ],
    { slotIds: matches.map((m) => m.id) }
  );
}

async function cmdLowStock(db, env) {
  const slots = await getInventoryWithOverrides(db);
  const low = slots.filter((s) => !s.battery && ['low', 'out'].includes(getSlotStatus(s)));
  if (!low.length) {
    return makeCard('Low Stock — All Clear 🟢', 'Every non-battery bin is currently Full.', []);
  }
  const shown = low.slice(0, 6);
  const fields = shown.map((s) => {
    const st = getSlotStatus(s);
    const icon = st === 'out' ? '🔴 OUT' : '🟡 LOW';
    return {
      key: `${s.id} · ${s.fixture} (${icon})`,
      value: `${s.title} · ${slotDeepLink(env, s.id)}`,
      short: false,
    };
  });
  return makeCard(
    `Shop Low Stock (${low.length} bin${low.length === 1 ? '' : 's'})`,
    'Tap a button to queue an order or mark restocked',
    [
      { type: 'fields', items: fields },
      {
        type: 'actions',
        items: shown.slice(0, 3).map((s) => ({
          text: `Order ${s.id}`,
          value: `stock_need:${s.id}`,
          style: 'Primary',
        })),
      },
    ],
    { slotIds: shown.map((s) => s.id) }
  );
}

async function cmdBatteries(db, args, userName) {
  const tokens = args.trim().split(/\s+/).filter(Boolean);
  const slots = await getInventoryWithOverrides(db);
  const bats = slots.filter((s) => s.battery);

  if (tokens.length >= 2) {
    const rawId = tokens[0].toUpperCase().replace(/^BAT(\d)/, 'BAT-$1');
    const padId = rawId.replace(/^BAT-(\d)$/, 'BAT-0$1');
    const state = tokens[1].toLowerCase();
    if (!['ready', 'charging', 'quarantine'].includes(state)) {
      return makeCard('Invalid battery state', 'Use: ready, charging, or quarantine (e.g. /tko bat BAT-04 charging)', []);
    }
    const target = bats.find((b) => b.id === padId);
    if (!target) {
      return makeCard('Battery not found', `Try BAT-01 through BAT-12`, []);
    }
    await db
      .prepare(
        `INSERT INTO slot_overrides (slot_id, status, battery_state, note, updated_by, updated_at)
         VALUES (?, '', ?, '', ?, ?)
         ON CONFLICT(slot_id) DO UPDATE SET battery_state = excluded.battery_state, updated_by = excluded.updated_by, updated_at = excluded.updated_at`
      )
      .bind(padId, state, userName || 'Zoom', nowIso())
      .run();
    return makeCard(
      `${padId} → ${state.toUpperCase()}`,
      `Synced live to TKO 1351 3D Storage Room`,
      [
        { type: 'message', text: `${target.title} (${Number(target.battery.v).toFixed(2)} V · ${target.battery.cyc} cyc) is now *${state}*.` },
        {
          type: 'actions',
          items: [
            { text: 'Ready', value: `bat_set:${padId}:ready`, style: state === 'ready' ? 'Primary' : 'Default' },
            { text: 'Charging', value: `bat_set:${padId}:charging`, style: state === 'charging' ? 'Primary' : 'Default' },
            { text: 'Quarantine', value: `bat_set:${padId}:quarantine`, style: state === 'quarantine' ? 'Danger' : 'Default' },
          ],
        },
      ],
      { slotIds: [padId] }
    );
  }

  const ready = bats.filter((b) => b.battery.state === 'ready');
  const charging = bats.filter((b) => b.battery.state === 'charging');
  const quar = bats.filter((b) => b.battery.state === 'quarantine');
  const fmt = (arr) => (arr.length ? arr.map((b) => `${b.id} (${Number(b.battery.v).toFixed(2)}V)`).join(', ') : 'None');

  const quick = bats.slice(0, 3);
  return makeCard(
    `Robot Batteries — ${ready.length} Ready · ${charging.length} Charging · ${quar.length} Quarantine`,
    'Update anytime with /tko bat BAT-04 charging',
    [
      {
        type: 'fields',
        items: [
          { key: '🟢 Ready (Comp / Practice)', value: fmt(ready), short: false },
          { key: '🟡 Charging', value: fmt(charging), short: false },
          { key: '🔴 Quarantine', value: fmt(quar), short: false },
        ],
      },
      {
        type: 'actions',
        items: quick.map((b) => ({
          text: b.battery.state === 'ready' ? `${b.id} → Charge` : `${b.id} → Ready`,
          value: `bat_set:${b.id}:${b.battery.state === 'ready' ? 'charging' : 'ready'}`,
          style: 'Default',
        })),
      },
    ],
    { slotIds: bats.map((b) => b.id) }
  );
}

async function cmdNeed(db, args, userName) {
  const tokens = args.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) {
    return makeCard('Usage: /tko need <qty> <part> [url]', 'Example: /tko need 10 Kraken X60 or /tko need 2 boxes 10-32 nylocks', []);
  }
  let qty = '1';
  if (/^\d+x?$/i.test(tokens[0])) {
    qty = tokens.shift().replace(/x$/i, '');
  }
  let url = '';
  const kept = [];
  for (const t of tokens) {
    if (/^https?:\/\//i.test(t) && !url) url = t;
    else kept.push(t);
  }
  const part = kept.join(' ').trim();
  if (!part) return makeCard('Missing part name', 'Example: /tko need 4 2in flex wheels', []);

  const id = shortId('REQ');
  const ts = nowIso();
  await db
    .prepare(
      `INSERT INTO needs (id, qty, part, slot_ref, url, subteam, status, requested_by, created_at, updated_at)
       VALUES (?, ?, ?, '', ?, 'mech', 'requested', ?, ?, ?)`
    )
    .bind(id, qty, part, url, userName || 'Zoom', ts, ts)
    .run();

  return makeCard(
    `Order Request Logged — ${id}`,
    `Queued on TKO 1351 Orders & Deliveries board`,
    [
      {
        type: 'fields',
        items: [
          { key: 'Qty × Part', value: `${qty} × ${part}`, short: true },
          { key: 'Requested by', value: userName || 'Team', short: true },
          ...(url ? [{ key: 'Link', value: url, short: false }] : []),
        ],
      },
      {
        type: 'actions',
        items: [
          { text: 'Mark Arrived', value: `need_arrived:${id}`, style: 'Primary' },
          { text: 'Team Brief', value: 'cmd:brief', style: 'Default' },
        ],
      },
    ]
  );
}

async function cmdShift(db, args, userName) {
  const raw = args.trim();
  if (!raw) {
    return makeCard('Usage: /tko shift', 'Example: /tko shift mech Done text | Half-built text | Don\'t touch yet', []);
  }
  const tokens = raw.split(/\s+/);
  const subteam = isSubteamToken(tokens[0]) ? normalizeSubteam(tokens.shift()) : 'mech';
  const rest = tokens.join(' ');
  const parts = rest.split('|').map((s) => s.trim());
  const doneText = parts[0] || rest;
  const halfText = parts[1] || '';
  const holdText = parts[2] || '';
  const id = shortId('SHF');
  await db
    .prepare(
      `INSERT INTO shifts (id, subteam, done_text, half_text, hold_text, author, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, subteam, doneText, halfText, holdText, userName || 'Zoom', nowIso())
    .run();

  return makeCard(
    `Shift Handoff Saved — ${subteamLabel(subteam)}`,
    `Pinned to next meeting carryover brief`,
    [
      {
        type: 'fields',
        items: [
          { key: '✅ Done', value: doneText || '—', short: false },
          { key: '🛠️ Half-Built', value: halfText || '—', short: false },
          { key: "⚠️ Don't Touch Yet", value: holdText || 'None', short: false },
        ],
      },
    ]
  );
}

async function cmdRecap(db, env, rawSubteam) {
  const filterSub = rawSubteam && isSubteamToken(rawSubteam) ? normalizeSubteam(rawSubteam) : null;
  const objs = filterSub
    ? (await db.prepare("SELECT * FROM objectives WHERE subteam = ? ORDER BY CASE status WHEN 'blocked' THEN 0 WHEN 'open' THEN 1 ELSE 2 END, updated_at DESC LIMIT 6").bind(filterSub).all()).results || []
    : (await db.prepare("SELECT * FROM objectives ORDER BY CASE status WHEN 'blocked' THEN 0 WHEN 'open' THEN 1 ELSE 2 END, updated_at DESC LIMIT 8").all()).results || [];
  const handoffs = (await db.prepare("SELECT * FROM handoffs WHERE status != 'done' ORDER BY updated_at DESC LIMIT 4").all()).results || [];
  const decisions = (await db.prepare('SELECT * FROM decisions ORDER BY created_at DESC LIMIT 3').all()).results || [];
  const needs = (await db.prepare("SELECT * FROM needs WHERE status != 'arrived' ORDER BY updated_at DESC LIMIT 4").all()).results || [];

  const openObjs = objs.filter((o) => o.status !== 'done');
  const doneObjs = objs.filter((o) => o.status === 'done');

  const body = [
    {
      type: 'message',
      text: `*Carryover Objectives (${openObjs.length} open · ${doneObjs.length} done)*\n` +
        (openObjs.length
          ? openObjs.map((o) => `${formatStatusIcon(o.status)} [${o.id}] ${subteamLabel(o.subteam)}: ${o.title}${o.owner ? ` (${o.owner})` : ''}`).join('\n')
          : 'No open carryover goals.'),
    },
  ];
  if (handoffs.length) {
    body.push({
      type: 'message',
      text: '*Open Handoffs*\n' + handoffs.map((h) => `${formatStatusIcon(h.status)} [${h.id}] ${subteamLabel(h.from_subteam)}→${subteamLabel(h.to_subteam)}: ${h.title}`).join('\n'),
    });
  }
  if (decisions.length) {
    body.push({
      type: 'message',
      text: '*Recent Locked Decisions*\n' + decisions.map((d) => `• [${d.id}] ${subteamLabel(d.subteam)}: ${d.statement}`).join('\n'),
    });
  }
  if (needs.length) {
    body.push({
      type: 'message',
      text: '*Pending Part Requests*\n' + needs.map((n) => `• [${n.id}] ${n.qty}× ${n.part}`).join('\n'),
    });
  }
  body.push({
    type: 'actions',
    items: [
      ...(openObjs[0] ? [{ text: `Close ${openObjs[0].id}`, value: `obj_done:${openObjs[0].id}`, style: 'Primary' }] : []),
      { text: 'Low Stock', value: 'cmd:lowstock', style: 'Default' },
      { text: 'Batteries', value: 'cmd:bat', style: 'Default' },
    ],
  });

  return makeCard(
    filterSub ? `Meeting Carryover Recap — ${subteamLabel(filterSub)}` : 'TKO 1351 — Meeting-to-Meeting Carryover Recap',
    `Auto-generated from live Ops Board · ${getSiteUrl(env)}`,
    body
  );
}

// ---------------------------------------------------------------- Main Command Dispatcher
export async function handleBotCommand(db, env, rawCommand, ctx = {}) {
  await ensureSeeded(db);
  const userName = ctx.userName || 'Team';
  const channel = ctx.channel || '#tko-build';
  const source = ctx.source || 'zoom';

  let text = String(rawCommand || '').trim();
  // Strip leading /tko or @tko mention prefixes if present
  text = text.replace(/^\/tko\b/i, '').replace(/^@tko[\w-]*\b/i, '').trim();

  const spaceIdx = text.search(/\s/);
  const verb = (spaceIdx === -1 ? text : text.slice(0, spaceIdx)).toLowerCase();
  const rest = spaceIdx === -1 ? '' : text.slice(spaceIdx + 1).trim();

  let cardResult;
  if (!verb || verb === 'help' || verb === '?') {
    cardResult = await cmdHelp(env);
  } else if (verb === 'brief' || verb === 'status' || verb === 'walkin') {
    cardResult = await cmdBrief(db, env, rest);
  } else if (verb === 'goal' || verb === 'obj' || verb === 'objective' || verb === 'add') {
    cardResult = await cmdGoal(db, env, rest, userName);
  } else if (verb === 'done' || verb === 'close' || verb === 'complete') {
    cardResult = await cmdDone(db, rest);
  } else if (verb === 'block' || verb === 'blocker') {
    cardResult = await cmdBlock(db, rest, userName);
  } else if (verb === 'handoff' || verb === 'ho') {
    cardResult = await cmdHandoff(db, rest, userName);
  } else if (verb === 'decide' || verb === 'decision') {
    cardResult = await cmdDecide(db, rest, userName);
  } else if (verb === 'stock' || verb === 'find' || verb === 'part' || verb === 'bin') {
    cardResult = await cmdStock(db, env, rest);
  } else if (verb === 'lowstock' || verb === 'low') {
    cardResult = await cmdLowStock(db, env);
  } else if (verb === 'bat' || verb === 'batt' || verb === 'battery' || verb === 'batteries') {
    cardResult = await cmdBatteries(db, rest, userName);
  } else if (verb === 'need' || verb === 'order' || verb === 'buy') {
    cardResult = await cmdNeed(db, rest, userName);
  } else if (verb === 'shift') {
    cardResult = await cmdShift(db, rest, userName);
  } else if (verb === 'recap' || verb === 'standup' || verb === 'agenda') {
    cardResult = await cmdRecap(db, env, rest);
  } else {
    // Helpful fallback: if it looks like a stock query, search stock!
    const slots = await getInventoryWithOverrides(db);
    const hits = searchCatalog(slots, text);
    if (hits.length) {
      cardResult = await cmdStock(db, env, text);
    } else {
      cardResult = makeCard(
        `Unknown command "${verb}"`,
        'Type /tko help to see all commands',
        [
          { type: 'message', text: `Try \`/tko brief\`, \`/tko stock hex bearing\`, \`/tko goal mech ...\`, or \`/tko bat\`.` },
          { type: 'actions', items: [{ text: 'Show Help', value: 'cmd:help', style: 'Primary' }, { text: 'Team Brief', value: 'cmd:brief', style: 'Default' }] },
        ]
      );
    }
  }

  await db
    .prepare(
      `INSERT INTO chat_log (source, channel, user_name, command_text, card_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(source, channel, userName, rawCommand || '/tko', JSON.stringify(cardResult), nowIso())
    .run();

  return cardResult;
}

// ---------------------------------------------------------------- Interactive Button Action Dispatcher
export async function handleBotAction(db, env, actionValue, ctx = {}) {
  await ensureSeeded(db);
  const userName = ctx.userName || 'Team';
  const channel = ctx.channel || '#tko-build';
  const source = ctx.source || 'zoom';
  const val = String(actionValue || '').trim();

  if (val.startsWith('cmd:')) {
    return handleBotCommand(db, env, `/tko ${val.slice(4)}`, ctx);
  }

  const ts = nowIso();
  let cardResult;

  if (val.startsWith('obj_done:')) {
    const id = val.slice(9);
    cardResult = await cmdDone(db, id);
  } else if (val.startsWith('obj_block:')) {
    const id = val.slice(10);
    cardResult = await cmdBlock(db, id, userName);
  } else if (val.startsWith('obj_open:')) {
    const id = val.slice(9);
    const row = await db.prepare('SELECT * FROM objectives WHERE id = ?').bind(id).first();
    if (!row) cardResult = makeCard('Objective not found', id, []);
    else {
      await db.prepare("UPDATE objectives SET status = 'open', updated_at = ? WHERE id = ?").bind(ts, id).run();
      cardResult = makeCard(`🔵 Reopened — ${id}`, subteamLabel(row.subteam), [
        { type: 'message', text: `*${row.title}* is active again.` },
        { type: 'actions', items: [{ text: 'Mark Done', value: `obj_done:${id}`, style: 'Primary' }] },
      ]);
    }
  } else if (val.startsWith('ho_ack:')) {
    const id = val.slice(7);
    const row = await db.prepare('SELECT * FROM handoffs WHERE id = ?').bind(id).first();
    if (!row) cardResult = makeCard('Handoff not found', id, []);
    else {
      await db.prepare("UPDATE handoffs SET status = 'acked', updated_at = ? WHERE id = ?").bind(ts, id).run();
      cardResult = makeCard(`👀 Handoff Acknowledged — ${id}`, `${subteamLabel(row.from_subteam)} → ${subteamLabel(row.to_subteam)}`, [
        { type: 'message', text: `${userName} acknowledged: *${row.title}*` },
        { type: 'actions', items: [{ text: 'Mark Done', value: `ho_done:${id}`, style: 'Primary' }] },
      ]);
    }
  } else if (val.startsWith('ho_done:')) {
    const id = val.slice(8);
    cardResult = await cmdDone(db, id);
  } else if (val.startsWith('stock_low:') || val.startsWith('stock_ok:')) {
    const isLow = val.startsWith('stock_low:');
    const slotId = val.slice(isLow ? 10 : 9);
    const status = isLow ? 'low' : 'ok';
    await db
      .prepare(
        `INSERT INTO slot_overrides (slot_id, status, battery_state, note, updated_by, updated_at)
         VALUES (?, ?, '', '', ?, ?)
         ON CONFLICT(slot_id) DO UPDATE SET status = excluded.status, updated_by = excluded.updated_by, updated_at = excluded.updated_at`
      )
      .bind(slotId, status, userName, ts)
      .run();
    cardResult = makeCard(
      isLow ? `🟡 Flagged Low Stock — ${slotId}` : `🟢 Restocked — ${slotId}`,
      'Synced live to TKO 1351 3D Storage Room',
      [
        { type: 'message', text: `Bin *${slotId}* updated by ${userName}. View in 3D: ${slotDeepLink(env, slotId)}` },
        {
          type: 'actions',
          items: [
            isLow
              ? { text: `Order ${slotId}`, value: `stock_need:${slotId}`, style: 'Primary' }
              : { text: 'Low Stock List', value: 'cmd:lowstock', style: 'Default' },
          ],
        },
      ],
      { slotIds: [slotId] }
    );
  } else if (val.startsWith('stock_need:')) {
    const slotId = val.slice(11);
    const slot = INVENTORY_CATALOG.find((s) => s.id === slotId);
    const partLabel = slot ? `${slot.title} (${slotId})` : slotId;
    const id = shortId('REQ');
    await db
      .prepare(
        `INSERT INTO needs (id, qty, part, slot_ref, url, subteam, status, requested_by, created_at, updated_at)
         VALUES (?, '1', ?, ?, '', 'mech', 'requested', ?, ?, ?)`
      )
      .bind(id, partLabel, slotId, userName, ts, ts)
      .run();
    cardResult = makeCard(
      `Order Queued — ${id}`,
      `Linked to bin ${slotId}`,
      [
        { type: 'message', text: `Queued reorder for *${partLabel}* (requested by ${userName}).` },
        { type: 'actions', items: [{ text: 'Mark Arrived', value: `need_arrived:${id}`, style: 'Primary' }] },
      ],
      { slotIds: [slotId] }
    );
  } else if (val.startsWith('need_quick:')) {
    return cmdNeed(db, val.slice(11), userName);
  } else if (val.startsWith('need_arrived:')) {
    const id = val.slice(13);
    cardResult = await cmdDone(db, id);
  } else if (val.startsWith('bat_set:')) {
    const [, slotId, nextState] = val.split(':');
    return cmdBatteries(db, `${slotId} ${nextState}`, userName);
  } else {
    cardResult = makeCard('Action received', val, []);
  }

  await db
    .prepare(
      `INSERT INTO chat_log (source, channel, user_name, command_text, card_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(source, channel, userName, `[click] ${val}`, JSON.stringify(cardResult), nowIso())
    .run();

  return cardResult;
}
