// Team 1351 Full-Room 3D Inventory — Real Corridor Layout (updated from 360° walkthrough).
// Pure browser ES Module. Zero dependencies, no Node imports, no DOM access.
// Units: 1 unit = 1 ft. Right-handed, Y-up.
// Room corridor spans X: [-6.0, +6.0] (12 ft wide) × Z: [-16.5, +16.5] (33 ft long).
// Entry door is at Front-Left (Z = +16.5); Twin Husky cabinets + Air Compressor are at Back (Z = -16.5).
// A fixture with rotation rotY faces world direction (sin rotY, cos rotY); its local +X runs along (cos rotY, -sin rotY).

// ---------------------------------------------------------------------------
// Category colour grammar (Wilmot's Warehouse style: one colour per family)
// ---------------------------------------------------------------------------
export const CATEGORY_META = {
  fasteners:  { label: 'Fasteners & Hardware',        color: '#3b82f6', short: 'FST' },
  motion:     { label: 'Motion & Power Transmission', color: '#f97316', short: 'MOT' },
  electrical: { label: 'Electrical & Wiring',         color: '#eab308', short: 'ELE' },
  controls:   { label: 'Controls & Sensors',          color: '#a855f7', short: 'CTL' },
  tools:      { label: 'Hand & Power Tools',          color: '#ef4444', short: 'TLS' },
  raw_stock:  { label: 'Raw Stock & Lumber',          color: '#94a3b8', short: 'STK' },
  pneumatics: { label: 'Pneumatics & Air',            color: '#06b6d4', short: 'PNU' },
  battery:    { label: 'Robot Batteries',             color: '#22c55e', short: 'BAT' },
  cargo:      { label: 'Robots, Bumpers & Pit Cargo', color: '#ec4899', short: 'CRG' },
};

// ---------------------------------------------------------------------------
// Fixtures (mutated in place by the 2D floorplan editor)
// ---------------------------------------------------------------------------
// Bays 1–3 sit over open robot parking space (y = 3.10..6.10); Bays 4–6 run full height (0.55..5.90).
const OVER_ROBOT_SHELF_Y = { A: 6.10, B: 5.35, C: 4.60, D: 3.85, E: 3.10 };
const FULL_WIRE_SHELF_Y  = { A: 5.90, B: 4.55, C: 3.15, D: 1.85, E: 0.55 };

export const FIXTURES = [
  // ===================== RIGHT WALL (Front +Z → Back -Z, rotY = -PI/2) =====================
  {
    id: 'SAFETY-CLEAN', name: 'Entry Safety & Shop Vac Wall', type: 'safety_wall',
    x: 3.3, z: 15.6, rotY: Math.PI, w: 3.6, d: 1.4, h: 6.2, y: 0,
    color: '#dc2626', editable: true,
  },
  {
    id: 'ENTRY-RACK', name: 'Front-Right Black Wire Rack', type: 'entry_rack',
    x: 5.15, z: 13.6, rotY: -Math.PI / 2, w: 3.2, d: 1.6, h: 5.4, y: 0,
    color: '#334155', editable: true, tiers: 3,
  },
  {
    id: 'OMEGA-CASE', name: 'Omega Case (Team 1351 Mega Case)', type: 'omega_case',
    x: 4.65, z: 8.6, rotY: -Math.PI / 2, w: 6.0, d: 2.5, h: 6.33, y: 0,
    color: '#2b2f36', editable: true, upperCols: 4, upperRows: 4, batteryCols: 3, batteryRows: 4,
  },
  {
    id: 'L-RACK-BACK', name: 'Wire Rack Bays 1–3 (Over-Robot)', type: 'wire_rack',
    x: 5.15, z: 0.5, rotY: -Math.PI / 2, w: 9.3, d: 1.5, h: 6.5, y: 0,
    color: '#c9ced4', editable: true, overRobot: true,
    bays: [
      { bay: 1, localX:  3.1, worldX: 5.15, worldZ:  3.6, w: 3.0 },
      { bay: 2, localX:  0.0, worldX: 5.15, worldZ:  0.5, w: 3.0 },
      { bay: 3, localX: -3.1, worldX: 5.15, worldZ: -2.6, w: 3.0 },
    ],
    shelves: ['A', 'B', 'C', 'D', 'E'], shelfY: { ...OVER_ROBOT_SHELF_Y },
  },
  {
    id: 'L-RACK-LEFT', name: 'Wire Rack Bays 4–6 (Full-Height)', type: 'wire_rack',
    x: 4.95, z: -8.9, rotY: -Math.PI / 2, w: 9.3, d: 2.0, h: 6.5, y: 0,
    color: '#94a3b8', editable: true,
    bays: [
      { bay: 4, localX:  3.1, worldX: 4.95, worldZ: -5.8,  w: 3.0 },
      { bay: 5, localX:  0.0, worldX: 4.95, worldZ: -8.9,  w: 3.0 },
      { bay: 6, localX: -3.1, worldX: 4.95, worldZ: -12.0, w: 3.0 },
    ],
    shelves: ['A', 'B', 'C', 'D', 'E'], shelfY: { ...FULL_WIRE_SHELF_Y },
  },
  {
    id: 'SHOP-PRESS', name: 'Orange Hydraulic Shop Press', type: 'shop_press',
    x: 5.05, z: -14.7, rotY: -Math.PI / 2, w: 2.0, d: 1.6, h: 5.4, y: 0,
    color: '#ea580c', editable: true,
  },

  // ===================== BACK WALL (Z = -16.5, rotY = 0) =====================
  {
    id: 'HUSKY', name: 'Twin Husky Double-Door Cabinets', type: 'cabinet',
    x: 2.2, z: -15.6, rotY: 0, w: 5.6, d: 1.6, h: 6.0, y: 0,
    color: '#374151', editable: true, shelves: 2,
  },
  {
    id: 'AIR-STATION', name: 'Air Compressor & Ladder Corner', type: 'air_station',
    x: -3.4, z: -15.4, rotY: 0, w: 3.4, d: 1.8, h: 4.4, y: 0,
    color: '#0891b2', editable: true,
  },

  // ===================== LEFT WALL (Back -Z → Front +Z, rotY = +PI/2) =====================
  {
    id: 'LUMBER-RACK', name: 'Wooden Raw-Stock & Sheet Rack', type: 'lumber_rack',
    x: -4.65, z: -10.8, rotY: Math.PI / 2, w: 7.4, d: 2.5, h: 4.4, y: 0,
    color: '#b4834b', editable: true,
  },
  {
    id: 'ROBOT-BAY', name: 'Robot Cart & Swerve Testbot Bay', type: 'robot_bay',
    x: -4.55, z: -4.2, rotY: Math.PI / 2, w: 5.4, d: 2.5, h: 3.2, y: 0,
    color: '#0284c7', editable: true,
  },
  {
    id: 'KENNEDY-2', name: 'Kennedy Chest 2 (Mechanical)', type: 'tool_chest',
    x: -5.15, z: 0.5, rotY: Math.PI / 2, w: 2.4, d: 1.5, h: 4.7, y: 0,
    color: '#1f5fbf', editable: true, drawers: 6,
  },
  {
    id: 'KENNEDY-1', name: 'Kennedy Chest 1 (Electrical & Controls)', type: 'tool_chest',
    x: -5.15, z: 3.5, rotY: Math.PI / 2, w: 2.4, d: 1.5, h: 4.7, y: 0,
    color: '#1f5fbf', editable: true, drawers: 5,
  },
  {
    id: 'OVERHEAD-STOCK', name: 'Overhead Cantilever Raw Stock Rack', type: 'stock_rack',
    x: -5.2, z: -1.4, rotY: Math.PI / 2, w: 13.0, d: 1.5, h: 2.4, y: 5.4,
    color: '#f2731c', editable: false, tiers: 3, mountedAbove: ['ROBOT-BAY', 'KENNEDY-2', 'KENNEDY-1'],
  },
  {
    id: 'SAW-STAND', name: 'Rolling Bandsaw / Chop Saw Stand', type: 'saw_stand',
    x: -4.95, z: 6.6, rotY: Math.PI / 2, w: 2.4, d: 1.9, h: 3.2, y: 0,
    color: '#64748b', editable: true,
  },
  {
    id: 'HW-CART', name: 'Rolling Hardware Akro-Bin Cart', type: 'cart',
    x: -5.1, z: 10.2, rotY: Math.PI / 2, w: 2.8, d: 1.6, h: 4.2, y: 0,
    color: '#3a3f47', editable: true, tiers: 3,
  },
];

// ---------------------------------------------------------------------------
// Builders (internal)
// ---------------------------------------------------------------------------
const wr = (controller, startLed, count) => ({ controller, startLed, endLed: startLed + count - 1 });
const it = (id, name, sku, vendor, qty, min, unit = 'ea') => ({ id, name, sku, vendor, qty, min, unit });
const cp = (id, label, spec, fill, colSpan = 1, rowSpan = 1) => ({ id, label, colSpan, rowSpan, fill, spec });
const tl = (id, name, shape, x, y, w, h, present = true, checkedOutBy) =>
  (present ? { id, name, shape, x, y, w, h, present } : { id, name, shape, x, y, w, h, present, checkedOutBy });

const OMEGA_COL_NAMES = ['Upper Col 1 (Left)', 'Upper Col 2', 'Upper Col 3', 'Upper Col 4 (Tubs)'];
const ORGANIZER_SPEC = 'Husky 10-Comp Organizer (17.8"×11.9"×3.7")';
const TUB_SPEC = 'Sterilite Gray Latching Tub (16.6"×11.6"×6.6")';
const SHELF_LED = 28;

function rackLed(bay, shelf) {
  return wr('wled-rack', ((bay - 1) * 5 + 'ABCDE'.indexOf(shelf)) * SHELF_LED, SHELF_LED);
}

function omegaUpper(col, row, d) {
  const letter = 'ABCD'[row]; // row 0 = top (physical D), row 3 = bottom (physical A)
  const id = `MC-${col + 1}${letter}`;
  return {
    id, fixtureId: 'OMEGA-CASE', zone: 'omega_upper', col, row,
    breadcrumb: ['Storage Corridor', 'Omega Case', OMEGA_COL_NAMES[col], id],
    containerSpec: d.kind === 'organizer' ? ORGANIZER_SPEC : TUB_SPEC,
    wledRange: wr('wled-omega', (col * 4 + row) * 12, 12),
    photoStyle: d.kind === 'organizer' ? 'organizer_10comp' : 'tub_clear',
    ...(d.kind === 'organizer' ? { compartmentGrid: { cols: 5, rows: 2 } } : {}),
    ...d,
  };
}

function rackShelf(fixtureId, bay, shelf, d) {
  const id = `${shelf}${bay}`;
  const rackName = fixtureId === 'L-RACK-BACK' ? 'Right Wall Rack (Bays 1–3)' : 'Right Wall Rack (Bays 4–6)';
  return {
    id, fixtureId, zone: fixtureId === 'L-RACK-BACK' ? 'rack_back' : 'rack_left', bay, shelf,
    breadcrumb: ['Storage Corridor', rackName, `Bay ${bay}`, `Shelf ${shelf}`, id],
    wledRange: rackLed(bay, shelf),
    ...d,
  };
}

function kennedyDrawer(chest, drawerIdx, d) {
  const id = `K${chest}-${drawerIdx + 1}`;
  const name = chest === 1 ? 'Kennedy Chest 1 (Electrical)' : 'Kennedy Chest 2 (Mechanical)';
  const base = chest === 1 ? 840 : 890;
  return {
    id, fixtureId: `KENNEDY-${chest}`, zone: `kennedy_${chest}`, drawerIdx,
    kind: 'drawer', tracking: 'tool',
    breadcrumb: ['Storage Corridor', name, `Drawer ${drawerIdx + 1}`, id],
    containerSpec: 'Kennedy 29" Stacked Roller Cabinet Drawer, Kaizen foam',
    wledRange: wr('wled-rack', base + drawerIdx * 10, 10),
    photoStyle: 'kennedy_drawer',
    ...d,
  };
}

function battery(n, col, row, b) {
  const id = `BAT-${String(n).padStart(2, '0')}`;
  return {
    id, fixtureId: 'OMEGA-CASE', zone: 'omega_battery', col, row,
    kind: 'battery', label: id.replace('-', ' '), title: `Battery ${String(n).padStart(2, '0')} — "${b.tag}"`,
    breadcrumb: ['Storage Corridor', 'Omega Case', 'Lower-Left Battery Rack', `Row ${row + 1}`, id],
    containerSpec: '3×4 MK Battery Rack Cell w/ SB50 Lead (Lower-Left)',
    category: 'battery', tracking: 'battery', goesToComp: b.state !== 'quarantine',
    picksPerWeek: b.picks,
    wledRange: wr('wled-omega', 264 + (n - 1) * 6, 6),
    photoStyle: 'battery_mk',
    aliases: ['battery', 'robot battery', 'bat', 'sla', '12v', b.tag.toLowerCase(), `battery ${n}`],
    items: [it(`${id.toLowerCase()}-cell`, 'MK ES17-12 12V 18Ah SLA', 'ES17-12', 'MK Battery', 1, 1)],
    battery: { v: b.v, r: b.r, cyc: b.cyc, state: b.state, note: b.note },
  };
}

