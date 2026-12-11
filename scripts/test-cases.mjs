#!/usr/bin/env node
// Standalone, offline regression fixtures. No browser, external sheets or build output.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { Cases as C, SLOTS, getSlot, getSlotAlertLevel, searchSlots, BOM_PRESETS,
  INCOMING_DELIVERIES, CLEANUP_PRESETS, ALL_LOOSE_ITEMS } from '../src/data-model.js';
import { buildInventoryRows, exportSlotsToCsv, exportSlotsToTsv, exportSlotsToXlsx,
  applyRowsToSlots, parseCsv, createSheetsSync, TEMPLATE_HEADERS } from '../src/sheets-sync.js';

const organizers = SLOTS.filter(C.isModular);
const memory = () => {
  const values = new Map();
  return {
    values, getItem: k => values.get(k) ?? null, setItem: (k, v) => values.set(k, v),
    removeItem: k => values.delete(k),
  };
};
const key = slot => 'tko1351:omega:v1:' + slot.id;
const anchor = (data, code) => data.compartments.find(c => C.posCode(c.col, c.row) === code);
const action = (draft, type, pos, fields = {}) => ({ type, cupId: pos ? anchor(draft, pos).id : undefined, ...fields });
function act(draft, type, pos, fields) {
  const result = C.tryAction(draft, action(draft, type, pos, fields));
  assert.ok(result.ok, result.error);
  return result.draft;
}
function reject(draft, type, pos, fields, reason) {
  const old = structuredClone(draft);
  const result = C.tryAction(draft, action(draft, type, pos, fields));
  assert.equal(result.ok, false);
  assert.strictEqual(result.draft, draft);
  assert.deepEqual(draft, old);
  if (reason) assert.match(result.error, reason);
}
const edit = (draft, pos, patch) => act(draft, 'editCup', pos, { patch });
const save = (slot, draft, opts) => {
  const result = C.commit(slot, draft, opts);
  assert.ok(result.ok, result.error);
};
const slot = getSlot('MC-1D');
let passed = 0;
async function test(name, fn) {
  const storage = memory();
  C.init(SLOTS, storage);
  await fn(storage);
  console.log('ok', ++passed, name);
}

await test('all seed layouts, photos, exact handles, SKU references, unknown quantities and tubs', () => {
  const labels = ['MISC', 'WOOD SCREWS', 'Other 10-32', '10-32 BHCS', 'ZIP TIES', 'BEARINGS',
    '>2" BHCS & SHCS', '10-32 SHCS', '8-32 AND 1/4-20', 'Shaft Stuff', 'Electrical', 'NUTS'];
  const frames = [null, 3726, 3725, 3724, 3730, null, 3728, 3727, 3737, 3735, 3733, 3731];
  assert.deepEqual(organizers.map(s => s.label), labels);
  assert.equal(organizers.filter(s => s.caseProduct.photo).reduce((n, s) => n + s.compartments.length, 0), 106);
  const ids = SLOTS.flatMap(s => s.items.map(i => i.id));
  assert.equal(new Set(ids).size, ids.length);
  const cups = new Set();
  organizers.forEach((s, index) => {
    assert.equal(s.caseProduct.sku, 'DWST14825');
    assert.deepEqual(s.compartmentGrid, { cols: 5, rows: 3 });
    assert.equal(s.photoStyle, 'organizer');
    const { photo, counts, isProvisional } = C.getMeta(s);
    assert.equal(isProvisional, !frames[index]);
    if (photo) {
      assert.equal(photo.src, 'assets/cases/' + s.id.toLowerCase() + '-' + frames[index] + '.jpg');
      assert.equal(photo.taken, '2026-12-08');
      assert.ok(photo.alt && existsSync(new URL('../' + photo.src, import.meta.url)));
    }
    const codes = s.compartments.flatMap(C.cupCells).map(p => C.posCode(p.col, p.row));
    assert.equal(codes.length, photo ? 12 : 10);
    assert.equal(new Set(codes).size, codes.length);
    assert.ok(!codes.includes(''));
    assert.equal(counts.cups, counts.empty + counts.assigned);
    for (const c of s.compartments) {
      assert.ok(!cups.has(c.id));
      cups.add(c.id);
      assert.equal(c.source, photo ? 'photo' : 'catalog');
      if (photo) {
        assert.equal(c.qty, null);
        assert.equal(c.min, null);
      }
      if (c.sku) {
        const ref = C.CATALOG_PRESETS.find(p => p.sku === c.sku);
        for (const k of ['vendor', 'url', 'driveTool', 'material', 'packQty']) assert.equal(c[k], ref[k]);
      }
      assert.equal(s.items.filter(i => i.cupId === c.id).length, c.empty ? 0 : 1);
    }
  });
  for (const id of ['MC-3A', 'MC-3C']) assert.ok(getSlot(id).compartments.every(c => !c.sku && !c.url && !c.vendor));
  assert.equal(anchor(slot, 'T3').sku, '91255A265');
  assert.equal(anchor(slot, 'T3').label, '0.500');
  assert.equal(anchor(getSlot('MC-2D'), 'T4').sku, '91251A342');
  assert.equal(anchor(getSlot('MC-2D'), 'T4').itemId, 'mc2d-0500');
  assert.equal(anchor(getSlot('MC-1A'), 'T4').sku, '97447A050');
  assert.deepEqual(getSlot('MC-2B').items.slice(0, 3).map(i => i.sku), ['WCP-0783', 'am-4489', 'am-4465']);
  for (const letter of 'ABCD') {
    const s = getSlot('MC-4' + letter);
    assert.ok(!C.isModular(s) && s.kind === 'tub' && s.containerSpec.startsWith('Sterilite'));
    assert.equal(s.photoStyle, 'tub_clear');
  }
});

