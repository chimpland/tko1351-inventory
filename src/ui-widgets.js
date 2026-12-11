// ui-widgets.js — Team 1351 Storage Room UI widgets & procedural sound.
// Zero-dependency browser ES Module. Pure DOM helpers styled with theme CSS
// variables only (see WIDGET_STYLES). Data objects passed in (slots, compartments,
// tools, cleanup items, delivery lines) are mutated in place by the interactive
// widgets *before* their callbacks fire, so callbacks only need to sync other views.

const SVG_NS = 'http://www.w3.org/2000/svg';
let uidCounter = 0;
const uid = (p = 'uiw') => `${p}${(++uidCounter).toString(36)}`;

// ---------------------------------------------------------------------------
// Defaults & configuration
// ---------------------------------------------------------------------------

const DEFAULT_CATEGORY_META = {
  fasteners: { label: 'Fasteners', color: '#e0a526', short: 'FST' },
  motion: { label: 'Motion', color: '#3b82f6', short: 'MOT' },
  electrical: { label: 'Electrical', color: '#ef4444', short: 'ELE' },
  controls: { label: 'Controls', color: '#8b5cf6', short: 'CTL' },
  tools: { label: 'Tools', color: '#64748b', short: 'TL' },
  raw_stock: { label: 'Raw Stock', color: '#94a3b8', short: 'STK' },
  pneumatics: { label: 'Pneumatics', color: '#06b6d4', short: 'PNU' },
  battery: { label: 'Battery', color: '#22c55e', short: 'BAT' },
  cargo: { label: 'Cargo', color: '#f97316', short: 'CGO' },
};

/** Real 12 × 33 ft corridor fixture anchors (mirrors data-model.js FIXTURES; used when no fixtures are supplied). */
export const DEFAULT_FIXTURES = [
  { id: 'SAFETY-CLEAN', name: 'Entry Safety & Shop Vac Wall', type: 'safety_wall', x: 3.3, z: 15.6, rotY: Math.PI, w: 3.6, d: 1.4, h: 6.2, color: '#dc2626', editable: true },
  { id: 'ENTRY-RACK', name: 'Front-Right Black Wire Rack', type: 'entry_rack', x: 5.15, z: 13.6, rotY: -Math.PI / 2, w: 3.2, d: 1.6, h: 5.4, color: '#334155', editable: true },
  { id: 'OMEGA-CASE', name: 'Omega Case (Team 1351 Mega Case)', type: 'omega_case', x: 4.65, z: 8.6, rotY: -Math.PI / 2, w: 6, d: 2.5, h: 6.33, color: '#2b2f36', editable: true },
  { id: 'L-RACK-BACK', name: 'Wire Rack Bays 1–3 (Over-Robot)', type: 'wire_rack', x: 5.15, z: 0.5, rotY: -Math.PI / 2, w: 9.3, d: 1.5, h: 6.5, color: '#c9ced4', editable: true },
  { id: 'L-RACK-LEFT', name: 'Wire Rack Bays 4–6 (Full-Height)', type: 'wire_rack', x: 4.95, z: -8.9, rotY: -Math.PI / 2, w: 9.3, d: 2, h: 6.5, color: '#94a3b8', editable: true },
  { id: 'SHOP-PRESS', name: 'Orange Hydraulic Shop Press', type: 'shop_press', x: 5.05, z: -14.7, rotY: -Math.PI / 2, w: 2, d: 1.6, h: 5.4, color: '#ea580c', editable: true },
  { id: 'HUSKY', name: 'Twin Husky Double-Door Cabinets', type: 'cabinet', x: 2.2, z: -15.6, rotY: 0, w: 5.6, d: 1.6, h: 6, color: '#374151', editable: true },
  { id: 'AIR-STATION', name: 'Air Compressor & Ladder Corner', type: 'air_station', x: -3.4, z: -15.4, rotY: 0, w: 3.4, d: 1.8, h: 4.4, color: '#0891b2', editable: true },
  { id: 'LUMBER-RACK', name: 'Wooden Raw-Stock & Sheet Rack', type: 'lumber_rack', x: -4.65, z: -10.8, rotY: Math.PI / 2, w: 7.4, d: 2.5, h: 4.4, color: '#b4834b', editable: true },
  { id: 'ROBOT-BAY', name: 'Robot Cart & Swerve Testbot Bay', type: 'robot_bay', x: -4.55, z: -4.2, rotY: Math.PI / 2, w: 5.4, d: 2.5, h: 3.2, color: '#0284c7', editable: true },
  { id: 'KENNEDY-2', name: 'Kennedy Chest 2 (Mechanical)', type: 'tool_chest', x: -5.15, z: 0.5, rotY: Math.PI / 2, w: 2.4, d: 1.5, h: 4.7, color: '#1f5fbf', editable: true },
  { id: 'KENNEDY-1', name: 'Kennedy Chest 1 (Electrical & Controls)', type: 'tool_chest', x: -5.15, z: 3.5, rotY: Math.PI / 2, w: 2.4, d: 1.5, h: 4.7, color: '#1f5fbf', editable: true },
  { id: 'OVERHEAD-STOCK', name: 'Overhead Cantilever Raw Stock Rack', type: 'stock_rack', x: -5.2, z: -1.4, rotY: Math.PI / 2, w: 13, d: 1.5, h: 2.4, y: 5.4, color: '#f2731c', editable: false },
  { id: 'SAW-STAND', name: 'Rolling Bandsaw / Chop Saw Stand', type: 'saw_stand', x: -4.95, z: 6.6, rotY: Math.PI / 2, w: 2.4, d: 1.9, h: 3.2, color: '#64748b', editable: true },
  { id: 'HW-CART', name: 'Rolling Hardware Akro-Bin Cart', type: 'cart', x: -5.1, z: 10.2, rotY: Math.PI / 2, w: 2.8, d: 1.6, h: 4.2, color: '#3a3f47', editable: true },
];

/** Storage corridor: 12 ft wide (X) × 33 ft long (Z). Entry door front-left on Z = +16.5. */
const ROOM = { x0: -6.0, x1: 6.0, z0: -16.5, z1: 16.5 };

const CONFIG = { categoryMeta: DEFAULT_CATEGORY_META, fixtures: null };

/** Optional: share CATEGORY_META / FIXTURES once so widgets need fewer options. */
export function configureWidgets({ categoryMeta, fixtures } = {}) {
  if (categoryMeta) CONFIG.categoryMeta = categoryMeta;
  if (fixtures) CONFIG.fixtures = fixtures;
}

/** Optional: inject WIDGET_STYLES once into a document. */
export function injectWidgetStyles(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || doc.getElementById('uiw-styles')) return;
  const style = doc.createElement('style');
  style.id = 'uiw-styles';
  style.textContent = WIDGET_STYLES;
  doc.head.appendChild(style);
}

// ---------------------------------------------------------------------------
// Small utilities
// ---------------------------------------------------------------------------

const toArray = (v) => (Array.isArray(v) ? v : v && typeof v === 'object' ? Object.values(v) : []);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const norm = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9#./]+/g, ' ').trim();
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function normColor(c) {
  if (typeof c === 'number' && Number.isFinite(c)) return '#' + (c >>> 0).toString(16).padStart(6, '0').slice(-6);
  if (typeof c === 'string' && c.trim()) return c.trim();
  return null;
}

function catColor(category, meta) {
  const m = (meta || CONFIG.categoryMeta || {})[category] || DEFAULT_CATEGORY_META[category];
  return normColor(m && m.color) || 'var(--primary)';
}
function catLabel(category, meta) {
  const m = (meta || CONFIG.categoryMeta || {})[category] || DEFAULT_CATEGORY_META[category];
  return (m && m.label) || category || '';
}

function hexToRgb(hex) {
  const m = String(hex || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return [255, 170, 0];
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function setStyle(el, style) {
  if (!style) return;
  if (typeof style === 'string') { el.setAttribute('style', style); return; }
  for (const [k, v] of Object.entries(style)) {
    if (v == null) continue;
    if (k.includes('-')) el.style.setProperty(k, String(v));
    else el.style[k] = v;
  }
}

function applyAttrs(el, attrs) {
  if (!attrs) return;
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.setAttribute('class', v);
    else if (k === 'style') setStyle(el, v);
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v === true) el.setAttribute(k, '');
    else el.setAttribute(k, String(v));
  }
}

function appendKids(el, kids) {
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

/** HTML element factory. */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  applyAttrs(el, attrs);
  appendKids(el, kids);
  return el;
}
/** SVG element factory. */
function sv(tag, attrs, ...kids) {
  const el = document.createElementNS(SVG_NS, tag);
  applyAttrs(el, attrs);
  appendKids(el, kids);
  return el;
}
function svgFromString(markup) {
  const wrap = document.createElement('div');
  wrap.innerHTML = markup.trim();
  return wrap.firstElementChild;
}

function flash(el, cls = 'is-flash', ms = 520) {
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth; // restart animation
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

function findSlot(slots, id) {
  if (!id) return null;
  for (const s of toArray(slots)) if (s && s.id === id) return s;
  return null;
}

function slotIdOf(x) {
  return typeof x === 'string' ? x : x && (x.slotId || x.id || x.targetSlotId);
}

// ---------------------------------------------------------------------------
// 1. soundFX — procedural Web Audio tactile synth (no audio files)
// ---------------------------------------------------------------------------

function createSoundFX() {
  let ctx = null;
  let master = null;
  let noiseBuf = null;
  let blocked = false;
  let gestured = false;
  let muted = false;
  try { muted = globalThis.localStorage?.getItem('uiw-sfx-muted') === '1'; } catch { /* storage blocked */ }

  function ensure() {
    if (blocked || !gestured) return null;
    if (!ctx) {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) { blocked = true; return null; }
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.ratio.value = 4;
        master.connect(comp);
        comp.connect(ctx.destination);
      } catch {
        blocked = true; ctx = null; master = null;
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      try { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } catch { /* ignore */ }
    }
    return ctx;
  }

  function unlock() { gestured = true; ensure(); }
  if (typeof window !== 'undefined' && window.addEventListener) {
    const opts = { capture: true, passive: true };
    const onGesture = () => {
      unlock();
      if (ctx) for (const t of ['pointerdown', 'keydown', 'touchstart']) window.removeEventListener(t, onGesture, opts);
    };
    for (const t of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(t, onGesture, opts);
  }

  function getNoise() {
    if (noiseBuf) return noiseBuf;
    const len = Math.floor(ctx.sampleRate * 0.6);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  function env(g, t0, peak, attack, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }

  function tone(t0, { type = 'sine', f0, f1, dur = 0.1, gain = 0.25, attack = 0.004, lp }) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    env(g, t0, gain, attack, dur);
    let node = o;
    if (lp) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = lp;
      o.connect(f); node = f;
    }
    node.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }

  function noise(t0, { dur = 0.05, gain = 0.2, type = 'bandpass', freq = 2000, freq1, q = 1.2, attack = 0.002 }) {
    const src = ctx.createBufferSource();
    src.buffer = getNoise();
    const f = ctx.createBiquadFilter();
    f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t0);
    if (freq1) f.frequency.exponentialRampToValueAtTime(freq1, t0 + dur);
    const g = ctx.createGain();
    env(g, t0, gain, attack, dur);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(t0); src.stop(t0 + dur + 0.03);
  }

  function play(fn) {
    if (muted) return;
    const c = ensure();
    if (!c || !master) return;
    try { fn(c.currentTime + 0.005); } catch { /* never throw from UI sounds */ }
  }

  return {
    /** Crisp plastic tick (button / compartment tap). */
    click() {
      play((t) => {
        noise(t, { dur: 0.028, gain: 0.22, freq: 3200, q: 2.5 });
        tone(t, { type: 'triangle', f0: 1900, f1: 1300, dur: 0.035, gain: 0.08 });
      });
    },
    /** Unpacking-style "item placed home": soft thump + woody knock + rising pop. */
    snapHome() {
      play((t) => {
        tone(t, { f0: 190, f1: 85, dur: 0.11, gain: 0.32 });
        noise(t, { dur: 0.045, gain: 0.2, freq: 1150, q: 3 });
        tone(t + 0.045, { type: 'triangle', f0: 620, f1: 680, dur: 0.09, gain: 0.11 });
        tone(t + 0.1, { type: 'triangle', f0: 930, f1: 990, dur: 0.12, gain: 0.09 });
      });
    },
    /** Slide-out whoosh with a falling tone (tool / box checked out). */
    checkout() {
      play((t) => {
        noise(t, { dur: 0.17, gain: 0.16, freq: 700, freq1: 2600, q: 1.4, attack: 0.03 });
        tone(t + 0.03, { type: 'triangle', f0: 720, f1: 430, dur: 0.16, gain: 0.1 });
      });
    },
    /** Dull low thud (error / missing / out of stock). */
    errorThud() {
      play((t) => {
        tone(t, { f0: 118, f1: 52, dur: 0.24, gain: 0.42 });
        tone(t, { type: 'square', f0: 74, f1: 48, dur: 0.18, gain: 0.07, lp: 340 });
        noise(t, { dur: 0.06, gain: 0.12, type: 'lowpass', freq: 500, q: 0.7 });
      });
    },
    /** Bright arpeggio chime for a WLED shelf light-up. */
    wledChime() {
      play((t) => {
        [880, 1108.73, 1318.51, 1760].forEach((f, i) =>
          tone(t + i * 0.068, { type: 'triangle', f0: f, dur: 0.48 - i * 0.05, gain: 0.11, attack: 0.006 }));
        tone(t + 0.27, { f0: 2637, dur: 0.35, gain: 0.03 });
      });
    },
    /** Checkout-counter barcode beep. */
    scanBeep() {
      play((t) => {
        tone(t, { type: 'square', f0: 1975, dur: 0.1, gain: 0.07, attack: 0.002, lp: 4200 });
        tone(t, { f0: 1975, dur: 0.11, gain: 0.12, attack: 0.002 });
      });
    },
    setMuted(v) {
      muted = !!v;
      try { globalThis.localStorage?.setItem('uiw-sfx-muted', muted ? '1' : '0'); } catch { /* ignore */ }
      if (!muted) unlock();
    },
    isMuted() { return muted; },
    /** Call from a user gesture to create/resume the AudioContext early. */
    unlock,
    isReady() { return !!ctx && ctx.state === 'running'; },
  };
}

export const soundFX = createSoundFX();

// ---------------------------------------------------------------------------
// 2. renderMiniQR — deterministic decorative 21×21 QR-style SVG
// ---------------------------------------------------------------------------

function hashSeed(str) {
  let x = 0x811c9dc5;
  for (const ch of String(str)) { x ^= ch.codePointAt(0); x = Math.imul(x, 0x01000193); }
  return x >>> 0;
}
function mulberry32(a) {
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function renderMiniQR(svgEl, seed = '') {
  const svg = svgEl && svgEl.namespaceURI === SVG_NS ? svgEl : sv('svg');
  const N = 21; const Q = 2; const S = N + Q * 2;
  const dark = Array.from({ length: N }, () => new Array(N).fill(false));
  const reserved = Array.from({ length: N }, () => new Array(N).fill(false));
  const finder = (ox, oy) => {
    for (let y = -1; y <= 7; y++) for (let x = -1; x <= 7; x++) {
      const gx = ox + x; const gy = oy + y;
      if (gx < 0 || gy < 0 || gx >= N || gy >= N) continue;
      reserved[gy][gx] = true;
      const inside = x >= 0 && x <= 6 && y >= 0 && y <= 6;
      dark[gy][gx] = inside && (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4));
    }
  };
  finder(0, 0); finder(N - 7, 0); finder(0, N - 7);
  for (let i = 8; i < N - 8; i++) {
    reserved[6][i] = reserved[i][6] = true;
    dark[6][i] = dark[i][6] = i % 2 === 0;
  }
  reserved[N - 8][8] = true; dark[N - 8][8] = true;
  const rng = mulberry32(hashSeed(seed));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!reserved[y][x]) dark[y][x] = rng() < 0.48;
  }
  let d = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (dark[y][x]) d += `M${x + Q} ${y + Q}h1v1h-1z`;
  svg.replaceChildren();
  applyAttrs(svg, {
    viewBox: `0 0 ${S} ${S}`, 'shape-rendering': 'crispEdges', role: 'img',
    'aria-label': `QR code for ${seed}`, class: 'uiw-qr',
  });
  svg.append(
    sv('rect', { width: S, height: S, rx: 1, style: 'fill:var(--card)' }),
    sv('path', { d, style: 'fill:var(--foreground)' }),
  );
  return svg;
}

// ---------------------------------------------------------------------------
// 3. renderSlotVisualPreview — Sortly-style 68×52 SVG photo-illustrations
// ---------------------------------------------------------------------------