// ---------------------------------------------------------------------------
// Slots — matched to actual photographed labels + best-guess FRC contents
// ---------------------------------------------------------------------------
const RAW_SLOTS = [
  // ======================= OMEGA CASE — UPPER 4×4 ==========================
  // Verified from IMG_1308 upright crop:
  // Col 1 (top→bottom): D1 "MISC", C1 "WOOD SCREWS", B1 "Other 10-32", A1 "10-32 BHCS"
  omegaUpper(0, 0, {
    kind: 'organizer', label: 'MISC', title: 'Misc Hardware, Pins, Clips & Rivets (D1)',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 18,
    aliases: ['misc', 'pins', 'clips', 'cotter', 'rivnut', 'd1', 'miscellaneous', 'retaining clip'],
    items: [
      it('mc1a-pins', 'Clevis & Hitch Pins (assorted)', '98335A040', 'McMaster-Carr', 28, 15),
      it('mc1a-rivnut', '10-32 Al Rivet Nut', '94020A331', 'McMaster-Carr', 36, 25),
      it('mc1a-316s', '3/16" Al Rivet, 0.126–0.187" grip (pit backup)', '97524A305', 'McMaster-Carr', 45, 100),
      it('mc1a-rubber', 'Rubber Bumpers & Grommets', '9540K12', 'McMaster-Carr', 24, 10),
    ],
    compartments: [
      cp('c1', 'Clevis Pins', '3/16" & 1/4" steel clevis pins', 0.68),
      cp('c2', 'Hitch Clips', 'Hairpin cotter clips', 0.74),
      cp('c3', '10-32 Rivnut', '10-32 aluminum rivet nuts', 0.42),
      cp('c4', '3/16" Rivet', '3/16" Al pop rivets (pit refill)', 0.18),
      cp('c5', 'Grommets', 'Rubber wire pass-through grommets', 0.62),
      cp('c6', 'Springs Sm', 'Small tension & compression springs', 0.48),
      cp('c7', 'Set Screws', '10-32 & 8-32 cup-point set screws', 0.55),
      cp('c8', 'Thumb Screws', '10-32 knurled thumb screws', 0.35),
      cp('c9', 'Dowel Pins', '1/8" & 3/16" stainless dowels', 0.70),
      cp('c10', 'Bumpers/Pads', 'Adhesive rubber feet & foam tape', 0.60),
    ],
  }),
  omegaUpper(0, 1, {
    kind: 'organizer', label: 'WOOD SCREWS', title: 'Wood & Bumper Screws (C1)',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 14,
    aliases: ['wood screw', 'wood screws', 'self tapping', 'tek screw', 'drywall screw', 'bumper screws', 'c1'],
    items: [
      it('mc1b-8x34', '#8 × 3/4" Wood Screw (bumpers)', '90031A148', 'McMaster-Carr', 180, 100),
      it('mc1b-10tek', '#10 × 3/4" Self-Drilling Tek Screw', '90316A125', 'McMaster-Carr', 75, 50),
      it('mc1b-6pc', '#6 × 3/8" Pan Head (polycarb)', '90190A146', 'McMaster-Carr', 60, 50),
    ],
    compartments: [
      cp('c1', '#8 × 1/2" Wood', '#8 × 1/2" flat head wood screw', 0.66),
      cp('c2', '#8 × 3/4" Wood', '#8 × 3/4" (bumper corner blocks)', 0.78, 2),
      cp('c3', '#10 × 1" Wood', '#10 × 1" flat head wood screw', 0.50),
      cp('c4', '#10 × 1.5" Wood', '#10 × 1-1/2" (bumper backing)', 0.41),
      cp('c5', '#8 Self-Tap', '#8 × 1/2" pan head sheet metal', 0.57),
      cp('c6', '#10 Tek', '#10 × 3/4" self-drilling hex washer', 0.36),
      cp('c7', 'Drywall 1-5/8"', '#6 × 1-5/8" coarse drywall (field props)', 0.84),
      cp('c8', '#6 Polycarb', '#6 × 3/8" pan head for polycarb panels', 0.29),
      cp('c9', 'Finish Washer', '#8 nickel finish washers', 0.46),
    ],
  }),
  omegaUpper(0, 2, {
    kind: 'organizer', label: 'OTHER 10-32', title: 'Other #10-32: Flat-Head, Flange & Specialty (B1)',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 24,
    aliases: ['other 10-32', 'fhcs', 'flat head', 'countersunk', 'low profile', 'flange bolt', 'b1', '10-32'],
    items: [
      it('mc1c-fh50', '10-32 × 1/2" FHCS, Black-Oxide', '91253A831', 'McMaster-Carr', 95, 50),
      it('mc1c-fh75', '10-32 × 3/4" FHCS, Black-Oxide', '91253A833', 'McMaster-Carr', 70, 50),
      it('mc1c-low', '10-32 × 1/2" Low-Profile SHCS', '92855A312', 'McMaster-Carr', 55, 40),
    ],
    compartments: [
      cp('c1', 'FHCS 3/8"', '#10-32 × 0.375" flat head', 0.54),
      cp('c2', 'FHCS 1/2"', '#10-32 × 0.50" flat head (hubs)', 0.78),
      cp('c3', 'FHCS 3/4"', '#10-32 × 0.75" flat head', 0.62),
      cp('c4', 'FHCS 1"', '#10-32 × 1.00" flat head', 0.38),
      cp('c5', 'Low-Prof 1/2"', '#10-32 × 0.50" low-profile SHCS', 0.65),
      cp('c6', 'Low-Prof 3/4"', '#10-32 × 0.75" low-profile SHCS', 0.44),
      cp('c7', 'Flange 1/2"', '#10-32 × 0.50" serrated flange bolt', 0.52),
      cp('c8', 'Thread-Form', '#10-32 thread-forming screw (2×1 tube)', 0.70),
      cp('c9', 'Stainless 1/2"', '#10-32 × 0.50" 18-8 stainless', 0.48),
      cp('c10', 'Csk Washer', '#10 countersunk finishing washer', 0.32),
    ],
  }),
  omegaUpper(0, 3, {
    kind: 'organizer', label: '10-32 BHCS', title: '#10-32 Button-Head Cap Screws (A1)',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 48,
    aliases: ['10-32 bhcs', 'bhcs', 'button head', '10-32', '10 32', 'a1', 'button screw'],
    items: [
      it('mc1d-bh375', '10-32 × 3/8" Button Head (BHCS)', '91255A266', 'McMaster-Carr', 260, 150),
      it('mc1d-bh500', '10-32 × 1/2" Button Head (BHCS)', '91255A268', 'McMaster-Carr', 210, 120),
      it('mc1d-bh750', '10-32 × 3/4" Button Head (BHCS)', '91255A270', 'McMaster-Carr', 140, 100),
      it('mc1d-bh100', '10-32 × 1" Button Head (BHCS)', '91255A272', 'McMaster-Carr', 90, 60),
    ],
    compartments: [
      cp('c1', '0.25" BHCS', '#10-32 × 0.25" button head', 0.62),
      cp('c2', '0.375" BHCS', '#10-32 × 0.375" button head', 0.90, 2),
      cp('c3', '0.50" BHCS', '#10-32 × 0.50" button head', 0.85, 2),
      cp('c4', '0.625" BHCS', '#10-32 × 0.625" button head', 0.58),
      cp('c5', '0.75" BHCS', '#10-32 × 0.75" button head', 0.72),
      cp('c6', '1.00" BHCS', '#10-32 × 1.00" button head', 0.60),
      cp('c7', '1.25" BHCS', '#10-32 × 1.25" button head', 0.45),
      cp('c8', '1.50" BHCS', '#10-32 × 1.50" button head', 0.38),
    ],
  }),

  // Col 2 (top→bottom): D2 "ZIP TIES", C2 "BEARINGS", B2 ">2" BHCS & SHCS", A2 "10-32 SHCS"
  omegaUpper(1, 0, {
    kind: 'organizer', label: 'ZIP TIES', title: 'Zip Ties & Cable Mounts (D2)',
    category: 'electrical', tracking: 'stock', goesToComp: true, picksPerWeek: 52,
    current: 'BENCH', checkedOutBy: 'Keiju / Electrical',
    aliases: ['zip tie', 'zipties', 'cable tie', 'tie wraps', 'cable management', 'd2'],
    items: [
      it('mc2a-8nat', '8" Natural Nylon Zip Tie (50 lb)', '7130K25', 'McMaster-Carr', 300, 200),
      it('mc2a-4blk', '4" Black UV Zip Tie (18 lb)', '7130K13', 'McMaster-Carr', 450, 200),
      it('mc2a-mount', 'Adhesive Zip Tie Mount, 3/4"', '7621K11', 'McMaster-Carr', 22, 40),
    ],
    compartments: [
      cp('c1', '4" Black', '4" × 18 lb UV-black', 0.90),
      cp('c2', '8" Natural', '8" × 50 lb natural nylon', 0.76, 2),
      cp('c3', '8" Black', '8" × 50 lb UV-black', 0.58),
      cp('c4', '11" Heavy', '11" × 75 lb heavy duty', 0.44),
      cp('c5', '14" Heavy', '14" × 120 lb (bumper/cart)', 0.35),
      cp('c6', 'Adh. Mounts', '3/4" adhesive tie mounts', 0.15),
      cp('c7', 'Screw Mounts', '#8 screw-down tie mounts', 0.52),
      cp('c8', 'Velcro Strap', '8" One-Wrap straps (pit)', 0.63),
      cp('c9', 'Releasable', 'Releasable 8" ties', 0.37),
    ],
  }),
  omegaUpper(1, 1, {
    kind: 'organizer', label: 'BEARINGS', title: 'Flanged Hex & Round Bearings (C2)',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 26,
    aliases: ['bearing', 'bearings', 'flanged bearing', 'hex bearing', 'ball bearing', 'thrust washer', 'c2'],
    items: [
      it('mc2b-hex12', '1/2" Hex Flanged Bearing (1.125" OD)', 'WCP-0040', 'WestCoast Products', 22, 12),
      it('mc2b-hex38', '3/8" Hex Flanged Bearing (0.875" OD)', 'WCP-0042', 'WestCoast Products', 8, 6),
      it('mc2b-r8', '1/2" Round Flanged Bearing (FR8-2RS)', 'WCP-0029', 'WestCoast Products', 14, 8),
    ],
    compartments: [
      cp('c1', '1/2" Hex Flng', '1/2" hex bore × 1.125" OD flanged', 0.72, 2),
      cp('c2', '3/8" Hex Flng', '3/8" hex bore × 0.875" OD flanged', 0.48),
      cp('c3', 'FR8-2RS', '1/2" round × 1.125" OD flanged (FR8-2RS)', 0.60),
      cp('c4', 'R6-2RS', '3/8" round × 0.875" OD (R6-2RS)', 0.40),
      cp('c5', 'ThunderHex Brg', '1/2" rounded-hex bearing, 1.125" OD', 0.35),
      cp('c6', 'Needle Brg', '1/2" ID needle roller bearing', 0.38),
      cp('c7', 'Thrust Wshr', '1/2" ID PTFE thrust washer', 0.81),
      cp('c8', 'MK4i Brg', 'SDS MK4i 1.125" × 1.625" wheel bearing', 0.55, 2),
    ],
  }),
  omegaUpper(1, 2, {
    kind: 'organizer', label: '>2" BHCS & SHCS', title: 'Long (>2") #10-32 BHCS & SHCS Bolts (B2)',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 21,
    aliases: ['long bolts', '2 inch bolt', '2.5 inch', '3 inch', 'tube bolt', 'through bolt', 'b2', '10-32'],
    items: [
      it('mc2c-2000', '10-32 × 2" Black-Oxide SHCS', '91251A354', 'McMaster-Carr', 55, 40),
      it('mc2c-2500', '10-32 × 2-1/2" Black-Oxide SHCS (tube-through)', '91251A356', 'McMaster-Carr', 18, 25),
      it('mc2c-3000', '10-32 × 3" Black-Oxide SHCS', '91251A358', 'McMaster-Carr', 26, 20),
    ],
    compartments: [
      cp('c1', '2.00" SHCS', '#10-32 × 2.0" socket head', 0.55),
      cp('c2', '2.25" SHCS', '#10-32 × 2.25" socket head', 0.42),
      cp('c3', '2.50" SHCS', '#10-32 × 2.5" (2×1 tube-through)', 0.16, 2),
      cp('c4', '2.75" SHCS', '#10-32 × 2.75" socket head', 0.48),
      cp('c5', '3.00" SHCS', '#10-32 × 3.0" socket head', 0.52),
      cp('c6', '3.50" SHCS', '#10-32 × 3.5" socket head', 0.34),
      cp('c7', '2.00" BHCS', '#10-32 × 2.0" button head', 0.60),
      cp('c8', '2.50" BHCS', '#10-32 × 2.5" button head', 0.44),
      cp('c9', '3.00" BHCS', '#10-32 × 3.0" button head', 0.31),
    ],
  }),
  omegaUpper(1, 3, {
    kind: 'organizer', label: '10-32 SHCS', title: '#10-32 Socket-Head Cap Screws (A2)',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 58,
    aliases: ['10-32', '10 32', '#10', '10-32 shcs', 'shcs', 'socket head', 'main bolt', 'a2'],
    items: [
      it('mc2d-0500', '10-32 × 1/2" Black-Oxide SHCS', '91251A344', 'McMaster-Carr', 140, 100),
      it('mc2d-0750', '10-32 × 3/4" Black-Oxide SHCS', '91251A346', 'McMaster-Carr', 210, 100),
      it('mc2d-1000', '10-32 × 1" Black-Oxide SHCS', '91251A348', 'McMaster-Carr', 120, 75),
      it('mc2d-1500', '10-32 × 1-1/2" Black-Oxide SHCS', '91251A352', 'McMaster-Carr', 64, 50),
    ],
    compartments: [
      cp('c1', '0.25" SHCS', '#10-32 × 0.25" socket head', 0.58),
      cp('c2', '0.375" SHCS', '#10-32 × 0.375" socket head', 0.82),
      cp('c3', '0.50" SHCS', '#10-32 × 0.50" socket head', 0.85, 2),
      cp('c4', '0.625" SHCS', '#10-32 × 0.625" socket head', 0.61),
      cp('c5', '0.75" SHCS', '#10-32 × 0.75" socket head', 0.90, 2),
      cp('c6', '1.00" SHCS', '#10-32 × 1.00" socket head', 0.70),
      cp('c7', '1.25" SHCS', '#10-32 × 1.25" socket head', 0.46),
      cp('c8', '1.50" SHCS', '#10-32 × 1.50" socket head', 0.37),
    ],
  }),

  // Col 3 (top→bottom): D3 "8-32 AND 1/4-20", C3 "Shaft Stuff", B3 "Electrical", A3 "NUTS"
  omegaUpper(2, 0, {
    kind: 'organizer', label: '8-32 & 1/4-20', title: '#8-32 and 1/4-20 Bolts (D3)',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 27,
    aliases: ['8-32', '8 32', '1/4-20', 'quarter twenty', 'quarter inch bolt', 'gearbox bolt', 'd3'],
    items: [
      it('mc3a-832-38', '8-32 × 3/8" Black-Oxide SHCS', '91251A192', 'McMaster-Carr', 160, 100),
      it('mc3a-832-75', '8-32 × 3/4" Black-Oxide SHCS', '91251A196', 'McMaster-Carr', 90, 75),
      it('mc3a-1420-75', '1/4-20 × 3/4" Black-Oxide SHCS', '91251A540', 'McMaster-Carr', 70, 50),
      it('mc3a-1420-15', '1/4-20 × 1-1/2" Black-Oxide SHCS', '91251A546', 'McMaster-Carr', 45, 40),
    ],
    compartments: [
      cp('c1', '8-32 × 3/8"', '#8-32 × 0.375" SHCS', 0.86),
      cp('c2', '8-32 × 1/2"', '#8-32 × 0.50" SHCS', 0.63),
      cp('c3', '8-32 × 3/4"', '#8-32 × 0.75" SHCS', 0.58),
      cp('c4', '8-32 × 1-1/2"', '#8-32 × 1.50" (VersaPlanetary)', 0.45),
      cp('c5', '8-32 × 2"', '#8-32 × 2.00" SHCS', 0.38),
      cp('c6', '1/4-20 × 1/2"', '1/4-20 × 0.50" SHCS', 0.60),
      cp('c7', '1/4-20 × 3/4"', '1/4-20 × 0.75" SHCS', 0.72),
      cp('c8', '1/4-20 × 1"', '1/4-20 × 1.00" SHCS', 0.55),
      cp('c9', '1/4-20 × 1.5"', '1/4-20 × 1.50" SHCS', 0.49),
      cp('c10', '1/4-20 × 2.5"', '1/4-20 × 2.50" pivot bolt', 0.28),
    ],
  }),
  omegaUpper(2, 1, {
    kind: 'organizer', label: 'SHAFT STUFF', title: 'Shaft Collars, Hex Spacers & Snap Rings (C3)',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 33,
    aliases: ['shaft stuff', 'spacer', 'hex spacer', 'shaft collar', 'collar', 'snap ring', 'circlip', 'keystock', 'c3'],
    items: [
      it('mc3b-hs125', '1/2" Hex Delrin Spacer, 1/8"', 'WCP-0119', 'WestCoast Products', 64, 40),
      it('mc3b-collar', '1/2" Hex Shaft Collar (clamping)', 'WCP-0131', 'WestCoast Products', 14, 12),
      it('mc3b-snap', '1/2" External Retaining Ring', '98408A138', 'McMaster-Carr', 48, 30),
    ],
    compartments: [
      cp('c1', '1/8" Hex Spcr', '1/2" hex ID × 1/8" Delrin', 0.80),
      cp('c2', '1/4" Hex Spcr', '1/2" hex ID × 1/4" Delrin', 0.66),
      cp('c3', '1/2" Hex Spcr', '1/2" hex ID × 1/2" Delrin', 0.52),
      cp('c4', '1" Hex Spcr', '1/2" hex ID × 1" Al', 0.31),
      cp('c5', '1/2" Collar', '1/2" hex clamping shaft collar', 0.42),
      cp('c6', '3/8" Collar', '3/8" hex clamping shaft collar', 0.44),
      cp('c7', 'Snap Rings', '1/2" external retaining rings', 0.68),
      cp('c8', 'Machine Keys', '2mm / 1/8" motor shaft keys', 0.58),
      cp('c9', 'Shim Washers', '1/2" ID steel arbor shims', 0.74),
      cp('c10', 'ThunderHex Spcr', '1/2" rounded-hex × 1/4" spacer', 0.0),
    ],
  }),
  omegaUpper(2, 2, {
    kind: 'organizer', label: 'ELECTRICAL', title: 'Electrical: Anderson, Wago, Ferrules & JST (B3)',
    category: 'electrical', tracking: 'stock', goesToComp: true, picksPerWeek: 41,
    current: 'BENCH', checkedOutBy: 'Controls / Electrical',
    aliases: ['electrical', 'anderson', 'powerpole', 'pp45', 'wago', 'lever nut', 'ferrule', 'jst', 'dupont', 'crimp', 'b3'],
    items: [
      it('mc3c-pp45r', 'Anderson PP45 Housing, Red', '1327G6', 'Anderson Power', 60, 40),
      it('mc3c-pp45c', 'Anderson PP45 Contact, 10–14 AWG', '261G2', 'Anderson Power', 70, 50),
      it('mc3c-wago412', 'Wago 221-412 Lever Nut (2-port)', '221-412', 'Wago', 46, 30),
      it('mc3c-ferr18', '18 AWG Insulated Ferrule', 'FER-18', 'Generic', 180, 100),
    ],
    compartments: [
      cp('c1', 'PP45 Red', 'Anderson PP45 housing, red', 0.74),
      cp('c2', 'PP45 Black', 'Anderson PP45 housing, black', 0.70),
      cp('c3', 'PP Contacts', 'PP15/30/45 contacts, 10–20 AWG', 0.50),
      cp('c4', 'Wago 221-412', '2-port lever nut', 0.62),
      cp('c5', 'Wago 221-413', '3-port lever nut', 0.40),
      cp('c6', 'Ferrule 18', '18 AWG insulated ferrule (PDH/Spark)', 0.85),
      cp('c7', 'Ferrule 22', '22 AWG insulated ferrule (CAN)', 0.56),
      cp('c8', 'JST-PH', 'JST-PH 2/4/6-pin housings + pins', 0.34),
      cp('c9', 'Dupont', '0.1" Dupont housings (DIO/PWM)', 0.50),
      cp('c10', 'Ring 1/4"', '6 AWG 1/4" ring lugs (battery)', 0.33),
    ],
  }),
  omegaUpper(2, 3, {
    kind: 'organizer', label: 'NUTS', title: 'Nylocks, Keps Nuts & Washers (A3)',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 46,
    aliases: ['nuts', 'nut', 'nylock', 'lock nut', 'locknut', 'keps', '10-32 nut', '8-32 nut', '1/4-20 nut', 'washer', 'a3'],
    items: [
      it('mc3d-nyl1032', '10-32 Nylon-Insert Locknut', '91831A411', 'McMaster-Carr', 220, 150),
      it('mc3d-nyl1420', '1/4-20 Nylon-Insert Locknut', '91831A029', 'McMaster-Carr', 110, 75),
      it('mc3d-keps', '10-32 Keps Nut (external tooth)', '96278A411', 'McMaster-Carr', 85, 75),
      it('mc3d-wshr', '#10 SAE Flat Washer, 18-8', '92141A011', 'McMaster-Carr', 400, 200),
    ],
    compartments: [
      cp('c1', '10-32 Nylock', '10-32 nylon-insert locknut', 0.88, 2),
      cp('c2', '8-32 Nylock', '8-32 nylon-insert locknut', 0.72),
      cp('c3', '1/4-20 Nylock', '1/4-20 nylon-insert locknut', 0.80),
      cp('c4', '10-32 Keps', '10-32 Keps nut, zinc', 0.54),
      cp('c5', 'Thin Nylock', '10-32 thin jam locknut', 0.42),
      cp('c6', '#10 Washer', '#10 SAE flat washer', 0.95),
      cp('c7', '1/4" Washer', '1/4" SAE flat washer', 0.82),
      cp('c8', '#10 Fender', '#10 × 1" OD fender washer', 0.48),
      cp('c9', 'Nylon Wshr', '#10 nylon insulating washer', 0.73),
    ],
  }),

  // Col 4 (4 Gray Translucent Sterilite Latch Tubs — top to bottom)
  omegaUpper(3, 0, {
    kind: 'tub', label: 'MOTORS / ESC', title: 'Sterilite Tub 4: Spare Motors & Controllers',
    category: 'electrical', tracking: 'exact', goesToComp: true, picksPerWeek: 9,
    aliases: ['motor', 'kraken', 'falcon', 'neo', 'vortex', 'neo 550', 'spark max', 'spark flex', 'motor controller', 'sterilite'],
    items: [
      it('mc4a-k60', 'Kraken X60 (Talon FX integrated)', 'WCP-0940', 'WestCoast Products', 3, 2),
      it('mc4a-vortex', 'NEO Vortex Brushless Motor', 'REV-21-1652', 'REV Robotics', 2, 2),
      it('mc4a-neo550', 'NEO 550 Brushless Motor', 'REV-21-1651', 'REV Robotics', 4, 2),
      it('mc4a-flex', 'Spark Flex Motor Controller', 'REV-11-2159', 'REV Robotics', 1, 2),
      it('mc4a-max', 'Spark MAX Motor Controller', 'REV-11-2158', 'REV Robotics', 3, 2),
    ],
  }),
  omegaUpper(3, 1, {
    kind: 'tub', label: 'SENSORS', title: 'Sterilite Tub 3: Encoders, IMUs & Sensors',
    category: 'controls', tracking: 'exact', goesToComp: true, picksPerWeek: 7,
    aliases: ['sensor', 'encoder', 'cancoder', 'pigeon', 'gyro', 'imu', 'limit switch', 'beam break', 'canrange', 'through bore'],
    items: [
      it('mc4b-cancoder', 'CTRE CANcoder', 'CTRE-CANCODER', 'CTR Electronics', 2, 2),
      it('mc4b-pigeon', 'CTRE Pigeon 2.0 IMU', 'CTRE-PIGEON2', 'CTR Electronics', 1, 1),
      it('mc4b-tbe', 'REV Through Bore Encoder', 'REV-11-1271', 'REV Robotics', 3, 2),
      it('mc4b-canrange', 'CTRE CANrange ToF Sensor', 'CTRE-CANRANGE', 'CTR Electronics', 2, 2),
      it('mc4b-limit', 'Limit Switch (roller lever)', 'am-3313', 'AndyMark', 6, 4),
    ],
  }),
  omegaUpper(3, 2, {
    kind: 'tub', label: 'GUSSETS & BRKTS', title: 'Sterilite Tub 2: Gussets, Brackets & Pit Plates',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 11,
    aliases: ['gusset', 'gussets', 'bracket', 'plate', 'l-bracket', 'corner gusset', 'pit spares'],
    items: [
      it('mc4c-gus90', '90° Aluminum Box-Tube Gusset', 'WCP-0541', 'WestCoast Products', 16, 8),
      it('mc4c-gusT', 'T-Gusset 1×1 / 2×1 Tube', 'WCP-0543', 'WestCoast Products', 12, 8),
      it('mc4c-rio', 'NI roboRIO 2.0 (pit spare)', 'NI-ROBORIO-2', 'NI', 1, 1),
      it('mc4c-40a', '40A Snap-Action Circuit Breaker', 'am-0500', 'AndyMark', 0, 8),
      it('mc4c-atm10', '10A ATM Mini Blade Fuse', 'ATM-10', 'Littelfuse', 4, 6),
    ],
  }),
  omegaUpper(3, 3, {
    kind: 'tub', label: 'CONTROLS / PNU', title: 'Sterilite Tub 1: Radio, Breakers & Pneumatics',
    category: 'pneumatics', tracking: 'exact', goesToComp: true, picksPerWeek: 6,
    aliases: ['roborio', 'radio', 'vh-109', 'pdh', 'breaker', 'pneumatic', 'solenoid', 'regulator', 'fittings'],
    items: [
      it('mc4d-radio', 'Vivid-Hosting VH-109 Robot Radio', 'VH-109', 'Vivid-Hosting', 2, 1),
      it('mc4d-ph', 'REV Pneumatic Hub', 'REV-11-1852', 'REV Robotics', 1, 1),
      it('mc4d-sol', 'Double Solenoid Valve 12V', 'REV-11-1105', 'REV Robotics', 3, 2),
      it('mc4d-ptc', '1/4" Push-to-Connect Assortment', 'PTC-14-KIT', 'McMaster-Carr', 24, 12),
    ],
  }),

  // ======================= OMEGA CASE — BENCH, POWER, BATTERIES, CARGO ======
  {
    id: 'BENCH', fixtureId: 'OMEGA-CASE', zone: 'omega_bench', kind: 'bench',
    label: 'BENCH', title: 'Omega Maple Workbench & Base Station Monitor',
    breadcrumb: ['Storage Corridor', 'Omega Case', 'Workbench', 'BENCH'],
    containerSpec: '72"×30" Maple Butcher-Block (Monitor right, 15 lb dumbbells left)',
    category: 'tools', tracking: 'exact', goesToComp: true, picksPerWeek: 35,
    wledRange: wr('wled-omega', 192, 48), photoStyle: 'omega_bench',
    aliases: ['workbench', 'bench', 'table', 'omega bench', 'monitor', 'computer', 'dumbbells', 'kiosk'],
    items: [
      it('bn-monitor', 'Base Station Monitor, Keyboard & Mouse (Right)', 'BASE-MON', 'Team 1351', 1, 1),
      it('bn-dumbbells', '15 lb Calibration Dumbbells (pair, Left)', 'DB-15LB', 'Team 1351', 2, 2),
      it('bn-calc', 'Shop Graphing / Pit Keypad', 'CALC-PIT', 'Team 1351', 1, 1),
    ],
  },
  {
    id: 'PWR-01', fixtureId: 'OMEGA-CASE', zone: 'omega_bench', kind: 'power',
    label: 'RED CHARGER', title: 'Lower-Left Red Battery Charger & Beak',
    breadcrumb: ['Storage Corridor', 'Omega Case', 'Lower-Left Power', 'PWR-01'],
    containerSpec: 'Red Portable Power/Charger Unit beside 3×4 Battery Rack',
    category: 'battery', tracking: 'exact', goesToComp: true, picksPerWeek: 22,
    wledRange: wr('wled-omega', 240, 24), photoStyle: 'power_bay',
    aliases: ['charger', 'battery charger', 'battery beak', 'beak', 'power', 'energizer', 'red box'],
    items: [
      it('pwr-beak', 'AndyMark Battery Beak Tester', 'am-2501', 'AndyMark', 1, 1),
      it('pwr-chg', 'Dual-Bank 12V SLA Smart Charger (Red Unit)', 'NOCO-GEN', 'NOCO', 1, 1),
      it('pwr-aa', 'Energizer AA / 9V Pit Battery Pack', 'EN-AA-24', 'Energizer', 1, 1, 'box'),
    ],
  },
  // 12-Battery 3×4 Rack (3 cols × 4 rows on Lower-Left of Omega Case!)
  battery(1,  0, 0, { tag: '2026-A', v: 13.08, r: 0.015, cyc: 11, state: 'ready',      picks: 14, note: 'Match starter — blue tape labeled' }),
  battery(2,  1, 0, { tag: '2026-B', v: 13.04, r: 0.016, cyc: 13, state: 'ready',      picks: 13, note: 'Match starter' }),
  battery(3,  2, 0, { tag: '2026-C', v: 12.98, r: 0.017, cyc: 15, state: 'ready',      picks: 12, note: 'Match starter' }),
  battery(4,  0, 1, { tag: '2025-A', v: 12.64, r: 0.021, cyc: 34, state: 'charging',   picks: 10, note: 'On SB50 charge lead' }),
  battery(5,  1, 1, { tag: '2025-B', v: 12.92, r: 0.019, cyc: 29, state: 'ready',      picks: 11, note: 'Quals rotation' }),
  battery(6,  2, 1, { tag: '2025-C', v: 12.88, r: 0.020, cyc: 31, state: 'ready',      picks: 9,  note: 'Quals rotation' }),
  battery(7,  0, 2, { tag: '2025-D', v: 12.41, r: 0.022, cyc: 37, state: 'charging',   picks: 8,  note: 'Drained after drive practice' }),
  battery(8,  1, 2, { tag: '2024-A', v: 12.75, r: 0.024, cyc: 58, state: 'ready',      picks: 6,  note: 'Practice / bench test only' }),
  battery(9,  2, 2, { tag: '2024-B', v: 12.70, r: 0.025, cyc: 61, state: 'ready',      picks: 5,  note: 'Practice / bench test only' }),
  battery(10, 0, 3, { tag: '2024-C', v: 12.55, r: 0.026, cyc: 66, state: 'ready',      picks: 4,  note: 'Bench testing' }),
  battery(11, 1, 3, { tag: '2024-D', v: 11.42, r: 0.044, cyc: 89, state: 'quarantine', picks: 2,  note: 'High Rint (44 mΩ) — do not match!' }),
  battery(12, 2, 3, { tag: '2026-D', v: 13.06, r: 0.015, cyc: 9,  state: 'ready',      picks: 14, note: 'Fresh match starter' }),

  // Lower-Right Cargo Totes inside Omega Case (Blue Flip-Lid Tote + Black FedEx Crate!)
  {
    id: 'CARGO-1', fixtureId: 'OMEGA-CASE', zone: 'omega_lower', kind: 'cargo', col: 0,
    label: 'BLUE TOTE', title: 'Blue Flip-Lid Tote: Swerve & Pit Spares',
    breadcrumb: ['Storage Corridor', 'Omega Case', 'Lower-Right Cargo', 'CARGO-1'],
    containerSpec: 'Large Blue Flip-Lid Tote (Omega lower center-right)',
    category: 'cargo', tracking: 'exact', goesToComp: true, picksPerWeek: 10,
    wledRange: wr('wled-omega', 336, 30), photoStyle: 'cargo_crate',
    aliases: ['blue tote', 'swerve crate', 'mk4i', 'spare swerve', 'pit spares', 'cargo'],
    items: [
      it('cg1-module', 'SDS MK4i Module, L2, assembled (Kraken)', 'SDS-MK4I-L2', 'Swerve Drive Specialties', 1, 1),
      it('cg1-wheel', 'SDS 4" Billet Wheel w/ Tread', 'SDS-WHEEL-4', 'Swerve Drive Specialties', 4, 4),
      it('cg1-tool', 'MK4i Module Tool Roll', 'TOOLROLL-MK4I', 'Team 1351', 1, 1),
      it('cg1-cancoder', 'Pre-zeroed CANcoder w/ Magnet', 'CTRE-CANCODER', 'CTR Electronics', 1, 1),
    ],
  },
  {
    id: 'CARGO-2', fixtureId: 'OMEGA-CASE', zone: 'omega_lower', kind: 'cargo', col: 1,
    label: 'FEDEX CRATE', title: 'Black FedEx Crate: Pit Gear, Cords & Banner',
    breadcrumb: ['Storage Corridor', 'Omega Case', 'Lower-Right Cargo', 'CARGO-2'],
    containerSpec: 'Black FedEx Hinged Cargo Crate (Omega lower far-right)',
    category: 'cargo', tracking: 'exact', goesToComp: true, picksPerWeek: 7,
    wledRange: wr('wled-omega', 366, 30), photoStyle: 'cargo_crate',
    aliases: ['fedex', 'fedex crate', 'pit crate', 'bumpers', 'banner', 'extension cord', 'cargo'],
    items: [
      it('cg2-red', 'Competition Bumper Set, Red', 'BUMP-RED-26', 'Team 1351', 1, 1),
      it('cg2-blue', 'Competition Bumper Set, Blue', 'BUMP-BLU-26', 'Team 1351', 1, 1),
      it('cg2-banner', 'Team 1351 Pit Banner (8 ft)', 'BANNER-8', 'Team 1351', 1, 1),
      it('cg2-cord', '50 ft 12/3 Extension Cord', 'EXT-50-123', 'Generic', 2, 2),
    ],
  },

  // ======================= RIGHT WALL CHROME RACK — BAYS 1–3 (OVER-ROBOT) ==============
  // Bay 1 (closest to Omega Case)
  rackShelf('L-RACK-BACK', 1, 'A', {
    kind: 'shelf_crate', label: 'TOTE 1 & BINS', title: 'Bay 1 Top: Stacked Black Totes ("Tote 1")',
    containerSpec: 'Top deck (6.1 ft): Stacked black 27-gal totes + purple bag',
    category: 'cargo', tracking: 'stock', goesToComp: false, picksPerWeek: 3, photoStyle: 'shelf_crate',
    aliases: ['tote 1', 'black totes', 'top shelf', 'event totes', 'storage tote', 'a1'],
    items: [
      it('a1-tote1', 'Black Tote 1: Competition Pit Drapes & Signage', 'TOTE-1', 'Team 1351', 1, 1),
      it('a1-tote2', 'Stacked Black Totes: Outreach & Merch Supplies', 'TOTE-OUT', 'Team 1351', 2, 1),
      it('a1-org', 'Spare Empty Organizer Cases (far right)', 'ORG-SPARE', 'Husky', 2, 0),
    ],
  }),
  rackShelf('L-RACK-BACK', 1, 'B', {
    kind: 'shelf_crate', label: 'DEWALT / CLEAR', title: 'Yellow-Handle Tool Case & Clear Latching Tubs',
    containerSpec: 'Yellow-handle DeWalt/Stanley case + Sterilite tub + clear tray',
    category: 'motion', tracking: 'exact', goesToComp: true, picksPerWeek: 11, photoStyle: 'shelf_crate',
    aliases: ['gearbox', 'maxplanetary', 'versaplanetary', 'dewalt case', 'yellow handle', 'b1'],
    items: [
      it('b1-maxplan', 'REV MAXPlanetary Gearbox Kit', 'REV-21-2100', 'REV Robotics', 3, 2),
      it('b1-vp', 'VersaPlanetary 10:1 Stage Kit', '217-2648', 'VEXpro', 2, 2),
      it('b1-greyt', 'WCP GreyT Elevator Gearbox', 'WCP-0812', 'WestCoast Products', 1, 1),
      it('b1-case', 'Yellow-Handle Specialty Tap/Die & Drill Case', 'DEW-CASE', 'DeWalt', 1, 1),
    ],
  }),
  rackShelf('L-RACK-BACK', 1, 'C', {
    kind: 'shelf_crate', label: 'BLACK CASES', title: 'Rugged Black Cases: Swerve, Vision & Radio Kits',
    containerSpec: 'Two heavy-duty black latching cases (Bay 1 Shelf C)',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 17, photoStyle: 'organizer_10comp',
    aliases: ['swerve parts', 'mk4i parts', 'bevel gear', 'tread', 'black cases', 'limelight', 'c1'],
    items: [
      it('c1-bevel', 'MK4i Bevel Gear Set (wheel + pinion)', 'SDS-MK4I-BEVEL', 'Swerve Drive Specialties', 6, 4),
      it('c1-wheel', 'SDS 4" Billet Wheel (no tread)', 'SDS-WHEEL-4B', 'Swerve Drive Specialties', 5, 4),
      it('c1-tread', '4" Blue Nitrile Tread (wheel width)', 'SDS-TREAD-4', 'Swerve Drive Specialties', 2, 8),
      it('c1-brg', 'MK4i Wheel Bearing Kit', 'SDS-MK4I-BRG', 'Swerve Drive Specialties', 4, 2),
    ],
  }),
  rackShelf('L-RACK-BACK', 1, 'D', {
    kind: 'shelf_crate', label: 'HARNESS / BOXES', title: 'Wiring Case, Yellow Bin & Blank Parts Boxes',
    containerSpec: 'Black case + yellow Akro bin + stacked white blank parts boxes',
    category: 'electrical', tracking: 'stock', goesToComp: true, picksPerWeek: 13, photoStyle: 'shelf_crate',
    aliases: ['wire', 'wiring', 'harness', 'can wire', 'blank boxes', 'white boxes', 'yellow bin', 'd1'],
    items: [
      it('d1-can', '22 AWG Twisted CAN Wire, Yellow/Green', 'CAN-22-YG', 'WestCoast Products', 120, 50, 'ft'),
      it('d1-12awg', '12 AWG Silicone Wire Red/Black (pair)', 'SIL-12-RB', 'Generic', 65, 50, 'ft'),
      it('d1-6awg', '6 AWG Battery Lead w/ SB50', 'SB50-LEAD-6', 'Team 1351', 3, 2),
      it('d1-boxes', 'Blank White Corrugated Parts Boxes (stack)', 'ULINE-S-4056', 'Uline', 12, 5),
    ],
  }),
  rackShelf('L-RACK-BACK', 1, 'E', {
    kind: 'shelf_crate', label: 'CLEAR TRAYS', title: 'Clear Divided Parts Trays & Small Sterilite Tub',
    containerSpec: 'Clear multi-compartment organizer trays + white/blue latch case',
    category: 'controls', tracking: 'stock', goesToComp: true, picksPerWeek: 9, photoStyle: 'organizer_10comp',
    aliases: ['clear tray', 'small organizers', 'electronics parts', 'sensors', 'jst', 'e1'],
    items: [
      it('e1-jst', 'JST / Molex / PWM Small Connector Assortment', 'CONN-TRAY', 'Team 1351', 2, 1, 'tray'),
      it('e1-led', 'Addressable WS2812B LED Strips & Resistors', 'LED-KIT', 'Generic', 3, 1),
      it('e1-mounts', '3D-Printed Sensor & Camera Brackets', 'MNT-TRAY', 'Team 1351', 8, 4),
    ],
  }),
  {
    id: 'FLOOR-1', fixtureId: 'L-RACK-BACK', zone: 'rack_floor', bay: 1, kind: 'robot_floor',
    label: 'ROBOT BAY 1', title: 'Under Bay 1: Comp Robot (Blue Bumpers) & Spare Batteries',
    breadcrumb: ['Storage Corridor', 'Right Wall Rack (Bays 1–3)', 'Floor Under Bay 1', 'FLOOR-1'],
    containerSpec: 'Open floor garage below Bay 1 (0–36" height)',
    category: 'cargo', tracking: 'exact', goesToComp: true, picksPerWeek: 16,
    wledRange: wr('wled-rack', 1080, 14), photoStyle: 'cargo_crate',
    aliases: ['robot', 'comp robot', 'blue bumpers', 'intake robot', 'spare batteries', 'floor 1', 'under bay 1'],
    items: [
      it('fl1-robot', '2026 Practice/Comp Robot w/ Blue Pool-Noodle Bumpers', 'BOT-1351-A', 'Team 1351', 1, 1),
      it('fl1-bats', 'Overflow Floor MK Batteries & Chargers (right edge)', 'BAT-FLOOR', 'MK Battery', 4, 0),
    ],
  },

  // Bay 2 (middle of shallow over-robot section)
  rackShelf('L-RACK-BACK', 2, 'A', {
    kind: 'shelf_crate', label: 'BLACK TOTES', title: 'Bay 2 Top: 3-High Stacked Black Storage Totes',
    containerSpec: 'Top deck (6.1 ft): Three stacked 27-gal black totes',
    category: 'cargo', tracking: 'stock', goesToComp: false, picksPerWeek: 2, photoStyle: 'shelf_crate',
    aliases: ['black totes', 'archive totes', 'season parts', 'a2'],
    items: [
      it('a2-totes', 'Previous Season Mechanism Archive Totes (3-high)', 'TOTE-ARCH', 'Team 1351', 3, 0),
    ],
  }),
  rackShelf('L-RACK-BACK', 2, 'B', {
    kind: 'shelf_crate', label: 'SWERVE WHEELS', title: 'White Box: "Swerve Wheels" & Clear Organizers',
    containerSpec: 'Labeled white corrugated bin "Swerve Wheels" + stacked clear trays',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 15, photoStyle: 'shelf_crate',
    aliases: ['swerve wheels', 'swerve wheel', 'billet wheel', 'tpu', 'wheels', 'b2'],
    items: [
      it('b2-swerve', '4" Swerve Wheels (Billet & Colson, mounted)', 'SDS-WHL-BOX', 'Swerve Drive Specialties', 8, 4),
      it('b2-tpu', 'TPU 95A Roller Sleeve, 2" OD × 1/2" hex', 'PRINT-TPU-2', 'Team 1351', 4, 4),
      it('b2-org', 'Clear Organizer Stack (swerve hardware & shims)', 'SWV-ORG', 'Team 1351', 3, 1),
    ],
  }),
  rackShelf('L-RACK-BACK', 2, 'C', {
    kind: 'shelf_crate', label: 'RIVETS (DEWALT)', title: 'DeWalt "RIVETS" Organizer & Hardware Box',
    containerSpec: 'Yellow/black DeWalt Pro Organizer labeled "RIVETS" + white box',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 34, photoStyle: 'organizer_10comp',
    aliases: ['rivets', 'pop rivet', 'blind rivet', 'dewalt rivets', 'rivet box', 'c2'],
    items: [
      it('c2-316s', '3/16" Al Pop Rivets, 0.126–0.187" grip', '97524A305', 'McMaster-Carr', 220, 150),
      it('c2-316m', '3/16" Al Pop Rivets, 0.188–0.250" grip', '97524A306', 'McMaster-Carr', 310, 150),
      it('c2-18', '1/8" Al Pop Rivets, 0.126–0.187" grip', '97524A225', 'McMaster-Carr', 420, 150),
      it('c2-steel', '3/16" Steel High-Shear Rivets', '97524A410', 'McMaster-Carr', 120, 50),
    ],
  }),
  rackShelf('L-RACK-BACK', 2, 'D', {
    kind: 'shelf_crate', label: '24 HUBS', title: 'White Box: "24 Hubs", Black Organizer & Wood Bin',
    containerSpec: 'Labeled white bin "24 Hubs" + Husky organizer + small wood bin',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 12, photoStyle: 'shelf_crate',
    aliases: ['hubs', '24 hubs', 'hex hub', 'wheel hub', 'versa hub', 'clamping hub', 'd2'],
    items: [
      it('d2-hubs', '1/2" Hex Aluminum Wheel & Sprocket Hubs (Box #24)', 'WCP-0080', 'WestCoast Products', 18, 8),
      it('d2-keyhub', 'Keyed & Spline Motor Shaft Hubs', 'WCP-0084', 'WestCoast Products', 10, 4),
      it('d2-wood', 'Small Wood Bin: 3/8" × 10mm Dowels / Pins', 'BIN-WOOD-D2', 'Team 1351', 1, 1, 'bin'),
    ],
  }),
  rackShelf('L-RACK-BACK', 2, 'E', {
    kind: 'shelf_crate', label: 'ELEVATOR & GEARS', title: '"Elevator Parts" & "04 Gears (20DP 1/2" Hex 68T–84T)"',
    containerSpec: 'White bins "Elevator Parts" + "04 Gears-20DP-1/2 hex-68T-84T" + yellow bin',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 14, photoStyle: 'shelf_crate',
    aliases: ['elevator', 'elevator parts', 'gears', '20dp', '68t', '84t', '04 gears', 'rigging', 'e2'],
    items: [
      it('e2-elev', 'Elevator Rigging Pulleys, Dyneema Cord & Bearings', 'ELEV-KIT', 'WestCoast Products', 12, 6),
      it('e2-g68', '20DP 68T Aluminum Gear (1/2" Hex)', 'WCP-0174', 'WestCoast Products', 4, 2),
      it('e2-g84', '20DP 84T Aluminum Gear (1/2" Hex)', 'WCP-0178', 'WestCoast Products', 3, 2),
      it('e2-ybin', 'Yellow Bin: Constant-Force Springs & Endstops', 'YEL-ELEV', 'Team 1351', 6, 2),
    ],
  }),
  {
    id: 'FLOOR-2', fixtureId: 'L-RACK-BACK', zone: 'rack_floor', bay: 2, kind: 'robot_floor',
    label: 'DRIVETRAIN BAY 2', title: 'Under Bay 2: 6-Wheel Aluminum Drivetrain Chassis',
    breadcrumb: ['Storage Corridor', 'Right Wall Rack (Bays 1–3)', 'Floor Under Bay 2', 'FLOOR-2'],
    containerSpec: 'Open floor garage below Bay 2 (0–36" height)',
    category: 'cargo', tracking: 'exact', goesToComp: false, picksPerWeek: 5,
    wledRange: wr('wled-rack', 1094, 14), photoStyle: 'stock_tubes',
    aliases: ['drivetrain', 'chassis', 'kitbot', '6 wheel', 'west coast drive', 'practice frame', 'floor 2', 'under bay 2'],
    items: [
      it('fl2-chassis', '6-Wheel Aluminum Tank/KitBot Drivetrain w/ Dual CIMs', 'CHASSIS-6WD', 'Team 1351', 1, 1),
      it('fl2-tub', 'Clear Tub Under Chassis: Spare Drive Motors & Belts', 'TUB-DRV', 'Team 1351', 1, 1),
    ],
  },

  // Bay 3 (adjacent to Bay 4 — 100% real verbatim labels from shelf_trans_02.jpg!)
  rackShelf('L-RACK-BACK', 3, 'A', {
    kind: 'shelf_crate', label: 'RED & BLUE TOTES', title: 'Bay 3 Top: Red, Blue & Black Heavy-Duty Totes',
    containerSpec: 'Top deck (6.1 ft): Red tote (right) + Blue tote (left) on black totes',
    category: 'cargo', tracking: 'stock', goesToComp: false, picksPerWeek: 3, photoStyle: 'shelf_crate',
    aliases: ['red tote', 'blue tote', 'bumper fabric', 'top totes', 'a3'],
    items: [
      it('a3-red', 'Red Tote: Red Bumper Covers, Cordura & Heat-Press Numbers', 'TOTE-RED', 'Team 1351', 1, 1),
      it('a3-blue', 'Blue Tote: Blue Bumper Covers & Alliance Gear', 'TOTE-BLU', 'Team 1351', 1, 1),
      it('a3-blk', 'Lower Black Totes: Pit Tablecloths & Field Elements', 'TOTE-BLK3', 'Team 1351', 2, 1),
    ],
  }),
  rackShelf('L-RACK-BACK', 3, 'B', {
    kind: 'shelf_crate', label: 'VELCRO / STANDOFFS', title: '"Velcro", "20 Standoffs" & "Hex Bearings"',
    containerSpec: 'White corrugated parts bins across Bay 3 Shelf B',
    category: 'fasteners', tracking: 'stock', goesToComp: true, picksPerWeek: 18, photoStyle: 'shelf_crate',
    aliases: ['velcro', 'standoffs', '20 standoffs', 'hex bearings', 'dual lock', 'b3'],
    items: [
      it('b3-velcro', '3M Dual Lock & Heavy-Duty Velcro Rolls', 'VEL-ROLL', '3M', 4, 2, 'roll'),
      it('b3-so', '10-32 Aluminum Hex Standoffs (Box #20, 0.5"–2")', 'WCP-SO-20', 'WestCoast Products', 48, 24),
      it('b3-brg', '1/2" & 3/8" Hex Bearings Overflow Box', 'WCP-BRG-B3', 'WestCoast Products', 16, 8),
    ],
  }),
  rackShelf('L-RACK-BACK', 3, 'C', {
    kind: 'shelf_crate', label: 'GEARS & PULLEYS', title: '"20 DP Gears", "Hex Gears" & "HTD 5mm Pulleys (9/15mm)"',
    containerSpec: '4 labeled white bins: 20DP Gears | 20DP Hex Gears | HTD 5mm 9mm | HTD 5mm 15mm',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 16, photoStyle: 'shelf_crate',
    aliases: ['gears', '20 dp', '20dp', 'hex gears', 'pulley', 'pulleys', 'htd', 'htd 5mm', '9mm', '15mm', 'c3'],
    items: [
      it('c3-20dp', '20DP Aluminum Spur Gears (18T–60T)', 'WCP-20DP', 'WestCoast Products', 22, 10),
      it('c3-htd9', 'HTD 5mm Pulleys, 9mm Width (18T–42T)', 'WCP-0200', 'WestCoast Products', 14, 6),
      it('c3-htd15', 'HTD 5mm Pulleys, 15mm Width (24T–60T)', 'WCP-0204', 'WestCoast Products', 10, 4),
    ],
  }),
  rackShelf('L-RACK-BACK', 3, 'D', {
    kind: 'shelf_crate', label: 'FLEX WHEELS / HEX', title: '"4" Star Flex Wheels", "Wheels/Flex Wheels" & "ThunderHex"',
    containerSpec: '4 labeled white bins across Bay 3 Shelf D',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 14, photoStyle: 'shelf_crate',
    aliases: ['flex wheels', 'compliant wheel', 'star flex', '4 inch wheel', 'thunderhex', 'intake wheels', 'd3'],
    items: [
      it('d3-flex4', '4" Star / Compliant Flex Wheels (30A–60A)', 'WCP-0275', 'WestCoast Products', 8, 6),
      it('d3-flex2', '2" Compliant Intake Wheels, 35A, 1/2" Hex', 'WCP-0271', 'WestCoast Products', 6, 8),
      it('d3-thex', 'Cut 1/2" ThunderHex Shafts (Box)', 'WCP-0365-CUT', 'WestCoast Products', 10, 6),
    ],
  }),
  rackShelf('L-RACK-BACK', 3, 'E', {
    kind: 'shelf_crate', label: 'SPROCKETS & BRKTS', title: '"X-Contact Bearings", "17 Sprockets #25/#35" & "Brackets"',
    containerSpec: '4 labeled white bins: X-contact bearings | Sprockets #25 | Sprockets #35 | Brackets',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 13, photoStyle: 'shelf_crate',
    aliases: ['sprockets', '#25', '#35', 'chain', 'x-contact', 'bearings', 'brackets', 'master link', 'e3'],
    items: [
      it('e3-xbrg', 'X-Contact / Turret Thin-Section Bearings', 'WCP-XBRG', 'WestCoast Products', 4, 2),
      it('e3-spr25', '#25 Sprockets (16T–48T, Box #17) & Master Links', 'WCP-0060', 'WestCoast Products', 15, 10),
      it('e3-spr35', '#35 Heavy-Duty Sprockets & #35 Chain Links', 'WCP-0072', 'WestCoast Products', 8, 4),
      it('e3-brkts', 'Aluminum L-Brackets & Gearbox Mounting Brackets', 'WCP-BRKT', 'WestCoast Products', 24, 12),
    ],
  }),

  // ======================= RIGHT WALL CHROME RACK — BAYS 4–6 (FULL-HEIGHT, DEEPER) ======
  // Bay 4 (steps ~6" deeper into aisle right next to Bay 3)
  rackShelf('L-RACK-LEFT', 4, 'A', {
    kind: 'shelf_open', label: 'CASES & FOAM', title: 'Bay 4 Top: Long Dark Equipment Cases & Foam Blocks',
    containerSpec: 'Top wire shelf (5.9 ft): Long black molded cases + gray foam blocks',
    category: 'cargo', tracking: 'stock', goesToComp: false, picksPerWeek: 3, photoStyle: 'foam_noodles',
    aliases: ['pelican', 'long cases', 'foam', 'driver station case', 'a4'],
    items: [
      it('a4-cases', 'Long Black Molded Transport Cases (pit/field)', 'CASE-LONG', 'Team 1351', 2, 1),
      it('a4-foam', 'Charcoal Packing Foam Blocks', 'FOAM-BLK', 'Team 1351', 4, 2),
    ],
  }),
  rackShelf('L-RACK-LEFT', 4, 'B', {
    kind: 'shelf_crate', label: 'IGUS / SLIDES', title: 'White "igus" Box: Linear Bearings & Cable Chain',
    containerSpec: 'White igus shipping box on Bay 4 Shelf B',
    category: 'motion', tracking: 'stock', goesToComp: false, picksPerWeek: 6, photoStyle: 'shelf_crate',
    aliases: ['igus', 'e-chain', 'drag chain', 'cable carrier', 'linear slide', 'drylin', 'b4'],
    items: [
      it('b4-echain', 'igus Energy Chain Cable Carrier (elevator)', 'IGUS-E2', 'igus', 6, 4, 'ft'),
      it('b4-drylin', 'igus DryLin Polymer Linear Bearings & Pads', 'IGUS-LIN', 'igus', 8, 4),
      it('b4-neo', 'Spare NEO / Falcon Motors (overflow box)', 'REV-21-1650', 'REV Robotics', 4, 2),
    ],
  }),
  rackShelf('L-RACK-LEFT', 4, 'C', {
    kind: 'shelf_crate', label: 'INTAKE & SPRINGS', title: 'FIRST Gray Tote ("Intake") & Light-Blue Tote ("Springs")',
    containerSpec: 'Gray FIRST tote labeled "Intake" + Light-Blue tote labeled "Springs"',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 11, photoStyle: 'shelf_crate',
    aliases: ['intake', 'springs', 'gas strut', 'surgical tubing', 'polycord', 'first tote', 'c4'],
    items: [
      it('c4-intake', 'Intake Rollers, Polycord & Mechanism Subassemblies', 'TOTE-INT', 'Team 1351', 1, 1, 'tote'),
      it('c4-polycord', '1/4" Green Polycord & Round Belting', 'PCORD-14', 'McMaster-Carr', 30, 20, 'ft'),
      it('c4-springs', 'Extension, Torsion & Constant-Force Springs + Gas Struts', 'TOTE-SPR', 'McMaster-Carr', 18, 8),
    ],
  }),
  rackShelf('L-RACK-LEFT', 4, 'D', {
    kind: 'shelf_crate', label: 'CAMS / POLY / TUBE', title: 'Royal-Blue Tote ("Cams, Poly, Silic Tubing") & Black Crate',
    containerSpec: 'Royal-blue tote w/ pink tape + black storage bin behind',
    category: 'controls', tracking: 'stock', goesToComp: true, picksPerWeek: 10, photoStyle: 'shelf_crate',
    aliases: ['cams', 'cameras', 'limelight', 'polycarb', 'silicone tubing', 'pneumatic tubing', 'wire', 'd4'],
    items: [
      it('d4-cams', 'Vision Cameras, Arducam Lenses & USB Cables', 'CAM-TOTE', 'Arducam / Limelight', 4, 2),
      it('d4-tubing', 'Silicone & 1/4" Polyurethane Pneumatic Tubing', 'TUBE-SIL', 'McMaster-Carr', 45, 25, 'ft'),
      it('d4-wire', '10/18 AWG Silicone Wire Spools & Heat Shrink', 'SIL-18-RB', 'Generic', 90, 50, 'ft'),
    ],
  }),
  rackShelf('L-RACK-LEFT', 4, 'E', {
    kind: 'shelf_crate', label: 'ANDYMARK V128', title: 'Blue AndyMark Boxes (V128) & Drivetrain Spares',
    containerSpec: 'Bottom wire shelf: Blue AndyMark V128 shipping boxes + loose hardware',
    category: 'motion', tracking: 'stock', goesToComp: false, picksPerWeek: 5, photoStyle: 'motor_bin',
    aliases: ['andymark', 'v128', 'kit of parts', 'kop', 'am14u', 'cim', 'e4'],
    items: [
      it('e4-am', 'AndyMark Kit-of-Parts Drivetrain & Gearbox Spares (V128)', 'am-V128', 'AndyMark', 2, 1, 'box'),
      it('e4-cim', 'Spare CIM / Mini-CIM Motors & Wheels', 'am-0255', 'AndyMark', 4, 2),
    ],
  }),

  // Bay 5 (middle of full-height section)
  rackShelf('L-RACK-LEFT', 5, 'A', {
    kind: 'shelf_open', label: 'BUMPER FOAM', title: 'Bay 5 Top: White Bumper Foam Slabs & Pool Noodles',
    containerSpec: 'Top wire shelf (5.9 ft): Stacked white EVA/PE foam slabs + pool noodles',
    category: 'cargo', tracking: 'stock', goesToComp: false, picksPerWeek: 3, photoStyle: 'foam_noodles',
    aliases: ['foam', 'bumper foam', 'white foam', 'pool noodle', 'noodles', 'kaizen', 'a5'],
    items: [
      it('a5-slabs', 'White Polyethylene Bumper & Cart Foam Slabs', 'PE-FOAM', 'Uline', 5, 2),
      it('a5-noodle', '2.5" Hollow-Core Pool Noodles (bumper spec)', 'NOODLE-25', 'Generic', 14, 8),
    ],
  }),
  rackShelf('L-RACK-LEFT', 5, 'B', {
    kind: 'shelf_crate', label: 'YELLOW-LID TOTES', title: 'Twin Black/Yellow-Lid Heavy-Duty Totes',
    containerSpec: 'Two 27-gal black totes with yellow lids (Bay 5 Shelf B)',
    category: 'cargo', tracking: 'stock', goesToComp: true, picksPerWeek: 6, photoStyle: 'shelf_crate',
    aliases: ['yellow lid', 'black totes', 'pit gear', 'field elements', 'game pieces', 'b5'],
    items: [
      it('b5-tote1', 'Yellow-Lid Tote L: FRC Game Pieces & Field Props', 'TOTE-GAME', 'Team 1351', 1, 1),
      it('b5-tote2', 'Yellow-Lid Tote R: Backup Mechanisms & Pit Canopy Gear', 'TOTE-MECH', 'Team 1351', 1, 1),
    ],
  }),
  rackShelf('L-RACK-LEFT', 5, 'C', {
    kind: 'shelf_crate', label: 'SPARE PROG STUFF', title: 'White FIRST Crate ("SPARE PROG STUFF") & Power Cords Box',
    containerSpec: 'White FIRST milk crate + WCP/OWC cardboard cord box',
    category: 'controls', tracking: 'exact', goesToComp: true, picksPerWeek: 9, photoStyle: 'milk_crate_white',
    aliases: ['programming', 'spare prog stuff', 'controller', 'xbox', 'gamepad', 'driver station', 'ethernet', 'cords', 'c5'],
    items: [
      it('c5-xbox', 'Xbox Wireless / Wired Driver Controllers', 'XBOX-CTRL', 'Microsoft', 3, 2),
      it('c5-eth', 'Cat6 Ethernet & USB-A/B Programming Cables', 'CAT6-10', 'Monoprice', 6, 4),
      it('c5-cords', 'Power Cords, Laptop Chargers & AC Adapters (WCP Box)', 'AC-CORDS', 'Generic', 12, 4),
      it('c5-opi', 'Orange Pi 5 / PhotonVision Coprocessor', 'OPI5-8G', 'Orange Pi', 1, 1),
    ],
  }),
  rackShelf('L-RACK-LEFT', 5, 'D', {
    kind: 'shelf_crate', label: 'FIRST & BLK TOTES', title: 'Gray FIRST Tote & Black Latching Crate',
    containerSpec: 'Gray FIRST tote (left) + black heavy-duty tote (right)',
    category: 'controls', tracking: 'exact', goesToComp: false, picksPerWeek: 5, photoStyle: 'plywood_board',
    aliases: ['first tote', 'test board', 'driver station', 'electronics', 'black tote', 'd5'],
    items: [
      it('d5-first', 'Gray FIRST Tote: Legacy Test Boards & Control Spares', 'TOTE-CTRL', 'Team 1351', 1, 1),
      it('d5-blk', 'Black Tote: Spare Driver Station Laptop & Monitor Cables', 'TOTE-DS', 'Team 1351', 1, 1),
    ],
  }),
  rackShelf('L-RACK-LEFT', 5, 'E', {
    kind: 'shelf_crate', label: 'MAROON & FEDEX', title: 'Maroon Flip-Lid Tote & Black FedEx Crate',
    containerSpec: 'Bottom shelf: Burgundy/maroon tote + black FedEx crate',
    category: 'cargo', tracking: 'stock', goesToComp: false, picksPerWeek: 3, photoStyle: 'cargo_crate',
    aliases: ['maroon tote', 'fedex', 'fedex crate', 'bottom shelf', 'e5'],
    items: [
      it('e5-maroon', 'Maroon Tote: Spare Cables, Surge Protectors & Power Strips', 'TOTE-PWR', 'Team 1351', 1, 1),
      it('e5-fedex', 'Black FedEx Crate: Shipping Packing & Competition Spare Bin', 'FEDEX-E5', 'Team 1351', 1, 1),
    ],
  }),

  // Bay 6 (deepest bay next to Orange Hydraulic Shop Press)
  rackShelf('L-RACK-LEFT', 6, 'A', {
    kind: 'shelf_open', label: 'DIGIKEY / PACKING', title: 'Bay 6 Top: "DigiKey WCP Plastic Bag" & Bulk Supplies',
    containerSpec: 'Top shelf: Large brown paper bag + DigiKey box + blue tote',
    category: 'cargo', tracking: 'stock', goesToComp: false, picksPerWeek: 3, photoStyle: 'shelf_open',
    aliases: ['digikey', 'plastic bags', 'packing', 'shipping', 'a6'],
    items: [
      it('a6-digikey', 'DigiKey Box: WCP Plastic Parts Bags & ESD Pouches', 'DK-BAGS', 'DigiKey', 1, 1, 'box'),
      it('a6-pack', 'Bulk Packing Paper & Poly Bag Roll', 'PACK-SUP', 'Uline', 2, 1),
    ],
  }),
  rackShelf('L-RACK-LEFT', 6, 'B', {
    kind: 'shelf_crate', label: 'BACKUP HARDWARE', title: 'Yellow & Clear Akro Bins + Clear Organizer Stack',
    containerSpec: 'Stacked yellow/clear Akro bins + clear latch cases + DeWalt box',
    category: 'fasteners', tracking: 'stock', goesToComp: false, picksPerWeek: 15, photoStyle: 'organizer_10comp',
    aliases: ['backup hardware', 'bulk bolts', 'overflow', 'refill', 'yellow bins', 'clear organizers', 'b6'],
    items: [
      it('b6-1032bulk', '10-32 × 1/2" SHCS (bulk refill bag)', '91251A344', 'McMaster-Carr', 300, 100),
      it('b6-nylbulk', '10-32 Nylock (bulk refill bag)', '91831A411', 'McMaster-Carr', 500, 200),
      it('b6-rivbulk', '3/16" Al Rivets (bulk refill bag)', '97524A305', 'McMaster-Carr', 0, 250),
      it('b6-bins', 'Spare Empty Yellow & Clear Akro Bins', 'AKRO-SPARE', 'Akro-Mils', 12, 4),
    ],
  }),
  rackShelf('L-RACK-LEFT', 6, 'C', {
    kind: 'shelf_crate', label: 'BELTS & TREAD', title: 'Large Solid Blue Bin & Blue Milk Crate of Timing Belts',
    containerSpec: 'Large solid blue hopper bin + blue milk crate overflowing w/ belts',
    category: 'motion', tracking: 'stock', goesToComp: true, picksPerWeek: 10, photoStyle: 'belt_crate_blue',
    aliases: ['belt', 'timing belt', 'htd belt', 'gt2 belt', 'blue crate', 'blue bin', 'belts', 'c6'],
    items: [
      it('c6-htd80', 'HTD 5mm Belt 80T × 9mm', 'WCP-0284', 'WestCoast Products', 4, 2),
      it('c6-htd120', 'HTD 5mm Belt 120T × 15mm', 'WCP-0298', 'WestCoast Products', 1, 2),
      it('c6-gt2', 'GT2 3mm Belt 100T × 9mm', 'WCP-0349', 'WestCoast Products', 3, 2),
      it('c6-bluebin', 'Large Blue Bin: Assorted Long Timing Belts & Tread Rolls', 'BELT-BULK', 'WestCoast Products', 10, 4),
    ],
  }),
  rackShelf('L-RACK-LEFT', 6, 'D', {
    kind: 'shelf_crate', label: 'CRATE & RYOBI', title: 'White Milk Crate & Cordless Power Tool Cases',
    containerSpec: 'White milk crate + green/black cordless tool kits (Bay 6 Shelf D)',
    category: 'tools', tracking: 'tool', goesToComp: true, picksPerWeek: 14, photoStyle: 'power_tools',
    aliases: ['ryobi', 'drill', 'impact', 'white milk crate', 'power tools', 'd6'],
    items: [
      it('d6-drill', 'Cordless Drill / Impact Driver Kit', 'RYO-DRILL', 'Ryobi / Milwaukee', 3, 2),
      it('d6-crate', 'White Milk Crate: Saw Blades, Sanding Discs & Chucks', 'CRATE-BLD', 'Team 1351', 1, 1),
    ],
  }),
  rackShelf('L-RACK-LEFT', 6, 'E', {
    kind: 'shelf_open', label: 'RYOBI RECIP SAW', title: 'Ryobi 10A Reciprocating Saw & Heavy Power Tools',
    containerSpec: 'Bottom shelf: Lime-green Ryobi 10-Amp Reciprocating Saw box + tools',
    category: 'tools', tracking: 'tool', goesToComp: true, picksPerWeek: 18, photoStyle: 'power_tools',
    aliases: ['ryobi', 'reciprocating saw', 'sawzall', 'grinder', 'power tool', 'e6'],
    items: [
      it('e6-sawzall', 'Ryobi 10-Amp Variable Speed Reciprocating Saw', 'RJ186V', 'Ryobi', 1, 1),
      it('e6-grinder', '4-1/2" Angle Grinder & Cut-Off Wheels', '2880-20', 'Milwaukee', 1, 1),
      it('e6-bat', 'Cordless Tool Batteries & Charger Pack', '48-11-1850', 'Milwaukee / Ryobi', 4, 4),
    ],
  }),

  // ======================= NEW REAL FIXTURES (FROM KEIJU'S WALKTHROUGH) =====
  // Front-Right Black 4-Tier Wire Rack (right inside door, next to Omega Case)
  {
    id: 'ENT-TOP', fixtureId: 'ENTRY-RACK', zone: 'entry_rack', tierIdx: 0, kind: 'shelf_crate',
    label: 'GLUE GUNS / CORDS', title: 'Entry Rack Top: Blue "GLUE GUNS" Box, Tarp & Wall Cords',
    breadcrumb: ['Storage Corridor', 'Front-Right Wire Rack', 'Top Shelf', 'ENT-TOP'],
    containerSpec: 'Black 4-tier wire rack top + wall cord hooks',
    category: 'tools', tracking: 'stock', goesToComp: true, picksPerWeek: 11,
    wledRange: wr('wled-rack', 1110, 12), photoStyle: 'shelf_crate',
    aliases: ['glue gun', 'glue guns', 'hot glue', 'extension cord', 'blue tarp', 'entry rack'],
    items: [
      it('ent-glue', 'Hot Glue Guns & Glue Stick Pack (Blue Box)', 'GLUE-KIT', 'Generic', 4, 2),
      it('ent-cords', 'Coiled Heavy-Duty Black Extension Cords (wall hook)', 'EXT-BLK', 'Generic', 3, 2),
      it('ent-tarp', 'Blue Pit Floor Tarp / Cover', 'TARP-BLU', 'Generic', 1, 1),
    ],
  },
  {
    id: 'ENT-MID', fixtureId: 'ENTRY-RACK', zone: 'entry_rack', tierIdx: 1, kind: 'shelf_crate',
    label: 'GLOVES & CLAMPS', title: 'Entry Rack Mid: Work Gloves, Clamps & Bench Hardware',
    breadcrumb: ['Storage Corridor', 'Front-Right Wire Rack', 'Mid Shelves', 'ENT-MID'],
    containerSpec: 'Black 4-tier wire rack middle tiers',
    category: 'tools', tracking: 'stock', goesToComp: true, picksPerWeek: 14,
    wledRange: wr('wled-rack', 1122, 12), photoStyle: 'shelf_crate',
    aliases: ['gloves', 'work gloves', 'welding gloves', 'clamps', 'c-clamp', 'vises'],
    items: [
      it('ent-gloves', 'Leather / Cut-Resistant Work Gloves (pairs)', 'GLV-WORK', 'Generic', 6, 4),
      it('ent-clamps', 'Bench C-Clamps, Spring Clamps & Light Fixtures', 'CLMP-SET', 'Irwin', 10, 6),
    ],
  },
  {
    id: 'ENT-BOT', fixtureId: 'ENTRY-RACK', zone: 'entry_rack', tierIdx: 2, kind: 'shelf_crate',
    label: 'MAKITA & BUMPERS', title: 'Entry Rack Lower: Makita Drill Kit, Red 1351 Bumpers & Cart',
    breadcrumb: ['Storage Corridor', 'Front-Right Wire Rack', 'Lower & Floor', 'ENT-BOT'],
    containerSpec: 'Lower wire rack + folded rolling cart + red 1351 bumpers leaning',
    category: 'cargo', tracking: 'exact', goesToComp: true, picksPerWeek: 12,
    wledRange: wr('wled-rack', 1134, 12), photoStyle: 'power_tools',
    aliases: ['makita', 'red bumpers', '1351 bumpers', 'utility cart', 'folding cart', 'drill case'],
    items: [
      it('ent-makita', 'Makita Teal Hard-Case Cordless Drill/Driver Kit', 'MAK-KIT', 'Makita', 1, 1),
      it('ent-rbump', 'Red "1351" Competition Bumper Segments (leaning)', 'BUMP-1351-R', 'Team 1351', 2, 2),
      it('ent-cart', 'Folded Black Rolling Utility Cart', 'CART-FOLD', 'Rubbermaid', 1, 1),
    ],
  },
  // Front-Right Entry Wall: Welding Helmets, Brooms, Milwaukee M18 Shop Vac
  {
    id: 'SAFE-1', fixtureId: 'SAFETY-CLEAN', zone: 'safety_wall', kind: 'cabinet',
    label: 'WELDING & VAC', title: 'Welding Helmets, Ear Muffs, Brooms & Milwaukee Shop Vac',
    breadcrumb: ['Storage Corridor', 'Entry Safety Wall', 'SAFE-1'],
    containerSpec: 'Wall peg rail + broom rack + floor Milwaukee M18 Shop Vac',
    category: 'tools', tracking: 'exact', goesToComp: false, picksPerWeek: 19,
    wledRange: wr('wled-rack', 1146, 12), photoStyle: 'power_tools',
    aliases: ['vacuum', 'shop vac', 'milwaukee vac', 'broom', 'dustpan', 'welding helmet', 'ear muffs', 'wet floor', 'cleanup'],
    items: [
      it('sf-vac', 'Milwaukee M18 FUEL Wet/Dry Shop Vacuum', '0910-20', 'Milwaukee', 1, 1),
      it('sf-weld', 'Auto-Darkening Welding Helmets (flame + 2 black)', 'WELD-HELM', 'Lincoln / Harbor Freight', 3, 2),
      it('sf-ear', 'Red Over-Ear Hearing Protection Muffs', 'EAR-MUFF', '3M', 2, 2),
      it('sf-broom', 'Shop Corn Brooms, Push Broom & Dustpans', 'BROOM-SET', 'Generic', 4, 2),
      it('sf-sign', 'Yellow "Caution Wet Floor" A-Frame Sign', 'SIGN-WET', 'Generic', 1, 1),
    ],
  },
  // Right-Back Corner: Orange Hydraulic Shop Press
  {
    id: 'PRESS-1', fixtureId: 'SHOP-PRESS', zone: 'shop_press', kind: 'cabinet',
    label: 'HYDRAULIC PRESS', title: 'Orange H-Frame Hydraulic Shop Press & Bottle Jack',
    breadcrumb: ['Storage Corridor', 'Right-Back Corner', 'PRESS-1'],
    containerSpec: 'Floor-standing orange H-frame shop press + black bottle jack + wall cable',
    category: 'tools', tracking: 'exact', goesToComp: false, picksPerWeek: 4,
    wledRange: wr('wled-rack', 1158, 10), photoStyle: 'power_tools',
    aliases: ['press', 'hydraulic press', 'arbor press', 'bearing press', 'bottle jack', 'orange press'],
    items: [
      it('pr-press', '12/20-Ton Orange H-Frame Hydraulic Shop Press', 'PRESS-20T', 'Central Machinery', 1, 1),
      it('pr-jack', 'Hydraulic Bottle Jack & Press Plates', 'JACK-12T', 'Generic', 1, 1),
      it('pr-cable', 'Coiled Steel Aircraft / Winch Cable (wall hook)', 'CABLE-STL', 'Generic', 1, 1),
    ],
  },
  // Back-Left Corner: Air Compressor, Copper Air Manifold & Ladder
  {
    id: 'AIR-1', fixtureId: 'AIR-STATION', zone: 'air_station', kind: 'cabinet',
    label: 'AIR COMPRESSOR', title: 'Shop Air Compressor, Copper Manifold & Step Ladder',
    breadcrumb: ['Storage Corridor', 'Back-Left Corner', 'AIR-1'],
    containerSpec: 'Wall copper air line + dual-gauge portable compressor + folding step ladder',
    category: 'pneumatics', tracking: 'exact', goesToComp: true, picksPerWeek: 9,
    wledRange: wr('wled-rack', 1168, 10), photoStyle: 'power_tools',
    aliases: ['compressor', 'air compressor', 'air hose', 'ladder', 'step ladder', 'step stool', 'pneumatics'],
    items: [
      it('air-comp', 'Portable Dual-Gauge Quiet Shop Air Compressor', 'CAT-COMP', 'California Air Tools', 1, 1),
      it('air-hose', 'Coiled Neon-Yellow Air Hose w/ Quick-Connect', 'HOSE-25', 'Flexzilla', 1, 1),
      it('air-ladder', 'Folded Aluminum 3-Step Shop Ladder', 'LAD-3ST', 'Werner', 1, 1),
    ],
  },
  // Back-Left Wall: Built-In Wooden Raw-Stock & Sheet-Goods Rack
  {
    id: 'LMB-TOP', fixtureId: 'LUMBER-RACK', zone: 'lumber_rack', tierIdx: 0, kind: 'stock_tier',
    label: 'PROTO / VERSABLOCK', title: 'Lumber Rack Top: Wood Prototypes & "13 VersaBlocks"',
    breadcrumb: ['Storage Corridor', 'Wooden Lumber Rack', 'Top Deck', 'LMB-TOP'],
    containerSpec: 'Upper wood table deck: prototype wood fixtures, white boxes & spare case',
    category: 'raw_stock', tracking: 'stock', goesToComp: false, picksPerWeek: 7,
    wledRange: wr('wled-rack', 1178, 12), photoStyle: 'stock_sheets',
    aliases: ['versablocks', '13 versablocks', 'prototype', 'wood prototype', 'lumber rack'],
    items: [
      it('lmb-vb', 'White Box #13: VersaBlocks & Bearing Blocks', '217-3701', 'VEXpro', 14, 6),
      it('lmb-proto', 'Plywood Shooter/Intake Prototype Subassemblies', 'PROTO-WD', 'Team 1351', 3, 0),
    ],
  },
  {
    id: 'LMB-TUBE', fixtureId: 'LUMBER-RACK', zone: 'lumber_rack', tierIdx: 1, kind: 'stock_tier',
    label: 'ALU & DELRIN CUTS', title: 'Lumber Cubbies: Cut 2×1/1×1 Aluminum Tubing & Delrin',
    breadcrumb: ['Storage Corridor', 'Wooden Lumber Rack', 'Lower Cubbies', 'LMB-TUBE'],
    containerSpec: 'Divided wood cubbies: sorted box-tube drops, perforated tube & white Delrin',
    category: 'raw_stock', tracking: 'raw_stock', goesToComp: false, picksPerWeek: 15,
    wledRange: wr('wled-rack', 1190, 12), photoStyle: 'stock_tubes',
    aliases: ['offcuts', 'drops', 'aluminum cutoffs', 'box tube drops', 'delrin', 'hdpe bar', 'perforated tube'],
    items: [
      it('lmb-2x1', 'Cut 2×1 & 1×1 Aluminum Box Tubing Offcuts (12–36")', 'TUBE-DROP', 'WestCoast Products', 24, 10, 'pcs'),
      it('lmb-delrin', 'White Delrin / Acetal & HDPE Bar Stock Drops', 'DEL-BAR', 'McMaster-Carr', 8, 4, 'pcs'),
      it('lmb-perf', 'Pre-Drilled Perforated Aluminum Channel Drops', 'PERF-DROP', 'REV / WCP', 16, 6, 'pcs'),
    ],
  },
  {
    id: 'LMB-SHEET', fixtureId: 'LUMBER-RACK', zone: 'lumber_rack', tierIdx: 2, kind: 'stock_tier',
    label: 'CNC SHEETS & PLY', title: 'Lumber Vertical Slots: Black CNC Polycarb/HDPE & Plywood',
    breadcrumb: ['Storage Corridor', 'Wooden Lumber Rack', 'Sheet Slots', 'LMB-SHEET'],
    containerSpec: 'Vertical sheet bays + orange pipe clamps on corner post',
    category: 'raw_stock', tracking: 'raw_stock', goesToComp: false, picksPerWeek: 8,
    wledRange: wr('wled-rack', 1202, 12), photoStyle: 'stock_sheets',
    aliases: ['cnc scrap', 'black plastic', 'hdpe sheet', 'plywood', 'bellypan', 'pipe clamps', 'sheet stock'],
    items: [
      it('lmb-cnc', 'Black CNC-Cut Polycarb / HDPE Sideplate & Bellypan Stock', 'CNC-BLK', 'Team 1351', 5, 2, 'sheet'),
      it('lmb-ply', '1/2" & 3/4" Plywood Bumper & Field Panel Sheets', 'PLY-SHT', 'Home Depot', 4, 2, 'sheet'),
      it('lmb-clamps', 'Orange 3/4" Pipe Clamps (hanging on rack post)', 'CLMP-PIPE', 'Pony', 4, 2),
    ],
  },
  // Mid-Left Wall: Rolling Robot Cart (Parthenon Robot) + Floor Swerve Testbot
  {
    id: 'ROB-CART', fixtureId: 'ROBOT-BAY', zone: 'robot_bay', tierIdx: 0, kind: 'robot_floor',
    label: 'PARTHENON ROBOT', title: 'Rolling Cart: TKO 1351 Comp Robot (Blue 1351 Bumpers)',
    breadcrumb: ['Storage Corridor', 'Left Wall Robot Bay', 'Rolling Cart', 'ROB-CART'],
    containerSpec: 'Black/teal-gusseted robot cart w/ fold-out laptop tray + WCP boxes behind',
    category: 'cargo', tracking: 'exact', goesToComp: true, picksPerWeek: 24,
    wledRange: wr('wled-rack', 1214, 14), photoStyle: 'cargo_crate',
    aliases: ['robot cart', 'parthenon', 'competition robot', '1351 robot', 'blue bumpers', 'wcp boxes'],
    items: [
      it('rb-comp', 'TKO 1351 Competition Robot (Teal Parthenon Panels + Blue Bumpers)', 'BOT-1351-COMP', 'Team 1351', 1, 1),
      it('rb-cart', 'Custom Rolling Pit Robot Cart w/ Laptop Tray', 'CART-1351', 'Team 1351', 1, 1),
      it('rb-wcp', 'WestCoast Products Shipping Stock Boxes (behind cart)', 'WCP-STOCK', 'WestCoast Products', 3, 0),
    ],
  },
  {
    id: 'ROB-TEST', fixtureId: 'ROBOT-BAY', zone: 'robot_bay', tierIdx: 1, kind: 'robot_floor',
    label: 'SWERVE TESTBOT', title: 'Floor Bay: Aluminum Swerve + Elevator Testbot Chassis',
    breadcrumb: ['Storage Corridor', 'Left Wall Robot Bay', 'Floor Chassis', 'ROB-TEST'],
    containerSpec: 'Bare swerve chassis w/ REV PDH + aluminum elevator uprights next to K2',
    category: 'cargo', tracking: 'exact', goesToComp: false, picksPerWeek: 12,
    wledRange: wr('wled-rack', 1228, 12), photoStyle: 'plywood_board',
    aliases: ['testbot', 'swerve chassis', 'elevator chassis', 'pdh', 'practice robot', 'swerve base'],
    items: [
      it('rb-test', 'Swerve + Elevator Programming Testbot (4× MK4i + REV PDH)', 'BOT-TEST', 'Team 1351', 1, 1),
    ],
  },
  // Front-Left Wall: Rolling Bandsaw / Chop Saw Stand (between K1 & HW Cart)
  {
    id: 'SAW-1', fixtureId: 'SAW-STAND', zone: 'saw_stand', kind: 'cabinet',
    label: 'CHOP / BANDSAW', title: 'Rolling Metal Bandsaw / Chop Saw Stand & Wood Clamps',
    breadcrumb: ['Storage Corridor', 'Left Wall Saw Stand', 'SAW-1'],
    containerSpec: 'Gray rolling steel stand w/ horizontal bandsaw/miter saw + wall handscrew clamps',
    category: 'tools', tracking: 'exact', goesToComp: false, picksPerWeek: 15,
    wledRange: wr('wled-rack', 1240, 10), photoStyle: 'power_tools',
    aliases: ['bandsaw', 'chop saw', 'miter saw', 'metal saw', 'cutting station', 'handscrew clamps', 'wood clamps'],
    items: [
      it('saw-unit', 'Portable Horizontal Metal-Cutting Bandsaw / Chop Saw', 'SAW-HORIZ', 'Bauer / Harbor Freight', 1, 1),
      it('saw-clamps', 'Wooden Handscrew Clamps (wall hook behind saw)', 'CLMP-WOOD', 'Jorgensen', 4, 2),
      it('saw-blades', 'Replacement Bi-Metal Bandsaw Blades (under shelf)', 'BLD-44875', 'Lenox', 3, 2),
    ],
  },

  // ======================= KENNEDY CHEST 1 — ELECTRICAL (LEFT WALL, FRONT) ==
  kennedyDrawer(1, 0, {
    label: 'CUTTERS', title: 'Cutters & Wire Strippers', category: 'tools', goesToComp: true, picksPerWeek: 31,
    aliases: ['wire stripper', 'stripper', 'flush cutter', 'cutters', 'snips', 'needle nose', 'precision screwdriver'],
    items: [it('k11-blade', 'Replacement Flush-Cut Blades', 'KNP-7861', 'Knipex', 2, 1)],
    tools: [
      tl('t1', 'Klein 11055 Wire Stripper', 'wire_stripper', 0.04, 0.08, 0.42, 0.24),
      tl('t2', 'Knipex Flush Cutters', 'pliers', 0.52, 0.08, 0.40, 0.24),
      tl('t3', 'Needle-Nose Pliers 6"', 'pliers', 0.04, 0.40, 0.42, 0.22),
      tl('t4', 'IRWIN Self-Adjusting Wire Stripper', 'wire_stripper', 0.52, 0.40, 0.44, 0.24),
      tl('t5', 'Wiha Precision Screwdriver Set', 'screwdriver', 0.04, 0.70, 0.60, 0.22),
    ],
  }),
  kennedyDrawer(1, 1, {
    label: 'CRIMPERS', title: 'Crimpers & Terminal Tools', category: 'tools', goesToComp: true, picksPerWeek: 27,
    aliases: ['crimper', 'crimp tool', 'powerpole crimper', 'anderson crimper', 'ferrule crimper', 'jst crimper'],
    items: [it('k12-pins', 'JST-PH Crimp Pins (bag)', 'JST-SPH-002', 'JST', 140, 100)],
    tools: [
      tl('t1', 'Anderson Powerpole Crimper (PWRcrimp)', 'crimper', 0.04, 0.06, 0.44, 0.28, false, 'Maya R. (Electrical)'),
      tl('t2', 'Ratcheting Ferrule Crimper', 'crimper', 0.52, 0.06, 0.44, 0.28),
      tl('t3', 'IWISS SN-28B JST/Dupont Crimper', 'crimper', 0.04, 0.42, 0.44, 0.26),
      tl('t4', 'Klein 1005 Insulated Terminal Crimper', 'crimper', 0.52, 0.42, 0.44, 0.26),
      tl('t5', 'Wire Stripper 10–20 AWG', 'wire_stripper', 0.04, 0.74, 0.92, 0.20),
    ],
  }),
  kennedyDrawer(1, 2, {
    label: 'DRIVERS', title: 'Electrical Screwdrivers & Bits', category: 'tools', goesToComp: true, picksPerWeek: 23,
    aliases: ['screwdriver', 'flathead', 'phillips', 'insulated', 'pdh screwdriver', 'wago screwdriver', 'bit set'],
    items: [it('k13-bits', 'Spare 1/4" Hex Bits (assorted)', 'BIT-ASST', 'Wera', 30, 20)],
    tools: [
      tl('t1', 'Wiha Insulated Screwdriver Set', 'screwdriver', 0.04, 0.06, 0.56, 0.40),
      tl('t2', '1/8" Flathead (PDH / Wago)', 'screwdriver', 0.64, 0.06, 0.32, 0.12),
      tl('t3', '#1 Phillips (roboRIO / radio)', 'screwdriver', 0.64, 0.22, 0.32, 0.12),
      tl('t4', 'Mini Ratchet & Bit Set', 'socket_set', 0.04, 0.54, 0.44, 0.40),
      tl('t5', 'Klein 11-in-1 Multi-Bit', 'screwdriver', 0.52, 0.54, 0.44, 0.18),
      tl('t6', 'Stubby Phillips #2', 'screwdriver', 0.52, 0.78, 0.44, 0.16),
    ],
  }),
  kennedyDrawer(1, 3, {
    label: 'BATTERY TOOLS', title: 'Battery Lug & Power Hardware Tools', category: 'tools', goesToComp: true, picksPerWeek: 18,
    aliases: ['battery wrench', '1/2 wrench', '10mm', 'lug crimper', 'cable cutter', 'socket', 'metric hex'],
    items: [it('k14-lugbolt', '1/4-20 Battery Terminal Bolt Kit', 'BAT-BOLT', 'Team 1351', 12, 8)],
    tools: [
      tl('t1', '1/2" Combination Wrench (battery lugs)', 'wrench', 0.04, 0.06, 0.52, 0.14),
      tl('t2', '10mm Combination Wrench', 'wrench', 0.04, 0.24, 0.52, 0.14),
      tl('t3', '1/4" Drive Socket Set (SAE + Metric)', 'socket_set', 0.60, 0.06, 0.36, 0.50),
      tl('t4', 'Hammer Lug Crimper (6 AWG)', 'crimper', 0.04, 0.44, 0.52, 0.22),
      tl('t5', 'Klein 63050 Cable Cutter', 'pliers', 0.04, 0.72, 0.52, 0.22),
      tl('t6', 'Metric Hex Key Set 1.5–6mm', 'hex_set', 0.60, 0.62, 0.36, 0.32),
    ],
  }),
  kennedyDrawer(1, 4, {
    label: 'HEAVY GAUGE', title: 'Heavy-Gauge Wire Prep & Bolt Cutters', category: 'tools', goesToComp: false, picksPerWeek: 8,
    aliases: ['hydraulic crimper', 'lug crimper', 'bolt cutters', 'big stripper', '6 awg', 'linesman', 'step drill'],
    items: [it('k15-lugs', '6 AWG Tinned Copper Lugs, 1/4"', 'LUG-6-14', 'Selterm', 18, 12)],
    tools: [
      tl('t1', 'TEMCo Hydraulic Lug Crimper', 'crimper', 0.04, 0.06, 0.60, 0.34),
      tl('t2', 'Large Cable Stripper 6–10 AWG', 'wire_stripper', 0.68, 0.06, 0.28, 0.34),
      tl('t3', 'Linesman Pliers 9"', 'pliers', 0.04, 0.48, 0.44, 0.22),
      tl('t4', 'Diagonal Cutters 8"', 'pliers', 0.52, 0.48, 0.44, 0.22),
      tl('t5', 'Step Drill (panel pass-throughs)', 'drill_bits', 0.04, 0.76, 0.44, 0.18),
      tl('t6', 'Nut Driver Set 1/4"–1/2"', 'socket_set', 0.52, 0.76, 0.44, 0.18),
    ],
  }),

  // ======================= KENNEDY CHEST 2 — MECHANICAL (LEFT WALL, DEEPER) =
  kennedyDrawer(2, 0, {
    label: 'HEX KEYS', title: 'SAE & Metric Hex Keys', category: 'tools', goesToComp: true, picksPerWeek: 49,
    aliases: ['allen key', 'allen wrench', 'hex key', 'hex driver', 'bondhus', 't-handle', '5/32', '1/8', '3/16'],
    items: [it('k21-loose', 'Loose 5/32" L-Keys (10-32 SHCS)', 'BON-5/32', 'Bondhus', 9, 6)],
    tools: [
      tl('t1', 'Bondhus Ball-End L-Key Set (SAE)', 'hex_set', 0.04, 0.06, 0.44, 0.40),
      tl('t2', 'T-Handle Hex Set 3/32–3/8"', 'hex_set', 0.52, 0.06, 0.44, 0.40),
      tl('t3', 'Bondhus 5/32" Hex Screwdriver (10-32)', 'screwdriver', 0.04, 0.54, 0.44, 0.12),
      tl('t4', 'Bondhus 1/8" Hex Screwdriver (8-32)', 'screwdriver', 0.04, 0.70, 0.44, 0.12),
      tl('t5', '3/16" Hex Screwdriver (1/4-20)', 'screwdriver', 0.04, 0.86, 0.44, 0.10),
      tl('t6', 'Metric Ball-End Hex Set 1.5–10mm', 'hex_set', 0.52, 0.54, 0.44, 0.40),
    ],
  }),
  kennedyDrawer(2, 1, {
    label: 'WRENCHES', title: 'Combination Wrenches & Ratchets', category: 'tools', goesToComp: true, picksPerWeek: 36,
    aliases: ['wrench', 'spanner', '3/8 wrench', '11/32', '7/16', 'ratchet', 'socket', 'adjustable wrench'],
    items: [it('k22-ext', '3/8" Drive Extension Bars', 'EXT-38', 'Tekton', 3, 2)],
    tools: [
      tl('t1', '11/32" Combination Wrench (8-32 nuts)', 'wrench', 0.04, 0.06, 0.58, 0.12),
      tl('t2', '3/8" Combination Wrench (10-32 nuts)', 'wrench', 0.04, 0.22, 0.58, 0.12),
      tl('t3', '7/16" Combination Wrench (1/4-20 nuts)', 'wrench', 0.04, 0.38, 0.58, 0.12),
      tl('t4', '1/2" Combination Wrench', 'wrench', 0.04, 0.54, 0.58, 0.12),
      tl('t5', '8" Adjustable Wrench', 'wrench', 0.04, 0.72, 0.58, 0.20),
      tl('t6', '3/8" Drive Ratchet & Socket Set', 'socket_set', 0.66, 0.06, 0.30, 0.86),
    ],
  }),
  kennedyDrawer(2, 2, {
    label: 'MEASURING', title: 'Measuring, Punches & Files', category: 'tools', goesToComp: true, picksPerWeek: 21,
    aliases: ['caliper', 'calipers', 'digital caliper', 'measure', 'transfer punch', 'center punch', 'files', 'layout'],
    items: [it('k23-cr2032', 'CR2032 Caliper Batteries', 'CR2032', 'Energizer', 3, 2)],
    tools: [
      tl('t1', '6" Digital Caliper', 'caliper', 0.04, 0.06, 0.60, 0.24, false, 'Diego M. (Mechanical)'),
      tl('t2', '6" Dial Caliper', 'caliper', 0.04, 0.36, 0.60, 0.24),
      tl('t3', 'Transfer Punch Set (28 pc)', 'drill_bits', 0.68, 0.06, 0.28, 0.54),
      tl('t4', 'Automatic Center Punch', 'screwdriver', 0.04, 0.68, 0.44, 0.10),
      tl('t5', 'Carbide Scribe & Metal Files', 'screwdriver', 0.04, 0.84, 0.44, 0.10),
      tl('t6', 'Brass Tap Hammer', 'hammer', 0.52, 0.68, 0.44, 0.26),
    ],
  }),
  kennedyDrawer(2, 3, {
    label: 'PLIERS & CUTTERS', title: 'Pliers, Snap Rings & Chain Tools', category: 'tools', goesToComp: true, picksPerWeek: 19,
    aliases: ['pliers', 'snap ring', 'circlip', 'vise grip', 'locking pliers', 'channellock', 'chain breaker'],
    items: [it('k24-snap', '1/2" Snap Ring Assortment', 'SNAP-12', 'McMaster-Carr', 40, 20)],
    tools: [
      tl('t1', 'Snap Ring Pliers (int/ext)', 'pliers', 0.04, 0.06, 0.28, 0.40),
      tl('t2', 'Vise-Grip Locking Pliers 10"', 'pliers', 0.36, 0.06, 0.28, 0.40),
      tl('t3', 'Channellock 430 Pliers', 'pliers', 0.68, 0.06, 0.28, 0.40),
      tl('t4', 'WCP #25 Chain Breaker', 'pliers', 0.04, 0.54, 0.44, 0.40),
      tl('t5', 'Needle-Nose Pliers 8"', 'pliers', 0.52, 0.54, 0.44, 0.18),
      tl('t6', 'Bent-Nose Pliers', 'pliers', 0.52, 0.76, 0.44, 0.18),
    ],
  }),
  kennedyDrawer(2, 4, {
    label: 'DRILL BITS', title: 'Drill Bits, Taps & Deburring', category: 'tools', goesToComp: true, picksPerWeek: 16,
    aliases: ['drill bit', 'drill bits', 'number drill', 'step drill', 'unibit', 'tap', 'tap wrench', 'deburr'],
    items: [it('k25-cutfluid', 'Tap Magic Cutting Fluid', 'TAPMAGIC-4', 'Tap Magic', 1, 1)],
    tools: [
      tl('t1', 'Drill Bit Index 1/16–1/2" (29 pc)', 'drill_bits', 0.04, 0.06, 0.44, 0.50),
      tl('t2', 'Number Drill Index #1–#60', 'drill_bits', 0.52, 0.06, 0.44, 0.50),
      tl('t3', 'Step Drill Set (Unibit)', 'drill_bits', 0.04, 0.64, 0.28, 0.30),
      tl('t4', 'T-Handle Tap Wrench', 'wrench', 0.36, 0.64, 0.28, 0.30),
      tl('t5', 'Countersink & Deburr Tool', 'drill_bits', 0.68, 0.64, 0.28, 0.30),
    ],
  }),
  kennedyDrawer(2, 5, {
    label: 'HAMMERS / MALLETS', title: 'Hammers, Mallets & Riveters', category: 'tools', goesToComp: true, picksPerWeek: 29,
    aliases: ['hammer', 'hammers', 'dead blow', 'mallet', 'rivet gun', 'riveter', 'pop rivet tool', 'rivnut tool'],
    items: [it('k26-nose', 'Rivet Gun Nosepiece Set', 'NOSE-SET', 'Marson', 1, 1)],
    tools: [
      tl('t1', 'Dead Blow Hammer 2 lb', 'hammer', 0.04, 0.06, 0.44, 0.28),
      tl('t2', 'Ball-Peen Hammer 12 oz', 'hammer', 0.52, 0.06, 0.44, 0.28),
      tl('t3', 'Hand Rivet Gun', 'riveter', 0.04, 0.42, 0.44, 0.24),
      tl('t4', 'Long-Arm Rivet Gun', 'riveter', 0.52, 0.42, 0.44, 0.24),
      tl('t5', 'Rubber Mallet', 'hammer', 0.04, 0.74, 0.44, 0.20),
      tl('t6', 'Rivet Nut Tool (10-32 / 1/4-20)', 'riveter', 0.52, 0.74, 0.44, 0.20),
    ],
  }),

  // ======================= ROLLING HARDWARE CART (FRONT-LEFT BY DOOR) =======
  {
    id: 'CART-TOP', fixtureId: 'HW-CART', zone: 'hw_cart', tierIdx: 0, kind: 'cart_tier',
    label: 'AIR CYL / WING NUTS', title: 'Top Rack: "Air Cylinders - Compact", "WING NUTS" & Unsorted',
    breadcrumb: ['Storage Corridor', 'Hardware Cart', 'Top Mini-Rack', 'CART-TOP'],
    containerSpec: '2-tier black wire mini-shelf atop cart + yellow/beige/blue bins',
    category: 'pneumatics', tracking: 'stock',
    goesToComp: false, picksPerWeek: 9, wledRange: wr('wled-rack', 950, 15), photoStyle: 'cart_bins',
    aliases: ['air cylinder', 'air cylinders compact', 'piston', 'wing nut', 'wing nuts', 'unsorted', 'clevis'],
    items: [
      it('ct-cyl34', 'Compact Air Cylinders (White Box: Air Cylinders - Compact)', 'BIMBA-046-D', 'Bimba', 4, 2),
      it('ct-wing1420', '1/4-20 Wing Nut (Labeled "WING NUTS")', '90866A029', 'McMaster-Carr', 45, 20),
      it('ct-wing1032', '10-32 Wing Nut & Double-Hub Sprockets', '90866A011', 'McMaster-Carr', 30, 20),
      it('ct-unsort', 'Blue "UNSORTED" Hardware Catch Bin', 'BIN-UNSORT', 'Team 1351', 1, 0, 'bin'),
    ],
  },
  {
    id: 'CART-MID', fixtureId: 'HW-CART', zone: 'hw_cart', tierIdx: 1, kind: 'cart_tier',
    label: 'METRIC & SAE', title: 'Middle Louvered Panel: Metric M3/M4/M5 & SAE Screws',
    breadcrumb: ['Storage Corridor', 'Hardware Cart', 'Middle Louver Panel', 'CART-MID'],
    containerSpec: 'Yellow/Green/Blue/Beige hanging Akro bins on louvered steel panel',
    category: 'fasteners', tracking: 'stock',
    goesToComp: false, picksPerWeek: 20, wledRange: wr('wled-rack', 965, 15), photoStyle: 'cart_bins',
    aliases: ['metric', 'm3', 'm4', 'm5', 'metric screw', 'sae', '6-32', '4-40', 'small screws', 'hardware cart'],
    items: [
      it('cm-m3x8', 'M3 × 8mm SHCS', '91290A113', 'McMaster-Carr', 160, 100),
      it('cm-m4x10', 'M4 × 10mm SHCS', '91290A146', 'McMaster-Carr', 90, 50),
      it('cm-m5x12', 'M5 × 12mm SHCS (Kraken mount)', '91290A228', 'McMaster-Carr', 64, 50),
      it('cm-632', '6-32 × 1/2" SHCS', '91251A148', 'McMaster-Carr', 120, 50),
      it('cm-440', '4-40 × 1/4" SHCS', '91251A106', 'McMaster-Carr', 75, 50),
    ],
  },
  {
    id: 'CART-BOT', fixtureId: 'HW-CART', zone: 'hw_cart', tierIdx: 2, kind: 'cart_tier',
    label: 'WASHERS / NUTS', title: 'Lower Panel: Washers, Locknuts & Bulk Fasteners',
    breadcrumb: ['Storage Corridor', 'Hardware Cart', 'Lower Louver Panel', 'CART-BOT'],
    containerSpec: 'Lower Akro-Mils yellow/green/blue/beige hang bins',
    category: 'fasteners', tracking: 'stock',
    goesToComp: false, picksPerWeek: 25, wledRange: wr('wled-rack', 980, 15), photoStyle: 'cart_bins',
    aliases: ['washer', 'locknut', 'nylock', 'rivet', 'fender washer', 'bulk washers', 'm4 nut'],
    items: [
      it('cb-1032nyl', '10-32 Nylock (cart overflow)', '91831A411', 'McMaster-Carr', 180, 100),
      it('cb-14wshr', '1/4" SAE Washer', '92141A029', 'McMaster-Carr', 260, 100),
      it('cb-m4nyl', 'M4 Nylon-Insert Locknut', '94645A101', 'McMaster-Carr', 60, 50),
      it('cb-rivet316', '3/16" Al Rivet, 0.126–0.187" (overflow)', '97524A305', 'McMaster-Carr', 140, 100),
    ],
  },

  // ======================= OVERHEAD RAW STOCK RACK (LEFT WALL HIGH) =========
  {
    id: 'STK-1', fixtureId: 'OVERHEAD-STOCK', zone: 'stock_rack', tierIdx: 0, kind: 'stock_tier',
    label: 'ALU & MAXTUBE', title: 'Overhead Tier 1: Long 2×1/1×1 Aluminum & Perforated Tube',
    breadcrumb: ['Storage Corridor', 'Overhead Stock Rack (Left)', 'Tier 1', 'STK-1'],
    containerSpec: 'Orange cantilever arms spanning above Robot Bay & Kennedy 1–2 (full 6–8 ft lengths)',
    category: 'raw_stock', tracking: 'raw_stock',
    goesToComp: false, picksPerWeek: 12, wledRange: wr('wled-rack', 995, 20), photoStyle: 'stock_tubes',
    aliases: ['tube', 'tubing', 'box tube', '2x1', '1x1', 'aluminum', 'extrusion', 'maxtube', 'overhead'],
    items: [
      it('stk1-2x1-16', '2×1×1/16" 6061 Box Tube (full lengths)', 'WCP-0505', 'WestCoast Products', 34, 24, 'ft'),
      it('stk1-2x1-8', '2×1×1/8" 6061 Box Tube', 'WCP-0506', 'WestCoast Products', 12, 12, 'ft'),
      it('stk1-1x1-16', '1×1×1/16" 6061 Box Tube', 'WCP-0501', 'WestCoast Products', 18, 12, 'ft'),
      it('stk1-maxtube', 'REV MAXTube / WCP Perforated 2×1 Bundle (wrapped)', 'REV-21-2970', 'REV Robotics', 16, 6, 'ft'),
    ],
  },
  {
    id: 'STK-2', fixtureId: 'OVERHEAD-STOCK', zone: 'stock_rack', tierIdx: 1, kind: 'stock_tier',
    label: 'HEX SHAFT & PVC', title: 'Overhead Tier 2: 1/2" Hex/ThunderHex Shaft & Orange Pipe',
    breadcrumb: ['Storage Corridor', 'Overhead Stock Rack (Left)', 'Tier 2', 'STK-2'],
    containerSpec: 'Middle orange cantilever arms + gaff & painter tape rolls on arm tips',
    category: 'raw_stock', tracking: 'raw_stock',
    goesToComp: false, picksPerWeek: 10, wledRange: wr('wled-rack', 1015, 20), photoStyle: 'stock_hex',
    aliases: ['hex shaft', 'shaft', 'thunderhex', '1/2 hex', '3/8 hex', 'axle', 'rod', 'orange pipe', 'gaff tape'],
    items: [
      it('stk2-hex12', '1/2" Hex 6061 Aluminum Shaft (full length)', 'WCP-0103', 'WestCoast Products', 16, 12, 'ft'),
      it('stk2-thex', '1/2" ThunderHex (rounded hex) 7075', 'WCP-0365', 'WestCoast Products', 9, 12, 'ft'),
      it('stk2-hex38', '3/8" Hex Aluminum Shaft', 'WCP-0100', 'WestCoast Products', 6, 4, 'ft'),
      it('stk2-pvc', 'Orange Roller PVC / Polycarb Tube Stock', 'PVC-ORG', 'McMaster-Carr', 8, 4, 'ft'),
      it('stk2-tape', 'Gaff Tape & Blue Painter Tape Rolls (arm tips)', 'TAPE-GAFF', 'ProTapes', 4, 2, 'roll'),
    ],
  },
  {
    id: 'STK-3', fixtureId: 'OVERHEAD-STOCK', zone: 'stock_rack', tierIdx: 2, kind: 'stock_tier',
    label: 'LUMBER & SHEETS', title: 'Overhead Tier 3: Long Lumber Boards & Sheet Shelves',
    breadcrumb: ['Storage Corridor', 'Overhead Stock Rack (Left)', 'Tier 3', 'STK-3'],
    containerSpec: 'Top orange cantilever tier w/ plywood shelf decks & 2×4/1×4 lumber',
    category: 'raw_stock', tracking: 'raw_stock',
    goesToComp: false, picksPerWeek: 6, wledRange: wr('wled-rack', 1035, 20), photoStyle: 'stock_sheets',
    aliases: ['polycarb', 'polycarbonate', 'lexan', 'delrin', 'plywood', 'lumber', '2x4', 'sheet stock'],
    items: [
      it('stk3-pc18', '1/8" Polycarbonate 24"×48"', '8574K28', 'McMaster-Carr', 3, 2, 'sheet'),
      it('stk3-pc116', '1/16" Polycarbonate 24"×48"', '8574K26', 'McMaster-Carr', 2, 2, 'sheet'),
      it('stk3-delrin', '1/4" Delrin 12"×12"', '8573K36', 'McMaster-Carr', 1, 2, 'sheet'),
      it('stk3-ply14', '1/4" Baltic Birch Plywood 24"×48"', 'BB-14-2448', 'Rockler', 4, 3, 'sheet'),
      it('stk3-wood', '8 ft Dimensional Lumber (2×4 & 1×4 field framing)', 'LMB-2X4', 'Home Depot', 4, 2),
    ],
  },

  // ======================= TWIN HUSKY CABINETS (BACK WALL) ==================
  {
    id: 'HSK-1', fixtureId: 'HUSKY', zone: 'husky', kind: 'cabinet',
    label: 'HUSKY L · PPE / CHEM', title: 'Left Husky Cabinet: Safety PPE, Paint, Loctite & Tarps',
    breadcrumb: ['Storage Corridor', 'Twin Husky Cabinets (Back)', 'Left Cabinet', 'HSK-1'],
    containerSpec: 'Left Husky 36" Double-Door Steel Cabinet (tarps & hooks above)',
    category: 'tools', tracking: 'stock',
    goesToComp: true, picksPerWeek: 26, wledRange: wr('wled-rack', 1055, 20), photoStyle: 'cabinet_shelf',
    aliases: ['safety glasses', 'goggles', 'ppe', 'gloves', 'ear plugs', 'loctite', 'threadlocker', 'paint', 'spray paint', 'ca glue', 'husky left'],
    items: [
      it('hsk1-glasses', 'Safety Glasses ANSI Z87.1', 'Z87-CLR', '3M', 34, 30),
      it('hsk1-gloves', 'Nitrile Gloves (box of 100)', 'NIT-L', 'Generic', 2, 2, 'box'),
      it('hsk1-242', 'Loctite 242 Blue Threadlocker 10 mL', 'LOC-242', 'Loctite', 1, 3),
      it('hsk1-609', 'Loctite 609 Retaining Compound', 'LOC-609', 'Loctite', 1, 1),
      it('hsk1-ca', 'Medium CA Glue + Accelerator', 'CA-MED', 'Starbond', 2, 1),
      it('hsk1-paint', 'Rust-Oleum Gloss Black & Teal Spray Paint', 'RO-7779', 'Rust-Oleum', 4, 2),
    ],
  },
  {
    id: 'HSK-2', fixtureId: 'HUSKY', zone: 'husky', kind: 'cabinet',
    label: 'HUSKY R · CNC / MILL', title: 'Right Husky Cabinet: Haas CNC Endmills, Collets & Taps',
    breadcrumb: ['Storage Corridor', 'Twin Husky Cabinets (Back)', 'Right Cabinet', 'HSK-2'],
    containerSpec: 'Right Husky 36" Double-Door Steel Cabinet (soccer ball & cone above)',
    category: 'tools', tracking: 'stock',
    goesToComp: false, picksPerWeek: 7, wledRange: wr('wled-rack', 1075, 20), photoStyle: 'cabinet_shelf',
    aliases: ['endmill', 'end mill', 'router bit', 'cnc', 'haas', 'collet', 'er20', 'tap', 'tap set', 'husky right'],
    items: [
      it('hsk2-em18', '1/8" 1-Flute Carbide Endmill (aluminum)', 'EM-18-1F', 'Datron', 6, 4),
      it('hsk2-em14', '1/4" 2-Flute Carbide Endmill', 'EM-14-2F', 'Lakeshore Carbide', 5, 3),
      it('hsk2-er20', 'ER20 / CAT40 Collet Set (1/8"–1/2")', 'ER20-SET', 'Techniks', 1, 1, 'set'),
      it('hsk2-tap1032', '10-32 Spiral-Point Tap', '2523A537', 'McMaster-Carr', 2, 2),
      it('hsk2-tap1420', '1/4-20 Spiral-Point Tap', '2523A551', 'McMaster-Carr', 3, 2),
      it('hsk2-tapset', 'SAE Tap & Drill Set (4-40 to 1/4-20)', 'TAPSET-SAE', 'Irwin', 1, 1, 'set'),
    ],
  },
];

