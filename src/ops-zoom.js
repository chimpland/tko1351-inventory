// ops-zoom.js — TKO 1351 Team Ops Board + Live Zoom Team Chat Bot Console
// Integrates cleanly inside the Reverse-Blueprint shell and talks to the live Cloudflare Worker.

const SUBTEAMS = [
  { key: 'all', label: 'All' },
  { key: 'mech', label: 'Mech' },
  { key: 'cad', label: 'CAD' },
  { key: 'elec', label: 'Elec' },
  { key: 'sw', label: 'Software' },
  { key: 'drive', label: 'Drive' },
  { key: 'leads', label: 'Leads' },
];

const QUICK_COMMANDS = [
  { label: '/tko brief', cmd: '/tko brief' },
  { label: '/tko stock bearing', cmd: '/tko stock bearing' },
  { label: '/tko bat', cmd: '/tko bat' },
  { label: '/tko lowstock', cmd: '/tko lowstock' },
  { label: '/tko recap', cmd: '/tko recap' },
  { label: '+ goal', cmd: '/tko goal mech mount intake rollers @maya' },
  { label: '+ handoff', cmd: '/tko handoff elec->sw CAN IDs 11-14 by Thu 4pm' },
  { label: '+ decide', cmd: '/tko decide intake 2in flex wheels — rigid jammed off-angle' },
  { label: '+ block', cmd: '/tko block climber waiting on 1/4 polycarb' },
  { label: '+ need', cmd: '/tko need 6 Kraken X60' },
];

const CHANNELS = ['#tko-build', '#cad', '#mech', '#elec', '#sw', '#leads'];

const SUBTEAM_LABELS = Object.fromEntries(SUBTEAMS.map((s) => [s.key, s.label]));
const subLabel = (k) => SUBTEAM_LABELS[k] || String(k || 'Team').toUpperCase();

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

