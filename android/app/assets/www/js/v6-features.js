/* ===================================================================
   豆芽HTML编辑器 · v6.0.0 编辑器增强
   多选/成组/对齐分布、图层拖拽、历史步骤、标尺辅助线、画布缩放、
   我的主题、草稿快照、多页面站点、整站 ZIP、导出自检、部署指引、
   模块分类、图片粘贴、快捷键说明
   =================================================================== */
'use strict';

/* ---------- 小工具 ---------- */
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

/* ===================================================================
   1. 多选 / 成组 / 对齐分布
   =================================================================== */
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
  if (!quiet && list.length) toast('已选中 ' + list.length + ' 个元素');
};

V6.toggleSelect = function (id) {
  var ids = (state.selectedIds || []).slice();
  var i = ids.indexOf(id);
  if (i >= 0) ids.splice(i, 1);
  else ids.push(id);
  V6.selectMany(ids, true);
};

/* 同组元素的 id 列表 */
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

/* 框选 */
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
    toast('已框选 ' + ids.length + ' 个元素');
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

/* 整组拖动 */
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

/* 对齐与等距分布（作用于当前多选） */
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
  if (list.length < 2 && !ungroup) { toast('先按住 Shift 多选几个元素'); return; }
  pushHistory('group');
  if (ungroup) {
    list.forEach(function (e) { delete e.group; });
    toast('已解除成组');
  } else {
    var g = v6Id('grp');
    list.forEach(function (e) { e.group = g; });
    toast('已把 ' + list.length + ' 个元素成组，之后点其中任意一个会整组选中');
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
  toast(ids.length > 1 ? '已删除 ' + ids.length + ' 个元素' : '已删除');
};

V6.copySelection = function () {
  var list = v6Sel(state.selectedIds.length ? state.selectedIds : [state.selectedId]);
  if (!list.length) return;
  V6._clip = JSON.parse(JSON.stringify(list));
  toast(list.length > 1 ? '已复制 ' + list.length + ' 个元素' : '已复制元素');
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
  toast('已粘贴');
};

/* 多选时右侧面板 */
V6.multiPanel = function () {
  var frag = document.createDocumentFragment();
  var n = (state.selectedIds || []).length;
  var head = mk('div', 'panel-head');
  head.innerHTML = '<span class="ph-ico">' + svgIcon('layers', 16) + '</span><span class="ph-title">已选中 ' + n + ' 个元素</span>';
  frag.appendChild(head);
  var body = mk('div', 'pbody');
  frag.appendChild(body);

  var alignField = mk('div', 'field mini-grid');
  [
    { i: 'alignLeft', h: 'left', t: '左对齐' }, { i: 'alignCenterX', h: 'hCenter', t: '水平居中对齐' }, { i: 'alignRight', h: 'right', t: '右对齐' },
    { i: 'alignTop', h: 'top', t: '上对齐' }, { i: 'alignCenterY', h: 'vCenter', t: '垂直居中对齐' }, { i: 'alignBottom', h: 'bottom', t: '下对齐' }
  ].forEach(function (b) {
    var btn = mk('button', 'btn-sm btn-ico', svgIcon(b.i, 16));
    btn.type = 'button'; btn.title = b.t;
    btn.addEventListener('click', function () { V6.alignSelection(b.h); });
    alignField.appendChild(btn);
  });
  var alignRow = mk('div', 'row');
  alignRow.appendChild(mk('label', null, '对齐'));
  alignRow.appendChild(alignField);

  var distRow = mk('div', 'row');
  distRow.appendChild(mk('label', null, '分布'));
  var distField = mk('div', 'field btn-row');
  [
    { label: '水平等距', h: 'spreadX' }, { label: '垂直等距', h: 'spreadY' }, { label: '相对页面居中', h: 'pageCenterX' }
  ].forEach(function (b) {
    var btn = mk('button', 'btn-sm', b.label);
    btn.type = 'button';
    btn.addEventListener('click', function () { V6.alignSelection(b.h); });
    distField.appendChild(btn);
  });
  distRow.appendChild(distField);

  body.appendChild(groupBox('对齐与分布', [
    alignRow, distRow,
    mk('p', 'hint', '按住 Shift 点元素可以加减选择，在空白处拖一个框也能框选。')
  ]));

  body.appendChild(groupBox('组合', [
    ctlButtons([
      { label: '成组（Ctrl+G）', wide: true, onClick: function () { V6.groupSelection(false); } },
      { label: '解组（Ctrl+Shift+G）', wide: true, onClick: function () { V6.groupSelection(true); } }
    ]),
    mk('p', 'hint', '成组之后，点组里任意一个元素会整组选中，方便一起挪动。')
  ]));

  body.appendChild(groupBox('操作', [
    ctlButtons([
      { label: '复制一份（Ctrl+D）', wide: true, onClick: function () { V6.copySelection(); V6.pasteSelection(); } },
      { label: '删除这些元素', danger: true, wide: true, onClick: function () { V6.deleteSelection(); } }
    ])
  ]));
  return frag;
};