// ---------------------------------------------------------------------------
// Normalisation: defaults, derived statuses
// ---------------------------------------------------------------------------
function itemStatus(item) {
  if (typeof item.qty !== 'number') return item.status || 'ok';
  if (item.qty <= 0) return 'out';
  if (typeof item.min === 'number' && item.qty < item.min) return 'low';
  return 'ok';
}
function compartmentStatus(c) {
  if (c.fill <= 0.02) return 'out';
  if (c.fill < 0.25) return 'low';
  return 'ok';
}

export const SLOTS = RAW_SLOTS.map((s) => {
  const slot = {
    home: s.id,
    current: s.id,
    homeLocked: true,
    goesToComp: false,
    picksPerWeek: 0,
    aliases: [],
    items: [],
    ...s,
  };
  slot.items = slot.items.map((i) => ({ ...i, status: itemStatus(i) }));
  if (slot.compartments) slot.compartments = slot.compartments.map((c) => ({ ...c, status: compartmentStatus(c) }));
  if (slot.tools) slot.tools = slot.tools.map((t) => ({ ...t }));
  return slot;
});

const SLOT_BY_ID = new Map(SLOTS.map((s) => [s.id, s]));
const ITEM_INDEX = new Map();
for (const s of SLOTS) for (const i of s.items) ITEM_INDEX.set(i.id, { slotId: s.id, item: i });

