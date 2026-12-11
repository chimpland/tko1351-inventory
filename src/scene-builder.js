// scene-builder.js — Team 1351 storage room 3D engine.
// Pure browser ES module. Requires an importmap providing `three` and `three/addons/`.
// Units: 1 Three.js unit = 1 foot. Right-handed, Y-up. Fixture "front" is local +Z.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const V3 = THREE.Vector3;
const ROOM = { x0: -6.0, x1: 6.0, z0: -16.5, z1: 16.5, h: 9.0 };
ROOM.w = ROOM.x1 - ROOM.x0;
ROOM.d = ROOM.z1 - ROOM.z0;

const DEFAULT_FIXTURES = [
  { id: 'SAFETY-CLEAN', name: 'Entry Safety & Shop Vac Wall', type: 'safety_wall', x: 3.3, z: 15.6, rotY: Math.PI, w: 3.6, d: 1.4, h: 6.2 },
  { id: 'ENTRY-RACK', name: 'Front-Right Black Wire Rack', type: 'entry_rack', x: 5.15, z: 13.6, rotY: -Math.PI / 2, w: 3.2, d: 1.6, h: 5.4 },
  { id: 'OMEGA-CASE', name: 'Omega Case', type: 'omega', x: 4.65, z: 8.6, rotY: -Math.PI / 2, w: 6.0, d: 2.5, h: 6.33 },
  { id: 'L-RACK-BACK', name: 'Wire Rack Bays 1–3 (Over-Robot)', type: 'rack', x: 5.15, z: 0.5, rotY: -Math.PI / 2, w: 9.3, d: 1.5, h: 6.5 },
  { id: 'L-RACK-LEFT', name: 'Wire Rack Bays 4–6 (Full-Height)', type: 'rack', x: 4.95, z: -8.9, rotY: -Math.PI / 2, w: 9.3, d: 2.0, h: 6.5 },
  { id: 'SHOP-PRESS', name: 'Orange Hydraulic Shop Press', type: 'shop_press', x: 5.05, z: -14.7, rotY: -Math.PI / 2, w: 2.0, d: 1.6, h: 5.4 },
  { id: 'HUSKY', name: 'Twin Husky Cabinets', type: 'cabinet', x: 2.2, z: -15.6, rotY: 0, w: 5.6, d: 1.6, h: 6.0 },
  { id: 'AIR-STATION', name: 'Air Compressor & Ladder Corner', type: 'air_station', x: -3.4, z: -15.4, rotY: 0, w: 3.4, d: 1.8, h: 4.4 },
  { id: 'LUMBER-RACK', name: 'Wooden Raw-Stock & Sheet Rack', type: 'lumber_rack', x: -4.65, z: -10.8, rotY: Math.PI / 2, w: 7.4, d: 2.5, h: 4.4 },
  { id: 'ROBOT-BAY', name: 'Robot Cart & Swerve Testbot Bay', type: 'robot_bay', x: -4.55, z: -4.2, rotY: Math.PI / 2, w: 5.4, d: 2.5, h: 3.2 },
  { id: 'KENNEDY-2', name: 'Kennedy 2 (Mechanical)', type: 'kennedy', x: -5.15, z: 0.5, rotY: Math.PI / 2, w: 2.4, d: 1.5, h: 4.7 },
  { id: 'KENNEDY-1', name: 'Kennedy 1 (Electrical)', type: 'kennedy', x: -5.15, z: 3.5, rotY: Math.PI / 2, w: 2.4, d: 1.5, h: 4.7 },
  { id: 'OVERHEAD-STOCK', name: 'Overhead Stock Rack', type: 'stock', x: -5.2, z: -1.4, rotY: Math.PI / 2, w: 13.0, d: 1.5, h: 2.4 },
  { id: 'SAW-STAND', name: 'Rolling Bandsaw / Chop Saw Stand', type: 'saw_stand', x: -4.95, z: 6.6, rotY: Math.PI / 2, w: 2.4, d: 1.9, h: 3.2 },
  { id: 'HW-CART', name: 'Hardware Cart', type: 'cart', x: -5.1, z: 10.2, rotY: Math.PI / 2, w: 2.8, d: 1.6, h: 4.2 },
];

const RACK_BAYS = {
  1: { fixtureId: 'L-RACK-BACK', x: 5.15, z: 3.6, d: 1.5, overRobot: true },
  2: { fixtureId: 'L-RACK-BACK', x: 5.15, z: 0.5, d: 1.5, overRobot: true },
  3: { fixtureId: 'L-RACK-BACK', x: 5.15, z: -2.6, d: 1.5, overRobot: true },
  4: { fixtureId: 'L-RACK-LEFT', x: 4.95, z: -5.8, d: 2.0, overRobot: false },
  5: { fixtureId: 'L-RACK-LEFT', x: 4.95, z: -8.9, d: 2.0, overRobot: false },
  6: { fixtureId: 'L-RACK-LEFT', x: 4.95, z: -12.0, d: 2.0, overRobot: false },
};
const SHELVES = ['A', 'B', 'C', 'D', 'E'];
const SHELF_Y_OVER = { A: 6.10, B: 5.35, C: 4.60, D: 3.85, E: 3.10 };
const SHELF_CLEAR_OVER = { A: 1.25, B: 0.68, C: 0.68, D: 0.68, E: 0.68 };
const SHELF_Y_FULL = { A: 5.90, B: 4.55, C: 3.15, D: 1.85, E: 0.55 };
const SHELF_CLEAR_FULL = { A: 1.10, B: 1.25, C: 1.28, D: 1.20, E: 1.18 };
const shelfYFor = (bay, sh) => (bay <= 3 ? SHELF_Y_OVER[sh] : SHELF_Y_FULL[sh]);
const shelfClearFor = (bay, sh) => (bay <= 3 ? SHELF_CLEAR_OVER[sh] : SHELF_CLEAR_FULL[sh]);
const bayDepthFor = (bay) => (bay <= 3 ? 1.5 : 2.0);
const BAY_W = 3.0, BAY_H = 6.35;

const SANS = '"Inter", "SF Pro Display", -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';
const MONO = '"JetBrains Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace';
const STENCIL = '"Stardos Stencil", "Black Ops One", Impact, "Arial Black", sans-serif';
const MARKER = '"Permanent Marker", "Marker Felt", "Comic Sans MS", cursive';
const LEXEND = '"Lexend Deca", "Inter", -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';

// Reverse-blueprint (white drafting paper + TKO blueprint blue) theme palette.
const BP = { paper: '#F9FDFF', wall: '#FCFEFF', blue: '#1C8EA6', ink: '#167E99', deep: '#0E5A78', cyan: '#2AA6B9', gold: '#D99B26' };

// ---------------------------------------------------------------- utils
function hashStr(s) {
  let h = 2166136261;
  const str = String(s);
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = typeof seed === 'number' ? seed >>> 0 : hashStr(seed);
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));
function dampAngle(a, b, lambda, dt) {
  let d = ((b - a + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
  return a + d * (1 - Math.exp(-lambda * dt));
}
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function rr(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function fitFont(g, text, maxW, size, weight, family, min = 9) {
  let s = size;
  g.font = `${weight} ${s}px ${family}`;
  while (s > min && g.measureText(text).width > maxW) { s -= 1; g.font = `${weight} ${s}px ${family}`; }
  return s;
}
function safeColor(c, fallback = '#94a3b8') {
  try {
    if (c instanceof THREE.Color) return c.clone();
    if (typeof c === 'number') return new THREE.Color(c);
    if (typeof c === 'string' && /^#|^rgb|^hsl|^[a-z]+$/i.test(c.trim()) && !c.includes('var(')) return new THREE.Color(c.trim());
  } catch (e) { /* fall through */ }
  return new THREE.Color(fallback);
}

// ---------------------------------------------------------------- canvas texture kit
function makeTextureKit(maxAniso, theme = 'default') {
  const blueprint = theme === 'reverse_blueprint';
  const cache = new Map();
  function canvasTex(w, h, draw, { srgb = true, nearest = false, repeat = false } = {}) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d');
    draw(g, w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    if (nearest) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; }
    if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    return t;
  }
  function cached(key, make) {
    let t = cache.get(key);
    if (!t) { t = make(); cache.set(key, t); }
    return t;
  }
  function noise(g, w, h, seed, n, dark, light, size = 1.6) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      g.fillStyle = r() < 0.5 ? `rgba(${dark},${0.04 + r() * 0.12})` : `rgba(${light},${0.03 + r() * 0.1})`;
      g.fillRect(r() * w, r() * h, 1 + r() * size, 1 + r() * size);
    }
  }

  const kit = {
    canvasTex,
    floor() {
      const PX = 56, W = Math.round(ROOM.w * PX), H = Math.round(ROOM.d * PX);
      if (blueprint) {
        return canvasTex(W, H, (g) => {
          g.fillStyle = BP.paper; g.fillRect(0, 0, W, H);
          // 1 ft minor grid
          g.lineWidth = 1; g.strokeStyle = 'rgba(28, 142, 166, 0.15)';
          for (let fx = Math.ceil(ROOM.x0); fx <= ROOM.x1; fx++) { const x = Math.round((fx - ROOM.x0) * PX) + 0.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
          for (let fz = Math.ceil(ROOM.z0); fz <= ROOM.z1; fz++) { const y = Math.round((fz - ROOM.z0) * PX) + 0.5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
          // 6 ft major grid
          g.lineWidth = 2; g.strokeStyle = 'rgba(14, 90, 120, 0.28)';
          for (let fx = -6; fx <= 6; fx += 6) { const x = (fx - ROOM.x0) * PX; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
          for (let fz = 1; fz <= 7; fz += 6) { const y = (fz - ROOM.z0) * PX; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        });
      }
      return canvasTex(W, H, (g) => {
        g.fillStyle = '#a9a7a0'; g.fillRect(0, 0, W, H);
        const r = rng('floor');
        for (let i = 0; i < 110; i++) {
          const x = r() * W, y = r() * H, rad = 40 + r() * 240;
          const gr = g.createRadialGradient(x, y, 0, x, y, rad);
          gr.addColorStop(0, r() < 0.55 ? 'rgba(70,70,66,0.10)' : 'rgba(255,255,250,0.09)');
          gr.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
        noise(g, W, H, 'floor-n', 30000, '55,55,52', '255,255,255');
        g.lineWidth = 1;
        g.strokeStyle = 'rgba(34,40,48,0.13)';
        for (let fx = Math.ceil(ROOM.x0); fx <= ROOM.x1; fx++) { const x = Math.round((fx - ROOM.x0) * PX) + 0.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        for (let fz = Math.ceil(ROOM.z0); fz <= ROOM.z1; fz++) { const y = Math.round((fz - ROOM.z0) * PX) + 0.5; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        g.strokeStyle = 'rgba(25,25,25,0.30)'; g.lineWidth = 2;
        for (let fx = -6; fx <= 6; fx += 6) { const x = (fx - ROOM.x0) * PX; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        for (let fz = 1; fz <= 7; fz += 6) { const y = (fz - ROOM.z0) * PX; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      });
    },
    cinder() {
      if (blueprint) {
        return cached('cinder', () => canvasTex(512, 512, (g, w, h) => {
          g.fillStyle = BP.wall; g.fillRect(0, 0, w, h);
          g.strokeStyle = 'rgba(42, 166, 185, 0.13)'; g.lineWidth = 2;
          const ch = h / 4;
          for (let row = 0; row <= 4; row++) { g.beginPath(); g.moveTo(0, row * ch); g.lineTo(w, row * ch); g.stroke(); }
          for (let row = 0; row < 4; row++) {
            const off = row % 2 ? w / 4 : 0;
            for (let k = 0; k <= 2; k++) { const x = (off + k * w / 2) % w; g.beginPath(); g.moveTo(x, row * ch); g.lineTo(x, (row + 1) * ch); g.stroke(); }
          }
        }, { repeat: true }));
      }
      return cached('cinder', () => canvasTex(512, 512, (g, w, h) => {
        g.fillStyle = '#d7d3ca'; g.fillRect(0, 0, w, h);
        noise(g, w, h, 'cinder', 9000, '90,88,80', '255,255,250', 2.2);
        g.strokeStyle = 'rgba(120,116,106,0.55)'; g.lineWidth = 4;
        const ch = h / 4;
        for (let row = 0; row <= 4; row++) { g.beginPath(); g.moveTo(0, row * ch); g.lineTo(w, row * ch); g.stroke(); }
        for (let row = 0; row < 4; row++) {
          const off = row % 2 ? w / 4 : 0;
          for (let k = 0; k <= 2; k++) { const x = (off + k * w / 2) % w; g.beginPath(); g.moveTo(x, row * ch); g.lineTo(x, (row + 1) * ch); g.stroke(); }
        }
      }, { repeat: true }));
    },
    wire() {
      return cached('wire', () => canvasTex(64, 64, (g, w, h) => {
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#fff'; g.fillRect(0, 0, w, 6); g.fillRect(0, 0, 6, h);
      }, { srgb: false, repeat: true }));
    },
    crate() {
      return cached('crate', () => canvasTex(128, 128, (g, w, h) => {
        g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#000';
        const cols = 6, rows = 5, mx = 10, my = 12;
        const cw = (w - mx * 2) / cols, chh = (h - my * 2) / rows;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { rr(g, mx + i * cw + 3, my + j * chh + 3, cw - 6, chh - 6, 4); g.fill(); }
      }, { srgb: false }));
    },
    brushed() {
      return cached('brushed', () => canvasTex(256, 64, (g, w, h) => {
        g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, w, h);
        const r = rng('brushed');
        for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,120,120' : '255,255,255'},${0.05 + r() * 0.12})`; g.fillRect(0, r() * h, w, 0.6 + r()); }
      }, { repeat: true }));
    },
    laminate() {
      return cached('laminate', () => canvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#1d1e21'; g.fillRect(0, 0, w, h);
        noise(g, w, h, 'lam', 7000, '0,0,0', '120,120,130', 1.2);
      }, { repeat: true }));
    },
    maple() {
      return cached('maple', () => canvasTex(1024, 256, (g, w, h) => {
        const r = rng('maple');
        const strips = 11, sh = h / strips;
        for (let i = 0; i < strips; i++) {
          const hue = 30 + r() * 8, light = 70 + r() * 9, sat = 45 + r() * 15;
          g.fillStyle = `hsl(${hue},${sat}%,${light}%)`; g.fillRect(0, i * sh, w, sh);
          for (let k = 0; k < 18; k++) {
            g.strokeStyle = `rgba(150,100,50,${0.05 + r() * 0.1})`; g.lineWidth = 0.6 + r();
            const y0 = i * sh + r() * sh; g.beginPath(); g.moveTo(0, y0);
            for (let x = 0; x <= w; x += 64) g.lineTo(x, y0 + Math.sin(x * 0.01 + k) * 1.4);
            g.stroke();
          }
          let x = r() * 200;
          while (x < w) { g.fillStyle = 'rgba(110,70,30,0.25)'; g.fillRect(x, i * sh, 1.5, sh); x += 180 + r() * 380; }
          g.fillStyle = 'rgba(90,60,30,0.28)'; g.fillRect(0, i * sh, w, 1);
        }
      }));
    },
    plywood() {
      return cached('ply', () => canvasTex(512, 512, (g, w, h) => {
        g.fillStyle = '#d6b888'; g.fillRect(0, 0, w, h);
        const r = rng('ply');
        for (let k = 0; k < 90; k++) {
          g.strokeStyle = `rgba(140,95,45,${0.05 + r() * 0.12})`; g.lineWidth = 0.6 + r() * 1.6;
          const y0 = r() * h; g.beginPath(); g.moveTo(0, y0);
          for (let x = 0; x <= w; x += 32) g.lineTo(x, y0 + Math.sin(x * 0.012 + k) * 6);
          g.stroke();
        }
        for (let k = 0; k < 3; k++) { g.fillStyle = 'rgba(120,75,35,0.35)'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 8, 4 + r() * 3, 0, 0, Math.PI * 2); g.fill(); }
      }, { repeat: true }));
    },
    cardboard() {
      return cached('card', () => canvasTex(256, 256, (g, w, h) => {
        g.fillStyle = '#b88c5a'; g.fillRect(0, 0, w, h);
        noise(g, w, h, 'card', 2500, '90,60,30', '240,210,170', 2);
        g.fillStyle = 'rgba(205,170,120,0.55)'; g.fillRect(0, h * 0.42, w, h * 0.16);
        g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, h * 0.44, w, 3);
      }));
    },
    cork() {
      return cached('cork', () => canvasTex(512, 384, (g, w, h) => {
        g.fillStyle = '#b98a57'; g.fillRect(0, 0, w, h);
        noise(g, w, h, 'cork', 16000, '95,60,28', '235,200,150', 3);
      }));
    },
    glow() {
      return cached('glow', () => canvasTex(128, 128, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
        gr.addColorStop(0.6, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }));
    },
    contactShadow() {
      return cached('cshadow', () => canvasTex(128, 128, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, w * 0.12, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(0,0,0,0.85)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }));
    },
    tag(text) {
      return cached('tag:' + text, () => canvasTex(256, 96, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        rr(g, 3, 3, w - 6, h - 6, 16);
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, '#4a95ff'); gr.addColorStop(1, '#1652c4');
        g.fillStyle = gr; g.fill();
        g.save(); g.clip(); g.fillStyle = 'rgba(0,0,0,0.09)';
        for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1);
        g.restore();
        g.strokeStyle = 'rgba(255,255,255,0.4)'; g.lineWidth = 3; rr(g, 3, 3, w - 6, h - 6, 16); g.stroke();
        g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = `800 56px ${SANS}`; g.fillText(`↑${text}↑`, w / 2, h / 2 + 3);
      }));
    },
    boxLabel(id, label, accent = '#1d4ed8') {
      return cached(`bl:${id}:${label}:${accent}`, () => canvasTex(320, 96, (g, w, h) => {
        rr(g, 2, 2, w - 4, h - 4, 10); g.fillStyle = '#f5f4ee'; g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; g.stroke();
        g.fillStyle = accent; g.fillRect(2, 2, 12, h - 4);
        g.textBaseline = 'alphabetic'; g.fillStyle = '#1d4ed8'; g.font = `700 24px ${MONO}`; g.fillText(id, 24, 30);
        g.fillStyle = '#111'; fitFont(g, String(label || '').toUpperCase(), w - 34, 34, 800, SANS);
        g.fillText(String(label || '').toUpperCase(), 24, 76);
      }));
    },
    tape(text) {
      return cached('tape:' + text, () => canvasTex(384, 96, (g, w, h) => {
        g.fillStyle = '#e8d9ad'; g.fillRect(0, 0, w, h);
        noise(g, w, h, 'tape' + text, 600, '150,130,80', '255,255,240');
        g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle';
        fitFont(g, text, w - 24, 46, 400, MARKER); g.fillText(text, w / 2, h / 2 + 2);
      }));
    },
    firstLogo() {
      return cached('first', () => canvasTex(192, 96, (g, w, h) => {
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#0066b3'; g.fillRect(14, 22, 36, 36);
        g.fillStyle = '#ed1c24'; g.beginPath(); g.arc(62, 40, 18, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#231f20'; g.beginPath(); g.moveTo(40, 58); g.lineTo(58, 26); g.lineTo(76, 58); g.closePath(); g.fill();
        g.fillStyle = '#231f20'; g.font = `italic 900 34px ${SANS}`; g.textBaseline = 'middle'; g.fillText('FIRST', 88, 44);
        g.font = `600 13px ${SANS}`; g.fillText('ROBOTICS', 92, 72);
      }));
    },
    kraken() {
      return cached('kraken', () => canvasTex(256, 192, (g, w, h) => {
        g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#ff6a13'; g.beginPath(); g.moveTo(0, h * 0.62); g.lineTo(w, h * 0.38); g.lineTo(w, h * 0.55); g.lineTo(0, h * 0.8); g.fill();
        g.fillStyle = '#111'; g.font = `900 40px ${SANS}`; g.textBaseline = 'top'; g.fillText('KRAKEN', 16, 18);
        g.font = `800 30px ${SANS}`; g.fillText('X60', 16, 60);
        g.font = `600 16px ${MONO}`; g.fillText('BRUSHLESS MOTOR', 16, h - 30);
      }));
    },
    stencil() {
      return cached('stencil', () => canvasTex(512, 320, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = 'rgba(244,244,238,0.94)'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
        g.font = `900 118px ${STENCIL}`; g.fillText('Ω', w / 2, 118);
        fitFont(g, 'OMEGA CASE', w - 40, 76, 900, STENCIL); g.fillText('OMEGA CASE', w / 2, 210);
        g.font = `900 50px ${STENCIL}`; g.fillText('TEAM 1351', w / 2, 282);
        g.globalCompositeOperation = 'destination-out';
        for (const fx of [0.255, 0.43, 0.6, 0.77]) g.fillRect(w * fx - 3, 140, 6, 80);
        for (const fx of [0.36, 0.64]) g.fillRect(w * fx - 2.5, 240, 5, 50);
        g.globalCompositeOperation = 'source-over';
      }));
    },
    banner() {
      return cached('banner', () => canvasTex(512, 128, (g, w, h) => {
        g.fillStyle = '#c8102e'; g.fillRect(0, 0, w, h);
        g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, h - 10, w, 10);
        g.fillStyle = '#fff'; g.textBaseline = 'middle';
        g.font = `900 92px ${SANS}`; g.textAlign = 'center'; g.fillText('1351', w * 0.62, h / 2 + 4);
        g.font = `800 30px ${SANS}`; g.textAlign = 'left'; g.fillText('TEAM', 26, h / 2 + 2);
      }));
    },
    aprilTag() {
      return cached('april', () => canvasTex(200, 200, (g, w, h) => {
        const n = 10, c = w / n, r = rng('apriltag-36h11-1351');
        g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#000'; g.fillRect(c, c, c * 8, c * 8);
        for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (r() < 0.5) { g.fillStyle = '#fff'; g.fillRect((i + 2) * c, (j + 2) * c, c, c); }
      }, { nearest: true }));
    },
    paper(seed) {
      return cached('paper:' + seed, () => canvasTex(160, 200, (g, w, h) => {
        g.fillStyle = '#fbfbf7'; g.fillRect(0, 0, w, h);
        const r = rng('paper' + seed);
        g.fillStyle = seed % 2 ? '#1f2937' : '#b91c1c'; g.fillRect(14, 16, w * (0.4 + r() * 0.4), 12);
        g.fillStyle = 'rgba(40,40,40,0.55)';
        for (let y = 44; y < h - 14; y += 12) g.fillRect(14, y, (w - 28) * (0.45 + r() * 0.55), 4);
      }));
    },
    outlets() {
      return cached('outlets', () => canvasTex(512, 64, (g, w, h) => {
        g.fillStyle = '#1b1c1f'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#d62b2b'; rr(g, 10, 16, 40, 32, 4); g.fill();
        g.fillStyle = '#ffb3b3'; g.fillRect(24, 26, 12, 12);
        for (let i = 0; i < 8; i++) {
          const x = 72 + i * 54;
          g.fillStyle = '#2b2d31'; rr(g, x, 10, 40, 44, 8); g.fill();
          g.fillStyle = '#050505'; g.fillRect(x + 10, 18, 5, 14); g.fillRect(x + 25, 18, 5, 14);
          g.beginPath(); g.arc(x + 20, 42, 4, 0, Math.PI * 2); g.fill();
        }
      }));
    },
    sticker(kind) {
      return cached('st:' + kind, () => canvasTex(256, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        if (kind === 'ctr') {
          rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#101214'; g.fill();
          g.fillStyle = '#7bd23f'; g.font = `900 54px ${SANS}`; g.textBaseline = 'middle'; g.fillText('CTR', 22, 52);
          g.fillStyle = '#e5e7eb'; g.font = `700 22px ${SANS}`; g.fillText('ELECTRONICS', 24, 96);
        } else if (kind === 'rev') {
          rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#ff7a1a'; g.fill();
          g.fillStyle = '#111'; g.font = `900 64px ${SANS}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('REV', w / 2, 56);
          g.font = `700 20px ${SANS}`; g.fillText('ROBOTICS', w / 2, 100);
        } else {
          g.fillStyle = '#c8102e'; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 6, h / 2 - 6, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#fff'; g.font = `900 60px ${SANS}`; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('1351', w / 2, h / 2 + 3);
        }
      }));
    },
    plate(text, bg = '#111', fg = '#ff6a13') {
      return cached(`plate:${text}:${bg}:${fg}`, () => canvasTex(384, 96, (g, w, h) => {
        rr(g, 2, 2, w - 4, h - 4, 10); g.fillStyle = bg; g.fill();
        g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 2; g.stroke();
        g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
        fitFont(g, text, w - 28, 46, 900, SANS); g.fillText(text, w / 2, h / 2 + 2);
      }));
    },
    blueprintSign(mark = 'tko 1351', sub = 'STORAGE') {
      return cached(`bpsign:${mark}:${sub}`, () => canvasTex(768, 192, (g, w, h) => {
        rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#FFFFFF'; g.fill();
        g.strokeStyle = BP.blue; g.lineWidth = 6; g.stroke();
        g.textBaseline = 'middle'; g.fillStyle = BP.deep;
        g.textAlign = 'left';
        fitFont(g, mark, w * 0.52, 92, 600, LEXEND); const mw = g.measureText(mark).width;
        const sx = 48;
        g.fillText(mark, sx, h / 2 + 4);
        g.fillStyle = BP.blue; g.fillRect(sx + mw + 30, h * 0.3, 3, h * 0.4);
        g.fillStyle = BP.ink;
        fitFont(g, sub, w - (sx + mw + 64) - 40, 54, 400, LEXEND); g.fillText(sub, sx + mw + 64, h / 2 + 3);
      }));
    },
    keyboard() {
      return cached('keyboard', () => canvasTex(384, 144, (g, w, h) => {
        g.fillStyle = '#1b232c'; g.fillRect(0, 0, w, h);
        const rows = [
          [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.8],
          [1.4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.4],
          [1.7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.1],
          [2.1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.7],
          [1.3, 1.3, 1.3, 6.2, 1.2, 1.2, 1.1, 1.2],
        ];
        const pad = 10, gap = 4, rh = (h - pad * 2 - gap * 4) / 5;
        rows.forEach((row, r) => {
          const total = row.reduce((a, b) => a + b, 0);
          const unit = (w - pad * 2 - gap * (row.length - 1)) / total;
          let x = pad;
          const y = pad + r * (rh + gap);
          row.forEach((kw, c) => {
            const kwPx = kw * unit;
            const isEsc = r === 0 && c === 0;
            const isEnter = r === 2 && c === row.length - 1;
            g.fillStyle = isEsc ? '#5AC7DA' : isEnter ? '#1C8EA6' : (c === 0 || c === row.length - 1 ? '#334155' : '#e8f4f8');
            rr(g, x, y, kwPx, rh, 3); g.fill();
            x += kwPx + gap;
          });
        });
      }));
    },
    battery(id) {
      return cached('bat:' + id, () => canvasTex(128, 224, (g, w, h) => {
        g.fillStyle = '#26282c'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#f2c218'; g.fillRect(0, 26, w, 30);
        g.fillStyle = '#111'; g.font = `900 20px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('12V 18Ah', w / 2, 41);
        g.fillStyle = '#fff'; g.font = `900 54px ${MONO}`; g.fillText(String(id).replace(/^\D+-?/, ''), w / 2, 120);
        g.fillStyle = '#9ca3af'; g.font = `700 16px ${MONO}`; g.fillText(String(id), w / 2, 180);
      }));
    },
    screen() {
      if (blueprint) {
        return cached('screen', () => canvasTex(640, 400, (g, w, h) => {
          g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
          g.fillStyle = BP.blue; g.fillRect(0, 0, w, 54);
          g.fillStyle = '#FFFFFF'; g.font = `600 24px ${LEXEND}`; g.textBaseline = 'middle'; g.fillText('tko 1351 · base station', 22, 28);
          g.beginPath(); g.arc(w - 30, 28, 6, 0, Math.PI * 2); g.fill();
          rr(g, 22, 72, w - 44, 46, 23); g.fillStyle = '#F2F9FB'; g.fill(); g.strokeStyle = 'rgba(28,142,166,0.45)'; g.lineWidth = 2; g.stroke();
          g.fillStyle = 'rgba(14,90,120,0.55)'; g.font = `400 19px ${LEXEND}`; g.fillText('Search', 46, 96);
          [0.72, 0.55, 0.64, 0.46].forEach((f, i) => {
            const y = 140 + i * 50;
            rr(g, 22, y, w - 44, 40, 8); g.fillStyle = i === 0 ? 'rgba(28,142,166,0.12)' : '#F7FBFC'; g.fill();
            g.fillStyle = i === 0 ? BP.blue : 'rgba(28,142,166,0.35)'; rr(g, 38, y + 14, 12, 12, 3); g.fill();
            g.fillStyle = i === 0 ? BP.deep : 'rgba(14,90,120,0.28)'; rr(g, 64, y + 15, (w - 200) * f, 10, 5); g.fill();
            g.fillStyle = 'rgba(14,90,120,0.22)'; rr(g, w - 104, y + 15, 60, 10, 5); g.fill();
          });
          rr(g, 22, h - 48, 196, 34, 17); g.fillStyle = BP.blue; g.fill();
          g.fillStyle = '#FFFFFF'; g.font = `600 16px ${LEXEND}`; g.fillText('you are here', 46, h - 30);
        }));
      }
      return cached('screen', () => canvasTex(640, 400, (g, w, h) => {
        g.fillStyle = '#0a1120'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#111b31'; g.fillRect(0, 0, w, 54);
        g.fillStyle = '#38d6ff'; g.font = `800 24px ${SANS}`; g.textBaseline = 'middle'; g.fillText('1351 SHOP BASE STATION', 22, 28);
        g.fillStyle = '#22c55e'; g.beginPath(); g.arc(w - 82, 28, 6, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#94a3b8'; g.font = `700 16px ${MONO}`; g.fillText('LIVE', w - 70, 29);
        rr(g, 22, 72, w - 44, 46, 10); g.fillStyle = '#16213a'; g.fill(); g.strokeStyle = '#2b3a5c'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#64748b'; g.font = `500 19px ${SANS}`; g.fillText('Search parts, bins, tools…', 44, 96);
        const rows = [['#f59e0b', 'MC-2B', '10-32 BOLTS', '8.4 ft'], ['#22c55e', 'K1-3', 'CRIMPERS', '9.9 ft'], ['#3b82f6', 'C4', 'TEST BOARD', '6.1 ft'], ['#ef4444', 'BAT-07', 'QUARANTINE', '7.3 ft']];
        rows.forEach((row, i) => {
          const y = 140 + i * 50;
          rr(g, 22, y, w - 44, 40, 8); g.fillStyle = i === 0 ? '#1a2b4d' : '#111a2e'; g.fill();
          g.fillStyle = row[0]; g.fillRect(34, y + 12, 16, 16);
          g.fillStyle = '#38bdf8'; g.font = `700 17px ${MONO}`; g.fillText(row[1], 62, y + 21);
          g.fillStyle = '#e2e8f0'; g.font = `700 17px ${SANS}`; g.fillText(row[2], 160, y + 21);
          g.fillStyle = '#94a3b8'; g.font = `600 15px ${MONO}`; g.fillText(row[3], w - 110, y + 21);
        });
        rr(g, 22, h - 48, 210, 34, 17); g.fillStyle = '#0e7490'; g.fill();
        g.fillStyle = '#ecfeff'; g.font = `800 16px ${SANS}`; g.fillText('◉ YOU ARE HERE', 38, h - 30);
      }));
    },
    youAreHere() {
      if (blueprint) {
        return cached('yah', () => canvasTex(512, 160, (g, w, h) => {
          g.clearRect(0, 0, w, h);
          g.fillStyle = BP.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.font = `600 60px ${LEXEND}`; g.fillText('YOU ARE HERE', w / 2, 70);
          g.fillStyle = BP.deep; g.font = `500 28px ${LEXEND}`; g.fillText('▲ SHOP BASE STATION ▲', w / 2, 130);
        }));
      }
      return cached('yah', () => canvasTex(512, 160, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#5eeaff'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.shadowColor = '#22d3ee'; g.shadowBlur = 18;
        g.font = `900 64px ${SANS}`; g.fillText('YOU ARE HERE', w / 2, 70);
        g.font = `800 30px ${SANS}`; g.fillText('▲ SHOP BASE STATION ▲', w / 2, 130);
      }));
    },
    ghostLabel(id) {
      return cached('ghost:' + id, () => canvasTex(256, 64, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.strokeStyle = '#22d3ee'; g.lineWidth = 3; g.setLineDash([10, 7]); rr(g, 4, 4, w - 8, h - 8, 10); g.stroke();
        g.setLineDash([]); g.fillStyle = '#67e8f9'; g.font = `800 28px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillText(`HOME ${id}`, w / 2, h / 2 + 1);
      }));
    },
    pill(text, color = '#38d6ff') {
      if (blueprint) {
        return canvasTex(512, 128, (g, w, h) => {
          g.clearRect(0, 0, w, h);
          rr(g, 6, 14, w - 12, h - 28, 48); g.fillStyle = 'rgba(255,255,255,0.95)'; g.fill();
          g.strokeStyle = BP.blue; g.lineWidth = 5; g.stroke();
          g.fillStyle = BP.deep; g.textAlign = 'center'; g.textBaseline = 'middle';
          fitFont(g, text, w - 60, 54, 600, LEXEND); g.fillText(text, w / 2, h / 2 + 2);
        });
      }
      return canvasTex(512, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        rr(g, 6, 14, w - 12, h - 28, 48); g.fillStyle = 'rgba(8,13,26,0.88)'; g.fill();
        g.strokeStyle = color; g.lineWidth = 5; g.stroke();
        g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
        fitFont(g, text, w - 60, 54, 800, SANS); g.fillText(text, w / 2, h / 2 + 2);
      });
    },
    stopBadge(n, color = '#ffb547') {
      return cached(`stop:${n}:${color}`, () => canvasTex(128, 128, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = color; g.beginPath(); g.arc(w / 2, h / 2, 54, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#1a1206'; g.lineWidth = 6; g.stroke();
        g.fillStyle = '#1a1206'; g.font = `900 64px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), w / 2, h / 2 + 3);
      }));
    },
  };
  return kit;
}