const CUP_COLORS = ['#ef4444', '#f59e0b', '#facc15', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316', '#64748b'];
const TXT = 'style="font-family:var(--font-sans)"';

function stockRack(u, hi) {
  const ring = (i, y) => (i === hi ? `<rect x="3" y="${y - 10}" width="62" height="11.5" rx="2" fill="none" style="stroke:var(--primary)" stroke-width="1.1" stroke-dasharray="2 1.4"/>` : '');
  const tubes = [0, 1, 2].map((k) => `<rect x="5" y="${12 + k * 2.6}" width="58" height="2.3" rx=".4" fill="url(#m${u})" stroke="#7b848e" stroke-width=".25"/><rect x="5" y="${12.4 + k * 2.6}" width="1.6" height="1.5" fill="#4b5563"/>`).join('');
  const hex = [0, 1, 2, 3, 4, 5].map((k) => `<rect x="${6 + (k % 2) * 3}" y="${25.2 + k * 1.25}" width="${55 - (k % 3) * 4}" height="1" rx=".5" fill="url(#m${u})"/>`).join('');
  const sheets = `<rect x="6" y="36" width="56" height="2.2" fill="#bae6fd" fill-opacity=".7" stroke="#7dd3fc" stroke-width=".3"/><rect x="8" y="38.4" width="52" height="2" fill="#d6b07a"/><rect x="7" y="40.6" width="54" height="1.8" fill="#f1f5f9" stroke="#cbd5e1" stroke-width=".3"/>`;
  return `${tubes}${hex}${sheets}
    <rect x="9" y="6" width="3.4" height="42" fill="#ea580c"/><rect x="55.6" y="6" width="3.4" height="42" fill="#ea580c"/>
    <rect x="5" y="20" width="58" height="1.6" fill="#c2410c"/><rect x="5" y="33" width="58" height="1.6" fill="#c2410c"/><rect x="5" y="42.6" width="58" height="1.6" fill="#c2410c"/>
    ${ring(0, 21)}${ring(1, 34)}${ring(2, 44)}`;
}

function tub(u, inner) {
  return `<path d="M8 17h52l-4 27H12z" fill="#dbeafe" fill-opacity=".4" stroke="#94a3b8" stroke-width=".8"/>
    ${inner}
    <path d="M8 17h52l-4 27H12z" fill="#e0f2fe" fill-opacity=".22"/>
    <path d="M12 19 l-2 22" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>
    <rect x="6" y="13" width="56" height="5" rx="1.5" fill="#e0f2fe" fill-opacity=".75" stroke="#94a3b8" stroke-width=".6"/>
    <rect x="9" y="15.5" width="5" height="4" rx="1" fill="#2563eb"/><rect x="54" y="15.5" width="5" height="4" rx="1" fill="#2563eb"/>`;
}

function tierRing(hi, bands) {
  const b = bands[hi];
  return b ? `<rect x="3" y="${b[0]}" width="62" height="${b[1] - b[0]}" rx="2" fill="none" style="stroke:var(--primary)" stroke-width="1.1" stroke-dasharray="2 1.4"/>` : '';
}
const tierOf = (slot, dflt = -1) => (Number.isInteger(slot && slot.tierIdx) ? slot.tierIdx : dflt);
const slotText = (slot) => `${(slot && slot.title) || ''} ${(slot && slot.label) || ''} ${(slot && slot.containerSpec) || ''}`.toLowerCase();

const ILLUSTRATIONS = {
  belt_crate: () => `
    <path d="M9 19h50l-3 26H12z" fill="#1d5fc4"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${14 + i * 8.2}" y="24" width="4.6" height="7" rx="1" fill="#16489a"/><rect x="${14.6 + i * 8}" y="34" width="4.4" height="7" rx="1" fill="#16489a"/>`).join('')}
    <ellipse cx="21" cy="14" rx="8" ry="6" fill="none" stroke="#26262b" stroke-width="2.2"/>
    <ellipse cx="35" cy="12" rx="6" ry="7.5" fill="none" stroke="#3a3a40" stroke-width="2"/>
    <ellipse cx="47" cy="14.5" rx="7.5" ry="5" fill="none" stroke="#1c1c20" stroke-width="2.4"/>
    <rect x="7" y="15" width="54" height="5" rx="1" fill="#2f7be6"/>`,
  milk_crate: () => `
    <path d="M14 12c4-6 9-3 12 1" stroke="#111827" stroke-width="1.4" fill="none"/><path d="M38 13c3-7 10-6 12-1" stroke="#2563eb" stroke-width="1.4" fill="none"/>
    <path d="M10 16h48l-2 29H12z" fill="#f4f5f7" stroke="#c7ccd3" stroke-width=".8"/>
    <rect x="8" y="13" width="52" height="5" rx="1.2" fill="#ffffff" stroke="#c7ccd3" stroke-width=".8"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${14 + i * 7}" y="20.5" width="4.4" height="4.4" rx=".6" fill="#d9dde3"/><rect x="${14.4 + i * 6.9}" y="38" width="4.2" height="4.2" rx=".6" fill="#d9dde3"/>`).join('')}
    <rect x="16" y="27" width="36" height="8.5" rx="1" fill="#ffffff" stroke="#9aa3ad" stroke-width=".5"/>
    <text x="34" y="32.8" font-size="4.3" font-weight="800" text-anchor="middle" fill="#1f2937" ${TXT}>SPARE PROG</text>`,
  plywood_board: () => `
    <rect x="6" y="13" width="56" height="31" rx="1.5" fill="#d9b47c" stroke="#b98d52" stroke-width=".8"/>
    <path d="M8 21q14-2 28 0t25 0M8 30q12 2 26 0t27 0M8 39q15-2 30 0t23 0" stroke="#c79e62" stroke-width=".6" fill="none"/>
    <rect x="9" y="16" width="16" height="11" rx="1" fill="#3f4651"/><circle cx="12" cy="19" r=".9" fill="#22c55e"/><circle cx="15" cy="19" r=".9" fill="#f59e0b"/>
    <rect x="29" y="16" width="13" height="8" rx="1" fill="#c2410c"/><rect x="46" y="16" width="13" height="9" rx="1" fill="#f1f5f9" stroke="#cbd5e1" stroke-width=".4"/>
    <rect x="10" y="32" width="9" height="8" rx="1" fill="#111827"/><rect x="22" y="32" width="9" height="8" rx="1" fill="#111827"/><rect x="34" y="32" width="9" height="8" rx="1" fill="#1f2937"/>
    <path d="M25 22C31 30 40 28 47 34" stroke="#eab308" stroke-width="1" fill="none"/><path d="M25 23.4C31 31.4 40 29.4 47 35.4" stroke="#16a34a" stroke-width="1" fill="none"/>
    <path d="M33 24c0 4-14 3-17 8" stroke="#dc2626" stroke-width="1.2" fill="none"/><path d="M36 24c0 5-6 5-9 8" stroke="#111" stroke-width="1.2" fill="none"/>`,
  organizer: (u, slot) => {
    const comps = toArray(slot && slot.compartments);
    const cups = [];
    for (let i = 0; i < 10; i++) {
      const c = i % 5; const r = Math.floor(i / 5);
      const x = 9 + c * 10.2; const y = 13.5 + r * 14.5;
      const comp = comps[i];
      const fill = comp ? clamp(Number(comp.fill ?? (comp.status === 'out' ? 0 : comp.status === 'low' ? 0.25 : 0.85)), 0, 1) : 0.7;
      const ch = 10 * fill;
      cups.push(`<rect x="${x}" y="${y}" width="9.4" height="13" rx="1.2" fill="${CUP_COLORS[i]}"/><rect x="${x + 1}" y="${y + 1}" width="7.4" height="11" rx=".8" fill="#000" fill-opacity=".22"/>`);
      if (ch > 0.2) cups.push(`<rect x="${x + 1.3}" y="${y + 12 - ch}" width="6.8" height="${ch}" rx=".6" fill="url(#m${u})"/>`);
    }
    return `<rect x="6" y="10" width="56" height="34" rx="3" fill="#1f2328"/><rect x="8" y="12" width="52" height="30" rx="2" fill="#2b3036"/>
      ${cups.join('')}<rect x="6" y="10" width="56" height="34" rx="3" fill="#cfe3ff" fill-opacity=".1"/>
      <rect x="29" y="42" width="10" height="3" rx="1" fill="#f97316"/>`;
  },
  clear_tub_kraken: (u) => tub(u, `
    <rect x="18" y="22" width="26" height="17" rx="3" fill="#111318"/>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${20 + i * 4.6}" y="22.6" width="1.4" height="15.8" fill="#26292f"/>`).join('')}
    <rect x="18" y="28.4" width="26" height="2.2" fill="#f97316"/>
    <rect x="43" y="24" width="5" height="13" rx="1.5" fill="#9ca3af"/><rect x="48" y="29" width="6" height="2.6" fill="#e5e7eb"/>`),
  tub: (u) => tub(u, `
    <rect x="15" y="27" width="12" height="13" rx="1" fill="#f59e0b"/><rect x="29" y="24" width="10" height="16" rx="1" fill="#3b82f6"/>
    <rect x="41" y="29" width="11" height="11" rx="1" fill="#22c55e"/><circle cx="22" cy="24" r="3" fill="url(#m${u})"/>`),
  drawer: (u, slot) => {
    const missing = toArray(slot && slot.tools).some((t) => t && t.present === false);
    return `<path d="M10 9h48l4 25H6z" fill="#2a2d31"/>
      <path d="M10 9h48l4 25H6z" fill="none" stroke="#1d4ed8" stroke-width="1"/>
      <rect x="15" y="14" width="20" height="3" rx="1.5" fill="url(#m${u})"/><circle cx="14" cy="15.5" r="3" fill="url(#m${u})"/><circle cx="36" cy="15.5" r="2.6" fill="url(#m${u})"/>
      <rect x="13" y="22" width="9" height="4.5" rx="2" fill="#dc2626"/><rect x="22" y="23.4" width="16" height="1.6" fill="url(#m${u})"/>
      <path d="M42 13l13 6-1.2 1.8-11.8-5z" fill="#2563eb"/><path d="M42 23l13-5-.8-2-12.2 4.6z" fill="#2563eb"/>
      ${missing ? '<rect x="40" y="24.5" width="16" height="6" rx="1.5" fill="none" style="stroke:var(--destructive)" stroke-width=".9" stroke-dasharray="1.6 1"/>' : '<rect x="41" y="25" width="14" height="5" rx="1" fill="url(#m' + u + ')"/>'}
      <rect x="4" y="33" width="60" height="11" rx="1.5" fill="#1d4ed8"/><rect x="4" y="33" width="60" height="1.5" fill="#3b82f6"/>
      <rect x="16" y="36.5" width="36" height="3" rx="1.5" fill="url(#m${u})"/>`;
  },
  battery: (u, slot) => {
    const b = (slot && slot.battery) || {};
    const led = b.state === 'quarantine' ? '#ef4444' : b.state === 'charging' ? '#f59e0b' : '#22c55e';
    return `<path d="M19.5 14C22 5 44 5 50 12" stroke="#dc2626" stroke-width="1.8" fill="none"/><path d="M38.5 14C41 8.5 46 8.5 50 14" stroke="#111" stroke-width="1.8" fill="none"/>
      <rect x="17" y="13.5" width="5" height="4" fill="#9ca3af"/><rect x="36" y="13.5" width="5" height="4" fill="#9ca3af"/>
      <rect x="12" y="17" width="34" height="27" rx="2.5" fill="#111827"/><rect x="12" y="17" width="34" height="4" rx="1.5" fill="#1f2937"/>
      <rect x="16" y="24" width="26" height="13" rx="1" fill="#f8fafc"/>
      <text x="29" y="30.4" font-size="5" font-weight="800" text-anchor="middle" fill="#111827" ${TXT}>12V</text>
      <text x="29" y="35" font-size="3" text-anchor="middle" fill="#475569" ${TXT}>18Ah SLA</text>
      <rect x="48" y="9" width="14" height="10" rx="1.5" fill="#dc2626" stroke="#991b1b" stroke-width=".6"/>
      <rect x="50.6" y="12" width="3.4" height="4" fill="#d1d5db"/><rect x="56" y="12" width="3.4" height="4" fill="#d1d5db"/>
      <circle cx="41.5" cy="40.5" r="1.7" fill="${led}"/>
      ${Number.isFinite(b.v) ? `<text x="55" y="31" font-size="5" font-weight="700" text-anchor="middle" style="fill:var(--foreground);font-family:var(--font-mono)">${esc(Number(b.v).toFixed(1))}V</text>` : ''}`;
  },
  stock_tubes: (u, slot) => stockRack(u, Number.isInteger(slot && slot.tierIdx) ? slot.tierIdx : 0),
  hex_shaft: (u, slot) => stockRack(u, Number.isInteger(slot && slot.tierIdx) ? slot.tierIdx : 1),
  sheets: (u, slot) => stockRack(u, Number.isInteger(slot && slot.tierIdx) ? slot.tierIdx : 2),
  cart_bins: (u, slot) => {
    const colors = ['#facc15', '#22c55e', '#3b82f6', '#e7d8b5'];
    const hi = Number.isInteger(slot && slot.tierIdx) ? slot.tierIdx : -1;
    let bins = '';
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = 10.5 + c * 12; const y = 9.5 + r * 11.6;
      bins += `<path d="M${x} ${y + 1.5}h11l-1 8.6h-9z" fill="${colors[(c + r) % 4]}"/><rect x="${x + 2.6}" y="${y + 4.6}" width="5.8" height="2.4" rx=".4" fill="#fff" fill-opacity=".85"/>`;
    }
    const ring = hi >= 0 ? `<rect x="8.5" y="${8.6 + hi * 11.6}" width="51" height="11.6" rx="1.5" fill="none" style="stroke:var(--primary)" stroke-width="1.1" stroke-dasharray="2 1.4"/>` : '';
    return `<rect x="8" y="8" width="52" height="36" rx="1.5" fill="none" stroke="#6b7280" stroke-width="1.6"/>
      <path d="M8 20.4h52M8 32h52" stroke="#6b7280" stroke-width="1.2"/>${bins}${ring}
      <circle cx="13" cy="46.4" r="2.4" fill="#111"/><circle cx="55" cy="46.4" r="2.4" fill="#111"/>`;
  },
  foam_noodles: () => `
    <rect x="8" y="38" width="52" height="6" rx="1" fill="#9ca3af"/>
    <rect x="6" y="30" width="56" height="7.4" rx="3.7" fill="#ec4899"/><circle cx="9.7" cy="33.7" r="1.4" fill="#831843"/>
    <rect x="9" y="22.6" width="53" height="7.4" rx="3.7" fill="#22c55e"/><circle cx="12.7" cy="26.3" r="1.4" fill="#14532d"/>
    <rect x="6" y="15.2" width="50" height="7.4" rx="3.7" fill="#facc15"/><circle cx="9.7" cy="18.9" r="1.4" fill="#713f12"/>`,
  power_saw: (u) => `
    <rect x="6" y="36" width="56" height="8" rx="2" fill="#374151"/>
    <circle cx="23" cy="25" r="11.5" fill="url(#m${u})" stroke="#6b7280" stroke-width=".8" stroke-dasharray="1.4 .8"/><circle cx="23" cy="25" r="2" fill="#374151"/>
    <path d="M10 22a13.5 13.5 0 0 1 26-2h3v6h-29z" fill="#f59e0b"/>
    <rect x="34" y="17" width="20" height="14" rx="4" fill="#d97706"/>
    <path d="M44 17c2-8 14-8 15 2l-1 10" stroke="#1f2937" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  // ---- Corridor fixtures (real walkthrough) -------------------------------
  robot: (u, slot) => {
    const t = slotText(slot);
    const bump = /red/.test(t) && !/blue/.test(t) ? '#dc2626' : '#1d4ed8';
    const onCart = /cart/.test(t);
    const bot = `
      <path d="M12 17l22-8 22 8z" fill="#14b8a6"/><rect x="13" y="17" width="42" height="2" fill="#0f766e"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${16 + i * 8}" y="19" width="3" height="10" fill="#99f6e4"/>`).join('')}
      <rect x="14" y="19" width="40" height="10" fill="#0f766e" fill-opacity=".35"/>
      <rect x="7" y="28" width="54" height="9" rx="3.5" fill="${bump}"/><rect x="7" y="28" width="54" height="2" rx="1" fill="#fff" fill-opacity=".18"/>
      <text x="34" y="34.9" font-size="5.6" font-weight="900" text-anchor="middle" fill="#fff" ${TXT}>1351</text>
      <circle cx="15" cy="38.6" r="2.6" fill="#111"/><circle cx="53" cy="38.6" r="2.6" fill="#111"/>`;
    if (!onCart) return bot;
    return `<g transform="translate(0 -3)">${bot}</g>
      <rect x="5" y="38" width="58" height="3.4" rx="1" fill="#1f2937"/><path d="M8 38l4-4M60 38l-4-4" stroke="#14b8a6" stroke-width="1.4"/>
      <path d="M61 38V22h3" stroke="#111827" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <circle cx="11" cy="45" r="2.2" fill="#111"/><circle cx="57" cy="45" r="2.2" fill="#111"/>`;
  },
  chassis: (u, slot) => {
    const t = slotText(slot);
    const swerve = /swerve|mk4/.test(t);
    const elevator = /elevator/.test(t);
    const wheelsX = swerve ? [14, 54] : [14, 34, 54];
    const wheels = wheelsX.map((x) => `<circle cx="${x}" cy="39" r="5" fill="#111"/><circle cx="${x}" cy="39" r="1.8" fill="#9ca3af"/>`).join('');
    const pods = swerve
      ? [10, 50].map((x) => `<rect x="${x}" y="24" width="8" height="7" rx="1.2" fill="#374151"/><rect x="${x + 1.5}" y="20" width="5" height="4.5" rx="1" fill="#f97316"/>`).join('')
      : '<rect x="20" y="24" width="8" height="6" rx="2.6" fill="#6b7280"/><rect x="40" y="24" width="8" height="6" rx="2.6" fill="#6b7280"/>';
    const elev = elevator
      ? `<rect x="27" y="5" width="2.6" height="26" fill="url(#m${u})" stroke="#94a3b8" stroke-width=".3"/><rect x="38.4" y="5" width="2.6" height="26" fill="url(#m${u})" stroke="#94a3b8" stroke-width=".3"/>
         <rect x="26" y="13" width="16" height="4" rx=".6" fill="#64748b"/>`
      : '';
    const pdh = swerve ? '<rect x="25" y="25.5" width="18" height="5" rx="1" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".4"/><rect x="27" y="27" width="14" height="2" fill="#dc2626" fill-opacity=".7"/>' : '';
    return `${elev}${pods}${pdh}
      <rect x="7" y="31" width="54" height="5" rx="1" fill="url(#m${u})" stroke="#94a3b8" stroke-width=".5"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<circle cx="${11 + i * 6.6}" cy="33.5" r=".7" fill="#64748b"/>`).join('')}
      ${wheels}`;
  },
  safety_wall: () => `
    <rect x="3" y="8" width="62" height="2" rx="1" fill="#6b7280"/>
    <path d="M7 12q6-4 12 0v11q-6 5-12 0z" fill="#111827"/><rect x="10" y="15" width="6" height="3" rx=".6" fill="#22d3ee" fill-opacity=".75"/>
    <path d="M9 23q2-4 3.5-1 1.2-3 3 .5 1-2 2 .5" fill="#f97316"/>
    <path d="M22 18a5 5 0 0 1 10 0" stroke="#111" stroke-width="1.4" fill="none"/>
    <rect x="20.5" y="17" width="3.4" height="6.5" rx="1.6" fill="#dc2626"/><rect x="30.1" y="17" width="3.4" height="6.5" rx="1.6" fill="#dc2626"/>
    <rect x="37.3" y="9" width="1.4" height="29" fill="#a16207"/><path d="M33 37h10l2 8H31z" fill="#d4a24c"/><path d="M34 39v5M37 39v5M40 39v5" stroke="#b7862f" stroke-width=".5"/>
    <path d="M51 26c-6-5-12 0-9 9" stroke="#1f2937" stroke-width="1.6" fill="none"/>
    <rect x="47" y="27" width="15" height="17" rx="3" fill="#b91c1c"/><rect x="47" y="24.5" width="15" height="5" rx="2" fill="#111827"/>
    <rect x="50" y="33" width="9" height="3" rx=".6" fill="#111827"/><circle cx="50" cy="45" r="1.5" fill="#111"/><circle cx="59" cy="45" r="1.5" fill="#111"/>`,
  shop_press: (u) => `
    <circle cx="59" cy="15" r="4" fill="none" stroke="#9ca3af" stroke-width="1"/><circle cx="59" cy="15" r="2.6" fill="none" stroke="#9ca3af" stroke-width=".8"/>
    <rect x="15" y="6" width="4" height="38" fill="#ea580c"/><rect x="45" y="6" width="4" height="38" fill="#ea580c"/>
    <rect x="13" y="5" width="38" height="5" rx="1" fill="#f97316"/>
    <rect x="13" y="28" width="38" height="3.6" fill="#c2410c"/>${[0, 1, 2, 3].map((i) => `<circle cx="${17 + i * 10}" cy="29.8" r=".7" fill="#7c2d12"/>`).join('')}
    <rect x="28" y="10" width="8" height="10" rx="1.2" fill="#111827"/><rect x="30.5" y="20" width="3" height="5" fill="url(#m${u})"/><rect x="28" y="25" width="8" height="2" rx=".4" fill="#6b7280"/>
    <path d="M36 15l9-5" stroke="#374151" stroke-width="1.2" stroke-linecap="round"/><circle cx="23" cy="15" r="2.6" fill="#f8fafc" stroke="#475569" stroke-width=".6"/>
    <rect x="10" y="43" width="14" height="2.2" rx=".6" fill="#c2410c"/><rect x="40" y="43" width="14" height="2.2" rx=".6" fill="#c2410c"/>`,
  air_station: (u) => `
    <path d="M3 7h27v6" stroke="#b45309" stroke-width="1.4" fill="none"/><rect x="28.6" y="12" width="2.8" height="3" rx=".5" fill="#facc15"/>
    <ellipse cx="18" cy="13" rx="7" ry="4" fill="none" stroke="#facc15" stroke-width="1.3"/><ellipse cx="19.5" cy="14.4" rx="6.4" ry="3.6" fill="none" stroke="#eab308" stroke-width="1.1"/>
    <rect x="11" y="21" width="16" height="8.5" rx="2" fill="#1f2937"/>${[0, 1, 2].map((i) => `<rect x="${13 + i * 4}" y="23" width="2.2" height="4.5" rx=".6" fill="#374151"/>`).join('')}
    <circle cx="31" cy="24.5" r="2.5" fill="#f8fafc" stroke="#475569" stroke-width=".6"/><circle cx="36.5" cy="24.5" r="2.5" fill="#f8fafc" stroke="#475569" stroke-width=".6"/>
    <path d="M31 24.5l1-1.4M36.5 24.5l-1.2-1" stroke="#dc2626" stroke-width=".5"/>
    <rect x="5" y="29" width="34" height="12" rx="6" fill="#0e7490"/><rect x="8" y="31" width="28" height="1.6" rx=".8" fill="#fff" fill-opacity=".25"/>
    <circle cx="10" cy="42.5" r="2.6" fill="#111"/><circle cx="34" cy="42.5" r="2.6" fill="#111"/>
    <rect x="45" y="5" width="16" height="3" rx="1" fill="#475569"/>
    <rect x="46" y="7" width="2" height="38" fill="url(#m${u})" stroke="#94a3b8" stroke-width=".3"/><rect x="58" y="7" width="2" height="38" fill="url(#m${u})" stroke="#94a3b8" stroke-width=".3"/>
    ${[16, 26, 36].map((y) => `<rect x="46" y="${y}" width="14" height="2" rx=".4" fill="#94a3b8"/>`).join('')}`,
  bandsaw: (u) => `
    <rect x="58" y="6" width="7" height="2.2" rx=".5" fill="#d6a76a"/><rect x="58" y="10" width="7" height="2.2" rx=".5" fill="#d6a76a"/><path d="M60 8.2v1.8M63 8.2v1.8" stroke="#6b7280" stroke-width=".6"/>
    <path d="M16 20l26-10h10v9H18z" fill="#f59e0b"/><circle cx="21" cy="17.5" r="3.6" fill="#d97706"/><circle cx="48" cy="14" r="3.6" fill="#d97706"/>
    <path d="M21 20.6h28" stroke="#e5e7eb" stroke-width=".9"/><rect x="50" y="6" width="5" height="4" rx="1" fill="#374151"/>
    <rect x="10" y="21" width="46" height="5" rx="1" fill="#475569"/><rect x="33" y="17.5" width="5" height="3.6" fill="#1f2937"/>
    <rect x="7" y="26" width="54" height="3.6" rx="1" fill="#64748b"/>
    <path d="M13 29.6l-4 13M55 29.6l4 13" stroke="#64748b" stroke-width="2"/><rect x="11" y="37" width="46" height="2" fill="#94a3b8"/>
    <circle cx="18" cy="35" r="2" fill="none" stroke="url(#m${u})" stroke-width="1"/>
    <circle cx="9" cy="44" r="2" fill="#111"/><circle cx="59" cy="44" r="2" fill="#111"/>`,
  lumber_rack: (u, slot) => {
    const hi = tierOf(slot);
    const tubes = [0, 1, 2, 3].map((c) => [0, 1].map((r) => `<rect x="${12 + c * 12 + r * 4}" y="${23 + r * 3.6}" width="3.2" height="2.6" fill="#cbd5e1" stroke="#64748b" stroke-width=".35"/><rect x="${12.8 + c * 12 + r * 4}" y="${23.6 + r * 3.6}" width="1.6" height="1.4" fill="#475569"/>`).join('')).join('');
    return `
      <rect x="11" y="10" width="11" height="7" rx=".6" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".5"/><text x="16.5" y="15.2" font-size="4" font-weight="800" text-anchor="middle" fill="#111827" ${TXT}>13</text>
      <path d="M26 17v-6h10v3h6v3z" fill="#d9b47c" stroke="#b98d52" stroke-width=".5"/><rect x="45" y="11" width="12" height="6" rx="1" fill="#1f2937"/>
      <rect x="5" y="17" width="58" height="2.4" fill="#c99a5b"/>
      ${[20, 32, 44].map((x) => `<rect x="${x}" y="19.4" width="1.4" height="11.6" fill="#b4834b"/>`).join('')}${tubes}
      <circle cx="54" cy="27" r="1.6" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".4"/><circle cx="57.6" cy="27" r="1.6" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".4"/>
      <rect x="5" y="31" width="58" height="2.2" fill="#c99a5b"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect x="${12 + i * 4.2}" y="33.6" width="2.6" height="11" fill="#111827" transform="rotate(-6 ${13 + i * 4.2} 44)"/>`).join('')}
      ${[0, 1, 2].map((i) => `<rect x="${38 + i * 5.6}" y="33.6" width="3.6" height="11" fill="#d9b47c" stroke="#b98d52" stroke-width=".4" transform="rotate(-5 ${40 + i * 5.6} 44)"/>`).join('')}
      <path d="M60 34v8" stroke="#f97316" stroke-width="1.4"/><rect x="58.6" y="33" width="3" height="2" fill="#ea580c"/>
      <rect x="5" y="6" width="3" height="40" fill="#b4834b"/><rect x="60" y="6" width="3" height="40" fill="#b4834b"/>
      ${tierRing(hi, [[7, 19.8], [19.8, 31.4], [31.4, 46]])}`;
  },
  entry_rack: (u, slot) => {
    const hi = tierOf(slot);
    const shelf = (y) => `<rect x="7" y="${y}" width="54" height="1.4" fill="#1f2937"/><path d="M9 ${y + 0.7}h50" stroke="#475569" stroke-width=".4" stroke-dasharray=".8 1.2"/>`;
    return `
      <rect x="10" y="9" width="21" height="8" rx=".8" fill="#2563eb"/><text x="20.5" y="14" font-size="2.9" font-weight="800" text-anchor="middle" fill="#fff" ${TXT}>GLUE GUNS</text>
      <ellipse cx="42" cy="12.5" rx="6" ry="4" fill="none" stroke="#111827" stroke-width="1.3"/><ellipse cx="43.5" cy="13.4" rx="5.4" ry="3.4" fill="none" stroke="#1f2937" stroke-width="1.1"/>
      <path d="M50 17v-5q4-2 7 1v4z" fill="#1e40af"/>
      ${shelf(17)}
      <path d="M12 29v-5q0-3 3-3h3q2 0 2 3v5z" fill="#c8a165"/><path d="M21 29v-5q0-3 3-3h3q2 0 2 3v5z" fill="#94a3b8"/>
      <path d="M36 22h8v7h-3v-4h-5z" fill="#f97316"/><rect x="41" y="20" width="1.4" height="9" fill="#9ca3af"/>
      <path d="M48 29l3-6 3 6z" fill="#facc15"/><rect x="50.4" y="20" width="1.2" height="3.4" fill="#374151"/>
      ${shelf(29.6)}
      <rect x="11" y="33" width="20" height="10" rx="1.6" fill="#0d9488"/><rect x="18" y="31.6" width="6" height="2" rx="1" fill="#134e4a"/><rect x="13" y="37" width="16" height="1" fill="#134e4a"/>
      <rect x="34" y="31.5" width="24" height="11.5" rx="3" fill="#dc2626" transform="rotate(-8 46 37)"/>
      <text x="46" y="39.2" font-size="5" font-weight="900" text-anchor="middle" fill="#fff" transform="rotate(-8 46 37)" ${TXT}>1351</text>
      ${shelf(43)}
      <rect x="6" y="5" width="2" height="41" fill="#111827"/><rect x="60" y="5" width="2" height="41" fill="#111827"/>
      ${tierRing(hi, [[6.5, 18.8], [18.8, 31.2], [31.2, 44.8]])}`;
  },
  tool_cases: () => `
    <path d="M6 22h18l-1 22H7z" fill="#f4f5f7" stroke="#c7ccd3" stroke-width=".7"/><rect x="5" y="20" width="20" height="3.4" rx="1" fill="#fff" stroke="#c7ccd3" stroke-width=".6"/>
    ${[0, 1, 2].map((i) => `<rect x="${9 + i * 5}" y="27" width="3" height="3" rx=".5" fill="#d9dde3"/><rect x="${9 + i * 5}" y="36" width="3" height="3" rx=".5" fill="#d9dde3"/>`).join('')}
    <circle cx="13" cy="18.5" r="3.6" fill="none" stroke="#6b7280" stroke-width=".8" stroke-dasharray="1 .7"/>
    <rect x="27" y="19" width="22" height="25" rx="2.2" fill="#84cc16"/><rect x="27" y="27" width="22" height="2" fill="#3f6212"/>
    <rect x="33" y="16" width="10" height="3.4" rx="1.6" fill="none" stroke="#1f2937" stroke-width="1.4"/><rect x="30" y="34" width="16" height="5" rx="1" fill="#1a2e05" fill-opacity=".55"/>
    <rect x="51" y="27" width="12" height="17" rx="2" fill="#1f2937"/><rect x="51" y="33" width="12" height="1.6" fill="#16a34a"/>`,
  bench: () => `
    <rect x="8" y="28" width="4" height="16" fill="#6b7280"/><rect x="56" y="28" width="4" height="16" fill="#6b7280"/>
    <rect x="4" y="18" width="60" height="9" rx="1" fill="#e3b778"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => `<rect x="${7 + i * 4.2}" y="18" width=".6" height="9" fill="#cf9d5c"/>`).join('')}
    <rect x="4" y="26" width="60" height="2.2" fill="#b98a4e"/>
    <rect x="4" y="12" width="11" height="6.5" rx="1" fill="#374151"/><rect x="15" y="14" width="4" height="2.6" fill="#9ca3af"/>
    <rect x="40" y="14" width="9" height="4" rx="1" fill="#dc2626"/><circle cx="56" cy="16" r="2" fill="#9ca3af"/>`,
  power: () => `
    <path d="M10 38c-4 4 4 8 14 6" stroke="#111827" stroke-width="1.6" fill="none"/>
    <rect x="6" y="30" width="38" height="9" rx="2" fill="#111827"/>
    ${[0, 1, 2, 3].map((i) => `<rect x="${10 + i * 8}" y="32.5" width="4.6" height="4" rx=".8" fill="#374151"/>`).join('')}
    <circle cx="41" cy="34.5" r="1.2" fill="#ef4444"/>
    <rect x="38" y="11" width="24" height="18" rx="2" fill="#dc2626"/><rect x="41" y="13.5" width="18" height="5" rx="1" fill="#7f1d1d"/>
    <circle cx="44" cy="24" r="1.2" fill="#22c55e"/><circle cx="48" cy="24" r="1.2" fill="#22c55e"/><circle cx="52" cy="24" r="1.2" fill="#f59e0b"/>`,
  cargo: () => `
    <path d="M10 18h48l-3 26H13z" fill="#1f2937"/><rect x="8" y="13" width="52" height="6" rx="1.5" fill="#facc15"/>
    <rect x="13" y="23" width="7" height="2.6" rx="1" fill="#0b0f14"/><rect x="48" y="23" width="7" height="2.6" rx="1" fill="#0b0f14"/>
    <rect x="25" y="28" width="18" height="8" rx="1" fill="#f8fafc"/>
    <text x="34" y="33.6" font-size="4.2" font-weight="800" text-anchor="middle" fill="#111827" ${TXT}>CARGO</text>`,
  cabinet: () => `
    <rect x="19" y="10" width="30" height="3" rx=".6" fill="#2a2d31"/>
    <rect x="20" y="12.5" width="28" height="35" rx="1" fill="#15171a"/><path d="M34 13v34" stroke="#2f3338" stroke-width=".8"/>
    <rect x="31" y="26" width="1.6" height="8" rx=".8" fill="#cbd5e1"/><rect x="35.4" y="26" width="1.6" height="8" rx=".8" fill="#cbd5e1"/>
    <rect x="28.5" y="8.6" width="11" height="1.6" fill="#ea580c"/><path d="M30.2 9 34 1.6 37.8 9z" fill="#f97316"/><path d="M31.6 6.2h4.8l.6 1.3h-6z" fill="#fff"/>`,
  boxes: () => `
    <rect x="8" y="22" width="24" height="22" rx="1" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".6"/><rect x="8" y="30" width="24" height="3" fill="#f97316"/>
    <rect x="34" y="16" width="26" height="28" rx="1" fill="#111827"/><rect x="34" y="27" width="26" height="3" fill="#f97316"/>
    <text x="47" y="38" font-size="3.6" font-weight="700" text-anchor="middle" fill="#e5e7eb" ${TXT}>MOTOR</text>`,
  box: () => `
    <rect x="12" y="20" width="44" height="24" rx="1" fill="#c89b63"/><rect x="10" y="16" width="48" height="5.5" rx="1" fill="#d6ad74"/>
    <rect x="32" y="16" width="4" height="28" fill="#e8cf9e" fill-opacity=".85"/><rect x="16" y="27" width="12" height="8" rx=".8" fill="#fff"/>`,
};

const KIND_STYLE = {
  battery: 'battery', drawer: 'drawer', cart_tier: 'cart_bins', cabinet: 'cabinet', bench: 'bench',
  power: 'power', cargo: 'cargo', organizer: 'organizer',
};

const STYLE_RULES = [
  ['milk_crate', /milk|spare prog|first crate/],
  ['belt_crate', /belt/],
  ['clear_tub_kraken', /kraken|falcon|neo|motor/],
  ['plywood_board', /plywood|test board|electronics board|e-board|board/],
  ['battery', /battery|mk ?12|sb50/],
  ['drawer', /drawer|kennedy|tool ?chest/],
  ['organizer', /organizer|10-comp|compartment|cups/],
  ['cabinet', /cabinet/],
  ['cart_bins', /cart|bins?\b/],
  ['hex_shaft', /hex shaft|hex|shaft|rod/],
  ['sheets', /polycarb|sheet|pvc|delrin|lumber/],
  ['stock_tubes', /tube|tubing|alu|stock/],
  ['foam_noodles', /noodle|foam|pool/],
  ['power_saw', /saw|power tool|drill press/],
  ['bench', /bench|butcher/],
  ['power', /power|charger|strip/],
  ['cargo', /cargo|tote/],
  ['boxes', /boxes|motor box|product/],
  ['clear_tub_kraken', /clear tub/],
  ['tub', /tub|bin/],
  ['milk_crate', /crate/],
];

// Container-only photo styles: decide from the slot's contents instead.
const GENERIC_STYLE_FALLBACK = { shelf_crate: 'tub', shelf_open: 'boxes', cabinet_shelf: 'cabinet', generic: 'box', default: 'box' };

// Fixture-specific scenes from the corridor walkthrough win over generic photoStyles
// (e.g. SAFE-1 / PRESS-1 / AIR-1 / SAW-1 all share photoStyle "power_tools").
const ZONE_STYLE = {
  safety_wall: 'safety_wall', shop_press: 'shop_press', air_station: 'air_station',
  saw_stand: 'bandsaw', lumber_rack: 'lumber_rack', entry_rack: 'entry_rack',
};

function pickPhotoStyle(slot) {
  const ps = String((slot && slot.photoStyle) || '').toLowerCase().trim();
  if (slot && ZONE_STYLE[slot.zone]) return ZONE_STYLE[slot.zone];
  if (slot && (slot.kind === 'robot_floor' || slot.zone === 'robot_bay' || slot.zone === 'rack_floor')) {
    return /bumper|comp(etition)? robot|parthenon/.test(slotText(slot)) ? 'robot' : 'chassis';
  }
  if (ps === 'power_tools') return /saw|grinder|blade/.test(`${slot.title} ${slot.label}`.toLowerCase()) ? 'power_saw' : 'tool_cases';
  if (ps && ILLUSTRATIONS[ps]) return ps;
  const psWords = ps.replace(/[_-]+/g, ' ');
  if (ps && !GENERIC_STYLE_FALLBACK[ps]) {
    for (const [k, re] of STYLE_RULES) {
      if (!re.test(psWords)) continue;
      // A plain tub that holds motors gets the Kraken-in-tub illustration.
      if (k === 'tub' && /motor|kraken|falcon|neo|vortex/i.test(`${slot.title} ${slot.label}`)) return 'clear_tub_kraken';
      return k;
    }
  }
  if (slot && KIND_STYLE[slot.kind]) return KIND_STYLE[slot.kind];
  const generic = !!GENERIC_STYLE_FALLBACK[ps];
  // Container-only styles match on the visible name only (aliases are too broad).
  const hay = slot
    ? (generic ? [slot.label, slot.title] : [slot.kind, slot.label, slot.title, slot.containerSpec, slot.zone, ...(slot.aliases || [])])
      .join(' ').toLowerCase()
    : '';
  if (slot && slot.kind === 'stock_tier') {
    if (/hex|shaft|rod/.test(hay)) return 'hex_shaft';
    if (/poly|sheet|pvc|wood/.test(hay)) return 'sheets';
    return 'stock_tubes';
  }
  const GENERIC_OK = /^(milk_crate|belt_crate|clear_tub_kraken|plywood_board|foam_noodles|power_saw|stock_tubes|sheets|hex_shaft|organizer)$/;
  for (const [k, re] of STYLE_RULES) if (re.test(hay) && (!generic || GENERIC_OK.test(k))) return k;
  if (generic) return GENERIC_STYLE_FALLBACK[ps];
  if (slot && slot.kind === 'tub') return 'tub';
  return 'box';
}

/**
 * Sortly-style crisp inline SVG "photo" of what a slot physically looks like.
 * @returns {SVGSVGElement} 68×52 SVG element (use `.outerHTML` for a string).
 */
export function renderSlotVisualPreview(slot, { width = 68, height = 52 } = {}) {
  if (slot?.caseProduct?.version === 1 || slot?.photoStyle === 'organizer') {
    const svg = sv('svg', {
      viewBox: '0 0 68 52', width, height, class: 'uiw-photo', role: 'img',
      'data-style': 'organizer', 'aria-label': `${slot.title || slot.label || slot.id} preview`,
    }, sv('rect', { x: 2, y: 6, width: 64, height: 40, rx: 4, fill: '#343d42' }),
    sv('rect', { x: 17, y: 33, width: 34, height: 11, rx: 3, fill: '#191e22' }),
    sv('rect', { x: 23, y: 37, width: 22, height: 3, rx: 1, fill: '#fff' }));
    const colors = { ok: '#bce5f1', low: '#ffda91', out: '#f4a5a5', empty: '#fffdf6' };
    for (const cup of slot.compartments || []) {
      const fill = colors[cup.status] || colors.empty;
      if (cup.kind === 'well') {
        svg.append(sv('path', { d: 'M5 9H63V19H51V31H5Z', fill: '#191e22', stroke: fill, 'stroke-width': 1.5 }));
      } else {
        svg.append(sv('rect', {
          x: 5 + cup.col * 12, y: 9 + cup.row * 12,
          width: (cup.colSpan || 1) * 12 - 2, height: (cup.rowSpan || 1) * 12 - 2,
          rx: 1.5, fill, stroke: '#efbd46', 'stroke-width': 1.4,
        }));
      }
    }
    return svg;
  }
  const u = uid('p');
  const style = pickPhotoStyle(slot);
  const body = (ILLUSTRATIONS[style] || ILLUSTRATIONS.box)(u, slot || {});
  const title = esc((slot && (slot.title || slot.label || slot.id)) || 'Slot');
  const markup = `<svg xmlns="${SVG_NS}" viewBox="0 0 68 52" width="${width}" height="${height}" class="uiw-photo" role="img" aria-label="${title} preview" data-style="${style}">
    <defs><linearGradient id="m${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f5f9"/><stop offset=".55" stop-color="#a3acb6"/><stop offset="1" stop-color="#e2e8f0"/></linearGradient></defs>
    <rect width="68" height="52" rx="6" style="fill:var(--secondary)"/>
    <ellipse cx="34" cy="47" rx="27" ry="3" style="fill:var(--foreground)" opacity=".13"/>
    ${body}
  </svg>`;
  return svgFromString(markup);
}

// ---------------------------------------------------------------------------
// 4. renderTarkovGrid — Tarkov / RE4 10-compartment organizer tray
// ---------------------------------------------------------------------------

const STATUS_CYCLE = { ok: 'low', low: 'out', out: 'ok' };
const STATUS_LABEL = { ok: 'Full', low: 'Low', out: 'Out' };
const STATUS_FILL = { ok: 0.85, low: 0.25, out: 0 };

// Modular organizers keep unfinished input outside the validated model draft.
// Structural actions redraw this inset only. Typing updates just the affected nodes.
const CASE_STOCK = { ...STATUS_LABEL, empty: 'Empty cup' };
const caseButton = (label, onClick, attrs = {}) =>
  h('button', { type: 'button', class: 'od-btn', onClick, ...attrs }, label);

function caseUrl(value) {
  if (!/^https:\/\/[^\s/\\]+[^\s\\]*$/i.test(value || '')) return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

function caseLink(value, label) {
  const href = caseUrl(value);
  return href ? h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, label) : null;
}

function caseDate(photo, full = false) {
  if (!photo?.taken) return '';
  const date = new Date(photo.taken);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-US', {
    timeZone: 'UTC', month: 'short', day: 'numeric', year: full ? 'numeric' : undefined,
  });
}

function casePhoto(photo, modified, back) {
  const frame = h('div', { class: 'case-frame' });
  let href;
  try {
    const url = new URL(photo.src, document.baseURI);
    if (['https:', 'http:', 'file:'].includes(url.protocol) && !url.username && !url.password) href = url.href;
  } catch { /* Invalid metadata uses the same recovery controls as a missing file. */ }
  function unavailable() {
    frame.replaceChildren(h('div', { class: 'case-photo-error', role: 'status' },
      'Photo unavailable. Check your connection or the local photo folder.',
      h('div', { class: 'case-row' }, caseButton('Retry', load), caseButton('Back to Tray', back))));
  }
  function load() {
    if (!href) return unavailable();
    const image = h('img', { decoding: 'async', alt: photo.alt || 'Open organizer facing the handle', onError: unavailable });
    frame.replaceChildren(image);
    image.src = href;
  }
  load();
  return h('figure', { class: 'case-photo' }, frame,
    h('figcaption', null, h('span', null, `Photo taken ${caseDate(photo, true)}`),
      modified && h('span', null, 'Live layout may differ after local edits'),
      href && h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, 'Open full photo')));
}

function caseInspector(slot, cup, meta) {
  const product = slot.caseProduct;
  const detail = h('div', { class: 'case-detail' });
  if (!cup) {
    const counts = meta.counts || {};
    const n = slot.items?.length || 0;
    detail.append(h('div', { class: 'case-muted' }, 'Tap any cup above to see part details, drive tool & reorder SKU'),
      h('div', { class: 'case-row case-summary' },
        h('strong', null, `${n} item${n === 1 ? '' : 's'}`),
        Object.keys(CASE_STOCK).map((key) => h('span', { class: 'case-stock is-' + key },
          `${counts[key] ?? 0} ${key === 'empty' ? 'Empty' : CASE_STOCK[key]}`))),
      h('footer', null, caseLink(product.url, [product.brand, product.sku].join(' ')) || product.sku,
        ' · ', product.dimensionsText, ' ', caseLink(product.homeDepotUrl, 'Home Depot')));
    return detail;
  }
  detail.append(h('div', { class: 'case-row' }, caseIdentity(cup),
    h('span', { class: 'case-stock is-' + cup.status }, CASE_STOCK[cup.status])),
    h('strong', { class: 'case-full-label' }, cup.label || cup.name || 'Empty cup'));
  if (cup.empty) {
    detail.append(h('span', { class: 'case-muted' }, cup.kind === 'well'
      ? 'Empty open well — tap Edit to assign a part or clear the well.'
      : 'Empty yellow cup installed — tap Edit to assign a part or remove cup.'));
    return detail;
  }
  const source = cup.source === 'photo' ? ['Estimated', caseDate(product.photo)].filter(Boolean).join(' · ')
    : cup.source === 'catalog' ? 'Catalog · verify' : cup.source === 'sheet' ? 'Sheet' : 'Local edit';
  const count = `${cup.qty ?? '—'} / ${cup.min ?? '—'} ${cup.unit || 'ea'}`;
  const facts = h('dl');
  function fact(key, value) {
    facts.append(h('dt', null, key), h('dd', null, value || h('span', { class: 'case-muted' }, 'Unverified')));
  }
  if (cup.name !== cup.label) fact('Name', cup.name);
  fact('Spec', cup.spec);
  fact('Drive tool', cup.driveTool);
  if (cup.material) fact('Material', cup.material);
  if (cup.packQty != null && cup.packQty !== '') fact('Pack qty', cup.packQty);
  fact('Count / Min', cup.qty == null && cup.min == null ? source : count);
  if (cup.qty != null || cup.min != null) fact('Source', source);
  fact('SKU', cup.sku);
  fact('Vendor', cup.vendor);
  detail.append(facts);
  const link = caseLink(cup.url, 'Reorder / Product link');
  if (link) detail.append(link);
  return detail;
}

function casePosition({ col, row }) {
  return row === 2 ? (col === 0 ? 'BL' : 'BR') : (row === 0 ? 'T' : 'M') + (col + 1);
}

function caseIdentity(cup) {
  return h('span', { class: 'case-row' }, h('span', { class: 'od-code' }, casePosition(cup)),
    h('span', { class: 'case-badge' }, cup.kind === 'well' ? 'Open well' : `${cup.colSpan}×${cup.rowSpan}`));
}

function renderOrganizer(slot, onCommitted, { cases, caseUi: ui = {} }) {
  const root = h('div', { class: 'od-inset od-case', 'data-slot': slot.id });
  const photo = slot.caseProduct.photo;
  const current = () => ui.draft || slot;
  const findCup = (id) => current().compartments?.find((cup) => cup.id === id);
  const targeting = () => ui.movingCupId || ui.assigningId;
  const dirty = () => !!(ui.draft?.dirty || ui.invalid?.size);
  const status = h('div', { class: 'case-message', role: 'status', 'aria-live': 'polite' });
  ui.surface ||= 'tray';
  ui.invalid ??= new Map();

  function report(message, error = false) {
    ui.notice = message;
    status.classList.toggle('is-error', error);
    status.textContent = message || '';
  }

  function stopTargeting() {
    ui.movingCupId = null;
    ui.assigningId = null;
  }

  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && targeting()) {
      e.preventDefault();
      stopTargeting();
      ui.notice = '';
      draw(ui.selectedCupId ? '.case-cup[aria-pressed=true]' : '.case-save', true);
    }
  });

  function finish(notice) {
    stopTargeting();
    ui.invalid.clear();
    Object.assign(ui, { draft: null, conflicts: null, detailsOpen: false, notice, surface: 'tray' });
    if (notice) {
      ui.recovered = '';
      ui.highlightCupIds = [];
      ui.restoreFocus = true;
      onCommitted?.(slot);
    }
    if (!notice || root.isConnected || !onCommitted) draw('.case-edit');
  }

  function save(force = false) {
    const invalid = ui.invalid.values().next().value;
    if (invalid) {
      if (invalid.cupId) ui.selectedCupId = invalid.cupId;
      else ui.detailsOpen = true;
      draw(`[name="${invalid.name}"]`, true);
      report(invalid.error, true);
      return;
    }
    const result = cases.commit(slot, ui.draft, { force });
    if (result.ok) return finish('Saved on this device');
    if (result.conflicts?.length) {
      ui.conflicts = result.conflicts;
      draw('.case-conflict button', true);
    }
    report(result.error || 'Unable to save. Your draft is still here.', true);
    if (!ui.conflicts) status.scrollIntoView({ block: 'nearest' });
  }

  function reset() {
    if (!window.confirm('Reset this case to its latest sheet or factory layout? Local edits and this draft will be discarded.')) return;
    const result = cases.reset(slot);
    if (!result.ok) return report(result.error || 'Unable to reset this case.', true);
    ui.selectedCupId = null;
    finish('Case reset on this device');
  }

  function act(action, focus) {
    const result = cases.tryAction(ui.draft, action);
    if (!result.ok) {
      report(result.error || 'That placement is unavailable.', true);
      if (action.type === 'editCup') root.querySelector('.case-stock-error').textContent = status.textContent;
      return;
    }
    ui.draft = result.draft;
    if (['applyPreset', 'remove'].includes(action.type) || action.patch?.empty) {
      for (const [key, entry] of ui.invalid) if (entry.cupId === action.cupId) ui.invalid.delete(key);
    }
    if (action.type === 'remove') ui.selectedCupId = null;
    else ui.selectedCupId = result.selectedCupId || action.cupId ||
      ui.draft.compartments.find((c) => c.col === action.col && c.row === action.row)?.id;
    stopTargeting();
    ui.highlightCupIds = [];
    ui.notice = '';
    draw(focus || '.case-cup[aria-pressed=true]');
  }

  function switchSurface(surface) {
    if (surface === ui.surface) return;
    const rail = root.closest('.od-tray');
    if (surface === 'photo') {
      ui.trayScroll = { top: rail?.scrollTop, page: window.scrollY };
    }
    ui.surface = surface;
    draw('.case-switch [aria-pressed=true]');
    if (surface === 'tray' && ui.trayScroll) {
      if (rail) rail.scrollTop = ui.trayScroll.top || 0;
      if (window.scrollY !== ui.trayScroll.page) window.scrollTo(0, ui.trayScroll.page);
      ui.trayScroll = null;
    }
  }

  function header(showPhoto) {
    const group = h('div', { class: 'od-seg case-switch', role: 'group', 'aria-label': 'Case view' });
    for (const surface of photo ? ['tray', 'photo'] : ['tray']) {
      const active = ui.surface === surface;
      group.append(caseButton(surface === 'tray' ? 'Tray' : 'Photo', () => switchSurface(surface),
        { class: active ? 'on' : '', 'aria-pressed': String(active) }));
    }
    const controls = h('div', { class: 'case-row' });
    if (ui.draft) {
      controls.append(caseButton('Save', () => save(), { class: 'od-btn primary case-save', disabled: showPhoto }),
        caseButton('Cancel', () => finish(''), { disabled: showPhoto }));
    } else if (cases) {
      controls.append(caseButton('Edit', () => {
        ui.draft = cases.begin(slot);
        ui.notice = '';
        draw('.case-save');
      }, { class: 'od-btn case-edit', disabled: showPhoto }));
    }
    return h('div', { class: 'case-head' }, group,
      !photo && h('span', { class: 'case-badge case-provisional' }, 'Layout unverified · No photo yet'),
      ui.draft && h('span', { class: 'case-badge case-dirty', hidden: !dirty() }, 'Unsaved'), controls);
  }

  function paintCup(button, cup) {
    const label = [cases?.posCode(cup.col, cup.row) || casePosition(cup), cup.label, cup.name, CASE_STOCK[cup.status]]
      .filter(Boolean).join(', ');
    button.setAttribute('aria-label', label);
    button.title = label;
    button.replaceChildren(h('span', { class: 'case-tape' }, cup.label || cup.name || ''),
      h('span', { class: 'case-stock is-' + cup.status }, cup.empty ? '—' : CASE_STOCK[cup.status]));
  }

  function trayGrid() {
    const grid = h('div', { class: 'case-tray', role: 'group', 'aria-label': 'Organizer tray, handle at front' });
    const owners = new Map();
    const positions = [];
    const cellKey = (col, row) => row * 5 + col;
    const placement = (col, row, w = 1, height = 1) => ({
      gridColumn: `${col + 1} / span ${w}`, gridRow: `${row + 1} / span ${height}`,
    });
    for (const cup of current().compartments || []) {
      if (cases) {
        for (const { col, row } of cases.cupCells(cup)) owners.set(cellKey(col, row), cup);
      } else {
        for (let r = 0; r < cup.rowSpan; r++) for (let c = 0; c < cup.colSpan; c++) {
          owners.set(cellKey(cup.col + c, cup.row + r), cup);
        }
        if (cup.kind === 'well') owners.set(4, cup);
      }
    }
    function highlight(id) {
      const legal = id && cases.legalTargets(ui.draft, id);
      for (const { cell, col, row, cup } of positions) {
        const target = ui.assigningId ? !cup || cup.empty : legal && (cup
          ? legal.swap.some((t) => t.cupId === cup.id)
          : legal.move.some((t) => t.col === col && t.row === row));
        cell.classList.toggle('is-target', !!target);
        if (targeting()) cell.setAttribute('aria-disabled', String(!target));
      }
    }
    function activate(cell, col, row, cup) {
      if (targeting() && !cell.classList.contains('is-target')) {
        return report('Choose a highlighted position or cancel placement.', true);
      }
      if (ui.movingCupId) {
        act({ type: 'moveOrSwap', cupId: ui.movingCupId, targetCol: col, targetRow: row });
      } else if (ui.assigningId) {
        act({ type: 'assign', unplacedId: ui.assigningId, ...(cup ? { cupId: cup.id } : { col, row }) });
      } else if (cup) {
        ui.selectedCupId = cup.id;
        ui.notice = '';
        draw('.case-cup[aria-pressed=true]');
      } else if (ui.draft) {
        act({ type: 'add', col, row });
      }
    }
    let draggedId = null;
    for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) {
      if (row === 2 && col > 0 && col < 4) {
        if (col === 1) grid.append(h('div', { class: 'case-handle', title: 'Carry handle' },
          h('span', null, current().label)));
        continue;
      }
      const cup = owners.get(cellKey(col, row));
      const well = cup?.kind === 'well';
      const extension = well && col === 4 && row === 0;
      if (cup && !extension && (cup.col !== col || cup.row !== row)) continue;
      const cell = h(cup || ui.draft ? 'button' : 'div', {
        type: cup || ui.draft ? 'button' : null,
        class: cup ? 'case-cup' : 'case-hole',
        style: cup && !extension ? placement(col, row, cup.colSpan, cup.rowSpan) : placement(col, row),
      });
      if (cup) {
        cell.dataset.cupId = cup.id;
        cell.classList.toggle('case-well', well);
        cell.classList.toggle('is-match', !!ui.highlightCupIds?.includes(cup.id));
        cell.setAttribute('aria-pressed', String(cup.id === ui.selectedCupId));
        if (extension) {
          cell.classList.add('case-extension');
          cell.tabIndex = -1;
          cell.setAttribute('aria-hidden', 'true');
          cell.addEventListener('mousedown', (e) => e.preventDefault());
        } else paintCup(cell, cup);
      } else if (ui.draft) {
        cell.textContent = '+';
        cell.setAttribute('aria-label', `${targeting() ? 'Place at' : 'Add cup at'} ${cases.posCode(col, row)}`);
      } else cell.setAttribute('aria-hidden', 'true');
      if (cup || ui.draft) cell.addEventListener('click', () => activate(cell, col, row, cup));
      if (ui.draft && !targeting() && !well) {
        if (cup) {
          cell.draggable = true;
          cell.addEventListener('dragstart', (e) => {
            draggedId = cup.id;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', cup.id);
            highlight(draggedId);
          });
          cell.addEventListener('dragend', () => { draggedId = null; highlight(null); });
        }
        cell.addEventListener('dragover', (e) => { if (draggedId) e.preventDefault(); });
        cell.addEventListener('drop', (e) => {
          if (!draggedId) return;
          e.preventDefault();
          act({ type: 'moveOrSwap', cupId: draggedId, targetCol: col, targetRow: row });
        });
      }
      positions.push({ cell, col, row, cup });
      grid.append(cell);
    }
    if (targeting()) highlight(ui.movingCupId);
    return grid;
  }

  function targetBanner() {
    return h('div', { class: 'case-banner case-row' },
      h('span', null, ui.assigningId ? 'Tap a highlighted empty cup or cavity to assign'
        : 'Tap any highlighted cell to move or swap'),
      caseButton('Cancel', () => { stopTargeting(); ui.notice = ''; draw('.case-save'); }));
  }

  function unplacedList(items) {
    return h('section', { class: 'case-unplaced', tabindex: -1 },
      h('strong', null, 'Unplaced items'),
      items.map((item) => h('div', { class: 'case-row' },
        h('span', null, [item.name, item.sku, item.qty == null ? '' : `${item.qty} ${item.unit || 'ea'}`].filter(Boolean).join(' · ')),
        ui.draft && caseButton('Assign', () => {
          ui.movingCupId = null;
          ui.assigningId = item.id;
          ui.notice = '';
          draw('.case-banner button', true);
        }, { 'aria-label': `Assign ${item.name}` }))));
  }

  function conflictBanner() {
    const fields = ui.conflicts.map((entry) => typeof entry === 'string' ? entry
      : [entry?.cupId, entry?.field || entry?.fields?.join(', ') || entry?.message].filter(Boolean).join(' · '));
    return h('div', { class: 'case-conflict case-banner' },
      h('strong', null, 'Changed since you started editing'),
      h('div', null, fields.join(', ')),
      h('div', { class: 'case-row' },
        caseButton('Keep mine', () => save(true), { class: 'od-btn primary' }),
        caseButton('Use latest', () => {
          stopTargeting();
          ui.invalid.clear();
          ui.draft = cases.begin(slot);
          ui.conflicts = null;
          ui.notice = 'Latest case loaded';
          draw('.case-save');
        })));
  }

  function editField(cupId, field, title, maxlength, options = {}) {
    const record = cupId ? findCup(cupId) : ui.draft;
    const key = (cupId || '') + '/' + field;
    const invalid = ui.invalid.get(key);
    const numeric = ['qty', 'min', 'packQty'].includes(field);
    const value = invalid?.value ?? record[field] ?? '';
    const input = h(field === 'spec' ? 'textarea' : 'input', {
      name: field, maxlength: numeric ? null : maxlength, autocomplete: 'off', rows: field === 'spec' ? 3 : null,
      type: field === 'spec' ? null : field === 'url' ? 'url' : 'text',
      inputmode: numeric ? 'numeric' : null, placeholder: numeric ? 'Unknown' : null,
      'aria-invalid': String(!!invalid), ...options,
    });
    input.value = value;
    const errorNode = h('span', { class: 'case-error', 'aria-live': 'polite' }, invalid?.error);
    input.addEventListener('input', () => {
      const raw = input.value;
      let error;
      const cup = cupId && findCup(cupId);
      if (input.required && !raw.trim()) error = `${title} is required.`;
      if (numeric && raw && (!/^\d+$/.test(raw) || Number(raw) > 9999999)) error = 'Enter a whole number from 0 to 9999999 or leave blank.';
      if (field === 'packQty' && raw && Number(raw) === 0) error = 'Enter a positive pack size or leave blank.';
      if (field === 'url' && raw && !caseUrl(raw)) error = 'Enter an HTTPS link without credentials.';
      const patch = { [field]: numeric ? (raw ? Number(raw) : null) : raw };
      if (cup?.empty && field === 'name' && raw.trim()) Object.assign(patch, { empty: false, status: 'ok' });
      if (!error) {
        const result = cases.tryAction(ui.draft, cupId ? { type: 'editCup', cupId, patch } : { type: 'editCase', ...patch });
        if (!result.ok) error = result.error || 'Check this value.';
        else ui.draft = result.draft;
      }
      if (error) ui.invalid.set(key, { cupId, name: input.name, value: raw, error });
      else ui.invalid.delete(key);
      input.setAttribute('aria-invalid', String(!!error));
      errorNode.textContent = error || '';
      report(error || '', !!error);
      root.querySelector('.case-dirty').hidden = !dirty();
      if (error) return;
      if (cupId) {
        const next = findCup(cupId);
        const selected = root.querySelector('.case-cup[aria-pressed=true]');
        if (selected) paintCup(selected, next);
        root.querySelector('[name=status]').value = next.status;
        if (field === 'min' || field === 'qty') root.querySelector('.case-stock-error').textContent = '';
        if (cup.empty && !next.empty) {
          root.querySelector('[name=name]').required = true;
          root.querySelectorAll('[data-product]').forEach((node) => { node.disabled = false; });
          const hint = root.querySelector('.case-empty-hint');
          if (hint) hint.hidden = true;
        }
      } else if (field === 'label') root.querySelector('.case-handle span').textContent = ui.draft.label;
    });
    return h('label', null, title, input, errorNode);
  }

  function presetPicker(cupId) {
    const select = h('select', { name: 'preset' }, h('option', { value: '' }, 'Choose a part…'));
    const groups = new Map();
    for (const preset of cases.CATALOG_PRESETS || []) {
      const label = /nuts|washer/i.test(preset.group) ? 'Nuts & Washers'
        : /shaft|motion/i.test(preset.group) ? 'Shaft & Motion'
        : /bearing/i.test(preset.group) ? 'Bearings' : /electrical/i.test(preset.group) ? 'Electrical' : 'Fasteners';
      if (!groups.has(label)) {
        groups.set(label, h('optgroup', { label }));
        select.append(groups.get(label));
      }
      groups.get(label).append(h('option', { value: preset.key }, [preset.name || preset.label, preset.sku].filter(Boolean).join(' · ')));
    }
    select.addEventListener('change', () => {
      if (select.value) act({ type: 'applyPreset', cupId, presetKey: select.value }, '[name=preset]');
    });
    return h('label', null, 'Quick-fill verified part', select);
  }

  function arrangement(cup) {
    const cupId = cup.id;
    const well = cup.kind === 'well';
    const bar = h('div', { class: 'case-arrange' });
    if (!well) {
      const sizes = h('div', { class: 'case-sizes', role: 'group', 'aria-label': 'Cup size' });
      for (const { colSpan, rowSpan, ok, reason } of cases.legalSizes(ui.draft, cupId)) {
        const active = cup.colSpan === colSpan && cup.rowSpan === rowSpan;
        const name = colSpan === 2 ? 'Wide' : rowSpan === 2 ? 'Tall' : 'Small';
        sizes.append(caseButton(`${colSpan}×${rowSpan} ${name}`, () => {
          if (!active) act({ type: 'resize', cupId, colSpan, rowSpan }, '.case-sizes [aria-pressed=true]');
        }, { class: 'od-btn' + (active ? ' on' : ''), 'aria-pressed': String(active), disabled: !ok, title: reason }));
      }
      bar.append(sizes, caseButton('Move / Swap', () => {
        ui.movingCupId = ui.movingCupId ? null : cupId;
        ui.assigningId = null;
        ui.notice = '';
        draw(ui.movingCupId ? '.case-banner button' : '.case-move', true);
      }, { class: 'od-btn case-move', 'aria-pressed': String(ui.movingCupId === cupId) }));
    }
    const remove = well ? 'Clear well' : 'Remove cup';
    const confirmation = h('div', { class: 'case-banner case-confirm', hidden: true });
    const trigger = caseButton(remove, () => {
      const latest = findCup(cupId);
      const count = latest.qty == null ? 'count unknown' : `${latest.qty} ${latest.unit}`;
      confirmation.replaceChildren(h('span', null, `${remove}? ${latest.name || latest.label || 'Empty cup'} · ${count}`),
        h('div', { class: 'case-row' },
          caseButton('Confirm', () => act({ type: 'remove', cupId }, '.case-hole'), { class: 'od-btn danger' }),
          caseButton('Cancel', () => { confirmation.hidden = true; trigger.focus(); })));
      confirmation.hidden = false;
      confirmation.querySelector('button').focus();
    }, { class: 'od-btn danger' });
    bar.append(trigger, confirmation);
    return bar;
  }

  function cupForm(cup) {
    const cupId = cup.id;
    const product = { 'data-product': '', disabled: cup.empty };
    const stock = h('select', { name: 'status', ...product },
      Object.entries(CASE_STOCK).map(([value, label]) => h('option', { value }, label)));
    stock.value = cup.status;
    stock.addEventListener('change', () => {
      const live = findCup(cupId);
      const next = stock.value;
      stock.value = live.status;
      if (next === 'empty' && !window.confirm(`Clear ${live.name} and its stock details? The cup will stay in place.`)) return;
      act({ type: 'editCup', cupId, patch: { status: next, empty: next === 'empty' } }, next === 'empty' ? '[name=name]' : '[name=status]');
    });
    return h('div', { class: 'case-form' }, caseIdentity(cup), presetPicker(cupId), arrangement(cup),
      editField(cupId, 'label', 'Tape label', 48),
      cup.empty && h('span', { class: 'case-muted case-empty-hint' }, 'Choose a verified part or enter a name to assign this cup.'),
      editField(cupId, 'name', 'Name', 160, { required: !cup.empty }),
      h('label', null, 'Status', stock, h('span', { class: 'case-error case-stock-error' })),
      h('div', { class: 'case-pair' }, editField(cupId, 'qty', 'Qty', 7, product), editField(cupId, 'min', 'Min', 7, product)),
      h('span', { class: 'case-muted' }, 'Leave unknown counts blank. Known counts determine status.'),
      editField(cupId, 'unit', 'Unit', 16, { ...product, required: true }),
      editField(cupId, 'spec', 'Spec', 320, product),
      editField(cupId, 'driveTool', 'Drive tool', 80, product),
      editField(cupId, 'material', 'Material', 80, product),
      editField(cupId, 'packQty', 'Pack qty', 7, product),
      editField(cupId, 'sku', 'SKU', 80, product),
      editField(cupId, 'vendor', 'Vendor', 80, product),
      editField(cupId, 'url', 'Reorder URL (HTTPS)', 2048, product));
  }

  function editor(cup) {
    const details = h('details', { open: !!ui.detailsOpen },
      h('summary', null, 'Case details'),
      h('div', { class: 'case-form' },
        editField(null, 'label', 'Handle tape label', 32, { required: true, name: 'case-label' }),
        editField(null, 'title', 'Long title', 120, { required: true }),
        caseButton('Reset case', reset, { class: 'od-btn danger' })));
    details.addEventListener('toggle', () => { if (details.isConnected) ui.detailsOpen = details.open; });
    return h('div', { class: 'case-detail' }, details, cup ? cupForm(cup)
      : h('div', { class: 'case-muted' }, 'Choose a cup to edit or tap + in a free position to add a cup.'));
  }

  function draw(focus, reveal = false) {
    const meta = cases?.getMeta(slot) || {};
    const showPhoto = !!photo && ui.surface === 'photo';
    const selected = findCup(ui.selectedCupId);
    const items = ui.draft?.unplacedItems || meta.unplacedItems || [];
    root.replaceChildren(header(showPhoto));
    if (showPhoto) {
      root.append(casePhoto(photo, meta.isModified || dirty(), () => switchSurface('tray')));
    } else {
      if (ui.recovered) root.append(h('span', { class: 'case-muted' }, ui.recovered));
      if (ui.conflicts) root.append(conflictBanner());
      if (targeting()) root.append(targetBanner());
      root.append(trayGrid(), status);
      report(ui.notice || '');
      root.append(ui.draft ? editor(selected) : caseInspector(slot, selected, meta));
      if (items.length) root.append(unplacedList(items));
      if (targeting() && !root.querySelector('.is-target')) report('No available position. Cancel and free space first.', true);
    }
    if (focus) root.querySelector(focus)?.focus({ preventScroll: !reveal });
  }

  draw();
  return root;
}

function compartmentsFor(slot) {
  const comps = toArray(slot && slot.compartments);
  if (comps.length) return comps;
  // Fallback: derive compartments from items so any organizer gets a tray.
  return toArray(slot && slot.items).slice(0, 10).map((it, i) => ({
    id: it.id || `c${i + 1}`, label: it.name, spec: it.sku || '', colSpan: 1, rowSpan: 1,
    status: it.status || 'ok', fill: STATUS_FILL[it.status || 'ok'], _item: it,
  }));
}

/**
 * Modular cases are inspect-only until Edit. Legacy cells cycle Full → Low → Out → Full,
 * mutates the compartment (status + fill), then calls
 * `onClickCompartment(compartment, nextStatus, slot)`.
 * @returns {HTMLElement}
 */
export function renderTarkovGrid(slot, onClickCompartment, opts = {}) {
  if (opts.cases?.isModular(slot) || slot?.caseProduct?.version === 1) {
    return renderOrganizer(slot, onClickCompartment, opts);
  }
  const { categoryMeta } = opts;
  const root = h('div', { class: 'uiw-root uiw-tarkov' });
  let activeId = null;
  const comps = compartmentsFor(slot);

  function draw(flashId) {
    root.replaceChildren();
    const area = comps.reduce((a, c) => a + (c.colSpan || 1) * (c.rowSpan || 1), 0);
    const cols = (slot && slot.gridCols) || (area <= 4 ? 2 : area <= 6 ? 3 : area <= 8 ? 4 : 5);
    const counts = { ok: 0, low: 0, out: 0 };
    comps.forEach((c) => { counts[c.status in counts ? c.status : 'ok']++; });

    root.append(h('div', { class: 'uiw-head' },
      h('div', { class: 'uiw-title' }, h('span', { class: 'uiw-dot', style: { '--cat': catColor(slot && slot.category, categoryMeta) } }),
        `${(slot && slot.id) || ''} · ${comps.length}-Comp Tray`),
      h('div', { class: 'uiw-tarkov-counts' },
        h('span', { class: 'uiw-pill ok' }, `${counts.ok} Full`),
        counts.low ? h('span', { class: 'uiw-pill warn' }, `${counts.low} Low`) : null,
        counts.out ? h('span', { class: 'uiw-pill bad' }, `${counts.out} Out`) : null)));

    if (!comps.length) {
      root.append(h('div', { class: 'uiw-empty' }, 'No compartments mapped for this slot.'));
      return;
    }

    const tray = h('div', { class: 'uiw-tarkov-tray', style: { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` } });
    comps.forEach((c, idx) => {
      const status = STATUS_LABEL[c.status] ? c.status : 'ok';
      const fill = clamp(Number(c.fill ?? STATUS_FILL[status]), 0, 1);
      const cell = h('button', {
        type: 'button',
        class: `uiw-comp is-${status}${c.id === activeId ? ' is-active' : ''}`,
        style: {
          gridColumn: `span ${Math.min(c.colSpan || 1, cols)}`,
          gridRow: `span ${c.rowSpan || 1}`,
          '--cat': catColor(c.category || (slot && slot.category), categoryMeta),
        },
        title: `${c.label || c.id} — ${STATUS_LABEL[status]} (click to cycle)`,
        'aria-label': `${c.label || c.id}, ${STATUS_LABEL[status]}. Activate to change status.`,
        onClick: () => {
          const next = STATUS_CYCLE[status];
          c.status = next;
          c.fill = next === 'ok' ? Math.max(STATUS_FILL.ok, fill >= 0.8 ? fill : STATUS_FILL.ok) : STATUS_FILL[next];
          if (c._item) c._item.status = next;
          activeId = c.id;
          if (next === 'ok') soundFX.snapHome(); else if (next === 'out') soundFX.errorThud(); else soundFX.click();
          draw(c.id);
          if (typeof onClickCompartment === 'function') onClickCompartment(c, next, slot, idx);
        },
      },
      h('span', { class: 'uiw-comp-label' }, c.label || c.id),
      c.spec ? h('span', { class: 'uiw-comp-spec' }, c.spec) : null,
      h('span', { class: 'uiw-comp-foot' },
        h('span', { class: 'uiw-fill' }, h('i', { style: { width: `${Math.round(fill * 100)}%` } })),
        h('span', { class: `uiw-sbadge is-${status}` }, STATUS_LABEL[status])));
      tray.append(cell);
      if (c.id === flashId) requestAnimationFrame(() => flash(cell));
    });
    root.append(tray);
  }

  draw();
  return root;
}