/* ===================================================================
   2. 指针接管：Shift 多选、整组拖动、框选
   =================================================================== */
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

/* ===================================================================
   3. 图层列表：多选高亮、成组缩进、拖拽改层级
   =================================================================== */
V6.afterLayers = function (list) {
  var ids = state.selectedIds || [];
  var items = Array.prototype.slice.call(list.querySelectorAll('.layer-item'));
  items.forEach(function (item, i) {
    var kids = item.querySelectorAll('.li-ico');
    var nameEl = item.querySelector('.li-name');
    /* 用顺序反查元素（列表按 z 从大到小排列） */
    var els = state.project.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
    var el = els[i];
    if (!el) return;
    if (ids.indexOf(el.id) >= 0 && ids.length > 1) item.classList.add('multi');
    if (el.group) item.classList.add('grouped');
    /* 拖拽改层级 */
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
      /* 放到目标元素的位置：把源的 z 设为目标的 z，其余按顺序重排 */
      var sorted = state.project.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
      var from = sorted.indexOf(src), to = sorted.indexOf(el);
      if (from < 0 || to < 0) return;
      sorted.splice(from, 1);
      sorted.splice(to, 0, src);
      var total = sorted.length;
      sorted.forEach(function (e2, idx) { e2.z = total - idx; });
      renderPage(); refreshLayers(); save();
      toast('图层顺序已调整');
    });
  });
};

/* ===================================================================
   4. 历史步骤（带名字，点一下就回到那一步）
   =================================================================== */
function historyLabel(tag) {
  var t = String(tag || '');
  if (!t) return '编辑';
  if (t.indexOf('move-') === 0 || t === 'multi-move') return '移动元素';
  if (t.indexOf('resize-') === 0) return '调整大小';
  if (t.indexOf('prop-') === 0) return '修改样式';
  if (t.indexOf('anim-') === 0) return '修改动效';
  if (t.indexOf('pos-') === 0) return '修改位置尺寸';
  if (t.indexOf('align-') === 0 || t === 'multi-align') return '对齐元素';
  if (t.indexOf('z-') === 0) return '调整层级';
  if (t.indexOf('lock-') === 0) return '锁定切换';
  if (t.indexOf('hide-') === 0 || t.indexOf('eye-') === 0) return '显示隐藏';
  if (t.indexOf('img-') === 0) return '更换图片';
  if (t.indexOf('nudge-') === 0) return '微调位置';
  if (t === 'layer-reorder') return '图层排序';
  if (t === 'group') return '成组 / 解组';
  if (t.indexOf('page-') === 0) return '页面操作';
  return '编辑';
}

V6.openHistory = function () {
  openModal(function (body) {
    var steps = hist.undo.slice().reverse();
    if (!steps.length) {
      body.appendChild(mk('p', 'hint', '还没有可以回到的步骤，先改点东西试试。'));
      return;
    }
    var list = mk('div', 'v6-history');
    steps.forEach(function (s, i) {
      var realIndex = hist.undo.length - 1 - i;   /* 在 undo 数组里的真实下标 */
      var row = mk('div', 'v6-history-item');
      row.innerHTML = '<span class="t">' + v6Time(s.t) + '</span><span class="n">' + escapeText(historyLabel(s.label)) + '</span>';
      var btn = mk('button', 'btn-sm', '回到这一步');
      btn.type = 'button';
      btn.addEventListener('click', function () { jumpHistory(realIndex); });
      row.appendChild(btn);
      list.appendChild(row);
    });
    body.appendChild(mk('p', 'hint', '越靠上越新。点「回到这一步」会撤销到那次修改之前的状态，之后还能 Ctrl+Y 重做。'));
    body.appendChild(list);
    body.appendChild(mk('p', 'hint', '最多保留最近 30 步。'));
  }, { title: '历史步骤', width: 'min(560px,92vw)' });
};