await test('BOM, receiving and cleanup references resolve to original destinations', () => {
  for (const r of BOM_PRESETS.flatMap(p => p.requirements)) {
    assert.ok(getSlot(r.slotId).items.some(i => i.id === r.itemId && i.sku === r.sku), r.itemId);
  }
  for (const line of INCOMING_DELIVERIES.flatMap(d => d.lines)) {
    assert.ok(getSlot(line.targetSlotId).items.some(i => i.id === line.targetItemId && i.sku === line.sku), line.id);
  }
  for (const item of [...ALL_LOOSE_ITEMS, ...CLEANUP_PRESETS.flatMap(p => p.items)]) assert.ok(getSlot(item.targetSlotId));
  assert.ok(C.getMeta(getSlot('MC-2C')).unplacedItems.some(i => i.id === 'mc2c-2500' && i.sku === '91251A355'));
  assert.equal(anchor(getSlot('MC-2C'), 'M3').name, '#10-32 × 2 1/2" BHCS');
});

await test('geometry is transactional, including unlike-size swaps, collisions and handle', () => {
  const initial = structuredClone(slot);
  let d = C.begin(slot);
  reject(d, 'resize', 'M3', { colSpan: 1, rowSpan: 2 }, /handle/);
  reject(d, 'resize', 'T5', { colSpan: 2, rowSpan: 1 }, /outside/);
  reject(d, 'resize', 'M2', { colSpan: 2, rowSpan: 1 }, /M3 is occupied/);
  reject(d, 'add', null, { col: 2, row: 2 }, /handle/);
  reject(d, 'moveOrSwap', 'M1', { targetCol: 1, targetRow: 2 });
  d = act(d, 'remove', 'M2');
  const a = anchor(d, 'M1'), b = anchor(d, 'T1');
  assert.equal(C.legalSizes(d, a.id).length, 3);
  d = act(d, 'resize', 'M1', { colSpan: 2, rowSpan: 1 });
  reject(d, 'moveOrSwap', 'M1', { targetCol: 0, targetRow: 0 });
  d = act(d, 'resize', 'M1', { colSpan: 1, rowSpan: 1 });
  assert.ok(C.legalTargets(d, a.id).move.some(p => p.col === 1 && p.row === 1));
  d = act(d, 'remove', 'T2');
  d = act(d, 'resize', 'M1', { colSpan: 2, rowSpan: 1 });
  assert.ok(C.legalTargets(d, a.id).swap.some(p => p.cupId === b.id));
  d = act(d, 'moveOrSwap', 'M1', { targetCol: 0, targetRow: 0 });
  assert.equal(anchor(d, 'T1').itemId, a.itemId);
  assert.equal(anchor(d, 'M1').id, b.id);
  d = act(d, 'moveOrSwap', 'M1', { targetCol: 1, targetRow: 1 });
  d = act(d, 'add', null, { col: 0, row: 1 });
  assert.equal(anchor(d, 'M1').empty, true);
  assert.deepEqual(slot, initial);
});

