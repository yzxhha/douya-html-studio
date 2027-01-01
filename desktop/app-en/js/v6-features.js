/* ===================================================================
   Douya HTML Studio · v6.0.0 editor enhancements
   multi-select, grouping, align and distribute, layer drag, history, rulers and guides, zoom,
   my themes, draft snapshots, multi-page site, site ZIP, pre-export self-check, publishing guide,
   module categories, image paste, keyboard shortcuts
   =================================================================== */
'use strict';

/* ---------- helpers ---------- */
function v6Id(prefix) { return (prefix || 'v6') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function v6Sel(ids) {
  return (ids || []).map(function (id) { return findEl(id); }).filter(Boolean);
}
function v6Clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function v6Pad(n) { return (n < 10 ? '0' : '') + n; }
function v6Time(ts) {
  var d = new Date(ts);
  return v6Pad(d.getHours()) + ':' + v6Pad(d.getMinutes()) + ':' + v6Pad(d.getSeconds());
}

/* 1. Multi-select / grouping / align and distribute */
V6.selectMany = function (ids, quiet) {
  var list = (ids || []).filter(function (id) { return findEl(id); });
  state.selectedIds = list;
  state.selectedId = list.length ? list[list.length - 1] : null;
  if (!list.length) state.selectedId = null;
  V6.paintRings();
  updateSelectionUI();
  buildPanel();
  refreshLayers();
  updateStatus();
  if (!quiet && list.length) toast('Selected ' + list.length + ' elements');
};

V6.toggleSelect = function (id) {
  var ids = (state.selectedIds || []).slice();
  var i = ids.indexOf(id);
  if (i >= 0) ids.splice(i, 1);
  else ids.push(id);
  V6.selectMany(ids, true);
};

/* Element ids in the same group */
function groupIds(group) {
  return state.project.elements.filter(function (e) { return e.group === group; }).map(function (e) { return e.id; });
}

V6.clearRings = function () {
  var box = document.getElementById('v6Rings');
  if (box) box.innerHTML = '';
};
V6.paintRings = function () {
  var page = $('#page');
  if (!page) return;
  var ids = state.selectedIds || [];
  var box = document.getElementById('v6Rings');
  if (!box) {
    box = document.createElement('div');
    box.id = 'v6Rings';
    box.className = 'v6-rings';
    page.appendChild(box);
  }
  box.innerHTML = '';
  if (state.previewing || ids.length < 2) return;
  ids.forEach(function (id) {
    var el = findEl(id);
    if (!el || el.hidden) return;
    var r = document.createElement('div');
    r.className = 'v6-ring';
    r.style.left = el.x + 'px';
    r.style.top = el.y + 'px';
    r.style.width = el.w + 'px';
    r.style.height = el.h + 'px';
    box.appendChild(r);
  });
};

/* Marquee select */
function startMarquee(e) {
  var page = $('#page');
  var pr = page.getBoundingClientRect();
  var x0 = (e.clientX - pr.left) / state.zoom;
  var y0 = (e.clientY - pr.top) / state.zoom;
  var box = document.createElement('div');
  box.className = 'v6-marquee';
  page.appendChild(box);
  var moved = false;
  function move(ev) {
    var x1 = (ev.clientX - pr.left) / state.zoom;
    var y1 = (ev.clientY - pr.top) / state.zoom;
    var l = Math.min(x0, x1), t = Math.min(y0, y1);
    var w = Math.abs(x1 - x0), h = Math.abs(y1 - y0);
    if (w > 3 || h > 3) moved = true;
    box.style.left = l + 'px'; box.style.top = t + 'px';
    box.style.width = w + 'px'; box.style.height = h + 'px';
  }
  function up(ev) {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    var x1 = (ev.clientX - pr.left) / state.zoom;
    var y1 = (ev.clientY - pr.top) / state.zoom;
    var l = Math.min(x0, x1), t = Math.min(y0, y1), r = Math.max(x0, x1), b = Math.max(y0, y1);
    box.remove();
    if (!moved) { select(null); return; }
    var ids = state.project.elements.filter(function (el) {
      if (el.hidden) return false;
      return el.x + el.w > l && el.x < r && el.y + el.h > t && el.y < b;
    }).map(function (el) { return el.id; });
    if (!ids.length) { select(null); return; }
    V6.selectMany(ids, true);
    toast('Marquee selected ' + ids.length + ' elements');
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

/* Drag the whole group */
function startMultiMove(e) {
  var list = v6Sel(state.selectedIds).filter(function (el) { return !el.locked; });
  if (!list.length) return;
  var sx = e.clientX, sy = e.clientY;
  var origin = list.map(function (el) { return { el: el, x: el.x, y: el.y }; });
  var W = state.project.page.width;
  var moved = false;
  pushHistory('multi-move');
  function move(ev) {
    var dx = (ev.clientX - sx) / state.zoom;
    var dy = (ev.clientY - sy) / state.zoom;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) moved = true;
    if (state.grid && !ev.altKey) {
      var step = state.gridStep || 8;
      dx = Math.round(dx / step) * step;
      dy = Math.round(dy / step) * step;
    }
    origin.forEach(function (o) {
      var nx = v6Clamp(Math.round(o.x + dx), 0, Math.max(0, W - o.el.w));
      var ny = Math.max(0, Math.round(o.y + dy));
      o.el.x = nx; o.el.y = ny;
      var node = pageNode(o.el.id);
      if (node) { node.style.left = nx + 'px'; node.style.top = ny + 'px'; }
    });
    V6.paintRings();
    updateSelectionUI();
    var page = $('#page');
    page.style.height = pageHeight() + 'px';
    applyZoom();
  }
  function up() {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    if (moved) { save(); updateStatus(); } else { hist.undo.pop(); updateHistoryButtons(); }
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

/* Align and distribute (applies to the current multi-selection) */
V6.alignSelection = function (how) {
  var list = v6Sel(state.selectedIds).filter(function (el) { return !el.locked; });
  if (list.length < 2) return;
  var W = state.project.page.width;
  pushHistory('multi-align');
  if (how === 'left') { var l = Math.min.apply(null, list.map(function (e) { return e.x; })); list.forEach(function (e) { e.x = l; }); }
  if (how === 'hCenter') { var c = Math.round(list[0].x + list[0].w / 2); list.forEach(function (e) { e.x = Math.round(c - e.w / 2); }); }
  if (how === 'right') { var r = Math.max.apply(null, list.map(function (e) { return e.x + e.w; })); list.forEach(function (e) { e.x = r - e.w; }); }
  if (how === 'top') { var t = Math.min.apply(null, list.map(function (e) { return e.y; })); list.forEach(function (e) { e.y = t; }); }
  if (how === 'vCenter') { var m = Math.round(list[0].y + list[0].h / 2); list.forEach(function (e) { e.y = Math.round(m - e.h / 2); }); }
  if (how === 'bottom') { var b = Math.max.apply(null, list.map(function (e) { return e.y + e.h; })); list.forEach(function (e) { e.y = b - e.h; }); }
  if (how === 'spreadX') {
    var sorted = list.slice().sort(function (a, b2) { return a.x - b2.x; });
    var first = sorted[0], last = sorted[sorted.length - 1];
    var span = (last.x + last.w) - first.x;
    var totalW = sorted.reduce(function (s, e) { return s + e.w; }, 0);
    var gap = Math.max(0, (span - totalW) / (sorted.length - 1));
    var cur = first.x;
    sorted.forEach(function (e) { e.x = Math.round(cur); cur += e.w + gap; });
  }
  if (how === 'spreadY') {
    var sy = list.slice().sort(function (a, b2) { return a.y - b2.y; });
    var f2 = sy[0], l2 = sy[sy.length - 1];
    var spanY = (l2.y + l2.h) - f2.y;
    var totalH = sy.reduce(function (s, e) { return s + e.h; }, 0);
    var gapY = Math.max(0, (spanY - totalH) / (sy.length - 1));
    var cy = f2.y;
    sy.forEach(function (e) { e.y = Math.round(cy); cy += e.h + gapY; });
  }
  if (how === 'pageCenterX') {
    var t2 = list.slice().sort(function (a, b2) { return a.x - b2.x; });
    var left = t2[0].x, right = t2[t2.length - 1].x + t2[t2.length - 1].w;
    var shift = Math.round(W / 2 - (left + right) / 2);
    list.forEach(function (e) { e.x = v6Clamp(e.x + shift, 0, W - e.w); });
  }
  list.forEach(function (el) { refreshElement(el); });
  V6.paintRings();
  updateSelectionUI();
  save();
};

V6.groupSelection = function (ungroup) {
  var list = v6Sel(state.selectedIds);
  if (list.length < 2 && !ungroup) { toast('Select a few elements with Shift first'); return; }
  pushHistory('group');
  if (ungroup) {
    list.forEach(function (e) { delete e.group; });
    toast('Group removed');
  } else {
    var g = v6Id('grp');
    list.forEach(function (e) { e.group = g; });
    toast('Grouped ' + list.length + '  elements — click any one of them to select the whole group');
  }
  refreshLayers();
  buildPanel();
  save();
};

V6.deleteSelection = function () {
  var ids = state.selectedIds || [];
  if (!ids.length) return;
  pushHistory();
  state.project.elements = state.project.elements.filter(function (e) { return ids.indexOf(e.id) < 0; });
  state.selectedIds = [];
  state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save();
  toast(ids.length > 1 ? 'Deleted ' + ids.length + ' elements' : 'Deleted');
};

V6.copySelection = function () {
  var list = v6Sel(state.selectedIds.length ? state.selectedIds : [state.selectedId]);
  if (!list.length) return;
  V6._clip = JSON.parse(JSON.stringify(list));
  toast(list.length > 1 ? 'Copied ' + list.length + ' elements' : 'Element copied');
};
V6.pasteSelection = function () {
  if (!V6._clip || !V6._clip.length) return;
  pushHistory();
  var newIds = [];
  var groupMap = {};
  V6._clip.forEach(function (src) {
    var copy = JSON.parse(JSON.stringify(src));
    copy.id = uid();
    copy.x = v6Clamp(copy.x + 28, 0, state.project.page.width - copy.w);
    copy.y = copy.y + 28;
    copy.z = maxZ() + 1;
    if (copy.group) {
      if (!groupMap[copy.group]) groupMap[copy.group] = v6Id('grp');
      copy.group = groupMap[copy.group];
    }
    state.project.elements.push(copy);
    newIds.push(copy.id);
  });
  V6._clip = JSON.parse(JSON.stringify(v6Sel(newIds)));
  renderPage();
  V6.selectMany(newIds, true);
  save();
  toast('Pasted');
};

/* Right-hand panel while multi-selecting */
V6.multiPanel = function () {
  var frag = document.createDocumentFragment();
  var n = (state.selectedIds || []).length;
  var head = mk('div', 'panel-head');
  head.innerHTML = '<span class="ph-ico">' + svgIcon('layers', 16) + '</span><span class="ph-title">Selected ' + n + '  elements</span>';
  frag.appendChild(head);
  var body = mk('div', 'pbody');
  frag.appendChild(body);

  var alignField = mk('div', 'field mini-grid');
  [
    { i: 'alignLeft', h: 'left', t: 'Align left' }, { i: 'alignCenterX', h: 'hCenter', t: 'Align horizontal center' }, { i: 'alignRight', h: 'right', t: 'Align right' },
    { i: 'alignTop', h: 'top', t: 'Align top' }, { i: 'alignCenterY', h: 'vCenter', t: 'Align vertical center' }, { i: 'alignBottom', h: 'bottom', t: 'Align bottom' }
  ].forEach(function (b) {
    var btn = mk('button', 'btn-sm btn-ico', svgIcon(b.i, 16));
    btn.type = 'button'; btn.title = b.t;
    btn.addEventListener('click', function () { V6.alignSelection(b.h); });
    alignField.appendChild(btn);
  });
  var alignRow = mk('div', 'row');
  alignRow.appendChild(mk('label', null, 'Align'));
  alignRow.appendChild(alignField);

  var distRow = mk('div', 'row');
  distRow.appendChild(mk('label', null, 'Distribute'));
  var distField = mk('div', 'field btn-row');
  [
    { label: 'Space horizontally', h: 'spreadX' }, { label: 'Space vertically', h: 'spreadY' }, { label: 'Center on page', h: 'pageCenterX' }
  ].forEach(function (b) {
    var btn = mk('button', 'btn-sm', b.label);
    btn.type = 'button';
    btn.addEventListener('click', function () { V6.alignSelection(b.h); });
    distField.appendChild(btn);
  });
  distRow.appendChild(distField);

  body.appendChild(groupBox('Align and distribute', [
    alignRow, distRow,
    mk('p', 'hint', 'Hold Shift and click an element to add or remove it, or drag a box on empty space to marquee-select.')
  ]));

  body.appendChild(groupBox('Grouping', [
    ctlButtons([
      { label: 'Group (Ctrl+G)', wide: true, onClick: function () { V6.groupSelection(false); } },
      { label: 'Ungroup (Ctrl+Shift+G)', wide: true, onClick: function () { V6.groupSelection(true); } }
    ]),
    mk('p', 'hint', 'Once elements are grouped, clicking any one of them selects the whole group, so they move together.')
  ]));

  body.appendChild(groupBox('Actions', [
    ctlButtons([
      { label: 'Duplicate (Ctrl+D)', wide: true, onClick: function () { V6.copySelection(); V6.pasteSelection(); } },
      { label: 'Delete these elements', danger: true, wide: true, onClick: function () { V6.deleteSelection(); } }
    ])
  ]));
  return frag;
};

/* 2. Pointer handling: Shift multi-select, group drag, marquee */
var corePointerDown = window.onPagePointerDown;
window.onPagePointerDown = function (e) {
  if (state.previewing || e.button !== 0) return;
  var handle = e.target.closest && e.target.closest('.sel-handle');
  if (handle) return corePointerDown(e);
  var node = e.target.closest && e.target.closest('.da-el');
  if (node) {
    var el = findEl(node.getAttribute('data-id'));
    if (!el) return corePointerDown(e);
    if (e.shiftKey) {
      e.preventDefault();
      e.stopPropagation();
      V6.toggleSelect(el.id);
      return;
    }
    if (el.group && (state.selectedIds || []).indexOf(el.id) < 0) {
      e.preventDefault();
      V6.selectMany(groupIds(el.group), true);
      if (!el.locked) startMultiMove(e);
      return;
    }
    if ((state.selectedIds || []).length > 1 && state.selectedIds.indexOf(el.id) >= 0) {
      e.preventDefault();
      startMultiMove(e);
      return;
    }
    return corePointerDown(e);
  }
  if (e.pointerType === 'mouse' || !e.pointerType) { startMarquee(e); return; }
  corePointerDown(e);
};

/* 3. Layer list: multi-select highlight, grouped indent, drag to reorder */
V6.afterLayers = function (list) {
  var ids = state.selectedIds || [];
  var items = Array.prototype.slice.call(list.querySelectorAll('.layer-item'));
  items.forEach(function (item, i) {
    var kids = item.querySelectorAll('.li-ico');
    var nameEl = item.querySelector('.li-name');
    /* Map list position back to elements (the list is sorted by z, highest first) */
    var els = state.project.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
    var el = els[i];
    if (!el) return;
    if (ids.indexOf(el.id) >= 0 && ids.length > 1) item.classList.add('multi');
    if (el.group) item.classList.add('grouped');
    /* Drag to reorder */
    item.draggable = true;
    item.addEventListener('dragstart', function (ev) {
      ev.dataTransfer.setData('text/plain', 'layer:' + el.id);
      ev.dataTransfer.effectAllowed = 'move';
      item.classList.add('dragging');
    });
    item.addEventListener('dragend', function () { item.classList.remove('dragging'); });
    item.addEventListener('dragover', function (ev) {
      ev.preventDefault();
      item.classList.add('drop-on');
    });
    item.addEventListener('dragleave', function () { item.classList.remove('drop-on'); });
    item.addEventListener('drop', function (ev) {
      ev.preventDefault();
      item.classList.remove('drop-on');
      var data = ev.dataTransfer.getData('text/plain') || '';
      if (data.indexOf('layer:') !== 0) return;
      var srcId = data.slice(6);
      if (srcId === el.id) return;
      var src = findEl(srcId);
      if (!src) return;
      pushHistory('layer-reorder');
      /* Drop onto the target slot: insert the source there and renumber z in order */
      var sorted = state.project.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
      var from = sorted.indexOf(src), to = sorted.indexOf(el);
      if (from < 0 || to < 0) return;
      sorted.splice(from, 1);
      sorted.splice(to, 0, src);
      var total = sorted.length;
      sorted.forEach(function (e2, idx) { e2.z = total - idx; });
      renderPage(); refreshLayers(); save();
      toast('Layer order updated');
    });
  });
};

/* 4. History steps (named, one click to jump back) */
function historyLabel(tag) {
  var t = String(tag || '');
  if (!t) return 'Edit';
  if (t.indexOf('move-') === 0 || t === 'multi-move') return 'Move element';
  if (t.indexOf('resize-') === 0) return 'Resize';
  if (t.indexOf('prop-') === 0) return 'Change style';
  if (t.indexOf('anim-') === 0) return 'Change animation';
  if (t.indexOf('pos-') === 0) return 'Change position and size';
  if (t.indexOf('align-') === 0 || t === 'multi-align') return 'Align elements';
  if (t.indexOf('z-') === 0) return 'Reorder layers';
  if (t.indexOf('lock-') === 0) return 'Toggle lock';
  if (t.indexOf('hide-') === 0 || t.indexOf('eye-') === 0) return 'Show or hide';
  if (t.indexOf('img-') === 0) return 'Replace image';
  if (t.indexOf('nudge-') === 0) return 'Nudge position';
  if (t === 'layer-reorder') return 'Layer order';
  if (t === 'group') return 'Group / ungroup';
  if (t.indexOf('page-') === 0) return 'Page action';
  return 'Edit';
}

V6.openHistory = function () {
  openModal(function (body) {
    var steps = hist.undo.slice().reverse();
    if (!steps.length) {
      body.appendChild(mk('p', 'hint', 'No steps to jump back to yet — change something first.'));
      return;
    }
    var list = mk('div', 'v6-history');
    steps.forEach(function (s, i) {
      var realIndex = hist.undo.length - 1 - i;   /* Real index inside the undo array */
      var row = mk('div', 'v6-history-item');
      row.innerHTML = '<span class="t">' + v6Time(s.t) + '</span><span class="n">' + escapeText(historyLabel(s.label)) + '</span>';
      var btn = mk('button', 'btn-sm', 'Jump back to this step');
      btn.type = 'button';
      btn.addEventListener('click', function () { jumpHistory(realIndex); });
      row.appendChild(btn);
      list.appendChild(row);
    });
    body.appendChild(mk('p', 'hint', 'Newest on top. Jumping back undoes everything after that step, and Ctrl+Y brings it back.'));
    body.appendChild(list);
    body.appendChild(mk('p', 'hint', 'The last 30 steps are kept.'));
  }, { title: 'History', width: 'min(560px,92vw)' });
};

function jumpHistory(index) {
  var target = index + 1;   /* Jump back to before this step: keep it, undo everything after it */
  var guard = 0;
  while (hist.undo.length > target && guard < 40) { undo(); guard++; }
  closeModal();
  V6.selectMany((state.selectedIds || []).filter(function (id) { return !!findEl(id); }), true);
  toast('Jumped back to that step');
}
V6.onHistoryChange = function () {
  if (state.project) V6.ensurePages(state.project);
  var host = $('#v6HistBadge');
  if (host) host.textContent = hist.undo.length;
};

/* 5. Rulers and guides */
function ensureGuides() {
  var p = state.project.page;
  if (!Array.isArray(p.guides)) p.guides = [];
  return p.guides;
}
V6.paintGuides = function () {
  var page = $('#page');
  if (!page) return;
  var box = document.getElementById('v6GuideLayer');
  if (!box) {
    box = document.createElement('div');
    box.id = 'v6GuideLayer';
    box.className = 'v6-guide-layer';
    page.appendChild(box);
  }
  box.innerHTML = '';
  ensureGuides().forEach(function (g, i) {
    var line = document.createElement('div');
    line.className = 'v6-guide-line ' + (g.axis === 'x' ? 'v' : 'h');
    if (g.axis === 'x') line.style.left = g.pos + 'px';
    else line.style.top = g.pos + 'px';
    line.title = 'Double-click to delete this guide';
    line.addEventListener('dblclick', function (ev) {
      ev.stopPropagation();
      ensureGuides().splice(i, 1);
      V6.paintGuides(); save();
    });
    box.appendChild(line);
  });
};

function buildRulers() {
  var stage = $('#stage');
  if (!stage || stage.querySelector('.v6-ruler-h')) return;
  var h = mk('div', 'v6-ruler v6-ruler-h');
  var v = mk('div', 'v6-ruler v6-ruler-v');
  stage.appendChild(h);
  stage.appendChild(v);
  h.addEventListener('pointerdown', function (e) {
    var pr = $('#page').getBoundingClientRect();
    var pos = (e.clientY - pr.top) / state.zoom;
    dragGuide('y', pos, e);
  });
  v.addEventListener('pointerdown', function (e) {
    var pr = $('#page').getBoundingClientRect();
    var pos = (e.clientX - pr.left) / state.zoom;
    dragGuide('x', pos, e);
  });
}
function dragGuide(axis, pos, e) {
  e.preventDefault();
  var page = $('#page');
  var pr = page.getBoundingClientRect();
  var guides = ensureGuides();
  var g = { axis: axis, pos: Math.round(pos) };
  guides.push(g);
  V6.paintGuides();
  function move(ev) {
    g.pos = Math.round(axis === 'y' ? (ev.clientY - pr.top) / state.zoom : (ev.clientX - pr.left) / state.zoom);
    V6.paintGuides();
  }
  function up() {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    if (g.pos < 0 || g.pos > (axis === 'x' ? state.project.page.width : 4000)) {
      var i = guides.indexOf(g);
      if (i >= 0) guides.splice(i, 1);
    }
    V6.paintGuides(); save();
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}
V6.paintRulers = function () {
  var h = document.querySelector('.v6-ruler-h');
  var v = document.querySelector('.v6-ruler-v');
  if (!h || !v) return;
  var stage = $('#stage'), page = $('#page');
  if (!stage || !page) return;
  var sr = stage.getBoundingClientRect(), pr = page.getBoundingClientRect();
  var offX = pr.left - sr.left, offY = pr.top - sr.top;
  var w = state.project.page.width, zoom = state.zoom;
  var stepPx = 100;
  h.innerHTML = ''; v.innerHTML = '';
  for (var x = 0; x <= w; x += stepPx) {
    var tick = mk('span', 'v6-ruler-tick', String(x));
    tick.style.left = Math.round(offX + x * zoom) + 'px';
    h.appendChild(tick);
  }
  var H = pageHeight();
  for (var y = 0; y <= H; y += stepPx) {
    var tick2 = mk('span', 'v6-ruler-tick', String(y));
    tick2.style.top = Math.round(offY + y * zoom) + 'px';
    v.appendChild(tick2);
  }
};
V6.toggleRulers = function (on) {
  var saved = on == null ? !(LS.get('douya_rulers') === '1') : !!on;
  LS.set('douya_rulers', saved ? '1' : '0');
  document.documentElement.setAttribute('data-rulers', saved ? 'on' : 'off');
  if (saved) { buildRulers(); V6.paintRulers(); }
  toast(saved ? 'Rulers and guides on' : 'Rulers and guides off');
};

/* Add guides to the snap targets */
var coreSnapTargets = snapTargets;
window.snapTargets = function (el) {
  var t = coreSnapTargets(el);
  ensureGuides().forEach(function (g) {
    if (g.axis === 'x') t.xs.push(g.pos);
    else t.ys.push(g.pos);
  });
  return t;
};

/* 6. My themes (save / import / export) */
var THEME_CUSTOM_KEY = 'douya_custom_themes';
V6.customThemes = function () {
  try {
    var raw = LS.get(THEME_CUSTOM_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
};
function saveCustomThemes(arr) {
  try { LS.set(THEME_CUSTOM_KEY, JSON.stringify(arr)); } catch (e) { toast('Could not save the theme — local storage may be full'); }
}
V6.saveCurrentTheme = function () {
  var p = state.project.page;
  var def = {
    id: v6Id('my'),
    name: (state.project.title || 'My themes') + ' · ' + v6Time(Date.now()).slice(0, 5),
    bgType: p.bgType, bgColor: p.bgColor, bgColor2: p.bgColor2, bgAngle: p.bgAngle,
    font: p.font, accent: pageAccent(),
    custom: true
  };
  var arr = V6.customThemes();
  arr.unshift(def);
  if (arr.length > 20) arr.length = 20;
  saveCustomThemes(arr);
  toast('Saved to My themes; apply it again from the theme gallery');
  return def;
};

/* themeDef checks my themes first */
var coreThemeDef = themeDef;
window.themeDef = function (id) {
  var key = id;
  if (key) {
    var hit = V6.customThemes().filter(function (t) { return t.id === key; })[0];
    if (hit) return hit;
  }
  return coreThemeDef(key);
};

V6.exportThemes = function () {
  var arr = V6.customThemes();
  if (!arr.length) { toast('No custom themes saved yet'); return; }
  download('douya-themes.json', JSON.stringify(arr, null, 2), 'application/json');
  toast('Exported ' + arr.length + '  custom themes');
};
V6.importThemes = function () {
  var input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = function () {
    var f = input.files && input.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var arr = JSON.parse(reader.result);
        if (!Array.isArray(arr)) throw new Error('bad');
        var clean = arr.filter(function (t) { return t && t.id && t.accent; }).map(function (t) {
          t.custom = true;
          return t;
        });
        if (!clean.length) throw new Error('empty');
        var cur = V6.customThemes();
        clean.forEach(function (t) {
          if (!cur.filter(function (x) { return x.id === t.id; }).length) cur.unshift(t);
        });
        saveCustomThemes(cur.slice(0, 20));
        closeModal();
        if (typeof openThemeGallery === 'function') openThemeGallery();
        toast('Imported ' + clean.length + '  themes');
      } catch (e) {
        toast('Import failed: pick a theme file exported from Douya');
      }
    };
    reader.readAsText(f, 'utf-8');
  };
  input.click();
};

/* Theme gallery: 10 built-in themes plus my themes, save / import / export */
window.openThemeGallery = function () {
  openModal(function (body) {
    var cur = (state.project.page && state.project.page.theme) || 'forest';
    var custom = V6.customThemes();
    function card(t) {
      var c = mk('button', 'theme-card' + (t.id === cur ? ' active' : ''));
      c.type = 'button';
      c.setAttribute('data-theme', t.id);
      var prev = mk('div', 'theme-prev');
      prev.style.background = t.bgType === 'gradient'
        ? 'linear-gradient(' + (t.bgAngle || 135) + 'deg,' + t.bgColor + ',' + (t.bgColor2 || t.bgColor) + ')'
        : t.bgColor;
      prev.innerHTML = '<span class="theme-dot" style="background:' + t.accent + '"></span>' +
        '<span class="theme-bar" style="background:' + t.accent + '"></span>' +
        '<span class="theme-line"></span><span class="theme-line short"></span>';
      var name = mk('span', 'theme-name', t.name + (t.custom ? ' (mine)' : ''));
      c.appendChild(prev); c.appendChild(name);
      c.addEventListener('click', function () {
        applyThemePreset(t.id);
        closeModal();
      });
      return c;
    }
    if (custom.length) {
      body.appendChild(mk('h4', 'v6-sub', 'My themes'));
      var grid = mk('div', 'theme-grid');
      custom.forEach(function (t) { grid.appendChild(card(t)); });
      body.appendChild(grid);
    }
    body.appendChild(mk('h4', 'v6-sub', 'Built-in themes'));
    var grid2 = mk('div', 'theme-grid');
    PAGE_THEMES.forEach(function (t) { grid2.appendChild(card(t)); });
    body.appendChild(grid2);

    var actions = mk('div', 'v6-row-actions');
    [
      { label: 'Save current as my theme', fn: function () { V6.saveCurrentTheme(); closeModal(); openThemeGallery(); } },
      { label: 'Export my themes', fn: V6.exportThemes },
      { label: 'Import theme file', fn: V6.importThemes }
    ].forEach(function (a) {
      var b = mk('button', 'tb', a.label);
      b.type = 'button';
      b.addEventListener('click', a.fn);
      actions.appendChild(b);
    });
    body.appendChild(actions);

    var tip = mk('div', 'tip-box');
    tip.style.marginTop = '12px';
    tip.textContent = 'A theme only changes the page background, the global font and the accent color; the layout and styles you already set stay as they are. Saving My theme remembers this palette, so you can reuse it in another project.';
    body.appendChild(tip);
  }, { title: 'Page theme', width: 'min(760px,92vw)', dismissable: true });
};

/* 7. Draft snapshots */
var SNAP_KEY = 'douya_snapshots';
function getSnaps() {
  try {
    var a = JSON.parse(LS.get(SNAP_KEY) || '[]');
    return Array.isArray(a) ? a : [];
  } catch (e) { return []; }
}
function setSnaps(a) { try { LS.set(SNAP_KEY, JSON.stringify(a)); } catch (e) { toast('Could not write the snapshot — local storage may be full'); } }
V6.saveSnapshot = function (label) {
  var arr = getSnaps();
  arr.unshift({ t: Date.now(), label: label || ('Manual snapshot ·  ' + (state.project.title || 'Untitled')), data: JSON.stringify(state.project) });
  while (arr.length > 10) arr.pop();
  setSnaps(arr);
  toast('Snapshot saved; up to 10 are kept');
};
V6.openSnapshots = function () {
  openModal(function (body) {
    var arr = getSnaps();
    if (!arr.length) {
      body.appendChild(mk('p', 'hint', 'No snapshots yet. A snapshot stores the whole project, every page included, so you can roll back at any time.'));
    } else {
      var list = mk('div', 'v6-history');
      arr.forEach(function (s, i) {
        var row = mk('div', 'v6-history-item');
        var d = new Date(s.t);
        row.innerHTML = '<span class="t">' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + v6Time(s.t) + '</span>' +
          '<span class="n">' + escapeText(s.label) + '</span>';
        var back = mk('button', 'btn-sm', 'Restore');
        back.type = 'button';
        back.addEventListener('click', function () {
          if (!confirm('Restoring this snapshot replaces the current pages. Continue? (You can snapshot the current state first.)')) return;
          try {
            pushHistory();
            state.project = migrate(JSON.parse(s.data));
            V6.ensurePages(state.project);
            state.selectedIds = []; state.selectedId = null;
            renderPage(); buildPanel(); refreshLayers(); save();
            closeModal();
            toast('Restored that snapshot');
          } catch (e) { toast('This snapshot cannot be read; the data may be corrupted'); }
        });
        var del = mk('button', 'btn-sm danger', 'Delete');
        del.type = 'button';
        del.addEventListener('click', function () {
          var cur = getSnaps();
          cur.splice(i, 1);
          setSnaps(cur);
          closeModal();
          V6.openSnapshots();
        });
        row.appendChild(back); row.appendChild(del);
        list.appendChild(row);
      });
      body.appendChild(list);
    }
    var actions = mk('div', 'v6-row-actions');
    var add = mk('button', 'tb tb-primary', 'Save one now');
    add.type = 'button';
    add.addEventListener('click', function () { V6.saveSnapshot(); closeModal(); V6.openSnapshots(); });
    actions.appendChild(add);
    body.appendChild(actions);
  }, { title: 'Snapshots', width: 'min(600px,92vw)' });
};

/* 8. Multi-page site */
V6.ensurePages = function (project) {
  if (!project) return;
  if (!Array.isArray(project.pages) || !project.pages.length) {
    project.pages = [{
      id: v6Id('pg'),
      name: project.title || 'Home',
      title: project.title || 'My page',
      page: project.page,
      elements: project.elements
    }];
    project.activePageId = project.pages[0].id;
    return;
  }
  var act = project.pages.filter(function (p) { return p.id === project.activePageId; })[0];
  if (!act) { act = project.pages[0]; project.activePageId = act.id; }
  /* Keep the edited page and elements pointing at the same objects as the page entry, so the data never drifts apart */
  act.page = project.page;
  act.elements = project.elements;
  act.title = project.title || act.title;
};
function activeEntry() {
  var proj = state.project;
  V6.ensurePages(proj);
  return proj.pages.filter(function (p) { return p.id === proj.activePageId; })[0] || proj.pages[0];
}
V6.switchPage = function (id) {
  var proj = state.project;
  V6.ensurePages(proj);
  var cur = activeEntry();
  cur.title = proj.title;
  var next = proj.pages.filter(function (p) { return p.id === id; })[0];
  if (!next) return;
  pushHistory('page-switch');
  proj.activePageId = next.id;
  proj.page = next.page;
  proj.elements = next.elements;
  proj.title = next.title || next.name;
  state.selectedIds = []; state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save(); fitZoom();
  toast('Switched to “' + (next.name || 'Pages') );
};
V6.addPage = function () {
  var proj = state.project;
  V6.ensurePages(proj);
  var blank = newProject('New page');
  blank.page.width = proj.page.width;
  var entry = {
    id: v6Id('pg'),
    name: 'Pages ' + (proj.pages.length + 1),
    title: 'New page',
    page: blank.page,
    elements: []
  };
  pushHistory('page-add');
  proj.pages.push(entry);
  /* Load the new page straight away */
  proj.activePageId = entry.id;
  proj.page = entry.page;
  proj.elements = entry.elements;
  proj.title = entry.title;
  state.selectedIds = []; state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('Added a blank page');
};
V6.duplicatePage = function (id) {
  var proj = state.project;
  V6.ensurePages(proj);
  var src = proj.pages.filter(function (p) { return p.id === id; })[0];
  if (!src) return;
  pushHistory('page-dup');
  var copy = JSON.parse(JSON.stringify(src));
  copy.id = v6Id('pg');
  copy.name = (src.name || 'Pages') + '  copy';
  var map = {};
  copy.elements.forEach(function (el) {
    var nid = uid();
    map[el.id] = nid;
    el.id = nid;
  });
  proj.pages.push(copy);
  proj.activePageId = copy.id;
  proj.page = copy.page;
  proj.elements = copy.elements;
  proj.title = copy.title || copy.name;
  state.selectedIds = []; state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('Duplicated this page');
};
V6.deletePage = function (id) {
  var proj = state.project;
  V6.ensurePages(proj);
  if (proj.pages.length <= 1) { toast('At least one page has to stay'); return; }
  var entry = proj.pages.filter(function (p) { return p.id === id; })[0];
  if (!entry) return;
  if (!confirm('Delete page “' + (entry.name || 'Pages') + '”? You can undo with Ctrl+Z.')) return;
  pushHistory('page-del');
  proj.pages = proj.pages.filter(function (p) { return p.id !== id; });
  if (proj.activePageId === id) {
    var first = proj.pages[0];
    proj.activePageId = first.id;
    proj.page = first.page;
    proj.elements = first.elements;
    proj.title = first.title || first.name;
  }
  state.selectedIds = []; state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('Page deleted');
};
V6.renamePage = function (id, name) {
  var proj = state.project;
  V6.ensurePages(proj);
  var entry = proj.pages.filter(function (p) { return p.id === id; })[0];
  if (!entry) return;
  entry.name = name;
  if (proj.activePageId === id) { proj.title = name; }
  save(); refreshLayers(); buildPanel();
};

/* Page manager dialog */
V6.openPages = function () {
  openModal(function (body) {
    var proj = state.project;
    V6.ensurePages(proj);
    var list = mk('div', 'v6-pages');
    proj.pages.forEach(function (p, i) {
      var row = mk('div', 'v6-page-item' + (p.id === proj.activePageId ? ' active' : ''));
      var name = mk('input', 'inp v6-page-name');
      name.value = p.name || ('Pages ' + (i + 1));
      name.addEventListener('change', function () { V6.renamePage(p.id, name.value.trim() || ('Pages ' + (i + 1))); });
      var meta = mk('span', 'v6-page-meta', (p.elements ? p.elements.length : 0) + ' elements');
      var go = mk('button', 'btn-sm', 'Edit this page');
      go.type = 'button';
      go.addEventListener('click', function () { V6.switchPage(p.id); closeModal(); });
      var dup = mk('button', 'btn-sm', 'Duplicate');
      dup.type = 'button';
      dup.addEventListener('click', function () { V6.duplicatePage(p.id); closeModal(); V6.openPages(); });
      var del = mk('button', 'btn-sm danger', 'Delete');
      del.type = 'button';
      del.addEventListener('click', function () { V6.deletePage(p.id); closeModal(); V6.openPages(); });
      row.appendChild(name); row.appendChild(meta); row.appendChild(go); row.appendChild(dup); row.appendChild(del);
      list.appendChild(row);
    });
    body.appendChild(list);

    var actions = mk('div', 'v6-row-actions');
    [
      { label: 'Add blank page', fn: function () { V6.addPage(); closeModal(); V6.openPages(); }, primary: true },
      { label: 'Add mobile page (390 wide)', fn: function () { V6.addPage(); state.project.page.width = 390; state.project.page.minHeight = 720; renderPage(); save(); closeModal(); V6.openPages(); } },
      { label: 'Export site ZIP', fn: function () { closeModal(); V6.exportSite(); } }
    ].forEach(function (a) {
      var b = mk('button', a.primary ? 'tb tb-primary' : 'tb', a.label);
      b.type = 'button';
      b.addEventListener('click', a.fn);
      actions.appendChild(b);
    });
    body.appendChild(actions);

    body.appendChild(mk('p', 'hint', 'A site export gives you index.html plus page-2.html and so on. Put them in one folder and point a button link at page-2.html to jump between pages.'));
    body.appendChild(mk('p', 'hint', 'For a mobile version, add a 390-wide page and lay it out separately — the export scales to the screen width, which is far more reliable than squeezing two layouts into one page.'));
  }, { title: 'Pages and site', width: 'min(720px,92vw)' });
};

/* Site export: one HTML per page, packed into a ZIP */
V6.exportSite = function () {
  var proj = state.project;
  V6.ensurePages(proj);
  var files = [];
  proj.pages.forEach(function (p, i) {
    var name = i === 0 ? 'index.html' : 'page-' + (i + 1) + '.html';
    var html = buildExportHTML({
      page: p.page,
      elements: p.elements,
      title: p.title || p.name || ('Pages ' + (i + 1))
    });
    files.push({ name: name, content: html });
  });
  var bytes = V6Zip.build(files);
  var blob = new Blob([bytes], { type: 'application/zip' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = safeName(proj.title || 'My site') + '-site.zip';
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  toast('Exported ' + files.length + '  pages exported as a ZIP');
};

/* 9. Pre-export self-check */
V6.selfCheck = function () {
  var out = [];
  var proj = state.project;
  var els = proj.elements || [];
  var W = proj.page.width;
  if (!String(proj.title || '').trim()) out.push({ level: 'warn', text: 'The page has no title yet, so the browser tab shows the default name' });
  els.forEach(function (el) {
    var p = el.props || {};
    if (el.hidden) return;
    var name = (TYPE_META[el.type] ? TYPE_META[el.type].name : el.type);
    if (el.type === 'button' && (!p.href || p.href === '#')) out.push({ level: 'warn', text: 'The button “' + (p.text || name) + '” has no link target yet' });
    if ((el.type === 'image' || el.type === 'video') && !String(p.src || '').trim()) out.push({ level: 'error', text: name + 'has no file or URL yet and will show up blank after export' });
    if (el.type === 'image' && p.src && !String(p.alt || '').trim()) out.push({ level: 'warn', text: 'The image “' + (p.alt || 'Untitled') + '” has no alt text, which hurts search and screen readers' });
    if (el.type === 'qr' && V6Bytes(p.qrText || '') > 53) out.push({ level: 'warn', text: 'QR content is over 53 bytes and will be truncated — a short link works better' });
    if (el.x + el.w > W + 1) out.push({ level: 'warn', text: name + 'sticks out past the right edge and may be clipped after export' });
    if (el.y < 0) out.push({ level: 'warn', text: name + 'sits above the top of the canvas' });
    if (['text', 'quote', 'alert', 'list', 'code'].indexOf(el.type) >= 0) {
      var node = pageNode(el.id);
      if (node && node.scrollHeight > el.h + 8) out.push({ level: 'warn', text: name + 'holds more content than fits its box, so the text may be cut off (try “Fit height to content”)' });
    }
  });
  return out.slice(0, 12);
};

/* 10. Publishing guide */
V6.openDeploy = function () {
  var steps = [
    { t: 'Export first', d: 'Click Export page for a single .html, or use Export site ZIP under Pages to get several pages.' },
    { t: 'Create a repository', d: 'Create a public repository on GitHub and upload the exported index.html (Upload files in the browser works fine).' },
    { t: 'Turn on Pages', d: 'In the repository Settings → Pages, set Source to Deploy from a branch, pick main and /(root), then save.' },
    { t: 'Wait a minute or two', d: 'The address is https://your-name.github.io/repo-name/. Replacing index.html updates the site automatically.' },
    { t: 'Use your own domain', d: 'Enter a Custom domain in Pages, then add a CNAME record at your domain registrar as prompted.' }
  ];
  openModal(function (body) {
    steps.forEach(function (s, i) {
      var d = mk('div', 'guide-step');
      d.innerHTML = '<div class="guide-num">' + (i + 1) + '</div><div><h4>' + s.t + '</h4><p>' + s.d + '</p></div>';
      body.appendChild(d);
    });
    var actions = mk('div', 'v6-row-actions');
    var zip = mk('button', 'tb', 'Export site ZIP');
    zip.type = 'button';
    zip.addEventListener('click', function () { closeModal(); V6.exportSite(); });
    var single = mk('button', 'tb tb-primary', 'Export this page as HTML');
    single.type = 'button';
    single.addEventListener('click', function () { closeModal(); exportHTML(); });
    actions.appendChild(zip); actions.appendChild(single);
    body.appendChild(actions);
    body.appendChild(mk('p', 'hint', 'The exported files need no server and no database — any static host works (GitHub Pages, Netlify, a VPS you already own).'));
  }, { title: 'Put the page online', width: 'min(640px,92vw)' });
};

/* 11. Keyboard shortcuts */
V6.openShortcuts = function () {
  var rows = [
    ['Ctrl + Z / Ctrl + Shift + Z', 'Undo / redo'],
    ['Ctrl + C / Ctrl + V', 'Copy / paste elements (works with multi-select)'],
    ['Ctrl + D', 'Duplicate in place'],
    ['Ctrl + G / Ctrl + Shift + G', 'Group / ungroup'],
    ['Delete / Backspace', 'Delete selection'],
    ['Arrow keys (hold Shift to go faster)', 'Nudge by 1 px / 10 px'],
    ['Shift + click', 'Add to or remove from the selection'],
    ['Drag on empty space', 'Marquee-select several elements'],
    ['Ctrl + wheel', 'Zoom the canvas'],
    ['Ctrl + 0 / Ctrl + 1', 'Fit to window / back to 100%'],
    ['Ctrl + = / Ctrl + -', 'Zoom in / out'],
    ['Ctrl + S / Ctrl + Shift + S', 'Save locally / save a project file'],
    ['Ctrl + E', 'Export the page directly'],
    ['Double-click text / Esc', 'Edit in place / stop editing'],
    ['Alt + drag', 'Turn snapping off while dragging']
  ];
  openModal(function (body) {
    var t = mk('table', 'v6-keys');
    rows.forEach(function (r) {
      var tr = mk('tr');
      tr.innerHTML = '<td><code>' + r[0] + '</code></td><td>' + r[1] + '</td>';
      t.appendChild(tr);
    });
    body.appendChild(t);
  }, { title: 'Shortcuts', width: 'min(560px,92vw)' });
};

/* 12. Module categories */
V6.cats = [
  { id: 'all', name: 'All' },
  { id: 'layout', name: 'Layout' },
  { id: 'content', name: 'Content' },
  { id: 'data', name: 'Data' },
  { id: 'interactive', name: 'Interactive' }
];
V6.activeCat = 'all';
var CAT_OF = {
  text: 'content', image: 'content', video: 'content', icon: 'content', card: 'layout', shape: 'layout',
  divider: 'layout', nav: 'layout', carousel: 'interactive', html: 'content', iconlib: 'content',
  button: 'interactive', input: 'interactive', form: 'interactive', tabs: 'interactive', accordion: 'interactive',
  countdown: 'interactive', totop: 'layout', footer: 'layout', table: 'data', stat: 'data', chart: 'data',
  progress: 'data', badge: 'data', pricing: 'data', alert: 'content', quote: 'content', list: 'content',
  code: 'content', review: 'content', team: 'content', steps: 'content', qr: 'content', timeline: 'content'
};
V6.catOf = function (type) { return CAT_OF[type] || 'content'; };
V6.matchesCat = function (card) {
  if (V6.activeCat === 'all') return true;
  return card.getAttribute('data-cat') === V6.activeCat;
};
V6.afterBuildModules = function () {
  var host = $('#moduleCats');
  var grid = $('#moduleGrid');
  if (!host || !grid) return;
  $$('#moduleGrid .module-card').forEach(function (c) {
    c.setAttribute('data-cat', V6.catOf(c.getAttribute('data-type')));
  });
  host.innerHTML = '';
  V6.cats.forEach(function (cat) {
    var b = mk('button', 'cat-btn' + (cat.id === V6.activeCat ? ' active' : ''), cat.name);
    b.type = 'button';
    b.addEventListener('click', function () {
      V6.activeCat = cat.id;
      $$('#moduleCats .cat-btn').forEach(function (x) { x.classList.remove('active'); });
      b.classList.add('active');
      var s = $('#moduleSearch');
      filterModules(s ? s.value : '');
    });
    host.appendChild(b);
  });
};

/* 13. In-canvas interaction preview (tabs are clickable, forms do not submit) */
V6.bindCanvasInteractions = function () {
  var page = $('#page');
  if (!page || page._v6wired) return;
  page._v6wired = true;
  page.addEventListener('click', function (e) {
    if (state.previewing || state.editingId) return;
    var tabBtn = e.target.closest ? e.target.closest('.da-tab-btn') : null;
    if (tabBtn) {
      e.preventDefault();
      var tabs = tabBtn.closest('.da-tabs');
      var idx = tabBtn.getAttribute('data-v6-tab');
      Array.prototype.forEach.call(tabs.querySelectorAll('.da-tab-btn'), function (b) {
        b.classList.toggle('on', b === tabBtn);
      });
      Array.prototype.forEach.call(tabs.querySelectorAll('.da-pane'), function (p) {
        p.classList.toggle('on', p.getAttribute('data-pane') === idx);
      });
      return;
    }
    if (e.target.closest && e.target.closest('.da-form')) e.preventDefault();
  });
  page.addEventListener('submit', function (e) { e.preventDefault(); }, true);
};

/* 14. Paste images straight in */
V6.bindPasteImage = function () {
  document.addEventListener('paste', function (e) {
    if (!state.ready || state.previewing) return;
    if (isTypingTarget(e.target)) return;
    var items = (e.clipboardData && e.clipboardData.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (/^image\//.test(items[i].type)) {
        var file = items[i].getAsFile();
        if (!file) continue;
        e.preventDefault();
        var reader = new FileReader();
        reader.onload = function () {
          var el = addElement('image');
          el.props.src = reader.result;
          el.props.alt = el.props.alt || 'Image';
          refreshElement(el); save(); buildPanel();
          toast('Image pasted onto the canvas');
        };
        reader.readAsDataURL(file);
        return;
      }
    }
  });
};

/* 15. Extra groups in the page panel */
V6.pageGroups = function (body) {
  V6.ensurePages(state.project);
  var proj = state.project;
  var cur = activeEntry();
  var pageRows = [];
  var info = mk('p', 'hint', 'Total  ' + proj.pages.length + '  pages, now editing “' + (cur.name || 'Pages') + '”.');
  pageRows.push(info);
  pageRows.push(ctlButtons([
    { label: 'Manage pages', wide: true, onClick: V6.openPages },
    { label: 'Add mobile page (390 wide)', wide: true, onClick: function () { V6.addPage(); state.project.page.width = 390; state.project.page.minHeight = 720; renderPage(); save(); buildPanel(); } },
    { label: 'Export site ZIP', wide: true, onClick: V6.exportSite }
  ]));
  body.appendChild(groupBox('Pages and site', pageRows));

  body.appendChild(groupBox('Tools', [
    ctlButtons([
      { label: 'History (' + hist.undo.length + '  steps)', wide: true, onClick: V6.openHistory },
      { label: 'Snapshots (for rollback)', wide: true, onClick: V6.openSnapshots },
      { label: 'My themes / theme gallery', wide: true, onClick: openThemeGallery },
      { label: 'Keyboard shortcuts', wide: true, onClick: V6.openShortcuts },
      { label: 'Put the page online', wide: true, onClick: V6.openDeploy }
    ]),
    mk('p', 'hint', 'Rulers and guides: drag from the top or left ruler to pull out a guide, double-click a guide to delete it, and snapping follows it.')
  ]));
};

/* 16. Interaction script inside the exported file */
V6.exportJs = function () {
  return [
    '(function(){',
    '  /* tabs */',
    '  [].slice.call(document.querySelectorAll(".da-tabs")).forEach(function(t){',
    '    var btns=[].slice.call(t.querySelectorAll(".da-tab-btn")),panes=[].slice.call(t.querySelectorAll(".da-pane"));',
    '    btns.forEach(function(b){b.addEventListener("click",function(){',
    '      var i=Number(b.getAttribute("data-v6-tab")||0);',
    '      btns.forEach(function(x,k){x.classList.toggle("on",k===i);});',
    '      panes.forEach(function(p,k){p.classList.toggle("on",k===i);});',
    '    });});',
    '  });',
    '  /* countdown */',
    '  function pad(n){return (n<10?"0":"")+n;}',
    '  function tParse(s){s=String(s||"").replace(/-/g,"/").replace("T"," ");var t=Date.parse(s);return isNaN(t)?0:t;}',
    '  function tick(){',
    '    [].slice.call(document.querySelectorAll(".da-count[data-target]")).forEach(function(c){',
    '      var target=tParse(c.getAttribute("data-target"));if(!target)return;',
    '      var left=Math.max(0,target-Date.now());',
    '      var d=Math.floor(left/86400000),h=Math.floor(left%86400000/3600000),m=Math.floor(left%3600000/60000),s=Math.floor(left%60000/1000);',
    '      function set(u,v){var n=c.querySelector("[data-u="+u+"]");if(n)n.textContent=pad(v);}',
    '      set("d",d);set("h",h);set("m",m);set("s",s);',
    '    });',
    '  }',
    '  tick();setInterval(tick,1000);',
    '  /* back to top */',
    '  [].slice.call(document.querySelectorAll("[data-v6-totop]")).forEach(function(b){',
    '    b.addEventListener("click",function(e){e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});});',
    '  });',
    '  /* copy a code block */',
    '  [].slice.call(document.querySelectorAll(".da-code-copy")).forEach(function(b){',
    '    b.addEventListener("click",function(){',
    '      var box=b.closest(".da-code"),code=box?box.querySelector("code"):null;',
    '      if(!code)return;var text=code.textContent||"";',
    '      function done(){b.textContent="Copied";setTimeout(function(){b.textContent="Copy";},1400);}',
    '      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){});}',
    '      else{var ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(err){}ta.remove();}',
    '    });',
    '  });',
    '  /* smooth scrolling for nav anchors */',
    '  [].slice.call(document.querySelectorAll(".da-el--nav a[href^=\\"#\\"],.da-footer a[href^=\\"#\\"]")).forEach(function(a){',
    '    a.addEventListener("click",function(e){',
    '      var id=a.getAttribute("href").slice(1);if(!id)return;var t=document.getElementById(id);',
    '      if(t){e.preventDefault();t.scrollIntoView({behavior:"smooth",block:"start"});}',
    '    });',
    '  });',
    '})();'
  ].join('\n');
};

/* Pre-export self-check dialog */
V6.openCheck = function () {
  var issues = V6.selfCheck();
  openModal(function (body) {
    if (!issues.length) {
      body.appendChild(mk('p', 'hint', 'Checked — nothing obvious to fix, you can export right away.'));
      return;
    }
    var ul = mk('ul');
    ul.style.paddingLeft = '18px';
    ul.style.fontSize = '12.5px';
    ul.style.lineHeight = '1.8';
    issues.forEach(function (it) {
      var li = mk('li', it.level === 'error' ? 'err' : 'warn', escapeText(it.text));
      ul.appendChild(li);
    });
    body.appendChild(mk('p', 'v6-sub', 'Total  ' + issues.length + '  hints; most are small things such as a missing link:'));
    body.appendChild(ul);
  }, { title: 'Page self-check', width: 'min(600px,92vw)' });
};

/* More menu in the toolbar */
V6.openMore = function () {
  openModal(function (body) {
    V6.ensurePages(state.project);
    var tools = mk('div', 'v6-row-actions');
    var items = [
      { label: 'History (' + hist.undo.length + '  steps)', fn: V6.openHistory },
      { label: 'Snapshots (for rollback)', fn: V6.openSnapshots },
      { label: 'Pages and site (' + state.project.pages.length + '  pages)', fn: V6.openPages },
      { label: 'Page self-check', fn: V6.openCheck },
      { label: 'Export site ZIP', fn: function () { V6.exportSite(); } },
      { label: 'Rulers and guides: ' + (document.documentElement.getAttribute('data-rulers') === 'on' ? 'on' : 'off'), fn: function () { V6.toggleRulers(); } },
      { label: 'Keyboard shortcuts', fn: V6.openShortcuts },
      { label: 'Put the page online', fn: V6.openDeploy }
    ];
    items.forEach(function (it) {
      var b = mk('button', 'tb', escapeText(it.label));
      b.type = 'button';
      b.addEventListener('click', function () {
        closeModal();
        it.fn();
      });
      tools.appendChild(b);
    });
    body.appendChild(tools);
    body.appendChild(mk('p', 'hint', 'Multi-select: hold Shift and click, or drag a box on empty space. Ctrl+G groups them.'));
  }, { title: 'More tools', width: 'min(620px,92vw)' });
};

/* 17. Startup: wire everything above into the UI */
V6.boot = function () {
  /* More button in the toolbar */
  var moreBtn = $('#btnMore');
  if (moreBtn) {
    moreBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      V6.openMore();
    });
  }
  /* Show the undoable step count in the status bar */
  var bar = document.querySelector('.statusbar');
  if (bar && !$('#v6HistBadge')) {
    var badge = mk('span', 'v6-hist-badge', '0');
    badge.id = 'v6HistBadge';
    badge.title = 'Steps you can undo';
    bar.appendChild(badge);
  }

  /* Rulers start on (the choice is remembered) */
  var rulersOn = LS.get('douya_rulers') !== '0';
  document.documentElement.setAttribute('data-rulers', rulersOn ? 'on' : 'off');
  if (rulersOn) { buildRulers(); V6.paintRulers(); }

  V6.bindCanvasInteractions();
  V6.bindPasteImage();

  /* Redraw guides, selection rings and ruler ticks after every re-render */
  var coreRenderPage = window.renderPage;
  window.renderPage = function () {
    var r = coreRenderPage.apply(this, arguments);
    V6.paintGuides();
    V6.paintRings();
    V6.paintRulers();
    return r;
  };

  /* Reconnect after Ctrl+Z rebuilds the page */
  var coreAfterHistory = window.afterHistory;
  window.afterHistory = function () {
    V6.ensurePages(state.project);
    var r = coreAfterHistory.apply(this, arguments);
    V6.bindCanvasInteractions();
    V6.paintGuides();
    V6.paintRulers();
    return r;
  };

  /* Remember the last autosave for the draft hint */
  V6.paintGuides();
  V6.paintRulers();
};