// ---------------------------------------------------------------------------
// 5. renderToolTraceMap — shadow-foam drawer map (ToolTrace-style)
// ---------------------------------------------------------------------------

const R = (x, y, w, hh) => `M${x} ${y}h${w}v${hh}h${-w}Z`;
const RR = (x, y, w, hh, r) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${hh - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(hh - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const C = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0Z`;

// Each part: k = 'm' (metal), 'a' (accent / grip), 'h' (hole drawn in foam color). 100×100 box.
const TOOL_SHAPES = {
  hex_set: { accent: '#374151', parts: [
    ...[30, 26, 22, 18, 15, 12, 10].map((len, i) => ({ k: 'm', d: R(12 + i * 11.5, 42 - len, 5, len + 4) })),
    { k: 'a', d: RR(6, 42, 88, 30, 10) }, { k: 'h', d: C(16, 57, 3) }, { k: 'h', d: C(84, 57, 3) }] },
  wrench: { parts: [
    { k: 'm', d: R(22, 44, 56, 12) }, { k: 'm', d: C(86, 50, 12) }, { k: 'm', d: C(15, 50, 13) },
    { k: 'h', d: C(86, 50, 6) }, { k: 'h', d: R(0, 45, 13, 10) }] },
  screwdriver: { accent: '#dc2626', parts: [
    { k: 'a', d: RR(2, 34, 40, 32, 12) }, { k: 'm', d: R(42, 43, 8, 14) }, { k: 'm', d: R(50, 47, 40, 6) }, { k: 'm', d: 'M90 47L99 50L90 53Z' }] },
  pliers: { accent: '#2563eb', parts: [
    { k: 'a', d: 'M46 44L98 18L100 27L54 50Z' }, { k: 'a', d: 'M46 56L98 82L100 73L54 50Z' },
    { k: 'm', d: 'M44 44L4 46L1 50L4 54L44 56Z' }, { k: 'm', d: C(46, 50, 7) }, { k: 'h', d: C(46, 50, 2.2) }] },
  crimper: { accent: '#f59e0b', parts: [
    { k: 'a', d: 'M44 42L98 14L100 26L54 50Z' }, { k: 'a', d: 'M44 58L98 86L100 74L54 50Z' },
    { k: 'm', d: RR(2, 38, 44, 24, 5) }, { k: 'm', d: C(48, 50, 8) },
    { k: 'h', d: C(12, 50, 2.4) }, { k: 'h', d: C(22, 50, 3) }, { k: 'h', d: C(33, 50, 3.6) }, { k: 'h', d: C(48, 50, 2.4) }] },
  caliper: { accent: '#475569', parts: [
    { k: 'm', d: R(2, 40, 96, 10) }, { k: 'm', d: R(4, 50, 9, 42) }, { k: 'm', d: R(4, 22, 6, 18) },
    { k: 'm', d: RR(30, 32, 20, 26, 3) }, { k: 'm', d: R(32, 58, 8, 32) }, { k: 'm', d: R(33, 24, 5, 8) },
    { k: 'a', d: C(44, 62, 4) }, { k: 'h', d: R(54, 44, 40, 1.6) }] },
  hammer: { accent: '#1f2937', parts: [
    { k: 'a', d: RR(30, 43, 68, 14, 6) }, { k: 'm', d: R(30, 44, 8, 12) }, { k: 'm', d: RR(6, 20, 26, 60, 4) }] },
  drill_bits: { accent: '#1f2937', parts: [
    { k: 'a', d: RR(4, 12, 92, 76, 8) },
    ...Array.from({ length: 10 }, (_, i) => ({ k: 'm', d: R(10 + i * 8.6, 22, 2.4 + i * 0.25, 52 - i * 2.4) }))] },
  socket_set: { accent: '#dc2626', parts: (() => {
    const parts = [{ k: 'a', d: R(4, 64, 92, 8) }];
    let x = 4;
    [5, 6.5, 8, 9.5, 11].forEach((r) => {
      const cx = x + r; const cy = 44;
      parts.push({ k: 'm', d: R(cx - 2, cy + r - 1, 4, 64 - (cy + r - 1)) }, { k: 'm', d: C(cx, cy, r) }, { k: 'h', d: C(cx, cy, r * 0.45) });
      x += 2 * r + 3;
    });
    return parts;
  })() },
  wire_stripper: { accent: '#dc2626', parts: [
    { k: 'a', d: 'M46 45L98 20L100 28L54 50Z' }, { k: 'a', d: 'M46 55L98 80L100 72L54 50Z' },
    { k: 'm', d: 'M44 45L2 47L2 53L44 55Z' }, { k: 'm', d: C(46, 50, 6) },
    { k: 'h', d: C(12, 50, 1.4) }, { k: 'h', d: C(20, 50, 1.8) }, { k: 'h', d: C(29, 50, 2.2) }, { k: 'h', d: C(46, 50, 2) }] },
  riveter: { accent: '#16a34a', parts: [
    { k: 'a', d: 'M20 54L96 82L94 92L14 62Z' }, { k: 'm', d: RR(2, 36, 54, 20, 5) },
    { k: 'm', d: R(56, 42, 14, 8) }, { k: 'm', d: R(70, 44.5, 10, 3) }, { k: 'h', d: C(14, 46, 3) }] },
};

function guessShape(name) {
  const n = norm(name);
  if (/hex|allen|key/.test(n)) return 'hex_set';
  if (/screwdriver|driver/.test(n)) return 'screwdriver';
  if (/crimp/.test(n)) return 'crimper';
  if (/strip/.test(n)) return 'wire_stripper';
  if (/plier|snip|cutter/.test(n)) return 'pliers';
  if (/caliper|measure/.test(n)) return 'caliper';
  if (/hammer|mallet/.test(n)) return 'hammer';
  if (/bit|drill/.test(n)) return 'drill_bits';
  if (/socket|ratchet/.test(n)) return 'socket_set';
  if (/rivet/.test(n)) return 'riveter';
  return 'wrench';
}

function toolsFor(slot) {
  const tools = toArray(slot && slot.tools);
  if (tools.length) return tools;
  // Fallback auto-layout from items (3 columns).
  return toArray(slot && slot.items).slice(0, 9).map((it, i) => ({
    id: it.id || `t${i + 1}`, name: it.name, shape: guessShape(it.name),
    x: 0.05 + (i % 3) * 0.32, y: 0.1 + Math.floor(i / 3) * 0.3, w: 0.26, h: 0.22,
    present: it.status !== 'out', _item: it,
  }));
}

/**
 * Interactive shadow-foam drawer map. Clicking a tool toggles Check Out / Return,
 * mutates `tool.present` / `tool.checkedOutBy`, then calls
 * `onToggleTool(tool, nowPresent, slot)`.
 * @returns {HTMLElement}
 */
export function renderToolTraceMap(slot, onToggleTool, { borrower = 'You' } = {}) {
  const root = h('div', { class: 'uiw-root uiw-tooltrace' });
  const tools = toolsFor(slot);
  const u = uid('tt');
  const W = 200; const H = 112;

  function toggle(tool) {
    const next = tool.present === false;
    tool.present = next;
    if (next) { delete tool.checkedOutBy; soundFX.snapHome(); } else { tool.checkedOutBy = tool.checkedOutBy || borrower; soundFX.checkout(); }
    if (tool._item) tool._item.status = next ? 'ok' : 'out';
    draw(tool.id);
    if (typeof onToggleTool === 'function') onToggleTool(tool, next, slot);
  }

  function draw(flashId) {
    root.replaceChildren();
    const home = tools.filter((t) => t.present !== false).length;
    root.append(h('div', { class: 'uiw-head' },
      h('div', { class: 'uiw-title' }, `${(slot && slot.id) || ''} · Shadow Foam`),
      h('span', { class: `uiw-pill ${home === tools.length ? 'ok' : 'bad'}` }, `${home}/${tools.length} tools home`)));

    if (!tools.length) { root.append(h('div', { class: 'uiw-empty' }, 'No foam layout for this drawer yet.')); return; }

    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'uiw-tt-svg', role: 'group', 'aria-label': 'Drawer foam map' });
    svg.append(sv('defs', null,
      sv('linearGradient', { id: `${u}s`, x1: 0, y1: 0, x2: 1, y2: 1 },
        sv('stop', { offset: 0, 'stop-color': '#f8fafc' }), sv('stop', { offset: 0.45, 'stop-color': '#a7b0ba' }),
        sv('stop', { offset: 0.7, 'stop-color': '#dfe5eb' }), sv('stop', { offset: 1, 'stop-color': '#8d969f' })),
      sv('pattern', { id: `${u}f`, width: 3, height: 3, patternUnits: 'userSpaceOnUse' },
        sv('rect', { width: 3, height: 3, fill: '#2a2d31' }), sv('circle', { cx: 1, cy: 1, r: 0.35, fill: '#33373c' }),
        sv('circle', { cx: 2.4, cy: 2.2, r: 0.25, fill: '#24272b' })),
      sv('filter', { id: `${u}g`, x: '-30%', y: '-30%', width: '160%', height: '160%' },
        sv('feGaussianBlur', { stdDeviation: 1.6, result: 'b' }),
        sv('feMerge', null, sv('feMergeNode', { in: 'b' }), sv('feMergeNode', { in: 'SourceGraphic' })))));
    svg.append(
      sv('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 4, fill: `url(#${u}f)`, stroke: '#1d4ed8', 'stroke-width': 1.4 }),
      sv('rect', { x: 2.5, y: 2.5, width: W - 5, height: H - 5, rx: 3, fill: 'none', stroke: '#000', 'stroke-opacity': 0.35, 'stroke-width': 1 }));

    tools.forEach((t) => {
      const shape = TOOL_SHAPES[t.shape] || TOOL_SHAPES[guessShape(t.name)] || TOOL_SHAPES.wrench;
      const bx = clamp(Number(t.x) || 0, 0, 0.98) * W; const by = clamp(Number(t.y) || 0, 0, 0.98) * H;
      const bw = clamp(Number(t.w) || 0.2, 0.04, 1) * W; const bh = clamp(Number(t.h) || 0.2, 0.04, 1) * H;
      const present = t.present !== false;
      const tf = `translate(${bx.toFixed(2)} ${by.toFixed(2)}) scale(${(bw / 100).toFixed(4)} ${(bh / 100).toFixed(4)})`;
      const solids = shape.parts.filter((p) => p.k !== 'h');
      const g = sv('g', {
        class: `uiw-tt-tool${present ? '' : ' is-out'}`, tabindex: 0, role: 'button',
        'aria-pressed': present ? 'false' : 'true',
        'aria-label': `${t.name}: ${present ? 'in drawer, activate to check out' : `checked out by ${t.checkedOutBy || 'someone'}, activate to return`}`,
        onClick: () => toggle(t),
        onKeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(t); } },
      });
      g.append(sv('title', { text: `${t.name} — ${present ? 'click to check out' : `out (${t.checkedOutBy || '?'}) — click to return`}` }));
      // Foam pocket (offset cut-out).
      const pocket = sv('g', { transform: tf, class: 'uiw-tt-pocket' });
      solids.forEach((p) => pocket.append(sv('path', {
        d: p.d, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round',
        style: present ? 'fill:#121417;stroke:#0b0c0e;stroke-width:3.2' : 'fill:color-mix(in srgb, var(--destructive) 26%, #121417);stroke:var(--destructive);stroke-width:1.3;stroke-dasharray:3 2',
      })));
      if (!present) pocket.setAttribute('filter', `url(#${u}g)`);
      g.append(pocket);
      if (present) {
        const metal = sv('g', { transform: tf, class: 'uiw-tt-metal' });
        shape.parts.forEach((p) => metal.append(sv('path', {
          d: p.d, 'vector-effect': 'non-scaling-stroke',
          fill: p.k === 'm' ? `url(#${u}s)` : p.k === 'a' ? (t.color || shape.accent || '#475569') : '#121417',
          stroke: p.k === 'h' ? 'none' : '#5b636c', 'stroke-width': 0.5,
        })));
        g.append(metal);
      }
      g.append(sv('rect', { x: bx, y: by, width: bw, height: bh, fill: 'transparent', class: 'uiw-tt-hit' }));
      g.append(sv('text', { x: bx + bw / 2, y: Math.min(H - 2.5, by + bh + 4.6), 'text-anchor': 'middle', class: 'uiw-tt-label', text: t.name }));
      if (!present) {
        const who = `OUT · ${t.checkedOutBy || '?'}`;
        const tw = who.length * 2.55 + 6;
        const badge = sv('g', { transform: `translate(${clamp(bx, 2, W - tw - 2).toFixed(2)} ${Math.max(2, by - 3).toFixed(2)})` },
          sv('rect', { width: tw, height: 7, rx: 2, style: 'fill:var(--destructive)' }),
          sv('text', { x: tw / 2, y: 5, 'text-anchor': 'middle', class: 'uiw-tt-badge', text: who }));
        g.append(badge);
      }
      svg.append(g);
      if (t.id === flashId) requestAnimationFrame(() => flash(g, 'is-flash', 600));
    });
    root.append(svg);

    const chips = h('div', { class: 'uiw-chips uiw-tt-chips' });
    tools.forEach((t) => {
      const present = t.present !== false;
      chips.append(h('button', {
        type: 'button', class: `uiw-chip ${present ? 'is-ok' : 'is-out'}`,
        title: present ? 'Check out' : 'Return to drawer', onClick: () => toggle(t),
      }, present ? '✓ ' : '↩ ', t.name, present ? '' : ` · ${t.checkedOutBy || '?'}`));
    });
    root.append(chips);
  }

  draw();
  return root;
}