await test('nine-cell well, clearing, assigning into a cavity or empty cup, persistence', storage => {
  const s = getSlot('MC-2A');
  let d = C.begin(s);
  const well = anchor(d, 'T1');
  assert.equal(C.cupCells(well).length, 9);
  assert.ok(C.cupCells(well).some(c => c.col === 4 && c.row === 0));
  assert.equal(C.legalSizes(d, well.id).filter(x => x.ok).length, 0);
  reject(d, 'moveOrSwap', 'M5', { targetCol: 4, targetRow: 0 }, /well/);
  reject(d, 'add', null, { col: 4, row: 0 });
  d = act(d, 'remove', 'T1');
  d = act(d, 'assign', null, { unplacedId: 'mc2a-8nat', col: 4, row: 0 });
  d = act(d, 'add', null, { col: 0, row: 0 });
  d = act(d, 'assign', 'T1', { unplacedId: 'mc2a-mount' });
  save(s, d);
  C.init([s], storage);
  assert.equal(s.items.filter(i => i.id === 'mc2a-mount').length, 1);
  assert.equal(anchor(s, 'T5').itemId, 'mc2a-8nat');
  assert.ok(C.reset(s).ok);
  assert.equal(anchor(s, 'T1').kind, 'well');
});

await test('empty, preset catalog, quantities, URL and product validation', () => {
  let d = C.begin(slot);
  for (const patch of [{ qty: -1 }, { qty: 2.2 }, { min: '2' }, { name: ' ' }, { status: 'ok', qty: 0 },
    { url: 'javascript:alert(1)' }, { url: 'https://a:b@host.com/' }, { url: 'http://example.org' },
    { id: 'replacement' }, { col: 2 }, { qty: 1, min: 2, status: 'ok' }]) reject(d, 'editCup', 'T1', { patch });
  reject(d, 'editCase', null, { label: ' ' });
  d = edit(d, 'T1', { qty: 0 });
  assert.equal(anchor(d, 'T1').status, 'out');
  assert.ok(anchor(d, 'T1').sku);
  d = edit(d, 'T1', { empty: true });
  const empty = anchor(d, 'T1');
  assert.equal(empty.itemId, null);
  assert.equal(empty.status, 'empty');
  assert.equal(empty.fill, 0);
  assert.equal(empty.sku + empty.name + empty.url, '');
  assert.ok(C.CATALOG_PRESETS.length >= 45 && C.CATALOG_PRESETS.length <= 60);
  assert.equal(new Set(C.CATALOG_PRESETS.map(p => p.key)).size, C.CATALOG_PRESETS.length);
  for (const p of C.CATALOG_PRESETS) {
    assert.ok(p.sku && p.vendor && p.url.startsWith('https://'));
    const cup = anchor(act(d, 'applyPreset', 'T1', { presetKey: p.key }), 'T1');
    assert.equal(cup.id, empty.id);
    assert.ok(cup.itemId);
    assert.equal(cup.sku, p.sku);
    assert.equal(cup.qty, null);
    assert.equal(cup.status, 'ok');
  }
  d = edit(d, 'T1', { name: 'Assigned', qty: 3, min: 10 });
  d = act(d, 'applyPreset', 'T1', { presetKey: C.CATALOG_PRESETS[0].key });
  assert.equal(anchor(d, 'T1').qty, 3);
  assert.equal(anchor(d, 'T1').status, 'low');
});