function itemRef(itemId) {
  const ref = ITEM_INDEX.get(itemId);
  return ref ? { name: ref.item.name, sku: ref.item.sku, slotId: ref.slotId, itemId } : null;
}

// ---------------------------------------------------------------------------
// BOM presets (AE2 crafting terminal check). Each preset includes 1–2 shortfalls.
// ---------------------------------------------------------------------------
function req(itemId, needQty) {
  const r = itemRef(itemId);
  if (!r) throw new Error(`data-model: unknown BOM itemId ${itemId}`);
  return { name: r.name, sku: r.sku, needQty, slotId: r.slotId, itemId };
}

export const BOM_PRESETS = [
  {
    id: 'mk4i_rebuild',
    name: 'SDS MK4i Swerve Rebuild',
    description: 'Full teardown and rebuild of one MK4i module: tread, bevel gears, bearings, SHCS and a fresh Kraken X60.',
    requirements: [
      req('c1-bevel', 2),
      req('c1-tread', 4),          // short: only 2 in stock
      req('c1-wheel', 1),
      req('c1-brg', 1),
      req('mc4a-k60', 1),
      req('mc2b-hex12', 4),
      req('mc2d-0500', 16),
      req('mc1c-fh50', 8),
      req('mc4b-cancoder', 1),
    ],
  },
  {
    id: 'intake_v2',
    name: 'Roller Intake V2 Subassembly',
    description: 'Over-the-bumper roller intake: Vortex + Spark Flex, 2" compliant wheels on ThunderHex, polycarb side plates.',
    requirements: [
      req('mc4a-vortex', 1),
      req('mc4a-flex', 2),         // short: only 1 Spark Flex
      req('d3-flex2', 8),          // short: only 6 wheels
      req('stk2-thex', 4),
      req('stk2-hex12', 2),
      req('c3-htd9', 2),
      req('mc2b-hex12', 4),
      req('c4-polycord', 12),
      req('stk3-pc18', 1),
      req('b2-tpu', 2),
    ],
  },
  {
    id: 'control_rewire',
    name: 'Control System & CAN Rewire',
    description: 'Strip and rewire the robot electrical board: breakers, CAN daisy chain, PP45 pigtails and Wago splices.',
    requirements: [
      req('mc4c-rio', 1),
      req('mc4c-40a', 8),          // out: zero 40A breakers
      req('mc4c-atm10', 6),        // short: only 4 ATM fuses
      req('mc3c-wago412', 20),
      req('mc3c-pp45r', 16),
      req('mc3c-ferr18', 40),
      req('d1-can', 30),
      req('d1-12awg', 25),
      req('mc2a-8nat', 60),
    ],
  },
  {
    id: 'comp_restock',
    name: 'Regional Pit Load-Out Kit',
    description: 'Everything that must be in the Omega Case & pit totes before loading the trailer.',
    requirements: [
      req('cg1-module', 1),
      req('mc4a-k60', 2),
      req('mc3d-nyl1032', 100),
      req('mc2d-0750', 80),
      req('hsk1-242', 2),          // short: only 1 Loctite 242
      req('hsk1-glasses', 20),
      req('e3-spr25', 10),
      req('cg2-red', 1),
      req('cg2-blue', 1),
      req('pwr-beak', 1),
      req('mc2a-8nat', 100),
    ],
  },
];

