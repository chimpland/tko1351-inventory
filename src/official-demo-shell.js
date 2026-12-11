// official-demo-shell.js — TKO 1351 Official Reverse-Blueprint Product Demo.
// One search bar, one quiet 3D stage, one progressive-disclosure tray.
// Browser ES module. Usage:
//   initOfficialDemo({ DataModel, SceneBuilder, UIWidgets, root? })
// `root` defaults to #officialDemo, else document.body (the sheet is appended).

const SVG_NS = 'http://www.w3.org/2000/svg';

// ---------------------------------------------------------------- icons (static, trusted markup)
const ICON = {
  mark: '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><rect x="3" y="4" width="26" height="24" rx="7" stroke="currentColor" stroke-width="2.2" fill="rgba(90,199,218,0.14)"/><path d="M4 12.5H28M4 19.5H28M12 4.5V27.5M20 4.5V27.5" stroke="currentColor" stroke-width="1.4" opacity="0.8"/><circle cx="12" cy="15.8" r="2.2" fill="currentColor"/><circle cx="20" cy="15.8" r="2.2" fill="currentColor"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  chev: '<svg class="od-row-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  browse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
  putaway: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5h16v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M12 3v10M8.5 9.5L12 13l3.5-3.5"/><path d="M9.5 15.5h5"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M8 8.5l1.2 1.2L11.5 7.5M13.5 8.5H16.5M8 14l1.2 1.2 2.3-2.2M13.5 14H16.5"/></svg>',
  shop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.2l2.2 10.5h10.2L20 7.5H6.4"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 3.5h7l1.5 3-1.5 3h-7L7 6.5z"/><path d="M10.5 9.5V20.5M13.5 9.5V20.5M10.5 12.5l3-1M10.5 15.5l3-1M10.5 18.5l3-1"/></svg>',
  chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8"/><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"/></svg>',
  wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4.2a4.5 4.5 0 0 0-4.3 6L4 16.4a2 2 0 0 0 2.8 2.8l6.2-6.2a4.5 4.5 0 0 0 6-4.3l-2.6 2.6-2.6-.6-.6-2.6z"/></svg>',
  battery: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="7" width="15.5" height="10" rx="2"/><path d="M19 10.5h1.5v3H19"/><path d="M11.8 9l-2.3 3.2h3l-2.3 3.2"/></svg>',
  shelf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 3.5v17M19.5 3.5v17M4.5 8.5h15M4.5 14h15M4.5 19.5h15"/><rect x="7" y="10.5" width="4" height="3.5"/><rect x="13" y="5" width="4.5" height="3.5"/></svg>',
  light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v2.5M5.6 5.6l1.8 1.8M3 12h2.5M18.4 5.6l-1.8 1.8M21 12h-2.5"/><path d="M8.5 15a4.5 4.5 0 1 1 7 0c-.8.9-1.2 1.7-1.2 2.7h-4.6c0-1-.4-1.8-1.2-2.7z"/><path d="M10 20.5h4"/></svg>',
  lowstock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 18.5h16"/><path d="M6 18.5v-3M10 18.5v-6M14 18.5v-9M18 18.5v-1.5"/><path d="M17 4.5v6M17 13v.01"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3.5v3h-7"/><circle cx="6.5" cy="17.5" r="1.6"/><circle cx="17" cy="17.5" r="1.6"/></svg>',
  room: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8.5 4.5v9L12 21l-8.5-4.5v-9z"/><path d="M12 12l8.5-4.5M12 12L3.5 7.5M12 12v9"/></svg>',
  sheet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="2"/><path d="M4 9h16M4 14h16M10 9v11.5"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-5.5L7 19.5V16H7a2.5 2.5 0 0 1-2.5-2.5z"/><path d="M8.5 9.5h7M8.5 12.5h4.5"/></svg>',
};

const HINT_ARROW = '<svg viewBox="0 0 62 46" fill="none" aria-hidden="true"><path d="M3 40 C 18 42, 34 34, 44 20 S 52 6, 56 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none"/><path d="M48 5.5 L56.5 3.5 L54.5 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>';

// ---------------------------------------------------------------- tiny DOM builder
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, String(v));
    }
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
const icon = (name, cls) => h('span', { class: cls || null, style: { display: 'inline-flex' }, html: ICON[name] || '' });
const pad2 = (n) => String(n).padStart(2, '0');

