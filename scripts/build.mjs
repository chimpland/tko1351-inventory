#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const OUT = path.join(ROOT, 'index.html');

const DEFAULT_OPS_API_BASE = process.env.TKO_OPS_API_BASE || 'https://tko1351-zoom-bot.chimpodoro-party.workers.dev';

const lexendB64 = fs.readFileSync(path.join(SRC, 'lexend-deca.woff2')).toString('base64');
const logoB64 = fs.readFileSync(path.join(SRC, 'tko-logo-sm.png')).toString('base64');

let officialCss = fs.readFileSync(path.join(SRC, 'official-demo.css'), 'utf8');
officialCss = officialCss.replace(/^\s*@import\s+url\([^)]+\);\s*/m, '');

const dataRaw = fs.readFileSync(path.join(SRC, 'data-model.js'), 'utf8');
const widgetsRaw = fs.readFileSync(path.join(SRC, 'ui-widgets.js'), 'utf8');
const sceneRaw = fs.readFileSync(path.join(SRC, 'scene-builder.js'), 'utf8');
const sheetsRaw = fs.readFileSync(path.join(SRC, 'sheets-sync.js'), 'utf8');
const opsRaw = fs.readFileSync(path.join(SRC, 'ops-zoom.js'), 'utf8');
const shellRaw = fs.readFileSync(path.join(SRC, 'official-demo-shell.js'), 'utf8');

function wrapModule(source, exportNames, { stripImports = false, params = '' } = {}) {
  let code = source;
  if (stripImports) {
    code = code.replace(/^\s*import\s+[\s\S]*?;\s*$/gm, '');
  }
  code = code
    .replace(/^\s*export\s+default\s+[\s\S]*?;?\s*$/gm, '')
    .replace(/^\s*export\s+(async\s+)?function\s+/gm, '$1function ')
    .replace(/^\s*export\s+(const|let|var|class)\s+/gm, '$1 ')
    .replace(/^\s*export\s*\{[\s\S]*?\}\s*;?\s*$/gm, '');
  code = code.replace(/<\/script>/gi, '<\\/script>');
  return `((${params}) => {\n${code}\nreturn { ${exportNames.join(', ')} };\n})`;
}

const dataBundle = wrapModule(dataRaw, [
  'CATEGORY_META', 'FIXTURES', 'SLOTS', 'BOM_PRESETS', 'CLEANUP_PRESETS',
  'ALL_LOOSE_ITEMS', 'INCOMING_DELIVERIES', 'getSlot', 'getSlotAlertLevel',
  'searchSlots', 'getFixture', 'computeWalkDistanceFt',
]);

const widgetsBundle = wrapModule(widgetsRaw, [
  'DEFAULT_FIXTURES', 'configureWidgets', 'injectWidgetStyles', 'WIDGET_STYLES',
  'soundFX', 'renderMiniQR', 'renderSlotVisualPreview', 'renderTarkovGrid',
  'renderToolTraceMap', 'renderFloorplan2D', 'renderBomPanel', 'renderCleanupPanel',
  'renderReceivingPanel', 'renderWledPayload', 'computeWalkRoute', 'evaluateBomLine',
  'parseBomCsv', 'buildWledState',
]);

const sceneBundle = wrapModule(sceneRaw, ['createStorageRoom3D'], {
  stripImports: true,
  params: 'THREE, OrbitControls',
});

const sheetsBundle = wrapModule(sheetsRaw, [
  'TEMPLATE_HEADERS', 'parseCsv', 'parseSheetSource', 'applyRowsToSlots',
  'buildInventoryRows', 'exportSlotsToCsv', 'exportSlotsToTsv', 'exportSlotsToXlsx', 'createSheetsSync',
]);

const opsBundle = wrapModule(opsRaw, ['createOpsZoom']);
const shellBundle = wrapModule(shellRaw, ['initOfficialDemo']);

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>TKO 1351 — Inventory & Team Ops</title>
<style>
  @font-face {
    font-family: "Lexend Deca";
    src: url("data:font/woff2;base64,${lexendB64}") format("woff2");
    font-weight: 400;
    font-style: normal;
    font-display: swap;
  }
  html, body {
    margin: 0;
    padding: 0;
  }
${officialCss}
</style>
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/"
  }
}
</script>
</head>
<body>
<div id="officialDemo"></div>
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const DataModel = ${dataBundle}();
const UIWidgets = ${widgetsBundle}();
const SceneBuilder = ${sceneBundle}(THREE, OrbitControls);
const SheetsSync = ${sheetsBundle}();
const OpsZoom = ${opsBundle}();
const OfficialShell = ${shellBundle}();

OfficialShell.initOfficialDemo({
  DataModel,
  SceneBuilder,
  UIWidgets,
  SheetsSync,
  OpsZoom,
  defaultOpsApiBase: ${JSON.stringify(DEFAULT_OPS_API_BASE)},
  root: document.getElementById('officialDemo'),
  logoSrc: 'data:image/png;base64,${logoB64}'
});
</script>
</body>
</html>
`;

fs.writeFileSync(OUT, html, 'utf8');
console.log(`Built ${OUT} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB) with Ops API ${DEFAULT_OPS_API_BASE}`);