// ---------------------------------------------------------------------------
// Terraria "Quick Put-Away" cleanup piles + loose item catalog
// ---------------------------------------------------------------------------
const loose = (id, name, category, targetSlotId, note) => ({ id, name, category, targetSlotId, note, done: false });

export const CLEANUP_PRESETS = [
  {
    id: 'tuesday_build',
    name: 'Tuesday Build Night — Bench Pile',
    items: [
      loose('cu1-1', '10-32 × 3/4" SHCS (loose handful)', 'fasteners', 'MC-2D', 'Omega Col 2 bottom organizer (A2: 10-32 SHCS)'),
      loose('cu1-2', 'Kraken X60 (unused, still boxed)', 'electrical', 'MC-4A', 'Omega Col 4 top Sterilite tub'),
      loose('cu1-3', 'Klein Wire Stripper', 'tools', 'K1-1', 'Kennedy 1 (front-left) drawer 1 foam pocket'),
      loose('cu1-4', '2×1 Tube Offcut (22")', 'raw_stock', 'LMB-TUBE', 'Wooden lumber rack lower cubbies (back-left)'),
      loose('cu1-5', 'Bag of Wago 221-412 Lever Nuts', 'electrical', 'MC-3C', 'Omega Col 3 "Electrical" organizer (still on bench)'),
      loose('cu1-6', 'Dead Blow Hammer', 'tools', 'K2-6', 'Kennedy 2 (mechanical) bottom drawer'),
      loose('cu1-7', 'HTD 5mm 36T Pulley (9mm)', 'motion', 'C3', 'Right wall Bay 3 Shelf C — HTD 5mm Pulleys box'),
      loose('cu1-8', 'Green Polycord Spool', 'motion', 'C4', 'Right wall Bay 4 Shelf C — Gray FIRST "Intake" tote'),
    ],
  },
  {
    id: 'saturday_practice',
    name: 'Saturday Drive Practice Teardown',
    items: [
      loose('cu2-1', 'Battery 04 (drained, 11.9 V)', 'battery', 'BAT-04', 'Omega lower-left battery rack, plug SB50 lead'),
      loose('cu2-2', 'Battery 07 (drained)', 'battery', 'BAT-07', 'Omega lower-left battery rack'),
      loose('cu2-3', 'Red 1351 Bumper Segment', 'cargo', 'ENT-BOT', 'Front-right entry rack beside folded cart'),
      loose('cu2-4', 'Xbox Controller (driver)', 'controls', 'C5', 'Bay 5 Shelf C — White FIRST "SPARE PROG STUFF" crate'),
      loose('cu2-5', '1/2" Combination Wrench', 'tools', 'K1-4', 'Kennedy 1 drawer 4 (battery tools)'),
      loose('cu2-6', 'Bumper Foam Offcuts', 'cargo', 'A5', 'Top shelf Bay 5'),
      loose('cu2-7', 'Spare 4" Swerve Wheel', 'motion', 'B2', 'Bay 2 Shelf B — "Swerve Wheels" white box'),
      loose('cu2-8', 'Safety Glasses ×6', 'tools', 'HSK-1', 'Back wall Left Husky cabinet'),
      loose('cu2-9', 'Ryobi 10A Reciprocating Saw', 'tools', 'E6', 'Bottom shelf Bay 6 (next to orange press)'),
    ],
  },
];