await test('zero-cup reload, isolated reset, checkout and no phantom export rows', storage => {
  const other = getSlot('MC-3C');
  save(other, act(C.begin(other), 'editCase', null, { title: 'Local title' }));
  let d = C.begin(slot);
  for (const c of d.compartments) d = act(d, 'remove', C.posCode(c.col, c.row));
  save(slot, d);
  assert.equal(C.init(SLOTS, storage).loaded.length, 2);
  assert.equal(slot.items.length, 0);
  assert.equal(getSlotAlertLevel(slot), 'ok');
  assert.equal(buildInventoryRows([slot]).length, 0);
  assert.equal(exportSlotsToCsv([slot]).split('\n').length, 1);
  assert.match(sheetXml([slot], 3), /<c r="F2"[^>]*><v>0<\/v>/);
  save(slot, act(C.begin(slot), 'add', null, { col: 0, row: 0 }));
  assert.equal(slot.items.length, 0);
  assert.ok(C.reset(slot).ok);
  assert.equal(slot.compartments.length, 12);
  assert.ok(storage.values.has(key(other)));
  assert.equal(other.title, 'Local title');
  assert.ok(C.reset(other).ok);
  assert.equal(other.current, 'BENCH');
  assert.equal(other.checkedOutBy, 'Controls / Electrical');
});

await test('minimal patches, corrupt data recovery, blocked storage and quota failures', storage => {
  save(slot, edit(C.begin(slot), 'T1', { label: 'New tape' }));
  const patch = JSON.parse(storage.getItem(key(slot)));
  assert.deepEqual(patch.changesById, { 'mc1d-c01': { label: 'New tape' } });
  for (const raw of ['{', 'null', ...[{ version: 2 }, { seedRevision: 'old' }, { slotId: 'MC-2D' },
    { removedIds: ['unknown'] }, { photo: {} }, { changesById: { 'mc1d-c01': { col: 1 } } },
    { changesById: { 'mc1d-c01': { url: 'javascript:alert(1)' } } },
    { changesById: { 'mc1d-c01': { itemId: 'mc2b-hex12' } } },
    { changesById: { 'mc1d-c01': { kind: 'well' } } }].map(bad => JSON.stringify({ ...patch, ...bad }))]) {
    storage.setItem(key(slot), raw);
    assert.equal(C.init([slot], storage).recovered.length, 1);
    assert.equal(anchor(slot, 'T1').label, '0.250');
  }
  const fail = () => { throw new Error('Quota exceeded'); };
  for (const blocked of [null, { getItem: fail }, { getItem: () => null, setItem: fail, removeItem: fail }]) {
    C.init([slot], blocked);
    const draft = edit(C.begin(slot), 'T1', { label: 'Unsaved' });
    assert.equal(C.commit(slot, draft).ok, false);
    assert.equal(C.reset(slot).ok, false);
    assert.equal(anchor(slot, 'T1').label, '0.250');
    assert.equal(anchor(draft, 'T1').label, 'Unsaved');
  }
});

function sheetXml(slots, index) {
  const bytes = Buffer.from(exportSlotsToXlsx(slots));
  let offset = 0;
  while (bytes.readUInt32LE(offset) === 0x04034b50) {
    const size = bytes.readUInt32LE(offset + 18), nameLength = bytes.readUInt16LE(offset + 26);
    const start = offset + 30 + nameLength + bytes.readUInt16LE(offset + 28);
    const name = bytes.toString('utf8', offset + 30, offset + 30 + nameLength);
    if (name === 'xl/worksheets/sheet' + index + '.xml') return bytes.toString('utf8', start, start + size);
    offset = start + size;
  }
  assert.fail('Missing worksheet ' + index);
}