// ---------------------------------------------------------------------------
// Room geometry helpers (shared by floorplan, cleanup routing)
// ---------------------------------------------------------------------------

const BAY_K = { 1: 1, 2: 0, 3: -1, 4: 1, 5: 0, 6: -1 };
const FIXTURE_SHORT = {
  'L-RACK-BACK': 'Bays 1–3', 'L-RACK-LEFT': 'Bays 4–6', 'OMEGA-CASE': 'Omega', 'ENTRY-RACK': 'Entry Rack',
  'SAFETY-CLEAN': 'Safety/Vac', 'SHOP-PRESS': 'Press', HUSKY: 'Twin Husky', 'AIR-STATION': 'Air/Ladder',
  'LUMBER-RACK': 'Lumber', 'ROBOT-BAY': 'Robots', 'KENNEDY-1': 'K1', 'KENNEDY-2': 'K2',
  'OVERHEAD-STOCK': 'Stock ↑', 'SAW-STAND': 'Bandsaw', 'HW-CART': 'HW Cart', KIOSK: 'Kiosk',
};

/** Floor aisle tape (real blue / red floor tape running along each wall of fixtures). */
const AISLE_TAPE = [
  { x: -3.25, z0: -12.5, z1: 12.2, cls: 'is-blue' },
  { x: 2.85, z0: -13.5, z1: 14.8, cls: 'is-red' },
];
/** Walking centreline between the two tape lines; route curves bow toward it. */
const AISLE_X = (AISLE_TAPE[0].x + AISLE_TAPE[1].x) / 2;