// ================================================================= main
export function initOfficialDemo({ DataModel, SceneBuilder, UIWidgets, SheetsSync, OpsZoom, defaultOpsApiBase, root, logoSrc } = {}) {
  const {
    CATEGORY_META, FIXTURES, SLOTS, BOM_PRESETS, CLEANUP_PRESETS,
    ALL_LOOSE_ITEMS, INCOMING_DELIVERIES,
    getSlot, getFixture, getSlotAlertLevel, searchSlots, computeWalkDistanceFt,
  } = DataModel;
  const cases = DataModel.Cases;
  let safeLocalStorage = null;
  try { safeLocalStorage = window.localStorage; } catch { /* Browsing policy can block access. */ }
  const recovery = cases?.init(SLOTS, safeLocalStorage);
  const caseUiBySlot = new Map();
  function caseUi(slot) {
    if (!cases?.isModular(slot)) return null;
    if (!caseUiBySlot.has(slot.id)) caseUiBySlot.set(slot.id, { surface: 'tray', scrollTop: 0 });
    return caseUiBySlot.get(slot.id);
  }
  const { createStorageRoom3D } = SceneBuilder;
  const {
    soundFX, renderMiniQR, renderTarkovGrid, renderToolTraceMap, renderFloorplan2D,
    renderBomPanel, renderCleanupPanel, renderReceivingPanel, renderWledPayload,
    configureWidgets, injectWidgetStyles, evaluateBomLine,
  } = UIWidgets;

  if (typeof configureWidgets === 'function') configureWidgets({ categoryMeta: CATEGORY_META, fixtures: FIXTURES });
  if (typeof injectWidgetStyles === 'function') injectWidgetStyles();

  // ---------------------------------------------------------------- state
  const state = {
    screen: 'home',          // home | browse | browse_list | slot | cleanup | bom | shop | shop_low | shop_batteries | shop_deliveries | shop_room
    slotFrom: 'home',
    selectedId: null,        // serene start
    stageView: '3d',
    viewMode: 'explore',
    lidOpen: true,
    xrayMode: false,
    searchQuery: '',
    searchMatchIds: [],
    preSearchId: null,
    browseCat: null,
    listLimit: 5,
    itemsAll: false,
    lookInside: false,
    moreOpen: false,
    moreTab: null,           // qr | add | led
    activeBomId: BOM_PRESETS[0]?.id || null,
    customBomReqs: null,
    bomSlotIds: [],
    bomMissingSlotIds: [],
    cleanupRouteSlotIds: [],
    wledNonce: 0,
    wledPulseSlotId: null,
    hintGone: false,
  };

  const firstCleanup = CLEANUP_PRESETS[0];
  const liveCleanup = firstCleanup
    ? { id: firstCleanup.id, presetId: firstCleanup.id, items: firstCleanup.items.map((x) => ({ ...x, done: !!x.done })) }
    : { id: 'pile', presetId: null, items: [] };

  // ---------------------------------------------------------------- categories
  // Five browse families covering all 15 corridor fixtures / 95 slots. Category drives the
  // first four; Shelves also gathers every rack, floor bay, cabinet and stock fixture so a
  // walk-the-wall browse works, and it is the catch-all so no slot is ever orphaned.
  const SHOP_TOOL_FIXTURES = ['SAFETY-CLEAN', 'SHOP-PRESS', 'AIR-STATION', 'SAW-STAND', 'KENNEDY-1', 'KENNEDY-2'];
  const SHELF_FIXTURES = [
    'L-RACK-BACK', 'L-RACK-LEFT', 'ENTRY-RACK', 'LUMBER-RACK', 'OVERHEAD-STOCK', 'ROBOT-BAY', 'HUSKY', 'HW-CART',
  ];
  const CATS = [
    { key: 'fasteners', label: 'Fasteners', icon: 'bolt', match: (s) => s.category === 'fasteners' },
    { key: 'electronics', label: 'Electronics', icon: 'chip', match: (s) => ['controls', 'electrical', 'motion', 'pneumatics'].includes(s.category) },
    { key: 'tools', label: 'Tools', icon: 'wrench', match: (s) => s.category === 'tools' || SHOP_TOOL_FIXTURES.includes(s.fixtureId) },
    { key: 'batteries', label: 'Batteries', icon: 'battery', match: (s) => s.category === 'battery' || s.zone === 'omega_battery' },
    { key: 'shelves', label: 'Shelves', icon: 'shelf', match: null },
  ];
  const coreCats = CATS.slice(0, 4);
  CATS[4].match = (s) => ['raw_stock', 'cargo'].includes(s.category)
    || SHELF_FIXTURES.includes(s.fixtureId)
    || ['rack_back', 'rack_left', 'rack_floor', 'omega_lower'].includes(s.zone)
    || !coreCats.some((c) => c.match(s));
  const catSlots = (key) => { const c = CATS.find((x) => x.key === key); return c ? SLOTS.filter(c.match) : []; };

  // ---------------------------------------------------------------- DOM
  const host = root || document.getElementById('officialDemo') || document.body;

  const searchInput = h('input', {
    type: 'text', enterkeyhint: 'search', placeholder: 'Find a part, tool, or bin...', autocomplete: 'off', spellcheck: 'false',
    'aria-label': 'Find a part, tool, or bin',
  });
  const searchClear = h('button', { type: 'button', class: 'od-search-clear', 'aria-label': 'Clear search', hidden: true }, '×');
  const opsBtn = h('button', {
    type: 'button', class: 'od-sheet-btn',
    onClick: () => { soundFX.click(); go(state.screen === 'ops' ? 'home' : 'ops'); },
  });
  const sheetBtn = h('button', {
    type: 'button', class: 'od-sheet-btn',
    onClick: () => { soundFX.click(); go(state.screen === 'sheet' ? 'home' : 'sheet'); },
  });
  const homeLink = h('button', { type: 'button', class: 'od-link', hidden: true }, 'Home');
  const soundBtn = h('button', { type: 'button', class: 'od-icon-btn' });

  const canvas = h('canvas', { 'aria-label': 'Storage room in 3D' });
  const overlay = h('div', { class: 'od-overlay' });
  const floorHost = h('div', { class: 'od-floor', hidden: true });
  const btnMap = h('button', { type: 'button', class: 'od-stage-btn' }, '2D map');
  const btnReset = h('button', { type: 'button', class: 'od-stage-btn' }, 'Reset');
  const toast = h('div', { class: 'od-toast', role: 'status', 'aria-live': 'polite' });
  const stage = h('div', { class: 'od-stage' }, canvas, overlay, floorHost, h('div', { class: 'od-stage-btns' }, btnMap, btnReset), toast);

  const resultsEl = h('div', { class: 'od-results', hidden: true });
  const tray = h('section', { class: 'od-tray', 'aria-live': 'polite' });

  const brandHtml = logoSrc
    ? `<img class="od-logo-img" src="${logoSrc}" alt="TKO 1351" /><span>1351</span>`
    : `${ICON.mark}<span>tko 1351</span>`;

  const sheet = h('div', { class: 'bp-sheet od' },
    h('span', { class: 'od-reg tl' }), h('span', { class: 'od-reg tr' }), h('span', { class: 'od-reg bl' }), h('span', { class: 'od-reg br' }),
    h('header', { class: 'od-head' },
      h('div', { class: 'od-brand', html: brandHtml }),
      h('div', { class: 'od-head-right' }, opsBtn, sheetBtn, homeLink, soundBtn)),
    h('label', { class: 'od-search' }, icon('search'), searchInput, searchClear),
    stage,
    resultsEl,
    tray);
  host.appendChild(sheet);

  // Persistent widget hosts keep each panel's internal state between visits.
  const bomHost = h('div', { class: 'od-panel' });
  const cleanupHost = h('div', { class: 'od-panel' });
  const recvHost = h('div', { class: 'od-panel' });

  // Calm the embedded panels' wording without touching ui-widgets.js.
  const RELABEL = [
    [/^Highlight All BOM Shelves in 3D \((\d+)\)$/, 'Show all on map ($1)'],
    [/^Paste custom BOM \(CSV\)$/, 'Paste a list'],
    [/^Check BOM$/, 'Check'],
    [/^Toss a loose part on the pile…$/, 'Add a loose part…'],
  ];
  function polish(el) {
    el.querySelectorAll('button, summary, option').forEach((n) => {
      if (n.children.length) return;
      const t = n.textContent.trim();
      for (const [re, rep] of RELABEL) if (re.test(t)) { n.textContent = t.replace(re, rep); break; }
    });
  }
  for (const el of [bomHost, cleanupHost, recvHost]) {
    new MutationObserver(() => polish(el)).observe(el, { childList: true });
  }

  // ---------------------------------------------------------------- toast
  let toastTimer = 0;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  }

  // ---------------------------------------------------------------- 3D
  const room3d = createStorageRoom3D({
    canvas,
    stageWrap: stage,
    overlayLayer: overlay,
    fixtures: FIXTURES,
    slots: SLOTS,
    categoryMeta: CATEGORY_META,
    theme: 'reverse_blueprint',
    onSelectSlot(slotId) {
      if (!slotId || !getSlot(slotId)) return;
      soundFX.click();
      openSlot(slotId, { focus: true });
    },
    onHoverSlot() {},
  });

  const walkFt = (id) => {
    const s = getSlot(id);
    if (!s) return 0;
    if (typeof room3d.getWalkDistanceFt === 'function') return room3d.getWalkDistanceFt(id) || 0;
    return computeWalkDistanceFt(s.fixtureId, room3d.getSlotWorldPosition(id));
  };

  const bomContext = () => state.screen === 'bom' || (state.screen === 'slot' && state.slotFrom === 'bom');
  const cleanupContext = () => state.screen === 'cleanup' || (state.screen === 'slot' && state.slotFrom === 'cleanup');

  function sync3D() {
    const bomOn = bomContext() && state.bomSlotIds.length > 0;
    const cleanOn = cleanupContext();
    room3d.updateState({
      slots: SLOTS,
      selectedSlotId: state.searchMatchIds[0] || state.selectedId,
      searchMatchIds: state.searchMatchIds,
      viewMode: state.viewMode,
      lidOpen: state.lidOpen,
      xrayMode: state.xrayMode || bomOn,
      bomSlotIds: bomOn ? state.bomSlotIds : [],
      bomMissingSlotIds: bomOn ? state.bomMissingSlotIds : [],
      cleanupRouteSlotIds: cleanOn ? state.cleanupRouteSlotIds : [],
      wledPulseSlotId: state.wledPulseSlotId,
      wledPulseNonce: state.wledNonce,
    });
    if (state.stageView === '2d') render2D();
  }

  function render2D() {
    const selectedId = state.searchMatchIds[0] || state.selectedId;
    const routeIds = cleanupContext() && state.cleanupRouteSlotIds.length
      ? state.cleanupRouteSlotIds
      : (selectedId ? [selectedId] : []);
    renderFloorplan2D(floorHost, {
      fixtures: FIXTURES,
      slots: SLOTS,
      selectedId,
      activeRouteIds: routeIds,
      getSlotPosition: (id) => room3d.getSlotWorldPosition(id),
      onSelectFixture(fixtureId) {
        const first = SLOTS.find((s) => s.fixtureId === fixtureId);
        if (first) openSlot(first.id, { focus: false });
      },
      onMoveFixture(fixtureId, x, z) {
        const fx = getFixture(fixtureId);
        if (fx) { fx.x = x; fx.z = z; }
        room3d.syncFixturePositions();
        if (state.screen === 'slot') {
          const meta = tray.querySelector('[data-dist]');
          if (meta) meta.textContent = `${walkFt(state.selectedId).toFixed(1)} ft`;
        }
      },
    });
  }

  function blink(id) {
    state.wledNonce += 1;
    state.wledPulseSlotId = id;
  }

  // ---------------------------------------------------------------- navigation
  function leaveSlot() {
    if (state.screen !== 'slot') return true;
    const ui = caseUiBySlot.get(state.selectedId);
    if (ui?.draft) {
      if ((ui.draft.dirty || ui.invalid?.size) && !window.confirm('Discard unsaved case edits?')) return false;
      caseUiBySlot.delete(state.selectedId);
    }
    return true;
  }

  function resetSlotUi() {
    state.lookInside = false;
    state.moreOpen = false;
    state.moreTab = null;
    state.itemsAll = false;
  }

  function dismissHint() {
    if (!state.hintGone) { state.hintGone = true; updateChrome(); }
  }

  function openSlot(id, { focus = true, from } = {}) {
    const slot = getSlot(id);
    const opening = id !== state.selectedId || state.screen !== 'slot';
    if (!slot || (opening && !leaveSlot())) return;
    if (state.screen !== 'slot') state.slotFrom = from || state.screen;
    const ui = caseUi(slot);
    if (opening) {
      resetSlotUi();
      state.lookInside = !!ui;
      if (ui) Object.assign(ui, { surface: 'tray', selectedCupId: null, highlightCupIds: [], notice: '', scrollTop: 0 });
    }
    const query = state.searchQuery.trim();
    if (ui && query) {
      const ids = cases.match(slot, query);
      state.lookInside = true;
      Object.assign(ui, {
        surface: 'tray', selectedCupId: ids.length === 1 ? ids[0] : null,
        highlightCupIds: ids.length > 1 ? ids : [], movingCupId: null, assigningId: null,
      });
    }
    state.selectedId = id;
    state.screen = 'slot';
    clearSearch({ silent: true });
    dismissHint();
    sync3D();
    if (focus && state.stageView === '3d') room3d.focusSlot(id);
    render();
  }

  /** Select + fly without leaving the current screen (BOM / put-away / deliveries rows). */
  function flyTo(id) {
    if (!getSlot(id)) return;
    state.selectedId = id;
    dismissHint();
    sync3D();
    if (state.stageView === '3d') room3d.focusSlot(id);
  }

  function go(screen) {
    if (screen === 'home') return goHome();
    if (screen !== 'slot' && !leaveSlot()) return;
    if (state.searchQuery) clearSearch({ silent: true });
    const prev = state.screen;
    state.screen = screen;
    state.listLimit = 5;
    if (screen === 'bom' && prev !== 'slot') {
      computeBom();
      if (state.stageView === '3d') room3d.setCameraPreset('room_iso');
    }
    if (screen === 'cleanup' && prev !== 'slot' && state.stageView === '3d') room3d.setCameraPreset('room_iso');
    sync3D();
    render();
  }

  function goHome() {
    if (!leaveSlot()) return;
    state.screen = 'home';
    state.slotFrom = 'home';
    state.selectedId = null;
    state.browseCat = null;
    resetSlotUi();
    clearSearch({ silent: true });
    sync3D();
    if (state.stageView === '3d') room3d.setCameraPreset('room_iso');
    render();
  }

  function goBackFromSlot() {
    const to = state.slotFrom || 'home';
    if (to === 'home') return goHome();
    if (!leaveSlot()) return;
    state.screen = to;
    sync3D();
    render();
  }

  // ---------------------------------------------------------------- BOM helpers
  function currentBomReqs() {
    if (state.activeBomId === 'custom' && state.customBomReqs) return state.customBomReqs;
    const p = BOM_PRESETS.find((x) => x.id === state.activeBomId) || BOM_PRESETS[0];
    return p ? p.requirements : [];
  }
  function computeBom(reqs = currentBomReqs()) {
    const ids = []; const bad = [];
    for (const r of reqs || []) {
      const ev = evaluateBomLine(r, SLOTS);
      if (!ev.slot) continue;
      ids.push(ev.slot.id);
      if (ev.state === 'missing' || ev.state === 'low') bad.push(ev.slot.id);
    }
    state.bomSlotIds = [...new Set(ids)];
    state.bomMissingSlotIds = [...new Set(bad)];
  }

  // ---------------------------------------------------------------- search
  function findMatches(q) {
    const lower = q.toLowerCase();
    if (lower === 'low' || lower === 'out' || lower === 'low stock') return lowStockSlots();
    if (lower === 'bench' || lower === 'checked out') return SLOTS.filter((s) => s.current !== s.home || (s.tools || []).some((t) => t.present === false));
    return searchSlots(q);
  }

  function runSearch(q) {
    const t = q.trim();
    if (!t) { endSearch({ restore: true }); return; }
    if (!state.searchQuery.trim()) state.preSearchId = state.selectedId;
    state.searchQuery = q;
    searchClear.hidden = false;
    const found = findMatches(t);
    state.searchMatchIds = found.map((s) => s.id);
    if (found.length) {
      // The camera previews a result. Keep the actual editor id until navigation succeeds.
      if (state.screen !== 'slot') state.selectedId = found[0].id;
      dismissHint();
      if (state.stageView === '3d') room3d.focusSlot(found[0].id);
    }
    sync3D();
    renderResults(found);
    updateChrome();
  }

  /** Ends a search. restore=true returns to the pre-search selection (user cleared the box). */
  function endSearch({ restore = false, silent = false } = {}) {
    const was = state.searchQuery.trim().length > 0;
    searchInput.value = '';
    state.searchQuery = '';
    state.searchMatchIds = [];
    searchClear.hidden = true;
    if (was && restore) {
      state.selectedId = state.screen === 'home' ? null : (state.preSearchId ?? null);
      if (state.stageView === '3d') {
        if (state.selectedId) room3d.focusSlot(state.selectedId);
        else room3d.setCameraPreset('room_iso');
      }
    }
    state.preSearchId = null;
    if (!silent) { sync3D(); updateChrome(); }
  }
  const clearSearch = (opts) => endSearch(opts);

  function renderResults(found) {
    resultsEl.replaceChildren();
    if (!found.length) { resultsEl.append(h('div', { class: 'od-empty' }, 'No match')); return; }
    resultsEl.append(h('div', { class: 'od-rows' }, found.map((s, i) => slotRow(s, {
      selected: i === 0,
      meta: `${walkFt(s.id).toFixed(1)} ft`,
      onClick: () => { soundFX.click(); openSlot(s.id, { from: state.screen === 'slot' ? state.slotFrom : state.screen }); },
    }))));
  }

  function refreshInventory() {
    if (state.searchQuery.trim()) {
      const found = findMatches(state.searchQuery.trim());
      state.searchMatchIds = found.map((s) => s.id);
      renderResults(found);
    }
    if (bomContext()) computeBom();
    sync3D();
    render({ preserveEditor: true });
  }

  // ---------------------------------------------------------------- shared bits
  function slotTag(s) {
    if (s.missingFlag) return ['Missing', 'bad'];
    if (s.current !== s.home) return ['On bench', 'info'];
    if (s.battery) {
      if (s.battery.state === 'quarantine') return ['Quarantine', 'bad'];
      if (s.battery.state === 'charging') return ['Charging', 'warn'];
      return null;
    }
    if ((s.tools || []).some((t) => t.present === false)) return ['Tool out', 'warn'];
    const lvl = getSlotAlertLevel(s);
    if (lvl === 'out') return ['Out', 'bad'];
    if (lvl === 'low') return ['Low', 'warn'];
    return null;
  }

  function slotRow(s, { selected = false, meta, onClick } = {}) {
    const tag = slotTag(s);
    return h('button', { type: 'button', class: `od-row${selected ? ' is-sel' : ''}`, onClick },
      h('span', { class: 'od-code' }, s.id),
      h('span', { class: 'od-row-title' }, s.title || s.label || s.id),
      tag ? h('span', { class: `od-tag ${tag[1]}` }, tag[0]) : null,
      meta ? h('span', { class: 'od-row-meta hide-narrow' }, meta) : null,
      h('span', { html: ICON.chev, style: { display: 'inline-flex' } }));
  }

  function bar(label, onBack, title, extra) {
    return h('div', { class: 'od-bar' },
      h('button', { type: 'button', class: 'od-back', onClick: () => { soundFX.click(); onBack(); } }, icon('back'), label),
      title ? h('span', { class: 'od-bar-title grow' }, title) : null,
      extra || null);
  }

  function card(label, iconName, onClick, count) {
    return h('button', { type: 'button', class: 'od-card', onClick: () => { soundFX.click(); onClick(); } },
      count != null ? h('span', { class: 'od-count' }, String(count)) : null,
      icon(iconName),
      h('span', { class: 'od-card-label' }, label));
  }

  function pagedRows(list, from) {
    const wrap = h('div', { class: 'od-rows' }, list.map((s) => slotRow(s, {
      selected: s.id === state.selectedId,
      meta: `${walkFt(s.id).toFixed(1)} ft`,
      onClick: () => { soundFX.click(); openSlot(s.id, { from }); },
    })));
    const out = [wrap];
    if (!list.length) out.push(h('div', { class: 'od-empty' }, 'All clear'));
    return out;
  }

  function lowStockSlots() {
    return SLOTS.filter((s) => s.missingFlag || getSlotAlertLevel(s) !== 'ok');
  }

  // ---------------------------------------------------------------- screens
  function screenHome() {
    const st = sheets ? sheets.getStatus() : { connected: false, stats: null, pollSeconds: 15 };
    const sub = st.connected && st.stats
      ? `${st.stats.matchedSlots} bins · ${st.stats.itemCount} parts · auto-syncs every ${st.pollSeconds}s`
      : 'Copy 7-tab room sheet or connect live';
    const opsSum = opsZoom ? opsZoom.getSummary() : null;
    const opsSub = opsSum && opsSum.connected
      ? `${opsSum.openObjs} active goals · ${opsSum.openHandoffs} handoffs · live /tko Zoom chat server`
      : 'Meeting objectives, handoffs, and live /tko Zoom Team Chat bot';
    return [
      h('div', { class: 'od-cards' },
        card('Browse', 'browse', () => go('browse')),
        card('Put away', 'putaway', () => go('cleanup')),
        card('Build list', 'list', () => go('bom')),
        card('Shop', 'shop', () => go('shop'))),
      opsZoom ? h('button', {
        type: 'button',
        class: `od-home-sheet${opsSum?.connected ? ' is-live' : ''}`,
        onClick: () => { soundFX.click(); go('ops'); },
      },
        h('span', { class: 'od-home-sheet-ic' }, icon('chat')),
        h('span', { class: 'od-home-sheet-copy' },
          h('strong', null, 'Team Ops & Zoom Chat Bot'),
          h('small', null, opsSub)),
        opsSum?.connected
          ? h('span', { class: 'od-tag ok' }, opsSum.mode === 'live_zoom_bot' ? 'Zoom Live' : 'Live')
          : h('span', { class: 'od-home-sheet-pill' }, 'Open'),
        h('span', { html: ICON.chev, style: { display: 'inline-flex' } })) : null,
      sheets ? h('button', {
        type: 'button',
        class: `od-home-sheet${st.connected ? ' is-live' : ''}`,
        onClick: () => { soundFX.click(); go('sheet'); },
      },
        h('span', { class: 'od-home-sheet-ic' }, icon('sheet')),
        h('span', { class: 'od-home-sheet-copy' },
          h('strong', null, st.connected ? 'Google Sheet' : 'Google Sheet & Template'),
          h('small', null, sub)),
        st.connected ? h('span', { class: 'od-tag ok' }, 'Live') : h('span', { class: 'od-home-sheet-pill' }, 'Setup'),
        h('span', { html: ICON.chev, style: { display: 'inline-flex' } })) : null,
    ];
  }

  function screenBrowse() {
    return [
      bar('Home', goHome, 'Browse'),
      h('div', { class: 'od-cards five compact' }, CATS.map((c) => card(c.label, c.icon, () => {
        state.browseCat = c.key;
        go('browse_list');
      }, catSlots(c.key).length))),
    ];
  }

  function screenBrowseList() {
    const cat = CATS.find((c) => c.key === state.browseCat) || CATS[0];
    return [
      bar('Categories', () => go('browse'), cat.label),
      ...pagedRows(catSlots(cat.key), 'browse_list'),
    ];
  }

  function screenSlot() {
    const s = getSlot(state.selectedId);
    if (!s) { state.screen = 'home'; return screenHome(); }
    const out = [];

    out.push(h('div', { class: 'od-bar' },
      h('button', { type: 'button', class: 'od-back', onClick: () => { soundFX.click(); goBackFromSlot(); } }, icon('back'), 'Back'),
      h('span', { class: 'od-code' }, s.id),
      h('span', { class: 'od-bar-title grow' }, s.title || s.label || s.id),
      h('span', { class: 'od-bar-meta', 'data-dist': '' }, `${walkFt(s.id).toFixed(1)} ft`)));

    // ---- Contextual actions
    const actions = h('div', { class: 'od-actions' });

    const ui = caseUi(s);
    const hasComps = !!ui || (Array.isArray(s.compartments) && s.compartments.length > 0);
    const hasTools = Array.isArray(s.tools) && s.tools.length > 0;
    if (hasComps || hasTools) {
      actions.append(h('button', {
        type: 'button', class: `od-btn ${state.lookInside ? 'on' : 'primary'}`,
        onClick: () => { soundFX.click(); state.lookInside = !state.lookInside; render(); },
      }, state.lookInside ? 'Close' : 'Look inside'));
    }

    if (s.zone === 'omega_upper') {
      const atHome = s.current === s.home;
      actions.append(h('button', {
        type: 'button', 'data-checkout': '', class: `od-btn${atHome ? '' : ' on'}`,
        onClick: () => {
          if (s.current === s.home) {
            soundFX.checkout();
            s.current = 'BENCH';
            s.checkedOutBy = 'You';
            sync3D();
            showToast('On the bench');
          } else {
            soundFX.snapHome();
            s.current = s.home;
            delete s.checkedOutBy;
            sync3D();
            room3d.triggerReturnSnap(s.id);
            showToast('Back home');
          }
          if (state.stageView === '3d') room3d.focusSlot(s.id);
          render();
        },
      }, atHome ? 'Take to bench' : 'Return home'));
    } else if (s.battery) {
      const seg = h('div', { class: 'od-seg', role: 'group', 'aria-label': 'Battery status' });
      for (const [st, label] of [['ready', 'Ready'], ['charging', 'Charging'], ['quarantine', 'Quarantine']]) {
        seg.append(h('button', {
          type: 'button', class: `${st}${s.battery.state === st ? ' on' : ''}`, 'aria-pressed': String(s.battery.state === st),
          onClick: () => {
            if (s.battery.state === st) return;
            if (st === 'quarantine') soundFX.errorThud(); else if (st === 'ready') soundFX.snapHome(); else soundFX.click();
            s.battery.state = st;
            s.goesToComp = st !== 'quarantine';
            if (s.items && s.items[0]) s.items[0].status = st === 'ready' ? 'ok' : st === 'charging' ? 'low' : 'out';
            opsZoom?.syncSlotOverride(s.id, { batteryState: st });
            sync3D();
            render();
          },
        }, label));
      }
      actions.append(seg);
    }

    actions.append(h('button', {
      type: 'button', class: `od-btn${state.moreOpen ? ' on' : ''}`, 'aria-expanded': String(state.moreOpen),
      onClick: () => { soundFX.click(); state.moreOpen = !state.moreOpen; if (!state.moreOpen) state.moreTab = null; render(); },
    }, state.moreOpen ? 'More ▴' : 'More ▾'));
    out.push(actions);

    // ---- Look inside
    if (state.lookInside && ui) {
      out.push(renderTarkovGrid(s, refreshInventory, { categoryMeta: CATEGORY_META, cases, caseUi: ui }));
    } else if (state.lookInside && (hasComps || hasTools)) {
      const inset = h('div', { class: 'od-inset' });
      if (hasComps) {
        inset.append(renderTarkovGrid(s, () => { sync3D(); }, { categoryMeta: CATEGORY_META }));
      } else {
        inset.append(renderToolTraceMap(s, (_tool, nowPresent) => {
          if (nowPresent) room3d.triggerReturnSnap(s.id);
          sync3D();
        }, { borrower: 'You' }));
      }
      out.push(inset);
    }

    // ---- More ▾
    if (state.moreOpen) {
      const row = h('div', { class: 'od-actions' });
      const tabBtn = (key, label) => h('button', {
        type: 'button', class: `od-btn${state.moreTab === key ? ' on' : ''}`,
        onClick: () => { soundFX.click(); state.moreTab = state.moreTab === key ? null : key; render(); },
      }, label);
      row.append(
        tabBtn('qr', 'QR label'),
        h('button', {
          type: 'button', class: `od-btn${s.missingFlag ? ' on' : ' danger'}`,
          onClick: () => {
            if (s.missingFlag) soundFX.snapHome(); else soundFX.errorThud();
            s.missingFlag = !s.missingFlag;
            sync3D();
            showToast(s.missingFlag ? 'Reported missing' : 'Marked found');
            render();
          },
        }, s.missingFlag ? 'Mark found' : 'Report missing'),
        ui ? h('button', {
          type: 'button', class: 'od-btn',
          onClick: () => {
            state.moreOpen = false;
            state.moreTab = null;
            state.lookInside = true;
            ui.draft ??= cases.begin(s);
            const empty = ui.draft.compartments.find((cup) => cup.empty);
            Object.assign(ui, {
              surface: 'tray', movingCupId: null, assigningId: null, selectedCupId: empty?.id,
              notice: empty ? 'Choose a verified part or enter its name.' : 'Tap + to add a cup. If the tray is full, make space first.',
            });
            render();
            (tray.querySelector('[name=preset]') || tray.querySelector('.case-hole') || tray.querySelector('.case-cup'))?.focus();
          },
        }, 'Add item') : tabBtn('add', 'Add item'));
      out.push(row);

      if (state.moreTab === 'qr') {
        const qr = document.createElementNS(SVG_NS, 'svg');
        renderMiniQR(qr, `inv.tko1351.org/loc/${s.id}`);
        out.push(h('div', { class: 'od-inset' }, h('div', { class: 'od-qr' },
          qr,
          h('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '0' } },
            h('span', { class: 'od-qr-id' }, s.id),
            h('button', {
              type: 'button', class: 'od-btn',
              onClick: () => {
                soundFX.scanBeep();
                blink(s.id);
                sync3D();
                if (state.stageView === '3d') room3d.focusSlot(s.id);
                showToast(`Scanned · ${s.id}`);
              },
            }, 'Simulate scan')))));
      } else if (!ui && state.moreTab === 'add') {
        const input = h('input', { type: 'text', placeholder: 'Item name', 'aria-label': 'Item name', maxlength: '80' });
        const form = h('form', { class: 'od-add' }, input, h('button', { type: 'submit', class: 'od-btn primary' }, 'Add'));
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const name = input.value.trim();
          if (!name) { soundFX.errorThud(); return; }
          soundFX.snapHome();
          s.items = s.items || [];
          const exact = s.tracking === 'exact' || s.tracking === 'raw_stock';
          s.items.unshift({ id: `user-${Date.now()}`, name, sku: 'TKO-NEW', vendor: 'Shop add', qty: exact ? 1 : 10, min: 1, status: 'ok' });
          sync3D();
          room3d.triggerReturnSnap(s.id);
          state.moreTab = null;
          showToast('Added');
          render();
        });
        out.push(h('div', { class: 'od-inset' }, form));
        requestAnimationFrame(() => input.focus({ preventScroll: true }));
      }
    }

    // ---- Items
    if (!ui || !state.lookInside) out.push(itemsList(s));
    return out;
  }

  function setItemFromQty(item) {
    const q = item.qty ?? 0;
    item.status = q <= 0 ? 'out' : q < (item.min ?? 1) ? 'low' : 'ok';
  }

  function itemsList(s) {
    const list = h('div', { class: 'od-items' });
    if (s.battery) {
      const b = s.battery;
      list.append(h('div', { class: 'od-item' },
        h('span', { class: 'od-item-name' }, s.items?.[0]?.name || s.title),
        h('span', { class: 'od-item-meta' }, `${Number(b.v).toFixed(2)} V · ${b.cyc} cycles`)));
      return list;
    }
    const items = s.items || [];
    const ui = caseUi(s);
    if (ui) {
      list.append(h('span', { class: 'od-item-meta' }, `${items.length} item${items.length === 1 ? '' : 's'}`));
      for (const item of items) {
        list.append(h('button', {
          type: 'button', class: 'od-row',
          onClick: () => {
            state.lookInside = true;
            Object.assign(ui, { surface: 'tray', selectedCupId: item.cupId, movingCupId: null, assigningId: null });
            render();
            tray.querySelector(item.cupId ? '.case-cup[aria-pressed=true]' : '.case-unplaced')?.focus();
          },
        }, h('span', { class: 'od-row-title' }, item.name),
        h('span', { class: 'od-row-meta' }, item.cupId ? 'Inspect' : 'Unplaced')));
      }
      return list;
    }
    const exact = s.tracking === 'exact' || s.tracking === 'raw_stock';
    for (const item of items) {
      const row = h('div', { class: 'od-item' }, h('span', { class: 'od-item-name', title: item.name }, item.name));
      if (exact) {
        const q = item.qty ?? 0;
        const cls = q <= 0 ? 'out' : q < (item.min ?? 1) ? 'low' : '';
        row.append(h('span', { class: 'od-step' },
          h('button', {
            type: 'button', 'aria-label': `Remove one ${item.name}`,
            onClick: () => { soundFX.click(); item.qty = Math.max(0, (item.qty ?? 0) - 1); setItemFromQty(item); sync3D(); render(); },
          }, '−'),
          h('span', { class: cls }, `${q}${item.unit && s.tracking === 'raw_stock' ? ` ${item.unit}` : ''}`),
          h('button', {
            type: 'button', 'aria-label': `Add one ${item.name}`,
            onClick: () => { soundFX.click(); item.qty = (item.qty ?? 0) + 1; setItemFromQty(item); sync3D(); render(); },
          }, '+')));
      } else {
        const cur = item.status || ((item.qty ?? 1) <= 0 ? 'out' : (item.qty ?? 1) < (item.min ?? 1) ? 'low' : 'ok');
        const pills = h('span', { class: 'od-pills', role: 'group', 'aria-label': `${item.name} stock` });
        for (const [k, label] of [['ok', 'Full'], ['low', 'Low'], ['out', 'Out']]) {
          pills.append(h('button', {
            type: 'button', class: `${k}${cur === k ? ' on' : ''}`, 'aria-pressed': String(cur === k),
            onClick: () => {
              if (cur === k) return;
              if (k === 'out') soundFX.errorThud(); else soundFX.click();
              const min = item.min ?? 2;
              item.qty = k === 'ok' ? Math.max(min * 2, 10) : k === 'low' ? Math.max(1, min - 1) : 0;
              item.status = k;
              opsZoom?.syncSlotOverride(s.id, { status: k });
              sync3D();
              render();
            },
          }, label));
        }
        row.append(pills);
      }
      list.append(row);
    }
    if (!items.length) list.append(h('div', { class: 'od-item' }, h('span', { class: 'od-item-meta' }, 'Empty')));
    return list;
  }

  function screenCleanup() {
    renderCleanupPanel(cleanupHost, {
      presets: CLEANUP_PRESETS,
      slots: SLOTS,
      fixtures: FIXTURES,
      categoryMeta: CATEGORY_META,
      getSlotPosition: (id) => room3d.getSlotWorldPosition(id),
      activeCleanup: liveCleanup,
      allLooseItems: ALL_LOOSE_ITEMS,
      onToggleDone(_itemId, done, item) {
        // ui-widgets already plays the snap/click sound.
        if (done && item && item.targetSlotId) room3d.triggerReturnSnap(item.targetSlotId);
      },
      onFocusSlot(slotId) { flyTo(slotId); },
      onRouteChange(ids) {
        const next = ids || [];
        const changed = next.join('|') !== state.cleanupRouteSlotIds.join('|');
        state.cleanupRouteSlotIds = next;
        if (changed && cleanupContext()) sync3D();
      },
    });
    polish(cleanupHost);
    return [bar('Home', goHome, 'Put away'), cleanupHost];
  }

  function screenBom() {
    renderBomPanel(bomHost, {
      presets: BOM_PRESETS,
      slots: SLOTS,
      activeBomId: state.activeBomId,
      onSelectBom(id) {
        state.activeBomId = id;
        computeBom();
        sync3D();
        if (state.stageView === '3d') room3d.setCameraPreset('room_iso');
      },
      onCustomCsv(reqs) {
        state.activeBomId = 'custom';
        state.customBomReqs = reqs;
        computeBom(reqs);
        sync3D();
        if (state.stageView === '3d') room3d.setCameraPreset('room_iso');
      },
      onHighlightBomSlots() {
        computeBom();
        sync3D();
        if (state.stageView === '3d') room3d.setCameraPreset('room_iso');
        showToast(`${state.bomSlotIds.length} shelves`);
      },
      onSelectSlot(slotId) { flyTo(slotId); },
    });
    polish(bomHost);
    return [bar('Home', goHome, 'Build list'), bomHost];
  }

  function screenShop() {
    const lowCount = lowStockSlots().length;
    const pending = INCOMING_DELIVERIES.reduce((a, d) => a + (d.lines || []).filter((l) => !l.received).length, 0);
    return [
      bar('Home', goHome, 'Shop'),
      h('div', { class: 'od-cards compact' },
        card('Low stock', 'lowstock', () => go('shop_low'), lowCount),
        card('Batteries', 'battery', () => go('shop_batteries')),
        card('Deliveries', 'truck', () => go('shop_deliveries'), pending || null),
        card('Room view', 'room', () => go('shop_room'))),
    ];
  }

  function screenShopLow() {
    return [bar('Shop', () => go('shop'), 'Low stock'), ...pagedRows(lowStockSlots(), 'shop_low')];
  }

  function screenShopBatteries() {
    const batts = [];
    for (let i = 1; i <= 12; i++) { const s = getSlot(`BAT-${pad2(i)}`); if (s) batts.push(s); }
    const list = batts.length ? batts : SLOTS.filter((s) => s.battery).slice(0, 12);
    return [
      bar('Shop', () => go('shop'), 'Batteries'),
      h('div', { class: 'od-batt' }, list.map((s) => {
        const st = s.battery?.state || 'ready';
        return h('button', {
          type: 'button', class: `od-chip ${st}`, title: st,
          onClick: () => { soundFX.click(); openSlot(s.id, { from: 'shop_batteries' }); },
        }, h('b', null, s.id), h('small', null, s.battery ? `${Number(s.battery.v).toFixed(2)} V` : '—'));
      })),
    ];
  }

  function screenShopDeliveries() {
    renderReceivingPanel(recvHost, {
      deliveries: INCOMING_DELIVERIES,
      cases,
      slots: SLOTS,
      // ui-widgets already adds line.qty to the item and plays the sounds — don't double-add.
      onReceiveLine(_line, ctx) {
        const slot = ctx && ctx.slot;
        if (!slot) return;
        state.selectedId = slot.id;
        blink(slot.id);
        if (cases?.isModular(slot)) refreshInventory();
        else sync3D();
        if (state.stageView === '3d') room3d.focusSlot(slot.id);
        room3d.triggerReturnSnap(slot.id);
      },
      onFocusSlot(slotId) { flyTo(slotId); },
    });
    polish(recvHost);
    return [bar('Shop', () => go('shop'), 'Deliveries'), recvHost];
  }

  function screenShopRoom() {
    const toggle = (label, on, fn) => h('button', {
      type: 'button', class: `od-toggle${on ? ' on' : ''}`, 'aria-pressed': String(on),
      onClick: () => { soundFX.click(); fn(); sync3D(); render(); },
    }, h('span', null, label), h('i'));
    return [
      bar('Shop', () => go('shop'), 'Room view'),
      h('div', { class: 'od-toggles' },
        toggle('Heatmap', state.viewMode === 'heatmap', () => { state.viewMode = state.viewMode === 'heatmap' ? 'explore' : 'heatmap'; }),
        toggle('Pit pack', state.viewMode === 'pit', () => { state.viewMode = state.viewMode === 'pit' ? 'explore' : 'pit'; }),
        toggle('X-Ray', state.xrayMode, () => { state.xrayMode = !state.xrayMode; }),
        toggle(state.lidOpen ? 'Shut lid' : 'Open lid', !state.lidOpen, () => { state.lidOpen = !state.lidOpen; })),
    ];
  }

  function screenSheet() {
    const st = sheets ? sheets.getStatus() : { connected: false, rawUrl: '', stats: null, error: null, pollSeconds: 15 };
    const totalBins = SLOTS.length;
    const totalParts = SLOTS.reduce((acc, s) => acc + (s.items?.length || (cases?.isModular(s) ? 0 : 1)), 0);

    const input = h('input', {
      type: 'url',
      value: st.rawUrl || '',
      placeholder: 'https://docs.google.com/spreadsheets/d/...',
      'aria-label': 'Google Sheet URL',
    });
    const form = h('form', { class: 'od-add' },
      input,
      h('button', { type: 'submit', class: 'od-btn primary' }, st.connected ? 'Update' : 'Connect'));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!sheets) return;
      soundFX.click();
      const ok = await sheets.connect(input.value);
      if (ok) showToast('Sheet synced');
      else refreshInventory();
    });

    const previewRows = sheets?.getPreviewRows ? sheets.getPreviewRows() : [];
    const statusCls = (label) => {
      const l = String(label || '').toLowerCase();
      if (l === 'out' || l === 'quarantine') return 'bad';
      if (l === 'low' || l === 'charging') return 'warn';
      return 'ok';
    };

    const previewTable = h('div', { class: 'od-sheet-table-wrap' },
      h('table', { class: 'od-sheet-table' },
        h('thead', null,
          h('tr', null,
            h('th', { class: 'is-lock' }, 'Slot ID (Keep)'),
            h('th', { class: 'is-lock' }, 'Fixture'),
            h('th', { class: 'is-edit' }, 'Item Name'),
            h('th', { class: 'is-edit num' }, 'Qty'),
            h('th', { class: 'is-edit num' }, 'Min'),
            h('th', { class: 'is-edit ctr' }, 'Status'))),
        h('tbody', null, previewRows.map((r) => h('tr', null,
          h('td', { class: 'is-lock code' }, r.slotId),
          h('td', { class: 'is-lock' }, r.fixture.replace('Omega Case — ', 'Omega · ')),
          h('td', null, r.itemName),
          h('td', { class: 'num' }, String(r.qty ?? '')),
          h('td', { class: 'num' }, String(r.min ?? '')),
          h('td', { class: 'ctr' }, h('span', { class: `od-tag ${statusCls(r.status)}` }, r.status)))))));

    const kids = [
      bar('Home', goHome, 'Google Sheet',
        st.connected ? h('span', { class: 'od-tag ok' }, 'Live') : h('span', { class: 'od-bar-meta' }, `${totalBins} bins · ${totalParts} parts`)),
    ];

    if (st.connected && st.stats) {
      const ago = Math.max(0, Math.round((Date.now() - (st.stats.updatedAt || Date.now())) / 1000));
      const warnings = st.stats.caseStats?.conflicts || [];
      kids.push(h('div', { class: 'od-sheet-step is-live' },
        h('div', { class: 'od-sheet-meta' },
          h('span', { class: 'od-tag ok' }, 'Live'),
          h('strong', null, `${st.stats.matchedSlots} bins · ${st.stats.itemCount} items`),
          h('span', null, `synced ${ago < 3 ? 'just now' : `${ago}s ago`} · every ${st.pollSeconds}s`)),
        warnings.length ? h('details', { class: 'od-sheet-err', style: { overflowWrap: 'anywhere' } },
          h('summary', null, `${warnings.length} organizer rows to review`),
          warnings.map((warning) => h('div', null, warning))) : null,
        h('div', { class: 'od-actions' },
          h('button', {
            type: 'button', class: 'od-btn primary',
            onClick: async () => { soundFX.click(); const res = await sheets.syncNow({ force: true }); if (res) showToast('Synced'); render(); },
          }, 'Sync now'),
          h('button', {
            type: 'button', class: 'od-btn',
            onClick: () => {
              soundFX.click();
              const url = sheets.getShareUrl();
              if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => showToast('Team link copied')).catch(() => showToast('Copy URL'));
              else showToast('Link ready');
            },
          }, 'Copy team link'),
          h('button', {
            type: 'button', class: 'od-btn',
            onClick: () => { soundFX.click(); sheets.downloadXlsxTemplate(); showToast('Downloaded current .xlsx'); },
          }, 'Export .xlsx'),
          h('button', {
            type: 'button', class: 'od-btn danger',
            onClick: () => { soundFX.click(); sheets.disconnect(); showToast('Disconnected'); refreshInventory(); },
          }, 'Disconnect')),
        form,
        st.error ? h('div', { class: 'od-sheet-err' }, st.error) : null));
      return kids;
    }

    // Step 1: Open / copy the native 7-tab room Google Sheet + offline .xlsx/.csv fallback
    const copyUrl = sheets?.nativeTemplateCopyUrl || 'https://sheets.new';
    const viewUrl = sheets?.nativeTemplateViewUrl || null;
    kids.push(h('div', { class: 'od-sheet-step' },
      h('div', { class: 'od-sheet-step-head' },
        h('span', { class: 'od-step-num' }, '1'),
        h('strong', null, 'Copy the room Google Sheet'),
        h('span', { class: 'od-step-pill' }, '7 tabs · tap & edit')),
      h('p', { class: 'od-sheet-desc' }, 'Editable tabs for Omega Case, Batteries, Wire Racks 1–3, Wire Racks 4–6, Tools & Chests, Stock & Cabinets + auto To Buy list.'),
      h('div', { class: 'od-actions' },
        h('a', {
          href: copyUrl, target: '_blank', rel: 'noopener', class: 'od-btn primary',
          onClick: () => soundFX.click(),
        }, 'Make a copy in Google Sheets'),
        viewUrl ? h('a', {
          href: viewUrl, target: '_blank', rel: 'noopener', class: 'od-btn',
          onClick: () => soundFX.click(),
        }, 'Preview sheet') : null,
        h('button', {
          type: 'button', class: 'od-btn',
          onClick: () => { soundFX.click(); sheets?.downloadXlsxTemplate(); showToast('Downloaded .xlsx'); },
        }, '.xlsx'),
        h('button', {
          type: 'button', class: 'od-btn',
          onClick: () => { soundFX.click(); sheets?.downloadTemplate(); showToast('Downloaded .csv'); },
        }, 'CSV')),
      previewTable,
      h('div', { class: 'od-sheet-legend' },
        h('span', null, h('i', { class: 'sw lock' }), 'Keep Bin / Slot ID unchanged'),
        h('span', null, h('i', { class: 'sw edit' }), 'Tap Stock chips, type Count, or check On Bench?'))));

    // Step 2: Share your copy in Google Sheets
    kids.push(h('div', { class: 'od-sheet-step' },
      h('div', { class: 'od-sheet-step-head' },
        h('span', { class: 'od-step-num' }, '2'),
        h('strong', null, 'Share read-only link')),
      h('div', { class: 'od-sheet-checks' },
        h('div', null,
          'In your new copy, click ', h('b', null, 'Share'), ' (top right) → ', h('b', null, 'Anyone with the link'), ' → ', h('b', null, 'Viewer'),
          ' ', h('span', { class: 'muted' }, '(give shop leads Editor access)')),
        h('div', null,
          'Open the tab for where you’re standing and tap a chip or checkbox — ', h('b', null, 'To Buy'), ' & the ', h('b', null, '3D room'), ' update live.'))));

    // Step 3: Paste URL to connect live
    kids.push(h('div', { class: 'od-sheet-step' },
      h('div', { class: 'od-sheet-step-head' },
        h('span', { class: 'od-step-num' }, '3'),
        h('strong', null, 'Paste your Google Sheet link')),
      form,
      st.error ? h('div', { class: 'od-sheet-err' }, st.error) : null,
      h('div', { class: 'od-sheet-meta' },
        h('span', null, `Syncs automatically every ${st.pollSeconds}s.`),
        viewUrl ? h('button', {
          type: 'button', class: 'od-inline-btn',
          onClick: async () => {
            soundFX.click();
            input.value = viewUrl;
            const ok = await sheets.connect(viewUrl);
            if (ok) showToast('Connected to live template');
            else refreshInventory();
          },
        }, 'Try live template now') : null)));

    return kids;
  }

  function screenOps() {
    if (!opsZoom) return screenHome();
    return opsZoom.renderScreen({ onBack: goHome });
  }

  const SCREENS = {
    home: screenHome,
    browse: screenBrowse,
    browse_list: screenBrowseList,
    slot: screenSlot,
    cleanup: screenCleanup,
    bom: screenBom,
    shop: screenShop,
    shop_low: screenShopLow,
    shop_batteries: screenShopBatteries,
    shop_deliveries: screenShopDeliveries,
    shop_room: screenShopRoom,
    sheet: screenSheet,
    shop_sheet: screenSheet,
    ops: screenOps,
  };

  // ---------------------------------------------------------------- render
  function updateChrome() {
    const searching = state.searchQuery.trim().length > 0;
    const isLive = !!(sheets && sheets.getStatus().connected);
    const onSheet = state.screen === 'sheet' || state.screen === 'shop_sheet';
    const opsSum = opsZoom ? opsZoom.getSummary() : null;
    const onOps = state.screen === 'ops';
    opsBtn.hidden = !opsZoom;
    opsBtn.className = `od-sheet-btn${opsSum?.connected ? ' is-live' : ''}${onOps ? ' is-active' : ''}`;
    opsBtn.innerHTML = opsSum?.connected
      ? '<i class="od-live-dot"></i><span>Zoom Bot</span>'
      : `${ICON.chat}<span>Zoom Bot</span>`;
    opsBtn.setAttribute('aria-pressed', String(onOps));
    sheetBtn.hidden = !sheets;
    sheetBtn.className = `od-sheet-btn${isLive ? ' is-live' : ''}${onSheet ? ' is-active' : ''}`;
    sheetBtn.innerHTML = isLive
      ? '<i class="od-live-dot"></i><span>Live sheet</span>'
      : `${ICON.sheet}<span>Sheet</span>`;
    sheetBtn.setAttribute('aria-pressed', String(onSheet));
    homeLink.hidden = state.screen === 'home' && !searching;
    resultsEl.hidden = !searching;
    tray.hidden = searching;
    btnMap.textContent = state.stageView === '2d' ? '3D view' : '2D map';
    const muted = soundFX.isMuted();
    soundBtn.innerHTML = muted
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
    soundBtn.setAttribute('aria-label', muted ? 'Sound off' : 'Sound on');
    soundBtn.title = muted ? 'Sound off' : 'Sound on';
  }

  function render({ preserveEditor = false } = {}) {
    const ui = state.screen === 'slot' && caseUiBySlot.get(state.selectedId);
    const previous = tray.querySelector('.od-case');
    const sameCase = ui && previous?.dataset.slot === state.selectedId;
    // Polling must leave active inputs (including composition and selection) attached.
    if (preserveEditor && sameCase && ui.draft) {
      const slot = getSlot(state.selectedId);
      const checkout = tray.querySelector('[data-checkout]');
      if (checkout) {
        checkout.textContent = slot.current === slot.home ? 'Take to bench' : 'Return home';
        checkout.classList.toggle('on', slot.current !== slot.home);
      }
      tray.querySelector('.od-bar-title').textContent = slot.title || slot.label || slot.id;
      updateChrome();
      return;
    }
    if (sameCase && !tray.hidden) ui.scrollTop = tray.scrollTop;
    const fn = SCREENS[state.screen] || screenHome;
    const kids = fn();
    tray.replaceChildren(h('div', { class: 'od-screen', 'data-screen': state.screen }, kids));
    updateChrome();
    if (ui && state.lookInside && !tray.hidden) {
      tray.scrollTop = ui.scrollTop || 0;
      if (ui.restoreFocus) {
        tray.querySelector('.case-head .case-edit')?.focus({ preventScroll: true });
        ui.restoreFocus = false;
      }
    }
  }

  // ---------------------------------------------------------------- wiring
  searchInput.addEventListener('input', (e) => runSearch(e.target.value));
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') endSearch({ restore: true });
    if (e.key === 'Enter' && state.searchMatchIds[0]) {
      e.preventDefault();
      soundFX.click();
      openSlot(state.searchMatchIds[0], { from: state.screen === 'slot' ? state.slotFrom : state.screen });
    }
  });
  searchClear.addEventListener('click', (e) => {
    e.preventDefault();
    soundFX.click();
    endSearch({ restore: true });
    searchInput.focus();
  });
  homeLink.addEventListener('click', () => { soundFX.click(); goHome(); });
  soundBtn.addEventListener('click', () => {
    soundFX.setMuted(!soundFX.isMuted());
    if (!soundFX.isMuted()) soundFX.click();
    updateChrome();
  });

  function setStageView(mode) {
    state.stageView = mode;
    const is2d = mode === '2d';
    canvas.style.display = is2d ? 'none' : 'block';
    overlay.style.display = is2d ? 'none' : 'block';
    floorHost.hidden = !is2d;
    if (is2d) {
      render2D();
    } else {
      room3d.resize();
      room3d.syncFixturePositions();
      sync3D();
      if (state.selectedId) room3d.focusSlot(state.selectedId);
    }
    updateChrome();
  }
  btnMap.addEventListener('click', () => { soundFX.click(); setStageView(state.stageView === '3d' ? '2d' : '3d'); });
  btnReset.addEventListener('click', () => {
    soundFX.click();
    if (state.stageView === '2d') render2D();
    else room3d.setCameraPreset('room_iso');
  });

  window.addEventListener('resize', () => room3d.resize());

  const sheets = SheetsSync && typeof SheetsSync.createSheetsSync === 'function'
    ? SheetsSync.createSheetsSync({
      SLOTS,
      FIXTURES,
      CATEGORY_META,
      cases,
      onSynced(info) {
        if (info.changed) {
          refreshInventory();
        } else {
          updateChrome();
          if (state.screen === 'sheet' || state.screen === 'shop_sheet') render();
        }
      },
      onError() {
        updateChrome();
        if (state.screen === 'sheet' || state.screen === 'shop_sheet') render();
      },
    })
    : null;

  const opsZoom = OpsZoom && typeof OpsZoom.createOpsZoom === 'function'
    ? OpsZoom.createOpsZoom({
      defaultApiBase: defaultOpsApiBase,
      SLOTS,
      onStateChange() {
        updateChrome();
        if (state.screen === 'ops' || state.screen === 'home') render();
      },
      onApplySlotOverrides() { refreshInventory(); },
      onFocusSlot(slotId) {
        flyTo(slotId);
      },
      showToast,
      soundFX,
    })
    : null;

  // ---------------------------------------------------------------- start
  sync3D();
  render();

  if (recovery?.recovered?.length) {
    showToast('Invalid organizer edits skipped');
    for (const { slotId } of recovery.recovered) {
      const slot = getSlot(slotId);
      if (slot && caseUi(slot)) caseUi(slot).recovered = 'Invalid local edits were skipped. Check this layout.';
    }
  }

  // Support deep links from Zoom Team Chat cards (?slot=MC-2B, ?screen=ops, ?screen=zoom)
  try {
    const params = new URLSearchParams(window.location.search);
    const deepSlot = params.get('slot');
    const deepScreen = params.get('screen');
    if (deepSlot && getSlot(deepSlot)) {
      openSlot(deepSlot, { focus: true, from: 'home' });
    } else if (deepScreen === 'zoom' && opsZoom) {
      opsZoom.setTab('chat');
      go('ops');
    } else if (deepScreen === 'ops' && opsZoom) {
      go('ops');
    }
  } catch {}

  return {
    state,
    room3d,
    sheets,
    opsZoom,
    goHome,
    openSlot,
    go,
    search(q) { searchInput.value = q; runSearch(q); },
  };
}

export default initOfficialDemo;