await test('reordered feeds, stable IDs, duplicate SKUs, unmatched rows, checkout and missing slots', () => {
  const original = [anchor(slot, 'T1'), anchor(slot, 'T2')];
  const rows = [
    { slot_id: slot.id, sku: original[1].sku.toLowerCase(), qty: '0', min_qty: '0', checked_out_by: 'Pit', bin_shelf: 'Feed' },
    { slot_id: slot.id, item_id: original[0].itemId, qty: '', min_qty: '2', status: 'Low' },
    { slot_id: slot.id, item_name: 'Unknown bolt', qty: '4' },
  ];
  const stats = applyRowsToSlots(rows, [slot], C).caseStats;
  assert.equal(stats.matched, 2);
  assert.equal(stats.unplaced, 1);
  assert.equal(slot.title, 'Feed');
  assert.equal(slot.checkedOutBy, 'Pit');
  assert.equal(anchor(slot, 'T1').qty, null);
  assert.equal(anchor(slot, 'T1').status, 'low');
  assert.equal(anchor(slot, 'T2').status, 'out');
  const unknown = C.getMeta(slot).unplacedItems[0];
  applyRowsToSlots([...rows].reverse(), [slot], C);
  assert.equal(C.getMeta(slot).unplacedItems[0].id, unknown.id);
  const duplicate = C.applySheet([slot], { [slot.id]: [
    { sku: original[0].sku, qty: 10 }, { sku: original[0].sku, qty: 20 },
  ] });
  assert.equal(duplicate.unplaced, 2);
  assert.equal(anchor(slot, 'T1').qty, null);
  assert.ok(duplicate.conflicts.length);
  applyRowsToSlots([{ slot_id: 'MC-2D', item_name: 'Other slot' }], [slot, getSlot('MC-2D')], C);
  assert.equal(C.getMeta(slot).unplacedItems.length, 0);
  assert.equal(C.getMeta(slot).hasSheetBaseline, false);
  slot.current = slot.home;
  delete slot.checkedOutBy;
});

await test('draft rebasing, overlapping stock edits, forced commit, reset to latest sheet', storage => {
  const row = { cupId: anchor(slot, 'T1').id, qty: 8, min: 9, title: 'Sheet title' };
  const sync = () => C.applySheet([slot], new Map([[slot.id, [row]]]));
  const d = edit(C.begin(slot), 'T1', { label: 'Local tape' });
  sync();
  save(slot, d);
  assert.equal(anchor(slot, 'T1').qty, 8);
  assert.equal(anchor(slot, 'T1').label, 'Local tape');
  const mine = edit(C.begin(slot), 'T1', { qty: 12 });
  row.qty = 3;
  sync();
  assert.ok(C.commit(slot, mine).conflicts.length);
  assert.equal(anchor(slot, 'T1').qty, 3);
  save(slot, mine, { force: true });
  C.init([slot], storage);
  sync();
  assert.equal(anchor(slot, 'T1').qty, 12);
  assert.equal(anchor(slot, 'T1').status, 'ok');
  assert.ok(C.reset(slot).ok);
  assert.equal(slot.title, 'Sheet title');
  assert.equal(anchor(slot, 'T1').qty, 3);
  assert.equal(anchor(slot, 'T1').label, '0.250');
  save(slot, act(C.begin(slot), 'remove', 'T1'));
  assert.ok(sync().conflicts.some(c => c.includes('removed')));
  assert.ok(!anchor(slot, 'T1'));
  assert.equal(slot.items.length, 11);
  C.clearSheet([slot]);
  assert.equal(slot.items.length, 11);
});

await test('cross-tab updates merge unrelated fields and detect a stale label', storage => {
  const tab = structuredClone(slot);
  C.init([tab], storage);
  const mine = act(C.begin(slot), 'editCase', null, { label: 'Mine' });
  save(tab, act(C.begin(tab), 'editCase', null, { label: 'Theirs', title: 'Shared' }));
  assert.ok(C.commit(slot, mine).conflicts.includes('label'));
  assert.equal(slot.label, 'Theirs');
  save(slot, mine, { force: true });
  assert.equal(slot.label, 'Mine');
  assert.equal(slot.title, 'Shared');
});