function getFixtures(fixtures) {
  const list = toArray(fixtures);
  if (list.length) return list;
  return toArray(CONFIG.fixtures).length ? toArray(CONFIG.fixtures) : DEFAULT_FIXTURES;
}

/** Local (+X along the fixture, +Z out of its front) → world; matches data-model.js / scene-builder. */
function localToWorld(fx, lx, lz) {
  const r = Number(fx.rotY) || 0;
  return { x: fx.x + lx * Math.cos(r) + lz * Math.sin(r), z: fx.z - lx * Math.sin(r) + lz * Math.cos(r) };
}

function halfExtents(fx) {
  const r = Number(fx.rotY) || 0;
  const c = Math.abs(Math.cos(r)); const s = Math.abs(Math.sin(r));
  return { hx: (fx.w / 2) * c + (fx.d / 2) * s, hz: (fx.w / 2) * s + (fx.d / 2) * c };
}

/** Lateral (local X) offset of a slot along its fixture's face. */
function slotLateral(fx, slot) {
  if (!slot) return 0;
  if (slot.bay != null && fx.type === 'wire_rack') {
    const bay = toArray(fx.bays).find((b) => b && b.bay === slot.bay);
    if (bay && Number.isFinite(bay.localX)) return bay.localX;
    return (BAY_K[slot.bay] ?? 0) * (fx.w / 3);
  }
  if (Number.isInteger(slot.col) && fx.id === 'OMEGA-CASE') {
    const cols = slot.zone === 'omega_battery' ? 3 : slot.zone === 'omega_lower' ? 2 : 4;
    return ((slot.col - (cols - 1) / 2) / cols) * fx.w * 0.8;
  }
  return 0;
}

/** Floor point where a person stands to reach a fixture / slot (always in the walking aisle). */
function standPoint(fx, slot) {
  // Overhead racks sit above other fixtures: stand in front of whatever is mounted beneath.
  const reach = isOverhead(fx) ? fx.d / 2 + 2.0 : fx.d / 2 + 0.8;
  const p = localToWorld(fx, slotLateral(fx, slot), reach);
  return { x: clamp(p.x, ROOM.x0 + 0.4, ROOM.x1 - 0.4), z: clamp(p.z, ROOM.z0 + 0.4, ROOM.z1 - 0.4) };
}

/** Omega Case right-side Base Station monitor (local +1.72, front + 1.25) ≈ world (2.15, 10.3). */
function kioskPoint(fixtures) {
  const fxs = getFixtures(fixtures);
  const k = fxs.find((f) => f.id === 'KIOSK' || f.type === 'kiosk');
  if (k) return standPoint(k);
  const om = fxs.find((f) => f.id === 'OMEGA-CASE');
  return om ? localToWorld(om, 1.72, om.d / 2 + 1.25) : { x: 2.15, z: 10.3 };
}

