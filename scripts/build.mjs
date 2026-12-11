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

const fullScreenCss = `
  /* =====================================================================
     FULL-SCREEN RESPONSIVE WEB APP LAYOUT (Edge-to-Edge Reverse Blueprint)
     ===================================================================== */
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #ffffff;
  }

  #officialDemo {
    width: 100%;
    min-height: 100dvh;
  }

  .bp-sheet {
    width: 100% !important;
    max-width: none !important;
    margin: 0 !important;
    border: 0 !important;
    border-radius: 0 !important;
    box-shadow: none !important;
  }

  /* Hide boxed corner ticks on full-bleed viewport */
  .bp-sheet > .od-reg {
    display: none;
  }

  /* ---- DESKTOP WIDESCREEN SPLIT WORKSPACE (>= 861px) ---- */
  @media (min-width: 861px) {
    html, body {
      overflow: hidden;
    }

    #officialDemo {
      height: 100dvh;
      overflow: hidden;
    }

    .bp-sheet {
      height: 100dvh;
      padding: 0 !important;
      display: grid !important;
      grid-template-columns: minmax(0, 1fr) clamp(360px, 29vw, 430px);
      grid-template-rows: 64px minmax(0, 1fr);
      grid-template-areas:
        "head search"
        "stage side";
      background-color: #ffffff;
    }

    /* Top-left architectural masthead */
    .od-head {
      grid-area: head;
      margin: 0 !important;
      padding: 0 22px;
      height: 64px;
      border-bottom: 1px solid #cce9f2;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      z-index: 10;
    }
    .od-logo-img { height: 32px !important; }
    .od-brand { font-size: 17px !important; gap: 9px !important; }

    /* Top-right search header directly over sidebar */
    .od-search {
      grid-area: search;
      margin: 0 !important;
      padding: 10px 18px;
      height: 64px;
      border-bottom: 1px solid #cce9f2;
      border-left: 1px solid #cce9f2;
      background: #ffffff;
      z-index: 10;
    }
    .od-search > span, .od-search > i, .od-search > svg {
      left: 31px !important;
    }
    .od-search input {
      height: 42px !important;
      font-size: 14px !important;
      padding: 0 38px 0 38px !important;
    }
    .od-search-clear {
      right: 24px !important;
    }

    /* Full-bleed left 3D canvas stage */
    .od-stage {
      grid-area: stage;
      height: 100% !important;
      min-height: 0;
      border: 0 !important;
      border-radius: 0 !important;
      background:
        linear-gradient(rgba(42, 166, 185, 0.08) 1px, transparent 1px),
        linear-gradient(90deg, rgba(42, 166, 185, 0.08) 1px, transparent 1px),
        linear-gradient(rgba(42, 166, 185, 0.04) 1px, transparent 1px),
        linear-gradient(90deg, rgba(42, 166, 185, 0.04) 1px, transparent 1px),
        radial-gradient(ellipse at 50% 46%, rgba(238, 249, 252, 0.65) 0%, #ffffff 78%) !important;
      background-size: 100px 100px, 100px 100px, 20px 20px, 20px 20px, 100% 100% !important;
    }
    .od-stage-btns {
      top: 16px !important;
      right: 18px !important;
      gap: 8px !important;
    }
    .od-stage-btn {
      height: 34px !important;
      padding: 0 14px !important;
      font-size: 13px !important;
      box-shadow: 0 2px 10px rgba(14, 90, 120, 0.06);
    }
    .od-floor {
      padding: 20px !important;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .od-floor > * {
      width: 100%;
      max-width: 880px;
    }

    /* Right progressive-disclosure rail */
    .od-tray, .od-results {
      grid-area: side;
      margin: 0 !important;
      padding: 20px 18px 28px;
      height: 100%;
      overflow-y: auto;
      border-left: 1px solid #cce9f2;
      background:
        linear-gradient(rgba(42, 166, 185, 0.045) 1px, transparent 1px),
        linear-gradient(90deg, rgba(42, 166, 185, 0.045) 1px, transparent 1px),
        #ffffff;
      background-size: 20px 20px;
    }
    .od-results[hidden], .od-tray[hidden] {
      display: none !important;
    }

    /* Calm 2x2 Home & Shop cards in right rail */
    .od-cards {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
      gap: 12px !important;
    }
    .od-card {
      height: 112px !important;
      padding: 16px 12px !important;
      gap: 10px !important;
      font-size: 14px !important;
    }
    .od-cards.compact .od-card {
      height: 92px !important;
    }

    /* Browse 5 categories as clean vertical rows in sidebar */
    .od-cards.five {
      grid-template-columns: 1fr !important;
      gap: 8px !important;
    }
    .od-cards.five .od-card {
      height: 54px !important;
      flex-direction: row !important;
      justify-content: flex-start !important;
      padding: 10px 16px !important;
      gap: 12px !important;
    }
    .od-cards.five .od-count {
      position: static !important;
      margin-left: auto;
      font-size: 12px !important;
    }

    /* Room view 4 toggles -> clean 2x2 inside rail */
    .od-toggles {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }

    /* 12-Battery grid -> clean 3x4 matching the physical Omega rack! */
    .od-batt {
      grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    }

    /* Team Ops & Zoom Bot rail ergonomics inside 360-430px desktop sidebar */
    .od-ops-tabs {
      grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }
    .od-ops-form {
      flex-wrap: wrap !important;
    }
    .od-ops-form input:not(.od-in-sm) {
      flex: 1 1 180px !important;
    }
    .od-copy-row .k {
      min-width: 0 !important;
      flex: 1 1 100% !important;
    }

    /* Tarkov tray fits comfortably inside 390px rail */
    .uiw-tarkov-tray {
      gap: 4px !important;
      padding: 5px !important;
    }
    .uiw-comp {
      padding: 5px 4px !important;
    }
    .uiw-comp-spec {
      display: none !important;
    }
  }

  /* ---- MOBILE / TABLET FULL-BLEED (<= 860px) ---- */
  @media (max-width: 860px) {
    .bp-sheet {
      min-height: 100dvh;
      padding: 12px 14px 28px !important;
    }
    .od-stage {
      height: 44dvh !important;
      min-height: 290px;
      max-height: 420px;
    }
  }
`;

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
  'CATEGORY_META', 'FIXTURES', 'SLOTS', 'Cases', 'BOM_PRESETS', 'CLEANUP_PRESETS',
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
  'NATIVE_TEMPLATE_ID', 'NATIVE_TEMPLATE_COPY_URL', 'NATIVE_TEMPLATE_VIEW_URL',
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
<title>TKO 1351 — Inventory</title>
<meta name="description" content="Interactive 3D reverse-blueprint inventory and Team Ops for FRC Team 1351 (TKO Robotics)." />
<meta property="og:title" content="TKO 1351 — Inventory" />
<meta property="og:description" content="Interactive 3D storage room map and Zoom Team Chat ops for FRC Team 1351." />
<link rel="icon" type="image/png" href="data:image/png;base64,${logoB64}" />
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
${fullScreenCss}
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
console.log(`Built full-screen web app: ${OUT} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB) with Ops API ${DEFAULT_OPS_API_BASE}`);