await test('cached synchronous startup, live sync, source switch, stale responses and disconnect', async storage => {
  const url = 'https://example.org/items.csv';
  const feed = n => 'slot_id,cup_id,qty,min_qty\nMC-1D,mc1d-c01,' + n + ',6';
  storage.setItem('tko1351_live_sheet_url', url);
  storage.setItem('tko1351_live_sheet_cache', JSON.stringify({ url, text: feed(4) }));
  const original = globalThis.fetch;
  globalThis.localStorage = storage;
  let callbacks = 0;
  const sync = createSheetsSync({ SLOTS: [slot], cases: C, onSynced: () => callbacks++ });
  try {
    assert.equal(anchor(slot, 'T1').qty, 4);
    assert.equal(callbacks, 0);
    globalThis.fetch = async () => ({ ok: true, text: async () => feed(9) });
    await sync.syncNow();
    assert.equal(anchor(slot, 'T1').qty, 9);
    assert.equal(callbacks, 1);
    let finish;
    globalThis.fetch = () => new Promise(resolve => { finish = resolve; });
    const oldRequest = sync.syncNow();
    globalThis.fetch = async () => ({ ok: true, text: async () => feed(7) });
    const connecting = sync.connect('https://example.org/new.csv');
    assert.equal(anchor(slot, 'T1').qty, null);
    await connecting;
    finish({ ok: true, text: async () => feed(42) });
    await oldRequest;
    assert.equal(anchor(slot, 'T1').qty, 7);
  } finally {
    sync.disconnect();
    globalThis.fetch = original;
    delete globalThis.localStorage;
  }
  assert.equal(anchor(slot, 'T1').qty, null);
});

await test('receiving exactly once, unplaced deliveries, unknown totals, failed writes', storage => {
  for (const line of INCOMING_DELIVERIES.flatMap(d => d.lines).map(l => ({ ...l }))) {
    const s = getSlot(line.targetSlotId);
    if (!C.isModular(s)) continue;
    const prior = s.items.find(i => i.id === line.targetItemId);
    const result = C.receive(s, line);
    assert.ok(result.ok, result.error);
    assert.equal(result.item.qty, prior.qty == null ? null : prior.qty + line.qty);
    assert.equal(result.cupId, prior.cupId);
    assert.equal(C.receive(s, line).ok, false);
    C.init([s], storage);
    assert.equal(s.items.find(i => i.id === prior.id).qty, result.item.qty);
  }
  const line = { sku: anchor(slot, 'T1').sku, qty: 4 };
  C.init([slot], null);
  assert.equal(C.receive(slot, line).ok, false);
  assert.ok(!line.received);
});