function pointForTarget(id, { fixtures, slots, getSlotPosition }) {
  const fxs = getFixtures(fixtures);
  const fx = fxs.find((f) => f.id === id);
  if (fx) return { ...standPoint(fx), fixtureId: fx.id, label: FIXTURE_SHORT[fx.id] || fx.name || fx.id };
  const slot = findSlot(slots, id);
  if (slot) {
    const sfx = fxs.find((f) => f.id === slot.fixtureId);
    if (sfx) return { ...standPoint(sfx, slot), fixtureId: sfx.id, label: slot.id };
  }
  if (typeof getSlotPosition === 'function') {
    const p = getSlotPosition(id);
    if (p && Number.isFinite(p.x) && Number.isFinite(p.z)) return { x: p.x, z: p.z, fixtureId: slot && slot.fixtureId, label: id };
  }
  return null;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

/**
 * Orders stops into a short open walking loop that starts at the Kiosk
 * (nearest-neighbour + 2-opt). Returns { order, points, legs, totalFt, unresolved }.
 */
export function computeWalkRoute(targetIds, { fixtures, slots, getSlotPosition } = {}) {
  const start = kioskPoint(fixtures);
  const uniq = [...new Set(toArray(targetIds).map(slotIdOf).filter(Boolean))];
  const stops = []; const unresolved = [];
  uniq.forEach((id) => {
    const p = pointForTarget(id, { fixtures, slots, getSlotPosition });
    if (p) stops.push({ id, ...p }); else unresolved.push(id);
  });
  // Nearest neighbour.
  const path = []; const left = stops.slice(); let cur = start;
  while (left.length) {
    let bi = 0; let bd = Infinity;
    left.forEach((s, i) => { const d = dist(cur, s); if (d < bd) { bd = d; bi = i; } });
    cur = left.splice(bi, 1)[0]; path.push(cur);
  }
  // 2-opt on the open path (start fixed).
  const pts = [start, ...path];
  let improved = true; let guard = 0;
  while (improved && guard++ < 50) {
    improved = false;
    for (let i = 1; i < pts.length - 1; i++) {
      for (let k = i + 1; k < pts.length; k++) {
        const before = dist(pts[i - 1], pts[i]) + (k + 1 < pts.length ? dist(pts[k], pts[k + 1]) : 0);
        const after = dist(pts[i - 1], pts[k]) + (k + 1 < pts.length ? dist(pts[i], pts[k + 1]) : 0);
        if (after < before - 1e-6) {
          const seg = pts.slice(i, k + 1).reverse();
          pts.splice(i, seg.length, ...seg);
          improved = true;
        }
      }
    }
  }
  const legs = [];
  for (let i = 1; i < pts.length; i++) legs.push(+(dist(pts[i - 1], pts[i]) * 1.08).toFixed(1));
  const totalFt = +legs.reduce((a, b) => a + b, 0).toFixed(1);
  return { order: pts.slice(1).map((p) => p.id), points: pts, legs, totalFt, unresolved };
}

// ---------------------------------------------------------------------------
// 6. renderFloorplan2D — openPlan-style top-down editor with drag-to-move
// ---------------------------------------------------------------------------

/**
 * Renders (or re-renders) the 12 × 33 ft storage corridor into `container`.
 * Fixture objects are mutated in place while dragging; `onMoveFixture(id, x, z)`
 * fires live (once per animation frame) so the 3D scene can sync.
 * @returns {{ svg: SVGSVGElement, update(opts): void, getRoute(): object, destroy(): void }}
 */
export function renderFloorplan2D(container, opts = {}) {
  if (!container) return null;
  let st = container.__uiwFloor;
  if (st && st.dragging) {
    // Keep the active drag alive: merge options and refresh only the route overlay.
    st.opts = { ...st.opts, ...opts };
    st.drawOverlay();
    return st.api;
  }
  if (!st) {
    st = { opts: {}, dragging: false, focusId: null };
    container.__uiwFloor = st;
    st.api = {
      get svg() { return st.svg; },
      update(next) { renderFloorplan2D(container, { ...st.opts, ...next }); },
      getRoute() { return st.route; },
      destroy() { container.replaceChildren(); delete container.__uiwFloor; },
    };
  }
  st.opts = opts;
  build(container, st);
  return st.api;
}

function build(container, st) {
  const o = st.opts;
  const fixtures = getFixtures(o.fixtures);
  // Asymmetric padding: left gutter holds the overhead-rack callout, right gutter the 33 ft dimension.
  const PAD = { l: 1.05, r: 1.05, t: 1.0, b: 1.15 };
  const vb = [ROOM.x0 - PAD.l, ROOM.z0 - PAD.t, ROOM.x1 - ROOM.x0 + PAD.l + PAD.r, ROOM.z1 - ROOM.z0 + PAD.t + PAD.b];
  const svg = sv('svg', {
    viewBox: vb.map((v) => +v.toFixed(3)).join(' '), preserveAspectRatio: 'xMidYMid meet', class: 'uiw-floor-svg',
    role: 'application', 'aria-label': 'Storage corridor floorplan, 12 by 33 feet. Drag fixtures to rearrange.',
  });
  st.svg = svg;

  // Grid + room shell.
  const grid = sv('g', { class: 'uiw-fp-grid' });
  for (let x = Math.ceil(ROOM.x0); x <= ROOM.x1; x++) grid.append(sv('line', { x1: x, y1: ROOM.z0, x2: x, y2: ROOM.z1, class: x % 5 === 0 ? 'major' : '' }));
  for (let z = Math.ceil(ROOM.z0); z <= ROOM.z1; z++) grid.append(sv('line', { x1: ROOM.x0, y1: z, x2: ROOM.x1, y2: z, class: z % 5 === 0 ? 'major' : '' }));
  const tape = sv('g', { class: 'uiw-fp-tape' });
  AISLE_TAPE.forEach((t) => tape.append(sv('line', { x1: t.x, y1: t.z0, x2: t.x, y2: t.z1, class: t.cls })));
  // Entry door: front-left on the Z = +16.5 wall, leaf hinged at doorA swinging into the room.
  const doorA = -2.6; const doorB = 0.6; const doorW = doorB - doorA;
  const midZ = (ROOM.z0 + ROOM.z1) / 2;
  const dimX = ROOM.x1 + 0.45;
  svg.append(
    sv('rect', { x: ROOM.x0, y: ROOM.z0, width: ROOM.x1 - ROOM.x0, height: ROOM.z1 - ROOM.z0, class: 'uiw-fp-floor' }),
    grid,
    tape,
    sv('path', { class: 'uiw-fp-wall', d: `M${doorA} ${ROOM.z1}H${ROOM.x0}V${ROOM.z0}H${ROOM.x1}V${ROOM.z1}H${doorB}` }),
    sv('path', { class: 'uiw-fp-door', d: `M${doorA} ${ROOM.z1}V${ROOM.z1 - doorW}A${doorW} ${doorW} 0 0 1 ${doorB} ${ROOM.z1}` }),
    sv('text', { x: (ROOM.x0 + ROOM.x1) / 2, y: ROOM.z0 - 0.35, class: 'uiw-fp-dim', 'text-anchor': 'middle', text: '12 ft' }),
    sv('text', { x: dimX, y: midZ, class: 'uiw-fp-dim', 'text-anchor': 'middle', 'dominant-baseline': 'central', transform: `rotate(90 ${dimX} ${midZ})`, text: '33 ft' }),
    sv('text', { x: (doorA + doorB) / 2, y: ROOM.z1 + 0.75, class: 'uiw-fp-dim is-entry', 'text-anchor': 'middle', text: 'ENTRY · RM 702' }),
  );

  const fxLayer = sv('g', { class: 'uiw-fp-fixtures' });
  const routeLayer = sv('g', { class: 'uiw-fp-route', 'pointer-events': 'none' });
  const labelLayer = sv('g', { class: 'uiw-fp-labels', 'pointer-events': 'none' });
  svg.append(fxLayer, routeLayer, labelLayer);

  const sel = resolveSelection(o, fixtures);
  const routeFx = new Set(toArray(o.activeRouteIds).map((id) => {
    const s = findSlot(o.slots, slotIdOf(id));
    return s ? s.fixtureId : slotIdOf(id);
  }));

  const groups = new Map(); const labels = new Map();
  const ordered = fixtures.slice().sort((a, b) => (isOverhead(b) ? 1 : 0) - (isOverhead(a) ? 1 : 0));

  ordered.forEach((fx) => {
    const color = normColor(fx.color) || 'var(--muted-foreground)';
    const overhead = isOverhead(fx);
    const editable = fx.editable !== false;
    const g = sv('g', {
      class: `uiw-fx${overhead ? ' is-overhead' : ''}${fx.id === sel.fixtureId ? ' is-selected' : ''}${routeFx.has(fx.id) ? ' is-route' : ''}${editable ? '' : ' is-locked'}`,
      tabindex: 0, role: 'button', 'data-id': fx.id,
      'aria-label': `${fx.name || fx.id}${editable ? '. Drag or use arrow keys to move; Enter to focus.' : ''}`,
      style: `--fx:${color}`,
    });
    g.append(sv('title', { text: `${fx.name || fx.id} (${fx.x.toFixed(1)}, ${fx.z.toFixed(1)})` }));
    g.append(sv('rect', { x: -fx.w / 2, y: -fx.d / 2, width: fx.w, height: fx.d, rx: 0.12, class: 'uiw-fx-body' }));
    g.append(sv('line', { x1: -fx.w / 2 + 0.08, y1: fx.d / 2, x2: fx.w / 2 - 0.08, y2: fx.d / 2, class: 'uiw-fx-front' }));
    if (/^L-RACK/.test(fx.id) || /wire/.test(fx.type || '')) {
      [-1, 1].forEach((k) => g.append(sv('line', { x1: (k * fx.w) / 6, y1: -fx.d / 2, x2: (k * fx.w) / 6, y2: fx.d / 2, class: 'uiw-fx-div' })));
    }
    if (fx.id === 'KIOSK' || fx.type === 'kiosk') g.append(sv('rect', { x: -fx.w / 2 + 0.25, y: fx.d / 2 - 0.3, width: fx.w - 0.5, height: 0.16, class: 'uiw-fx-screen' }));
    if (fx.id === 'OMEGA-CASE') g.append(sv('rect', { x: 0.96, y: 0.12, width: 1.52, height: 0.22, rx: 0.05, class: 'uiw-fx-screen' }));
    placeGroup(g, fx);
    fxLayer.append(g);
    groups.set(fx.id, g);

    const lbl = sv('text', {
      class: `uiw-fp-label${overhead ? ' is-overhead' : ''}`, 'text-anchor': 'middle', 'dominant-baseline': 'central',
      text: overhead ? `${FIXTURE_SHORT[fx.id] || fx.name || fx.id} overhead` : FIXTURE_SHORT[fx.id] || fx.name || fx.id,
    });
    placeLabel(lbl, fx);
    labelLayer.append(lbl);
    labels.set(fx.id, lbl);

    attachFixtureInteractions(g, fx, editable, container, st, groups, labels);
  });

  // Kiosk "YOU ARE HERE" marker (drawn with the route overlay).
  const here = sv('g', { class: 'uiw-fp-here' });
  labelLayer.append(here);

  const foot = h('div', { class: 'uiw-fp-foot' },
    h('span', { class: 'uiw-sub' }, 'Drag fixtures to rearrange · click to focus · arrows nudge'),
    h('span', { class: 'uiw-fp-readout uiw-mono' }));
  st.readout = foot.lastChild;
  st.drawOverlay = () => drawOverlay(st, routeLayer, here);
  st.drawOverlay();

  const hadFocus = typeof document !== 'undefined' && container.contains(document.activeElement);
  const root = h('div', { class: 'uiw-root uiw-floor' }, svg, foot);
  container.replaceChildren(root);
  if (hadFocus && st.focusId && groups.get(st.focusId)) groups.get(st.focusId).focus({ preventScroll: true });
}

function isOverhead(fx) { return fx.id === 'OVERHEAD-STOCK' || /overhead|stock_rack/.test(fx.type || ''); }

function resolveSelection(o, fixtures) {
  const id = o.selectedId;
  if (!id) return { fixtureId: null, targetId: null };
  if (fixtures.some((f) => f.id === id)) return { fixtureId: id, targetId: id };
  const s = findSlot(o.slots, id);
  return { fixtureId: s ? s.fixtureId : null, targetId: id };
}

function placeGroup(g, fx) {
  const deg = (-(Number(fx.rotY) || 0) * 180) / Math.PI;
  g.setAttribute('transform', `translate(${fx.x.toFixed(3)} ${fx.z.toFixed(3)}) rotate(${deg.toFixed(2)})`);
}
// Label metrics in feet; keep in sync with .uiw-fp-label font sizes in WIDGET_STYLES.
const LABEL_FS = 0.62;
const LABEL_OVER_FS = 0.5;
const labelWidth = (text, fs) => String(text).length * fs * 0.6;

/**
 * Long wall fixtures (racks, Omega, lumber, robot bay) read along their length;
 * short ones stay horizontal, nudged so they never spill past a wall. Overhead
 * racks get a muted callout in the wall gutter so they never collide with the
 * fixtures mounted beneath them.
 */
function placeLabel(lbl, fx) {
  const text = lbl.textContent || '';
  const { hx, hz } = halfExtents(fx);
  let x = fx.x; let y = fx.z; let rot = 0;
  if (isOverhead(fx)) {
    x = fx.x < 0 ? ROOM.x0 - 0.42 : ROOM.x1 + 0.42;
    rot = -90;
  } else if (hz >= 1.55 && hz > hx * 1.45) {
    rot = -90;
  } else {
    const half = labelWidth(text, LABEL_FS) / 2;
    x = clamp(fx.x, ROOM.x0 + half + 0.12, ROOM.x1 - half - 0.12);
  }
  // Rotated labels shrink (down to a readable floor) so they never run past their fixture.
  const fs = isOverhead(fx) ? LABEL_OVER_FS : LABEL_FS;
  const avail = rot && !isOverhead(fx) ? hz * 2 - 0.35 : Infinity;
  const need = labelWidth(text, fs);
  if (need > avail) lbl.style.fontSize = `${Math.max(0.46, (fs * avail) / need).toFixed(3)}px`;
  else lbl.style.removeProperty('font-size');
  lbl.setAttribute('x', x.toFixed(3));
  lbl.setAttribute('y', y.toFixed(3));
  if (rot) lbl.setAttribute('transform', `rotate(${rot} ${x.toFixed(3)} ${y.toFixed(3)})`);
  else lbl.removeAttribute('transform');
}

function svgPoint(svg, e) {
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 0, y: 0 };
  const pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY;
  const r = pt.matrixTransform(ctm.inverse());
  return { x: r.x, y: r.y };
}

function attachFixtureInteractions(g, fx, editable, container, st, groups, labels) {
  let raf = 0;
  const emitMove = () => {
    raf = 0;
    if (typeof st.opts.onMoveFixture === 'function') st.opts.onMoveFixture(fx.id, fx.x, fx.z);
  };
  const moveTo = (x, z) => {
    const { hx, hz } = halfExtents(fx);
    fx.x = Math.round(clamp(x, ROOM.x0 + hx, ROOM.x1 - hx) * 20) / 20;
    fx.z = Math.round(clamp(z, ROOM.z0 + hz, ROOM.z1 - hz) * 20) / 20;
    placeGroup(g, fx);
    placeLabel(labels.get(fx.id), fx);
    st.drawOverlay();
    if (!raf) raf = requestAnimationFrame(emitMove);
  };
  const select = () => {
    const before = st.opts;
    soundFX.click();
    if (typeof st.opts.onSelectFixture === 'function') st.opts.onSelectFixture(fx.id);
    if (st.opts === before) { st.opts = { ...st.opts, selectedId: fx.id }; build(container, st); }
  };

  g.addEventListener('pointerdown', (e) => {
    if (e.button != null && e.button !== 0) return;
    const start = svgPoint(st.svg, e);
    const ox = fx.x; const oz = fx.z;
    let moved = false;
    try { g.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    st.dragging = true; st.focusId = fx.id;
    if (editable) e.preventDefault();
    const onMove = (ev) => {
      const p = svgPoint(st.svg, ev);
      const dx = p.x - start.x; const dz = p.y - start.y;
      if (!moved && Math.hypot(dx, dz) < 0.18) return;
      if (!editable) return;
      if (!moved) { moved = true; g.classList.add('is-dragging'); }
      moveTo(ox + dx, oz + dz);
    };
    const onUp = () => {
      g.removeEventListener('pointermove', onMove);
      g.removeEventListener('pointerup', onUp);
      g.removeEventListener('pointercancel', onUp);
      st.dragging = false;
      g.classList.remove('is-dragging');
      if (moved) {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        emitMove();
        soundFX.snapHome();
        build(container, st);
      } else {
        select();
      }
    };
    g.addEventListener('pointermove', onMove);
    g.addEventListener('pointerup', onUp);
    g.addEventListener('pointercancel', onUp);
  });

  g.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 1 : 0.25;
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (d && editable) {
      e.preventDefault();
      st.focusId = fx.id;
      moveTo(fx.x + d[0], fx.z + d[1]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      st.focusId = fx.id;
      select();
    }
  });
  g.addEventListener('focus', () => { st.focusId = fx.id; });
}

/**
 * Smooth path through the stand points that hugs the walking aisle: each leg is a
 * cubic whose handles run along the corridor (Z) and bow toward the aisle centreline,
 * so long legs follow the tape instead of cutting across fixtures.
 */