export const ALL_LOOSE_ITEMS = [
  loose('lz-01', '8-32 × 3/4" SHCS (handful)', 'fasteners', 'MC-3A', 'Omega Col 3 top (8-32 & 1/4-20)'),
  loose('lz-02', '10-32 Nylock Nuts', 'fasteners', 'MC-3D', 'Omega Col 3 bottom (NUTS)'),
  loose('lz-03', '3/16" Pop Rivets (loose)', 'fasteners', 'C2', 'Bay 2 Shelf C — DeWalt RIVETS box'),
  loose('lz-04', '#8 × 3/4" Wood Screws', 'fasteners', 'MC-1B', 'Omega Col 1 (WOOD SCREWS)'),
  loose('lz-05', 'M5 × 12mm SHCS', 'fasteners', 'CART-MID', 'Front-left Hardware Cart middle panel'),
  loose('lz-06', '1/2" Hex Flanged Bearing', 'motion', 'MC-2B', 'Omega Col 2 (BEARINGS)'),
  loose('lz-07', '1/2" Hex Shaft Collar', 'motion', 'MC-3B', 'Omega Col 3 (Shaft Stuff)'),
  loose('lz-08', 'HTD 80T Belt', 'motion', 'C6', 'Bay 6 Shelf C — Blue belt crate'),
  loose('lz-09', '#25 Sprocket / Master Links', 'motion', 'E3', 'Bay 3 Shelf E — Sprockets #25 box'),
  loose('lz-10', 'Anderson PP45 Housings', 'electrical', 'MC-3C', 'Omega Col 3 (Electrical)'),
  loose('lz-11', '8" Zip Ties (bag)', 'electrical', 'MC-2A', 'Omega Col 2 top (ZIP TIES)'),
  loose('lz-12', 'CAN Wire Spool Offcut', 'electrical', 'D1', 'Bay 1 Shelf D'),
  loose('lz-13', 'REV Through Bore Encoder', 'controls', 'MC-4B', 'Omega Col 4 Sensors tub'),
  loose('lz-14', 'Ethernet Cable 10 ft', 'controls', 'C5', 'Bay 5 Shelf C — White FIRST crate'),
  loose('lz-15', 'Ratcheting Ferrule Crimper', 'tools', 'K1-2', 'Kennedy 1 drawer 2'),
  loose('lz-16', '5/32" Hex Screwdriver', 'tools', 'K2-1', 'Kennedy 2 drawer 1'),
  loose('lz-17', '6" Digital Caliper', 'tools', 'K2-3', 'Kennedy 2 drawer 3'),
  loose('lz-18', 'Pop Rivet Gun', 'tools', 'K2-6', 'Kennedy 2 bottom drawer'),
  loose('lz-19', 'Makita Drill Case', 'tools', 'ENT-BOT', 'Front-right black wire rack'),
  loose('lz-20', 'Loctite 242 (open tube)', 'tools', 'HSK-1', 'Back wall Left Husky cabinet'),
  loose('lz-21', 'Black CNC Polycarb Offcut', 'raw_stock', 'LMB-SHEET', 'Wooden lumber rack sheet slot'),
  loose('lz-22', '1/2" Hex Shaft Full Length', 'raw_stock', 'STK-2', 'Left wall overhead stock rack'),
  loose('lz-23', 'Compact Air Cylinder', 'pneumatics', 'CART-TOP', 'Hardware Cart top mini-rack'),
  loose('lz-24', 'Hot Glue Gun', 'tools', 'ENT-TOP', 'Front-right entry rack blue box'),
  loose('lz-25', 'Battery 05', 'battery', 'BAT-05', 'Omega lower-left battery rack'),
  loose('lz-26', 'Milwaukee M18 Shop Vac', 'tools', 'SAFE-1', 'Front-right entry wall by brooms'),
  loose('lz-27', '4" Star Flex Wheel', 'motion', 'D3', 'Bay 3 Shelf D — Flex Wheels box'),
  loose('lz-28', 'Velcro Roll', 'fasteners', 'B3', 'Bay 3 Shelf B — Velcro box'),
];

