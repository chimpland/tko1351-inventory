#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataMod = await import(path.join(rootDir, 'src/data-model.js'));

const fixtureMap = new Map(dataMod.FIXTURES.map((f) => [f.id, f.label || f.title || f.id]));

const catalog = dataMod.SLOTS.map((s) => ({
  id: s.id,
  label: s.label || s.id,
  title: s.title || s.label || s.id,
  fixtureId: s.fixtureId,
  fixture: fixtureMap.get(s.fixtureId) || s.fixtureId,
  breadcrumb: Array.isArray(s.breadcrumb) ? s.breadcrumb.join(' › ') : (s.fixtureId || ''),
  category: s.category || 'general',
  aliases: Array.isArray(s.aliases) ? s.aliases : [],
  battery: s.battery
    ? {
        v: s.battery.v,
        r: s.battery.r,
        cyc: s.battery.cyc,
        state: s.battery.state,
        note: s.battery.note || '',
      }
    : null,
  items: (s.items || []).map((it) => ({
    name: it.name,
    sku: it.sku || '',
    vendor: it.vendor || '',
    qty: it.qty ?? (dataMod.Cases.isModular(s) ? null : 0),
    min: it.min ?? (dataMod.Cases.isModular(s) ? null : 1),
    unit: it.unit || 'ea',
    status: it.status || ((it.qty ?? 0) <= 0 ? 'out' : (it.qty ?? 0) < (it.min ?? 1) ? 'low' : 'ok'),
  })),
}));

const outPath = path.join(rootDir, 'worker/src/inventory-catalog.js');
const content = `// Auto-generated from src/data-model.js (${catalog.length} slots)\nexport const INVENTORY_CATALOG = ${JSON.stringify(catalog)};\n`;
fs.writeFileSync(outPath, content, 'utf8');
console.log(`Exported ${catalog.length} slots to ${outPath} (${(Buffer.byteLength(content) / 1024).toFixed(1)} KB)`);