function aislePath(pts) {
  if (!pts.length) return '';
  const f = (v) => v.toFixed(2);
  let d = `M${f(pts[0].x)} ${f(pts[0].z)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]; const b = pts[i];
    const dz = b.z - a.z;
    const pull = Math.min(0.6, Math.abs(dz) / 12);
    const ax = a.x + (AISLE_X - a.x) * pull; const bx = b.x + (AISLE_X - b.x) * pull;
    d += ` C${f(ax)} ${f(a.z + dz * 0.38)} ${f(bx)} ${f(b.z - dz * 0.38)} ${f(b.x)} ${f(b.z)}`;
  }
  return d;
}

function drawOverlay(st, routeLayer, here) {
  const o = st.opts;
  const fixtures = getFixtures(o.fixtures);
  const kp = kioskPoint(fixtures);
  routeLayer.replaceChildren();
  here.replaceChildren(
    sv('circle', { cx: kp.x, cy: kp.z, r: 0.55, class: 'uiw-fp-pulse' }),
    sv('circle', { cx: kp.x, cy: kp.z, r: 0.3, class: 'uiw-fp-here-dot' }),
    // Beside the dot, on the aisle side, so it never sits on the Omega Case or a wall label.
    sv('text', {
      x: kp.x + (kp.x > AISLE_X ? -0.62 : 0.62), y: kp.z, 'text-anchor': kp.x > AISLE_X ? 'end' : 'start',
      'dominant-baseline': 'central', class: 'uiw-fp-here-text', text: 'YOU ARE HERE',
    }));

  const multi = toArray(o.activeRouteIds).map(slotIdOf).filter(Boolean);
  const sel = resolveSelection(o, fixtures);
  const ids = multi.length ? multi : sel.targetId ? [sel.targetId] : [];
  const ctx = { fixtures, slots: o.slots, getSlotPosition: o.getSlotPosition };
  const stops = ids.map((id) => {
    const p = pointForTarget(id, ctx);
    return p ? { id, ...p } : null;
  }).filter(Boolean);
  st.route = null;
  if (!stops.length) {
    if (st.readout) st.readout.textContent = 'Select a slot to route';
    return;
  }
  const pts = [kp, ...stops];
  const d = aislePath(pts);
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += dist(pts[i - 1], pts[i]) * 1.08;
  routeLayer.append(sv('path', { d, class: 'uiw-route-glow' }), sv('path', { d, class: 'uiw-route-main' }));
  stops.forEach((s, i) => {
    if (stops.length > 1) {
      routeLayer.append(
        sv('circle', { cx: s.x, cy: s.z, r: 0.4, class: 'uiw-route-stop' }),
        sv('text', { x: s.x, y: s.z, 'text-anchor': 'middle', 'dominant-baseline': 'central', class: 'uiw-route-num', text: String(i + 1) }));
    } else {
      routeLayer.append(sv('circle', { cx: s.x, cy: s.z, r: 0.42, class: 'uiw-route-target' }), sv('circle', { cx: s.x, cy: s.z, r: 0.16, class: 'uiw-route-stop' }));
    }
  });
  const last = stops[stops.length - 1];
  const tag = `${total.toFixed(1)} ft → ${stops.length > 1 ? `${stops.length} stops` : last.label || last.id}`;
  const tw = tag.length * 0.28 + 0.6; const th = 0.82;
  const tx = clamp(last.x - tw / 2, ROOM.x0 + 0.1, ROOM.x1 - tw - 0.1);
  const tz = clamp(last.z - 1.5, ROOM.z0 + 0.1, ROOM.z1 - th - 0.1);
  routeLayer.append(sv('g', { class: 'uiw-route-tag', transform: `translate(${tx.toFixed(2)} ${tz.toFixed(2)})` },
    sv('rect', { width: tw, height: th, rx: 0.22 }),
    sv('text', { x: tw / 2, y: th / 2, 'text-anchor': 'middle', 'dominant-baseline': 'central', text: tag })));
  st.route = { ids: stops.map((s) => s.id), totalFt: +total.toFixed(1) };
  if (st.readout) st.readout.textContent = `Kiosk → ${stops.map((s) => s.label || s.id).join(' → ')} · ${total.toFixed(1)} ft`;
}

// ---------------------------------------------------------------------------
// 7. renderBomPanel — AE2 crafting-terminal BOM checker
// ---------------------------------------------------------------------------

function findItem(slot, req) {
  const items = toArray(slot && slot.items);
  if (!items.length) return null;
  const sku = norm(req.sku);
  const name = norm(req.name);
  return items.find((i) => req.itemId && i.id === req.itemId)
    || (sku && items.find((i) => norm(i.sku) === sku))
    || items.find((i) => norm(i.name) === name)
    || items.find((i) => { const n = norm(i.name); return name && (n.includes(name) || name.includes(n)); })
    || null;
}

/** Evaluates one BOM requirement against live slot inventory. */
export function evaluateBomLine(req, slots) {
  const need = Math.max(1, Number(req.needQty ?? req.qty ?? 1) || 1);
  const slot = findSlot(slots, req.slotId);
  if (!slot) return { req, need, slot: null, item: null, have: 0, state: 'missing', note: 'Not stocked in room' };
  const item = findItem(slot, req);
  if (!item) return { req, need, slot, item: null, have: null, state: 'low', note: 'Verify on shelf' };
  const qty = Number.isFinite(item.qty) ? item.qty : null;
  if (item.status === 'out' || qty === 0) return { req, need, slot, item, have: 0, state: 'missing', note: 'Out of stock' };
  if (qty != null) {
    if (qty < need) return { req, need, slot, item, have: qty, state: 'missing', note: `Short ${need - qty}` };
    const low = item.status === 'low' || (Number.isFinite(item.min) && qty < item.min);
    return { req, need, slot, item, have: qty, state: low ? 'low' : 'ok', note: low ? 'Below reorder min' : '' };
  }
  return { req, need, slot, item, have: null, state: item.status === 'low' ? 'low' : 'ok', note: item.status === 'low' ? 'Running low' : '' };
}

function matchPart(name, slots) {
  const q = norm(name);
  const toks = q.split(' ').filter((t) => t.length > 1 || /\d/.test(t));
  if (!toks.length) return null;
  let best = null; let bestScore = 0;
  for (const slot of toArray(slots)) {
    for (const item of toArray(slot.items)) {
      const hay = norm([item.name, item.sku, ...(slot.aliases || []), slot.title, slot.label].join(' '));
      let score = toks.filter((t) => hay.includes(t)).length / toks.length;
      if (item.sku && norm(item.sku) === q) score = 2;
      else if (norm(item.name) === q) score = 1.5;
      if (score > bestScore) { bestScore = score; best = { slotId: slot.id, itemId: item.id, sku: item.sku || '' }; }
    }
  }
  return bestScore >= 0.6 ? best : null;
}

/** Parses "Part Name, Qty" lines into BOM requirements matched to slots. */
export function parseBomCsv(text, slots) {
  const reqs = [];
  String(text || '').split(/\r?\n/).forEach((line, i) => {
    const raw = line.trim();
    if (!raw || raw.startsWith('#')) return;
    const parts = raw.split(/\t|,/).map((p) => p.trim()).filter(Boolean);
    if (!parts.length) return;
    let qty = 1;
    if (parts.length > 1 && /^\d+(\.\d+)?$/.test(parts[parts.length - 1])) qty = Number(parts.pop());
    else if (parts.length > 1 && /part|name|qty/i.test(raw) && i === 0) return; // header row
    const name = parts.join(', ');
    const m = matchPart(name, slots);
    reqs.push({ name, sku: m ? m.sku : '', needQty: qty, slotId: m ? m.slotId : null, itemId: m ? m.itemId : undefined, custom: true });
  });
  return reqs;
}

/**
 * AE2-style BOM terminal. Callbacks: onSelectBom(id), onCustomCsv(requirements, text),
 * onHighlightBomSlots(slotIds), onSelectSlot(slotId).
 */
export function renderBomPanel(container, opts = {}) {
  if (!container) return null;
  const st = container.__uiwBom || (container.__uiwBom = { custom: null, csvOpen: false, csvText: '' });
  st.opts = opts;
  if (opts.activeBomId !== undefined) st.activeBomId = opts.activeBomId;
  const draw = () => drawBom(container, st);
  st.draw = draw;
  draw();
  return { rerender: draw };
}

function drawBom(container, st) {
  const o = st.opts;
  const presets = toArray(o.presets);
  const all = st.custom ? [...presets, st.custom] : presets;
  let active = all.find((p) => p.id === st.activeBomId);
  if (!active && presets.length) { active = presets[0]; st.activeBomId = active.id; }

  const rows = active ? toArray(active.requirements).map((r) => evaluateBomLine(r, o.slots)) : [];
  const ready = rows.filter((r) => r.state !== 'missing').length;
  const missing = rows.length - ready;
  const lows = rows.filter((r) => r.state === 'low').length;
  const pct = rows.length ? Math.round((ready / rows.length) * 100) : 0;

  const chips = h('div', { class: 'uiw-chips', role: 'tablist' });
  all.forEach((p) => chips.append(h('button', {
    type: 'button', role: 'tab', 'aria-selected': String(p.id === st.activeBomId),
    class: `uiw-btn sm${p.id === st.activeBomId ? ' is-active' : ''}`,
    onClick: () => {
      soundFX.click();
      st.activeBomId = p.id;
      if (typeof o.onSelectBom === 'function') o.onSelectBom(p.id);
      st.draw();
    },
  }, p.name || p.id)));

  const ta = h('textarea', {
    class: 'uiw-textarea', rows: 4, spellcheck: 'false',
    placeholder: 'Part Name, Qty\nKraken X60, 2\n#10-32 x 0.5" SHCS, 24\nSB50 Connector, 4',
  });
  ta.value = st.csvText;
  ta.addEventListener('input', () => { st.csvText = ta.value; });
  const details = h('details', { class: 'uiw-csv' },
    h('summary', null, 'Paste custom BOM (CSV)'),
    ta,
    h('div', { class: 'uiw-row-end' },
      h('button', {
        type: 'button', class: 'uiw-btn sm primary',
        onClick: () => {
          const reqs = parseBomCsv(ta.value, o.slots);
          if (!reqs.length) { soundFX.errorThud(); return; }
          soundFX.scanBeep();
          st.custom = { id: 'custom', name: 'Custom BOM', description: `${reqs.length} pasted line${reqs.length === 1 ? '' : 's'}`, requirements: reqs };
          st.activeBomId = 'custom';
          st.csvOpen = false;
          if (typeof o.onCustomCsv === 'function') o.onCustomCsv(reqs, ta.value);
          st.draw();
        },
      }, 'Check BOM')));
  if (st.csvOpen) details.open = true;
  details.addEventListener('toggle', () => { st.csvOpen = details.open; });

  const list = h('div', { class: 'uiw-bom-list', role: 'list' });
  if (!rows.length) list.append(h('div', { class: 'uiw-empty' }, 'No BOM selected.'));
  rows.forEach((r) => {
    const label = r.state === 'ok' ? '✓ In Stock' : r.state === 'low' ? '⚠ Low' : '✗ Missing';
    const have = r.have == null ? '—' : r.have;
    const slotId = r.slot ? r.slot.id : null;
    list.append(h('button', {
      type: 'button', role: 'listitem', class: `uiw-bom-row is-${r.state}`, disabled: !slotId,
      title: slotId ? `Fly to ${slotId}` : 'No shelf location',
      onClick: () => {
        if (!slotId) return;
        soundFX.click();
        if (typeof o.onSelectSlot === 'function') o.onSelectSlot(slotId);
      },
    },
    h('span', { class: `uiw-bom-status is-${r.state}` }, label),
    h('span', { class: 'uiw-bom-name' },
      h('b', null, r.req.name || (r.item && r.item.name) || 'Part'),
      h('small', null, [r.req.sku || (r.item && r.item.sku) || '', r.note].filter(Boolean).join(' · '))),
    h('span', { class: 'uiw-bom-qty uiw-mono' }, `${have}/${r.need}`),
    h('span', { class: 'uiw-slotbadge' }, slotId || '—')));
  });

  const slotIds = [...new Set(rows.map((r) => r.slot && r.slot.id).filter(Boolean))];
  const pillCls = !rows.length ? '' : missing ? 'bad' : lows ? 'warn' : 'ok';
  const root = h('section', { class: 'uiw-root uiw-panel uiw-bom' },
    h('div', { class: 'uiw-head' },
      h('div', { class: 'uiw-title' }, 'Crafting Terminal'),
      h('span', { class: `uiw-pill ${pillCls}` }, `${ready}/${rows.length} In Stock`)),
    h('div', { class: 'uiw-meter' }, h('i', { style: { width: `${pct}%`, background: missing ? 'var(--warning)' : 'var(--success)' } })),
    chips,
    active && active.description ? h('div', { class: 'uiw-sub' }, active.description) : null,
    details,
    list,
    h('button', {
      type: 'button', class: 'uiw-btn primary block', disabled: !slotIds.length,
      onClick: () => {
        soundFX.wledChime();
        if (typeof o.onHighlightBomSlots === 'function') o.onHighlightBomSlots(slotIds);
      },
    }, `Highlight All BOM Shelves in 3D (${slotIds.length})`));
  container.replaceChildren(root);
}

// ---------------------------------------------------------------------------
// 8. renderCleanupPanel — Terraria "Quick Put-Away" router
// ---------------------------------------------------------------------------

const cloneItems = (items) => toArray(items).map((it) => ({ ...it, done: !!it.done }));

/**
 * Callbacks: onSelectPreset(id, items), onToggleDone(itemId, done, item),
 * onAddLooseItem(newItem) (newItem is already pushed into the live item list;
 * if you push it yourself, push this same object), onReset(presetId, items),
 * onFocusSlot(slotId), onRouteChange(remainingSlotIdsInWalkOrder, route).
 * Optional: fixtures, getSlotPosition for routing.
 */
export function renderCleanupPanel(container, opts = {}) {
  if (!container) return null;
  const st = container.__uiwCleanup || (container.__uiwCleanup = { presetId: null, items: null, lastRoute: '' });
  st.opts = opts;
  const presets = toArray(opts.presets);
  const ac = opts.activeCleanup;
  if (ac) {
    if (Array.isArray(ac)) { st.items = ac; }
    else {
      if (!Array.isArray(ac.items)) ac.items = [];
      st.items = ac.items;
      st.presetId = ac.presetId || ac.id || st.presetId;
    }
  } else if (!st.items) {
    const p = presets[0];
    st.presetId = p ? p.id : null;
    st.items = cloneItems(p && p.items);
  }
  st.draw = () => drawCleanup(container, st);
  st.draw();
  return { rerender: st.draw };
}

function drawCleanup(container, st) {
  const o = st.opts;
  const presets = toArray(o.presets);
  const items = st.items || [];
  const routeCtx = { fixtures: o.fixtures, slots: o.slots, getSlotPosition: o.getSlotPosition };
  const route = computeWalkRoute(items.map((i) => i.targetSlotId), routeCtx);
  const orderIdx = new Map(route.order.map((id, i) => [id, i]));
  const stops = new Map();
  items.forEach((it) => {
    const key = it.targetSlotId || '?';
    if (!stops.has(key)) stops.set(key, []);
    stops.get(key).push(it);
  });
  const stopIds = [...stops.keys()].sort((a, b) => (orderIdx.get(a) ?? 999) - (orderIdx.get(b) ?? 999));
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  // Route of remaining stops (walk order) → notify only on change.
  const remaining = stopIds.filter((id) => id !== '?' && stops.get(id).some((i) => !i.done));
  const sig = remaining.join('|');
  if (sig !== st.lastRoute) {
    st.lastRoute = sig;
    if (typeof o.onRouteChange === 'function') {
      // Remaining stops keep the displayed walk order (the user is mid-loop).
      const ids = remaining.slice();
      queueMicrotask(() => o.onRouteChange(ids, { order: ids, totalFt: route.totalFt }));
    }
  }

  const chips = h('div', { class: 'uiw-chips' });
  presets.forEach((p) => chips.append(h('button', {
    type: 'button', class: `uiw-btn sm${p.id === st.presetId ? ' is-active' : ''}`,
    onClick: () => {
      soundFX.click();
      st.presetId = p.id;
      st.items = cloneItems(p.items);
      if (o.activeCleanup && !Array.isArray(o.activeCleanup)) {
        o.activeCleanup.presetId = p.id;
        o.activeCleanup.items = st.items;
      }
      if (typeof o.onSelectPreset === 'function') o.onSelectPreset(p.id, st.items);
      st.draw();
    },
  }, p.name || p.id)));

  const loose = toArray(o.allLooseItems);
  const select = h('select', { class: 'uiw-select', 'aria-label': 'Loose item to add' },
    h('option', { value: '' }, loose.length ? 'Toss a loose part on the pile…' : 'No loose-item catalog'),
    loose.map((it, i) => h('option', { value: String(i) }, `${it.name}${it.targetSlotId ? ` → ${it.targetSlotId}` : ''}`)));
  const addRow = h('div', { class: 'uiw-add-row' }, select, h('button', {
    type: 'button', class: 'uiw-btn sm', disabled: !loose.length,
    onClick: () => {
      const src = loose[Number(select.value)];
      if (select.value === '' || !src) { soundFX.errorThud(); return; }
      const item = { ...src, id: `${src.id || 'loose'}-${Date.now().toString(36)}`, done: false };
      soundFX.click();
      if (typeof o.onAddLooseItem === 'function') o.onAddLooseItem(item);
      if (!st.items.includes(item)) st.items.push(item);
      st.draw();
    },
  }, '+ Add'));

  const list = h('ol', { class: 'uiw-route-list' });
  if (!items.length) list.append(h('li', { class: 'uiw-empty' }, 'Pile is empty — pick a preset or add parts.'));
  stopIds.forEach((sid, idx) => {
    const its = stops.get(sid);
    const slot = findSlot(o.slots, sid);
    const allDone = its.every((i) => i.done);
    const legIdx = orderIdx.get(sid);
    const leg = legIdx != null ? route.legs[legIdx] : null;
    const li = h('li', { class: `uiw-stop${allDone ? ' is-done' : ''}` },
      h('div', { class: 'uiw-stop-head' },
        h('span', { class: 'uiw-stop-num' }, sid === '?' ? '?' : String(idx + 1)),
        h('button', {
          type: 'button', class: 'uiw-slotbadge', disabled: sid === '?',
          style: { '--cat': catColor(slot && slot.category, o.categoryMeta) },
          onClick: () => { soundFX.click(); if (typeof o.onFocusSlot === 'function') o.onFocusSlot(sid); },
        }, sid === '?' ? 'No home' : `→ ${sid}`),
        h('span', { class: 'uiw-stop-title' }, slot ? slot.title || slot.label || '' : 'Unassigned'),
        leg != null ? h('span', { class: 'uiw-sub uiw-mono' }, `${leg} ft`) : null));
    its.forEach((it) => {
      li.append(h('button', {
        type: 'button', class: `uiw-check${it.done ? ' is-done' : ''}`, 'aria-pressed': String(!!it.done),
        onClick: (e) => {
          const next = !it.done;
          it.done = next;
          if (next) soundFX.snapHome(); else soundFX.click();
          if (typeof o.onToggleDone === 'function') o.onToggleDone(it.id, next, it);
          if (next && st.items.every((x) => x.done)) setTimeout(() => soundFX.wledChime(), 160);
          const id = it.id;
          st.draw();
          const btn = container.querySelector(`[data-item="${CSS.escape(String(id))}"]`);
          if (btn) { flash(btn); if (e.detail === 0) btn.focus(); }
        },
        'data-item': it.id,
      },
      h('span', { class: 'uiw-box' }, it.done ? '✓' : ''),
      h('span', { class: 'uiw-check-text' },
        h('b', null, it.name),
        it.note ? h('small', null, it.note) : null),
      h('span', { class: 'uiw-dot', style: { '--cat': catColor(it.category, o.categoryMeta) }, title: catLabel(it.category, o.categoryMeta) })));
    });
    list.append(li);
  });

  const root = h('section', { class: 'uiw-root uiw-panel uiw-cleanup' },
    h('div', { class: 'uiw-head' },
      h('div', { class: 'uiw-title' }, 'Quick Put-Away'),
      h('span', { class: `uiw-pill ${items.length && done === items.length ? 'ok' : 'info'}` }, `${done}/${items.length} stowed`)),
    h('div', { class: 'uiw-meter' }, h('i', { style: { width: `${pct}%` } })),
    chips,
    addRow,
    list,
    h('div', { class: 'uiw-foot' },
      h('span', { class: 'uiw-sub uiw-mono' }, `Loop from Kiosk · ${route.totalFt} ft · ${remaining.length} stop${remaining.length === 1 ? '' : 's'} left`),
      h('button', {
        type: 'button', class: 'uiw-btn sm',
        onClick: () => {
          soundFX.checkout();
          const p = presets.find((x) => x.id === st.presetId);
          if (p) {
            st.items = cloneItems(p.items);
            if (o.activeCleanup && !Array.isArray(o.activeCleanup)) o.activeCleanup.items = st.items;
          } else st.items.forEach((i) => { i.done = false; });
          if (typeof o.onReset === 'function') o.onReset(st.presetId, st.items);
          st.draw();
        },
      }, 'Reset')));
  container.replaceChildren(root);
}

// ---------------------------------------------------------------------------
// 9. renderReceivingPanel — Supermarket-Simulator receiving dock
// ---------------------------------------------------------------------------

/**
 * "Put Away → Shelf" marks the line received, increments the target item qty
 * (or adds the item) and sets it to status 'ok' (Full), then calls
 * onReceiveLine(line, { delivery, slot, item }). onFocusSlot(slotId) on badge click.
 */
export function renderReceivingPanel(container, opts = {}) {
  if (!container) return null;
  const st = container.__uiwRecv || (container.__uiwRecv = {});
  st.opts = opts;
  st.draw = (flashId) => drawReceiving(container, st, flashId);
  st.draw();
  return { rerender: st.draw };
}

function receiveLine(line, slot) {
  if (!slot) return null;
  if (!Array.isArray(slot.items)) slot.items = [];
  let item = findItem(slot, { itemId: line.targetItemId, sku: line.sku, name: line.name });
  const qty = Number(line.qty) || 0;
  if (item) {
    if (Number.isFinite(item.qty)) item.qty += qty;
    else if (qty) item.qty = qty;
    item.status = 'ok';
  } else {
    item = { id: line.targetItemId || `rcv-${line.id}`, name: line.name, sku: line.sku || '', status: 'ok', qty, unit: 'ea' };
    slot.items.push(item);
  }
  return item;
}

function drawReceiving(container, st, flashId) {
  const o = st.opts;
  const deliveries = toArray(o.deliveries);
  const pending = deliveries.reduce((a, d) => a + toArray(d.lines).filter((l) => !l.received).length, 0);
  const openBoxes = deliveries.filter((d) => toArray(d.lines).some((l) => !l.received)).length;

  const cards = deliveries.map((dlv) => {
    const lines = toArray(dlv.lines);
    const got = lines.filter((l) => l.received).length;
    const vendorKey = /west ?coast|wcp/i.test(dlv.vendor) ? 'wcp' : /mcmaster/i.test(dlv.vendor) ? 'mcm' : /rev/i.test(dlv.vendor) ? 'rev' : 'other';
    return h('article', { class: `uiw-dock-card${got === lines.length && lines.length ? ' is-done' : ''}` },
      h('div', { class: 'uiw-dock-head' },
        h('span', { class: `uiw-vendor v-${vendorKey}` }, dlv.vendor || 'Vendor'),
        h('span', { class: 'uiw-mono uiw-sub' }, `#${dlv.orderNum || dlv.id}`),
        h('span', { class: 'uiw-sub' }, dlv.arrivedAgo ? `· ${dlv.arrivedAgo}` : ''),
        h('span', { class: `uiw-pill ${got === lines.length ? 'ok' : 'info'}` }, `${got}/${lines.length}`)),
      h('div', { class: 'uiw-meter' }, h('i', { style: { width: `${lines.length ? Math.round((got / lines.length) * 100) : 0}%` } })),
      ...lines.map((line) => {
        const slot = findSlot(o.slots, line.targetSlotId);
        const row = h('div', { class: `uiw-dock-line${line.received ? ' is-received' : ''}`, 'data-line': line.id },
          h('span', { class: 'uiw-dock-qty uiw-mono' }, `${line.qty ?? 1}×`),
          h('span', { class: 'uiw-dock-name' }, h('b', null, line.name), line.sku ? h('small', { class: 'uiw-mono' }, line.sku) : null),
          h('button', {
            type: 'button', class: 'uiw-slotbadge', disabled: !line.targetSlotId,
            title: line.targetSlotId ? `Show ${line.targetSlotId} in 3D` : 'No target shelf',
            onClick: () => { soundFX.click(); if (typeof o.onFocusSlot === 'function') o.onFocusSlot(line.targetSlotId); },
          }, line.targetSlotId || '—'),
          line.received
            ? h('span', { class: 'uiw-pill ok' }, '✓ Stowed')
            : h('button', {
              type: 'button', class: 'uiw-btn sm primary', disabled: !slot,
              title: slot ? '' : 'Target shelf not found',
              onClick: () => {
                if (line.received) return;
                let item;
                if (o.cases?.isModular(slot)) {
                  const result = o.cases.receive(slot, line);
                  if (!result.ok) {
                    soundFX.errorThud();
                    row.querySelector('[role="alert"]')?.remove();
                    row.append(h('span', { role: 'alert', style: { gridColumn: '1 / -1', overflowWrap: 'anywhere' } },
                      result.error || 'Could not receive this item.'));
                    return;
                  }
                  item = result.item;
                } else {
                  item = receiveLine(line, slot);
                }
                soundFX.scanBeep();
                line.received = true;
                setTimeout(() => soundFX.snapHome(), 120);
                if (lines.every((l) => l.received)) setTimeout(() => soundFX.wledChime(), 320);
                st.draw(line.id);
                if (typeof o.onReceiveLine === 'function') o.onReceiveLine(line, { delivery: dlv, slot, item });
              },
            }, `Put Away → ${line.targetSlotId || 'Shelf'}`));
        if (line.id === flashId) requestAnimationFrame(() => flash(row, 'is-flash', 700));
        return row;
      }));
  });

  const root = h('section', { class: 'uiw-root uiw-panel uiw-dock' },
    h('div', { class: 'uiw-head' },
      h('div', { class: 'uiw-title' }, 'Receiving Dock'),
      h('span', { class: `uiw-pill ${pending ? 'warn' : 'ok'}` }, pending ? `${openBoxes} box${openBoxes === 1 ? '' : 'es'} · ${pending} line${pending === 1 ? '' : 's'} pending` : 'All stowed')),
    deliveries.length ? cards : h('div', { class: 'uiw-empty' }, 'No incoming deliveries.'));
  container.replaceChildren(root);
}

// ---------------------------------------------------------------------------
// 10. renderWledPayload — M.I.M.O.S.A / WLED JSON API preview
// ---------------------------------------------------------------------------

/** Builds the WLED JSON state body for a slot (segment stop is exclusive). */
export function buildWledState(slot, { categoryMeta, brightness = 255 } = {}) {
  const r = (slot && slot.wledRange) || { startLed: 0, endLed: 0 };
  const color = catColor(slot && slot.category, categoryMeta);
  const rgb = hexToRgb(color.startsWith('#') ? color : '#ffaa00');
  return {
    on: true,
    bri: brightness,
    seg: [{ id: 0, start: r.startLed, stop: r.endLed + 1, col: [rgb], fx: 0, sel: true }],
  };
}

/**
 * @returns {HTMLElement|string} DOM element (default) or HTML string with { asString: true }.
 * opts.onTestFlash(slot) is called by the "Test Flash" button.
 */