// ---------------------------------------------------------------------------
// Supermarket Simulator receiving dock
// ---------------------------------------------------------------------------
function line(id, itemId, qty, nameOverride) {
  const r = itemRef(itemId);
  if (!r) throw new Error(`data-model: unknown delivery itemId ${itemId}`);
  return { id, name: nameOverride || r.name, sku: r.sku, qty, targetSlotId: r.slotId, targetItemId: itemId, received: false };
}

export const INCOMING_DELIVERIES = [
  {
    id: 'del-wcp', vendor: 'WestCoast Products', orderNum: 'WCP-SO-48213', arrivedAgo: '25 min ago',
    lines: [
      line('wcp-1', 'mc4a-k60', 2),
      line('wcp-2', 'stk2-thex', 9, '1/2" ThunderHex 7075 (3 × 36")'),
      line('wcp-3', 'mc2b-hex12', 12),
      line('wcp-4', 'e3-spr25', 8),
      line('wcp-5', 'd3-flex2', 4),
      line('wcp-6', 'c6-htd120', 2),
    ],
  },
  {
    id: 'del-mcm', vendor: 'McMaster-Carr', orderNum: '2611-4473-05', arrivedAgo: '2 h ago',
    lines: [
      line('mcm-1', 'mc2c-2500', 50, '10-32 × 2-1/2" SHCS (pack of 50)'),
      line('mcm-2', 'mc3d-nyl1032', 100, '10-32 Nylock (pack of 100)'),
      line('mcm-3', 'b6-rivbulk', 250, '3/16" Al Rivets 0.126–0.187" (pack of 250)'),
      line('mcm-4', 'mc2a-mount', 50, 'Adhesive Zip Tie Mounts (pack of 50)'),
      line('mcm-5', 'stk3-delrin', 2),
    ],
  },
  {
    id: 'del-rev', vendor: 'REV Robotics', orderNum: 'REV-1351-90877', arrivedAgo: 'Yesterday',
    lines: [
      line('rev-1', 'mc4a-flex', 2),
      line('rev-2', 'mc4b-tbe', 2),
      line('rev-3', 'b1-maxplan', 1),
      line('rev-4', 'stk1-maxtube', 6, 'MAXTube 2×1 Pre-Drilled (2 × 36")'),
    ],
  },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Look up a slot by id (case-insensitive fallback). */
export function getSlot(id) {
  if (!id) return null;
  return SLOT_BY_ID.get(id) || SLOT_BY_ID.get(String(id).toUpperCase()) || null;
}

/** Look up a fixture by id (reads the live, possibly edited, FIXTURES array). */
export function getFixture(id) {
  if (!id) return null;
  return FIXTURES.find((f) => f.id === id) || null;
}

export function getSlotAlertLevel(slot) {
  const s = typeof slot === 'string' ? getSlot(slot) : slot;
  if (!s) return 'ok';
  let level = 'ok';
  const bump = (l) => { if (l === 'out') level = 'out'; else if (l === 'low' && level === 'ok') level = 'low'; };
  if (s.battery) bump(s.battery.state === 'quarantine' ? 'out' : s.battery.state === 'charging' ? 'low' : 'ok');
  for (const i of s.items || []) bump(itemStatus(i));
  for (const c of s.compartments || []) bump(compartmentStatus(c));
  for (const t of s.tools || []) if (!t.present) bump('low');
  return level;
}

const squash = (str) => String(str).toLowerCase().replace(/[^a-z0-9]/g, '');

export function searchSlots(query) {
  const tokens = String(query || '').toLowerCase().split(/\s+/).map((t) => ({ raw: t, sq: squash(t) })).filter((t) => t.sq);
  if (!tokens.length) return [];
  const results = [];
  for (const s of SLOTS) {
    const cat = CATEGORY_META[s.category];
    const fields = [
      [s.id, 100], [s.label, 40], [s.title, 30], [(s.aliases || []).join(' '), 30],
      [(s.items || []).map((i) => `${i.name} ${i.sku} ${i.vendor || ''}`).join(' '), 15],
      [(s.compartments || []).map((c) => `${c.label} ${c.spec}`).join(' '), 12],
      [(s.tools || []).map((t) => t.name).join(' '), 12],
      [cat ? `${cat.label} ${s.category}` : s.category, 8],
      [(s.breadcrumb || []).join(' '), 5], [s.containerSpec || '', 4],
    ].map(([text, w]) => ({ lower: String(text).toLowerCase(), sq: squash(text), w }));
    let score = 0;
    let allMatch = true;
    for (const tok of tokens) {
      let best = 0;
      for (const f of fields) {
        if (f.lower.includes(tok.raw) || f.sq.includes(tok.sq)) best = Math.max(best, f.w);
      }
      if (!best) { allMatch = false; break; }
      score += best;
    }
    if (!allMatch) continue;
    if (squash(s.id) === squash(query)) score += 200;
    results.push({ s, score: score + (s.picksPerWeek || 0) * 0.01 });
  }
  return results.sort((a, b) => b.score - a.score).map((r) => r.s);
}

/**
 * Walking distance (ft) from the Omega Case right-side Base Station to the standing spot in front of a slot.
 */
export function computeWalkDistanceFt(fixtureId, slotWorldPos) {
  const facing = (f) => ({ x: Math.sin(f.rotY), z: Math.cos(f.rotY) });
  const om = getFixture('OMEGA-CASE');
  let start = { x: 2.15, z: 10.3 };
  if (om) {
    const on = facing(om);
    const ot = { x: Math.cos(om.rotY), z: -Math.sin(om.rotY) };
    start = { x: om.x + ot.x * 1.72 + on.x * (om.d / 2 + 1.25), z: om.z + ot.z * 1.72 + on.z * (om.d / 2 + 1.25) };
  }

  const fx = getFixture(fixtureId);
  let target;
  if (fx) {
    const n = facing(fx);
    const t = { x: Math.cos(fx.rotY), z: -Math.sin(fx.rotY) };
    let lateral = 0;
    if (slotWorldPos && Number.isFinite(slotWorldPos.x) && Number.isFinite(slotWorldPos.z)) {
      lateral = (slotWorldPos.x - fx.x) * t.x + (slotWorldPos.z - fx.z) * t.z;
      lateral = Math.max(-fx.w / 2, Math.min(fx.w / 2, lateral));
    }
    const reach = fx.d / 2 + 1.2;
    target = { x: fx.x + t.x * lateral + n.x * reach, z: fx.z + t.z * lateral + n.z * reach };
  } else if (slotWorldPos) {
    target = { x: slotWorldPos.x, z: slotWorldPos.z };
  } else {
    return 0;
  }
  const dx = Math.abs(target.x - start.x);
  const dz = Math.abs(target.z - start.z);
  const walk = 0.5 * (Math.hypot(dx, dz) + dx + dz);
  return Math.round(walk * 10) / 10;
}