function shortDate(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

function shortTime(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function createOpsZoom({
  defaultApiBase,
  SLOTS,
  onStateChange,
  onApplySlotOverrides,
  onFocusSlot,
  showToast,
  soundFX,
} = {}) {
  const STORAGE_KEY = 'tko1351_ops_api_base';
  const USER_KEY = 'tko1351_ops_user';

  let apiBase = (() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = params.get('api');
      if (fromUrl) {
        localStorage.setItem(STORAGE_KEY, fromUrl.replace(/\/+$/, ''));
        return fromUrl.replace(/\/+$/, '');
      }
      return (localStorage.getItem(STORAGE_KEY) || defaultApiBase || '').replace(/\/+$/, '');
    } catch {
      return (defaultApiBase || '').replace(/\/+$/, '');
    }
  })();

  let userName = (() => {
    try { return localStorage.getItem(USER_KEY) || 'Ben'; } catch { return 'Ben'; }
  })();

  const store = {
    connected: false,
    loading: false,
    busy: false,
    error: null,
    tab: 'board',          // board | chat | decisions | setup
    subteamFilter: 'all',
    channel: '#tko-build',
    showShiftForm: false,
    showHandoffForm: false,
    health: null,
    objectives: [],
    handoffs: [],
    decisions: [],
    needs: [],
    shifts: [],
    slotOverrides: [],
    chatLog: [],
    config: { incomingWebhookConfigured: false, autoPushZoom: false },
  };

  function applyOverridesToSlots(overrides) {
    if (!Array.isArray(SLOTS) || !Array.isArray(overrides)) return false;
    let changed = false;
    const byId = new Map(SLOTS.map((s) => [s.id, s]));
    for (const ov of overrides) {
      const s = byId.get(ov.slot_id);
      if (!s) continue;
      if (s.battery && ov.battery_state && s.battery.state !== ov.battery_state) {
        s.battery.state = ov.battery_state;
        s.goesToComp = ov.battery_state !== 'quarantine';
        if (s.items?.[0]) {
          s.items[0].status = ov.battery_state === 'ready' ? 'ok' : ov.battery_state === 'charging' ? 'low' : 'out';
        }
        changed = true;
      }
      // A bin-level Zoom status has no cup identity.
      if (s.caseProduct?.version === 1) continue;
      if (!s.battery && ov.status && s.items?.[0] && s.items[0].status !== ov.status) {
        const it = s.items[0];
        const min = it.min ?? 2;
        it.status = ov.status;
        it.qty = ov.status === 'out' ? 0 : ov.status === 'low' ? Math.max(1, min - 1) : Math.max(it.qty || 10, min * 2);
        changed = true;
      }
    }
    return changed;
  }

  function hydrate(data) {
    if (!data) return;
    store.connected = true;
    store.error = null;
    if (data.health) store.health = data.health;
    if (Array.isArray(data.objectives)) store.objectives = data.objectives;
    if (Array.isArray(data.handoffs)) store.handoffs = data.handoffs;
    if (Array.isArray(data.decisions)) store.decisions = data.decisions;
    if (Array.isArray(data.needs)) store.needs = data.needs;
    if (Array.isArray(data.shifts)) store.shifts = data.shifts;
    if (Array.isArray(data.slotOverrides)) {
      store.slotOverrides = data.slotOverrides;
      const changed = applyOverridesToSlots(data.slotOverrides);
      if (changed && typeof onApplySlotOverrides === 'function') onApplySlotOverrides();
    }
    if (Array.isArray(data.chatLog)) store.chatLog = data.chatLog;
    if (data.config) store.config = data.config;
    if (typeof onStateChange === 'function') onStateChange();
  }

  async function api(path, opts = {}) {
    if (!apiBase) throw new Error('Bot server URL is not set');
    const res = await fetch(`${apiBase}${path}`, {
      method: opts.method || 'GET',
      headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  async function refresh({ silent = false } = {}) {
    if (!apiBase) return false;
    if (!silent) { store.loading = true; onStateChange?.(); }
    try {
      const data = await api('/api/state');
      store.loading = false;
      hydrate(data);
      return true;
    } catch (err) {
      store.loading = false;
      store.connected = false;
      store.error = err.message || 'Could not reach bot server';
      onStateChange?.();
      return false;
    }
  }

  async function syncSlotOverride(slotId, { status, batteryState } = {}) {
    if (!apiBase || !store.connected) return;
    try {
      const res = await api(`/api/slots/${encodeURIComponent(slotId)}`, {
        method: 'POST',
        body: { status: status || '', batteryState: batteryState || '', updatedBy: userName },
      });
      if (res.state) hydrate(res.state);
    } catch {
      // Non-fatal; local UI still updated cleanly.
    }
  }

  async function runCommand(cmd, { pushToZoom = false } = {}) {
    const clean = String(cmd || '').trim();
    if (!clean) return;
    store.busy = true;
    onStateChange?.();
    try {
      const res = await api('/api/sim/command', {
        method: 'POST',
        body: { command: clean, channel: store.channel, userName, pushToZoom },
      });
      store.busy = false;
      hydrate({ ...res.state, health: res.health });
      if (res.card?.meta?.slotIds?.[0] && typeof onFocusSlot === 'function') {
        onFocusSlot(res.card.meta.slotIds[0]);
      }
      if (pushToZoom) {
        showToast?.(res.pushResult?.pushed ? 'Sent to Zoom channel' : (res.pushResult?.error || 'Zoom webhook not set'));
      }
    } catch (err) {
      store.busy = false;
      store.error = err.message;
      showToast?.(err.message);
      onStateChange?.();
    }
  }

  async function runAction(value) {
    if (!value) return;
    store.busy = true;
    onStateChange?.();
    try {
      const res = await api('/api/sim/action', {
        method: 'POST',
        body: { value, channel: store.channel, userName },
      });
      store.busy = false;
      hydrate({ ...res.state, health: res.health });
      if (res.card?.meta?.slotIds?.[0] && typeof onFocusSlot === 'function') {
        onFocusSlot(res.card.meta.slotIds[0]);
      }
      soundFX?.click?.();
    } catch (err) {
      store.busy = false;
      showToast?.(err.message);
      onStateChange?.();
    }
  }

  function getSummary() {
    const openObjs = store.objectives.filter((o) => o.status !== 'done').length;
    const blockedObjs = store.objectives.filter((o) => o.status === 'blocked').length;
    const openHandoffs = store.handoffs.filter((x) => x.status !== 'done').length;
    const pendingNeeds = store.needs.filter((x) => x.status !== 'arrived').length;
    return {
      connected: store.connected,
      openObjs,
      blockedObjs,
      openHandoffs,
      pendingNeeds,
      mode: store.health?.mode || (store.connected ? 'sandbox_ready' : 'offline'),
    };
  }

  function copyText(text, toastMsg = 'Copied') {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast?.(toastMsg)).catch(() => showToast?.('Copy failed'));
    } else {
      showToast?.('Clipboard unavailable');
    }
  }

  // ---------------------------------------------------------------- Renderers
  function renderZoomCard(cardWrap, { allowSlotFly = true } = {}) {
    const content = cardWrap?.content || cardWrap || {};
    const meta = cardWrap?.meta || {};
    const head = content.head || {};
    const body = Array.isArray(content.body) ? content.body : [];

    const cardEl = h('div', { class: 'od-zcard' },
      head.text ? h('div', { class: 'od-zcard-head' },
        h('strong', null, head.text),
        head.sub_head?.text ? h('small', null, head.sub_head.text) : null) : null);

    for (const item of body) {
      if (item.type === 'message' && item.text) {
        cardEl.append(h('div', { class: 'od-zcard-msg' }, item.text));
      } else if (item.type === 'fields' && Array.isArray(item.items)) {
        const grid = h('div', { class: 'od-zcard-fields' });
        for (const f of item.items) {
          grid.append(h('div', { class: `od-zcard-field${f.short ? ' is-short' : ''}` },
            h('span', { class: 'k' }, f.key),
            h('span', { class: 'v' }, f.value)));
        }
        cardEl.append(grid);
      } else if (item.type === 'actions' && Array.isArray(item.items)) {
        const actRow = h('div', { class: 'od-zcard-actions' });
        for (const a of item.items) {
          const styleCls = a.style === 'Primary' ? 'primary' : a.style === 'Danger' ? 'danger' : '';
          actRow.append(h('button', {
            type: 'button',
            class: `od-btn od-btn-sm ${styleCls}`,
            disabled: store.busy,
            onClick: () => runAction(a.value),
          }, a.text));
        }
        cardEl.append(actRow);
      }
    }

    if (allowSlotFly && Array.isArray(meta.slotIds) && meta.slotIds.length) {
      const slotBar = h('div', { class: 'od-zcard-slots' },
        h('span', { class: 'od-zcard-slotlbl' }, '3D Room:'),
        meta.slotIds.slice(0, 4).map((sid) => h('button', {
          type: 'button',
          class: 'od-code od-code-btn',
          onClick: () => { soundFX?.click?.(); onFocusSlot?.(sid); showToast?.(`Focused ${sid}`); },
        }, sid)));
      cardEl.append(slotBar);
    }

    return cardEl;
  }

  function renderBoardTab() {
    const out = [];

    // Subteam filter pills + WIP counts
    const pills = h('div', { class: 'od-subpills' },
      SUBTEAMS.map((st) => {
        const openCount = st.key === 'all'
          ? store.objectives.filter((o) => o.status !== 'done').length
          : store.objectives.filter((o) => o.subteam === st.key && o.status !== 'done').length;
        return h('button', {
          type: 'button',
          class: `od-subpill${store.subteamFilter === st.key ? ' on' : ''}`,
          onClick: () => { soundFX?.click?.(); store.subteamFilter = st.key; onStateChange?.(); },
        }, st.label, openCount ? h('em', null, st.key === 'all' ? String(openCount) : `${openCount}/3`) : null);
      }));
    out.push(pills);

    // Quick add objective form
    const subSel = h('select', { class: 'od-select', 'aria-label': 'Subteam' },
      SUBTEAMS.filter((s) => s.key !== 'all').map((s) => h('option', {
        value: s.key,
        selected: store.subteamFilter !== 'all' ? store.subteamFilter === s.key : s.key === 'mech',
      }, s.label)));
    const objTitleIn = h('input', { type: 'text', placeholder: 'Add meeting objective… (e.g. Freeze intake DXF)', maxlength: '120' });
    const objOwnerIn = h('input', { type: 'text', class: 'od-in-sm', placeholder: '@owner', maxlength: '24' });
    const objForm = h('form', { class: 'od-ops-form' },
      subSel,
      objTitleIn,
      objOwnerIn,
      h('button', { type: 'submit', class: 'od-btn primary od-btn-sm', disabled: store.busy }, '+ Goal'));
    objForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = objTitleIn.value.trim();
      if (!title) return;
      soundFX?.click?.();
      try {
        const res = await api('/api/objectives', {
          method: 'POST',
          body: { subteam: subSel.value, title, owner: objOwnerIn.value.trim(), createdBy: userName },
        });
        objTitleIn.value = '';
        objOwnerIn.value = '';
        hydrate(res.state);
        showToast?.('Objective added');
      } catch (err) { showToast?.(err.message); }
    });
    out.push(objForm);

    // Filtered objectives
    const objs = store.subteamFilter === 'all'
      ? store.objectives
      : store.objectives.filter((o) => o.subteam === store.subteamFilter);

    const objList = h('div', { class: 'od-ops-list' });
    if (!objs.length) {
      objList.append(h('div', { class: 'od-empty' }, 'No objectives for this filter yet. Add one above or type /tko goal in Zoom Chat.'));
    } else {
      for (const o of objs) {
        const tagCls = o.status === 'done' ? 'ok' : o.status === 'blocked' ? 'bad' : 'info';
        const tagText = o.status === 'done' ? 'Done' : o.status === 'blocked' ? 'Blocked' : 'Open';
        const nextStatus = o.status === 'done' ? 'open' : 'done';
        objList.append(h('div', { class: `od-ops-item is-${o.status}` },
          h('div', { class: 'od-ops-item-top' },
            h('span', { class: 'od-code' }, o.id),
            h('span', { class: 'od-subbadge' }, subLabel(o.subteam)),
            h('span', { class: `od-tag ${tagCls}` }, tagText),
            o.owner ? h('span', { class: 'od-ops-owner' }, o.owner) : null,
            o.slot_ref ? h('button', {
              type: 'button', class: 'od-code od-code-btn', title: 'Focus in 3D room',
              onClick: () => { soundFX?.click?.(); onFocusSlot?.(o.slot_ref); },
            }, o.slot_ref) : null),
          h('div', { class: 'od-ops-title' }, o.title),
          o.mentor_ask ? h('div', { class: 'od-ops-mentor' }, `Mentor ask: ${o.mentor_ask}`) : null,
          h('div', { class: 'od-ops-acts' },
            h('button', {
              type: 'button', class: `od-btn od-btn-xs ${o.status === 'done' ? '' : 'primary'}`,
              onClick: async () => {
                soundFX?.click?.();
                const res = await api(`/api/objectives/${o.id}`, { method: 'PATCH', body: { status: nextStatus } });
                hydrate(res.state);
              },
            }, o.status === 'done' ? 'Reopen' : 'Done'),
            o.status !== 'done' ? h('button', {
              type: 'button', class: `od-btn od-btn-xs ${o.status === 'blocked' ? '' : 'danger'}`,
              onClick: async () => {
                soundFX?.click?.();
                const res = await api(`/api/objectives/${o.id}`, {
                  method: 'PATCH',
                  body: { status: o.status === 'blocked' ? 'open' : 'blocked' },
                });
                hydrate(res.state);
              },
            }, o.status === 'blocked' ? 'Unblock' : 'Block') : null,
            h('button', {
              type: 'button', class: 'od-btn od-btn-xs',
              onClick: async () => {
                soundFX?.click?.();
                const res = await api(`/api/objectives/${o.id}`, { method: 'DELETE' });
                hydrate(res.state);
              },
            }, '×'))));
      }
    }
    out.push(objList);

    // Cross-Subteam Handoffs section
    const handoffs = store.subteamFilter === 'all'
      ? store.handoffs
      : store.handoffs.filter((x) => x.from_subteam === store.subteamFilter || x.to_subteam === store.subteamFilter);

    const hoHead = h('div', { class: 'od-sec-head' },
      h('strong', null, `Cross-Subteam Handoffs (${handoffs.filter((x) => x.status !== 'done').length} open)`),
      h('button', {
        type: 'button', class: 'od-btn od-btn-xs',
        onClick: () => { soundFX?.click?.(); store.showHandoffForm = !store.showHandoffForm; onStateChange?.(); },
      }, store.showHandoffForm ? 'Close' : '+ Handoff'));
    out.push(hoHead);

    if (store.showHandoffForm) {
      const fromSel = h('select', { class: 'od-select' }, SUBTEAMS.filter((s) => s.key !== 'all').map((s) => h('option', { value: s.key, selected: s.key === 'cad' }, s.label)));
      const toSel = h('select', { class: 'od-select' }, SUBTEAMS.filter((s) => s.key !== 'all').map((s) => h('option', { value: s.key, selected: s.key === 'mech' }, s.label)));
      const hoIn = h('input', { type: 'text', placeholder: 'What needs to hand off? (e.g. Intake DXF rev 4)' });
      const dueIn = h('input', { type: 'text', class: 'od-in-sm', placeholder: 'Due (Thu 4pm)' });
      const hoForm = h('form', { class: 'od-ops-form' },
        fromSel, h('span', { class: 'od-arrow' }, '→'), toSel, hoIn, dueIn,
        h('button', { type: 'submit', class: 'od-btn primary od-btn-sm' }, 'Add'));
      hoForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!hoIn.value.trim()) return;
        const res = await api('/api/handoffs', {
          method: 'POST',
          body: { fromSubteam: fromSel.value, toSubteam: toSel.value, title: hoIn.value.trim(), dueSession: dueIn.value.trim(), owner: userName },
        });
        store.showHandoffForm = false;
        hydrate(res.state);
        showToast?.('Handoff logged');
      });
      out.push(hoForm);
    }

    if (handoffs.length) {
      out.push(h('div', { class: 'od-ops-list' }, handoffs.map((x) => {
        const cls = x.status === 'done' ? 'ok' : x.status === 'acked' ? 'info' : 'warn';
        return h('div', { class: `od-ops-item is-${x.status}` },
          h('div', { class: 'od-ops-item-top' },
            h('span', { class: 'od-code' }, x.id),
            h('span', { class: 'od-subbadge' }, `${subLabel(x.from_subteam)} → ${subLabel(x.to_subteam)}`),
            h('span', { class: `od-tag ${cls}` }, x.status === 'acked' ? 'Acked' : x.status === 'done' ? 'Done' : 'Pending'),
            x.due_session ? h('span', { class: 'od-ops-owner' }, x.due_session) : null),
          h('div', { class: 'od-ops-title' }, x.title),
          h('div', { class: 'od-ops-acts' },
            x.status === 'pending' ? h('button', {
              type: 'button', class: 'od-btn od-btn-xs',
              onClick: async () => { const r = await api(`/api/handoffs/${x.id}`, { method: 'PATCH', body: { status: 'acked' } }); hydrate(r.state); },
            }, 'Ack') : null,
            x.status !== 'done' ? h('button', {
              type: 'button', class: 'od-btn od-btn-xs primary',
              onClick: async () => { const r = await api(`/api/handoffs/${x.id}`, { method: 'PATCH', body: { status: 'done' } }); hydrate(r.state); },
            }, 'Done') : null,
            h('button', {
              type: 'button', class: 'od-btn od-btn-xs',
              onClick: async () => { const r = await api(`/api/handoffs/${x.id}`, { method: 'DELETE' }); hydrate(r.state); },
            }, '×')));
      })));
    }

    // 15-sec Shop Shift Handoff card
    const latestShift = store.shifts[0];
    out.push(h('div', { class: 'od-sec-head' },
      h('strong', null, 'Shop Shift Handoff (15-sec parity)'),
      h('button', {
        type: 'button', class: 'od-btn od-btn-xs',
        onClick: () => { soundFX?.click?.(); store.showShiftForm = !store.showShiftForm; onStateChange?.(); },
      }, store.showShiftForm ? 'Close' : '+ Log Shift')));

    if (store.showShiftForm) {
      const sSub = h('select', { class: 'od-select' }, SUBTEAMS.filter((s) => s.key !== 'all').map((s) => h('option', { value: s.key }, s.label)));
      const sDone = h('input', { type: 'text', placeholder: 'Done: what is finished?' });
      const sHalf = h('input', { type: 'text', placeholder: 'Half-built: what is in progress?' });
      const sHold = h('input', { type: 'text', placeholder: "Don't touch yet: any unsafe/unwired state?" });
      const sForm = h('form', { class: 'od-shift-form' },
        h('div', { class: 'od-ops-form' }, sSub, sDone),
        sHalf,
        sHold,
        h('div', { class: 'od-actions' },
          h('button', { type: 'submit', class: 'od-btn primary od-btn-sm' }, 'Save Shift Handoff')));
      sForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!sDone.value.trim() && !sHalf.value.trim() && !sHold.value.trim()) return;
        const r = await api('/api/shifts', {
          method: 'POST',
          body: {
            subteam: sSub.value,
            doneText: sDone.value.trim(),
            halfText: sHalf.value.trim(),
            holdText: sHold.value.trim(),
            author: userName,
            pushToZoom: store.config.autoPushZoom,
          },
        });
        store.showShiftForm = false;
        hydrate(r.state);
        showToast?.('Shift handoff saved');
      });
      out.push(sForm);
    }

    if (latestShift) {
      out.push(h('div', { class: 'od-shift-card' },
        h('div', { class: 'od-ops-item-top' },
          h('span', { class: 'od-subbadge' }, subLabel(latestShift.subteam)),
          h('span', { class: 'od-ops-owner' }, `${latestShift.author || 'Shop'} · ${shortDate(latestShift.created_at)} ${shortTime(latestShift.created_at)}`)),
        h('div', { class: 'od-shift-lines' },
          h('div', null, h('b', null, 'Done: '), latestShift.done_text || '—'),
          h('div', null, h('b', null, 'Half-built: '), latestShift.half_text || '—'),
          h('div', { class: 'is-warn' }, h('b', null, "Don't touch yet: "), latestShift.hold_text || 'None'))));
    }

    // Pending Part Requests (/tko need)
    if (store.needs.length) {
      out.push(h('div', { class: 'od-sec-head' },
        h('strong', null, `Part Requests from Chat (${store.needs.filter((n) => n.status !== 'arrived').length} pending)`)));
      out.push(h('div', { class: 'od-ops-list' }, store.needs.slice(0, 6).map((n) => h('div', { class: `od-ops-item is-${n.status === 'arrived' ? 'done' : 'open'}` },
        h('div', { class: 'od-ops-item-top' },
          h('span', { class: 'od-code' }, n.id),
          h('span', { class: `od-tag ${n.status === 'arrived' ? 'ok' : 'warn'}` }, n.status === 'arrived' ? 'Arrived' : 'Requested'),
          h('span', { class: 'od-ops-owner' }, n.requested_by || 'Team'),
          n.slot_ref ? h('button', { type: 'button', class: 'od-code od-code-btn', onClick: () => onFocusSlot?.(n.slot_ref) }, n.slot_ref) : null),
        h('div', { class: 'od-ops-title' }, `${n.qty} × ${n.part}`),
        h('div', { class: 'od-ops-acts' },
          n.status !== 'arrived' ? h('button', {
            type: 'button', class: 'od-btn od-btn-xs primary',
            onClick: async () => { const r = await api(`/api/needs/${n.id}`, { method: 'PATCH', body: { status: 'arrived' } }); hydrate(r.state); showToast?.('Marked arrived'); },
          }, 'Mark Arrived') : null,
          h('button', {
            type: 'button', class: 'od-btn od-btn-xs',
            onClick: async () => { const r = await api(`/api/needs/${n.id}`, { method: 'DELETE' }); hydrate(r.state); },
          }, '×'))))));
    }

    return out;
  }

  function renderChatTab() {
    const out = [];

    // Channel + user bar
    const chanSel = h('select', { class: 'od-select', 'aria-label': 'Simulated Zoom channel' },
      CHANNELS.map((c) => h('option', { value: c, selected: store.channel === c }, c)));
    chanSel.addEventListener('change', () => { store.channel = chanSel.value; onStateChange?.(); });

    const userIn = h('input', {
      type: 'text', class: 'od-in-sm', value: userName, placeholder: 'Your name', 'aria-label': 'Sender name', maxlength: '24',
    });
    userIn.addEventListener('change', () => {
      userName = userIn.value.trim() || 'Ben';
      try { localStorage.setItem(USER_KEY, userName); } catch {}
    });

    out.push(h('div', { class: 'od-chat-bar' },
      h('span', { class: 'od-chat-badge' }, 'Zoom Team Chat'),
      chanSel,
      h('span', { class: 'od-chat-as' }, 'as'),
      userIn,
      store.config.incomingWebhookConfigured ? h('button', {
        type: 'button', class: 'od-btn od-btn-xs primary',
        onClick: async () => {
          soundFX?.click?.();
          try {
            const res = await api('/api/zoom/push', { method: 'POST', body: { command: '/tko recap', userName } });
            hydrate(res.state);
            showToast?.('Pushed Recap to real Zoom!');
          } catch (err) { showToast?.(err.message); }
        },
      }, 'Push Recap → Zoom') : null));

    // Quick-tap slash command chips
    out.push(h('div', { class: 'od-quick-chips' },
      QUICK_COMMANDS.map((q) => h('button', {
        type: 'button', class: 'od-qchip', disabled: store.busy,
        onClick: () => { soundFX?.click?.(); runCommand(q.cmd); },
      }, q.label))));

    // Chat stream
    const stream = h('div', { class: 'od-chat-stream' });
    if (!store.chatLog.length) {
      stream.append(h('div', { class: 'od-empty' }, 'Click any command above or type /tko help below — this hits the live Cloudflare Worker Zoom Bot engine + D1 database.'));
    } else {
      for (const entry of store.chatLog.slice(-14)) {
        stream.append(h('div', { class: 'od-chat-msg is-user' },
          h('div', { class: 'od-chat-meta' },
            h('strong', null, entry.userName || 'Team'),
            h('span', null, `${entry.channel} · ${shortTime(entry.createdAt)}`),
            entry.source === 'zoom' ? h('span', { class: 'od-tag ok' }, 'Real Zoom') : null),
          h('code', { class: 'od-chat-cmd' }, entry.commandText)));
        if (entry.card) {
          stream.append(h('div', { class: 'od-chat-msg is-bot' },
            h('div', { class: 'od-chat-meta' },
              h('strong', null, 'TKO 1351 Bot'),
              h('span', null, 'Zoom Chatbot Card')),
            renderZoomCard(entry.card)));
        }
      }
    }
    out.push(stream);
    requestAnimationFrame(() => { stream.scrollTop = stream.scrollHeight; });

    // Input form
    const cmdIn = h('input', {
      type: 'text',
      placeholder: 'Type /tko brief, /tko stock M3, /tko goal cad ..., /tko bat ...',
      'aria-label': 'Zoom Team Chat command',
    });
    const sendBtn = h('button', { type: 'submit', class: 'od-btn primary od-btn-sm', disabled: store.busy }, store.busy ? '…' : 'Send');
    const chatForm = h('form', { class: 'od-add' }, cmdIn, sendBtn);
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = cmdIn.value.trim();
      if (!val) return;
      cmdIn.value = '';
      soundFX?.click?.();
      runCommand(val);
    });
    out.push(chatForm);

    return out;
  }

  function renderDecisionsTab() {
    const out = [];

    const copyBinder = () => {
      const lines = [
        '# TKO 1351 — Engineering Decision Log (Pit Binder)',
        '',
        '| Date | ID | Subteam | Decision | Why / Tradeoff | By |',
        '| :--- | :--- | :--- | :--- | :--- | :--- |',
        ...store.decisions.map((d) =>
          `| ${shortDate(d.created_at)} | ${d.id} | ${subLabel(d.subteam)} | ${d.statement.replace(/\|/g, '/')} | ${(d.rationale || '—').replace(/\|/g, '/')} | ${d.decided_by || 'Team'} |`
        ),
      ];
      copyText(lines.join('\n'), 'Pit Binder Markdown copied');
    };

    out.push(h('div', { class: 'od-sec-head' },
      h('strong', null, `Engineering Decision Log (${store.decisions.length})`),
      h('button', { type: 'button', class: 'od-btn od-btn-xs primary', onClick: copyBinder }, 'Copy Pit Binder MD')));

    const subSel = h('select', { class: 'od-select' }, SUBTEAMS.filter((s) => s.key !== 'all').map((s) => h('option', { value: s.key }, s.label)));
    const decIn = h('input', { type: 'text', placeholder: 'Decision (e.g. Switched to 2" flex wheels)' });
    const whyIn = h('input', { type: 'text', placeholder: 'Why / test tradeoff (for judges & rookies)' });
    const decForm = h('form', { class: 'od-shift-form' },
      h('div', { class: 'od-ops-form' }, subSel, decIn),
      h('div', { class: 'od-ops-form' }, whyIn, h('button', { type: 'submit', class: 'od-btn primary od-btn-sm' }, '+ Lock Decision')));
    decForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!decIn.value.trim()) return;
      const r = await api('/api/decisions', {
        method: 'POST',
        body: { subteam: subSel.value, statement: decIn.value.trim(), rationale: whyIn.value.trim(), decidedBy: userName },
      });
      decIn.value = '';
      whyIn.value = '';
      hydrate(r.state);
      showToast?.('Decision locked');
    });
    out.push(decForm);

    if (!store.decisions.length) {
      out.push(h('div', { class: 'od-empty' }, 'No decisions logged yet. Use /tko decide in Zoom Chat or add one above.'));
    } else {
      out.push(h('div', { class: 'od-ops-list' }, store.decisions.map((d) => h('div', { class: 'od-ops-item' },
        h('div', { class: 'od-ops-item-top' },
          h('span', { class: 'od-code' }, d.id),
          h('span', { class: 'od-subbadge' }, subLabel(d.subteam)),
          h('span', { class: 'od-ops-owner' }, `${d.decided_by || 'Team'} · ${shortDate(d.created_at)}`)),
        h('div', { class: 'od-ops-title' }, d.statement),
        d.rationale ? h('div', { class: 'od-ops-why' }, `Why: ${d.rationale}`) : null,
        h('div', { class: 'od-ops-acts' },
          h('button', {
            type: 'button', class: 'od-btn od-btn-xs',
            onClick: async () => { const r = await api(`/api/decisions/${d.id}`, { method: 'DELETE' }); hydrate(r.state); },
          }, '×'))))));
    }

    return out;
  }

  function renderSetupTab() {
    const out = [];
    const botUrl = store.health?.botEndpointUrl || (apiBase ? `${apiBase}/zoom/bot` : 'Not set');
    const authUrl = store.health?.oauthRedirectUrl || (apiBase ? `${apiBase}/zoom/authorize` : 'Not set');

    // Live server status card
    out.push(h('div', { class: `od-sheet-step${store.connected ? ' is-live' : ''}` },
      h('div', { class: 'od-sheet-step-head' },
        h('span', { class: 'od-step-num' }, '✓'),
        h('strong', null, store.connected ? 'Live Zoom Bot Server Online' : 'Connect Bot Server'),
        h('span', { class: `od-tag ${store.connected ? 'ok' : 'warn'}` },
          store.health?.zoomBotReady ? 'Full Zoom Bot Live'
            : store.config.incomingWebhookConfigured ? 'Incoming Webhook Live'
              : store.connected ? 'Sandbox Ready' : 'Offline')),
      h('div', { class: 'od-copy-row' },
        h('span', { class: 'k' }, 'Bot Endpoint URL'),
        h('code', null, botUrl),
        h('button', { type: 'button', class: 'od-btn od-btn-xs', onClick: () => copyText(botUrl, 'Bot Endpoint URL copied') }, 'Copy')),
      h('div', { class: 'od-copy-row' },
        h('span', { class: 'k' }, 'OAuth Redirect URL'),
        h('code', null, authUrl),
        h('button', { type: 'button', class: 'od-btn od-btn-xs', onClick: () => copyText(authUrl, 'OAuth Redirect URL copied') }, 'Copy'))));

    // Path A: 2-Minute Instant Zoom Incoming Webhook
    const whUrlIn = h('input', { type: 'url', placeholder: 'https://integrations.zoom.us/chat/webhooks/incomingwebhook/...' });
    const whTokIn = h('input', { type: 'password', placeholder: 'Verification token from /inc connect' });
    const whForm = h('form', { class: 'od-shift-form' },
      whUrlIn,
      h('div', { class: 'od-ops-form' },
        whTokIn,
        h('button', { type: 'submit', class: 'od-btn primary od-btn-sm' }, 'Save Webhook')));
    whForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!whUrlIn.value.trim()) return;
      try {
        const res = await api('/api/zoom/incoming-webhook', {
          method: 'POST',
          body: { url: whUrlIn.value.trim(), token: whTokIn.value.trim(), autoPushZoom: true },
        });
        whUrlIn.value = '';
        whTokIn.value = '';
        hydrate({ ...res.state, health: res.health });
        showToast?.('Zoom Incoming Webhook saved');
      } catch (err) { showToast?.(err.message); }
    });

    out.push(h('div', { class: 'od-sheet-step' },
      h('div', { class: 'od-sheet-step-head' },
        h('span', { class: 'od-step-num' }, 'A'),
        h('strong', null, '2-Minute Live Test — Zoom Incoming Webhook'),
        h('span', { class: 'od-step-pill' }, 'No custom app needed')),
      h('div', { class: 'od-sheet-checks' },
        h('div', null, '1. Add Zoom\'s official ', h('b', null, 'Incoming Webhook'), ' app from ', h('a', { href: 'https://marketplace.zoom.us/', target: '_blank', rel: 'noopener', class: 'od-inline-link' }, 'marketplace.zoom.us')),
        h('div', null, '2. In your TKO Zoom Team Chat channel, type ', h('code', null, '/inc connect TKO-Ops')),
        h('div', null, '3. Paste the Endpoint URL + Verification Token Zoom DMs you below:')),
      whForm,
      store.config.incomingWebhookConfigured ? h('div', { class: 'od-actions' },
        h('button', {
          type: 'button', class: 'od-btn primary od-btn-sm',
          onClick: async () => {
            try {
              const res = await api('/api/zoom/push', { method: 'POST', body: { command: '/tko brief', userName } });
              hydrate(res.state);
              showToast?.('Sent Brief to Zoom channel!');
            } catch (err) { showToast?.(err.message); }
          },
        }, 'Send Test Brief to Zoom'),
        h('button', {
          type: 'button', class: 'od-btn danger od-btn-sm',
          onClick: async () => {
            const res = await api('/api/zoom/incoming-webhook', { method: 'POST', body: { clear: true } });
            hydrate({ ...res.state, health: res.health });
            showToast?.('Incoming webhook removed');
          },
        }, 'Remove Webhook')) : null));

    // Path B: Full Bidirectional /tko Slash-Command Bot
    const secretCmds = [
      'cd tko1351-inventory/worker',
      'npx wrangler secret put ZOOM_SECRET_TOKEN',
      'npx wrangler secret put ZOOM_CLIENT_ID',
      'npx wrangler secret put ZOOM_CLIENT_SECRET',
      'npx wrangler secret put ZOOM_BOT_JID',
    ].join('\n');

    out.push(h('div', { class: 'od-sheet-step' },
      h('div', { class: 'od-sheet-step-head' },
        h('span', { class: 'od-step-num' }, 'B'),
        h('strong', null, 'Full Interactive /tko Bot — Zoom General App'),
        h('span', { class: 'od-step-pill' }, 'Private internal install')),
      h('div', { class: 'od-sheet-checks' },
        h('div', null, '1. Open ', h('a', { href: 'https://marketplace.zoom.us/develop/create', target: '_blank', rel: 'noopener', class: 'od-inline-link' }, 'Zoom Marketplace → Build App'), ' → choose ', h('b', null, 'General App'), '.'),
        h('div', null, '2. Under ', h('b', null, 'Basic Information'), ', paste the ', h('b', null, 'OAuth Redirect URL'), ' above.'),
        h('div', null, '3. Under ', h('b', null, 'Features → Surface'), ', enable ', h('b', null, 'Team Chat'), ', toggle ', h('b', null, 'Team Chat Subscription'), ', set command to ', h('code', null, '/tko'), ', and paste the ', h('b', null, 'Bot Endpoint URL'), ' above.'),
        h('div', null, '4. Under ', h('b', null, 'Features → Access'), ', add your Secret Token & Bot credentials to Cloudflare Workers:')),
      h('pre', { class: 'od-code-block' }, secretCmds),
      h('div', { class: 'od-actions' },
        h('button', { type: 'button', class: 'od-btn od-btn-sm', onClick: () => copyText(secretCmds, 'Wrangler commands copied') }, 'Copy Wrangler Commands'),
        h('button', {
          type: 'button', class: 'od-btn od-btn-sm',
          onClick: () => { soundFX?.click?.(); refresh(); showToast?.('Re-checked worker'); },
        }, 'Re-check Status')),
      h('p', { class: 'od-sheet-desc' }, '5. Click ', h('b', null, 'Local Test → Install'), ' inside Zoom Marketplace — no public review needed for your own TKO account! Then type ', h('code', null, '/tko help'), ' in Zoom Team Chat.')));

    // Worker URL override + Clear demo data
    const apiIn = h('input', { type: 'url', value: apiBase, placeholder: 'https://tko1351-zoom-bot....workers.dev' });
    const apiForm = h('form', { class: 'od-add' },
      apiIn,
      h('button', { type: 'submit', class: 'od-btn od-btn-sm' }, 'Use Server'));
    apiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      apiBase = apiIn.value.trim().replace(/\/+$/, '');
      try { localStorage.setItem(STORAGE_KEY, apiBase); } catch {}
      refresh();
      showToast?.('Bot server updated');
    });

    out.push(h('div', { class: 'od-sheet-step' },
      h('div', { class: 'od-sheet-step-head' },
        h('strong', null, 'Advanced / Season Reset')),
      apiForm,
      h('div', { class: 'od-actions' },
        h('button', {
          type: 'button', class: 'od-btn danger od-btn-sm',
          onClick: async () => {
            if (!confirm('Clear all current objectives, handoffs, decisions, and chat logs on the server?')) return;
            const res = await api('/api/clear-board', { method: 'POST' });
            hydrate(res.state);
            showToast?.('Board cleared for fresh season');
          },
        }, 'Clear Demo Data'))));

    return out;
  }

  function renderScreen({ onBack } = {}) {
    const sum = getSummary();
    const statusLabel = store.health?.zoomBotReady
      ? 'Zoom Bot Live'
      : store.config.incomingWebhookConfigured
        ? 'Zoom Push Live'
        : store.connected
          ? 'Worker Live'
          : 'Offline';

    const tabs = [
      { key: 'board', label: `Ops Board${sum.openObjs ? ` (${sum.openObjs})` : ''}` },
      { key: 'chat', label: 'Zoom Chat' },
      { key: 'decisions', label: `Decisions${store.decisions.length ? ` (${store.decisions.length})` : ''}` },
      { key: 'setup', label: 'Connect Zoom' },
    ];

    const out = [
      h('div', { class: 'od-bar' },
        h('button', {
          type: 'button', class: 'od-back',
          onClick: () => { soundFX?.click?.(); onBack?.(); },
        }, h('span', { style: { display: 'inline-flex' }, html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>' }), 'Home'),
        h('span', { class: 'od-bar-title grow' }, 'Team Ops & Zoom Bot'),
        h('span', { class: `od-tag ${store.connected ? 'ok' : 'warn'}` }, statusLabel)),
      h('div', { class: 'od-ops-tabs', role: 'tablist' },
        tabs.map((t) => h('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': String(store.tab === t.key),
          class: `od-ops-tab${store.tab === t.key ? ' on' : ''}`,
          onClick: () => { soundFX?.click?.(); store.tab = t.key; onStateChange?.(); },
        }, t.label))),
    ];

    if (store.error) {
      out.push(h('div', { class: 'od-sheet-err' }, store.error));
    }

    if (store.tab === 'board') out.push(...renderBoardTab());
    else if (store.tab === 'chat') out.push(...renderChatTab());
    else if (store.tab === 'decisions') out.push(...renderDecisionsTab());
    else out.push(...renderSetupTab());

    return out;
  }

  // Initial background fetch + gentle 20s poll so Zoom Chat updates appear live in the 3D shop room
  if (apiBase) {
    refresh({ silent: true });
    setInterval(() => {
      if (document.visibilityState === 'visible') refresh({ silent: true });
    }, 20000);
  }

  return {
    store,
    refresh,
    runCommand,
    runAction,
    syncSlotOverride,
    getSummary,
    setTab(tab) { store.tab = tab; onStateChange?.(); },
    renderScreen,
  };
}