export function renderWledPayload(slot, { onTestFlash, categoryMeta, asString = false } = {}) {
  const r = (slot && slot.wledRange) || { controller: 'wled-shop', startLed: 0, endLed: 0 };
  const body = buildWledState(slot, { categoryMeta });
  const color = catColor(slot && slot.category, categoryMeta);
  const json = JSON.stringify(body, null, 2).replace(/"col": \[[\s\S]*?\]\s*\]/, `"col": [[${body.seg[0].col[0].join(', ')}]]`);
  const request = `POST http://wled-shop.local/json/state\nContent-Type: application/json\n\n${json}`;
  const count = Math.max(0, r.endLed - r.startLed + 1);
  const meta = `${r.controller || 'wled-shop'} · LEDs ${r.startLed}–${r.endLed} (${count} px)`;

  if (asString) {
    return `<div class="uiw-root uiw-wled"><div class="uiw-head"><div class="uiw-title"><span class="uiw-dot" style="--cat:${esc(color)}"></span>WLED · M.I.M.O.S.A</div><span class="uiw-sub uiw-mono">${esc(meta)}</span></div><pre class="uiw-code"><code>${esc(request)}</code></pre></div>`;
  }
  const copyBtn = h('button', {
    type: 'button', class: 'uiw-btn sm',
    onClick: async () => {
      try { await navigator.clipboard.writeText(`curl -X POST http://wled-shop.local/json/state -H 'Content-Type: application/json' -d '${JSON.stringify(body)}'`); copyBtn.textContent = 'Copied'; soundFX.click(); }
      catch { copyBtn.textContent = 'Copy blocked'; soundFX.errorThud(); }
      setTimeout(() => { copyBtn.textContent = 'Copy curl'; }, 1400);
    },
  }, 'Copy curl');
  return h('div', { class: 'uiw-root uiw-wled' },
    h('div', { class: 'uiw-head' },
      h('div', { class: 'uiw-title' }, h('span', { class: 'uiw-dot', style: { '--cat': color } }), 'WLED · M.I.M.O.S.A'),
      h('span', { class: 'uiw-sub uiw-mono' }, meta)),
    h('pre', { class: 'uiw-code' }, h('code', null, request)),
    h('div', { class: 'uiw-row-end' },
      copyBtn,
      h('button', {
        type: 'button', class: 'uiw-btn sm primary',
        onClick: () => { soundFX.wledChime(); if (typeof onTestFlash === 'function') onTestFlash(slot); },
      }, '⚡ Test Flash')));
}

// ---------------------------------------------------------------------------
// WIDGET_STYLES — scoped, theme-variable-only styles
// ---------------------------------------------------------------------------

export const WIDGET_STYLES = `
.uiw-root{font-family:var(--font-sans);color:var(--foreground);box-sizing:border-box;min-width:0;max-width:100%}
.uiw-root *,.uiw-root *::before,.uiw-root *::after{box-sizing:border-box}
.uiw-panel{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:12px;display:flex;flex-direction:column;gap:10px;overflow:hidden}
.uiw-head{display:flex;align-items:center;justify-content:space-between;gap:6px 10px;flex-wrap:wrap;min-width:0}
.uiw-title{display:flex;align-items:center;gap:6px;font-weight:650;font-size:13px;line-height:1.25;min-width:0;overflow-wrap:anywhere}
.uiw-sub{font-size:11.5px;color:var(--muted-foreground);line-height:1.35;overflow-wrap:anywhere}
.uiw-mono{font-family:var(--font-mono)}
.uiw-empty{font-size:12px;color:var(--muted-foreground);padding:10px;text-align:center;border:1px dashed var(--border);border-radius:calc(var(--radius) - 2px);list-style:none}
.uiw-dot{display:inline-block;width:9px;height:9px;flex:none;border-radius:50%;background:var(--cat,var(--primary));box-shadow:0 0 0 2px color-mix(in srgb,var(--cat,var(--primary)) 25%,transparent)}
.uiw-pill{display:inline-flex;align-items:center;gap:4px;font:600 11px/1 var(--font-mono);padding:4px 7px;border-radius:999px;background:var(--secondary);border:1px solid var(--border);color:var(--foreground);white-space:nowrap}
.uiw-pill.ok{color:var(--success);border-color:color-mix(in srgb,var(--success) 45%,var(--border));background:color-mix(in srgb,var(--success) 12%,var(--card))}
.uiw-pill.warn{color:var(--warning);border-color:color-mix(in srgb,var(--warning) 45%,var(--border));background:color-mix(in srgb,var(--warning) 12%,var(--card))}
.uiw-pill.bad{color:var(--destructive);border-color:color-mix(in srgb,var(--destructive) 45%,var(--border));background:color-mix(in srgb,var(--destructive) 12%,var(--card))}
.uiw-pill.info{color:var(--info);border-color:color-mix(in srgb,var(--info) 45%,var(--border));background:color-mix(in srgb,var(--info) 12%,var(--card))}
.uiw-btn{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;font:600 12px/1.2 var(--font-sans);color:var(--foreground);background:var(--secondary);border:1px solid var(--border);border-radius:calc(var(--radius) - 2px);padding:7px 11px;min-height:32px;cursor:pointer;transition:transform .08s ease,background-color .15s,border-color .15s,box-shadow .15s;max-width:100%;overflow-wrap:anywhere;text-align:center}
.uiw-btn.sm{font-size:11.5px;padding:5px 9px;min-height:28px}
.uiw-btn.block{width:100%}
.uiw-btn:hover:not([disabled]){border-color:color-mix(in srgb,var(--primary) 55%,var(--border))}
.uiw-btn:active:not([disabled]){transform:translateY(1px) scale(.98)}
.uiw-btn.primary{background:var(--primary);color:var(--primary-foreground);border-color:var(--primary)}
.uiw-btn.primary:hover:not([disabled]){box-shadow:0 2px 10px color-mix(in srgb,var(--primary) 35%,transparent)}
.uiw-btn.is-active{background:color-mix(in srgb,var(--primary) 16%,var(--card));border-color:var(--primary)}
.uiw-btn[disabled],.uiw-slotbadge[disabled]{opacity:.5;cursor:default}
.uiw-root :focus-visible{outline:2px solid var(--primary);outline-offset:2px}
.uiw-chips{display:flex;flex-wrap:wrap;gap:6px;min-width:0}
.uiw-chip{appearance:none;font:600 11px/1.2 var(--font-sans);padding:4px 8px;border-radius:999px;border:1px solid var(--border);background:var(--secondary);color:var(--foreground);cursor:pointer;max-width:100%;overflow-wrap:anywhere}
.uiw-chip.is-out{color:var(--destructive);border-color:color-mix(in srgb,var(--destructive) 50%,var(--border));background:color-mix(in srgb,var(--destructive) 10%,var(--card))}
.uiw-meter{height:6px;border-radius:99px;background:var(--secondary);overflow:hidden;border:1px solid var(--border);flex:none}
.uiw-meter>i{display:block;height:100%;background:var(--success);transition:width .35s cubic-bezier(.2,.8,.2,1)}
.uiw-slotbadge{appearance:none;display:inline-flex;align-items:center;font:600 11px/1 var(--font-mono);padding:4px 7px;border-radius:6px;border:1px solid var(--border);border-left:3px solid var(--cat,var(--primary));background:var(--secondary);color:var(--foreground);cursor:pointer;white-space:nowrap;flex:none}
.uiw-slotbadge:hover:not([disabled]){border-color:var(--primary)}
.uiw-row-end,.uiw-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap}
.uiw-foot{justify-content:space-between}
.uiw-textarea,.uiw-select{width:100%;min-width:0;font:12px/1.4 var(--font-mono);color:var(--foreground);background:var(--card);border:1px solid var(--border);border-radius:calc(var(--radius) - 2px);padding:7px 8px}
.uiw-textarea{resize:vertical;margin:8px 0}
.uiw-select{font-family:var(--font-sans);min-height:30px}
.uiw-code{margin:0;padding:10px;border-radius:calc(var(--radius) - 2px);background:var(--secondary);border:1px solid var(--border);font:11px/1.45 var(--font-mono);color:var(--foreground);overflow-x:auto;white-space:pre;max-width:100%}
.uiw-photo{display:block;flex:none;border-radius:6px}
.uiw-qr{display:block;width:100%;height:auto;image-rendering:pixelated}
.uiw-root .is-flash{animation:uiw-pop .45s cubic-bezier(.2,.9,.3,1.4)}
@keyframes uiw-pop{0%{transform:scale(1)}35%{transform:scale(1.045)}100%{transform:scale(1)}}

/* Tarkov tray */
.uiw-tarkov{display:flex;flex-direction:column;gap:8px}
.uiw-tarkov-counts{display:flex;gap:4px;flex-wrap:wrap}
.uiw-tarkov-tray{display:grid;gap:4px;padding:6px;grid-auto-rows:minmax(60px,auto);grid-auto-flow:row dense;border-radius:var(--radius);background:var(--secondary);border:1px solid var(--border);box-shadow:inset 0 2px 7px color-mix(in srgb,var(--foreground) 16%,transparent)}
.uiw-comp{position:relative;display:flex;flex-direction:column;justify-content:space-between;gap:3px;min-width:0;text-align:left;padding:6px 6px 5px;font:inherit;color:var(--foreground);cursor:pointer;background:var(--card);border:1px solid var(--border);border-top:3px solid var(--cat,var(--primary));border-radius:calc(var(--radius) - 3px);box-shadow:0 1px 0 color-mix(in srgb,var(--foreground) 10%,transparent);transition:transform .1s ease,box-shadow .15s}
.uiw-comp:hover{transform:translateY(-1px);box-shadow:0 3px 9px color-mix(in srgb,var(--foreground) 14%,transparent)}
.uiw-comp.is-active{outline:2px solid var(--primary);outline-offset:1px}
.uiw-comp.is-out{background:color-mix(in srgb,var(--destructive) 8%,var(--card));border-style:dashed;border-top-style:solid}
.uiw-comp.is-low{background:color-mix(in srgb,var(--warning) 6%,var(--card))}
.uiw-comp-label{font-size:11px;font-weight:650;line-height:1.15;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
.uiw-comp-spec{font:10px/1.15 var(--font-mono);color:var(--muted-foreground);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.uiw-comp-foot{display:flex;align-items:center;gap:4px;min-width:0}
.uiw-fill{flex:1;min-width:12px;height:4px;border-radius:9px;background:var(--secondary);overflow:hidden}
.uiw-fill>i{display:block;height:100%;background:var(--success);transition:width .3s ease}
.uiw-comp.is-low .uiw-fill>i{background:var(--warning)}
.uiw-comp.is-out .uiw-fill>i{background:var(--destructive)}
.uiw-sbadge{flex:none;font:700 9px/1 var(--font-mono);text-transform:uppercase;letter-spacing:.03em;padding:2px 4px;border-radius:4px;color:var(--success);background:color-mix(in srgb,var(--success) 14%,transparent)}
.uiw-sbadge.is-low{color:var(--warning);background:color-mix(in srgb,var(--warning) 16%,transparent)}
.uiw-sbadge.is-out{color:var(--destructive);background:color-mix(in srgb,var(--destructive) 16%,transparent)}

/* ToolTrace foam */
.uiw-tooltrace{display:flex;flex-direction:column;gap:8px}
.uiw-tt-svg{display:block;width:100%;height:auto;border-radius:var(--radius);box-shadow:0 2px 10px color-mix(in srgb,var(--foreground) 18%,transparent)}
.uiw-tt-tool{cursor:pointer;outline:none;transform-box:fill-box;transform-origin:center}
.uiw-tt-tool:hover .uiw-tt-metal,.uiw-tt-tool:focus-visible .uiw-tt-metal{filter:brightness(1.15) drop-shadow(0 0 1.5px var(--primary))}
.uiw-tt-tool:focus-visible .uiw-tt-pocket path{stroke:var(--primary)}
.uiw-tt-tool.is-out .uiw-tt-pocket{animation:uiw-glow 1.6s ease-in-out infinite}
.uiw-tt-label{font:600 4.1px var(--font-sans);fill:#cbd5e1;pointer-events:none}
.uiw-tt-badge{font:700 4.2px var(--font-mono);fill:#fff;pointer-events:none}
.uiw-tt-chips .uiw-chip{font-size:10.5px}
@keyframes uiw-glow{0%,100%{opacity:1}50%{opacity:.55}}

/* Floorplan */
.uiw-floor{display:flex;flex-direction:column;gap:6px;height:100%;min-height:0}
.uiw-floor-svg{display:block;flex:1 1 auto;width:100%;height:100%;min-height:300px;max-height:100%;background:transparent;user-select:none;-webkit-user-select:none;overflow:visible}
.uiw-fp-floor{fill:var(--secondary)}
.uiw-fp-grid line{stroke:var(--border);stroke-width:.025}
.uiw-fp-grid line.major{stroke-width:.05}
.uiw-fp-wall{fill:none;stroke:var(--foreground);stroke-width:.22;stroke-linejoin:round;stroke-linecap:round}
.uiw-fp-door{fill:none;stroke:var(--muted-foreground);stroke-width:.06;stroke-dasharray:.18 .14}
.uiw-fp-dim{font:700 .56px var(--font-mono);fill:var(--muted-foreground);letter-spacing:.02px}
.uiw-fp-dim.is-entry{font-size:.5px;fill:var(--foreground)}
.uiw-fp-tape line{stroke-width:.14;stroke-linecap:butt;opacity:.5}
.uiw-fp-tape .is-blue{stroke:#2563eb}
.uiw-fp-tape .is-red{stroke:#dc2626}
.uiw-fx{cursor:grab;touch-action:none;outline:none}
.uiw-fx.is-locked{cursor:pointer}
.uiw-fx.is-dragging{cursor:grabbing}
.uiw-fx-body{fill:var(--fx);fill-opacity:.32;stroke:var(--fx);stroke-width:.07;transition:fill-opacity .15s}
.uiw-fx:hover .uiw-fx-body,.uiw-fx:focus-visible .uiw-fx-body{fill-opacity:.5;stroke:var(--primary)}
.uiw-fx.is-overhead .uiw-fx-body{fill-opacity:.08;stroke-dasharray:.2 .14}
.uiw-fx.is-route .uiw-fx-body{stroke:var(--info);stroke-width:.12}
.uiw-fx.is-selected .uiw-fx-body{stroke:var(--primary);stroke-width:.16;fill-opacity:.55}
.uiw-fx.is-dragging .uiw-fx-body{fill-opacity:.6;stroke:var(--primary);stroke-width:.14}
.uiw-fx-front{stroke:var(--foreground);stroke-width:.09;stroke-linecap:round;opacity:.65}
.uiw-fx-div{stroke:var(--fx);stroke-width:.05}
.uiw-fx-screen{fill:var(--info)}
.uiw-fp-label{font:700 .62px var(--font-sans);fill:var(--foreground);paint-order:stroke;stroke:var(--card);stroke-width:.16;stroke-linejoin:round}
.uiw-fp-label.is-overhead{font-size:.5px;font-weight:600;fill:var(--muted-foreground);stroke-width:.12}
.uiw-fp-here-dot{fill:var(--primary);stroke:var(--card);stroke-width:.08}
.uiw-fp-pulse{fill:none;stroke:var(--primary);stroke-width:.08;transform-box:fill-box;transform-origin:center;animation:uiw-ring 2s ease-out infinite}
.uiw-fp-here-text{font:800 .46px var(--font-mono);fill:var(--primary);letter-spacing:.02px;paint-order:stroke;stroke:var(--card);stroke-width:.12}
.uiw-route-glow{fill:none;stroke:var(--primary);stroke-opacity:.22;stroke-width:.5;stroke-linecap:round;stroke-linejoin:round}
.uiw-route-main{fill:none;stroke:var(--primary);stroke-width:.14;stroke-linecap:round;stroke-dasharray:.34 .26;animation:uiw-dash 1.1s linear infinite}
.uiw-route-stop{fill:var(--primary);stroke:var(--card);stroke-width:.06}
.uiw-route-target{fill:none;stroke:var(--primary);stroke-width:.07;transform-box:fill-box;transform-origin:center;animation:uiw-ring 1.6s ease-out infinite}
.uiw-route-num{font:800 .46px var(--font-mono);fill:var(--primary-foreground)}
.uiw-route-tag rect{fill:var(--card);stroke:var(--primary);stroke-width:.05}
.uiw-route-tag text{font:700 .46px var(--font-mono);fill:var(--foreground)}
.uiw-fp-foot{display:flex;justify-content:space-between;gap:4px 10px;flex-wrap:wrap}
.uiw-fp-readout{font-size:11px;color:var(--foreground);overflow-wrap:anywhere}
@keyframes uiw-dash{to{stroke-dashoffset:-1.2}}
@keyframes uiw-ring{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.9);opacity:0}}

/* BOM terminal */
.uiw-csv summary{cursor:pointer;font-size:12px;font-weight:600;color:var(--muted-foreground)}
.uiw-csv[open] summary{color:var(--foreground)}
.uiw-bom-list{display:flex;flex-direction:column;gap:4px}
.uiw-bom-row{appearance:none;display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:8px;width:100%;text-align:left;font:inherit;color:var(--foreground);padding:7px 8px;border-radius:calc(var(--radius) - 3px);border:1px solid var(--border);border-left:3px solid var(--success);background:var(--card);cursor:pointer;transition:background-color .15s}
.uiw-bom-row:hover:not([disabled]){background:var(--secondary)}
.uiw-bom-row.is-low{border-left-color:var(--warning);background:color-mix(in srgb,var(--warning) 6%,var(--card))}
.uiw-bom-row.is-missing{border-left-color:var(--destructive);background:color-mix(in srgb,var(--destructive) 7%,var(--card))}
.uiw-bom-status{font:700 10.5px/1 var(--font-mono);white-space:nowrap;color:var(--success);min-width:72px}
.uiw-bom-status.is-low{color:var(--warning)}
.uiw-bom-status.is-missing{color:var(--destructive)}
.uiw-bom-name{display:flex;flex-direction:column;min-width:0}
.uiw-bom-name b,.uiw-check-text b,.uiw-dock-name b{font-size:12px;font-weight:600;overflow-wrap:anywhere}
.uiw-bom-name small,.uiw-check-text small,.uiw-dock-name small{font-size:10.5px;color:var(--muted-foreground);overflow-wrap:anywhere}
.uiw-bom-qty{font-size:11.5px;white-space:nowrap}

/* Cleanup router */
.uiw-add-row{display:flex;gap:6px;min-width:0}
.uiw-add-row .uiw-select{flex:1}
.uiw-route-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.uiw-stop{display:flex;flex-direction:column;gap:4px;padding:8px;border:1px solid var(--border);border-radius:calc(var(--radius) - 2px);background:var(--card);transition:opacity .2s}
.uiw-stop.is-done{opacity:.62}
.uiw-stop-head{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}
.uiw-stop-num{display:inline-grid;place-items:center;width:22px;height:22px;flex:none;border-radius:50%;background:var(--primary);color:var(--primary-foreground);font:800 11px/1 var(--font-mono)}
.uiw-stop.is-done .uiw-stop-num{background:var(--success)}
.uiw-stop-title{flex:1;min-width:0;font-size:12px;color:var(--muted-foreground);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.uiw-check{appearance:none;display:flex;align-items:center;gap:8px;width:100%;text-align:left;font:inherit;color:var(--foreground);padding:6px 8px;border-radius:calc(var(--radius) - 3px);border:1px solid transparent;background:var(--secondary);cursor:pointer;transition:background-color .15s,border-color .15s}
.uiw-check:hover{border-color:var(--border)}
.uiw-check.is-done{background:color-mix(in srgb,var(--success) 10%,var(--card))}
.uiw-check.is-done .uiw-check-text b{text-decoration:line-through;color:var(--muted-foreground)}
.uiw-check-text{flex:1;display:flex;flex-direction:column;min-width:0}
.uiw-box{display:inline-grid;place-items:center;width:18px;height:18px;flex:none;border-radius:5px;border:1.5px solid var(--border);background:var(--card);color:var(--primary-foreground);font:800 12px/1 var(--font-sans);transition:background-color .15s,border-color .15s}
.uiw-check.is-done .uiw-box{background:var(--success);border-color:var(--success)}

/* Receiving dock */
.uiw-dock-card{display:flex;flex-direction:column;gap:6px;padding:9px;border:1px solid var(--border);border-radius:calc(var(--radius) - 2px);background:var(--card)}
.uiw-dock-card.is-done{opacity:.7}
.uiw-dock-head{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}
.uiw-dock-head .uiw-pill{margin-left:auto}
.uiw-vendor{font:700 11px/1 var(--font-sans);padding:4px 7px;border-radius:5px;color:var(--primary-foreground);background:var(--primary)}
.uiw-vendor.v-wcp{background:var(--info)}
.uiw-vendor.v-mcm{background:var(--warning)}
.uiw-vendor.v-rev{background:var(--destructive)}
.uiw-dock-line{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;align-items:center;gap:8px;padding:6px 7px;border-radius:calc(var(--radius) - 3px);background:var(--secondary);border:1px solid transparent}
.uiw-dock-line.is-received{background:color-mix(in srgb,var(--success) 9%,var(--card));border-color:color-mix(in srgb,var(--success) 30%,var(--border))}
.uiw-dock-qty{font-size:12px;font-weight:700}
.uiw-dock-name{display:flex;flex-direction:column;min-width:0}

/* WLED */
.uiw-wled{display:flex;flex-direction:column;gap:8px}

@media (max-width:520px){
  .uiw-panel{padding:10px}
  .uiw-bom-row{grid-template-columns:minmax(0,1fr) auto;row-gap:4px}
  .uiw-bom-status{grid-column:1/-1;min-width:0}
  .uiw-dock-line{grid-template-columns:auto minmax(0,1fr) auto}
  .uiw-dock-line>:last-child{grid-column:1/-1;width:100%}
  .uiw-tarkov-tray{grid-auto-rows:minmax(54px,auto);gap:3px;padding:4px}
  .uiw-comp{padding:5px 4px 4px}
  .uiw-comp-spec{display:none}
}
@media (prefers-reduced-motion:reduce){
  .uiw-root *,.uiw-root{animation:none!important;transition:none!important}
}
`;