function jumpHistory(index) {
  var target = index + 1;   /* 回到这一步之前：保留 index 及之后的操作被撤销 */
  var guard = 0;
  while (hist.undo.length > target && guard < 40) { undo(); guard++; }
  closeModal();
  V6.selectMany((state.selectedIds || []).filter(function (id) { return !!findEl(id); }), true);
  toast('已回到所选步骤');
}
V6.onHistoryChange = function () {
  if (state.project) V6.ensurePages(state.project);
  var host = $('#v6HistBadge');
  if (host) host.textContent = hist.undo.length;
};

/* ===================================================================
   5. 标尺与辅助线
   =================================================================== */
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
    line.title = '双击删除这条辅助线';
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
  toast(saved ? '标尺与辅助线已打开' : '标尺与辅助线已关闭');
};

/* 吸附目标加入辅助线 */
var coreSnapTargets = snapTargets;
window.snapTargets = function (el) {
  var t = coreSnapTargets(el);
  ensureGuides().forEach(function (g) {
    if (g.axis === 'x') t.xs.push(g.pos);
    else t.ys.push(g.pos);
  });
  return t;
};

/* ===================================================================
   6. 我的主题（保存 / 导入 / 导出）
   =================================================================== */
var THEME_CUSTOM_KEY = 'douya_custom_themes';
V6.customThemes = function () {
  try {
    var raw = LS.get(THEME_CUSTOM_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr : [];
  } catch (e) { return []; }
};
function saveCustomThemes(arr) {
  try { LS.set(THEME_CUSTOM_KEY, JSON.stringify(arr)); } catch (e) { toast('主题保存失败，本机存储可能已满'); }
}
V6.saveCurrentTheme = function () {
  var p = state.project.page;
  var def = {
    id: v6Id('my'),
    name: (state.project.title || '我的主题') + ' · ' + v6Time(Date.now()).slice(0, 5),
    bgType: p.bgType, bgColor: p.bgColor, bgColor2: p.bgColor2, bgAngle: p.bgAngle,
    font: p.font, accent: pageAccent(),
    custom: true
  };
  var arr = V6.customThemes();
  arr.unshift(def);
  if (arr.length > 20) arr.length = 20;
  saveCustomThemes(arr);
  toast('已保存为「我的主题」，可在主题库里再次套用');
  return def;
};

/* themeDef 优先查我的主题 */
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
  if (!arr.length) { toast('还没有保存过自定义主题'); return; }
  download('douya-themes.json', JSON.stringify(arr, null, 2), 'application/json');
  toast('已导出 ' + arr.length + ' 套自定义主题');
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
        toast('已导入 ' + clean.length + ' 套主题');
      } catch (e) {
        toast('导入失败：请选择由豆芽导出的主题文件');
      }
    };
    reader.readAsText(f, 'utf-8');
  };
  input.click();
};

/* 主题库：10 套内置 + 我的主题 + 保存/导入/导出 */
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
      var name = mk('span', 'theme-name', t.name + (t.custom ? '（我的）' : ''));
      c.appendChild(prev); c.appendChild(name);
      c.addEventListener('click', function () {
        applyThemePreset(t.id);
        closeModal();
      });
      return c;
    }
    if (custom.length) {
      body.appendChild(mk('h4', 'v6-sub', '我的主题'));
      var grid = mk('div', 'theme-grid');
      custom.forEach(function (t) { grid.appendChild(card(t)); });
      body.appendChild(grid);
    }
    body.appendChild(mk('h4', 'v6-sub', '内置主题'));
    var grid2 = mk('div', 'theme-grid');
    PAGE_THEMES.forEach(function (t) { grid2.appendChild(card(t)); });
    body.appendChild(grid2);

    var actions = mk('div', 'v6-row-actions');
    [
      { label: '保存当前为我的主题', fn: function () { V6.saveCurrentTheme(); closeModal(); openThemeGallery(); } },
      { label: '导出我的主题', fn: V6.exportThemes },
      { label: '导入主题文件', fn: V6.importThemes }
    ].forEach(function (a) {
      var b = mk('button', 'tb', a.label);
      b.type = 'button';
      b.addEventListener('click', a.fn);
      actions.appendChild(b);
    });
    body.appendChild(actions);

    var tip = mk('div', 'tip-box');
    tip.style.marginTop = '12px';
    tip.textContent = '主题只换页面背景、全局字体和强调色，已经摆好的内容和样式不会被改掉；保存「我的主题」会记住当前这套配色，换项目也能继续用。';
    body.appendChild(tip);
  }, { title: '页面主题', width: 'min(760px,92vw)', dismissable: true });
};

