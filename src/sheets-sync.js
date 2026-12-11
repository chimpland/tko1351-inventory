// sheets-sync.js — Live automatic Google Sheets extraction, polling & formatted template builder
// for TKO 1351 Inventory. Pure zero-dependency browser ES Module.
// Works on static GitHub Pages via Google Sheets CSV/gviz or a Google Apps Script JSON Web App URL.

const STORAGE_URL_KEY = 'tko1351_live_sheet_url';
const STORAGE_CACHE_KEY = 'tko1351_live_sheet_cache';
const POLL_MS = 15000;

export const NATIVE_TEMPLATE_ID = '1Lo98EaRU4RdhyjWoAcxHgOJbnU8eNO00Am3H_lGCte8';
export const NATIVE_TEMPLATE_COPY_URL = `https://docs.google.com/spreadsheets/d/${NATIVE_TEMPLATE_ID}/copy`;
export const NATIVE_TEMPLATE_VIEW_URL = `https://docs.google.com/spreadsheets/d/${NATIVE_TEMPLATE_ID}/edit`;

// ---- Physical room side & corridor walk order (matches real 12×33 ft room) ----
const FIXTURE_ROOM_INFO = {
  'SAFETY-CLEAN':   { order: 1,  side: 'Right Wall (Entry)',    short: 'Entry Safety & Vac Wall' },
  'ENTRY-RACK':     { order: 2,  side: 'Right Wall (Front)',    short: 'Front-Right Wire Rack' },
  'OMEGA-CASE':     { order: 3,  side: 'Right Wall (Front)',    short: 'Omega Case' },
  'L-RACK-BACK':    { order: 4,  side: 'Right Wall (Mid)',      short: 'Wire Rack Bays 1–3' },
  'L-RACK-LEFT':    { order: 5,  side: 'Right Wall (Back)',     short: 'Wire Rack Bays 4–6' },
  'SHOP-PRESS':     { order: 6,  side: 'Right Wall (Back)',     short: 'Hydraulic Shop Press' },
  'HUSKY':          { order: 7,  side: 'Back Wall',             short: 'Twin Husky Cabinets' },
  'AIR-STATION':    { order: 8,  side: 'Back Wall',             short: 'Air Compressor Corner' },
  'LUMBER-RACK':    { order: 9,  side: 'Left Wall (Back)',      short: 'Wooden Stock Rack' },
  'ROBOT-BAY':      { order: 10, side: 'Left Wall (Mid)',       short: 'Robot Cart Bay' },
  'KENNEDY-2':      { order: 11, side: 'Left Wall (Mid)',       short: 'Kennedy Chest 2 (Mech)' },
  'KENNEDY-1':      { order: 12, side: 'Left Wall (Mid)',       short: 'Kennedy Chest 1 (Elec)' },
  'OVERHEAD-STOCK': { order: 13, side: 'Left Wall (Overhead)',  short: 'Overhead Stock Rack' },
  'SAW-STAND':      { order: 14, side: 'Left Wall (Front)',     short: 'Bandsaw / Chop Stand' },
  'HW-CART':        { order: 15, side: 'Left Wall (Front)',     short: 'Rolling Hardware Cart' },
};

const ZONE_SUBLABEL = {
  omega_upper: 'Omega Case — Upper 4×4',
  omega_bench: 'Omega Case — Bench / Lid',
  omega_battery: 'Omega Case — Battery Rack',
  omega_lower: 'Omega Case — Lower Totes',
  rack_floor: 'Wire Rack Bays 1–2 (Floor)',
};

const SLOT_ID_KEYS = [
  'slot_id', 'slot_id_keep', 'slot_id_locked', 'slot', 'location',
  'bin_id', 'bin', 'shelf', 'code', 'id', 'drawer', 'pos',
];

const ITEM_NAME_KEYS = [
  'item_name', 'item', 'part_name', 'part', 'name', 'description', 'component',
];

const normHeader = (h) => String(h || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

// ---- RFC-4180 CSV parser (auto-detects header row within first 6 rows) ----
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const src = String(text || '').replace(/^\uFEFF/, '');

  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++; }
        else inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r') {
      if (src[i + 1] === '\n') i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length || row.length) {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
  }
  if (rows.length < 2) return [];

  // Locate header row (normally row 0, but tolerates an added title banner at the top)
  let headerIdx = 0;
  const maxScan = Math.min(rows.length - 1, 6);
  for (let i = 0; i < maxScan; i++) {
    const norm = rows[i].map(normHeader);
    const hasSlot = norm.some((h) => SLOT_ID_KEYS.includes(h));
    const hasItem = norm.some((h) => ITEM_NAME_KEYS.includes(h));
    if (hasSlot && (hasItem || norm.length >= 3)) {
      headerIdx = i;
      break;
    }
  }

  const headers = rows[headerIdx].map(normHeader);
  return rows.slice(headerIdx + 1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => { if (h) obj[h] = r[idx] ?? ''; });
    return obj;
  });
}