await test('CSV, TSV and XLSX preserve unknown versus zero, escape text and guard formulas', () => {
  let d = edit(C.begin(slot), 'T1', { name: '=SUM(1,2)', vendor: ' +x', status: 'low' });
  d = edit(d, 'T2', { qty: 0, min: 2 });
  d = act(d, 'editCase', null, { title: '@title' });
  save(slot, d);
  assert.equal(TEMPLATE_HEADERS.length, 14);
  const csv = parseCsv(exportSlotsToCsv([slot]));
  assert.equal(csv[0].item_name, "'=SUM(1,2)");
  assert.equal(csv[0].vendor, "' +x");
  assert.equal(csv[0].qty, '');
  assert.equal(csv[0].min_qty, '');
  assert.equal(csv[0].status, 'Low');
  assert.equal(csv[1].qty, '0');
  const tsv = exportSlotsToTsv([slot]).split('\n');
  assert.equal(tsv[1].split('\t').length, 14);
  assert.deepEqual(tsv[1].split('\t').slice(3, 9), ["'@title", "'=SUM(1,2)", '', '', 'ea', 'Low']);
  assert.deepEqual(tsv[2].split('\t').slice(5, 9), ['0', '2', 'ea', 'Out']);
  const xml = sheetXml([slot], 1);
  assert.match(xml, /<c r="F2"[^>]*\/><c r="G2"[^>]*\/>/);
  assert.match(xml, /<c r="E2" t="inlineStr"[^>]*><is><t[^>]*>=SUM\(1,2\)/);
  assert.match(xml, /<c r="I2" t="inlineStr"[^>]*><is><t[^>]*>Low/);
  assert.match(xml, /<c r="F3"[^>]*><v>0<\/v>/);
  assert.match(xml, /<c r="I3"[^>]*><f>IF\(COUNT\(F3:G3\)&lt;2/);
  assert.match(sheetXml([slot], 3), /<c r="G2"[^>]*><is><t[^>]*>Out/);
});

// Exercise the real private scene and Zoom hooks without a GPU, DOM or network.
function hook(file, name, scope) {
  const src = readFileSync(new URL('../src/' + file + '.js', import.meta.url), 'utf8');
  const start = src.indexOf('  function ' + name + '(');
  assert.ok(start >= 0);
  return runInNewContext('(' + src.slice(start, src.indexOf('\n  }', start) + 4) + ')', scope);
}
await test('live search, status priority, scene front texture, pin cache and Zoom guard', storage => {
  const rec = { id: slot.id, slot, frontLabel: { material: {} }, frontText: slot.label, flags: {}, accents: [],
    modeCol: { copy(value) { this.value = value; } } };
  const state = { matchIds: new Set(), bomIds: new Set(), routeIds: [], bomBadIds: new Set(), viewMode: 'health' };
  const slotHealth = hook('scene-builder', 'slotHealth', {});
  let calls = 0;
  const refresh = hook('scene-builder', 'refreshDerived', {
    recs: new Map([[slot.id, rec]]), state, slotHealth, LEVEL_COL: ['full', 'low', 'out'],
    strips: [], refreshMovers() {}, frameCount: 10, catHex() {}, TX: { boxLabel(id, label) { calls++; return label; } },
  });
  const setPin = hook('scene-builder', 'setPin', { fixturesVersion: 1, walkDistance: () => 1,
    BLUEPRINT: false, escapeHtml: x => x });
  const pin = { body: {}, el: {} };
  setPin(pin, rec);
  refresh();
  assert.equal(rec.modeCol.value, 'out');
  let d = act(C.begin(slot), 'editCase', null, { label: 'Fresh handle' });
  for (const pos of ['T4', 'M4']) d = edit(d, pos, { empty: true });
  d = edit(d, 'T1', { label: 'Rivetkit', spec: 'uniquespec', driveTool: 'uniquedriver', status: 'low' });
  save(slot, d);
  C.init([slot], storage);
  for (const query of ['Rivetkit', 'uniquespec', 'uniquedriver', 'T1', '91255A261']) {
    assert.ok(searchSlots(query).includes(slot));
    assert.ok(C.match(slot, query).includes('mc1d-c01'));
  }
  assert.equal(getSlotAlertLevel(slot), 'low');
  refresh();
  refresh();
  assert.equal(calls, 1);
  assert.equal(rec.frontLabel.material.map, 'Fresh handle');
  assert.equal(rec.modeCol.value, 'low');
  setPin(pin, rec);
  assert.match(pin.body.innerHTML, /Fresh handle/);
  save(slot, edit(C.begin(slot), 'T1', { status: 'ok' }));
  assert.ok(slot.compartments.some(c => !c.empty && c.fill < 0.25));
  assert.equal(getSlotAlertLevel(slot), 'ok');
  assert.equal(slotHealth(slot), 0);
  const overrides = hook('ops-zoom', 'applyOverridesToSlots', { SLOTS });
  assert.equal(overrides([{ slot_id: slot.id, status: 'out' }]), false);
  assert.equal(slot.items[0].status, 'ok');
});

await test('local presets round-trip without duplicate rows and ambiguous products stay unplaced', storage => {
  const presetKey = 'shcs_10-32_0.500';
  save(slot, act(C.begin(slot), 'applyPreset', 'T4', { presetKey }));
  const rows = parseCsv(exportSlotsToCsv([slot])).reverse();
  assert.equal(applyRowsToSlots(rows, [slot], C).caseStats.unplaced, 0);
  assert.equal(slot.items.length, 12);
  save(slot, act(C.begin(slot), 'editCase', null, { label: 'Second save' }));
  assert.equal(C.init([slot], storage).recovered.length, 0);
  applyRowsToSlots(rows, [slot], C);
  assert.equal(slot.items.length, 12);
  assert.ok(C.reset(slot).ok);
  assert.ok(C.getMeta(slot).unplacedItems.some(i => i.sku === '91251A342'));
  C.clearSheet([slot]);
  save(slot, act(C.begin(slot), 'applyPreset', 'T4', { presetKey: 'bhcs_10-32_0.250' }));
  const ambiguous = C.applySheet([slot], { [slot.id]: [{ sku: '91255A261', qty: 500 }] });
  assert.equal(ambiguous.unplaced, 1);
  assert.equal(anchor(slot, 'T1').qty, null);
  assert.equal(anchor(slot, 'T4').qty, null);
});

console.log('Passed ' + passed + ' case regression groups.');