/* ===================================================================
   7. 草稿快照
   =================================================================== */
var SNAP_KEY = 'douya_snapshots';
function getSnaps() {
  try {
    var a = JSON.parse(LS.get(SNAP_KEY) || '[]');
    return Array.isArray(a) ? a : [];
  } catch (e) { return []; }
}
function setSnaps(a) { try { LS.set(SNAP_KEY, JSON.stringify(a)); } catch (e) { toast('快照写不进去了，本机存储可能已满'); } }
V6.saveSnapshot = function (label) {
  var arr = getSnaps();
  arr.unshift({ t: Date.now(), label: label || ('手动快照 · ' + (state.project.title || '未命名')), data: JSON.stringify(state.project) });
  while (arr.length > 10) arr.pop();
  setSnaps(arr);
  toast('已存一份快照，最多保留 10 份');
};
V6.openSnapshots = function () {
  openModal(function (body) {
    var arr = getSnaps();
    if (!arr.length) {
      body.appendChild(mk('p', 'hint', '还没有快照。快照会把整个项目（含所有页面）存一份，随时可以回滚。'));
    } else {
      var list = mk('div', 'v6-history');
      arr.forEach(function (s, i) {
        var row = mk('div', 'v6-history-item');
        var d = new Date(s.t);
        row.innerHTML = '<span class="t">' + (d.getMonth() + 1) + '/' + d.getDate() + ' ' + v6Time(s.t) + '</span>' +
          '<span class="n">' + escapeText(s.label) + '</span>';
        var back = mk('button', 'btn-sm', '恢复');
        back.type = 'button';
        back.addEventListener('click', function () {
          if (!confirm('恢复这份快照会替换当前页面内容，确定吗？（当前状态可以先存一份快照）')) return;
          try {
            pushHistory();
            state.project = migrate(JSON.parse(s.data));
            V6.ensurePages(state.project);
            state.selectedIds = []; state.selectedId = null;
            renderPage(); buildPanel(); refreshLayers(); save();
            closeModal();
            toast('已恢复到这份快照');
          } catch (e) { toast('这份快照读不出来，可能已损坏'); }
        });
        var del = mk('button', 'btn-sm danger', '删除');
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
    var add = mk('button', 'tb tb-primary', '现在就存一份');
    add.type = 'button';
    add.addEventListener('click', function () { V6.saveSnapshot(); closeModal(); V6.openSnapshots(); });
    actions.appendChild(add);
    body.appendChild(actions);
  }, { title: '草稿快照', width: 'min(600px,92vw)' });
};

/* ===================================================================
   8. 多页面站点
   =================================================================== */
V6.ensurePages = function (project) {
  if (!project) return;
  if (!Array.isArray(project.pages) || !project.pages.length) {
    project.pages = [{
      id: v6Id('pg'),
      name: project.title || '首页',
      title: project.title || '我的网页',
      page: project.page,
      elements: project.elements
    }];
    project.activePageId = project.pages[0].id;
    return;
  }
  var act = project.pages.filter(function (p) { return p.id === project.activePageId; })[0];
  if (!act) { act = project.pages[0]; project.activePageId = act.id; }
  /* 让当前编辑的 page / elements 与页面条目是同一个对象，避免两份数据 */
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
  toast('已切换到「' + (next.name || '页面') + '」');
};
V6.addPage = function () {
  var proj = state.project;
  V6.ensurePages(proj);
  var blank = newProject('新页面');
  blank.page.width = proj.page.width;
  var entry = {
    id: v6Id('pg'),
    name: '页面 ' + (proj.pages.length + 1),
    title: '新页面',
    page: blank.page,
    elements: []
  };
  pushHistory('page-add');
  proj.pages.push(entry);
  /* 直接载入新页面 */
  proj.activePageId = entry.id;
  proj.page = entry.page;
  proj.elements = entry.elements;
  proj.title = entry.title;
  state.selectedIds = []; state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('已新增一个空白页面');
};
V6.duplicatePage = function (id) {
  var proj = state.project;
  V6.ensurePages(proj);
  var src = proj.pages.filter(function (p) { return p.id === id; })[0];
  if (!src) return;
  pushHistory('page-dup');
  var copy = JSON.parse(JSON.stringify(src));
  copy.id = v6Id('pg');
  copy.name = (src.name || '页面') + ' 副本';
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
  toast('已复制这一页');
};
V6.deletePage = function (id) {
  var proj = state.project;
  V6.ensurePages(proj);
  if (proj.pages.length <= 1) { toast('至少要保留一页'); return; }
  var entry = proj.pages.filter(function (p) { return p.id === id; })[0];
  if (!entry) return;
  if (!confirm('删除页面「' + (entry.name || '页面') + '」？可以用 Ctrl+Z 撤销。')) return;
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
  toast('页面已删除');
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

/* 页面管理弹窗 */
V6.openPages = function () {
  openModal(function (body) {
    var proj = state.project;
    V6.ensurePages(proj);
    var list = mk('div', 'v6-pages');
    proj.pages.forEach(function (p, i) {
      var row = mk('div', 'v6-page-item' + (p.id === proj.activePageId ? ' active' : ''));
      var name = mk('input', 'inp v6-page-name');
      name.value = p.name || ('页面 ' + (i + 1));
      name.addEventListener('change', function () { V6.renamePage(p.id, name.value.trim() || ('页面 ' + (i + 1))); });
      var meta = mk('span', 'v6-page-meta', (p.elements ? p.elements.length : 0) + ' 个元素');
      var go = mk('button', 'btn-sm', '编辑这一页');
      go.type = 'button';
      go.addEventListener('click', function () { V6.switchPage(p.id); closeModal(); });
      var dup = mk('button', 'btn-sm', '复制');
      dup.type = 'button';
      dup.addEventListener('click', function () { V6.duplicatePage(p.id); closeModal(); V6.openPages(); });
      var del = mk('button', 'btn-sm danger', '删除');
      del.type = 'button';
      del.addEventListener('click', function () { V6.deletePage(p.id); closeModal(); V6.openPages(); });
      row.appendChild(name); row.appendChild(meta); row.appendChild(go); row.appendChild(dup); row.appendChild(del);
      list.appendChild(row);
    });
    body.appendChild(list);

    var actions = mk('div', 'v6-row-actions');
    [
      { label: '新增空白页', fn: function () { V6.addPage(); closeModal(); V6.openPages(); }, primary: true },
      { label: '新增手机版页面（390 宽）', fn: function () { V6.addPage(); state.project.page.width = 390; state.project.page.minHeight = 720; renderPage(); save(); closeModal(); V6.openPages(); } },
      { label: '导出整站 ZIP', fn: function () { closeModal(); V6.exportSite(); } }
    ].forEach(function (a) {
      var b = mk('button', a.primary ? 'tb tb-primary' : 'tb', a.label);
      b.type = 'button';
      b.addEventListener('click', a.fn);
      actions.appendChild(b);
    });
    body.appendChild(actions);

    body.appendChild(mk('p', 'hint', '整站导出后是 index.html + page-2.html … 这样的多个文件，放在同一个文件夹里，用按钮的「点击跳转」填 page-2.html 就能互相跳转。'));
    body.appendChild(mk('p', 'hint', '想做手机版，就新增一个 390 宽的页面单独排版——导出时会按屏幕宽度自动缩放，比在一页里塞两套布局更可靠。'));
  }, { title: '页面与站点', width: 'min(720px,92vw)' });
};

/* 整站导出：每页一个 HTML，打成一个 ZIP */
V6.exportSite = function () {
  var proj = state.project;
  V6.ensurePages(proj);
  var files = [];
  proj.pages.forEach(function (p, i) {
    var name = i === 0 ? 'index.html' : 'page-' + (i + 1) + '.html';
    var html = buildExportHTML({
      page: p.page,
      elements: p.elements,
      title: p.title || p.name || ('页面 ' + (i + 1))
    });
    files.push({ name: name, content: html });
  });
  var bytes = V6Zip.build(files);
  var blob = new Blob([bytes], { type: 'application/zip' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = safeName(proj.title || '我的站点') + '-site.zip';
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  toast('已导出 ' + files.length + ' 个页面的整站压缩包');
};

/* ===================================================================
   9. 导出前自检
   =================================================================== */
V6.selfCheck = function () {
  var out = [];
  var proj = state.project;
  var els = proj.elements || [];
  var W = proj.page.width;
  if (!String(proj.title || '').trim()) out.push({ level: 'warn', text: '页面还没有标题，浏览器标签会显示默认名字' });
  els.forEach(function (el) {
    var p = el.props || {};
    if (el.hidden) return;
    var name = (TYPE_META[el.type] ? TYPE_META[el.type].name : el.type);
    if (el.type === 'button' && (!p.href || p.href === '#')) out.push({ level: 'warn', text: '按钮「' + (p.text || name) + '」还没有填跳转地址' });
    if ((el.type === 'image' || el.type === 'video') && !String(p.src || '').trim()) out.push({ level: 'error', text: name + '还没有选文件或地址，导出后会显示空白' });
    if (el.type === 'image' && p.src && !String(p.alt || '').trim()) out.push({ level: 'warn', text: '图片「' + (p.alt || '未命名') + '」缺少替代说明，不利于搜索和读屏' });
    if (el.type === 'qr' && V6Bytes(p.qrText || '') > 53) out.push({ level: 'warn', text: '二维码内容超过 53 字节，会被截断，建议先用短链' });
    if (el.x + el.w > W + 1) out.push({ level: 'warn', text: name + '超出画布右边，导出后可能被裁掉' });
    if (el.y < 0) out.push({ level: 'warn', text: name + '跑到画布上方外面了' });
    if (['text', 'quote', 'alert', 'list', 'code'].indexOf(el.type) >= 0) {
      var node = pageNode(el.id);
      if (node && node.scrollHeight > el.h + 8) out.push({ level: 'warn', text: name + '的内容比框高，文字可能显示不全（可以点「按内容自动高度」）' });
    }
  });
  return out.slice(0, 12);
};

/* ===================================================================
   10. 部署指引
   =================================================================== */
V6.openDeploy = function () {
  var steps = [
    { t: '先导出', d: '点「导出网页」得到一个 .html，或者用「页面」里的「导出整站 ZIP」拿到多个页面。' },
    { t: '建一个仓库', d: '在 GitHub 新建 public 仓库，把导出的 index.html 传上去（网页上直接 Upload files 就行）。' },
    { t: '开 Pages', d: '仓库 Settings → Pages → Source 选 Deploy from a branch，分支选 main、目录选 /(root)，保存。' },
    { t: '等一两分钟', d: '地址是 https://你的用户名.github.io/仓库名/ ，之后每次替换 index.html 就会自动更新。' },
    { t: '想用自己的域名', d: '在 Pages 里填 Custom domain，再按提示到域名商加一条 CNAME 记录。' }
  ];
  openModal(function (body) {
    steps.forEach(function (s, i) {
      var d = mk('div', 'guide-step');
      d.innerHTML = '<div class="guide-num">' + (i + 1) + '</div><div><h4>' + s.t + '</h4><p>' + s.d + '</p></div>';
      body.appendChild(d);
    });
    var actions = mk('div', 'v6-row-actions');
    var zip = mk('button', 'tb', '导出整站 ZIP');
    zip.type = 'button';
    zip.addEventListener('click', function () { closeModal(); V6.exportSite(); });
    var single = mk('button', 'tb tb-primary', '导出当前页 HTML');
    single.type = 'button';
    single.addEventListener('click', function () { closeModal(); exportHTML(); });
    actions.appendChild(zip); actions.appendChild(single);
    body.appendChild(actions);
    body.appendChild(mk('p', 'hint', '导出的文件不依赖服务器和数据库，任何静态空间（GitHub Pages、Netlify、自己买的虚拟主机）都能放。'));
  }, { title: '把网页发到网上', width: 'min(640px,92vw)' });
};

/* ===================================================================
   11. 快捷键说明
   =================================================================== */
V6.openShortcuts = function () {
  var rows = [
    ['Ctrl + Z / Ctrl + Shift + Z', '撤销 / 重做'],
    ['Ctrl + C / Ctrl + V', '复制 / 粘贴元素（支持多选）'],
    ['Ctrl + D', '原地复制一份'],
    ['Ctrl + G / Ctrl + Shift + G', '成组 / 解组'],
    ['Delete / Backspace', '删除选中元素'],
    ['方向键（Shift 加速）', '微调位置 1 像素 / 10 像素'],
    ['Shift + 点击', '加选 / 减选元素'],
    ['空白处拖动', '框选多个元素'],
    ['Ctrl + 滚轮', '缩放画布'],
    ['Ctrl + 0 / Ctrl + 1', '适应窗口 / 回到 100%'],
    ['Ctrl + = / Ctrl + -', '放大 / 缩小'],
    ['Ctrl + S / Ctrl + Shift + S', '保存到本机 / 另存项目文件'],
    ['Ctrl + E', '直接导出网页'],
    ['双击文字 / Esc', '就地编辑 / 退出编辑'],
    ['Alt + 拖动', '临时关掉吸附']
  ];
  openModal(function (body) {
    var t = mk('table', 'v6-keys');
    rows.forEach(function (r) {
      var tr = mk('tr');
      tr.innerHTML = '<td><code>' + r[0] + '</code></td><td>' + r[1] + '</td>';
      t.appendChild(tr);
    });
    body.appendChild(t);
  }, { title: '快捷键', width: 'min(560px,92vw)' });
};

/* ===================================================================
   12. 模块分类
   =================================================================== */
V6.cats = [
  { id: 'all', name: '全部' },
  { id: 'layout', name: '布局' },
  { id: 'content', name: '内容' },
  { id: 'data', name: '数据' },
  { id: 'interactive', name: '交互' }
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

/* ===================================================================
   13. 画布里的交互预览（选项卡可点、表单不提交）
   =================================================================== */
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

/* ===================================================================
   14. 图片直接粘贴
   =================================================================== */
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
          el.props.alt = el.props.alt || '图片';
          refreshElement(el); save(); buildPanel();
          toast('图片已粘贴到画布');
        };
        reader.readAsDataURL(file);
        return;
      }
    }
  });
};

/* ===================================================================
   15. 页面面板补充分组
   =================================================================== */
V6.pageGroups = function (body) {
  V6.ensurePages(state.project);
  var proj = state.project;
  var cur = activeEntry();
  var pageRows = [];
  var info = mk('p', 'hint', '共 ' + proj.pages.length + ' 个页面，当前「' + (cur.name || '页面') + '」。');
  pageRows.push(info);
  pageRows.push(ctlButtons([
    { label: '页面管理', wide: true, onClick: V6.openPages },
    { label: '新增手机版页面（390 宽）', wide: true, onClick: function () { V6.addPage(); state.project.page.width = 390; state.project.page.minHeight = 720; renderPage(); save(); buildPanel(); } },
    { label: '导出整站 ZIP', wide: true, onClick: V6.exportSite }
  ]));
  body.appendChild(groupBox('页面与站点', pageRows));

  body.appendChild(groupBox('工具', [
    ctlButtons([
      { label: '历史步骤（' + hist.undo.length + ' 步）', wide: true, onClick: V6.openHistory },
      { label: '草稿快照（回滚用）', wide: true, onClick: V6.openSnapshots },
      { label: '我的主题 / 主题库', wide: true, onClick: openThemeGallery },
      { label: '快捷键说明', wide: true, onClick: V6.openShortcuts },
      { label: '把网页发到网上', wide: true, onClick: V6.openDeploy }
    ]),
    mk('p', 'hint', '标尺和辅助线：拖动顶部或左侧标尺拉出参考线，双击参考线可以删掉；吸附时会自动对齐到它。')
  ]));
};

/* ===================================================================
   16. 导出文件里的交互脚本
   =================================================================== */
V6.exportJs = function () {
  return [
    '(function(){',
    '  /* 选项卡 */',
    '  [].slice.call(document.querySelectorAll(".da-tabs")).forEach(function(t){',
    '    var btns=[].slice.call(t.querySelectorAll(".da-tab-btn")),panes=[].slice.call(t.querySelectorAll(".da-pane"));',
    '    btns.forEach(function(b){b.addEventListener("click",function(){',
    '      var i=Number(b.getAttribute("data-v6-tab")||0);',
    '      btns.forEach(function(x,k){x.classList.toggle("on",k===i);});',
    '      panes.forEach(function(p,k){p.classList.toggle("on",k===i);});',
    '    });});',
    '  });',
    '  /* 倒计时 */',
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
    '  /* 回到顶部 */',
    '  [].slice.call(document.querySelectorAll("[data-v6-totop]")).forEach(function(b){',
    '    b.addEventListener("click",function(e){e.preventDefault();window.scrollTo({top:0,behavior:"smooth"});});',
    '  });',
    '  /* 代码块复制 */',
    '  [].slice.call(document.querySelectorAll(".da-code-copy")).forEach(function(b){',
    '    b.addEventListener("click",function(){',
    '      var box=b.closest(".da-code"),code=box?box.querySelector("code"):null;',
    '      if(!code)return;var text=code.textContent||"";',
    '      function done(){b.textContent="已复制";setTimeout(function(){b.textContent="复制";},1400);}',
    '      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done,function(){});}',
    '      else{var ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");done();}catch(err){}ta.remove();}',
    '    });',
    '  });',
    '  /* 导航锚点平滑滚动 */',
    '  [].slice.call(document.querySelectorAll(".da-el--nav a[href^=\\"#\\"],.da-footer a[href^=\\"#\\"]")).forEach(function(a){',
    '    a.addEventListener("click",function(e){',
    '      var id=a.getAttribute("href").slice(1);if(!id)return;var t=document.getElementById(id);',
    '      if(t){e.preventDefault();t.scrollIntoView({behavior:"smooth",block:"start"});}',
    '    });',
    '  });',
    '})();'
  ].join('\n');
};

/* ---------- 导出前自检弹窗 ---------- */
V6.openCheck = function () {
  var issues = V6.selfCheck();
  openModal(function (body) {
    if (!issues.length) {
      body.appendChild(mk('p', 'hint', '检查完了：没有发现明显问题，可以直接导出。'));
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
    body.appendChild(mk('p', 'v6-sub', '共 ' + issues.length + ' 条提醒，大多是「忘了填地址」这类小问题：'));
    body.appendChild(ul);
  }, { title: '页面自检', width: 'min(600px,92vw)' });
};

/* ---------- 顶栏「更多」 ---------- */
V6.openMore = function () {
  openModal(function (body) {
    V6.ensurePages(state.project);
    var tools = mk('div', 'v6-row-actions');
    var items = [
      { label: '撤销历史（' + hist.undo.length + ' 步）', fn: V6.openHistory },
      { label: '草稿快照（回滚用）', fn: V6.openSnapshots },
      { label: '页面与站点（' + state.project.pages.length + ' 页）', fn: V6.openPages },
      { label: '页面自检', fn: V6.openCheck },
      { label: '导出整站 ZIP', fn: function () { V6.exportSite(); } },
      { label: '标尺与辅助线：' + (document.documentElement.getAttribute('data-rulers') === 'on' ? '开' : '关'), fn: function () { V6.toggleRulers(); } },
      { label: '快捷键说明', fn: V6.openShortcuts },
      { label: '把网页发到网上', fn: V6.openDeploy }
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
    body.appendChild(mk('p', 'hint', '多选：按住 Shift 点元素，或在空白处拖一个框；成组用 Ctrl+G。'));
  }, { title: '更多工具', width: 'min(620px,92vw)' });
};

/* ===================================================================
   17. 启动：把上面这些挂到界面上
   =================================================================== */
V6.boot = function () {
  /* 顶栏「更多」按钮 */
  var moreBtn = $('#btnMore');
  if (moreBtn) {
    moreBtn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      V6.openMore();
    });
  }
  /* 状态栏显示可撤销步数 */
  var bar = document.querySelector('.statusbar');
  if (bar && !$('#v6HistBadge')) {
    var badge = mk('span', 'v6-hist-badge', '0');
    badge.id = 'v6HistBadge';
    badge.title = '可撤销的步数';
    bar.appendChild(badge);
  }

  /* 标尺默认开（记住上次选择） */
  var rulersOn = LS.get('douya_rulers') !== '0';
  document.documentElement.setAttribute('data-rulers', rulersOn ? 'on' : 'off');
  if (rulersOn) { buildRulers(); V6.paintRulers(); }

  V6.bindCanvasInteractions();
  V6.bindPasteImage();

  /* 每次重绘后补画辅助线、多选框、标尺刻度 */
  var coreRenderPage = window.renderPage;
  window.renderPage = function () {
    var r = coreRenderPage.apply(this, arguments);
    V6.paintGuides();
    V6.paintRings();
    V6.paintRulers();
    return r;
  };

  /* Ctrl+Z 之后重建页面时也要重新连线 */
  var coreAfterHistory = window.afterHistory;
  window.afterHistory = function () {
    V6.ensurePages(state.project);
    var r = coreAfterHistory.apply(this, arguments);
    V6.bindCanvasInteractions();
    V6.paintGuides();
    V6.paintRulers();
    return r;
  };

  /* 记录最近一次自动保存，用于草稿箱提示 */
  V6.paintGuides();
  V6.paintRulers();
};