// ---- Parse any Google Sheet link / ID / CSV URL / Apps Script URL ----
export function parseSheetSource(rawInput) {
  const raw = String(rawInput || '').trim();
  if (!raw) return null;

  // Google Apps Script Web App JSON endpoint
  if (/^https?:\/\/script\.google\.com\//i.test(raw)) {
    return { kind: 'json', raw, fetchUrl: raw, shareParam: raw };
  }

  // Already a direct CSV export / published CSV / gviz URL
  if (/output=csv|format=csv|tqx=out:csv|\.csv(\?|$)/i.test(raw)) {
    return { kind: 'csv', raw, fetchUrl: raw, shareParam: raw };
  }

  // Standard Google Sheets URL: https://docs.google.com/spreadsheets/d/<ID>/...
  const idMatch = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{15,})/);
  const gidMatch = raw.match(/[?&#]gid=([0-9]+)/);
  if (idMatch) {
    const id = idMatch[1];
    const gid = gidMatch ? gidMatch[1] : null;
    // Prefer the hidden "_3D_Sync" VSTACK feed (merges all 6 editable room tabs),
    // with automatic fallback in syncNow() to "Inventory", gid, and default Tab 1.
    const fetchUrl = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&sheet=_3D_Sync`;
    return { kind: 'csv', raw, sheetId: id, gid, fetchUrl, shareParam: gid ? `${id}:${gid}` : id };
  }

  // Shorthand "SHEET_ID" or "SHEET_ID:GID" (from ?sheet= share links)
  const shortMatch = raw.match(/^([a-zA-Z0-9-_]{15,})(?::([0-9]+))?$/);
  if (shortMatch) {
    const id = shortMatch[1];
    const gid = shortMatch[2] || null;
    const fetchUrl = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&sheet=_3D_Sync`;
    return { kind: 'csv', raw, sheetId: id, gid, fetchUrl, shareParam: raw };
  }

  return null;
}

// ---- Flexible column extraction ----
const pick = (row, keys) => {
  for (const k of keys) {
    if (row[k] != null && String(row[k]).trim() !== '') return String(row[k]).trim();
  }
  return '';
};

const normId = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

function normalizeStatus(raw, qty, min) {
  if (Number.isFinite(qty) && qty <= 0) return 'out';
  const s = String(raw || '').toLowerCase().trim();
  if (/out|empty|none|missing|zero|bad|quarantine/.test(s)) return 'out';
  if (/low|warn|charging|reorder|partial/.test(s)) return 'low';
  if (/ok|full|good|ready|stocked|in/.test(s)) return 'ok';
  if (Number.isFinite(qty)) {
    if (Number.isFinite(min) && qty < min) return 'low';
    return 'ok';
  }
  return 'ok';
}

function prettyStatus(slot, item) {
  if (slot.battery) {
    const st = slot.battery.state || 'ready';
    if (st === 'quarantine') return 'Quarantine';
    if (st === 'charging') return 'Charging';
    return 'Ready';
  }
  const st = normalizeStatus(item?.status, item?.qty, item?.min);
  return st === 'out' ? 'Out' : st === 'low' ? 'Low' : 'Full';
}

function hashText(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

// ---- Apply live rows onto SLOTS in place ----
export function applyRowsToSlots(rows, SLOTS, cases) {
  const slotByNorm = new Map();
  for (const s of SLOTS) slotByNorm.set(normId(s.id), s);

  const grouped = new Map();
  const unmatched = new Set();

  for (const row of rows) {
    const rawSlot = pick(row, SLOT_ID_KEYS);
    if (!rawSlot) continue;
    const slot = slotByNorm.get(normId(rawSlot));
    if (!slot) { unmatched.add(rawSlot); continue; }
    if (!grouped.has(slot.id)) grouped.set(slot.id, []);
    grouped.get(slot.id).push(row);
  }

  const modularRows = new Map();
  let itemCount = 0;
  for (const [slotId, slotRows] of grouped.entries()) {
    const slot = SLOTS.find((s) => s.id === slotId);
    if (!slot) continue;

    // Optional slot-level metadata from first row
    const first = slotRows[0];
    const titleOverride = pick(first, ['bin_shelf', 'bin_label', 'title', 'bin_name', 'box_name', 'container', 'slot_title']);
    const modular = slot.caseProduct?.version === 1;
    if (!modular && titleOverride) slot.title = titleOverride;
    const labelOverride = pick(first, ['label', 'short_label']);
    if (!modular && labelOverride) slot.label = labelOverride;

    // Checked-out state (supports native "On Bench?" checkbox AND/OR person name)
    const onBenchRaw = pick(first, ['on_bench', 'bench', 'checked_out_flag']);
    const onBenchChecked = /^(true|yes|1|y|x|✓)$/i.test(onBenchRaw);
    const checkedBy = pick(first, ['checked_out_by', 'checked_out', 'borrower', 'taken_by']);
    const curLoc = pick(first, ['current_location', 'current']);
    if (slot.zone === 'omega_upper') {
      if (onBenchChecked || checkedBy || /bench/i.test(curLoc)) {
        slot.current = 'BENCH';
        slot.checkedOutBy = checkedBy || 'On bench';
      } else if ('on_bench' in first || 'checked_out_by' in first || 'checked_out' in first || 'current' in first) {
        slot.current = slot.home;
        delete slot.checkedOutBy;
      }
    }

    if (modular) {
      modularRows.set(slotId, slotRows.map(row => ({
        label: labelOverride, title: titleOverride,
        itemId: pick(row, ['item_id', 'itemId', 'targetItemId']),
        cupId: pick(row, ['cup_id', 'cupId']),
        name: pick(row, ITEM_NAME_KEYS),
        sku: pick(row, ['sku', 'sku_part', 'part_number', 'mpn']),
        vendor: pick(row, ['vendor', 'supplier', 'brand']),
        unit: pick(row, ['unit', 'units']),
        qty: pick(row, ['qty', 'quantity', 'count', 'stock', 'amount']),
        min: pick(row, ['min_qty', 'min', 'min_stock', 'reorder', 'par']),
        status: pick(row, ['status', 'level', 'state', 'health', 'stock_status']),
      })));
      continue;
    }

    // Battery slot telemetry override
    if (slot.battery) {
      const v = parseFloat(pick(first, ['battery_v', 'voltage', 'v', 'volts']));
      const r = parseFloat(pick(first, ['rint', 'resistance', 'ohm']));
      const cyc = parseInt(pick(first, ['battery_cycles', 'cycles', 'cyc']), 10);
      const stRaw = pick(first, ['status', 'state', 'battery_state', 'stock_status']).toLowerCase();
      if (Number.isFinite(v)) slot.battery.v = v;
      if (Number.isFinite(r)) slot.battery.r = r;
      if (Number.isFinite(cyc)) slot.battery.cyc = cyc;
      if (stRaw) {
        slot.battery.state = /quarantine|bad|out|fail/.test(stRaw)
          ? 'quarantine'
          : /charg|low/.test(stRaw) ? 'charging' : 'ready';
        slot.goesToComp = slot.battery.state !== 'quarantine';
      }
    }

    // Build live items list for this slot
    const nextItems = [];
    slotRows.forEach((row, idx) => {
      const name = pick(row, ITEM_NAME_KEYS);
      if (!name) return;
      const qtyStr = pick(row, ['qty', 'quantity', 'count', 'stock', 'amount']);
      const minStr = pick(row, ['min_qty', 'min', 'min_stock', 'reorder', 'par']);
      const qty = qtyStr !== '' ? Number(qtyStr) : NaN;
      const min = minStr !== '' ? Number(minStr) : 1;
      const status = normalizeStatus(pick(row, ['status', 'level', 'state', 'health', 'stock_status']), qty, min);
      const resolvedQty = Number.isFinite(qty)
        ? Math.max(0, qty)
        : (status === 'out' ? 0 : status === 'low' ? Math.max(1, min - 1) : Math.max(min * 2, 10));

      nextItems.push({
        id: `sh-${slot.id}-${idx}`,
        name,
        sku: pick(row, ['sku', 'sku_part', 'part_number', 'mpn']) || '',
        vendor: pick(row, ['vendor', 'supplier', 'brand']) || '',
        unit: pick(row, ['unit', 'units']) || 'ea',
        qty: resolvedQty,
        min: Number.isFinite(min) ? min : 1,
        status,
      });
      itemCount++;
    });

    if (nextItems.length > 0) {
      slot.items = nextItems;
      if (Array.isArray(slot.compartments) && slot.compartments.length) {
        slot.compartments.forEach((c, i) => {
          const it = nextItems[i];
          if (!it) return;
          c.status = it.status;
          c.fill = it.status === 'out' ? 0 : it.status === 'low' ? 0.25 : 0.85;
        });
      }
    }
  }

  const caseStats = cases?.applySheet(SLOTS, modularRows);
  if (caseStats) itemCount += caseStats.matched + caseStats.unplaced;
  return {
    caseStats,
    matchedSlots: grouped.size,
    itemCount,
    unmatchedIds: [...unmatched],
    updatedAt: Date.now(),
  };
}

// ---- Ordered, human-friendly row builder shared by XLSX, CSV, and TSV ----
export const TEMPLATE_HEADERS = [
  'Slot ID (Keep)',
  'Room Side',
  'Fixture',
  'Bin / Shelf',
  'Item Name',
  'Qty',
  'Min Qty',
  'Unit',
  'Status',
  'Checked Out By',
  'SKU',
  'Vendor',
  'Battery V',
  'Battery Cycles',
];

function getRoomLocation(slot, fixtureById) {
  const info = FIXTURE_ROOM_INFO[slot.fixtureId];
  const fx = fixtureById.get(slot.fixtureId);
  const side = info ? info.side : 'Storage Room';
  let fixture = ZONE_SUBLABEL[slot.zone] || (info ? info.short : (fx?.name || slot.fixtureId));
  if (slot.bay && (slot.fixtureId === 'L-RACK-BACK' || slot.fixtureId === 'L-RACK-LEFT') && slot.zone !== 'rack_floor') {
    fixture = `Wire Rack Bay ${slot.bay}`;
  }
  const order = info ? info.order : 99;
  return { side, fixture, order };
}

function sortSlotsByWalkOrder(SLOTS, FIXTURES = []) {
  const fxIndex = new Map(FIXTURES.map((f, i) => [f.id, i]));
  return [...SLOTS].sort((a, b) => {
    const oa = FIXTURE_ROOM_INFO[a.fixtureId]?.order ?? fxIndex.get(a.fixtureId) ?? 99;
    const ob = FIXTURE_ROOM_INFO[b.fixtureId]?.order ?? fxIndex.get(b.fixtureId) ?? 99;
    if (oa !== ob) return oa - ob;
    // Keep Omega upper -> bench -> battery -> lower grouped cleanly
    const zoneOrder = { omega_upper: 0, omega_bench: 1, omega_battery: 2, omega_lower: 3, rack_back: 0, rack_floor: 1 };
    const za = zoneOrder[a.zone] ?? 0;
    const zb = zoneOrder[b.zone] ?? 0;
    if (za !== zb) return za - zb;
    if (a.bay != null && b.bay != null && a.bay !== b.bay) return a.bay - b.bay;
    return 0;
  });
}

export function buildInventoryRows(SLOTS, FIXTURES = []) {
  const fixtureById = new Map((FIXTURES || []).map((f) => [f.id, f]));
  const ordered = sortSlotsByWalkOrder(SLOTS, FIXTURES);
  const out = [];
  let groupIdx = 0;

  for (const s of ordered) {
    const { side, fixture } = getRoomLocation(s, fixtureById);
    const modular = s.caseProduct?.version === 1;
    const items = modular || s.items?.length ? s.items || [] : [{ name: s.title || s.id, qty: 1, min: 1, unit: 'ea', status: 'ok' }];
    const checkedOut = s.current !== s.home ? (s.checkedOutBy || 'Bench') : '';
    const isBattery = !!s.battery;

    for (const it of items) {
      const qtyNum = modular ? it.qty ?? null : Number.isFinite(Number(it.qty)) ? Number(it.qty) : 1;
      const minNum = modular ? it.min ?? null : Number.isFinite(Number(it.min)) ? Number(it.min) : 1;
      out.push({
        slotId: s.id,
        side,
        fixture,
        binTitle: s.title || s.label || s.id,
        itemName: it.name || '',
        qty: qtyNum,
        min: minNum,
        unit: it.unit || 'ea',
        status: prettyStatus(s, it),
        checkedOut,
        sku: it.sku || '',
        vendor: it.vendor || '',
        batteryV: isBattery && Number.isFinite(Number(s.battery.v)) ? Number(s.battery.v) : null,
        batteryCycles: isBattery && Number.isFinite(Number(s.battery.cyc)) ? Number(s.battery.cyc) : null,
        isBattery,
        groupIdx,
      });
    }
    groupIdx++;
  }
  return out;
}

function safeCell(value) {
  const text = String(value ?? '');
  return typeof value === 'string' && /^\s*[=+\-@]/.test(text) ? "'" + text : text;
}

// ---- Export clean human-readable CSV ----
export function exportSlotsToCsv(SLOTS, FIXTURES = []) {
  const esc = (v) => {
    const s = safeCell(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = buildInventoryRows(SLOTS, FIXTURES);
  const lines = [TEMPLATE_HEADERS.map(esc).join(',')];
  for (const r of rows) {
    lines.push([
      r.slotId, r.side, r.fixture, r.binTitle, r.itemName,
      r.qty, r.min, r.unit, r.status, r.checkedOut,
      r.sku, r.vendor,
      r.batteryV != null ? r.batteryV.toFixed(2) : '',
      r.batteryCycles != null ? r.batteryCycles : '',
    ].map(esc).join(','));
  }
  return lines.join('\n');
}

// ---- Export clean TSV for instant copy-paste into sheets.new ----
export function exportSlotsToTsv(SLOTS, FIXTURES = []) {
  const clean = (v) => safeCell(v).replace(/[\t\r\n]+/g, ' ').trim();
  const rows = buildInventoryRows(SLOTS, FIXTURES);
  const lines = [TEMPLATE_HEADERS.map(clean).join('\t')];
  for (const r of rows) {
    lines.push([
      r.slotId, r.side, r.fixture, r.binTitle, r.itemName,
      r.qty, r.min, r.unit, r.status, r.checkedOut,
      r.sku, r.vendor,
      r.batteryV != null ? r.batteryV.toFixed(2) : '',
      r.batteryCycles != null ? r.batteryCycles : '',
    ].map(clean).join('\t'));
  }
  return lines.join('\n');
}

// =========================================================================
// Zero-dependency OOXML (.xlsx) workbook generator (3 tabs: Inventory, How to Edit, Room Map)
// =========================================================================
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipStore(entries) {
  const enc = new TextEncoder();
  const locals = [];
  const centrals = [];
  let offset = 0;
  // Fixed valid DOS timestamp (2026-12-04 09:00:00)
  const dosTime = (9 << 11) | (0 << 5) | 0;
  const dosDate = ((2026 - 1980) << 9) | (12 << 5) | 4;

  for (const { name, content } of entries) {
    const nameBytes = enc.encode(name);
    const dataBytes = content instanceof Uint8Array ? content : enc.encode(content);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);          // version needed: 2.0
    lv.setUint16(6, 0x0800, true);      // UTF-8 filename flag
    lv.setUint16(8, 0, true);           // method: STORE
    lv.setUint16(10, dosTime, true);
    lv.setUint16(12, dosDate, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    lh.set(nameBytes, 30);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dosTime, true);
    cv.setUint16(14, dosDate, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);

    locals.push(lh, dataBytes);
    centrals.push(ch);
    offset += lh.length + dataBytes.length;
  }

  let centralSize = 0;
  for (const c of centrals) centralSize += c.length;

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const out = new Uint8Array(offset + centralSize + 22);
  let pos = 0;
  for (const part of locals) { out.set(part, pos); pos += part.length; }
  for (const part of centrals) { out.set(part, pos); pos += part.length; }
  out.set(eocd, pos);
  return out;
}

function xmlEsc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colRef(colIdx) {
  let n = colIdx + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

const cellStr = (ref, val, s = 0) =>
  `<c r="${ref}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${xmlEsc(val)}</t></is></c>`;

const cellNum = (ref, num, s = 0) =>
  (num == null || !Number.isFinite(num))
    ? `<c r="${ref}" s="${s}"/>`
    : `<c r="${ref}" s="${s}"><v>${num}</v></c>`;

const cellFormulaStr = (ref, formula, cached, s = 0) =>
  `<c r="${ref}" t="str" s="${s}"><f>${xmlEsc(formula)}</f><v>${xmlEsc(cached)}</v></c>`;

// Style indices in xl/styles.xml:
//  0: default
//  1: header - locked slate (#1E3A4C, white bold)
//  2: header - editable TKO blue (#1C8EA6, white bold)
//  3: header - optional teal-slate (#477285, white bold)
//  4: locked Slot ID cell (bold #0E5A78 on #EFF5F8)
//  5: locked ref cell (muted #3D6275 on #EFF5F8)
//  6: editable text (white)
//  7: editable text (alt bin tint #F6FBFD)
//  8: editable int right-aligned (white, #,##0)
//  9: editable int right-aligned (alt tint, #,##0)
// 10: centered unit (white)
// 11: centered unit (alt tint)
// 12: status Full / Ready (green fill #E9F6EF, bold #166534, centered)
// 13: status Low / Charging (amber fill #FEF3C7, bold #92400E, centered)
// 14: status Out / Quarantine (red fill #FEE2E2, bold #991B1B, centered)
// 15: decimal 0.00 (white)
// 16: decimal 0.00 (alt tint)
// 17: muted optional text (white)
// 18: muted optional text (alt tint)
// 19: Guide title banner (#0E5A78 fill, white 14pt bold)
// 20: Guide subtitle (#EEF9FC fill, #0E5A78 10pt)
// 21: Guide section heading (#D7EFF6 fill, #0E5A78 11pt bold)
// 22: Guide step / key label (bold #0E5A78, white, wrap)
// 23: Guide body text (wrap, #1E3A4C)
// 24: Guide tag - Locked (slate fill #E2E8F0, bold #334155, centered)
// 25: Guide tag - Edit freely (TKO tint #DFF3F8, bold #0E5A78, centered)
// 26: Guide tag - Optional (soft gray #F1F5F9, #477285, centered)

function buildStylesXml() {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <numFmts count="2">
    <numFmt numFmtId="164" formatCode="#,##0"/>
    <numFmt numFmtId="165" formatCode="0.00"/>
  </numFmts>
  <fonts count="10">
    <font><sz val="10"/><color rgb="FF0E3A4D"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF0E5A78"/><name val="Calibri"/></font>
    <font><sz val="10"/><color rgb="FF476C7E"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF166534"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF92400E"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF991B1B"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="11"/><color rgb="FF0E5A78"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF334155"/><name val="Calibri"/></font>
  </fonts>
  <fills count="14">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E3A4C"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1C8EA6"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF477285"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEFF5F8"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF6FBFD"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE9F6EF"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0E5A78"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFD7EFF6"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDFF3F8"/></patternFill></fill>
  </fills>
  <borders count="3">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFD4E8F0"/></left>
      <right style="thin"><color rgb="FFD4E8F0"/></right>
      <top style="thin"><color rgb="FFD4E8F0"/></top>
      <bottom style="thin"><color rgb="FFD4E8F0"/></bottom>
    </border>
    <border>
      <left style="thin"><color rgb="FFB5DFEC"/></left>
      <right style="thin"><color rgb="FFB5DFEC"/></right>
      <top style="thin"><color rgb="FFB5DFEC"/></top>
      <bottom style="medium"><color rgb="FF0E5A78"/></bottom>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="27">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="4" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="164" fontId="0" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="4" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="5" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="6" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="165" fontId="0" fillId="6" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="7" fillId="10" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="8" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="9" fillId="12" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="2" fillId="13" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
    <xf numFmtId="0" fontId="3" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
  <dxfs count="3">
    <dxf><font><b/><color rgb="FF166534"/></font><fill><patternFill patternType="solid"><fgColor rgb="FFE9F6EF"/><bgColor rgb="FFE9F6EF"/></patternFill></fill></dxf>
    <dxf><font><b/><color rgb="FF92400E"/></font><fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/><bgColor rgb="FFFEF3C7"/></patternFill></fill></dxf>
    <dxf><font><b/><color rgb="FF991B1B"/></font><fill><patternFill patternType="solid"><fgColor rgb="FFFEE2E2"/><bgColor rgb="FFFEE2E2"/></patternFill></fill></dxf>
  </dxfs>
</styleSheet>`;
}

function statusStyleId(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'out' || s === 'quarantine') return 14;
  if (s === 'low' || s === 'charging') return 13;
  return 12;
}

function buildInventorySheetXml(rows) {
  const widths = [15, 20, 26, 30, 38, 9, 10, 8, 13, 17, 15, 16, 11, 14];
  const colsXml = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
  // Header style per column: A-C locked slate (1), D-J editable TKO blue (2), K-N optional teal-slate (3)
  const headStyles = [1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3];

  const rowXmls = [];
  rowXmls.push(
    `<row r="1" ht="30" customHeight="1">${
      TEMPLATE_HEADERS.map((h, i) => cellStr(`${colRef(i)}1`, h, headStyles[i])).join('')
    }</row>`
  );

  rows.forEach((r, idx) => {
    const rn = idx + 2;
    const alt = r.groupIdx % 2 === 1;
    const txt = alt ? 7 : 6;
    const num = alt ? 9 : 8;
    const ctr = alt ? 11 : 10;
    const dec = alt ? 16 : 15;
    const mut = alt ? 18 : 17;
    const stStyle = statusStyleId(r.status);

    // Keep estimated status literal until both counts have been measured.
    const statusCell = r.isBattery || r.qty == null || r.min == null
      ? cellStr(`I${rn}`, r.status, stStyle)
      : cellFormulaStr(`I${rn}`, `IF(COUNT(F${rn}:G${rn})<2,"",IF(F${rn}<=0,"Out",IF(F${rn}<G${rn},"Low","Full")))`, r.status, stStyle);

    rowXmls.push(
      `<row r="${rn}" ht="20" customHeight="1">${[
        cellStr(`A${rn}`, r.slotId, 4),
        cellStr(`B${rn}`, r.side, 5),
        cellStr(`C${rn}`, r.fixture, 5),
        cellStr(`D${rn}`, r.binTitle, txt),
        cellStr(`E${rn}`, r.itemName, txt),
        cellNum(`F${rn}`, r.qty, num),
        cellNum(`G${rn}`, r.min, num),
        cellStr(`H${rn}`, r.unit, ctr),
        statusCell,
        cellStr(`J${rn}`, r.checkedOut, txt),
        cellStr(`K${rn}`, r.sku, mut),
        cellStr(`L${rn}`, r.vendor, mut),
        cellNum(`M${rn}`, r.batteryV, dec),
        cellNum(`N${rn}`, r.batteryCycles, num),
      ].join('')}</row>`
    );
  });

  const lastRow = rows.length + 1;
  const maxValRow = Math.max(lastRow + 200, 500);

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:N${lastRow}"/>
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
      <selection pane="bottomLeft" activeCell="E2" sqref="E2"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowXmls.join('')}</sheetData>
  <autoFilter ref="A1:N${lastRow}"/>
  <conditionalFormatting sqref="I2:I${maxValRow}">
    <cfRule type="cellIs" dxfId="0" priority="1" operator="equal"><formula>"Full"</formula></cfRule>
    <cfRule type="cellIs" dxfId="0" priority="2" operator="equal"><formula>"Ready"</formula></cfRule>
    <cfRule type="cellIs" dxfId="1" priority="3" operator="equal"><formula>"Low"</formula></cfRule>
    <cfRule type="cellIs" dxfId="1" priority="4" operator="equal"><formula>"Charging"</formula></cfRule>
    <cfRule type="cellIs" dxfId="2" priority="5" operator="equal"><formula>"Out"</formula></cfRule>
    <cfRule type="cellIs" dxfId="2" priority="6" operator="equal"><formula>"Quarantine"</formula></cfRule>
  </conditionalFormatting>
  <dataValidations count="1">
    <dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="0" sqref="I2:I${maxValRow}" promptTitle="Stock or Battery Status" prompt="Parts: Full, Low, Out — Batteries: Ready, Charging, Quarantine">
      <formula1>"Full,Low,Out,Ready,Charging,Quarantine"</formula1>
    </dataValidation>
  </dataValidations>
</worksheet>`;
}

function buildGuideSheetXml(slotCount, itemCount) {
  const widths = [22, 18, 48, 30];
  const colsXml = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');

  const rows = [];
  const merges = [];
  let r = 1;

  const pushMerged = (text, style, ht = 24) => {
    rows.push(`<row r="${r}" ht="${ht}" customHeight="1">${cellStr(`A${r}`, text, style)}${cellStr(`B${r}`, '', style)}${cellStr(`C${r}`, '', style)}${cellStr(`D${r}`, '', style)}</row>`);
    merges.push(`A${r}:D${r}`);
    r++;
  };
  const pushBlank = () => { rows.push(`<row r="${r}" ht="10" customHeight="1"/>`); r++; };
  const pushRow = (vals, styles, ht = 24) => {
    rows.push(`<row r="${r}" ht="${ht}" customHeight="1">${vals.map((v, i) => cellStr(`${colRef(i)}${r}`, v, styles[i])).join('')}</row>`);
    r++;
  };

  pushMerged('TKO 1351 — LIVE INVENTORY SHEET GUIDE', 19, 34);
  pushMerged(`Pre-loaded with ${slotCount} room bins and ${itemCount} parts. Keep the "Inventory" tab first — edits sync to the 3D storage room every 15 seconds.`, 20, 26);
  pushBlank();

  pushMerged('1. THREE STEPS TO GO LIVE IN GOOGLE SHEETS', 21, 24);
  pushRow(['Step 1: Import', 'In Google Sheets', 'Open sheets.new → File → Import → Upload → choose this .xlsx file (Replace spreadsheet).', 'Keeps colors & dropdowns'], [22, 25, 23, 5], 30);
  pushRow(['Step 2: Share', 'Top-right Share', 'Click Share → General access → change Restricted to "Anyone with the link" (Viewer).', 'Required for live read'], [22, 25, 23, 5], 30);
  pushRow(['Step 3: Connect', 'In the 3D app', 'Click Sheet (top right of 3D room) → paste your Google Sheet link → Connect.', 'Then click Copy team link'], [22, 25, 23, 5], 30);
  pushBlank();

  pushMerged('2. COLUMN GUIDE (GRAY = KEEP  •  BLUE = EDIT FREELY)', 21, 24);
  pushRow(['Column', 'Rule', 'What it controls in the 3D room', 'Example'], [1, 1, 2, 3], 24);
  const colRows = [
    ['Slot ID (Keep)', 'Keep unchanged', 'Exact 3D bin / shelf code. Renaming this disconnects the row from the 3D room.', 'MC-2D, A1, BAT-01', 24],
    ['Room Side / Fixture', 'Reference only', 'Shows which wall & rack the bin sits on so teammates can scan fast.', 'Right Wall (Front) · Omega Case', 24],
    ['Bin / Shelf', 'Edit freely', 'Label shown on the bin detail header in the app.', '10-32 SHCS (A2)', 25],
    ['Item Name', 'Edit freely', 'Part, tool, or stock name (searchable in the 3D room search bar).', '10-32 × 3/4" SHCS', 25],
    ['Qty & Min Qty', 'Edit freely', 'Current count and reorder threshold. Status auto-updates when Qty changes!', 'Qty: 210 · Min: 100', 25],
    ['Unit', 'Edit freely', 'Measurement unit displayed next to exact counts.', 'ea, ft, sheet, box, roll', 25],
    ['Status', 'Auto / Dropdown', 'Auto-calculated from Qty vs Min Qty, or pick from the dropdown menu.', 'Full / Low / Out', 25],
    ['Checked Out By', 'Edit freely', 'Type a name or "Bench" when an Omega organizer is on the bench; clear when returned.', 'Ben  (or leave blank)', 25],
    ['SKU & Vendor', 'Optional', 'Supplier part number and store name for fast reordering.', '91251A344 · McMaster-Carr', 26],
    ['Battery V / Cycles', 'Batteries only', 'Voltage and cycle count for BAT-01 through BAT-12 (leave blank for non-batteries).', '12.84 V · 14 cycles', 26],
  ];
  for (const [col, rule, desc, ex, tagStyle] of colRows) {
    pushRow([col, rule, desc, ex], [22, tagStyle, 23, 5], 28);
  }
  pushBlank();

  pushMerged('3. STATUS COLORS & MEANINGS', 21, 24);
  pushRow(['Full / Ready', 'In stock', 'Normal bins: Full (Qty ≥ Min Qty). Batteries (BAT-01..12): Ready for competition.', 'Green in 3D room'], [12, 12, 23, 5], 24);
  pushRow(['Low / Charging', 'Needs attention', 'Normal bins: Low (Qty < Min Qty, shows in Low Stock). Batteries: Charging.', 'Amber in 3D room'], [13, 13, 23, 5], 24);
  pushRow(['Out / Quarantine', 'Empty / Bad', 'Normal bins: Out (Qty = 0). Batteries: Quarantine (kept off comp pit pack).', 'Red in 3D room'], [14, 14, 23, 5], 24);
  pushBlank();

  pushMerged('4. QUICK TIPS FOR TEAMMATES', 21, 24);
  pushRow(['Add a new part', 'Insert a row', 'Insert a row on the Inventory tab and copy the exact Slot ID (Keep) from that bin (see Room Map tab).', 'Multiple rows per bin OK'], [22, 25, 23, 5], 28);
  pushRow(['Remove a part', 'Delete the row', 'Delete the row on the Inventory tab — it disappears from that bin on the next 15s sync.', 'Keep other rows intact'], [22, 25, 23, 5], 28);
  pushRow(['Share with team', 'Copy team link', 'After connecting in the 3D app, click "Copy team link" and pin it in Slack/Discord — zero setup for teammates.', 'Auto-connects on open'], [22, 25, 23, 5], 28);

  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:D${r - 1}"/>
  <sheetViews><sheetView workbookViewId="0"/></sheetViews>
  <sheetFormatPr defaultRowHeight="22"/>
  <cols>${colsXml}</cols>
  <sheetData>${rows.join('')}</sheetData>
  <mergeCells count="${merges.length}">${merges.map((m) => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>
</worksheet>`;
}

function buildRoomMapSheetXml(SLOTS, FIXTURES = [], CATEGORY_META = {}) {
  const fixtureById = new Map((FIXTURES || []).map((f) => [f.id, f]));
  const ordered = sortSlotsByWalkOrder(SLOTS, FIXTURES);
  const headers = ['Slot ID', 'Room Side', 'Fixture', 'Bin / Shelf', 'Category', 'Items Listed', 'Status'];
  const widths = [14, 21, 27, 34, 24, 13, 13];
  const colsXml = widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');

  const rows = [
    `<row r="1" ht="28" customHeight="1">${headers.map((h, i) => cellStr(`${colRef(i)}1`, h, i < 3 ? 1 : 3)).join('')}</row>`,
  ];

  ordered.forEach((s, idx) => {
    const rn = idx + 2;
    const alt = idx % 2 === 1;
    const txt = alt ? 7 : 6;
    const num = alt ? 9 : 8;
    const { side, fixture } = getRoomLocation(s, fixtureById);
    const items = s.items || [];
    const catLabel = CATEGORY_META?.[s.category]?.label || s.category || '';
    let st = 'Full';
    if (s.battery) {
      st = prettyStatus(s, items[0]);
    } else if (items.some((it) => normalizeStatus(it.status, it.qty, it.min) === 'out')) {
      st = 'Out';
    } else if (items.some((it) => normalizeStatus(it.status, it.qty, it.min) === 'low')) {
      st = 'Low';
    }

    rows.push(
      `<row r="${rn}" ht="20" customHeight="1">${[
        cellStr(`A${rn}`, s.id, 4),
        cellStr(`B${rn}`, side, 5),
        cellStr(`C${rn}`, fixture, 5),
        cellStr(`D${rn}`, s.title || s.label || s.id, txt),
        cellStr(`E${rn}`, catLabel, alt ? 18 : 17),
        cellNum(`F${rn}`, items.length, num),
        cellStr(`G${rn}`, st, statusStyleId(st)),
      ].join('')}</row>`
    );
  });

  const lastRow = ordered.length + 1;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:G${lastRow}"/>
  <sheetViews>
    <sheetView workbookViewId="0">
      <pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rows.join('')}</sheetData>
  <autoFilter ref="A1:G${lastRow}"/>
</worksheet>`;
}

export function exportSlotsToXlsx(SLOTS, FIXTURES = [], CATEGORY_META = {}) {
  const invRows = buildInventoryRows(SLOTS, FIXTURES);

  const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet3.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`;

  const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbook = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <bookViews>
    <workbookView activeTab="0"/>
  </bookViews>
  <sheets>
    <sheet name="Inventory" sheetId="1" r:id="rId1"/>
    <sheet name="How to Edit" sheetId="2" r:id="rId2"/>
    <sheet name="Room Map" sheetId="3" r:id="rId3"/>
  </sheets>
</workbook>`;

  const wbRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/>
  <Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  return buildZipStore([
    { name: '[Content_Types].xml', content: contentTypes },
    { name: '_rels/.rels', content: rootRels },
    { name: 'xl/workbook.xml', content: workbook },
    { name: 'xl/_rels/workbook.xml.rels', content: wbRels },
    { name: 'xl/styles.xml', content: buildStylesXml() },
    { name: 'xl/worksheets/sheet1.xml', content: buildInventorySheetXml(invRows) },
    { name: 'xl/worksheets/sheet2.xml', content: buildGuideSheetXml(SLOTS.length, invRows.length) },
    { name: 'xl/worksheets/sheet3.xml', content: buildRoomMapSheetXml(SLOTS, FIXTURES, CATEGORY_META) },
  ]);
}

// ---- Live Polling Controller ----
export function createSheetsSync({ SLOTS, FIXTURES = [], CATEGORY_META = {}, cases, onSynced, onError } = {}) {
  let source = null;
  let timer = null;
  let lastHash = null;
  let syncing = false;
  let lastStats = null;
  let lastError = null;

  function saveUrl(raw) {
    try {
      if (raw) localStorage.setItem(STORAGE_URL_KEY, raw);
      else localStorage.removeItem(STORAGE_URL_KEY);
    } catch (_) {}
  }

  function loadInitialUrl() {
    try {
      const p = new URLSearchParams(window.location.search).get('sheet');
      if (p) return p;
    } catch (_) {}
    try {
      return localStorage.getItem(STORAGE_URL_KEY) || '';
    } catch (_) {
      return '';
    }
  }

  async function fetchUrlText(url) {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}_t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status} — make sure Share is set to "Anyone with the link" (Viewer)`);
    const text = await res.text();
    if (/<!doctype html|<html/i.test(text.slice(0, 300))) {
      throw new Error('Sheet is private — click Share → General access → "Anyone with the link" (Viewer)');
    }
    return text;
  }

  function parsePayload(text, kind) {
    if (kind === 'json') {
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? parsed : (parsed.rows || parsed.items || parsed.data || []);
    }
    return parseCsv(text);
  }

  function countValidSlots(rows) {
    const valid = new Set(SLOTS.map((s) => normId(s.id)));
    let hits = 0;
    for (const r of rows) {
      const id = pick(r, SLOT_ID_KEYS);
      if (id && valid.has(normId(id))) hits++;
    }
    return hits;
  }

  async function syncNow({ force = false } = {}) {
    if (!source || syncing) return null;
    const request = source;
    syncing = true;
    lastError = null;
    try {
      let text = '';
      let rows = [];
      let primaryErr = null;
      try {
        text = await fetchUrlText(source.fetchUrl);
        if (request !== source) return null;
        rows = parsePayload(text, request.kind);
      } catch (err) {
        if (/private/i.test(err?.message || '')) throw err;
        primaryErr = err;
      }

      if (request !== source) return null;
      // Smart fallback: if _3D_Sync isn't present (older or custom sheet) or primary tab has 0 bins,
      // try Inventory, explicit gid, and default first tab seamlessly.
      if (source.kind === 'csv' && source.sheetId && countValidSlots(rows) === 0) {
        const candidates = [
          `https://docs.google.com/spreadsheets/d/${source.sheetId}/gviz/tq?tqx=out:csv&sheet=_3D_Sync`,
          `https://docs.google.com/spreadsheets/d/${source.sheetId}/gviz/tq?tqx=out:csv&sheet=Inventory`,
          source.gid ? `https://docs.google.com/spreadsheets/d/${source.sheetId}/gviz/tq?tqx=out:csv&gid=${source.gid}` : null,
          `https://docs.google.com/spreadsheets/d/${source.sheetId}/gviz/tq?tqx=out:csv`,
        ].filter((u) => u && u !== source.fetchUrl);

        for (const altUrl of candidates) {
          try {
            const altText = await fetchUrlText(altUrl);
            if (source !== request) return null;
            const altRows = parsePayload(altText, 'csv');
            if (countValidSlots(altRows) > 0) {
              text = altText;
              rows = altRows;
              source.fetchUrl = altUrl;
              primaryErr = null;
              break;
            }
          } catch (altErr) {
            if (request !== source) return null;
            if (/private/i.test(altErr?.message || '')) throw altErr;
          }
        }
      }

      if (primaryErr && countValidSlots(rows) === 0) throw primaryErr;

      if (!rows.length || countValidSlots(rows) === 0) {
        throw new Error('No matching bins found — keep the Bin / Slot ID column from the template unchanged.');
      }

      const h = hashText(text);
      const changed = force || h !== lastHash;

      if (changed) {
        lastStats = applyRowsToSlots(rows, SLOTS, cases);
        lastHash = h;
        try { localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify({ url: source.raw, text })); } catch (_) {}
        if (typeof onSynced === 'function') onSynced({ ...lastStats, changed: true });
      } else {
        lastStats = { ...(lastStats || {}), updatedAt: Date.now() };
        if (typeof onSynced === 'function') onSynced({ ...lastStats, changed: false });
      }
      return lastStats;
    } catch (err) {
      if (request !== source) return null;
      lastError = err?.message || 'Could not reach Google Sheet';
      if (typeof onError === 'function') onError(lastError);
      return null;
    } finally {
      if (request === source) syncing = false;
    }
  }

  function startPolling() {
    stopPolling();
    timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      syncNow({ force: false });
    }, POLL_MS);
  }

  function stopPolling() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  async function connect(rawInput) {
    const parsed = parseSheetSource(rawInput);
    if (!parsed) {
      lastError = 'Paste a Google Sheets link (docs.google.com/spreadsheets/d/...) or published CSV URL';
      if (typeof onError === 'function') onError(lastError);
      return false;
    }
    stopPolling();
    if (source && source.raw !== parsed.raw) cases?.clearSheet(SLOTS);
    source = parsed;
    syncing = false;
    lastStats = null;
    lastHash = null;
    saveUrl(parsed.raw);
    const stats = await syncNow({ force: true });
    if (stats) {
      startPolling();
      return true;
    }
    return false;
  }

  function disconnect() {
    stopPolling();
    cases?.clearSheet(SLOTS);
    source = null;
    syncing = false;
    lastHash = null;
    lastStats = null;
    lastError = null;
    saveUrl('');
    try { localStorage.removeItem(STORAGE_CACHE_KEY); } catch (_) {}
  }

  function getShareUrl() {
    if (!source) return window.location.href;
    const u = new URL(window.location.href);
    u.searchParams.set('sheet', source.shareParam);
    return u.toString();
  }

  function triggerDownload(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  function downloadXlsxTemplate() {
    const bytes = exportSlotsToXlsx(SLOTS, FIXTURES, CATEGORY_META);
    const blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    triggerDownload(blob, 'tko1351-inventory-template.xlsx');
  }

  function downloadTemplate() {
    const csv = exportSlotsToCsv(SLOTS, FIXTURES);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    triggerDownload(blob, 'tko1351-inventory-template.csv');
  }

  function getTsvTemplate() {
    return exportSlotsToTsv(SLOTS, FIXTURES);
  }

  function getPreviewRows() {
    const rows = buildInventoryRows(SLOTS, FIXTURES);
    const pickIds = ['MC-2D', 'A1', 'BAT-01'];
    const found = [];
    for (const id of pickIds) {
      const r = rows.find((x) => x.slotId === id);
      if (r) found.push(r);
    }
    return found.length ? found : rows.slice(0, 3);
  }

  // Auto-connect on load if ?sheet=... or saved in localStorage
  const initial = loadInitialUrl();
  if (initial) {
    const parsed = parseSheetSource(initial);
    if (parsed) {
      source = parsed;
      try {
        const cached = JSON.parse(localStorage.getItem(STORAGE_CACHE_KEY) || 'null');
        if (cached && cached.url === parsed.raw && cached.text) {
          const rows = parsePayload(cached.text, parsed.kind);
          if (rows.length) {
            lastHash = hashText(cached.text);
            lastStats = applyRowsToSlots(rows, SLOTS, cases);
          }
        }
      } catch (_) {}
      setTimeout(() => { if (source === parsed) { syncNow({ force: !lastStats }); startPolling(); } }, 80);
    }
  }

  return {
    connect,
    disconnect,
    syncNow,
    getShareUrl,
    downloadXlsxTemplate,
    downloadTemplate,
    getTsvTemplate,
    getPreviewRows,
    nativeTemplateCopyUrl: NATIVE_TEMPLATE_COPY_URL,
    nativeTemplateViewUrl: NATIVE_TEMPLATE_VIEW_URL,
    getStatus: () => ({
      connected: !!source,
      rawUrl: source?.raw || '',
      syncing,
      stats: lastStats,
      error: lastError,
      pollSeconds: POLL_MS / 1000,
    }),
  };
}