// Draw a ToolTrace-style shadow-foam drawer insert.
function drawFoam(g, w, h, tools, seedKey) {
  g.fillStyle = '#1c1e23'; g.fillRect(0, 0, w, h);
  const r = rng(seedKey);
  for (let i = 0; i < 1600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},0.05)`; g.fillRect(r() * w, r() * h, 2, 2); }
  let list = Array.isArray(tools) && tools.length ? tools : null;
  if (!list) {
    const shapes = ['wrench', 'screwdriver', 'pliers', 'hex_set', 'caliper', 'socket_set'];
    list = shapes.map((s, i) => ({ shape: s, x: 0.05 + (i % 3) * 0.32, y: 0.08 + Math.floor(i / 3) * 0.46, w: 0.27, h: 0.38, present: true }));
  }
  for (const t of list) {
    const x = (t.x ?? 0) * w, y = (t.y ?? 0) * h, tw = Math.max(8, (t.w ?? 0.2) * w), th = Math.max(8, (t.h ?? 0.2) * h);
    g.fillStyle = '#08090b'; rr(g, x, y, tw, th, Math.min(tw, th) * 0.22); g.fill();
    if (t.present === false) {
      g.save(); g.strokeStyle = '#ff3b3b'; g.lineWidth = 4; g.shadowColor = '#ff3b3b'; g.shadowBlur = 14;
      rr(g, x + 2, y + 2, tw - 4, th - 4, Math.min(tw, th) * 0.2); g.stroke(); g.restore();
      g.fillStyle = 'rgba(255,59,59,0.16)'; g.fill();
    } else {
      drawToolShape(g, t.shape, x + 5, y + 5, tw - 10, th - 10);
    }
  }
}
function drawToolShape(g, shape, x, y, w, h) {
  const horiz = w >= h;
  const metal = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#f1f5f9'); gr.addColorStop(0.5, '#94a3b8'); gr.addColorStop(1, '#e2e8f0'); return gr; };
  g.save();
  if (!horiz) { g.translate(x + w / 2, y + h / 2); g.rotate(Math.PI / 2); [w, h] = [h, w]; x = -w / 2; y = -h / 2; }
  const cy = y + h / 2;
  switch (shape) {
    case 'screwdriver':
      g.fillStyle = '#dc2626'; rr(g, x, cy - h * 0.22, w * 0.42, h * 0.44, h * 0.18); g.fill();
      g.fillStyle = metal(x, cy - 4, x, cy + 4); g.fillRect(x + w * 0.42, cy - h * 0.07, w * 0.58, h * 0.14); break;
    case 'pliers': case 'crimper': case 'wire_stripper': case 'riveter':
      g.fillStyle = shape === 'crimper' ? '#2563eb' : shape === 'riveter' ? '#111827' : '#dc2626';
      rr(g, x, cy - h * 0.38, w * 0.55, h * 0.26, h * 0.12); g.fill(); rr(g, x, cy + h * 0.12, w * 0.55, h * 0.26, h * 0.12); g.fill();
      g.fillStyle = metal(x + w * 0.5, cy - h * 0.3, x + w, cy + h * 0.3);
      g.beginPath(); g.moveTo(x + w * 0.5, cy - h * 0.3); g.lineTo(x + w, cy - h * 0.06); g.lineTo(x + w, cy + h * 0.06); g.lineTo(x + w * 0.5, cy + h * 0.3); g.closePath(); g.fill(); break;
    case 'hex_set': case 'drill_bits': case 'socket_set': {
      const n = shape === 'socket_set' ? 6 : 8;
      for (let i = 0; i < n; i++) {
        const px = x + (i + 0.5) * (w / n);
        g.fillStyle = metal(px - 4, y, px + 4, y);
        if (shape === 'socket_set') { g.beginPath(); g.arc(px, cy, Math.min(w / n, h) * 0.38, 0, Math.PI * 2); g.fill(); }
        else { const len = h * (0.45 + 0.5 * (i / n)); g.fillRect(px - 2.5, cy - len / 2, 5, len); }
      }
      break;
    }
    case 'caliper':
      g.fillStyle = metal(x, y, x, y + h); g.fillRect(x, cy - h * 0.12, w, h * 0.24);
      g.fillRect(x + w * 0.08, y, w * 0.06, h); g.fillStyle = '#facc15'; g.fillRect(x + w * 0.35, cy - h * 0.2, w * 0.2, h * 0.4); break;
    case 'hammer':
      g.fillStyle = '#1f2937'; rr(g, x, cy - h * 0.1, w * 0.75, h * 0.2, 4); g.fill();
      g.fillStyle = metal(x + w * 0.7, y, x + w, y + h); g.fillRect(x + w * 0.72, y, w * 0.24, h); break;
    default:
      g.fillStyle = metal(x, y, x + w, y + h); rr(g, x, cy - h * 0.14, w, h * 0.28, h * 0.14); g.fill();
      g.beginPath(); g.arc(x + h * 0.25, cy, h * 0.3, 0, Math.PI * 2); g.arc(x + w - h * 0.25, cy, h * 0.3, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// ================================================================ main factory
export function createStorageRoom3D({ canvas, stageWrap, overlayLayer, fixtures = [], slots = [], categoryMeta = {}, theme = 'default', onSelectSlot, onHoverSlot } = {}) {
  if (!canvas) throw new Error('createStorageRoom3D: canvas is required');
  stageWrap = stageWrap || canvas.parentElement;
  const fixtureList = Array.isArray(fixtures) ? fixtures : [];
  const slotList = Array.isArray(slots) ? slots : [];
  const catMeta = categoryMeta || {};
  const BLUEPRINT = theme === 'reverse_blueprint';
  // Light additive glows wash out on a white floor; blueprint uses normal alpha-blended blue ink.
  const GLOW_BLEND = BLUEPRINT ? THREE.NormalBlending : THREE.AdditiveBlending;

  // ---------------------------------------------------------------- renderer / scene
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x000000, 0);
  const TX = makeTextureKit(Math.min(8, renderer.capabilities.getMaxAnisotropy()), BLUEPRINT ? 'reverse_blueprint' : 'default');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 260);
  camera.position.set(-15.2, 19.2, 25.5);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0.2, 1.9, 0.4);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 2.5;
  controls.maxDistance = 62;
  controls.maxPolarAngle = Math.PI * 0.49;
  controls.screenSpacePanning = true;
  controls.update();

  // Procedural studio environment for chrome/aluminum reflections (core three only).
  {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const env = new THREE.Scene();
    const disposables = [];
    const add = (geo, mat, pos, rot) => { const m = new THREE.Mesh(geo, mat); if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); env.add(m); disposables.push(geo, mat); return m; };
    add(new THREE.BoxGeometry(40, 16, 40), new THREE.MeshBasicMaterial({ color: 0x7d8592, side: THREE.BackSide }));
    add(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: 0x34363a }), [0, -7.9, 0], [-Math.PI / 2, 0, 0]);
    const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 7, 6.6) });
    for (let i = -1; i <= 1; i++) add(new THREE.PlaneGeometry(14, 1.6), lamp, [0, 7.8, i * 8], [Math.PI / 2, 0, 0]);
    add(new THREE.PlaneGeometry(10, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.6, 3) }), [19.9, 2, 0], [0, -Math.PI / 2, 0]);
    scene.environment = pmrem.fromScene(env, 0.035).texture;
    if ('environmentIntensity' in scene) scene.environmentIntensity = 0.6;
    disposables.forEach((d) => d.dispose && d.dispose());
    pmrem.dispose();
  }

  scene.add(BLUEPRINT ? new THREE.HemisphereLight(0xffffff, 0xd8eef5, 1.25) : new THREE.HemisphereLight(0xe8eef8, 0x4a4640, 0.95));
  const sun = new THREE.DirectionalLight(0xfff3e2, 2.4);
  sun.position.set(10, 24, 16);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.025;
  scene.add(sun, sun.target);
  const fillLight = BLUEPRINT ? new THREE.DirectionalLight(0xeaf6ff, 0.85) : new THREE.DirectionalLight(0xbfd4ff, 0.55);
  fillLight.position.set(-12, 9, 7);
  scene.add(fillLight);
  const ledLight = new THREE.PointLight(0x58b6ff, 0, 7, 2);
  scene.add(ledLight);

  // ---------------------------------------------------------------- materials
  const structuralMats = new Set();
  function M(p = {}, physical = false) {
    const m = physical ? new THREE.MeshPhysicalMaterial(p) : new THREE.MeshStandardMaterial(p);
    structuralMats.add(m);
    return m;
  }
  const P = {
    chrome: M({ color: 0xe4e8ec, metalness: 1, roughness: 0.14 }),
    wire: M({ color: 0xdfe3e8, metalness: 0.95, roughness: 0.22, alphaMap: TX.wire(), transparent: true, side: THREE.DoubleSide, depthWrite: false }),
    alu: M({ color: 0xcdd2d8, metalness: 0.92, roughness: 0.3, map: TX.brushed() }),
    aluDark: M({ color: 0x8e959d, metalness: 0.85, roughness: 0.4 }),
    steelDark: M({ color: 0x2b2f35, metalness: 0.65, roughness: 0.48 }),
    caseBlack: M({ color: 0xffffff, map: TX.laminate(), roughness: 0.66, metalness: 0.05 }),
    rubber: M({ color: 0x121315, roughness: 0.92 }),
    black: M({ color: 0x16171b, roughness: 0.55, metalness: 0.1 }),
    plasticDark: M({ color: 0x2c3038, roughness: 0.5 }),
    kBlue: M({ color: 0x1a5bd0, metalness: 0.5, roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.15 }, true),
    kBlueDark: M({ color: 0x0f3a8a, metalness: 0.4, roughness: 0.45 }),
    orange: M({ color: 0xff6b12, roughness: 0.42, metalness: 0.25 }),
    cone: M({ color: 0xff5a0a, roughness: 0.55 }),
    red: M({ color: 0xd3202b, roughness: 0.42 }),
    mRed: M({ color: 0xc41230, roughness: 0.45, metalness: 0.05 }),
    sbRed: M({ color: 0xe0242b, roughness: 0.35 }),
    white: M({ color: 0xf1f1ec, roughness: 0.55 }),
    offWhite: M({ color: 0xe6e2d6, roughness: 0.6 }),
    husky: M({ color: 0x17181a, roughness: 0.78, metalness: 0.3 }),
    maple: M({ map: TX.maple(), roughness: 0.42 }),
    ply: M({ map: TX.plywood(), roughness: 0.8 }),
    cardboard: M({ map: TX.cardboard(), roughness: 0.92 }),
    clear: M({ color: 0xd9e9f5, roughness: 0.08, transparent: true, opacity: 0.3, depthWrite: false }),
    smoke: M({ color: 0x6d8aa6, roughness: 0.15, transparent: true, opacity: 0.55 }),
    poly: M({ color: 0xcfe6ff, roughness: 0.1, transparent: true, opacity: 0.4, depthWrite: false }),
    pvc: M({ color: 0xf3f3f0, roughness: 0.45 }),
    foamGray: M({ color: 0x8c949e, roughness: 0.95 }),
    pcb: M({ color: 0x1f7a45, roughness: 0.6 }),
    yellow: M({ color: 0xf2c218, roughness: 0.5 }),
    green: M({ color: 0x3aa655, roughness: 0.5 }),
    binBlue: M({ color: 0x2f6fd6, roughness: 0.5 }),
    beige: M({ color: 0xd9ccaa, roughness: 0.6 }),
    tagBlue: M({ color: 0x1d63de, roughness: 0.5 }),
    foam: M({ color: 0x24272d, roughness: 0.95 }),
    corrWhite: M({ color: 0xf3f1ea, roughness: 0.9 }),
    wood: M({ map: TX.plywood(), color: 0xe9c99a, roughness: 0.78 }),
    copper: M({ color: 0xc27a43, metalness: 0.9, roughness: 0.32 }),
    brass: M({ color: 0xc9a227, metalness: 0.9, roughness: 0.3 }),
    pressOrange: M({ color: 0xf26b1d, roughness: 0.45, metalness: 0.3 }),
    teal: M({ color: 0x0f9e9a, roughness: 0.45 }),
    blackWire: M({ color: 0x1b1d21, metalness: 0.6, roughness: 0.4, alphaMap: TX.wire(), transparent: true, side: THREE.DoubleSide, depthWrite: false }),
  };
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
  // cached flat-colour materials & canvas labels for the photo-matched props
  const matCache = new Map();
  function C(hex, rough = 0.55, metal = 0) {
    const k = `${hex}:${rough}:${metal}`;
    let m = matCache.get(k);
    if (!m) { m = M({ color: hex, roughness: rough, metalness: metal }); matCache.set(k, m); }
    return m;
  }
  const texCache = new Map();
  function ctex(key, w, h, draw) { let t = texCache.get(key); if (!t) { t = TX.canvasTex(w, h, draw); texCache.set(key, t); } return t; }
  function brandTex(text, bg, fg, { sub = '', weight = 900, italic = false } = {}) {
    return ctex(`brand:${text}:${bg}:${fg}:${sub}`, 384, 128, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      const fam = `${italic ? 'italic ' : ''}${weight}`;
      const s = fitFont(g, text, w - 36, sub ? 64 : 78, fam, SANS);
      g.font = `${fam} ${s}px ${SANS}`;
      g.fillText(text, w / 2, sub ? h * 0.4 : h / 2 + 3);
      if (sub) { const s2 = fitFont(g, sub, w - 40, 28, 700, SANS); g.font = `700 ${s2}px ${SANS}`; g.fillText(sub, w / 2, h * 0.8); }
    });
  }
  function fedexTex() {
    return ctex('fedex', 384, 128, (g, w, h) => {
      g.fillStyle = '#16171b'; g.fillRect(0, 0, w, h);
      g.font = `900 82px ${SANS}`; g.textBaseline = 'middle';
      const wa = g.measureText('Fed').width, wb = g.measureText('Ex').width, x0 = (w - wa - wb) / 2;
      g.fillStyle = '#f4f4f4'; g.fillText('Fed', x0, h / 2 + 4);
      g.fillStyle = '#ff6200'; g.fillText('Ex', x0 + wa, h / 2 + 4);
    });
  }

  // ---------------------------------------------------------------- geometry helpers
  const geoCache = new Map();
  const gk = (...a) => a.map((v) => (typeof v === 'number' ? v.toFixed(3) : v)).join(',');
  function cachedGeo(key, make) { let g = geoCache.get(key); if (!g) { g = make(); geoCache.set(key, g); } return g; }
  const boxGeo = (w, h, d) => cachedGeo('b' + gk(w, h, d), () => new THREE.BoxGeometry(w, h, d));
  const planeGeo = (w, h) => cachedGeo('p' + gk(w, h), () => new THREE.PlaneGeometry(w, h));
  const cylGeo = (rt, rb, h, seg = 16, open = false) => cachedGeo('c' + gk(rt, rb, h, seg, open ? 1 : 0), () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
  const edgesGeo = (w, h, d) => cachedGeo('e' + gk(w, h, d), () => new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)));
  function rboxGeo(w, h, d, r = 0.035) {
    return cachedGeo('r' + gk(w, h, d, r), () => {
      r = Math.min(r, w / 3, h / 3, d / 3);
      const s = new THREE.Shape();
      const x = -w / 2 + r, y = -h / 2 + r, W = w - 2 * r, H = h - 2 * r, cr = Math.min(r, W / 2, H / 2) * 0.8;
      s.moveTo(x + cr, y); s.lineTo(x + W - cr, y); s.quadraticCurveTo(x + W, y, x + W, y + cr);
      s.lineTo(x + W, y + H - cr); s.quadraticCurveTo(x + W, y + H, x + W - cr, y + H);
      s.lineTo(x + cr, y + H); s.quadraticCurveTo(x, y + H, x, y + H - cr);
      s.lineTo(x, y + cr); s.quadraticCurveTo(x, y, x + cr, y);
      const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - 2 * r), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 3 });
      g.translate(0, 0, -(d - 2 * r) / 2);
      return g;
    });
  }
  function mesh(parent, geo, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
  const box = (parent, w, h, d, mat, x, y, z) => mesh(parent, boxGeo(w, h, d), mat, x, y, z);
  const rbox = (parent, w, h, d, mat, x, y, z, r) => mesh(parent, rboxGeo(w, h, d, r), mat, x, y, z);
  function cyl(parent, r, h, mat, x = 0, y = 0, z = 0, axis = 'y', seg = 16, rb = r) {
    const m = mesh(parent, cylGeo(r, rb, h, seg), mat, x, y, z);
    if (axis === 'x') m.rotation.z = Math.PI / 2; else if (axis === 'z') m.rotation.x = Math.PI / 2;
    return m;
  }
  function labelPlane(parent, tex, w, h, x, y, z, ry = 0, opts = {}) {
    const mat = opts.emissive
      ? M({ color: 0x000000, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: opts.emissive, roughness: 0.4 })
      : M({ map: tex, transparent: true, roughness: 0.65, alphaTest: 0.02 });
    const m = mesh(parent, planeGeo(w, h), mat, x, y, z);
    m.rotation.y = ry;
    m.userData.noShadow = true;
    return m;
  }
  function caster(parent, x, z, r = 0.17, lock = true) {
    const c = new THREE.Group(); c.position.set(x, 0, z); parent.add(c);
    box(c, 0.3, 0.03, 0.3, P.steelDark, 0, 2 * r + 0.03, 0);
    box(c, 0.03, r + 0.06, 0.2, P.steelDark, -0.065, r + 0.04, 0);
    box(c, 0.03, r + 0.06, 0.2, P.steelDark, 0.065, r + 0.04, 0);
    cyl(c, r, 0.09, P.rubber, 0, r, 0, 'x', 20);
    cyl(c, r * 0.45, 0.1, P.alu, 0, r, 0, 'x', 12);
    if (lock) box(c, 0.07, 0.025, 0.12, P.red, 0, r * 1.75, 0.15);
    return c;
  }
  function contactShadow(parent, w, d, opacity = 0.5, x = 0, z = 0) {
    if (BLUEPRINT) opacity = 0.22;
    const m = new THREE.Mesh(planeGeo(w, d), new THREE.MeshBasicMaterial({ map: TX.contactShadow(), color: 0x000000, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.renderOrder = 1; m.userData.noShadow = true;
    parent.add(m); return m;
  }

  // ---------------------------------------------------------------- color grammar (TKO 1351 Blueprint palette)
  const COL = {
    green: new THREE.Color('#22c55e'), amber: new THREE.Color('#f59e0b'), red: new THREE.Color('#ef4444'),
    neutral: new THREE.Color('#64748b'), select: new THREE.Color('#4EE6FE'), match: new THREE.Color('#FFD96E'),
    route: new THREE.Color('#CBB578'), hover: new THREE.Color('#E6FAFE'), wBlue: new THREE.Color('#5AC7DA'), wGold: new THREE.Color('#FFD96E'),
    ghost: new THREE.Color('#5AC7DA'),
  };
  if (BLUEPRINT) {
    COL.select.set('#1C8EA6'); COL.ghost.set('#2AA6B9'); COL.wBlue.set('#1C8EA6');
    COL.wGold.set('#D99B26'); COL.route.set('#0E5A78'); COL.match.set('#2AA6B9');
  }
  const PATH_INK = BLUEPRINT ? new THREE.Color(BP.ink) : COL.select;
  const LEVEL_COL = [COL.green, COL.amber, COL.red];
  const HEAT = [new THREE.Color('#2563eb'), new THREE.Color('#f59e0b'), new THREE.Color('#ff4f5e')];
  function heatColor(t, out) {
    t = clamp(t, 0, 1);
    return t < 0.5 ? out.copy(HEAT[0]).lerp(HEAT[1], t / 0.5) : out.copy(HEAT[1]).lerp(HEAT[2], (t - 0.5) / 0.5);
  }
  const catColorCache = new Map();
  function catColor(cat) {
    let c = catColorCache.get(cat);
    if (!c) { c = safeColor(catMeta?.[cat]?.color); catColorCache.set(cat, c); }
    return c;
  }
  const catHex = (cat) => '#' + catColor(cat).getHexString(THREE.SRGBColorSpace);

  // ---------------------------------------------------------------- LED strips (WS2812B)
  const ledGeo = new THREE.BoxGeometry(0.05, 0.018, 0.02);
  const LED_IDLE = new THREE.Color(0x1d222b);
  const strips = [];
  function makeStrip(parent, length, count, x, y, z) {
    if (BLUEPRINT) {
      return { group: new THREE.Group(), inst: null, count, length, xs: [], effects: [], selSeg: null, dirty: false };
    }
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    box(g, length + 0.05, 0.034, 0.03, P.alu, 0, 0, -0.014).userData.noShadow = true;
    const inst = new THREE.InstancedMesh(ledGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), count);
    const m4 = new THREE.Matrix4();
    const xs = [];
    for (let i = 0; i < count; i++) {
      const lx = -length / 2 + (i + 0.5) * (length / count);
      xs.push(lx + x);
      m4.makeTranslation(lx, 0, 0.006); inst.setMatrixAt(i, m4); inst.setColorAt(i, LED_IDLE);
    }
    inst.instanceColor.needsUpdate = true;
    inst.userData.noShadow = true;
    g.add(inst);
    const s = { group: g, inst, count, length, xs, effects: [], selSeg: null, dirty: true };
    strips.push(s);
    return s;
  }
  function stripSeg(strip, x0, x1) {
    if (!strip) return null;
    let a = -1, b = -1;
    strip.xs.forEach((x, i) => { if (x >= x0 && x <= x1) { if (a < 0) a = i; b = i; } });
    return a < 0 ? null : [a, b];
  }
  const _lc = new THREE.Color(), _lt = new THREE.Color();
  function updateStrip(s, t) {
    s.effects = s.effects.filter((e) => t < e.start + e.dur);
    const active = s.effects.length > 0 || !!s.selSeg;
    if (!active && !s.dirty) return;
    for (let i = 0; i < s.count; i++) {
      _lc.copy(LED_IDLE);
      if (s.selSeg && i >= s.selSeg[0] && i <= s.selSeg[1]) _lc.copy(COL.select).multiplyScalar(0.5 + 0.22 * Math.sin(t * 3 + i * 0.25));
      for (const e of s.effects) {
        const lt = t - e.start;
        const env = Math.min(1, lt / 0.18) * Math.min(1, (e.start + e.dur - t) / 0.7);
        const inSeg = !e.seg || (i >= e.seg[0] && i <= e.seg[1]);
        if (e.type === 'wled') {
          const ph = i / 7 - lt * 3.4;
          const f = ph - Math.floor(ph);
          const wave = ((Math.floor(ph) % 2) + 2) % 2;
          const b = Math.pow(1 - f, 2.2);
          _lt.copy(wave ? COL.wGold : COL.wBlue).multiplyScalar((inSeg ? 1 : 0.16) * env * (0.3 + 1.7 * b));
          _lc.add(_lt);
        } else {
          _lt.copy(COL.green).multiplyScalar((inSeg ? 1.6 : 0.25) * Math.exp(-lt * 2.4) * env);
          _lc.add(_lt);
        }
      }
      s.inst.setColorAt(i, _lc);
    }
    s.inst.instanceColor.needsUpdate = true;
    s.dirty = active;
  }

  // ---------------------------------------------------------------- slot records
  const recs = new Map();
  const hitMeshes = [];
  /**
   * Creates an interactive slot record. `rootPos` positions the record root in `parent`;
   * visuals go in rec.visual (relative to the root); indicator/hit volume sit at `offset`.
   */
  function makeRec(slot, parent, rootPos, size, opts = {}) {
    const root = new THREE.Group(); root.position.copy(rootPos); parent.add(root);
    const visual = new THREE.Group(); root.add(visual);
    const fx = new THREE.Group(); root.add(fx);
    const offset = opts.offset ? opts.offset.clone() : new V3();
    const pad = opts.pad ?? 0.06;
    const fill = new THREE.Mesh(boxGeo(size.x + pad, size.y + pad, size.z + pad),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    fill.position.copy(offset); fill.renderOrder = 5; fill.visible = false; fill.userData.noShadow = true; fx.add(fill);
    const outline = new THREE.LineSegments(edgesGeo(size.x + pad, size.y + pad, size.z + pad),
      new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    outline.position.copy(offset); outline.renderOrder = 6; outline.visible = false; fx.add(outline);
    const hit = new THREE.Mesh(boxGeo(size.x, size.y, size.z), hitMat);
    hit.position.copy(offset); hit.layers.set(1); hit.userData.slotId = slot.id; fx.add(hit);
    hitMeshes.push(hit);
    const anchor = new THREE.Object3D(); anchor.position.copy(offset); root.add(anchor);
    const rec = {
      id: slot.id, slot, root, visual, fx, fill, outline, hit, anchor, size: size.clone(), offset,
      accents: [], mats: [], dim: 0, dimApplied: -1, fillOp: 0, outOp: 0,
      strip: null, seg: null, drawer: null, mover: null, batLed: null, foam: null, toolsKey: '',
      snapT: -99, wledUntil: -1, isOpenZone: slot.kind === 'shelf_open',
      flags: { sel: false, match: false, bom: false, route: false }, modeCol: new THREE.Color(), bomBad: false, doorTarget: false,
    };
    recs.set(slot.id, rec);
    return rec;
  }
  function addAccent(rec, w, h, x, y, z) {
    const m = new THREE.Mesh(planeGeo(w, h), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.4, transparent: true }));
    m.position.set(x, y, z); m.userData.noShadow = true; rec.fx.add(m); rec.accents.push(m);
    return m;
  }
  function finalizeRec(rec) {
    const map = new Map();
    const cl = (m) => { let c = map.get(m); if (!c) { c = m.clone(); map.set(m, c); rec.mats.push(c); } return c; };
    rec.visual.traverse((o) => {
      if (!o.material || o.isInstancedMesh) return;
      o.material = Array.isArray(o.material) ? o.material.map(cl) : cl(o.material);
    });
  }
  function applyDim(mats, f) {
    for (const m of mats) {
      if (m.userData.baseOpacity === undefined) {
        m.userData.baseOpacity = m.opacity; m.userData.baseTransparent = m.transparent; m.userData.baseDepthWrite = m.depthWrite;
      }
      const op = m.userData.baseOpacity * (1 - f * 0.87);
      const tr = m.userData.baseTransparent || op < 0.995;
      if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
      m.opacity = op;
      m.depthWrite = m.userData.baseDepthWrite !== false && op > 0.55;
    }
  }

  // ---------------------------------------------------------------- floor & walls
  {
    const floorMat = new THREE.MeshStandardMaterial({ map: TX.floor(), roughness: 0.86, metalness: 0.02 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.d), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((ROOM.x0 + ROOM.x1) / 2, 0, (ROOM.z0 + ROOM.z1) / 2);
    floor.receiveShadow = true; floor.userData.noShadow = true; floor.userData.receiveOnly = true;
    scene.add(floor);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(ROOM.w + 0.6, 0.35, ROOM.d + 0.3), new THREE.MeshStandardMaterial({ color: BLUEPRINT ? 0xe4eff3 : 0x5d5c58, roughness: 0.95 }));
    slab.position.set((ROOM.x0 + ROOM.x1) / 2, -0.176, (ROOM.z0 + ROOM.z1) / 2 - 0.15);
    slab.userData.noShadow = true;
    scene.add(slab);
    // Real corridor aisle floor tape lines (blue painter's tape along left wall, red safety tape along right wall)
    const blueTape = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 24.5), new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: BLUEPRINT ? 0.35 : 0.72, depthWrite: false }));
    blueTape.rotation.x = -Math.PI / 2; blueTape.position.set(-3.25, 0.008, 0.4); blueTape.userData.noShadow = true; scene.add(blueTape);
    const redTape = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 28.5), new THREE.MeshBasicMaterial({ color: 0xdc2626, transparent: true, opacity: BLUEPRINT ? 0.35 : 0.72, depthWrite: false }));
    redTape.rotation.x = -Math.PI / 2; redTape.position.set(2.85, 0.008, 1.0); redTape.userData.noShadow = true; scene.add(redTape);
    // Entry threshold marker (birch door threshold at front-left Z = +16.5)
    const thresh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.22), new THREE.MeshBasicMaterial({ color: BLUEPRINT ? 0x1c8ea6 : 0xb48a5a, transparent: true, opacity: 0.8, depthWrite: false }));
    thresh.rotation.x = -Math.PI / 2; thresh.position.set(-1.1, 0.01, ROOM.z1 - 0.12); thresh.userData.noShadow = true; scene.add(thresh);
  }

  const walls = [];
  function makeWall(name, normal, point) {
    const g = new THREE.Group(); scene.add(g);
    const w = { name, group: g, normal, point, mats: [], op: 1, applied: -1 };
    walls.push(w);
    return w;
  }
  function WM(wall, p) { const m = new THREE.MeshStandardMaterial(p); wall.mats.push(m); return m; }
  function wallTex(len) { const t = TX.cinder().clone(); t.needsUpdate = true; t.repeat.set(len / 2.667, ROOM.h / 2.667); return t; }
  const WALL_T = 0.3;
  const wallBack = makeWall('back', new V3(0, 0, 1), new V3(0, 0, ROOM.z0));
  const wallLeft = makeWall('left', new V3(1, 0, 0), new V3(ROOM.x0, 0, 0));
  const wallRight = makeWall('right', new V3(-1, 0, 0), new V3(ROOM.x1, 0, 0));
  {
    const cap = (w) => WM(w, { color: BLUEPRINT ? 0xc6e0e8 : 0x3a3d42, roughness: 0.9 });
    const base = (w) => WM(w, { color: BLUEPRINT ? 0x1c8ea6 : 0x2a2b2e, roughness: 0.8 });
    // back wall (Twin Husky + Air Compressor end)
    const bl = ROOM.w + WALL_T * 2;
    box(wallBack.group, bl, ROOM.h, WALL_T, WM(wallBack, { map: wallTex(bl), roughness: 0.92 }), (ROOM.x0 + ROOM.x1) / 2, ROOM.h / 2, ROOM.z0 - WALL_T / 2);
    box(wallBack.group, bl, 0.03, WALL_T + 0.01, cap(wallBack), (ROOM.x0 + ROOM.x1) / 2, ROOM.h + 0.015, ROOM.z0 - WALL_T / 2);
    box(wallBack.group, ROOM.w, 0.33, 0.04, base(wallBack), (ROOM.x0 + ROOM.x1) / 2, 0.165, ROOM.z0 + 0.02);
    // side walls (33 ft corridor)
    const sl = ROOM.d + WALL_T;
    for (const [w, x, sx] of [[wallLeft, ROOM.x0, -1], [wallRight, ROOM.x1, 1]]) {
      box(w.group, WALL_T, ROOM.h, sl, WM(w, { map: wallTex(sl), roughness: 0.92 }), x + sx * WALL_T / 2, ROOM.h / 2, (ROOM.z0 + ROOM.z1) / 2 - WALL_T / 2);
      box(w.group, WALL_T + 0.01, 0.03, sl, cap(w), x + sx * WALL_T / 2, ROOM.h + 0.015, (ROOM.z0 + ROOM.z1) / 2 - WALL_T / 2);
      box(w.group, 0.04, 0.33, ROOM.d, base(w), x - sx * 0.02, 0.165, (ROOM.z0 + ROOM.z1) / 2);
    }
    // back wall: outlets, wooden tool hooks rail above Husky cabinets & storage sign
    const outletMat = WM(wallBack, { color: 0xeeeeea, roughness: 0.5 });
    for (const x of [-4.2, -1.5, 4.8]) box(wallBack.group, 0.24, 0.36, 0.03, outletMat, x, 1.4, ROOM.z0 + 0.015);
    box(wallBack.group, 6.4, 0.24, 0.06, WM(wallBack, { map: TX.plywood(), roughness: 0.8 }), 2.0, 6.75, ROOM.z0 + 0.04);
    const sign = new THREE.Mesh(planeGeo(3.6, 0.88), WM(wallBack, { map: BLUEPRINT ? TX.blueprintSign('tko 1351', 'STORAGE') : TX.plate('TEAM 1351 · STORAGE', '#16181c', '#f4f4ef'), roughness: 0.6 }));
    sign.position.set(0, 7.85, ROOM.z0 + 0.03); wallBack.group.add(sign);
    // left wall (above HW-CART near entry door): corkboard, red 1351 banner, AprilTag ID 7, pinned papers
    const lw = wallLeft.group, xl = ROOM.x0 + 0.02;
    const decorL = (w, h, mat, y, z, dx = 0) => { const m = new THREE.Mesh(planeGeo(w, h), mat); m.rotation.y = Math.PI / 2; m.position.set(xl + dx, y, z); lw.add(m); return m; };
    const frame = WM(wallLeft, { color: 0xc2935c, roughness: 0.72 });
    box(lw, 0.06, 2.2, 3.0, frame, xl + 0.03, 5.2, 10.2);
    decorL(2.85, 2.05, WM(wallLeft, { map: TX.cork(), roughness: 0.95 }), 5.2, 10.2, 0.065);
    decorL(1.5, 0.44, WM(wallLeft, { map: TX.banner(), roughness: 0.7 }), 4.65, 9.6, 0.08);
    box(lw, 0.02, 0.88, 0.88, WM(wallLeft, { color: 0xffffff, roughness: 0.6 }), xl + 0.075, 5.45, 10.65);
    decorL(0.74, 0.74, WM(wallLeft, { map: TX.aprilTag(), roughness: 0.7 }), 5.45, 10.65, 0.09);
    [[5.55, 9.45, 0.06], [4.75, 10.85, -0.08]].forEach(([y, z, rot], i) => {
      const p = decorL(0.5, 0.64, WM(wallLeft, { map: TX.paper(i), roughness: 0.8 }), y, z, 0.075 + i * 0.002);
      p.rotation.z = rot;
    });
    // birch entry door standing open at front-left beside HW-CART
    const doorG = new THREE.Group(); doorG.position.set(-4.35, 0, ROOM.z1 - 0.15); doorG.rotation.y = -0.35; lw.add(doorG);
    box(doorG, 3.0, 6.8, 0.14, WM(wallLeft, { map: TX.maple(), roughness: 0.55 }), 1.5, 3.4, 0);
    box(doorG, 3.0, 0.8, 0.16, WM(wallLeft, { color: 0x9aa2ab, metalness: 0.7, roughness: 0.35 }), 1.5, 0.4, 0);
    // right wall: overhead pipe/hook rail near entry rack & press
    box(wallRight.group, 0.06, 0.24, 5.4, WM(wallRight, { map: TX.plywood(), roughness: 0.8 }), ROOM.x1 - 0.04, 6.8, 13.6);
    box(wallRight.group, 0.06, 0.24, 3.8, WM(wallRight, { map: TX.plywood(), roughness: 0.8 }), ROOM.x1 - 0.04, 6.8, -14.5);
  }
  function updateWalls(dt, xrayAmt) {
    const cp = camera.position;
    for (const w of walls) {
      const d = _v1.copy(cp).sub(w.point).dot(w.normal);
      const target = d > 0.4 ? 1 - 0.55 * xrayAmt : 0;
      w.op = damp(w.op, target, 7, dt);
      if (Math.abs(w.op - w.applied) < 0.003) continue;
      w.applied = w.op;
      w.group.visible = w.op > 0.02;
      for (const m of w.mats) {
        const tr = w.op < 0.995;
        if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
        m.opacity = w.op; m.depthWrite = w.op > 0.6;
      }
      shadowDirty = true;
    }
  }

  // ---------------------------------------------------------------- fixture records
  const fixtureRecs = new Map();
  const getDef = (id) => fixtureList.find((f) => f && f.id === id) || DEFAULT_FIXTURES.find((f) => f.id === id);
  const fixtureIds = new Set([...DEFAULT_FIXTURES.map((f) => f.id), ...fixtureList.filter((f) => f && f.id).map((f) => f.id)]);
  for (const id of fixtureIds) {
    const def = getDef(id);
    const base = DEFAULT_FIXTURES.find((f) => f.id === id) || {};
    const x = Number.isFinite(def?.x) ? def.x : base.x ?? 0;
    const z = Number.isFinite(def?.z) ? def.z : base.z ?? 0;
    const rotY = Number.isFinite(def?.rotY) ? def.rotY : base.rotY ?? 0;
    const group = new THREE.Group();
    group.position.set(x, 0, z); group.rotation.y = rotY; group.name = id;
    scene.add(group);
    fixtureRecs.set(id, { id, def: { ...base, ...def }, group, init: { x, z, rotY }, target: { x, z, rotY } });
  }
  function worldToFixtureLocal(fr, wx, wz) {
    const { x, z, rotY } = fr.init;
    const dx = wx - x, dz = wz - z, c = Math.cos(rotY), s = Math.sin(rotY);
    return { x: dx * c - dz * s, z: dx * s + dz * c };
  }

  const _v1 = new V3(), _v2 = new V3(), _v3 = new V3();
  let shadowDirty = true;

  // ================================================================ L-RACKS (chrome wire shelving)
  const bayGroups = {};
  const rackStrips = {};
  for (const [bayStr, b] of Object.entries(RACK_BAYS)) {
    const bay = +bayStr;
    const fr = fixtureRecs.get(b.fixtureId);
    if (!fr) continue;
    const local = worldToFixtureLocal(fr, b.x, b.z);
    const g = new THREE.Group(); g.position.set(local.x, 0, local.z); fr.group.add(g);
    bayGroups[bay] = g;
    const bd = bayDepthFor(bay);
    contactShadow(g, BAY_W + 0.5, bd + 0.5, b.overRobot ? 0.28 : 0.42);
    const hx = BAY_W / 2 - 0.05, hz = bd / 2 - 0.05;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      cyl(g, 0.048, BAY_H, P.chrome, sx * hx, BAY_H / 2 + 0.05, sz * hz, 'y', 14);
      cyl(g, 0.065, 0.06, P.rubber, sx * hx, 0.03, sz * hz, 'y', 12);
    }
    // over-robot bays: diagonal sway braces on the back face keep the 0..3 ft garage open in front
    if (b.overRobot) {
      const brace = Math.hypot(BAY_W - 0.1, 2.9);
      for (const s of [-1, 1]) {
        const m = cyl(g, 0.018, brace, P.chrome, 0, 1.55, -hz, 'y', 8);
        m.rotation.z = s * Math.atan2(BAY_W - 0.1, 2.9);
      }
    }
    for (const sh of SHELVES) {
      const y = shelfYFor(bay, sh);
      const wire = mesh(g, planeGeo(BAY_W - 0.1, bd - 0.1), P.wire, 0, y, 0);
      wire.rotation.x = -Math.PI / 2; wire.userData.noShadow = true;
      box(g, BAY_W - 0.06, 0.07, 0.025, P.chrome, 0, y - 0.012, bd / 2 - 0.04);
      box(g, BAY_W - 0.06, 0.07, 0.025, P.chrome, 0, y - 0.012, -bd / 2 + 0.04);
      box(g, 0.025, 0.05, bd - 0.1, P.chrome, -BAY_W / 2 + 0.05, y - 0.012, 0);
      box(g, 0.025, 0.05, bd - 0.1, P.chrome, BAY_W / 2 - 0.05, y - 0.012, 0);
      box(g, BAY_W - 0.1, 0.02, 0.02, P.chrome, 0, y - 0.06, bd / 4);
      box(g, BAY_W - 0.1, 0.02, 0.02, P.chrome, 0, y - 0.06, -bd / 4);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.066, 0.1, P.chrome, sx * hx, y - 0.03, sz * hz, 'y', 12, 0.05);
      // signature blue 3D-printed snap-on clip tag
      const tag = new THREE.Group(); tag.position.set(-BAY_W / 2 + 0.42, y - 0.012, bd / 2 - 0.005); g.add(tag);
      rbox(tag, 0.42, 0.16, 0.035, P.tagBlue, 0, 0, 0.012, 0.012);
      box(tag, 0.3, 0.05, 0.05, P.tagBlue, 0, 0.09, -0.01);
      labelPlane(tag, TX.tag(`${sh}${bay}`), 0.4, 0.15, 0, 0, 0.031);
      rackStrips[`${sh}${bay}`] = makeStrip(g, 2.2, 24, 0.3, y - 0.085, bd / 2 - 0.03);
    }
  }

  // ---------------------------------------------------------------- shelf props
  function propMilkCrate(parent, x, z, { color = 0xf2f2ee, label = '', first = false, belts = false, seed = 'crate' } = {}) {
    const W = 1.08, H = 0.9, D = 1.08;
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const holes = M({ color, roughness: 0.55, alphaMap: TX.crate(), alphaTest: 0.4, side: THREE.DoubleSide });
    const solid = M({ color, roughness: 0.55 });
    const f = mesh(g, planeGeo(W, H), holes, 0, H / 2, D / 2);
    mesh(g, planeGeo(W, H), holes, 0, H / 2, -D / 2);
    mesh(g, planeGeo(D, H), holes, -W / 2, H / 2, 0).rotation.y = Math.PI / 2;
    mesh(g, planeGeo(D, H), holes, W / 2, H / 2, 0).rotation.y = Math.PI / 2;
    void f;
    box(g, W, 0.04, D, solid, 0, 0.02, 0);
    box(g, W + 0.03, 0.06, 0.04, solid, 0, H - 0.03, D / 2);
    box(g, W + 0.03, 0.06, 0.04, solid, 0, H - 0.03, -D / 2);
    box(g, 0.04, 0.06, D, solid, W / 2, H - 0.03, 0);
    box(g, 0.04, 0.06, D, solid, -W / 2, H - 0.03, 0);
    const r = rng(seed);
    if (belts) {
      const beltMat = M({ color: 0x141414, roughness: 0.7 });
      const beltGreen = M({ color: 0x2f9e44, roughness: 0.6 });
      for (let i = 0; i < 6; i++) {
        const t = mesh(g, cachedGeo('torus' + i % 3, () => new THREE.TorusGeometry(0.26 + (i % 3) * 0.05, 0.016, 6, 28)), i === 4 ? beltGreen : beltMat, -0.25 + (i % 3) * 0.25, 0.5 + r() * 0.1, -0.3 + Math.floor(i / 3) * 0.5);
        t.rotation.set(r() * 0.6, r() * Math.PI, 0);
      }
    } else {
      const cols = [0xf0f0ea, 0x2b2f36, 0x2563eb, 0xe8590c, 0x6b7280];
      for (let i = 0; i < 5; i++) box(g, 0.28 + r() * 0.2, 0.5 + r() * 0.3, 0.22 + r() * 0.2, M({ color: cols[i], roughness: 0.6 }), -0.3 + r() * 0.6, 0.35, -0.3 + r() * 0.6);
      const cable = mesh(g, cachedGeo('cable', () => new THREE.TorusGeometry(0.22, 0.02, 6, 24)), M({ color: 0xd97706, roughness: 0.5 }), 0.15, 0.78, 0.1);
      cable.rotation.x = Math.PI / 2;
    }
    if (label) labelPlane(g, TX.tape(label), 0.86, 0.22, 0, H * 0.66, D / 2 + 0.012);
    if (first) labelPlane(g, TX.firstLogo(), 0.4, 0.2, 0, H * 0.32, D / 2 + 0.012);
    return g;
  }
  function propNoodles(parent, seed) {
    const g = new THREE.Group(); parent.add(g);
    const cols = [0xff5fa2, 0x9be23c, 0xffd23f, 0x37a3ff, 0xff8a3d];
    const r = rng(seed);
    let k = 0;
    for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 5 - layer; i++) {
      const m = M({ color: cols[(k++ + layer) % cols.length], roughness: 0.85 });
      cyl(g, 0.11, 2.6 + r() * 0.2, m, (r() - 0.5) * 0.15, 0.11 + layer * 0.2, -0.48 + i * 0.24 + layer * 0.12, 'x', 10);
    }
    box(g, 0.7, 0.28, 0.55, P.foamGray, 0.9, 0.55, 0.15);
    return g;
  }
  function propKraken(parent, x, z, n, seed) {
    const r = rng(seed);
    const mat = M({ color: 0xffffff, roughness: 0.7 });
    const label = M({ map: TX.kraken(), roughness: 0.7 });
    for (let i = 0; i < n; i++) {
      const b = mesh(parent, boxGeo(0.42, 0.34, 0.42), [mat, mat, mat, mat, label, mat], x + (r() - 0.5) * 0.05, 0.17 + i * 0.34, z);
      b.rotation.y = (r() - 0.5) * 0.12;
    }
  }
  function propTote(parent, x, z, w, h, d, color, label, seed) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const c = new THREE.Color(color);
    rbox(g, w, h, d, M({ color: c, roughness: 0.5 }), 0, h / 2, 0, 0.04);
    rbox(g, w + 0.05, 0.06, d + 0.05, M({ color: c.clone().multiplyScalar(0.6), roughness: 0.45 }), 0, h + 0.03, 0, 0.02);
    if (label) labelPlane(g, TX.tape(label), Math.min(w * 0.7, 0.7), 0.16, 0, h * 0.62, d / 2 + 0.01);
    void seed;
    return g;
  }
  function propCardboard(parent, x, z, w, h, d, ry = 0) {
    const b = box(parent, w, h, d, P.cardboard, x, h / 2, z);
    b.rotation.y = ry;
    return b;
  }
  function genericShelf(pg, key, slot, clear) {
    const r = rng('shelf-' + key);
    const col = slot ? catColor(slot.category) : new THREE.Color(0x6b7280);
    if (slot?.category === 'motion' || key === 'B1' || key === 'B2') {
      propKraken(pg, -0.9, 0.0, Math.min(2, Math.floor(clear / 0.34)), key);
      propKraken(pg, -0.4, 0.05, 1, key + 'b');
      propTote(pg, 0.65, 0, 1.2, Math.min(0.62, clear - 0.15), 1.1, col.clone().lerp(new THREE.Color(0x334155), 0.35), (slot?.label || '').slice(0, 16), key);
      return;
    }
    let x = -1.35;
    const n = 2 + Math.floor(r() * 2);
    for (let i = 0; i < n && x < 1.1; i++) {
      const w = Math.min(1.35 - x, 0.7 + r() * 0.5);
      const kind = r();
      const h = Math.min(clear - 0.15, 0.45 + r() * 0.4);
      if (kind < 0.4) propTote(pg, x + w / 2, 0, w - 0.06, h, 1.1, col.clone().lerp(new THREE.Color(0xffffff), r() * 0.25), i === 0 ? (slot?.label || '').slice(0, 14) : '', key + i);
      else if (kind < 0.72) propCardboard(pg, x + w / 2, (r() - 0.5) * 0.15, w - 0.08, h, 0.95 + r() * 0.2, (r() - 0.5) * 0.08);
      else propAkroBins(pg, x + w / 2, 0, [0x2563eb, 0xfacc15, 0xdc2626][Math.floor(r() * 3)]);
      x += w;
    }
  }
  function openShelf(pg, key) {
    const r = rng('open-' + key);
    if (r() < 0.6) propCardboard(pg, 0.9, -0.2, 0.5, 0.3, 0.45, 0.3);
  }
  // ---- photo-matched prop kit (real TKO 1351 shelf contents)
  const asMat = (c, rough = 0.6) => (c && c.isMaterial ? c : C(c, rough));
  function propCase(parent, x, z, w, h, d, { color = 0x17181b, trim = null, tex = null, label = '', ry = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const body = C(color, 0.62, 0.05);
    rbox(g, w, h * 0.6, d, body, 0, h * 0.3, 0, 0.05);
    rbox(g, w, h * 0.38, d, body, 0, h * 0.6 + h * 0.19, 0, 0.05);
    box(g, w + 0.02, 0.02, d + 0.02, C(0x0b0b0d, 0.7), 0, h * 0.6, 0);
    const lm = trim != null ? C(trim, 0.45) : C(0x9aa2ab, 0.35, 0.6);
    for (const sx of [-1, 1]) box(g, Math.min(0.16, w * 0.12), 0.12, 0.04, lm, sx * w * 0.3, h * 0.6, d / 2 + 0.01);
    box(g, Math.min(0.42, w * 0.32), 0.05, 0.06, trim != null ? lm : C(0x0b0b0d, 0.7), 0, h * 0.84, d / 2 + 0.03);
    if (tex || label) labelPlane(g, tex || TX.tape(label), Math.min(0.62, w * 0.5), Math.min(0.15, h * 0.35), 0, h * 0.3, d / 2 + 0.012);
    return g;
  }
  function propFlipTote(parent, x, z, w, h, d, color, label = '', { first = false, lidColor = null, ry = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
    const geo = cachedGeo('taper' + gk(w, h, d), () => {
      const gg = new THREE.BoxGeometry(w, h, d);
      const p = gg.attributes.position;
      for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { p.setX(i, p.getX(i) * 0.9); p.setZ(i, p.getZ(i) * 0.9); }
      gg.computeVertexNormals();
      return gg;
    });
    mesh(g, geo, C(color, 0.5), 0, h / 2, 0);
    const lidHex = lidColor ?? new THREE.Color(color).multiplyScalar(0.8).getHex();
    for (const sx of [-1, 1]) box(g, w / 2 - 0.01, 0.05, d + 0.04, C(lidHex, 0.45), sx * (w / 4 + 0.005), h + 0.025, 0);
    box(g, 0.03, 0.065, d + 0.05, C(0x111111, 0.6), 0, h + 0.03, 0);
    for (const sx of [-1, 1]) box(g, 0.05, 0.1, 0.36, C(lidHex, 0.45), sx * (w / 2 + 0.01), h * 0.82, 0);
    if (label) labelPlane(g, TX.tape(label), Math.min(w * 0.62, 0.72), 0.17, 0, h * 0.66, d * 0.484 + 0.014);
    if (first) labelPlane(g, TX.firstLogo(), 0.36, 0.18, 0, h * 0.3, d * 0.465 + 0.014);
    return g;
  }
  function propCorrBox(parent, x, z, w, h, d, label = '', { ry = 0, white = true, tex = null, y = 0 } = {}) {
    const b = box(parent, w, h, d, white ? P.corrWhite : P.cardboard, x, y + h / 2, z); b.rotation.y = ry;
    box(b, w * 0.98, 0.008, 0.14, C(0xd9cfae, 0.5), 0, h / 2 + 0.004, 0);
    if (tex || label) labelPlane(b, tex || TX.tape(label), Math.min(w * 0.74, 0.66), Math.min(0.17, h * 0.42), 0, 0.02, d / 2 + 0.008);
    return b;
  }
  function propClearTub(parent, x, z, w, h, d, lidHex = 0xdfe6ec, seed = 'tub') {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const r = rng('ct-' + seed);
    const cols = [0x9ca3af, 0x2563eb, 0xf59e0b, 0x111827];
    for (let i = 0; i < 4; i++) {
      const bh = h * (0.3 + r() * 0.35);
      box(g, w * (0.16 + r() * 0.12), bh, d * (0.22 + r() * 0.2), C(cols[i], 0.5, i === 0 ? 0.6 : 0), -w * 0.3 + i * w * 0.2, bh / 2 + 0.02, (r() - 0.5) * d * 0.4);
    }
    box(g, w, h, d, P.clear, 0, h / 2, 0).userData.noShadow = true;
    rbox(g, w + 0.04, 0.05, d + 0.04, C(lidHex, 0.35), 0, h + 0.025, 0, 0.02);
    for (const sx of [-1, 1]) box(g, 0.08, 0.1, 0.05, C(lidHex, 0.35), sx * w * 0.3, h - 0.02, d / 2 + 0.02);
    return g;
  }
  function propOrganizerTrays(parent, x, z, w, d, n, rim = 0xd6e2ea, seed = 'org') {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const r = rng('og-' + seed);
    const rimM = C(rim, 0.3);
    const parts = [0xb8bec6, 0xf59e0b, 0x2563eb, 0x111827, 0xdc2626];
    for (let i = 0; i < n; i++) {
      const y = i * 0.17;
      box(g, w, 0.15, d, P.poly, 0, y + 0.075, 0).userData.noShadow = true;
      box(g, w + 0.02, 0.02, d + 0.02, rimM, 0, y + 0.16, 0);
      for (let k = 1; k < 4; k++) box(g, 0.012, 0.12, d - 0.04, rimM, -w / 2 + (k * w) / 4, y + 0.07, 0);
      for (let k = 0; k < 4; k++) box(g, w * 0.14, 0.05, d * 0.5, C(parts[Math.floor(r() * parts.length)], 0.5, 0.3), -w * 0.375 + (k * w) / 4, y + 0.04, 0);
    }
    return g;
  }
  function propBrandBox(parent, x, z, w, h, d, color, tex, { ry = 0, y = 0 } = {}) {
    const b = box(parent, w, h, d, asMat(color, 0.7), x, y + h / 2, z); b.rotation.y = ry;
    if (tex) { const lw = w * 0.82; labelPlane(b, tex, lw, Math.min(h * 0.55, lw / 3), 0, 0.02, d / 2 + 0.008); }
    return b;
  }
  function propBag(parent, x, z, w, h, d, hex, y = 0) {
    const m = mesh(parent, cachedGeo('bag', () => new THREE.SphereGeometry(0.5, 18, 12)), C(hex, 0.85), x, y + h / 2, z);
    m.scale.set(w, h, d);
    return m;
  }
  function propAkroBin(parent, x, z, w, h, d, hex, { clear = false, y = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    const m = clear ? P.poly : C(hex, 0.5);
    box(g, w, h * 0.7, d, m, 0, h * 0.35, 0).userData.noShadow = clear;
    box(g, 0.03, h, d, m, -w / 2 + 0.015, h / 2, 0);
    box(g, 0.03, h, d, m, w / 2 - 0.015, h / 2, 0);
    box(g, w, h, 0.03, m, 0, h / 2, -d / 2 + 0.015);
    box(g, w * 0.7, 0.1, 0.02, C(0x111111, 0.8), 0, h * 0.5, d / 2 + 0.01);
    return g;
  }
  function propAkroBins(parent, x, z, color, clear = false) {
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const m = clear ? P.poly : M({ color, roughness: 0.5 });
    const dark = M({ color: 0x111111, roughness: 0.8 });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
      const bx = -0.3 + c * 0.3, by = 0.13 + r * 0.27;
      box(g, 0.28, 0.25, 0.6, m, bx, by, 0);
      box(g, 0.22, 0.1, 0.02, dark, bx, by + 0.06, 0.301);
      if (clear) box(g, 0.2, 0.1, 0.3, C(r ? 0x9ca3af : 0xf59e0b, 0.5, 0.4), bx, by - 0.06, 0);
    }
    return g;
  }
  function propFedexCrate(parent, x, z, w, h, d, y = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
    const body = C(0x17181b, 0.6);
    rbox(g, w, h * 0.86, d, body, 0, h * 0.43, 0, 0.04);
    for (const sx of [-1, 1]) box(g, w / 2 - 0.02, 0.06, d + 0.03, body, sx * (w / 4 + 0.01), h * 0.89, 0);
    for (const sx of [-1, 1]) box(g, 0.05, 0.08, 0.34, C(0x0b0b0d, 0.7), sx * (w / 2 + 0.02), h * 0.68, 0);
    labelPlane(g, fedexTex(), Math.min(0.84, w * 0.66), Math.min(0.28, w * 0.22), 0, h * 0.48, d / 2 + 0.012);
    return g;
  }
  function propDrill(parent, x, z, body, accent, ry = 0, y = 0) {
    const d = new THREE.Group(); d.position.set(x, y, z); d.rotation.y = ry; parent.add(d);
    box(d, 0.26, 0.17, 0.34, C(0x15161a, 0.6), 0, 0.085, 0);
    box(d, 0.13, 0.34, 0.16, C(body, 0.5), 0, 0.33, -0.02);
    cyl(d, 0.1, 0.44, C(body, 0.5), 0, 0.56, 0.08, 'z', 14);
    cyl(d, 0.05, 0.14, C(accent, 0.5), 0, 0.56, 0.36, 'z', 12);
    cyl(d, 0.014, 0.16, P.chrome, 0, 0.56, 0.5, 'z', 6);
    return d;
  }
  const RACK_BOX_LABELS = {
    B2: ['SWERVE WHEELS', 'CLEAR ORGS', 'TREAD'],
    C2: ['HARDWARE', 'RIVETS', 'NUT STRIPS'],
    D2: ['24 HUBS', 'BLACK ORG', 'WOOD BIN'],
    E2: ['ELEVATOR PARTS', '04 GEARS', ''],
    B3: ['VELCRO', '20 STANDOFFS', 'HEX BEARINGS'],
    C3: ['20 DP GEARS', 'HEX GEARS', 'HTD PULLEYS'],
    D3: ['4" STAR FLEX', 'FLEX WHEELS', 'THUNDERHEX'],
    E3: ['X-CONTACT BRGS', '17 SPROCKETS', 'BRACKETS'],
  };
  function whiteBoxShelf(pg, base, key, clear, D) {
    const r = rng('wb-' + key);
    const labels = RACK_BOX_LABELS[base] || ['PARTS', 'SPARES', 'MISC'];
    const ws = [0.92, 0.86, 0.92];
    let x = -1.4;
    ws.forEach((w, i) => {
      const cx = x + w / 2;
      x += w + 0.03;
      const h = Math.min(clear - 0.08, 0.44 + r() * 0.14);
      if (base === 'C2' && i === 1) {
        // yellow/black DeWalt RIVETS organizer box
        const g = propBrandBox(pg, cx, 0.02, w - 0.04, Math.min(h, 0.4), D * 0.85, 0xf2c218, brandTex('RIVETS', '#16171b', '#f2c218', { sub: 'DEWALT' }));
        box(g, w - 0.02, 0.04, D * 0.85 + 0.02, C(0x16171b, 0.5), 0, Math.min(h, 0.4) / 2 - 0.02, 0);
        return;
      }
      if (base === 'E2' && i === 2) { propAkroBin(pg, cx, 0, w - 0.08, Math.min(h, 0.48), D * 0.8, 0xf2c218); return; }
      propCorrBox(pg, cx, (r() - 0.5) * 0.08, w - 0.05, h, D * (0.8 + r() * 0.12), labels[i], { ry: (r() - 0.5) * 0.05 });
    });
  }
  function fillShelfProps(pg, key, slot, shelf, bay) {
    const clear = shelfClearFor(bay, shelf);
    const D = bayDepthFor(bay) - 0.24; // usable shelf depth for props
    const base = String(key).split(':')[0];
    const BLACK = 0x1b1c20;
    switch (base) {
      // ---------------- Bays 1–3 (over robot parking)
      case 'A1':
        propTote(pg, -0.7, 0, 1.3, 0.5, D, BLACK, '', key);
        propTote(pg, -0.7, 0, 1.3, 0.5, D, BLACK, 'TOTE 1', key + 'b').position.y = 0.56;
        propBag(pg, 0.4, -0.04, 0.62, 0.55, 0.95, 0x6d28d9);
        propOrganizerTrays(pg, 1.08, 0.05, 0.5, 0.95, 3, 0xb7c3cf, key);
        return;
      case 'A2':
        for (const x of [-0.7, 0.7]) {
          propTote(pg, x, 0, 1.32, 0.5, D, BLACK, '', key + x);
          propTote(pg, x, 0, 1.32, 0.5, D, BLACK, '', key + x + 'b').position.y = 0.56;
        }
        return;
      case 'A3':
        propTote(pg, -0.7, 0, 1.32, 0.5, D, BLACK, '', key + 'l');
        propTote(pg, -0.7, 0, 1.32, 0.5, D, 0x1d4ed8, '', key + 'lb').position.y = 0.56;
        propTote(pg, 0.7, 0, 1.32, 0.5, D, BLACK, '', key + 'r');
        propTote(pg, 0.7, 0, 1.32, 0.5, D, 0xc81e1e, '', key + 'rb').position.y = 0.56;
        return;
      case 'B1':
        propCase(pg, -0.62, 0, 1.4, 0.46, D * 0.85, { trim: 0xf2c218, tex: brandTex('DEWALT', '#f2c218', '#111') });
        propClearTub(pg, 0.78, 0, 1.08, 0.48, D * 0.86, 0xdfe6ec, key);
        return;
      case 'C1':
        propCase(pg, -0.72, 0, 1.36, 0.6, D * 0.9, { color: 0x141518 });
        propCase(pg, 0.72, 0, 1.36, 0.6, D * 0.9, { color: 0x1a1b1f });
        return;
      case 'D1':
        propCase(pg, -0.92, 0, 1.02, 0.5, D * 0.85, { color: 0x141518, label: 'HARNESS' });
        propAkroBin(pg, 0.08, 0, 0.78, 0.5, D * 0.8, 0xf2c218);
        for (let i = 0; i < 3; i++) propCorrBox(pg, 0.95, 0, 0.82, 0.17, D * 0.8, '', { y: i * 0.18, ry: (i - 1) * 0.04 });
        return;
      case 'E1':
        propOrganizerTrays(pg, -0.55, 0, 1.5, D * 0.85, 3, 0xd6e2ea, key);
        propClearTub(pg, 0.88, 0, 0.82, 0.42, D * 0.75, 0x9fb3c8, key);
        return;
      case 'B2': case 'C2': case 'D2': case 'E2': case 'B3': case 'C3': case 'D3': case 'E3':
        whiteBoxShelf(pg, base, key, clear, D);
        return;
      // ---------------- Bays 4–6 (deeper full-height)
      case 'A4':
        propCase(pg, -0.38, -D * 0.25, 2.2, 0.36, D * 0.45, { color: 0x202428 });
        propCase(pg, -0.38, D * 0.25, 2.1, 0.34, D * 0.42, { color: 0x262a2f });
        for (let i = 0; i < 2; i++) box(pg, 0.62, 0.3, 0.7, P.foamGray, 1.08, 0.15 + i * 0.31, (i - 0.5) * 0.3).rotation.y = i * 0.2;
        return;
      case 'B4':
        propBrandBox(pg, -0.22, 0, 1.95, 0.95, D * 0.85, P.corrWhite, brandTex('igus', '#f3f1ea', '#f26b1d', { sub: 'motion plastics' }));
        propCorrBox(pg, 1.08, 0, 0.62, 0.5, D * 0.6, '', { white: false, ry: 0.06 });
        return;
      case 'C4':
        propFlipTote(pg, -0.72, 0, 1.32, 0.86, D * 0.92, 0x6b7280, 'INTAKE', { first: true });
        propFlipTote(pg, 0.72, 0, 1.32, 0.86, D * 0.92, 0x8fd0f0, 'SPRINGS');
        return;
      case 'D4':
        propFlipTote(pg, -0.7, 0, 1.34, 0.86, D * 0.92, 0x1e40af, 'CAMS/POLY/TUBE');
        propMilkCrate(pg, 0.82, 0, { color: BLACK, seed: key });
        return;
      case 'E4':
        propBrandBox(pg, -0.72, 0, 1.32, 0.78, D * 0.85, 0x1f6fe0, brandTex('AndyMark', '#1f6fe0', '#ffffff', { italic: true }));
        propBrandBox(pg, 0.72, 0.04, 1.32, 0.62, D * 0.85, 0x1f6fe0, brandTex('AndyMark', '#1f6fe0', '#ffffff', { italic: true }), { ry: -0.03 });
        return;
      case 'A5':
        propNoodles(pg, key);
        for (let i = 0; i < 3; i++) box(pg, 1.25, 0.1, D * 0.8, P.white, -0.72, 0.47 + i * 0.105, 0).rotation.y = (i - 1) * 0.03;
        return;
      case 'B5':
        for (const x of [-0.72, 0.72]) propFlipTote(pg, x, 0, 1.34, 0.92, D * 0.92, BLACK, '', { lidColor: 0xf2c218 });
        return;
      case 'C5':
        propMilkCrate(pg, -0.6, 0, { label: 'SPARE PROG STUFF', first: true, seed: key });
        propCorrBox(pg, 0.82, 0, 0.95, 0.66, D * 0.7, 'POWER CORDS', { white: false, ry: 0.05 });
        return;
      case 'D5':
        propFlipTote(pg, -0.72, 0, 1.32, 0.86, D * 0.92, 0x6b7280, '', { first: true });
        propTote(pg, 0.72, 0, 1.3, 0.8, D * 0.9, BLACK, '', key);
        return;
      case 'E5':
        propFlipTote(pg, -0.72, 0, 1.32, 0.86, D * 0.92, 0x6b1f2a, '');
        propFedexCrate(pg, 0.72, 0, 1.3, 0.86, D * 0.88);
        return;
      case 'A6':
        propBag(pg, -0.66, 0, 1.15, 0.72, D * 0.75, 0x8b5e34);
        propBrandBox(pg, 0.78, 0.05, 1.0, 0.55, D * 0.6, P.cardboard, brandTex('DigiKey', '#cc0000', '#ffffff'), { ry: -0.08 });
        return;
      case 'B6':
        propAkroBins(pg, -0.95, 0, 0xfacc15);
        propAkroBins(pg, 0.0, 0, 0xffffff, true);
        propOrganizerTrays(pg, 0.98, 0, 0.84, D * 0.75, 4, 0xd6e2ea, key);
        return;
      case 'C6':
        propTote(pg, -0.72, 0, 1.3, 0.82, D * 0.9, 0x1f5fd0, '', key);
        propMilkCrate(pg, 0.78, 0, { color: 0x1f5fd0, belts: true, label: 'BELTS', seed: key });
        return;
      case 'D6':
        propMilkCrate(pg, -0.78, 0, { seed: key });
        propCase(pg, 0.7, 0, 1.3, 0.42, D * 0.7, { color: 0xc41230 });
        propCase(pg, 0.7, 0, 1.22, 0.4, D * 0.66, { color: 0x1d1d1f, trim: 0xf2c218 }).position.y = 0.43;
        return;
      case 'E6':
        propBrandBox(pg, -0.62, 0, 1.4, 0.62, D * 0.6, 0x9bd22b, brandTex('RYOBI', '#9bd22b', '#16171b', { sub: 'RECIP SAW' }));
        propDrill(pg, 0.45, 0.15, 0x9bd22b, 0x16171b, -0.4);
        propDrill(pg, 1.02, -0.15, 0xc41230, 0x16171b, 0.5);
        return;
      default:
        if (slot?.kind === 'shelf_open') openShelf(pg, key);
        else genericShelf(pg, key, slot, clear);
    }
  }

  // ================================================================ OMEGA CASE
  const OM = { W: 6.0, D: 2.5, H: 6.33, benchTop: 3.01, hutchFloor: 3.72, rowH: 0.62, lidLen: 3.3 };
  const omega = { group: null, lidPivot: null, lidAngle: -1.95, hutchStrip: null, benchStrip: null, benchBuilt: false, powerBuilt: false };
  const omegaColX = (c) => -2.18 + c * 1.453;
  const omegaRowBase = (r) => OM.hutchFloor + 0.03 + (3 - r) * OM.rowH;
  // Lower-LEFT: red charger (x = -2.56) + 3×4 MK battery rack (x = -1.85 .. -0.35); Lower-RIGHT: blue tote + FedEx crate.
  const BAT_SHELF_Y = [2.25, 1.66, 1.07, 0.48];
  const BAT_RACK = { x0: -1.85, x1: -0.35, cols: 3, pitch: 0.5 };
  const batColX = (c) => BAT_RACK.x0 + BAT_RACK.pitch * (clamp(c, 0, BAT_RACK.cols - 1) + 0.5);
  const PWR_X = -2.56, CARGO_X = [0.78, 2.20];
  const blueTapeTex = (text) => ctex('btape:' + text, 256, 72, (g, w, h) => {
    g.fillStyle = '#1f5fd0'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.08)'; for (let x = 0; x < w; x += 6) g.fillRect(x, 0, 2, h);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    fitFont(g, text, w - 20, 44, 400, MARKER); g.fillText(text, w / 2, h / 2 + 2);
  });
  {
    const fr = fixtureRecs.get('OMEGA-CASE');
    const g = fr.group; omega.group = g;
    const { W, D, H } = OM;
    contactShadow(g, W + 0.7, D + 0.7, 0.55);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) caster(g, sx * (W / 2 - 0.35), sz * (D / 2 - 0.35), 0.17);
    box(g, W, 0.12, D, P.caseBlack, 0, 0.41, 0);
    for (const sx of [-1, 1]) box(g, 0.07, H - 0.35, D, P.caseBlack, sx * (W / 2 - 0.035), 0.35 + (H - 0.35) / 2, 0);
    box(g, W, H - 0.35, 0.06, P.caseBlack, 0, 0.35 + (H - 0.35) / 2, -D / 2 + 0.03);
    box(g, W, 0.08, D, P.caseBlack, 0, H - 0.04, 0);
    // brushed aluminum corner extrusions + ball corners
    const e = 0.08, y0 = 0.35, y1 = H, ym = (y0 + y1) / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, e, y1 - y0, e, P.alu, sx * W / 2, ym, sz * D / 2);
    for (const yy of [y0, y1]) for (const sz of [-1, 1]) box(g, W, e, e, P.alu, 0, yy, sz * D / 2);
    for (const yy of [y0, y1]) for (const sx of [-1, 1]) box(g, e, e, D, P.alu, sx * W / 2, yy, 0);
    const ball = cachedGeo('ball', () => new THREE.SphereGeometry(0.075, 14, 10));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const yy of [y0, y1]) mesh(g, ball, P.chrome, sx * W / 2, yy, sz * D / 2);
    // recessed steel side handles
    for (const sx of [-1, 1]) {
      box(g, 0.03, 0.42, 0.62, P.steelDark, sx * (W / 2 + 0.02), 4.9, 0);
      cyl(g, 0.025, 0.42, P.chrome, sx * (W / 2 + 0.05), 4.82, 0, 'z', 10);
      box(g, 0.03, 0.42, 0.62, P.steelDark, sx * (W / 2 + 0.02), 1.4, 0.3);
      cyl(g, 0.025, 0.42, P.chrome, sx * (W / 2 + 0.05), 1.32, 0.3, 'z', 10);
    }
    labelPlane(g, TX.stencil(), 2.2, 1.375, -W / 2 - 0.045, 3.0, -0.1, -Math.PI / 2);
    // lower cabinet: centre divider | LEFT charger + 3×4 MK battery rack | RIGHT cargo bay + tool-bag shelf
    box(g, 0.05, 2.38, D - 0.1, P.caseBlack, 0, 0.47 + 1.19, 0);
    const rackCx = (BAT_RACK.x0 + BAT_RACK.x1) / 2, rackW = BAT_RACK.x1 - BAT_RACK.x0;
    for (const y of BAT_SHELF_Y) box(g, rackW + 0.06, 0.04, D - 0.12, P.steelDark, rackCx, y, 0);
    for (let c = 0; c <= BAT_RACK.cols; c++) {
      const x = BAT_RACK.x0 + c * BAT_RACK.pitch;
      box(g, 0.04, 2.36, 0.05, P.steelDark, x, 0.47 + 1.18, D / 2 - 0.12);
      box(g, 0.04, 2.36, 0.05, P.steelDark, x, 0.47 + 1.18, -D / 2 + 0.14);
      for (const y of BAT_SHELF_Y) box(g, 0.02, 0.16, 0.7, P.steelDark, x, y + 0.1, 0.78);
    }
    // row tape labels on each shelf lip + charger bus behind the batteries
    BAT_SHELF_Y.forEach((y, i) => labelPlane(g, blueTapeTex(`ROW ${i + 1}`), 0.36, 0.1, BAT_RACK.x0 + 0.24, y - 0.06, D / 2 - 0.04));
    box(g, rackW, 0.1, 0.1, P.black, rackCx, 2.6, -1.05);
    for (const y of BAT_SHELF_Y) cyl(g, 0.016, rackW - 0.1, P.sbRed, rackCx, y + 0.2, -0.95, 'x', 6);
    // white Energizer charger box riding on the top battery shelf (behind row 1)
    propBrandBox(g, rackCx, -0.62, 0.95, 0.3, 0.55, P.corrWhite, brandTex('Energizer', '#f3f1ea', '#111111', { sub: 'SMART CHARGER' }), { y: BAT_SHELF_Y[0] + 0.02 });
    // right-hand tool-bag shelf above the cargo bay
    box(g, 2.86, 0.05, D - 0.1, P.caseBlack, 1.48, 1.65, 0);
    propTote(g, 1.5, 0, 1.6, 0.55, 1.6, 0x343a40, 'TOOL BAGS', 'omega-toolbags').position.y = 1.68;
    // hutch
    box(g, W - 0.14, 0.05, 1.1, P.caseBlack, 0, OM.hutchFloor - 0.025, -0.68);
    for (let k = 1; k < 4; k++) box(g, W - 0.14, 0.03, 0.04, P.alu, 0, OM.hutchFloor + k * OM.rowH, -0.15);
    for (const x of [-1.453, 0, 1.453]) box(g, 0.03, 2.5, 1.1, P.aluDark, x - 0.0, OM.hutchFloor + 1.25, -0.68);
    // back-wall multi-outlet power strip
    const strip = box(g, 3.2, 0.13, 0.08, P.black, -0.6, 3.32, -1.16);
    labelPlane(g, TX.outlets(), 3.2, 0.13, -0.6, 3.32, -1.115);
    void strip;
    cyl(g, 0.02, 0.6, P.black, 1.1, 3.32, -1.16, 'x', 6);
    // canopy LED wash under hutch
    box(g, W - 0.3, 0.02, 0.05, M({ color: 0x000000, emissive: 0xfff1d6, emissiveIntensity: 1.6 }), 0, OM.hutchFloor - 0.06, -0.3);
    // flip-up canopy lid
    const pivot = new THREE.Group(); pivot.position.set(0, H, D / 2 + 0.05); g.add(pivot); omega.lidPivot = pivot;
    box(pivot, W + 0.04, OM.lidLen, 0.09, P.caseBlack, 0, -OM.lidLen / 2, 0.045);
    for (const sx of [-1, 1]) box(pivot, 0.08, OM.lidLen, 0.12, P.alu, sx * (W / 2 + 0.02), -OM.lidLen / 2, 0.045);
    box(pivot, W + 0.2, 0.08, 0.12, P.alu, 0, -OM.lidLen, 0.045);
    box(pivot, W + 0.2, 0.06, 0.12, P.alu, 0, 0, 0.045);
    for (const sx of [-1, 1]) { box(pivot, 0.5, 0.3, 0.03, P.steelDark, sx * 1.8, -OM.lidLen * 0.7, 0.105); cyl(pivot, 0.025, 0.4, P.chrome, sx * 1.8, -OM.lidLen * 0.72, 0.13, 'x', 10); }
    box(pivot, W - 0.6, 0.03, 0.02, M({ color: 0x000000, emissive: 0xfff4e0, emissiveIntensity: 1.4 }), 0, -OM.lidLen + 0.25, -0.01);
    pivot.rotation.x = omega.lidAngle;
    // WLED rails
    omega.hutchStrip = makeStrip(g, 5.7, 48, 0, OM.hutchFloor - 0.07, -0.1);
    omega.benchStrip = makeStrip(g, 5.7, 48, 0, 2.8, D / 2 + 0.03);
  }

  function buildBench(parent) {
    const top = box(parent, OM.W - 0.14, 0.16, OM.D - 0.08, P.maple, 0, 0, 0);
    void top;
    // ---- LEFT (x = -2.2): two dark-gray 15 lb hex dumbbells + small pit keypad (matches walkthrough photos)
    const hexMat = C(0x3a3d42, 0.7, 0.15);
    [[-2.3, -0.32, 0.12], [-2.18, 0.12, -0.08]].forEach(([x, z, ry]) => {
      const db = new THREE.Group(); db.position.set(x, 0.08 + 0.13, z); db.rotation.y = ry; parent.add(db);
      cyl(db, 0.03, 0.5, P.chrome, 0, 0, 0, 'x', 10);
      for (const sx of [-1, 1]) {
        const head = cyl(db, 0.13, 0.15, hexMat, sx * 0.215, 0, 0, 'x', 6);
        head.rotation.x = Math.PI / 6;
        cyl(db, 0.05, 0.02, P.aluDark, sx * 0.3, 0, 0, 'x', 10);
      }
      labelPlane(db, ctex('lb15', 96, 48, (g, w, h) => { g.fillStyle = '#3a3d42'; g.fillRect(0, 0, w, h); g.fillStyle = '#e5e7eb'; g.font = `900 30px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('15 LB', w / 2, h / 2 + 1); }), 0.12, 0.06, -0.215, 0, 0.116);
    });
    const kp = new THREE.Group(); kp.position.set(-1.62, 0.08, 0.62); kp.rotation.y = 0.15; parent.add(kp);
    rbox(kp, 0.34, 0.045, 0.44, P.plasticDark, 0, 0.022, 0, 0.012);
    const kpTop = mesh(kp, planeGeo(0.3, 0.4), M({ map: ctex('keypad', 96, 128, (g, w, h) => {
      g.fillStyle = '#1b1e24'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#0e7490'; g.fillRect(8, 8, w - 16, 18);
      const keys = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '0', '.', '↵'];
      g.font = `700 14px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      keys.forEach((k, i) => { const cx = 18 + (i % 3) * 30, cy = 42 + Math.floor(i / 3) * 22; g.fillStyle = '#3a404a'; rr(g, cx - 12, cy - 9, 24, 18, 3); g.fill(); g.fillStyle = '#e5e7eb'; g.fillText(k, cx, cy + 1); });
    }), roughness: 0.55 }), 0, 0.046, 0);
    kpTop.rotation.x = -Math.PI / 2;

    // ---- Base Station Computer inserted on the RIGHT side of the Omega Case bench ----
    const desk = new THREE.Group();
    desk.position.set(1.72, 0.08, 0);
    parent.add(desk);

    // Soft slate desk mat
    rbox(desk, 1.88, 0.016, 0.78, P.steelDark, 0.06, 0.008, 0.62, 0.01);

    // Monitor stand (brushed aluminum base + angled neck) sitting clear in front of hutch
    rbox(desk, 0.56, 0.03, 0.36, P.alu, 0, 0.015, 0.14, 0.012);
    const neck = box(desk, 0.14, 0.34, 0.06, P.aluDark, 0, 0.18, 0.08);
    neck.rotation.x = 0.14;

    // Widescreen monitor panel facing +Z
    const mon = new THREE.Group();
    mon.position.set(0, 0.62, 0.14);
    mon.rotation.x = -0.08;
    desk.add(mon);
    rbox(mon, 1.54, 0.90, 0.065, P.black, 0, 0, 0, 0.025);
    box(mon, 1.48, 0.04, 0.01, P.steelDark, 0, -0.43, 0.032);
    labelPlane(mon, TX.screen(), 1.44, 0.80, 0, 0.015, 0.036, 0, { emissive: BLUEPRINT ? 0.85 : 1.15 });

    // Compact mechanical keyboard (with procedural keycap rows)
    const kb = new THREE.Group();
    kb.position.set(-0.18, 0.04, 0.68);
    kb.rotation.x = 0.09;
    desk.add(kb);
    rbox(kb, 1.06, 0.042, 0.36, P.plasticDark, 0, 0, 0, 0.012);
    const kbTop = mesh(kb, planeGeo(1.00, 0.32), M({ map: TX.keyboard(), roughness: 0.55 }), 0, 0.023, 0);
    kbTop.rotation.x = -Math.PI / 2;

    // Wireless mouse + scroll wheel on right side of keyboard
    const mouse = new THREE.Group();
    mouse.position.set(0.64, 0.04, 0.70);
    mouse.rotation.y = -0.08;
    desk.add(mouse);
    rbox(mouse, 0.17, 0.052, 0.27, P.plasticDark, 0, 0, 0, 0.024);
    rbox(mouse, 0.15, 0.02, 0.11, P.aluDark, 0, 0.024, -0.06, 0.01);
    cyl(mouse, 0.015, 0.03, P.tagBlue, 0, 0.032, -0.05, 'x', 10);
  }
  function buildPacks(parent, h) {
    const blocks = [[0.8, 0], [0.7, 0.85], [0.55, 1.6]];
    const scale = h / 2.3;
    blocks.forEach(([bh, y], i) => {
      const yy = (y + bh / 2) * scale - h / 2;
      rbox(parent, 0.66, bh * scale - 0.04, 1.55, P.mRed, 0, yy, 0, 0.04);
      box(parent, 0.68, 0.05, 1.57, P.black, 0, yy + (bh * scale) / 2 - 0.08, 0);
      for (const sx of [-1, 1]) box(parent, 0.05, 0.12, 0.08, P.black, sx * 0.2, yy + (bh * scale) / 2 - 0.15, 0.79);
      if (i === 2) for (let k = 0; k < 4; k++) mesh(parent, cachedGeo('led', () => new THREE.SphereGeometry(0.022, 8, 6)), M({ color: 0x000000, emissive: 0x34ff6a, emissiveIntensity: 2 }), -0.18 + k * 0.12, yy, 0.79);
    });
  }
  function buildOrganizer(parent, slot, bw, bh, bd, isTub) {
    if (isTub) {
      box(parent, bw, bh, bd, P.clear, 0, 0, 0).userData.noShadow = true;
      rbox(parent, bw + 0.04, 0.05, bd + 0.04, P.binBlue, 0, bh / 2, 0, 0.02);
      const r = rng('tub-' + slot.id);
      const cc = catColor(slot.category);
      for (let i = 0; i < 5; i++) box(parent, 0.18 + r() * 0.15, 0.12 + r() * 0.15, 0.2 + r() * 0.2, M({ color: i % 2 ? cc : 0x9ca3af, roughness: 0.5, metalness: i % 2 ? 0 : 0.6 }), -bw / 2 + 0.2 + r() * (bw - 0.4), -bh / 2 + 0.12, -bd / 2 + 0.2 + r() * (bd - 0.4));
    } else {
      rbox(parent, bw, bh * 0.82, bd, P.plasticDark, 0, -bh * 0.09, 0, 0.03);
      rbox(parent, bw + 0.02, bh * 0.2, bd + 0.02, P.smoke, 0, bh * 0.4, 0, 0.03);
      for (const sx of [-1, 1]) box(parent, 0.12, 0.08, 0.04, P.yellow, sx * bw * 0.32, bh * 0.28, bd / 2 + 0.01);
      box(parent, 0.3, 0.05, 0.05, P.black, 0, bh * 0.3, bd / 2 + 0.02);
    }
    return labelPlane(parent, TX.boxLabel(slot.id, slot.label || slot.title || slot.id, catHex(slot.category)), 0.62, 0.186, -0.24, isTub ? -0.02 : -0.06, bd / 2 + 0.03);
  }
  function makeGhost(parent, pos, size, id) {
    const gg = new THREE.Group(); gg.position.copy(pos); parent.add(gg);
    const lineMat = new THREE.LineDashedMaterial({ color: COL.ghost, dashSize: 0.09, gapSize: 0.06, transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
    const lines = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(size.x, size.y, size.z)), lineMat);
    lines.computeLineDistances(); gg.add(lines);
    const fillMat = new THREE.MeshBasicMaterial({ color: COL.ghost, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const f = new THREE.Mesh(boxGeo(size.x, size.y, size.z), fillMat); f.userData.noShadow = true; gg.add(f);
    const labMat = new THREE.MeshBasicMaterial({ map: TX.ghostLabel(id), transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const lab = new THREE.Mesh(planeGeo(0.8, 0.2), labMat); lab.position.set(0, 0, size.z / 2 + 0.02); lab.userData.noShadow = true; gg.add(lab);
    gg.visible = false;
    return { group: gg, mats: [lineMat, fillMat, labMat], base: [0.95, 0.07, 0.95], op: 0, target: 0 };
  }

  // ================================================================ KENNEDY ROLLING TOOL CHESTS
  const KEN = { W: 2.4, D: 1.5, top: 3.72, bottom: 0.5, bodyTop: 3.9 };
  const kennedy = {};
  for (const [id, tag, n] of [['KENNEDY-1', 'K1 · ELECTRICAL / CONTROLS', 5], ['KENNEDY-2', 'K2 · MECHANICAL', 6]]) {
    const fr = fixtureRecs.get(id);
    const g = fr.group;
    contactShadow(g, KEN.W + 0.6, KEN.D + 0.6, 0.5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) caster(g, sx * 0.95, sz * 0.5, 0.17, sz > 0);
    rbox(g, KEN.W, KEN.bodyTop - 0.38, KEN.D, P.kBlue, 0, 0.38 + (KEN.bodyTop - 0.38) / 2, 0, 0.05);
    box(g, KEN.W + 0.01, 0.03, KEN.D + 0.01, P.black, 0, 2.95, 0);
    for (const sx of [-1, 1]) {
      cyl(g, 0.03, 0.9, P.chrome, sx * (KEN.W / 2 + 0.1), 3.4, 0, 'z', 10);
      for (const sz of [-1, 1]) box(g, 0.12, 0.05, 0.05, P.chrome, sx * (KEN.W / 2 + 0.05), 3.4, sz * 0.42);
    }
    labelPlane(g, TX.plate(tag, '#0b1f4d', '#e5eefc'), 2.0, 0.14, 0, 3.81, KEN.D / 2 + 0.035);
    // open-top compartment + hinged lid with sticker decals
    box(g, KEN.W - 0.2, 0.02, KEN.D - 0.2, P.foam, 0, KEN.bodyTop - 0.01, 0);
    const lid = new THREE.Group(); lid.position.set(0, KEN.bodyTop, -KEN.D / 2); lid.rotation.x = -1.78; g.add(lid);
    rbox(lid, KEN.W, 0.16, 1.42, P.kBlue, 0, 0.08, 0.71, 0.04);
    const st = (kind, w, h, x, z, rot) => { const p = labelPlane(lid, TX.sticker(kind), w, h, x, -0.004, z); p.rotation.set(Math.PI / 2, 0, rot); return p; };
    st('ctr', 0.72, 0.36, -0.55, 0.45, 0.06);
    st('rev', 0.62, 0.31, 0.45, 0.78, -0.08);
    st('team', 0.5, 0.25, -0.35, 1.08, 0.12);
    kennedy[id] = { group: g, n, strip: makeStrip(g, 2.2, 24, 0, KEN.bodyTop + 0.02, KEN.D / 2 - 0.03), drawers: new Map() };
  }
  function buildDrawer(parent, hh, slot, key) {
    rbox(parent, KEN.W - 0.18, hh - 0.05, 0.05, P.kBlue, 0, 0, KEN.D / 2 + 0.015, 0.015);
    cyl(parent, 0.026, KEN.W - 0.5, P.chrome, 0, hh / 2 - 0.1, KEN.D / 2 + 0.085, 'x', 10);
    for (const sx of [-1, 1]) box(parent, 0.05, 0.05, 0.07, P.alu, sx * (KEN.W / 2 - 0.27), hh / 2 - 0.1, KEN.D / 2 + 0.055);
    const th = hh * 0.7;
    box(parent, KEN.W - 0.28, th, KEN.D - 0.15, P.steelDark, 0, -hh / 2 + th / 2 + 0.03, -0.02);
    const foamTex = TX.canvasTex(512, 320, (gg, w, h) => drawFoam(gg, w, h, slot?.tools, key));
    const foam = mesh(parent, planeGeo(KEN.W - 0.34, KEN.D - 0.22), M({ map: foamTex, roughness: 0.95 }), 0, -hh / 2 + th + 0.032, -0.02);
    foam.rotation.x = -Math.PI / 2; foam.userData.noShadow = true;
    if (slot) labelPlane(parent, TX.boxLabel(slot.id, slot.label || slot.id, catHex(slot.category)), 0.5, 0.15, -0.72, -0.02, KEN.D / 2 + 0.045);
    return foam;
  }
  const toolsKey = (slot) => JSON.stringify((slot?.tools || []).map((t) => [t.id, t.present !== false]));

  // ================================================================ OVERHEAD CANTILEVER STOCK RACK (13 ft: 4 black uprights + orange arms)
  const STOCK_Y = [5.6, 6.3, 7.0];
  const STOCK_POSTS = [-5.8, -1.9, 1.9, 5.8];
  const STOCK_LEN = 12.2;
  const stock = { strips: [] };
  {
    const g = fixtureRecs.get('OVERHEAD-STOCK').group;
    for (const x of STOCK_POSTS) {
      box(g, 0.16, 2.3, 0.12, P.black, x, 6.5, -0.62);
      for (const y of [5.45, 7.55]) box(g, 0.34, 0.3, 0.03, P.steelDark, x, y, -0.7);
      for (const y of STOCK_Y) {
        const arm = box(g, 0.09, 0.09, 1.22, P.orange, x, y, 0.0);
        arm.rotation.x = -0.05;
        box(g, 0.09, 0.14, 0.05, P.orange, x, y + 0.07, 0.6);
        box(g, 0.16, 0.16, 0.04, P.orange, x, y - 0.02, -0.55);
      }
    }
    STOCK_Y.forEach((y) => stock.strips.push(makeStrip(g, STOCK_LEN, 96, 0, y - 0.075, 0.64)));
  }
  function buildStockTier(parent, idx) {
    const r = rng('stock' + idx);
    if (idx === 0) {
      // STK-1: full 12.2 ft aluminum 2×1 / 1×1 box tube + perforated MAXTube
      for (let i = 0; i < 14; i++) {
        const tall = i % 3 === 0 ? 0.083 : 0.167;
        const m = i % 5 === 4 ? P.aluDark : P.alu;
        box(parent, STOCK_LEN - r() * 0.4, tall, 0.083, m, (r() - 0.5) * 0.25, 0.05 + tall / 2 + (i >= 9 ? 0.17 : 0), -0.48 + (i % 9) * 0.11);
      }
    } else if (idx === 1) {
      // STK-2: 1/2" hex & ThunderHex shaft, orange PVC pipe, gaff + blue tape rolls hanging on the arm tips
      for (let i = 0; i < 14; i++) {
        const hex = i % 2 === 0;
        cyl(parent, hex ? 0.042 : 0.03, 7.5 + r() * 3.5, hex ? P.chrome : P.aluDark, (r() - 0.5) * 2.5, 0.09 + (i >= 9 ? 0.08 : 0), -0.45 + (i % 9) * 0.1, 'x', hex ? 6 : 12);
      }
      const pvc = C(0xf26b1d, 0.45);
      for (let i = 0; i < 3; i++) cyl(parent, 0.07, 9.5 + i * 0.8, pvc, 0.3 - i * 0.4, 0.13, 0.36 + (i - 1) * 0.15, 'x', 14);
      const rollGeo = cachedGeo('taperoll', () => new THREE.TorusGeometry(0.12, 0.05, 8, 20));
      STOCK_POSTS.forEach((x, i) => {
        const roll = mesh(parent, rollGeo, i % 2 ? C(0x1d4ed8, 0.6) : C(0x16171b, 0.75), x, -0.08, 0.5);
        roll.rotation.y = 0.05;
      });
    } else {
      // STK-3: plywood shelf decks with long 2×4 / 1×4 lumber and sheet goods
      box(parent, STOCK_LEN + 0.2, 0.04, 1.08, P.ply, 0, 0.065, 0);
      for (let i = 0; i < 3; i++) box(parent, STOCK_LEN - 0.6 - r() * 1.5, 0.125, 0.29, P.wood, (r() - 0.5) * 0.6, 0.15 + (i === 2 ? 0.125 : 0), -0.35 + i * 0.3 - (i === 2 ? 0.3 : 0));
      box(parent, 7.8, 0.025, 1.0, P.poly, -2.0, 0.1, 0.05).userData.noShadow = true;
      box(parent, 4.0, 0.06, 0.9, P.ply, 3.6, 0.12, 0.08);
    }
  }

  // ================================================================ ROLLING HARDWARE CART (+ black 2-tier mini wire rack on top)
  // Tier 0 = mini rack on the cart top (3.15..4.15); tier 1 = middle bins (1.35..3.1); tier 2 = lower bins (0.45..1.3).
  const CART_TIERS = [{ y: 3.15, h: 1.05 }, { y: 1.35, h: 1.75 }, { y: 0.45, h: 0.85 }];
  const cart = { strips: [] };
  {
    const g = fixtureRecs.get('HW-CART').group;
    contactShadow(g, 3.3, 2.0, 0.5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      caster(g, sx * 1.2, sz * 0.55, 0.14, sz > 0);
      box(g, 0.08, 2.95, 0.08, P.steelDark, sx * 1.36, 0.3 + 1.475, sz * 0.7);
    }
    for (const y of [3.15, 2.25, 1.35, 0.45]) {
      box(g, 2.8, 0.05, 1.5, P.steelDark, 0, y - 0.025, 0);
      box(g, 2.8, 0.1, 0.03, P.steelDark, 0, y + 0.03, 0.75);
    }
    cyl(g, 0.035, 1.3, P.chrome, 1.62, 3.0, 0, 'z', 10);
    for (const sz of [-1, 1]) cyl(g, 0.03, 0.26, P.chrome, 1.5, 3.0, sz * 0.6, 'x', 8);
    // black 2-tier mini wire rack riding on the cart top
    const mx = 1.18, mz = 0.6;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, 0.025, 1.0, P.black, sx * mx, 3.15 + 0.5, sz * mz, 'y', 8);
    for (const y of [3.2, 3.68, 4.13]) {
      const w = mesh(g, planeGeo(mx * 2, mz * 2), P.blackWire, 0, y, 0);
      w.rotation.x = -Math.PI / 2; w.userData.noShadow = true;
      for (const sz of [-1, 1]) box(g, mx * 2 + 0.04, 0.04, 0.02, P.black, 0, y, sz * mz);
      for (const sx of [-1, 1]) box(g, 0.02, 0.04, mz * 2, P.black, sx * mx, y, 0);
    }
    CART_TIERS.forEach((t) => cart.strips.push(makeStrip(g, 2.5, 26, 0, t.y - 0.09, 0.78)));
  }
  function cartBinRow(parent, y, a, b, labels = []) {
    for (let c = 0; c < 6; c++) {
      const x = -1.1 + c * 0.44;
      box(parent, 0.42, 0.38, 0.95, c % 2 ? a : b, x, y, 0.2);
      box(parent, 0.34, 0.14, 0.02, P.black, x, y + 0.08, 0.68);
      box(parent, 0.18, 0.06, 0.01, P.white, x, y - 0.08, 0.68);
      if (labels[c]) labelPlane(parent, TX.tape(labels[c]), 0.38, 0.09, x, y + 0.06, 0.695);
    }
  }
  function buildCartTier(parent, idx) {
    if (idx === 0) {
      // mini rack: lower deck yellow/beige bins, upper deck yellow bins + blue UNSORTED bin
      for (let c = 0; c < 5; c++) propAkroBin(parent, -0.92 + c * 0.46, 0.05, 0.42, 0.36, 0.9, c % 2 ? 0xd9ccaa : 0xf2c218, { y: 0.06 });
      labelPlane(parent, TX.tape('AIR CYLINDERS - COMPACT'), 0.8, 0.12, -0.7, 0.3, 0.52);
      labelPlane(parent, TX.tape('WING NUTS'), 0.4, 0.1, 0.46, 0.3, 0.52);
      for (let c = 0; c < 2; c++) propAkroBin(parent, -0.92 + c * 0.46, 0.05, 0.42, 0.34, 0.9, 0xf2c218, { y: 0.54 });
      propAkroBin(parent, 0.55, 0.0, 1.05, 0.38, 1.0, 0x2f6fd6, { y: 0.54 });
      labelPlane(parent, TX.tape('UNSORTED'), 0.6, 0.13, 0.55, 0.74, 0.52);
    } else if (idx === 1) {
      cartBinRow(parent, 0.2, P.yellow, P.green, ['M3', '', 'M4', '', 'M5', '']);
      cartBinRow(parent, 1.1, P.binBlue, P.beige, ['#10-32', '', '1/4-20', '', '#8-32', '']);
    } else {
      cartBinRow(parent, 0.2, P.beige, P.yellow, ['WASHERS', '', 'NYLOCK', '', '', '']);
      cartBinRow(parent, 0.61, P.green, P.binBlue);
    }
  }

  // ================================================================ TWIN HUSKY DOUBLE-DOOR CABINETS (+ tarps, soccer ball, cone)
  const HSK = { W: 2.7, H: 5.6, D: 1.6, y0: 0.1, cabX: [-1.4, 1.4] };
  const husky = { doors: [], angles: [0, 0], strips: [], built: new Set() };
  {
    const g = fixtureRecs.get('HUSKY').group;
    const { W, H, D, y0 } = HSK;
    contactShadow(g, 6.0, 2.1, 0.55);
    HSK.cabX.forEach((cx, ci) => {
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(g, 0.14, y0, 0.14, P.black, cx + sx * (W / 2 - 0.12), y0 / 2, sz * (D / 2 - 0.12));
      box(g, W, H, 0.05, P.husky, cx, y0 + H / 2, -D / 2 + 0.025);
      for (const sx of [-1, 1]) box(g, 0.05, H, D, P.husky, cx + sx * (W / 2 - 0.025), y0 + H / 2, 0);
      box(g, W, 0.06, D, P.husky, cx, y0 + H - 0.03, 0);
      box(g, W, 0.06, D, P.husky, cx, y0 + 0.03, 0);
      for (const y of [1.5, 2.9, 4.3]) box(g, W - 0.1, 0.04, D - 0.15, P.steelDark, cx, y, -0.03);
      // header panel with the HUSKY badge above the doors
      box(g, W, 0.44, 0.04, P.husky, cx, y0 + H - 0.24, D / 2);
      labelPlane(g, TX.plate('HUSKY', '#0d0d0f', '#ff6a13'), 0.8, 0.2, cx, y0 + H - 0.24, D / 2 + 0.025);
      const dh = H - 0.56, dw = W / 2 - 0.02;
      for (const side of [-1, 1]) {
        const hinge = new THREE.Group(); hinge.position.set(cx + side * (W / 2 - 0.01), 0, D / 2 + 0.02); g.add(hinge);
        box(hinge, dw, dh, 0.04, P.husky, -side * dw / 2, y0 + 0.08 + dh / 2, 0);
        const hx = -side * (dw - 0.12);
        cyl(hinge, 0.022, 0.8, P.chrome, hx, y0 + dh * 0.55, 0.07, 'y', 10);
        for (const dy of [-0.32, 0.32]) box(hinge, 0.04, 0.04, 0.06, P.chrome, hx, y0 + dh * 0.55 + dy, 0.045);
        for (let k = 0; k < 4; k++) box(hinge, dw * 0.6, 0.02, 0.01, P.steelDark, -side * dw / 2, y0 + 0.5 + k * 0.08, 0.025);
        husky.doors.push({ hinge, side, cab: ci });
      }
      husky.strips.push(makeStrip(g, 2.4, 24, cx, y0 + H + 0.04, D / 2 + 0.02));
    });
    const topY = y0 + H;
    // left cabinet top: folded blue & green tarps
    box(g, 1.7, 0.24, 1.15, C(0x1e5fd8, 0.85), -1.5, topY + 0.12, 0.05).rotation.y = 0.04;
    box(g, 1.4, 0.18, 0.95, C(0x2f7d32, 0.85), -1.45, topY + 0.24 + 0.09, 0.0).rotation.y = -0.06;
    // right cabinet top: white soccer ball + orange safety cone
    const ball = mesh(g, cachedGeo('soccer', () => new THREE.SphereGeometry(0.36, 24, 16)), M({ map: ctex('soccer', 256, 128, (gg, w, h) => {
      gg.fillStyle = '#f5f5f2'; gg.fillRect(0, 0, w, h);
      gg.fillStyle = '#16171b';
      for (let i = 0; i < 12; i++) { const cx = (i % 6) * 44 + (i < 6 ? 10 : 32), cy = i < 6 ? 36 : 92; gg.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2 - Math.PI / 2; gg.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); } gg.closePath(); gg.fill(); }
    }), roughness: 0.5 }), 0.7, topY + 0.36, 0.2);
    ball.rotation.set(0.4, 0.8, 0);
    const cone = new THREE.Group(); cone.position.set(1.85, topY, 0.05); cone.rotation.y = 0.3; g.add(cone);
    box(cone, 0.78, 0.06, 0.78, P.black, 0, 0.03, 0);
    cyl(cone, 0.06, 1.0, P.cone, 0, 0.56, 0, 'y', 24, 0.3);
    cyl(cone, 0.165, 0.16, P.white, 0, 0.62, 0, 'y', 24, 0.205);
  }
  function huskyContents(parent, ci) {
    const r = rng('husky-' + ci);
    const shelves = [HSK.y0 + 0.06, 1.52, 2.92, 4.32];
    shelves.forEach((y, si) => {
      let x = -1.15;
      while (x < 1.0) {
        const w = 0.35 + r() * 0.45;
        const k = r();
        if (ci === 0 && k < 0.4) {
          // paint / chemical cans & spray cans
          const n = 2 + Math.floor(r() * 2);
          for (let i = 0; i < n; i++) cyl(parent, 0.11, 0.38, C([0xc0c4c8, 0xdc2626, 0x2563eb, 0xf59e0b][(i + si) % 4], 0.4, 0.5), x + 0.12 + i * 0.24, y + 0.19, 0.1 - (i % 2) * 0.3, 'y', 14);
        } else if (ci === 1 && k < 0.45) {
          // CNC tooling: gray endmill cases & collet trays
          box(parent, w, 0.18, 0.9, C(0x4b5563, 0.45), x + w / 2, y + 0.09, -0.05);
          box(parent, w * 0.9, 0.04, 0.8, C(0x1f2937, 0.5), x + w / 2, y + 0.2, -0.05);
        } else {
          propCorrBox(parent, x + w / 2, -0.1, w - 0.06, 0.35 + r() * 0.55, 1.0, '', { white: r() < 0.4, y, ry: (r() - 0.5) * 0.1 });
        }
        x += w + 0.04;
      }
    });
  }

  // ================================================================ REAL CORRIDOR FIXTURES (verified from the walkthrough)
  // Each fixture registers tiers: { pos, size, build(pg), strip, seg }. build() draws in fixture-local coordinates;
  // a slot wraps its tier in an interactive record, and any tier without a slot is drawn statically by finishReal().
  const REAL = {};
  function defineReal(fid, tiers) { REAL[fid] = { tiers, built: new Set() }; }
  function bumperTex(bg) {
    return ctex('bumper:' + bg, 512, 128, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < h; y += 5) g.fillRect(0, y, w, 1);
      g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `900 96px ${SANS}`; g.fillText('1351', w / 2, h / 2 + 4);
    });
  }
  function parthenonTex() {
    return ctex('parthenon', 512, 256, (g, w, h) => {
      g.fillStyle = '#121316'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#14b8a6';
      g.beginPath(); g.moveTo(40, 78); g.lineTo(w / 2, 22); g.lineTo(w - 40, 78); g.closePath(); g.fill();
      g.fillRect(48, 84, w - 96, 14);
      for (let i = 0; i < 8; i++) g.fillRect(64 + i * 52, 106, 22, 104);
      g.fillRect(40, 214, w - 80, 16);
      g.fillStyle = '#121316'; g.font = `900 30px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TKO 1351', w / 2, 60);
    });
  }
  function propBumper(parent, len, bg, x, y, z, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
    const fab = C(new THREE.Color(bg).getHex(), 0.88);
    box(g, len, 0.42, 0.06, P.ply, 0, 0.21, -0.09);
    box(g, len, 0.42, 0.18, fab, 0, 0.21, 0.03);
    for (const yy of [0.11, 0.31]) cyl(g, 0.1, len - 0.02, fab, 0, yy, 0.05, 'x', 12);
    labelPlane(g, bumperTex(bg), Math.min(len * 0.55, 1.1), 0.27, 0, 0.21, 0.152);
    return g;
  }
  // Swerve competition robot / bare testbot. Origin = floor centre of the frame; +Z = intake side.
  function robotBase(parent, x, y, z, { W = 1.85, D = 1.6, bumper = '#1d4ed8', parthenon = false, intake = true, plates = true, elevH = 1.6, ry = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const mx = sx * (W / 2 - 0.25), mz = sz * (D / 2 - 0.25);
      cyl(g, 0.16, 0.12, P.rubber, mx, 0.16, mz, 'x', 18);
      box(g, 0.34, 0.18, 0.34, P.black, mx, 0.42, mz);
      cyl(g, 0.07, 0.24, P.aluDark, mx, 0.63, mz, 'y', 12);
      cyl(g, 0.07, 0.04, C(0xf97316, 0.45), mx, 0.77, mz, 'y', 12);
    }
    for (const sz of [-1, 1]) box(g, W, 0.167, 0.083, P.alu, 0, 0.36, sz * (D / 2 - 0.04));
    for (const sx of [-1, 1]) box(g, 0.083, 0.167, D, P.alu, sx * (W / 2 - 0.04), 0.36, 0);
    box(g, 0.083, 0.167, D - 0.1, P.alu, 0, 0.36, 0);
    box(g, W - 0.1, 0.02, D - 0.1, P.poly, 0, 0.28, 0).userData.noShadow = true;
    box(g, 0.45, 0.12, 0.3, C(0xf97316, 0.45), 0.42, 0.5, -0.3); // REV PDH
    box(g, 0.3, 0.06, 0.25, C(0xd7dbe0, 0.4, 0.3), 0.42, 0.47, 0.22); // roboRIO
    box(g, 0.12, 0.08, 0.2, P.white, -0.5, 0.48, 0.45); // radio
    if (plates) {
      box(g, 0.27, 0.42, 0.6, P.black, -0.4, 0.66, -0.3); // MK battery
      for (const sx of [-1, 1]) {
        const px = sx * (W / 2 - 0.02);
        box(g, 0.04, 0.85, D - 0.35, parthenon ? C(0x121316, 0.5) : P.aluDark, px, 0.88, 0);
        if (parthenon) labelPlane(g, parthenonTex(), D - 0.4, 0.78, px + sx * 0.025, 0.88, 0, sx * Math.PI / 2);
        if (parthenon) for (const dz of [-1, 1]) box(g, 0.05, 0.3, 0.3, P.teal, px, 0.58, dz * (D / 2 - 0.3));
      }
    }
    // elevator: twin aluminum uprights + carriage
    for (const sx of [-1, 1]) box(g, 0.083, elevH, 0.167, P.alu, sx * 0.38, 0.44 + elevH / 2, -0.35);
    box(g, 0.86, 0.083, 0.167, P.alu, 0, 0.44 + elevH, -0.35);
    box(g, 0.7, 0.24, 0.28, P.aluDark, 0, 0.44 + elevH * 0.6, -0.18);
    cyl(g, 0.06, 0.64, C(0x16a34a, 0.6), 0, 0.44 + elevH * 0.6 - 0.05, 0.02, 'x', 12);
    if (intake) {
      for (const sx of [-1, 1]) box(g, 0.05, 0.36, 0.5, P.aluDark, sx * (W / 2 - 0.12), 0.42, D / 2 + 0.2);
      for (const [yy, col] of [[0.3, 0xf97316], [0.55, 0x16a34a]]) cyl(g, 0.07, W - 0.3, C(col, 0.6), 0, yy, D / 2 + 0.36, 'x', 14);
    }
    if (bumper) {
      const bm = 0.24;
      propBumper(g, W + 2 * bm, bumper, 0, 0.1, D / 2 + bm / 2 - 0.03, 0);
      propBumper(g, W + 2 * bm, bumper, 0, 0.1, -(D / 2 + bm / 2 - 0.03), Math.PI);
      for (const sx of [-1, 1]) propBumper(g, D, bumper, sx * (W / 2 + bm / 2 - 0.03), 0.1, 0, sx * Math.PI / 2);
    }
    return g;
  }
  function floorBattery(parent, x, z, ry = 0) {
    const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = ry; parent.add(b);
    box(b, 0.27, 0.42, 0.6, P.black, 0, 0.21, 0);
    box(b, 0.28, 0.04, 0.61, P.plasticDark, 0, 0.44, 0);
    labelPlane(b, TX.battery('BAT-XX'), 0.23, 0.36, 0, 0.2, 0.302);
    box(b, 0.11, 0.07, 0.13, P.sbRed, 0, 0.49, 0.18);
    return b;
  }
  function buildDrivetrain(parent, x, z) {
    // bare 6-wheel aluminum west-coast drivetrain with white wheels, CIM gearboxes & a clear parts tub on top
    const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
    const W = 2.1, D = 1.9;
    for (const sx of [-1, 1]) {
      for (const dx of [-0.09, 0.09]) box(g, 0.083, 0.167, D, P.alu, sx * (W / 2 - 0.2) + dx, 0.32, 0);
      for (const wz of [-0.65, 0, 0.65]) {
        cyl(g, 0.2, 0.12, C(0xf1f1ec, 0.6), sx * (W / 2 - 0.2), 0.2, wz, 'x', 20);
        cyl(g, 0.06, 0.13, P.aluDark, sx * (W / 2 - 0.2), 0.2, wz, 'x', 10);
      }
      box(g, 0.04, 0.42, 0.55, P.alu, sx * (W / 2 - 0.38), 0.38, 0);
      for (const cz of [-0.14, 0.14]) {
        cyl(g, 0.083, 0.42, C(0xb8bec6, 0.35, 0.7), sx * (W / 2 - 0.6), 0.42, cz, 'x', 16);
        cyl(g, 0.085, 0.05, P.black, sx * (W / 2 - 0.82), 0.42, cz, 'x', 16);
      }
    }
    for (const dz of [-1, 0, 1]) box(g, W - 0.4, 0.083, 0.167, P.alu, 0, 0.32, dz * (D / 2 - 0.08));
    box(g, W - 0.5, 0.02, D - 0.2, P.poly, 0, 0.26, 0).userData.noShadow = true;
    propClearTub(g, 0, -0.05, 1.15, 0.5, 0.85, 0x9fb3c8, 'floor2').position.y = 0.42;
    return g;
  }
  function blackRack(g, w, d, posts, ys) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      cyl(g, 0.045, posts, P.black, sx * (w / 2 - 0.05), posts / 2 + 0.03, sz * (d / 2 - 0.05), 'y', 10);
      cyl(g, 0.06, 0.05, P.rubber, sx * (w / 2 - 0.05), 0.025, sz * (d / 2 - 0.05), 'y', 10);
    }
    for (const y of ys) {
      const wm = mesh(g, planeGeo(w - 0.1, d - 0.1), P.blackWire, 0, y, 0);
      wm.rotation.x = -Math.PI / 2; wm.userData.noShadow = true;
      for (const sz of [-1, 1]) box(g, w - 0.06, 0.06, 0.025, P.black, 0, y - 0.012, sz * (d / 2 - 0.04));
      for (const sx of [-1, 1]) box(g, 0.025, 0.05, d - 0.1, P.black, sx * (w / 2 - 0.05), y - 0.012, 0);
    }
  }
  // Quick-Grip style bar clamp lying flat on a shelf (jaws toward +Z)
  function propClamp(parent, x, y, z, len = 1.2, ry = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(-Math.PI / 2, ry, 0, 'YXZ'); parent.add(g);
    box(g, len, 0.05, 0.03, P.chrome, 0, 0, 0);
    box(g, 0.1, 0.24, 0.07, C(0xf97316, 0.45), -len / 2 + 0.05, -0.1, 0);
    box(g, 0.1, 0.24, 0.07, C(0xf97316, 0.45), len * 0.1, -0.1, 0);
    box(g, 0.08, 0.3, 0.06, P.black, len * 0.1 + 0.1, -0.2, 0);
    return g;
  }

  // ---------------------------------------------------------------- ENTRY-RACK: black 4-tier wire rack
  const ENT_Y = [0.45, 1.95, 3.45, 4.95];
  {
    const fr = fixtureRecs.get('ENTRY-RACK');
    const g = fr.group;
    contactShadow(g, 3.6, 2.0, 0.45);
    blackRack(g, 3.2, 1.6, 5.0, ENT_Y);
    const sTop = makeStrip(g, 2.6, 26, 0, ENT_Y[3] - 0.08, 0.8);
    const sMid = makeStrip(g, 2.6, 26, 0, ENT_Y[2] - 0.08, 0.8);
    const sBot = makeStrip(g, 2.6, 26, 0, ENT_Y[0] - 0.08, 0.8);
    defineReal('ENTRY-RACK', [
      { pos: new V3(0, 5.88, 0), size: new V3(3.1, 1.8, 1.55), strip: sTop, build(pg) {
        propBrandBox(pg, -0.72, 0, 1.25, 0.58, 1.15, 0x1d4ed8, brandTex('GLUE GUNS', '#1d4ed8', '#ffffff'), { y: ENT_Y[3] + 0.02 });
        box(pg, 1.25, 0.32, 1.05, C(0x1e5fd8, 0.85), 0.7, ENT_Y[3] + 0.18, 0).rotation.y = 0.05;
        box(pg, 1.2, 0.02, 0.9, C(0x1748b0, 0.85), 0.7, ENT_Y[3] + 0.2, 0.06);
        // extension cords coiled on the wall hook rail above
        const coil = cachedGeo('coil', () => new THREE.TorusGeometry(0.3, 0.035, 8, 28));
        [[-0.9, 0xf97316], [-0.25, 0xfacc15], [0.4, 0x16171b], [1.0, 0x2563eb]].forEach(([cx, col], i) => {
          for (let k = 0; k < 3; k++) mesh(pg, coil, C(col, 0.55), cx + k * 0.03, 6.35 - k * 0.04 - (i % 2) * 0.1, -0.78 + k * 0.03);
        });
      } },
      { pos: new V3(0, 3.42, 0), size: new V3(3.1, 2.9, 1.55), strip: sMid, build(pg) {
        const y2 = ENT_Y[2] + 0.02, y1 = ENT_Y[1] + 0.02;
        propCorrBox(pg, -0.9, 0, 0.9, 0.5, 1.0, 'WORK GLOVES', { y: y2 });
        for (let i = 0; i < 4; i++) box(pg, 0.32, 0.05, 0.5, C([0x9ca3af, 0x1d4ed8, 0x16171b, 0xf2c218][i], 0.9), 0.05 + (i % 2) * 0.36, y2 + 0.03 + Math.floor(i / 2) * 0.05, -0.1 + (i % 2) * 0.15).rotation.y = i * 0.3;
        for (let i = 0; i < 3; i++) propClamp(pg, 0.95, y2 + 0.05 + i * 0.075, -0.35 + i * 0.12, 1.0, 0.08 * i);
        propAkroBins(pg, -0.85, -0.1, 0x2563eb).position.y = y1;
        propCorrBox(pg, 0.2, 0, 0.8, 0.55, 1.1, 'BENCH HDWR', { white: false, y: y1 });
        for (let i = 0; i < 2; i++) propClamp(pg, 1.05, y1 + 0.05 + i * 0.075, -0.2 + i * 0.15, 0.85, -0.1 * i);
      } },
      { pos: new V3(0, 0.98, 0.25), size: new V3(3.1, 1.92, 2.1), strip: sBot, build(pg) {
        const yb = ENT_Y[0] + 0.02;
        propCase(pg, -0.6, 0, 1.4, 0.5, 1.0, { color: 0x0f9e9a, trim: 0x16171b, tex: brandTex('makita', '#0f9e9a', '#ffffff', { italic: true }) }).position.y = yb;
        propCorrBox(pg, 0.85, -0.1, 0.9, 0.42, 1.0, '', { white: false, y: yb });
        // folded black rolling utility cart tucked under the bottom shelf
        box(pg, 2.2, 0.08, 1.15, P.black, -0.1, 0.2, -0.05);
        box(pg, 2.0, 0.06, 0.06, P.black, -0.1, 0.27, 0.5);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(pg, 0.08, 0.06, P.rubber, -0.1 + sx * 0.9, 0.08, -0.05 + sz * 0.45, 'x', 12);
        // red 1351 bumpers leaning against the rack front
        propBumper(pg, 2.5, '#c81e1e', -0.1, 0.03, 0.98, 0).rotation.x = -0.18;
        propBumper(pg, 2.2, '#c81e1e', 0.05, 0.04, 1.2, 0).rotation.x = -0.28;
      } },
    ]);
  }

  // ---------------------------------------------------------------- SAFETY-CLEAN: welding helmets, muffs, brooms, wet-floor sign, Milwaukee vac
  {
    const g = fixtureRecs.get('SAFETY-CLEAN').group;
    contactShadow(g, 3.6, 1.6, 0.35);
    box(g, 3.4, 0.36, 0.06, P.ply, 0, 5.0, -0.86);
    for (let i = 0; i < 8; i++) cyl(g, 0.03, 0.26, P.wood, -1.5 + i * 0.43, 4.9, -0.72, 'z', 8);
    const strip = makeStrip(g, 3.2, 32, 0, 5.22, -0.82);
    defineReal('SAFETY-CLEAN', [
      { pos: new V3(0, 2.9, -0.1), size: new V3(3.5, 5.8, 1.3), strip, build(pg) {
        // three welding helmets on pegs
        [-1.5, -1.07, -0.64].forEach((x, i) => {
          const h = mesh(pg, cachedGeo('helmet', () => new THREE.SphereGeometry(0.5, 18, 14)), C(i === 1 ? 0x3a3d42 : 0x16171b, 0.55), x, 4.55, -0.62);
          h.scale.set(0.5, 0.6, 0.42);
          box(pg, 0.26, 0.12, 0.02, C(0x0e4a3a, 0.15, 0.4), x, 4.6, -0.42);
        });
        // red ear muffs
        for (const dx of [-0.11, 0.11]) cyl(pg, 0.09, 0.07, P.red, -0.21 + dx, 4.62, -0.66, 'x', 14);
        const band = mesh(pg, cachedGeo('muffband', () => new THREE.TorusGeometry(0.12, 0.018, 6, 16, Math.PI)), P.black, -0.21, 4.66, -0.66);
        void band;
        // brooms & dustpan leaning on the wall
        [1.35, 1.6].forEach((x, i) => {
          const b = new THREE.Group(); b.position.set(x, 0, -0.55); b.rotation.x = -0.07; b.rotation.z = (i - 0.5) * 0.06; pg.add(b);
          cyl(b, 0.03, 4.4, i ? C(0x2563eb, 0.5) : P.wood, 0, 2.35, 0, 'y', 8);
          box(b, 0.85, 0.12, 0.16, C(0x2b2f35, 0.6), 0, 0.15, 0);
          box(b, 0.8, 0.12, 0.13, C(i ? 0xdc2626 : 0x6b4f2a, 0.9), 0, 0.05, 0);
        });
        const pan = new THREE.Group(); pan.position.set(1.1, 0, -0.6); pan.rotation.x = -0.05; pg.add(pan);
        box(pan, 0.8, 0.06, 0.04, C(0x16171b, 0.5), 0, 0.03, 0.2);
        box(pan, 0.8, 0.7, 0.03, C(0x16171b, 0.5), 0, 0.38, 0);
        cyl(pan, 0.025, 2.6, C(0x16171b, 0.5), 0, 2.0, -0.02, 'y', 8);
        // yellow CAUTION WET FLOOR A-frame sign
        const sign = new THREE.Group(); sign.position.set(0.82, 0, 0.18); pg.add(sign);
        const sTex = brandTex('CAUTION', '#facc15', '#111111', { sub: 'WET FLOOR' });
        for (const s of [-1, 1]) {
          const leaf = new THREE.Group(); leaf.position.set(0, 2.0, 0); leaf.rotation.x = s * 0.2; sign.add(leaf);
          box(leaf, 0.95, 2.0, 0.03, C(0xfacc15, 0.45), 0, -1.0, 0);
          labelPlane(leaf, sTex, 0.85, 0.3, 0, -0.5, -s * 0.018, s > 0 ? Math.PI : 0);
        }
        // red/black Milwaukee M18 shop vac
        const vac = new THREE.Group(); vac.position.set(-0.8, 0, -0.15); pg.add(vac);
        for (let k = 0; k < 4; k++) caster(vac, Math.cos(k * Math.PI / 2) * 0.32, Math.sin(k * Math.PI / 2) * 0.32, 0.08, false);
        cyl(vac, 0.42, 1.1, P.mRed, 0, 0.25 + 0.55, 0, 'y', 28, 0.38);
        cyl(vac, 0.45, 0.32, P.black, 0, 1.51, 0, 'y', 28);
        box(vac, 0.3, 0.22, 0.42, C(0xc41230, 0.45), 0, 1.78, 0);
        box(vac, 0.26, 0.2, 0.28, P.black, 0, 1.6, 0.36);
        labelPlane(vac, brandTex('MILWAUKEE', '#c41230', '#ffffff', { sub: 'M18 FUEL' }), 0.55, 0.18, 0, 0.95, 0.412);
        const hose = mesh(vac, cachedGeo('vachose', () => new THREE.TorusGeometry(0.32, 0.06, 8, 22)), P.black, 0.25, 1.1, 0.3);
        hose.rotation.y = 0.8;
        // gray toolbox
        const tb = new THREE.Group(); tb.position.set(0.2, 0, -0.42); pg.add(tb);
        rbox(tb, 1.0, 0.48, 0.5, C(0x6b7280, 0.45, 0.3), 0, 0.24, 0, 0.03);
        box(tb, 1.02, 0.04, 0.52, C(0x374151, 0.5), 0, 0.4, 0);
        cyl(tb, 0.025, 0.6, P.black, 0, 0.58, 0, 'x', 8);
      } },
    ]);
  }

  // ---------------------------------------------------------------- SHOP-PRESS: orange H-frame hydraulic press + bottle jack
  {
    const g = fixtureRecs.get('SHOP-PRESS').group;
    contactShadow(g, 2.4, 1.9, 0.45);
    const strip = makeStrip(g, 1.6, 16, 0, 5.08, 0.22);
    defineReal('SHOP-PRESS', [
      { pos: new V3(0, 2.7, 0), size: new V3(2.0, 5.4, 1.6), strip, build(pg) {
        const O = P.pressOrange;
        for (const sx of [-1, 1]) {
          box(pg, 0.24, 0.16, 1.5, O, sx * 0.85, 0.08, 0);
          for (const dz of [-0.12, 0.12]) box(pg, 0.16, 5.1, 0.08, O, sx * 0.85, 2.65, dz);
          for (let k = 0; k < 9; k++) box(pg, 0.06, 0.06, 0.25, P.black, sx * 0.85, 1.0 + k * 0.35, 0);
          cyl(pg, 0.035, 0.4, P.chrome, sx * 0.85, 2.15, 0, 'z', 10);
        }
        box(pg, 1.9, 0.34, 0.36, O, 0, 5.22, 0);
        for (const dz of [-0.13, 0.13]) box(pg, 1.82, 0.28, 0.08, O, 0, 2.0, dz);
        for (const sx of [-1, 1]) box(pg, 0.45, 0.08, 0.36, P.steelDark, sx * 0.3, 2.18, 0);
        // inverted bottle jack + ram + pump handle + gauge
        cyl(pg, 0.15, 0.7, C(0x16171b, 0.45), 0, 4.68, 0, 'y', 18);
        cyl(pg, 0.2, 0.08, C(0xc41230, 0.45), 0, 5.01, 0, 'y', 18);
        cyl(pg, 0.07, 0.5, P.chrome, 0, 4.08, 0, 'y', 14);
        box(pg, 0.2, 0.1, 0.2, P.steelDark, 0, 3.8, 0);
        const handle = cyl(pg, 0.025, 1.2, P.chrome, 0.35, 4.55, 0.35, 'x', 8); handle.rotation.y = -0.6;
        cyl(pg, 0.09, 0.04, P.white, -0.2, 4.75, 0.17, 'z', 18);
        // black steel jack frame on the floor
        const jf = new THREE.Group(); jf.position.set(0, 0, 0.35); pg.add(jf);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(jf, 0.07, 0.75, 0.07, P.black, sx * 0.35, 0.375, sz * 0.25);
        for (const y of [0.05, 0.72]) { box(jf, 0.77, 0.07, 0.07, P.black, 0, y, 0.25); box(jf, 0.77, 0.07, 0.07, P.black, 0, y, -0.25); }
        box(jf, 0.5, 0.06, 0.5, P.steelDark, 0, 0.78, 0);
      } },
    ]);
  }

  // ---------------------------------------------------------------- AIR-STATION: copper manifold, yellow hose, compressor, bucket, ladder
  {
    const g = fixtureRecs.get('AIR-STATION').group;
    contactShadow(g, 3.6, 2.0, 0.4);
    const strip = makeStrip(g, 3.0, 30, 0, 4.32, -0.98);
    defineReal('AIR-STATION', [
      { pos: new V3(0, 2.2, -0.1), size: new V3(3.3, 4.4, 1.8), build(pg) {
        const wz = -1.02;
        cyl(pg, 0.04, 3.0, P.copper, 0, 4.1, wz, 'x', 10);
        for (const x of [-0.9, 0.7]) {
          cyl(pg, 0.04, 1.8, P.copper, x, 3.2, wz, 'y', 10);
          box(pg, 0.14, 0.14, 0.14, P.brass, x, 3.0, wz + 0.02);
          box(pg, 0.3, 0.05, 0.05, C(0xdc2626, 0.5), x + 0.12, 3.06, wz + 0.1);
          cyl(pg, 0.05, 0.15, P.brass, x, 2.25, wz + 0.02, 'y', 10);
        }
        for (const x of [-1.4, 1.4]) box(pg, 0.08, 0.08, 0.1, C(0x9ca3af, 0.4, 0.5), x, 4.1, wz + 0.02);
        // coiled yellow air hose hanging on a hook
        const coil = cachedGeo('aircoil', () => new THREE.TorusGeometry(0.36, 0.03, 8, 30));
        for (let k = 0; k < 5; k++) mesh(pg, coil, C(0xfacc15, 0.5), 0.72 + k * 0.012, 2.45 - k * 0.025, wz + 0.08 + k * 0.035).rotation.y = (k - 2) * 0.05;
        // gray dual-gauge portable compressor
        const cp = new THREE.Group(); cp.position.set(-0.15, 0, 0.15); pg.add(cp);
        for (const sx of [-1, 1]) cyl(cp, 0.14, 0.08, P.rubber, sx * 0.48, 0.14, 0.28, 'x', 14);
        cyl(cp, 0.36, 1.2, C(0x8a9099, 0.4, 0.5), 0, 0.5, 0, 'x', 24);
        box(cp, 0.75, 0.42, 0.55, C(0x6b7280, 0.45, 0.3), 0.05, 1.05, 0);
        for (const dx of [-0.16, 0.16]) { cyl(cp, 0.09, 0.04, P.white, dx, 0.98, 0.3, 'z', 18); cyl(cp, 0.1, 0.03, P.chrome, dx, 0.98, 0.28, 'z', 18); }
        cyl(cp, 0.03, 0.7, P.black, 0.05, 1.42, 0, 'x', 8);
        // white 5-gallon bucket
        const bk = new THREE.Group(); bk.position.set(1.05, 0, 0.25); pg.add(bk);
        cyl(bk, 0.5, 1.2, P.white, 0, 0.6, 0, 'y', 24, 0.43);
        mesh(bk, cachedGeo('bucketHandle', () => new THREE.TorusGeometry(0.48, 0.012, 6, 24, Math.PI)), P.chrome, 0, 1.2, 0);
        // folded silver aluminum step ladder leaning on the wall
        const ld = new THREE.Group(); ld.position.set(-1.35, 0, -0.55); ld.rotation.x = -0.08; pg.add(ld);
        for (const sx of [-1, 1]) box(ld, 0.07, 4.0, 0.16, P.alu, sx * 0.3, 2.0, 0);
        for (let k = 0; k < 4; k++) box(ld, 0.6, 0.06, 0.22, P.aluDark, 0, 0.9 + k * 0.85, 0.02);
        box(ld, 0.72, 0.1, 0.3, C(0xf97316, 0.5), 0, 4.0, 0);
      }, strip },
    ]);
  }

  // ---------------------------------------------------------------- LUMBER-RACK: 2×4 framed table + cubbies + vertical sheet slots
  const LMB = { W: 7.4, D: 2.5, deckY: 3.3, split: 1.0 };
  {
    const g = fixtureRecs.get('LUMBER-RACK').group;
    const { W, D, deckY, split } = LMB;
    contactShadow(g, W + 0.5, D + 0.5, 0.45);
    for (const x of [-W / 2 + 0.07, -2.4, -1.2, 0.0, split, W / 2 - 0.07]) for (const sz of [-1, 1]) box(g, 0.125, deckY, 0.29, P.wood, x, deckY / 2, sz * (D / 2 - 0.15));
    box(g, W, 0.06, D, P.ply, 0, deckY + 0.03, 0);
    for (const sz of [-1, 1]) box(g, W, 0.29, 0.125, P.wood, 0, deckY - 0.15, sz * (D / 2 - 0.06));
    const cubW = split + W / 2;
    for (const y of [0.3, 1.75]) box(g, cubW, 0.05, D - 0.1, P.ply, -W / 2 + cubW / 2, y, 0);
    for (const x of [-2.4, -1.2, 0.0]) box(g, 0.05, deckY - 0.35, D - 0.2, P.ply, x, 0.3 + (deckY - 0.35) / 2, 0);
    box(g, W / 2 - split, 0.29, D - 0.1, P.wood, (split + W / 2) / 2, 0.15, 0);
    for (let k = 0; k < 5; k++) box(g, 0.04, 0.2, D - 0.2, P.wood, split + 0.35 + k * 0.48, 0.4, 0);
    const strip = makeStrip(g, W - 0.4, 64, 0, deckY - 0.04, D / 2 + 0.02);
    const xs0 = -W / 2, xs1 = W / 2;
    defineReal('LUMBER-RACK', [
      { pos: new V3(0, deckY + 0.6, 0), size: new V3(W - 0.1, 1.15, D - 0.1), strip, build(pg) {
        const y = deckY + 0.06;
        for (let i = 0; i < 3; i++) propCorrBox(pg, -2.6, 0.3, 0.9, 0.28, 0.7, i === 2 ? '13 VERSABLOCKS' : '', { y: y + i * 0.29, ry: (i - 1) * 0.05 });
        propCase(pg, -0.8, -0.3, 1.5, 0.42, 1.0, { color: 0x1b1c20 }).position.y = y;
        // wood prototypes / jigs
        const r = rng('lmb-top');
        for (let i = 0; i < 5; i++) box(pg, 0.4 + r() * 0.7, 0.1 + r() * 0.35, 0.3 + r() * 0.5, i % 2 ? P.ply : P.wood, 0.7 + i * 0.55, y + 0.1, (r() - 0.5) * 1.2).rotation.y = (r() - 0.5) * 0.8;
        box(pg, 1.6, 0.06, 0.9, P.ply, 2.6, y + 0.03, 0.2).rotation.y = 0.1;
      } },
      { pos: new V3(xs0 + (split - xs0) / 2, 1.78, 0), size: new V3(split - xs0 - 0.1, 2.9, D - 0.1), strip, seg: [xs0, split], build(pg) {
        const r = rng('lmb-tube');
        const cubbies = [-W / 2 + 0.07, -2.4, -1.2, 0.0, split];
        for (let c = 0; c < 4; c++) for (const [y0, hMax] of [[0.33, 1.35], [1.78, 1.45]]) {
          const x0 = cubbies[c] + 0.1, x1 = cubbies[c + 1] - 0.1;
          let x = x0, row = 0, yy = y0;
          for (let n = 0; n < 22; n++) {
            const big = r() < 0.5, tw = big ? 0.167 : 0.083, th = big ? 0.083 : 0.083;
            if (x + tw > x1) { x = x0; row++; yy += 0.1; if (yy > y0 + hMax * (0.35 + r() * 0.4)) break; }
            const delrin = (c + row + n) % 7 === 0;
            box(pg, tw, th, 1.3 + r() * 0.9, delrin ? P.white : (n % 6 === 5 ? P.aluDark : P.alu), x + tw / 2, yy + th / 2, D / 2 - 0.95 + r() * 0.2);
            x += tw + 0.012;
          }
        }
      } },
      { pos: new V3((split + xs1) / 2, 1.7, 0), size: new V3(xs1 - split - 0.1, 3.2, D - 0.1), strip, seg: [split, xs1], build(pg) {
        const r = rng('lmb-sheet');
        for (let k = 0; k < 9; k++) {
          const x = split + 0.25 + k * 0.26;
          const ply = k % 3 === 2;
          const h = 2.3 + r() * 0.6;
          const s = box(pg, ply ? 0.06 : 0.03, h, D - 0.5 - r() * 0.3, ply ? P.ply : C(k % 2 ? 0x1a1b1e : 0x2a2c30, 0.35), x, 0.3 + h / 2, -0.05);
          s.rotation.z = (r() - 0.5) * 0.06;
        }
        // orange pipe clamps hanging on the front corner post
        for (let i = 0; i < 3; i++) {
          const pc = new THREE.Group(); pc.position.set(W / 2 - 0.07 - i * 0.13, 0, D / 2 + 0.06); pg.add(pc);
          cyl(pc, 0.035, 2.6, P.black, 0, 1.6, 0, 'y', 8);
          box(pc, 0.12, 0.3, 0.1, C(0xf97316, 0.45), 0, 2.85, 0);
          box(pc, 0.12, 0.26, 0.1, C(0xf97316, 0.45), 0, 0.5 + i * 0.25, 0);
        }
      } },
    ]);
  }

  // ---------------------------------------------------------------- ROBOT-BAY: pit cart w/ TKO 1351 comp robot (back half) + swerve testbot (front half)
  {
    const g = fixtureRecs.get('ROBOT-BAY').group;
    contactShadow(g, 5.8, 2.9, 0.4);
    const strip = makeStrip(g, 5.0, 48, 0, 0.06, 1.26);
    defineReal('ROBOT-BAY', [
      { pos: new V3(1.35, 1.58, 0.0), size: new V3(2.6, 3.15, 2.5), strip, seg: [0.1, 2.7], build(pg) {
        const c = new THREE.Group(); c.position.set(1.35, 0, 0.15); pg.add(c);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          caster(c, sx * 0.95, sz * 0.85, 0.15, sz > 0);
          box(c, 0.1, 1.2, 0.1, P.black, sx * 1.05, 0.35 + 0.6, sz * 0.95);
          box(c, 0.03, 0.3, 0.3, P.teal, sx * 1.11, 1.3, sz * 0.8);
        }
        for (const y of [0.5, 1.48]) box(c, 2.25, 0.06, 2.05, P.black, 0, y, 0);
        for (const sz of [-1, 1]) box(c, 2.25, 0.1, 0.06, P.teal, 0, 1.42, sz * 1.02);
        // fold-out laptop tray on the aisle face
        box(c, 0.9, 0.04, 0.6, P.black, 0.45, 1.55, 1.45);
        box(c, 0.06, 0.06, 0.45, P.steelDark, 0.45, 1.5, 1.15);
        box(c, 0.62, 0.03, 0.42, P.plasticDark, 0.45, 1.59, 1.47);
        const lid = box(c, 0.62, 0.42, 0.02, P.plasticDark, 0.45, 1.8, 1.24); lid.rotation.x = -0.25;
        labelPlane(c, TX.screen(), 0.56, 0.36, 0.45, 1.8, 1.255, 0, { emissive: BLUEPRINT ? 0.6 : 0.9 }).rotation.x = -0.25;
        robotBase(c, 0, 1.5, -0.1, { bumper: '#1d4ed8', parthenon: true, intake: false, elevH: 1.05 });
        // brown WCP boxes stacked behind the cart
        for (let i = 0; i < 3; i++) propBrandBox(pg, 0.6 + i * 0.7, -1.15, 0.66, 0.5, 0.42, P.cardboard, brandTex('WCP', '#c9a26b', '#16171b'), { y: i === 2 ? 0.5 : 0, ry: (i - 1) * 0.05 });
      } },
      { pos: new V3(-1.35, 1.6, 0.0), size: new V3(2.6, 3.2, 2.4), strip, seg: [-2.7, -0.1], build(pg) {
        robotBase(pg, -1.35, 0, 0.05, { bumper: null, intake: false, plates: false, elevH: 2.7, W: 2.0, D: 1.9 });
      } },
    ]);
  }

  // ---------------------------------------------------------------- SAW-STAND: rolling steel stand + horizontal metal bandsaw + handscrew clamps
  {
    const g = fixtureRecs.get('SAW-STAND').group;
    contactShadow(g, 2.8, 2.3, 0.45);
    const strip = makeStrip(g, 2.0, 20, 0, 1.86, 0.9);
    defineReal('SAW-STAND', [
      { pos: new V3(0, 2.25, 0), size: new V3(2.4, 4.5, 1.9), strip, build(pg) {
        const gray = C(0x6b7280, 0.45, 0.4);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
          caster(pg, sx * 0.95, sz * 0.7, 0.13, sz > 0);
          box(pg, 0.09, 1.65, 0.09, gray, sx * 1.05, 0.3 + 0.82, sz * 0.8);
        }
        box(pg, 2.3, 0.08, 1.75, gray, 0, 1.98, 0);
        box(pg, 2.2, 0.05, 1.6, gray, 0, 0.55, 0);
        // horizontal metal-cutting bandsaw
        box(pg, 1.6, 0.2, 0.85, C(0x3f4a57, 0.45, 0.3), 0, 2.12, 0);
        box(pg, 0.5, 0.18, 0.3, P.steelDark, -0.2, 2.31, 0.25);
        cyl(pg, 0.02, 0.6, P.chrome, -0.2, 2.31, 0.45, 'z', 8);
        const bow = new THREE.Group(); bow.position.set(-0.75, 2.3, -0.25); bow.rotation.z = -0.22; pg.add(bow);
        box(bow, 1.6, 0.3, 0.16, C(0x3f4a57, 0.45, 0.3), 0.8, 0.28, 0);
        for (const bx of [0.15, 1.45]) cyl(bow, 0.3, 0.16, C(0x52606f, 0.45, 0.3), bx, 0.2, 0.06, 'z', 24);
        box(bow, 1.3, 0.04, 0.01, P.chrome, 0.8, -0.05, 0.12);
        cyl(bow, 0.14, 0.36, P.steelDark, -0.15, 0.45, -0.2, 'z', 16);
        box(pg, 0.12, 0.12, 0.05, P.red, 0.6, 2.3, 0.44);
        box(pg, 2.4, 0.2, 0.05, P.ply, 0, 3.98, -1.02);
        // wooden handscrew clamps hanging on the wall behind
        for (let i = 0; i < 4; i++) {
          const hc = new THREE.Group(); hc.position.set(-0.8 + i * 0.52, 3.9 - (i % 2) * 0.12, -0.97); pg.add(hc);
          for (const dx of [-0.07, 0.07]) box(hc, 0.11, 0.85, 0.11, P.wood, dx, -0.35, 0);
          for (const yy of [-0.2, -0.5]) { cyl(hc, 0.018, 0.42, P.steelDark, 0, yy, 0, 'x', 6); cyl(hc, 0.04, 0.14, P.wood, 0.27, yy, 0, 'x', 8); }
          cyl(hc, 0.02, 0.12, P.steelDark, 0, 0.12, 0.05, 'z', 6);
        }
      } },
    ]);
  }

  function buildRealSlot(s, fid, idx) {
    const R = REAL[fid];
    const fr = fixtureRecs.get(fid);
    if (!R || !fr) return buildGenericSlot(s);
    idx = clamp(Number.isFinite(idx) ? idx : 0, 0, R.tiers.length - 1);
    if (R.built.has(idx)) return buildGenericSlot(s);
    R.built.add(idx);
    const T = R.tiers[idx];
    const rec = makeRec(s, fr.group, T.pos, T.size);
    const pg = new THREE.Group(); pg.position.copy(T.pos).multiplyScalar(-1); rec.visual.add(pg);
    T.build(pg);
    addAccent(rec, Math.min(0.6, T.size.x * 0.3), 0.045, 0, -T.size.y / 2 + 0.06, T.size.z / 2 + 0.02);
    rec.strip = T.strip || null;
    rec.seg = T.seg && rec.strip ? stripSeg(rec.strip, T.seg[0], T.seg[1]) : null;
    rec.kindGroup = 'real';
    finalizeRec(rec);
  }
  function finishReal() {
    for (const [fid, R] of Object.entries(REAL)) {
      const fr = fixtureRecs.get(fid);
      if (!fr) continue;
      R.tiers.forEach((T, i) => { if (!R.built.has(i)) { const pg = new THREE.Group(); fr.group.add(pg); T.build(pg); } });
    }
  }
  // under-rack robot parking (FLOOR-1 / FLOOR-2) on L-RACK-BACK
  const floorBuilt = new Set();
  function buildFloorContents(pg, bay) {
    if (bay === 1) {
      robotBase(pg, -0.25, 0, 0.4, { bumper: '#1d4ed8', intake: true, elevH: 1.9 });
      floorBattery(pg, 1.2, 0.95, 0.05);
      floorBattery(pg, 1.2, 0.25, -0.05);
    } else {
      buildDrivetrain(pg, 0, 0.4);
    }
  }
  function buildRackFloor(s) {
    let bay = Number(s.bay);
    if (!(bay >= 1 && bay <= 2)) { const m = String(s.id).match(/(\d+)\s*$/); bay = m ? clamp(+m[1], 1, 2) : 1; }
    const g = bayGroups[bay];
    if (!g || floorBuilt.has(bay)) return buildGenericSlot(s);
    floorBuilt.add(bay);
    const H = bay === 1 ? 2.8 : 2.4;
    const pos = new V3(0, H / 2, 0.45);
    const rec = makeRec(s, g, pos, new V3(BAY_W - 0.1, H, 2.4));
    const pg = new THREE.Group(); pg.position.copy(pos).multiplyScalar(-1); rec.visual.add(pg);
    buildFloorContents(pg, bay);
    addAccent(rec, 0.6, 0.045, 0, -H / 2 + 0.05, 1.21);
    rec.strip = rackStrips[`E${bay}`] || null; rec.seg = null; rec.kindGroup = 'rack_floor';
    finalizeRec(rec);
  }

  // ================================================================ BASE STATION FLOOR MARKER (Front-Right of Omega Bench)
  const KIOSK_RING_LOCAL = new V3(1.72, 0.025, OM.D / 2 + 1.25);
  const kiosk = { ring: null, ring2: null };
  {
    const g = omega.group;
    const ringMat = new THREE.MeshBasicMaterial({ color: BLUEPRINT ? BP.ink : COL.select, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false, blending: GLOW_BLEND });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.72, 64), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.copy(KIOSK_RING_LOCAL); ring.userData.noShadow = true; g.add(ring);
    const ring2Mat = ringMat.clone(); if (BLUEPRINT) ring2Mat.color.set(BP.deep);
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(0.76, 0.80, 64), ring2Mat);
    ring2.rotation.x = -Math.PI / 2; ring2.position.copy(KIOSK_RING_LOCAL); ring2.userData.noShadow = true; g.add(ring2);
    const disk = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), new THREE.MeshBasicMaterial({ color: BLUEPRINT ? BP.ink : COL.select, transparent: true, opacity: 0.11, depthWrite: false, toneMapped: false, blending: THREE.NormalBlending }));
    disk.rotation.x = -Math.PI / 2; disk.position.copy(KIOSK_RING_LOCAL); disk.position.y = 0.02; g.add(disk);
    const yah = new THREE.Mesh(planeGeo(1.7, 0.53), new THREE.MeshBasicMaterial({ map: TX.youAreHere(), transparent: true, depthWrite: false, toneMapped: false }));
    yah.rotation.set(-Math.PI / 2, 0, 0); yah.position.set(KIOSK_RING_LOCAL.x, 0.03, KIOSK_RING_LOCAL.z + 1.02); g.add(yah);
    kiosk.ring = ring; kiosk.ring2 = ring2;
  }

  // ================================================================ SLOT CONSTRUCTION
  const zoneOf = (s) => s.zone || '';
  function rackKey(s) {
    let bay = Number(s.bay), shelf = s.shelf;
    if (!(bay >= 1 && bay <= 6) || !SHELVES.includes(shelf)) {
      const m = String(s.id).match(/([A-E])-?([1-6])\b/i);
      if (m) { shelf = m[1].toUpperCase(); bay = +m[2]; }
    }
    return bay >= 1 && bay <= 6 && SHELVES.includes(shelf) ? { bay, shelf } : null;
  }
  function gridIndex(s, re) { const m = String(s.id).match(re); return m ? m : null; }
  const builtShelves = new Set();
  const drawerSlotsBuilt = { 'KENNEDY-1': new Set(), 'KENNEDY-2': new Set() };
  const stockBuilt = new Set(), cartBuilt = new Set();

  // --- racks (group slots per shelf so multiple slots split the shelf width)
  const rackGroups = new Map();
  for (const s of slotList) {
    if (!s || !s.id) continue;
    const z = zoneOf(s);
    if (z === 'rack_floor' || s.kind === 'robot_floor') continue; // under-rack robot parking is built by buildRackFloor()
    if (z === 'rack_back' || z === 'rack_left' || s.fixtureId === 'L-RACK-BACK' || s.fixtureId === 'L-RACK-LEFT') {
      const k = rackKey(s);
      if (!k) continue;
      const key = `${k.shelf}${k.bay}`;
      if (!rackGroups.has(key)) rackGroups.set(key, { ...k, slots: [] });
      rackGroups.get(key).slots.push(s);
    }
  }
  for (const [key, grp] of rackGroups) {
    const g = bayGroups[grp.bay];
    if (!g) continue;
    builtShelves.add(key);
    const bd = bayDepthFor(grp.bay);
    const y = shelfYFor(grp.bay, grp.shelf), clear = shelfClearFor(grp.bay, grp.shelf);
    const n = grp.slots.length, segW = (BAY_W - 0.12) / n;
    grp.slots.forEach((s, i) => {
      const cx = -(BAY_W - 0.12) / 2 + segW * (i + 0.5);
      const rec = makeRec(s, g, new V3(cx, y + clear / 2, 0), new V3(segW, clear, bd - 0.08));
      const pg = new THREE.Group(); pg.position.set(0, -clear / 2, 0); rec.visual.add(pg);
      if (n === 1) fillShelfProps(pg, key, s, grp.shelf, grp.bay);
      else { const sub = new THREE.Group(); sub.scale.set(1 / n, 1, 1); pg.add(sub); fillShelfProps(sub, key + ':' + i, s, grp.shelf, grp.bay); }
      rec.strip = rackStrips[key];
      rec.seg = n === 1 ? null : stripSeg(rec.strip, cx - segW / 2, cx + segW / 2);
      rec.kindGroup = 'rack';
      addAccent(rec, Math.min(0.34, segW * 0.5), 0.04, (n === 1 ? -BAY_W / 2 + 0.42 - cx : 0), -clear / 2 - 0.115, bd / 2 + 0.012);
      finalizeRec(rec);
    });
  }
  for (const bay of Object.keys(bayGroups)) for (const sh of SHELVES) {
    const key = `${sh}${bay}`;
    if (builtShelves.has(key)) continue;
    const pg = new THREE.Group(); pg.position.set(0, shelfYFor(+bay, sh), 0); bayGroups[bay].add(pg);
    fillShelfProps(pg, key, null, sh, +bay);
  }

  // --- everything else
  const kenIdxCount = { 'KENNEDY-1': 0, 'KENNEDY-2': 0 };
  const huskySlots = slotList.filter((s) => s && s.id && (zoneOf(s) === 'husky' || s.fixtureId === 'HUSKY'));
  const cargoSlots = slotList.filter((s) => s && s.id && (zoneOf(s) === 'omega_lower' || s.kind === 'cargo'));
  const batSlots = slotList.filter((s) => s && s.id && (zoneOf(s) === 'omega_battery' || s.kind === 'battery'));
  for (const s of slotList) {
    if (!s || !s.id || recs.has(s.id)) continue;
    try { buildSlot(s); } catch (err) { console.warn('[scene-builder] slot build failed', s.id, err); }
  }
  function buildSlot(s) {
    const z = zoneOf(s);
    const fid = s.fixtureId;
    if (z === 'omega_upper' || s.kind === 'organizer' || (s.kind === 'tub' && fid === 'OMEGA-CASE')) return buildOmegaUpper(s);
    if (s.kind === 'power') return buildOmegaPower(s);
    if (s.kind === 'bench' || (z === 'omega_bench' && !omega.benchBuilt)) return buildOmegaBench(s);
    if (batSlots.includes(s)) return buildBatterySlot(s);
    if (cargoSlots.includes(s)) return buildCargo(s);
    if (z === 'kennedy_1' || z === 'kennedy_2' || fid === 'KENNEDY-1' || fid === 'KENNEDY-2') return buildKennedyDrawer(s, fid || (z === 'kennedy_1' ? 'KENNEDY-1' : 'KENNEDY-2'));
    if (z === 'stock_rack' || fid === 'OVERHEAD-STOCK') return buildStockSlot(s);
    if (z === 'hw_cart' || fid === 'HW-CART') return buildCartSlot(s);
    if (z === 'rack_floor' || (s.kind === 'robot_floor' && fid === 'L-RACK-BACK')) return buildRackFloor(s);
    if (z === 'entry_rack' || fid === 'ENTRY-RACK') return buildRealSlot(s, 'ENTRY-RACK', tierFrom(s, ['ENT-TOP', 'ENT-MID', 'ENT-BOT']));
    if (z === 'safety_wall' || fid === 'SAFETY-CLEAN') return buildRealSlot(s, 'SAFETY-CLEAN', 0);
    if (z === 'shop_press' || fid === 'SHOP-PRESS') return buildRealSlot(s, 'SHOP-PRESS', 0);
    if (z === 'air_station' || fid === 'AIR-STATION') return buildRealSlot(s, 'AIR-STATION', 0);
    if (z === 'lumber_rack' || fid === 'LUMBER-RACK') return buildRealSlot(s, 'LUMBER-RACK', tierFrom(s, ['LMB-TOP', 'LMB-TUBE', 'LMB-SHEET']));
    if (z === 'robot_bay' || fid === 'ROBOT-BAY') return buildRealSlot(s, 'ROBOT-BAY', tierFrom(s, ['ROB-CART', 'ROB-TEST']));
    if (z === 'saw_stand' || fid === 'SAW-STAND') return buildRealSlot(s, 'SAW-STAND', 0);
    if (huskySlots.includes(s)) return buildHuskySlot(s);
    return buildGenericSlot(s);
  }
  function buildOmegaUpper(s) {
    let col = Number.isInteger(s.col) ? s.col : null, row = Number.isInteger(s.row) ? s.row : null;
    const m = gridIndex(s, /MC-?(\d)([A-D])/i);
    if (col === null && m) col = +m[1] - 1;
    if (row === null && m) row = m[2].toUpperCase().charCodeAt(0) - 65;
    col = clamp(col ?? 0, 0, 3); row = clamp(row ?? 0, 0, 3);
    const isTub = s.kind === 'tub';
    const bw = 1.3, bh = isTub ? 0.5 : 0.42, bd = 0.95;
    const home = new V3(omegaColX(col), omegaRowBase(row) + bh / 2, -0.68);
    const rec = makeRec(s, omega.group, home, new V3(bw, bh, bd));
    const front = buildOrganizer(rec.visual, s, bw, bh, bd, isTub);
    if (s.caseProduct?.version === 1) {
      rec.frontLabel = front;
      rec.frontText = s.label || s.title || s.id;
    }
    addAccent(rec, 0.62, 0.035, -0.24, (isTub ? -0.02 : -0.06) - 0.12, bd / 2 + 0.031);
    rec.mover = { home: home.clone(), bench: home.clone(), from: home.clone(), to: home.clone(), p: 1, ghost: makeGhost(omega.group, home, new V3(bw, bh, bd), s.id), out: false };
    rec.strip = omega.hutchStrip; rec.seg = stripSeg(omega.hutchStrip, home.x - 0.68, home.x + 0.68);
    rec.kindGroup = 'omega';
    finalizeRec(rec);
  }
  function buildOmegaBench(s) {
    const rec = makeRec(s, omega.group, new V3(0, OM.benchTop - 0.08, 0), new V3(OM.W - 0.14, 0.18, OM.D - 0.08));
    buildBench(rec.visual);
    addAccent(rec, 0.8, 0.05, -2.2, -0.02, OM.D / 2 - 0.035);
    rec.strip = omega.benchStrip; rec.seg = null; omega.benchBuilt = true;
    finalizeRec(rec);
  }
  function buildOmegaPower(s) {
    const h = 2.3;
    const rec = makeRec(s, omega.group, new V3(PWR_X, 0.47 + h / 2 + 0.02, 0.35), new V3(0.72, h, 1.6));
    buildPacks(rec.visual, h);
    addAccent(rec, 0.4, 0.04, 0, -h / 2 + 0.06, 0.81);
    rec.strip = omega.benchStrip; rec.seg = stripSeg(omega.benchStrip, PWR_X - 0.4, PWR_X + 0.4); omega.powerBuilt = true;
    rec.kindGroup = 'omega';
    finalizeRec(rec);
  }
  function buildBatterySlot(s) {
    let idx = batSlots.indexOf(s);
    const m = gridIndex(s, /(\d+)\s*$/);
    if (m) idx = +m[1] - 1;
    const col = clamp(Number.isInteger(s.col) ? s.col : idx % BAT_RACK.cols, 0, BAT_RACK.cols - 1);
    const row = clamp(Number.isInteger(s.row) ? s.row : Math.floor(idx / BAT_RACK.cols), 0, BAT_SHELF_Y.length - 1);
    const BH = 0.52;
    const pos = new V3(batColX(col), BAT_SHELF_Y[row] + 0.02 + BH / 2, 0.75);
    const rec = makeRec(s, omega.group, pos, new V3(0.34, BH, 0.64), { pad: 0.04 });
    const v = rec.visual;
    box(v, 0.27, 0.42, 0.6, P.black, 0, -0.05, 0);
    box(v, 0.28, 0.04, 0.61, P.plasticDark, 0, 0.18, 0);
    labelPlane(v, TX.battery(s.id), 0.23, 0.36, 0, -0.08, 0.302);
    labelPlane(v, blueTapeTex(String(s.label || s.id).toUpperCase()), 0.24, 0.068, 0, 0.12, 0.303);
    // red SB50 Anderson connector + leads
    box(v, 0.11, 0.07, 0.13, P.sbRed, 0, 0.235, 0.18);
    cyl(v, 0.018, 0.4, P.sbRed, -0.03, 0.22, -0.06, 'z', 6);
    cyl(v, 0.018, 0.4, P.black, 0.03, 0.22, -0.06, 'z', 6);
    const led = new THREE.Mesh(cachedGeo('batled', () => new THREE.SphereGeometry(0.028, 10, 8)), new THREE.MeshBasicMaterial({ color: 0x22ff66, toneMapped: false }));
    led.position.set(0.095, 0.04, 0.31); rec.fx.add(led); rec.batLed = led;
    addAccent(rec, 0.2, 0.025, 0, -0.245, 0.305);
    rec.strip = omega.benchStrip; rec.seg = stripSeg(omega.benchStrip, pos.x - 0.25, pos.x + 0.25);
    rec.kindGroup = 'battery';
    finalizeRec(rec);
  }
  function buildCargo(s) {
    let idx = Number.isInteger(s.col) ? s.col : cargoSlots.indexOf(s);
    const m = gridIndex(s, /(\d+)\s*$/);
    if (!Number.isInteger(s.col) && m) idx = +m[1] - 1;
    idx = clamp(idx, 0, 1);
    const pos = new V3(CARGO_X[idx], 0.47 + 0.56, 0.15);
    const rec = makeRec(s, omega.group, pos, new V3(1.34, 1.1, 2.0));
    const v = rec.visual;
    const label = String(s.label || s.id).toUpperCase().slice(0, 16);
    if (idx === 0) propFlipTote(v, 0, 0, 1.28, 0.95, 1.9, 0x1d6fe8, label).position.y = -0.55;
    else propFedexCrate(v, 0, 0, 1.3, 1.0, 1.92, -0.55);
    addAccent(rec, 0.9, 0.04, 0, -0.5, 0.985);
    rec.strip = omega.benchStrip; rec.seg = stripSeg(omega.benchStrip, pos.x - 0.68, pos.x + 0.68);
    rec.kindGroup = 'omega';
    finalizeRec(rec);
  }
  function buildKennedyDrawer(s, fid) {
    const K = kennedy[fid] || kennedy['KENNEDY-1'];
    let idx = Number.isInteger(s.drawerIdx) ? s.drawerIdx : null;
    const m = gridIndex(s, /K\d-?(\d)/i);
    if (idx === null && m) idx = +m[1] - 1;
    if (idx === null) idx = kenIdxCount[fid] ?? 0;
    kenIdxCount[fid] = (kenIdxCount[fid] ?? 0) + 1;
    K.n = Math.max(K.n, idx + 1);
    K.drawers.set(idx, s);
  }
  function finishKennedy() {
    for (const [fid, K] of Object.entries(kennedy)) {
      const hh = (KEN.top - KEN.bottom) / K.n;
      for (let i = 0; i < K.n; i++) {
        const yc = KEN.top - hh * (i + 0.5);
        const s = K.drawers.get(i);
        if (s) {
          const rec = makeRec(s, K.group, new V3(0, yc, 0), new V3(KEN.W - 0.12, hh - 0.04, 0.12), { offset: new V3(0, 0, KEN.D / 2 + 0.03) });
          rec.foam = buildDrawer(rec.visual, hh, s, s.id);
          rec.toolsKey = toolsKey(s);
          addAccent(rec, 0.06, Math.max(0.12, hh * 0.45), -KEN.W / 2 + 0.2, 0, KEN.D / 2 + 0.045);
          rec.drawer = { baseZ: 0, open: 0, travel: 1.05 };
          rec.strip = K.strip; rec.seg = null; rec.kindGroup = 'drawer';
          finalizeRec(rec);
        } else {
          const dg = new THREE.Group(); dg.position.set(0, yc, 0); K.group.add(dg);
          buildDrawer(dg, hh, null, `${fid}-static-${i}`);
        }
      }
    }
  }
  function tierFrom(s, names) {
    if (Number.isInteger(s.tierIdx)) return clamp(s.tierIdx, 0, 2);
    const id = String(s.id).toUpperCase();
    for (let i = 0; i < names.length; i++) if (id.includes(names[i])) return i;
    const m = id.match(/(\d+)\s*$/);
    return m ? clamp(+m[1] - 1, 0, 2) : 0;
  }
  function buildStockSlot(s) {
    const idx = tierFrom(s, ['STK-1', 'STK-2', 'STK-3']);
    if (stockBuilt.has(idx)) return buildGenericSlot(s);
    stockBuilt.add(idx);
    const g = fixtureRecs.get('OVERHEAD-STOCK').group;
    const rec = makeRec(s, g, new V3(0, STOCK_Y[idx] + 0.25, 0), new V3(STOCK_LEN + 0.4, 0.5, 1.22));
    const pg = new THREE.Group(); pg.position.y = -0.25; rec.visual.add(pg);
    buildStockTier(pg, idx);
    addAccent(rec, 0.5, 0.06, 0, -0.18, 0.66);
    rec.strip = stock.strips[idx]; rec.seg = null; rec.kindGroup = 'stock';
    finalizeRec(rec);
  }
  function buildCartSlot(s) {
    const idx = tierFrom(s, ['TOP', 'MID', 'BOT']);
    if (cartBuilt.has(idx)) return buildGenericSlot(s);
    cartBuilt.add(idx);
    const g = fixtureRecs.get('HW-CART').group;
    const T = CART_TIERS[idx];
    const rec = makeRec(s, g, new V3(0, T.y + T.h / 2, 0), new V3(2.64, T.h - 0.04, 1.42));
    const pg = new THREE.Group(); pg.position.y = -T.h / 2; rec.visual.add(pg);
    buildCartTier(pg, idx);
    addAccent(rec, 0.5, 0.05, -1.0, -T.h / 2 + 0.03, 0.775);
    rec.strip = cart.strips[idx]; rec.seg = null; rec.kindGroup = 'cart';
    finalizeRec(rec);
  }
  function buildHuskySlot(s) {
    // HSK-1 → left cabinet (x = -1.4), HSK-2 → right cabinet (x = +1.4)
    const m = String(s.id).match(/(\d+)\s*$/);
    let ci = m ? +m[1] - 1 : huskySlots.indexOf(s);
    ci = clamp(Number.isFinite(ci) ? ci : 0, 0, HSK.cabX.length - 1);
    if (husky.built.has(ci)) return buildGenericSlot(s);
    husky.built.add(ci);
    const g = fixtureRecs.get('HUSKY').group;
    const pos = new V3(HSK.cabX[ci], HSK.y0 + HSK.H / 2, 0.02);
    const rec = makeRec(s, g, pos, new V3(HSK.W - 0.08, HSK.H - 0.1, HSK.D - 0.04));
    const pg = new THREE.Group(); pg.position.set(0, -pos.y, -pos.z); rec.visual.add(pg);
    huskyContents(pg, ci);
    addAccent(rec, 0.5, 0.05, 0, HSK.H / 2 - 0.5, HSK.D / 2 + 0.03);
    rec.strip = husky.strips[ci] || null; rec.seg = null; rec.kindGroup = 'husky';
    rec.doorTarget = true; rec.huskyCab = ci;
    finalizeRec(rec);
  }
  function buildGenericSlot(s) {
    const fr = fixtureRecs.get(s.fixtureId) || fixtureRecs.get('OMEGA-CASE');
    const d = fr.def || {};
    const r = rng('gen' + s.id);
    const rec = makeRec(s, fr.group, new V3((r() - 0.5) * (d.w || 2) * 0.6, Math.min((d.h || 3) * 0.5, 3), (d.d || 1) / 2 + 0.3), new V3(0.6, 0.45, 0.5));
    propTote(rec.visual, 0, 0, 0.55, 0.4, 0.45, catColor(s.category), '', s.id).position.y = -0.22;
    finalizeRec(rec);
  }
  finishKennedy();
  finishReal();
  for (let i = 0; i < 3; i++) {
    if (!stockBuilt.has(i)) { const pg = new THREE.Group(); pg.position.y = STOCK_Y[i]; fixtureRecs.get('OVERHEAD-STOCK').group.add(pg); buildStockTier(pg, i); }
    if (!cartBuilt.has(i)) { const pg = new THREE.Group(); pg.position.y = CART_TIERS[i].y; fixtureRecs.get('HW-CART').group.add(pg); buildCartTier(pg, i); }
  }
  HSK.cabX.forEach((cx, ci) => { if (!husky.built.has(ci)) { const pg = new THREE.Group(); pg.position.x = cx; fixtureRecs.get('HUSKY').group.add(pg); huskyContents(pg, ci); } });
  for (const bay of [1, 2]) if (!floorBuilt.has(bay) && bayGroups[bay]) { const pg = new THREE.Group(); bayGroups[bay].add(pg); buildFloorContents(pg, bay); }
  if (!omega.benchBuilt) { const bg = new THREE.Group(); bg.position.set(0, OM.benchTop - 0.08, 0); omega.group.add(bg); buildBench(bg); }
  if (!omega.powerBuilt) { const pg = new THREE.Group(); pg.position.set(PWR_X, 0.47 + 1.17, 0.35); omega.group.add(pg); buildPacks(pg, 2.3); }

  // shadows: every opaque structural mesh casts & receives
  scene.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.noShadow) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (o.layers.mask !== 1) return;
    if (mats.some((m) => m.transparent && !(m.alphaTest > 0))) return;
    o.castShadow = true; o.receiveShadow = true;
  });

  // ================================================================ STATE & DERIVED VISUAL DATA
  const state = {
    selectedId: null, matchIds: new Set(), bomIds: new Set(), bomBadIds: new Set(), routeIds: [],
    viewMode: 'explore', lidOpen: true, xrayMode: false, lastWled: null,
  };
  let hoverId = null;
  let xrayAmt = 0, xrayApplied = -1;
  let frameCount = 0;
  let fixturesVersion = 0;
  const toIds = (v) => {
    if (!v) return [];
    if (v instanceof Set) v = [...v];
    if (!Array.isArray(v)) v = [v];
    return v.map((x) => (x && typeof x === 'object' ? x.id ?? x.slotId : x)).filter((x) => x != null).map(String);
  };
  const isCheckedOut = (s) => !!s && s.current != null && s.current !== (s.home ?? s.id);
  function slotHealth(s) {
    if (s.caseProduct?.version === 1) {
      return s.items.reduce((level, item) => Math.max(level, item.status === 'out' ? 2 : item.status === 'low' ? 1 : 0), 0);
    }
    let lvl = 0;
    for (const it of s.items || []) {
      const hasQty = typeof it.qty === 'number';
      if (it.status === 'out' || (hasQty && it.qty <= 0 && (it.min ?? 1) > 0)) lvl = 2;
      else if (it.status === 'low' || (hasQty && typeof it.min === 'number' && it.qty < it.min)) lvl = Math.max(lvl, 1);
    }
    const comps = s.compartments || [];
    const outC = comps.filter((c) => c.status === 'out').length;
    if (comps.some((c) => c.status === 'low' || c.status === 'out')) lvl = Math.max(lvl, 1);
    if (comps.length && outC / comps.length > 0.5) lvl = 2;
    if ((s.tools || []).some((t) => t.present === false)) lvl = Math.max(lvl, 1);
    if (s.battery) { if (s.battery.state === 'quarantine') lvl = 2; else if (s.battery.state === 'charging') lvl = Math.max(lvl, 1); }
    return lvl;
  }
  function refreshDerived() {
    for (const rec of recs.values()) {
      const s = rec.slot;
      if (rec.frontLabel && rec.frontText !== (s.label || s.title || s.id)) {
        rec.frontText = s.label || s.title || s.id;
        rec.frontLabel.material.map = TX.boxLabel(s.id, rec.frontText, catHex(s.category));
      }
      rec.flags.sel = rec.id === state.selectedId;
      rec.flags.match = state.matchIds.has(rec.id);
      rec.flags.bom = state.bomIds.has(rec.id);
      rec.flags.route = state.routeIds.includes(rec.id);
      rec.bomBad = state.bomBadIds.has(rec.id) || (rec.flags.bom && slotHealth(s) >= 2);
      const vm = state.viewMode;
      if (vm === 'pit') {
        if (!s.goesToComp) rec.modeCol.copy(COL.neutral);
        else { let l = slotHealth(s); if (isCheckedOut(s) || s.checkedOutBy) l = Math.max(l, 1); rec.modeCol.copy(LEVEL_COL[l]); }
      } else if (vm === 'health') rec.modeCol.copy(LEVEL_COL[slotHealth(s)]);
      else if (vm === 'heatmap') heatColor((Number(s.picksPerWeek) || 0) / 60, rec.modeCol);
      else rec.modeCol.copy(catColor(s.category));
      for (const a of rec.accents) { a.material.color.copy(rec.modeCol); a.material.emissive.copy(rec.modeCol); }
      // tool foam refresh
      if (rec.foam) {
        const k = toolsKey(s);
        if (k !== rec.toolsKey) {
          rec.toolsKey = k;
          const old = rec.foam.material.map;
          rec.foam.material.map = TX.canvasTex(512, 320, (gg, w, h) => drawFoam(gg, w, h, s.tools, s.id));
          rec.foam.material.needsUpdate = true;
          if (old) old.dispose();
        }
      }
    }
    // pick-to-light preview on the selected slot's strip
    for (const st of strips) { if (st.selSeg) { st.selSeg = null; st.dirty = true; } }
    const sel = recs.get(state.selectedId);
    if (sel) { const { strip, seg } = stripFor(sel); if (strip) { strip.selSeg = seg || [0, strip.count - 1]; strip.dirty = true; } }
    refreshMovers(frameCount < 2);
  }
  function stripFor(rec) {
    if (rec.mover && rec.mover.out) return { strip: omega.benchStrip, seg: stripSeg(omega.benchStrip, rec.mover.bench.x - 0.68, rec.mover.bench.x + 0.68) };
    return { strip: rec.strip, seg: rec.seg };
  }
  function refreshMovers(snap) {
    const movers = [...recs.values()].filter((r) => r.mover);
    const outs = movers.filter((r) => isCheckedOut(r.slot)).sort((a, b) => a.id.localeCompare(b.id));
    outs.forEach((r, i) => {
      const col = i % 2, layer = Math.floor(i / 2);
      r.mover.bench.set(-2.05 + col * 1.46, OM.benchTop + r.size.y / 2 + 0.01 + layer * 0.54, 0.45);
    });
    for (const r of movers) {
      const out = isCheckedOut(r.slot);
      r.mover.out = out;
      r.mover.ghost.target = out ? 1 : 0;
      const target = out ? r.mover.bench : r.mover.home;
      if (snap) { r.mover.to.copy(target); r.mover.from.copy(target); r.mover.p = 1; r.root.position.copy(target); r.mover.ghost.op = r.mover.ghost.target; shadowDirty = true; continue; }
      if (!r.mover.to.equals(target)) { r.mover.from.copy(r.root.position); r.mover.to.copy(target); r.mover.p = 0; pathDirty = true; }
    }
  }

  // ================================================================ WORLD HELPERS
  function worldPos(rec, out = new V3()) { return rec.anchor.getWorldPosition(out); }
  function facingOf(rec, out = new V3()) {
    rec.root.getWorldDirection(out); out.y = 0;
    if (out.lengthSq() < 1e-6) out.set(0, 0, 1);
    return out.normalize();
  }
  function kioskFloorPoint(out = new V3()) {
    omega.group.updateWorldMatrix(true, false);
    return out.copy(KIOSK_RING_LOCAL).applyMatrix4(omega.group.matrixWorld).setY(0.06);
  }
  function clampFloor(v) { v.x = clamp(v.x, ROOM.x0 + 0.5, ROOM.x1 - 0.5); v.z = clamp(v.z, ROOM.z0 + 0.5, ROOM.z1 - 0.4); return v; }
  function routeGeom(rec) {
    const p = worldPos(rec, new V3());
    const f = facingOf(rec, new V3());
    const half = rec.size.z / 2;
    const end = p.clone().addScaledVector(f, half + 0.25);
    const approach = p.clone().addScaledVector(f, half + 1.25);
    // keep the floor approach in the aisle, at least 0.9 ft clear of the owning fixture's front face
    const fr = fixtureRecs.get(rec.slot.fixtureId);
    if (fr) {
      const along = _v2.copy(approach).sub(fr.group.position).setY(0).dot(f);
      const front = (Number(fr.def.d) || 0) / 2 + 0.9;
      if (along < front) approach.addScaledVector(f, front - along);
    }
    clampFloor(approach).setY(0.06);
    return { p, f, end, approach };
  }
  // Corridor routing: the centre walking aisle runs the full 33 ft at x = AISLE_X, clear of every fixture.
  const AISLE_X = -0.25;
  // Step straight out (−X) from the Omega "YOU ARE HERE" ring into the centre aisle.
  function kioskSidePoint(towardX) {
    const start = kioskFloorPoint(new V3());
    void towardX;
    return clampFloor(new V3(AISLE_X, 0.06, start.z));
  }
  // Waypoints after `from` that reach `to` without cutting through shelves: out to the aisle, glide along it, turn in.
  function legPoints(from, to, exit = null) {
    const sideFrom = from.x - AISLE_X, sideTo = to.x - AISLE_X;
    const sameSide = Math.sign(sideFrom) === Math.sign(sideTo) && Math.abs(sideFrom) > 1.2 && Math.abs(sideTo) > 1.2;
    const dz = to.z - from.z;
    // neighbours along the same wall (e.g. kiosk → Omega bins) walk straight along the fixture faces
    if (sameSide && Math.abs(dz) < 4.8 && Math.abs(to.x - from.x) < 1.6) return [from.clone().lerp(to, 0.5), to.clone()];
    const dir = Math.sign(dz) || 1;
    const pts = [];
    const outX = AISLE_X + Math.sign(sideFrom || 1) * Math.min(0.7, Math.abs(sideFrom) * 0.35);
    if (exit) pts.push(from.clone().lerp(exit, 0.5), exit.clone());
    else if (Math.abs(sideFrom) > 0.4) pts.push(new V3(outX, 0.06, from.z + dir * Math.min(0.25, Math.abs(dz) * 0.1)));
    if (Math.abs(dz) > 1.8) {
      if (!exit) pts.push(new V3(AISLE_X, 0.06, from.z + dir * Math.min(0.9, Math.abs(dz) * 0.3)));
      pts.push(new V3(AISLE_X, 0.06, to.z - dir * Math.min(0.9, Math.abs(dz) * 0.3)));
    } else pts.push(new V3(AISLE_X, 0.06, (from.z + to.z) / 2));
    if (Math.abs(sideTo) > 0.4) pts.push(new V3(AISLE_X + (to.x - AISLE_X) * 0.5, 0.06, to.z - dir * Math.min(0.25, Math.abs(dz) * 0.1)));
    pts.push(to.clone());
    return pts.map(clampFloor);
  }
  function aisleRoute(start, approaches) {
    const pts = [start.clone()];
    let cur = start;
    approaches.forEach((a, i) => { pts.push(...legPoints(cur, a, i === 0 ? kioskSidePoint(a.x) : null)); cur = a; });
    return pts;
  }
  function floorCurveFor(points) {
    const pts = [];
    for (const q of points) if (!pts.length || pts[pts.length - 1].distanceTo(q) > 0.25) pts.push(q);
    if (pts.length < 2) pts.push(pts[0].clone().add(new V3(0.01, 0, 0.01)));
    return new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
  }
  const distCache = new Map();
  function walkDistance(rec) {
    const key = rec.id + ':' + fixturesVersion + ':' + (rec.mover?.out ? 1 : 0);
    if (distCache.has(key)) return distCache.get(key);
    const start = kioskFloorPoint();
    const { approach } = routeGeom(rec);
    const d = floorCurveFor(aisleRoute(start, [approach])).getLength();
    distCache.set(key, d);
    if (distCache.size > 400) distCache.clear();
    return d;
  }

  // ================================================================ SUBNAUTICA WAYPOINT PATH
  let pathDirty = true, pathKey = '', lastPathBuild = 0;
  const pathGroup = new THREE.Group(); scene.add(pathGroup);
  const pathMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(PATH_INK) }, uLen: { value: 1 }, uOpacity: { value: 0 }, uInk: { value: BLUEPRINT ? 1 : 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uTime; uniform vec3 uColor; uniform float uLen; uniform float uOpacity; uniform float uInk; varying vec2 vUv;
      void main(){
        float d = vUv.x * uLen;
        float f = fract(d * 1.4 - uTime * 2.2);
        float dash = smoothstep(0.0, 0.12, f) * (1.0 - smoothstep(0.45, 0.6, f));
        float sweep = pow(max(0.0, 1.0 - abs(fract(vUv.x - uTime * 0.16) - 0.5) * 2.0), 18.0);
        vec3 col = uColor * (0.55 + 1.1 * dash) + vec3(1.0) * sweep * 0.9;
        float a = 0.22 + 0.78 * max(dash, sweep);
        if (uInk > 0.5) { col = uColor * (0.8 + 0.2 * (1.0 - dash)) + vec3(1.0) * sweep * 0.3; a = 0.5 + 0.5 * max(dash, sweep); }
        gl_FragColor = vec4(col, a * uOpacity);
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: GLOW_BLEND,
  });
  const dotMat = new THREE.MeshBasicMaterial({ color: PATH_INK, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: GLOW_BLEND });
  const MAX_DOTS = 420;
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 12), dotMat, MAX_DOTS);
  dots.count = 0; dots.frustumCulled = false; dots.userData.noShadow = true; pathGroup.add(dots);
  const glowTex = TX.glow();
  const beads = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: PATH_INK, transparent: true, depthWrite: false, blending: GLOW_BLEND, opacity: 0 }));
    sp.scale.setScalar(0.5); pathGroup.add(sp); beads.push(sp);
  }
  const endGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: PATH_INK, transparent: true, depthWrite: false, blending: GLOW_BLEND, opacity: 0 }));
  pathGroup.add(endGlow);
  const tagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, opacity: 0 }));
  tagSprite.renderOrder = 20; tagSprite.scale.set(2.4, 0.6, 1); pathGroup.add(tagSprite);
  const path = { curve: null, floor: null, tube: null, len: 1, op: 0, active: false, extras: [], end: new V3(), tagText: '', color: new THREE.Color(PATH_INK), dist: 0 };

  function clearPathExtras() {
    for (const o of path.extras) { pathGroup.remove(o); if (o.isMesh) o.geometry.dispose(); if (o.material) o.material.dispose(); }
    path.extras = [];
  }
  function rebuildPath() {
    pathDirty = false;
    lastPathBuild = performance.now();
    const routeRecs = state.routeIds.map((id) => recs.get(id)).filter(Boolean);
    const sel = recs.get(state.selectedId);
    if (path.tube) { pathGroup.remove(path.tube); path.tube.geometry.dispose(); path.tube = null; }
    clearPathExtras();
    if (!routeRecs.length && !sel) { path.active = false; dots.count = 0; return; }
    const start = kioskFloorPoint();
    let curve, floor, tagText, color;
    if (routeRecs.length) {
      color = COL.route;
      const geoms = routeRecs.map(routeGeom);
      floor = floorCurveFor(aisleRoute(start, geoms.map((g) => g.approach)));
      curve = floor;
      geoms.forEach((gm, i) => {
        const h = Math.max(0.2, gm.end.y);
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 10, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false, blending: GLOW_BLEND, toneMapped: false }));
        beam.position.set(gm.end.x, h / 2, gm.end.z); pathGroup.add(beam); path.extras.push(beam);
        const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.stopBadge(i + 1), transparent: true, depthTest: false }));
        badge.position.copy(gm.p).add(new V3(0, routeRecs[i].size.y / 2 + 0.45, 0)); badge.scale.setScalar(0.55); badge.renderOrder = 19;
        pathGroup.add(badge); path.extras.push(badge);
      });
      path.dist = floor.getLength();
      tagText = `${routeRecs.length} stops · ${path.dist.toFixed(1)} ft`;
      path.end.copy(geoms[geoms.length - 1].end);
    } else {
      color = PATH_INK;
      const gm = routeGeom(sel);
      floor = floorCurveFor(aisleRoute(start, [gm.approach]));
      const ctrl = gm.approach.clone().lerp(gm.end, 0.18); ctrl.y = Math.max(0.3, gm.end.y);
      const rise = new THREE.QuadraticBezierCurve3(gm.approach.clone(), ctrl, gm.end.clone());
      curve = new THREE.CurvePath(); curve.add(floor); curve.add(rise);
      path.dist = floor.getLength();
      tagText = BLUEPRINT ? `${path.dist.toFixed(1)} ft` : `${path.dist.toFixed(1)} ft → ${sel.id}`;
      path.end.copy(gm.end);
    }
    path.curve = curve; path.floor = floor; path.color.copy(color);
    path.len = curve.getLength();
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.round(clamp(path.len * 14, 60, 700)), 0.035, 6, false), pathMat);
    tube.renderOrder = 9; tube.frustumCulled = false; tube.userData.noShadow = true;
    pathGroup.add(tube); path.tube = tube;
    pathMat.uniforms.uColor.value.copy(color); pathMat.uniforms.uLen.value = path.len;
    dotMat.color.copy(color);
    for (const b of beads) b.material.color.copy(color);
    endGlow.material.color.copy(color);
    // floor breadcrumb dots
    const flen = floor.getLength();
    const n = Math.min(MAX_DOTS, Math.floor(flen / 0.45));
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
    for (let i = 0; i < n; i++) {
      const pt = floor.getPointAt((i + 0.5) / n);
      m4.compose(_v1.set(pt.x, 0.035, pt.z), q, _v2.set(1, 1, 1));
      dots.setMatrixAt(i, m4);
    }
    dots.count = n; dots.instanceMatrix.needsUpdate = true;
    // distance tag
    if (tagText !== path.tagText) {
      path.tagText = tagText;
      tagSprite.material.map?.dispose?.();
      tagSprite.material.map = TX.pill(tagText, '#' + color.getHexString(THREE.SRGBColorSpace));
      tagSprite.material.needsUpdate = true;
    }
    const mp = floor.getPointAt(0.5);
    tagSprite.position.set(mp.x, 1.25, mp.z);
    if (!path.active) path.op = 0;
    path.active = true;
  }
  function updatePath(t, dt) {
    const key = JSON.stringify([state.routeIds, state.routeIds.length ? null : state.selectedId]);
    if (key !== pathKey) { pathKey = key; pathDirty = true; lastPathBuild = 0; }
    if (pathDirty && performance.now() - lastPathBuild > 90) rebuildPath();
    path.op = BLUEPRINT && !path.active ? 0 : damp(path.op, path.active ? 1 : 0, 6, dt);
    const op = path.op;
    pathMat.uniforms.uTime.value = t;
    pathMat.uniforms.uOpacity.value = op;
    dotMat.opacity = 0.55 * op * (0.75 + 0.25 * Math.sin(t * 4));
    pathGroup.visible = op > 0.01;
    if (!path.curve || !pathGroup.visible) return;
    const speed = 5 / Math.max(4, path.len);
    beads.forEach((b, i) => {
      const u = (t * speed + i / beads.length) % 1;
      b.position.copy(path.curve.getPointAt(u));
      b.material.opacity = op * 0.95;
      b.scale.setScalar(0.32 + 0.12 * Math.sin(t * 6 + i));
    });
    endGlow.position.copy(path.end);
    endGlow.scale.setScalar(0.9 + 0.35 * Math.sin(t * 4));
    endGlow.material.opacity = op * 0.9;
    tagSprite.material.opacity = op;
  }

  // ================================================================ HTML PIN OVERLAY
  const pinStyle = 'position:absolute;left:0;top:0;pointer-events:none;z-index:6;transform:translate(-9999px,-9999px);' +
    'background:var(--card,#0f172a);color:var(--foreground,#e2e8f0);border:1px solid var(--border,#334155);' +
    'border-radius:calc(var(--radius,10px) * 0.9);padding:6px 9px 7px;box-shadow:0 8px 24px rgba(0,0,0,0.28);' +
    'font-family:var(--font-sans,system-ui,sans-serif);white-space:nowrap;max-width:260px;will-change:transform;';
  const bpPinStyle = 'position:absolute;left:0;top:0;pointer-events:none;z-index:6;transform:translate(-9999px,-9999px);' +
    `background:#FFFFFF;color:${BP.deep};border:1.5px solid ${BP.cyan};` +
    'border-radius:10px;padding:6px 10px 7px;box-shadow:0 6px 18px rgba(14,90,120,0.14);' +
    'font-family:"Lexend Deca",sans-serif;white-space:nowrap;max-width:260px;will-change:transform;';
  function makePin(primary) {
    if (!overlayLayer) return null;
    const el = document.createElement('div');
    el.style.cssText = BLUEPRINT ? bpPinStyle + (primary ? '' : 'opacity:0.92;') : pinStyle + (primary ? 'border-color:var(--primary,#38bdf8);' : 'opacity:0.92;');
    const body = document.createElement('div'); el.appendChild(body);
    const stem = document.createElement('div');
    stem.style.cssText = 'position:absolute;bottom:-6px;width:10px;height:10px;transform:translateX(-50%) rotate(45deg);' + (BLUEPRINT
      ? `background:#FFFFFF;border-right:1.5px solid ${BP.cyan};border-bottom:1.5px solid ${BP.cyan};`
      : `background:var(--card,#0f172a);border-right:1px solid ${primary ? 'var(--primary,#38bdf8)' : 'var(--border,#334155)'};border-bottom:1px solid ${primary ? 'var(--primary,#38bdf8)' : 'var(--border,#334155)'};`);
    el.appendChild(stem);
    overlayLayer.appendChild(el);
    return { el, body, stem, id: null, w: 0, h: 0, shown: false };
  }
  const pins = { sel: makePin(true), hov: makePin(false) };
  function setPin(pin, rec) {
    if (!pin) return;
    if (!rec) { if (pin.shown) { pin.el.style.transform = 'translate(-9999px,-9999px)'; pin.shown = false; } pin.id = null; return; }
    const label = rec.slot.label || rec.slot.title || '';
    const key = rec.id + ':' + fixturesVersion + ':' + (rec.mover?.out ? 1 : 0) + ':' + label;
    if (pin.id !== key) {
      pin.id = key;
      const d = walkDistance(rec);
      const out = rec.mover?.out ? ' · <span style="color:var(--warning,#f59e0b)">on bench</span>' : '';
      if (BLUEPRINT) {
        pin.body.innerHTML =
          `<div style="font-size:12px;line-height:1.25;font-weight:500;overflow:hidden;text-overflow:ellipsis;max-width:236px">` +
          `<span style="font-weight:600;color:${BP.blue}">${escapeHtml(rec.id)}</span>${label ? ' · ' + escapeHtml(label) : ''}</div>` +
          `<div style="font-size:11px;font-weight:400;color:${BP.ink};margin-top:2px">${d.toFixed(1)} ft</div>`;
        pin.w = pin.el.offsetWidth; pin.h = pin.el.offsetHeight;
        return;
      }
      pin.body.innerHTML =
        `<div style="display:flex;align-items:baseline;gap:6px;font-size:12px;line-height:1.25">` +
        `<span style="font-family:var(--font-mono,ui-monospace,monospace);font-weight:700;color:var(--primary,#38bdf8)">${escapeHtml(rec.id)}</span>` +
        `<span style="font-weight:650;overflow:hidden;text-overflow:ellipsis;max-width:170px">${escapeHtml(label)}</span></div>` +
        `<div style="font-size:10.5px;color:var(--muted-foreground,#94a3b8);margin-top:2px">${d.toFixed(1)} ft walk from kiosk${out}</div>`;
      pin.w = pin.el.offsetWidth; pin.h = pin.el.offsetHeight;
    }
  }
  function placePin(pin, rec) {
    if (!pin || !rec) return;
    worldPos(rec, _v1); _v1.y += rec.size.y / 2;
    _v1.project(camera);
    if (_v1.z > 1 || _v1.z < -1) { pin.el.style.transform = 'translate(-9999px,-9999px)'; pin.shown = false; return; }
    const cr = canvas.getBoundingClientRect(), or = overlayLayer.getBoundingClientRect();
    const x = cr.left - or.left + (_v1.x * 0.5 + 0.5) * cr.width;
    const y = cr.top - or.top + (-_v1.y * 0.5 + 0.5) * cr.height;
    const OW = overlayLayer.clientWidth || cr.width, OH = overlayLayer.clientHeight || cr.height;
    const left = clamp(x - pin.w / 2, 8, Math.max(8, OW - pin.w - 8));
    const top = clamp(y - pin.h - 14, 56, Math.max(56, OH - pin.h - 8));
    pin.el.style.transform = `translate(${left.toFixed(1)}px,${top.toFixed(1)}px)`;
    pin.stem.style.left = `${clamp(x - left, 12, pin.w - 12).toFixed(1)}px`;
    pin.stem.style.visibility = Math.abs(top - (y - pin.h - 14)) < 2 ? 'visible' : 'hidden';
    pin.shown = true;
  }

  // ================================================================ PICKING
  const raycaster = new THREE.Raycaster(); raycaster.layers.set(1);
  const ndc = new THREE.Vector2();
  let pointer = null, downAt = null;
  function pickAt(cx, cy) {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(hitMeshes, false);
    return hits.length ? hits[0].object.userData.slotId : null;
  }
  const onMove = (e) => { pointer = { x: e.clientX, y: e.clientY, buttons: e.buttons }; };
  const onDown = (e) => { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; };
  const onUp = (e) => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    const quick = performance.now() - downAt.t < 600;
    downAt = null;
    if (moved > 6 || !quick) return;
    const id = pickAt(e.clientX, e.clientY);
    if (id && typeof onSelectSlot === 'function') onSelectSlot(id);
  };
  const onLeave = () => { pointer = null; setHover(null); };
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointerleave', onLeave);
  function setHover(id) {
    if (id === hoverId) return;
    hoverId = id;
    canvas.style.cursor = id ? 'pointer' : '';
    if (typeof onHoverSlot === 'function') onHoverSlot(id);
  }

  // ================================================================ CAMERA
  const cam = { flying: false, pos: new V3(), tgt: new V3(), vPos: new V3(), vTgt: new V3() };
  controls.addEventListener('start', () => { cam.flying = false; cam.vPos.set(0, 0, 0); cam.vTgt.set(0, 0, 0); });
  function flyTo(pos, tgt) { cam.pos.copy(pos); cam.tgt.copy(tgt); cam.flying = true; }
  function springStep(x, v, goal, dt) {
    const k = 34, c = 2 * Math.sqrt(k);
    _v3.copy(goal).sub(x).multiplyScalar(k).addScaledVector(v, -c);
    v.addScaledVector(_v3, dt);
    x.addScaledVector(v, dt);
  }
  function fixturePose(id) {
    const fr = fixtureRecs.get(id);
    const p = fr ? fr.group.position.clone() : new V3();
    const ry = fr ? fr.group.rotation.y : 0;
    return { p, f: new V3(Math.sin(ry), 0, Math.cos(ry)), r: new V3(Math.cos(ry), 0, -Math.sin(ry)) };
  }
  function presetPose(name) {
    switch (name) {
      // Omega Case on the right wall, seen square-on through the cut-away left wall
      case 'omega': {
        const { p, f, r } = fixturePose('OMEGA-CASE');
        const tgt = p.clone().add(new V3(0, 3.3, 0)).addScaledVector(f, 0.6);
        return [tgt.clone().addScaledVector(f, 12.5).addScaledVector(r, 2.2).add(new V3(0, 3.7, 0)), tgt];
      }
      // sweep of right-wall Bays 1–6 from high over the left wall (clears the overhead stock rack)
      case 'racks': {
        const a = fixturePose('L-RACK-BACK'), b = fixturePose('L-RACK-LEFT');
        const tgt = a.p.clone().add(b.p).multiplyScalar(0.5).addScaledVector(a.f, 0.6).setY(3.0);
        return [tgt.clone().add(new V3(-18, 10, 5.7)), tgt];
      }
      // left wall: Kennedy 1 & 2 + Robot Bay + Overhead Stock, from the aisle beside the Omega Case
      case 'kennedy': {
        const k1 = fixturePose('KENNEDY-1'), k2 = fixturePose('KENNEDY-2'), rb = fixturePose('ROBOT-BAY');
        const tgt = k1.p.clone().add(k2.p).add(rb.p).multiplyScalar(1 / 3).addScaledVector(k1.f, 0.6).setY(3.8);
        return [tgt.clone().add(new V3(7.0, 2.6, 8.2)), tgt];
      }
      // front-left: HW-CART + corkboard + saw stand, with the overhead stock running away behind
      case 'cart_stock': {
        const c = fixturePose('HW-CART'), sw = fixturePose('SAW-STAND').p, st = fixturePose('OVERHEAD-STOCK').p;
        const tgt = c.p.clone().multiplyScalar(0.5).addScaledVector(sw, 0.3).addScaledVector(st, 0.2).addScaledVector(c.f, 0.6).setY(4.2);
        return [tgt.clone().add(new V3(6.6, 2.0, 7.6)), tgt];
      }
      case 'top_down': return [new V3(0, 38, 0.5), new V3(0, 0, 0)];
      // standing at the Omega monitor, looking down the corridor to the twin Husky cabinets
      case 'kiosk_pov': {
        const k = kioskFloorPoint();
        const hk = fixturePose('HUSKY').p;
        return [k.clone().add(new V3(-0.35, 0, 1.1)).setY(5.3), hk.clone().add(new V3(-1.6, 2.8, 0))];
      }
      // cut-away dollhouse view of the entire 33 ft corridor
      case 'room_iso': default: return [new V3(-15.2, 19.2, 25.5), new V3(0.2, 1.9, 0.4)];
    }
  }
  function setCameraPreset(name) { const [p, t] = presetPose(name); flyTo(p, t); }
  function focusSlot(slotId) {
    const rec = recs.get(slotId);
    if (!rec) return;
    const p = worldPos(rec, new V3());
    const f = facingOf(rec, new V3());
    const side = new V3(f.z, 0, -f.x);
    const dist = clamp(4.2 + rec.size.x * 0.8, 4.5, 8.5);
    const pos = p.clone().addScaledVector(f, dist).addScaledVector(side, 0.9).add(new V3(0, 1.6 + (p.y < 2 ? 1.2 : 0), 0));
    pos.y = clamp(pos.y, 1.4, 12);
    flyTo(pos, p);
  }

  // ================================================================ RESIZE
  function resize() {
    const w = Math.max(1, Math.round(stageWrap?.clientWidth || canvas.clientWidth || 728));
    const h = Math.max(1, Math.round(stageWrap?.clientHeight || canvas.clientHeight || 560));
    renderer.setSize(w, h, true);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (pins.sel) pins.sel.id = null;
    if (pins.hov) pins.hov.id = null;
  }
  let ro = null;
  if (typeof ResizeObserver !== 'undefined' && stageWrap) { ro = new ResizeObserver(() => resize()); ro.observe(stageWrap); }
  let onScreen = true;
  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver((entries) => { for (const e of entries) onScreen = e.isIntersecting; });
    io.observe(canvas);
  }

  // ================================================================ EFFECTS (WLED, return snap, selection glow)
  const selGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: COL.select, transparent: true, depthWrite: false, blending: GLOW_BLEND, opacity: 0 }));
  scene.add(selGlow);
  const snapRings = [];
  let ledFollow = null;
  const clock = new THREE.Clock();
  function triggerWledLightUp(slotId) {
    const rec = recs.get(slotId);
    if (!rec) return;
    const t = clock.elapsedTime;
    const { strip, seg } = stripFor(rec);
    if (strip) { strip.effects.push({ type: 'wled', start: t, dur: 6, seg }); strip.dirty = true; }
    rec.wledUntil = t + 6;
    ledFollow = { strip, rec, until: t + 6 };
  }
  function triggerReturnSnap(slotId) {
    const rec = recs.get(slotId);
    if (!rec) return;
    const t = clock.elapsedTime;
    rec.snapT = t;
    const { strip, seg } = stripFor(rec);
    if (strip) { strip.effects.push({ type: 'snap', start: t, dur: 1.4, seg }); strip.dirty = true; }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: COL.green, transparent: true, depthWrite: false, blending: GLOW_BLEND }));
    worldPos(rec, sp.position);
    scene.add(sp);
    snapRings.push({ sp, start: t, base: Math.max(rec.size.x, rec.size.y) });
  }

  // ================================================================ PER-FRAME UPDATE
  const _c = new THREE.Color();
  function updateFixtures(dt) {
    let moving = false;
    for (const fr of fixtureRecs.values()) {
      const g = fr.group, tg = fr.target;
      const dx = tg.x - g.position.x, dz = tg.z - g.position.z;
      const dr = Math.abs(((tg.rotY - g.rotation.y + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI);
      if (Math.abs(dx) < 1e-4 && Math.abs(dz) < 1e-4 && dr < 1e-4) continue;
      g.position.x = damp(g.position.x, tg.x, 16, dt);
      g.position.z = damp(g.position.z, tg.z, 16, dt);
      g.rotation.y = dampAngle(g.rotation.y, tg.rotY, 16, dt);
      moving = true;
    }
    if (moving) { fixturesVersion++; pathDirty = true; shadowDirty = true; }
  }
  function updateRecs(t, dt) {
    const targets = new Set();
    if (state.selectedId) targets.add(state.selectedId);
    state.matchIds.forEach((id) => targets.add(id));
    state.bomIds.forEach((id) => targets.add(id));
    state.routeIds.forEach((id) => targets.add(id));
    for (const r of recs.values()) if (r.wledUntil > t) targets.add(r.id);
    const hasTargets = [...targets].some((id) => recs.has(id));
    xrayAmt = damp(xrayAmt, state.xrayMode && hasTargets ? 1 : 0, 6, dt);
    if (xrayAmt < 0.002) xrayAmt = 0;
    if (Math.abs(xrayAmt - xrayApplied) > 0.002 || (xrayAmt === 0 && xrayApplied !== 0)) { applyDim(structuralMats, xrayAmt); xrayApplied = xrayAmt; shadowDirty = true; }
    const dataMode = state.viewMode !== 'explore';
    const huskyOpen = HSK.cabX.map(() => false);
    for (const rec of recs.values()) {
      const f = rec.flags, hov = rec.id === hoverId, wled = rec.wledUntil > t;
      let fillT = 0, outT = 0, emph = null;
      if (dataMode) { fillT = state.viewMode === 'heatmap' ? 0.3 : 0.22; outT = 0.4; }
      else if (rec.isOpenZone) { fillT = 0.06; outT = 0.14; }
      if (f.route) { emph = COL.route; fillT = Math.max(fillT, 0.18); outT = 0.9; }
      if (f.bom) { emph = rec.bomBad ? COL.red : COL.green; fillT = Math.max(fillT, 0.22); outT = 0.95; }
      if (f.match) { emph = COL.match; fillT = Math.max(fillT, 0.16); outT = 0.9; }
      if (wled) { emph = Math.sin(t * 8) > 0 ? COL.wBlue : COL.wGold; fillT = Math.max(fillT, 0.2); outT = 1; }
      if (f.sel) { emph = COL.select; fillT = 0.2 + 0.08 * Math.sin(t * 4); outT = 0.78 + 0.22 * Math.sin(t * 5); }
      if (hov && !f.sel) { outT = Math.max(outT, 0.7); fillT = Math.max(fillT, 0.1); }
      const isTarget = targets.has(rec.id);
      rec.dim = damp(rec.dim, isTarget ? 0 : xrayAmt, 7, dt);
      if (Math.abs(rec.dim - rec.dimApplied) > 0.002) { applyDim(rec.mats, rec.dim); rec.dimApplied = rec.dim; for (const a of rec.accents) a.material.opacity = 1 - rec.dim * 0.8; }
      const vis = 1 - rec.dim * 0.8;
      rec.fillOp = damp(rec.fillOp, fillT * vis, 10, dt);
      rec.outOp = damp(rec.outOp, outT * vis, 12, dt);
      rec.fill.visible = rec.fillOp > 0.005;
      rec.outline.visible = rec.outOp > 0.01;
      rec.fill.material.color.copy(emph || rec.modeCol);
      rec.fill.material.opacity = rec.fillOp;
      rec.outline.material.color.copy(emph || (hov ? COL.hover : rec.modeCol));
      rec.outline.material.opacity = rec.outOp;
      // drawers
      if (rec.drawer) {
        const tgt = f.sel ? 1 : (f.match || f.bom || f.route || wled) ? 0.55 : hov ? 0.12 : 0;
        const prev = rec.drawer.open;
        rec.drawer.open = damp(prev, tgt, 7, dt);
        if (Math.abs(rec.drawer.open - prev) > 1e-4) { rec.root.position.z = rec.drawer.baseZ + rec.drawer.open * rec.drawer.travel; shadowDirty = true; }
      }
      // Omega boxes flying between home & bench
      if (rec.mover) {
        const m = rec.mover;
        if (m.p < 1) {
          m.p = Math.min(1, m.p + dt * 1.4);
          const e = easeInOut(m.p);
          rec.root.position.lerpVectors(m.from, m.to, e);
          rec.root.position.y += Math.sin(Math.PI * e) * 0.7;
          shadowDirty = true; pathDirty = pathDirty || f.sel || f.route;
        }
        const gh = m.ghost;
        gh.op = damp(gh.op, gh.target, 6, dt);
        gh.group.visible = gh.op > 0.01;
        if (gh.group.visible) gh.mats.forEach((mm, i) => { mm.opacity = gh.op * gh.base[i] * (i === 1 ? 1 : 0.7 + 0.3 * Math.sin(t * 3)); });
      }
      // battery LEDs
      if (rec.batLed) {
        const st = rec.slot.battery?.state || 'ready';
        if (st === 'quarantine') _c.copy(COL.red).multiplyScalar(Math.sin(t * 9) > 0 ? 1.6 : 0.15);
        else if (st === 'charging') _c.copy(COL.amber).multiplyScalar(0.5 + 0.9 * (0.5 + 0.5 * Math.sin(t * 3)));
        else _c.copy(COL.green).multiplyScalar(1.3);
        rec.batLed.material.color.copy(_c);
      }
      // return-home pop
      const lt = t - rec.snapT;
      if (lt >= 0 && lt < 1.3) { rec.visual.scale.setScalar(1 + 0.16 * Math.exp(-5.5 * lt) * Math.sin(lt * 16)); shadowDirty = true; }
      else if (rec.visual.scale.x !== 1) rec.visual.scale.setScalar(1);
      if (rec.doorTarget && (f.sel || f.match || f.bom || f.route || wled)) {
        if (Number.isInteger(rec.huskyCab)) huskyOpen[rec.huskyCab] = true; else huskyOpen.fill(true);
      }
    }
    // Husky doors (each cabinet's pair swings outward about its outer hinges)
    for (let ci = 0; ci < husky.angles.length; ci++) {
      const prevA = husky.angles[ci];
      husky.angles[ci] = damp(prevA, huskyOpen[ci] ? 1.25 : 0, 5, dt);
      if (Math.abs(husky.angles[ci] - prevA) > 1e-4) {
        for (const d of husky.doors) if (d.cab === ci) d.hinge.rotation.y = d.side * husky.angles[ci];
        shadowDirty = true;
      }
    }
    // Omega lid
    const lidT = state.lidOpen ? -1.95 : 0;
    const prevL = omega.lidAngle;
    omega.lidAngle = damp(prevL, lidT, 4, dt);
    if (Math.abs(omega.lidAngle - prevL) > 1e-4) { omega.lidPivot.rotation.x = omega.lidAngle; shadowDirty = true; }
    // selection glow
    const sel = recs.get(state.selectedId);
    if (sel) {
      worldPos(sel, selGlow.position);
      selGlow.scale.setScalar(Math.max(sel.size.x, sel.size.y) * (1.5 + 0.2 * Math.sin(t * 4)));
      selGlow.material.opacity = damp(selGlow.material.opacity, BLUEPRINT ? 0.35 : 0.55, 8, dt);
    } else selGlow.material.opacity = BLUEPRINT ? 0 : damp(selGlow.material.opacity, 0, 8, dt);
    selGlow.visible = selGlow.material.opacity > 0.01;
  }
  function updateEffects(t) {
    for (const s of strips) updateStrip(s, t);
    if (ledFollow && t < ledFollow.until && ledFollow.strip) {
      ledFollow.strip.group.getWorldPosition(ledLight.position);
      facingOf(ledFollow.rec, _v2);
      ledLight.position.addScaledVector(_v2, 0.6);
      ledLight.color.copy(Math.sin(t * 5) > 0 ? COL.wBlue : COL.wGold);
      const env = Math.min(1, (ledFollow.until - t) / 0.7);
      ledLight.intensity = (7 + 3 * Math.sin(t * 10)) * env;
    } else { ledLight.intensity = 0; ledFollow = null; }
    for (let i = snapRings.length - 1; i >= 0; i--) {
      const r = snapRings[i], lt = t - r.start;
      if (lt > 0.95) { scene.remove(r.sp); r.sp.material.dispose(); snapRings.splice(i, 1); continue; }
      r.sp.scale.setScalar(r.base * (0.6 + lt * 3.2));
      r.sp.material.opacity = 1 - lt / 0.95;
    }
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    kiosk.ring.material.opacity = 0.55 + 0.4 * pulse;
    kiosk.ring2.scale.setScalar(1 + ((t * 0.6) % 1) * 0.6);
    kiosk.ring2.material.opacity = 0.7 * (1 - ((t * 0.6) % 1));
  }

  function frame() {
    const dt = Math.min(clock.getDelta(), 1 / 20);
    const t = clock.elapsedTime;
    if (!onScreen && frameCount > 2) return;
    frameCount++;
    updateFixtures(dt);
    if (cam.flying) {
      springStep(camera.position, cam.vPos, cam.pos, dt);
      springStep(controls.target, cam.vTgt, cam.tgt, dt);
      if (camera.position.distanceToSquared(cam.pos) < 1e-4 && controls.target.distanceToSquared(cam.tgt) < 1e-4 && cam.vPos.lengthSq() < 1e-4) cam.flying = false;
    }
    controls.update();
    if (pointer && !pointer.buttons && !cam.flying) setHover(pickAt(pointer.x, pointer.y));
    updateRecs(t, dt);
    updateWalls(dt, xrayAmt);
    updatePath(t, dt);
    updateEffects(t);
    const selRec = recs.get(state.selectedId) || null;
    const hovRec = hoverId && hoverId !== state.selectedId ? recs.get(hoverId) : null;
    setPin(pins.sel, selRec); placePin(pins.sel, selRec);
    setPin(pins.hov, hovRec); placePin(pins.hov, hovRec);
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    renderer.render(scene, camera);
  }

  // ================================================================ PUBLIC API
  function updateState(app = {}) {
    if (!app || typeof app !== 'object') return;
    if (Array.isArray(app.slots)) for (const s of app.slots) { const r = s && recs.get(s.id); if (r) r.slot = s; }
    const selKeys = ['selectedSlotId', 'selectedId', 'selected'];
    for (const k of selKeys) if (k in app) { const v = app[k]; state.selectedId = v == null ? null : String(typeof v === 'object' ? v.id : v); break; }
    const matchKey = ['searchMatchIds', 'searchMatches', 'matchIds', 'matches', 'matchingSlotIds'].find((k) => k in app);
    if (matchKey) state.matchIds = new Set(toIds(app[matchKey]));
    if ('bomSlotIds' in app) state.bomIds = new Set(toIds(app.bomSlotIds));
    const badKey = ['bomMissingSlotIds', 'bomShortSlotIds'].find((k) => k in app);
    if (badKey) state.bomBadIds = new Set(toIds(app[badKey]));
    if ('cleanupRouteSlotIds' in app) state.routeIds = toIds(app.cleanupRouteSlotIds).filter((id) => recs.has(id));
    if (typeof app.viewMode === 'string') state.viewMode = ['explore', 'pit', 'health', 'heatmap'].includes(app.viewMode) ? app.viewMode : 'explore';
    if ('lidOpen' in app) state.lidOpen = !!app.lidOpen;
    if ('xrayMode' in app) state.xrayMode = !!app.xrayMode;
    if ('wledPulseSlotId' in app) {
      const w = app.wledPulseSlotId ?? null;
      const nonce = app.wledPulseNonce ?? app.wledPulseAt ?? null;
      const key = w == null ? null : `${w}|${nonce ?? ''}`;
      if (key && key !== state.lastWled) triggerWledLightUp(String(w));
      state.lastWled = key;
    }
    refreshDerived();
    pathDirty = true;
  }
  function syncFixturePositions() {
    for (const fr of fixtureRecs.values()) {
      const def = fixtureList.find((f) => f && f.id === fr.id);
      if (!def) continue;
      if (Number.isFinite(def.x)) fr.target.x = def.x;
      if (Number.isFinite(def.z)) fr.target.z = def.z;
      if (Number.isFinite(def.rotY)) fr.target.rotY = def.rotY;
    }
  }
  function getSlotWorldPosition(slotId) {
    const rec = recs.get(slotId);
    if (!rec) return null;
    const p = worldPos(rec, new V3());
    return { x: p.x, y: p.y, z: p.z };
  }
  function getWalkDistanceFt(slotId) {
    const rec = recs.get(slotId);
    return rec ? walkDistance(rec) : 0;
  }

  // initial frame: snap Omega boxes to their resting spots before anything renders
  resize();
  refreshDerived();
  refreshMovers(true);
  renderer.shadowMap.needsUpdate = true;
  renderer.setAnimationLoop(frame);

  return { updateState, focusSlot, setCameraPreset, triggerWledLightUp, syncFixturePositions, getSlotWorldPosition, getWalkDistanceFt, triggerReturnSnap, resize };
}
