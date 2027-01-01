/* ===================================================================
   豆芽HTML编辑器 · 属性面板 / 模块库 / 图层
   =================================================================== */
'use strict';

/* ---------- 基础控件 ---------- */
function mk(tag, cls, html) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}
function normColor(v, fb) {
  return /^#[0-9a-fA-F]{6}$/.test(v || '') ? v : (fb || '#ffffff');
}

function ctlText(label, value, onInput, opts) {
  opts = opts || {};
  var r = mk('div', 'row');
  r.appendChild(mk('label', null, label));
  var f = mk('div', 'field');
  var i = mk('input', 'inp' + (opts.mono ? ' inp-mono' : ''));
  i.type = 'text';
  i.value = value == null ? '' : value;
  if (opts.placeholder) i.placeholder = opts.placeholder;
  if (opts.maxLength) i.maxLength = opts.maxLength;
  i.addEventListener('input', function () { onInput(i.value); });
  f.appendChild(i); r.appendChild(f);
  return r;
}

function ctlNumber(label, value, onInput, opts) {
  opts = opts || {};
  var r = mk('div', 'row');
  r.appendChild(mk('label', null, label));
  var f = mk('div', 'field');
  var i = mk('input', 'inp');
  i.type = 'number';
  if (opts.min != null) i.min = opts.min;
  if (opts.max != null) i.max = opts.max;
  if (opts.step != null) i.step = opts.step;
  i.value = typeof value === 'number' ? Math.round(value * 100) / 100 : (value || 0);
  i.addEventListener('input', function () {
    var v = parseFloat(i.value);
    if (isNaN(v)) return;
    if (opts.min != null) v = Math.max(opts.min, v);
    if (opts.max != null) v = Math.min(opts.max, v);
    onInput(v);
  });
  f.appendChild(i);
  r.appendChild(f);
  return r;
}

function ctlColor(label, value, onInput) {
  var r = mk('div', 'row');
  r.appendChild(mk('label', null, label));
  var f = mk('div', 'field color-field');
  var wrap = mk('div', 'color-swatch');
  var inp = mk('input');
  inp.type = 'color';
  inp.value = normColor(value, '#ffffff');
  wrap.appendChild(inp);
  var txt = mk('input', 'inp');
  txt.type = 'text';
  txt.value = value || '';
  inp.addEventListener('input', function () { txt.value = inp.value; onInput(inp.value); });
  txt.addEventListener('change', function () {
    var v = txt.value.trim();
    if (/^#[0-9a-fA-F]{3,8}$/.test(v)) { inp.value = normColor(v, '#ffffff'); onInput(v); }
    else { txt.value = value || ''; }
  });
  f.appendChild(wrap); f.appendChild(txt);
  r.appendChild(f);
  return r;
}

function ctlRange(label, value, min, max, step, onInput, suffix) {
  var r = mk('div', 'row');
  r.appendChild(mk('label', null, label));
  var f = mk('div', 'field range-field');
  var i = mk('input');
  i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = value;
  var v = mk('span', 'range-val', value + (suffix || ''));
  i.addEventListener('input', function () {
    v.textContent = i.value + (suffix || '');
    onInput(parseFloat(i.value));
  });
  f.appendChild(i); f.appendChild(v);
  r.appendChild(f);
  return r;
}

function ctlSelect(label, options, value, onChange) {
  var r = mk('div', 'row');
  r.appendChild(mk('label', null, label));
  var f = mk('div', 'field');
  var s = mk('select', 'inp');
  options.forEach(function (o) {
    var op = mk('option', null, o.label);
    op.value = o.v;
    if (o.v === value) op.selected = true;
    s.appendChild(op);
  });
  s.addEventListener('change', function () { onChange(s.value); });
  f.appendChild(s); r.appendChild(f);
  return r;
}

function ctlSeg(label, options, value, onChange) {
  var r = mk('div', 'row');
  if (label) r.appendChild(mk('label', null, label));
  var f = mk('div', 'field');
  var seg = mk('div', 'seg');
  options.forEach(function (o) {
    var b = mk('button', o.v === value ? 'active' : '', o.label);
    b.type = 'button';
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('active'); });
      b.classList.add('active');
      onChange(o.v);
    });
    seg.appendChild(b);
  });
  f.appendChild(seg); r.appendChild(f);
  return r;
}

function ctlCheck(label, checked, onChange) {
  var r = mk('div', 'row');
  var f = mk('div', 'field check-row');
  var i = mk('input'); i.type = 'checkbox'; i.checked = !!checked;
  i.addEventListener('change', function () { onChange(i.checked); });
  var s = mk('span', null, label);
  f.appendChild(i); f.appendChild(s);
  r.appendChild(mk('label', null, ''));
  r.appendChild(f);
  return r;
}

function ctlButtons(buttons) {
  var r = mk('div', 'row');
  r.appendChild(mk('label', null, ''));
  var f = mk('div', 'field btn-row');
  buttons.forEach(function (b) {
    var n = mk('button', 'btn-sm' + (b.danger ? ' danger' : '') + (b.wide ? ' btn-wide' : ''), b.label);
    n.type = 'button';
    n.addEventListener('click', b.onClick);
    f.appendChild(n);
  });
  r.appendChild(f);
  return r;
}

function groupBox(title, rows) {
  var g = mk('section', 'pgroup');
  g.appendChild(mk('h4', null, title));
  rows.forEach(function (r) { if (r) g.appendChild(r); });
  return g;
}

/* ---------- 面板更新 ---------- */
function upd(patch, rebuild) {
  var el = findEl(state.selectedId);
  if (!el) return;
  pushHistory('prop-' + el.id);
  Object.assign(el.props, patch);
  refreshElement(el);
  save();
  if (rebuild) buildPanel();
}
function updAnim(patch, rebuild) {
  var el = findEl(state.selectedId);
  if (!el) return;
  pushHistory('anim-' + el.id);
  Object.assign(el.anim, patch);
  refreshElement(el);
  save();
  if (rebuild) buildPanel();
}
function updPos(patch) {
  var el = findEl(state.selectedId);
  if (!el) return;
  pushHistory('pos-' + el.id);
  Object.assign(el, patch);
  if (el.w < 10) el.w = 10;
  if (el.h < 10) el.h = 10;
  refreshElement(el);
  updateSelectionUI();
  applyZoom();
  save();
}

/* ---------- 元素面板 ---------- */
function buildPanel() {
  var host = $('#sidebarRight');
  if (!host) return;
  host.innerHTML = '';
  /* v6.0.0：多选时显示多选面板（对齐 / 分布 / 成组） */
  if (window.V6 && V6.multiPanel && state.selectedIds && state.selectedIds.length > 1) {
    host.appendChild(V6.multiPanel());
    return;
  }
  var el = findEl(state.selectedId);
  host.appendChild(el ? elementPanel(el) : pagePanel());
}

function elementPanel(el) {
  var wrap = document.createDocumentFragment();
  var p = el.props, meta = TYPE_META[el.type] || { icon: 'artboard', name: el.type };

  var head = mk('div', 'panel-head');
  head.innerHTML = '<span class="ph-ico">' + svgIcon(meta.icon, 16) + '</span><span class="ph-title">' + meta.name + '</span>' +
    '<div class="ph-actions">' +
    '<button class="ph-btn" data-a="dup" title="复制一份" aria-label="复制一份">' + svgIcon('duplicate', 16) + '</button>' +
    '<button class="ph-btn danger" data-a="del" title="删除 (Delete)" aria-label="删除">' + svgIcon('trash', 16) + '</button>' +
    '</div>';
  head.querySelector('[data-a=dup]').addEventListener('click', function () { duplicateElement(el.id); });
  head.querySelector('[data-a=del]').addEventListener('click', function () { deleteElement(el.id); });
  wrap.appendChild(head);

  var body = mk('div', 'pbody');
  wrap.appendChild(body);

  /* --- 内容 --- */
  var contentRows = [];
  if (el.type === 'text' || el.type === 'icon') {
    contentRows.push(ctlText('文字', p.text, function (v) { upd({ text: v }); }, { placeholder: '输入文字，可用 <br> 换行' }));
    contentRows.push(mk('p', 'hint', '小技巧：也可以直接在画布上双击文字修改。'));
  }
  if (el.type === 'button') {
    contentRows.push(ctlText('按钮文字', p.text, function (v) { upd({ text: v }); }));
    contentRows.push(ctlText('点击跳转', p.href, function (v) { upd({ href: v }); }, { placeholder: 'https://… 或 #anchor' }));
    contentRows.push(ctlSelect('打开方式', [{ v: '_self', label: '当前窗口' }, { v: '_blank', label: '新窗口' }], p.target, function (v) { upd({ target: v }); }));
    contentRows.push(ctlSelect('按钮样式', BTN_STYLES, p.btnStyle || 'solid', function (v) {
      upd(Object.assign({ btnStyle: v }, btnStyleProps(v)), true);
    }));
    contentRows.push(ctlSelect('悬停效果', [
      { v: 'none', label: '无' }, { v: 'lift', label: '上浮' }, { v: 'grow', label: '放大' },
      { v: 'glow', label: '发光' }, { v: 'darken', label: '变暗' }, { v: 'underline', label: '文字下划线' }
    ], p.hover, function (v) { upd({ hover: v }); }));
  }
  if (el.type === 'image') {
    var imgRow = mk('div', 'row');
    imgRow.appendChild(mk('label', null, '图片'));
    var imgField = mk('div', 'field');
    var upBtn = mk('button', 'btn-sm btn-wide', svgIcon('folder', 16) + ' 从电脑选择图片');
    upBtn.type = 'button';
    upBtn.addEventListener('click', function () { pickImageFor(el.id); });
    imgField.appendChild(upBtn);
    imgRow.appendChild(imgField);
    contentRows.push(imgRow);
    contentRows.push(ctlText('图片地址', p.src, function (v) { upd({ src: v.trim() }); }, { placeholder: 'https://…jpg / png' }));
    contentRows.push(ctlSelect('填充方式', [
      { v: 'cover', label: '裁剪铺满' }, { v: 'contain', label: '完整显示' }, { v: 'fill', label: '拉伸' }
    ], p.fit, function (v) { upd({ fit: v }); }));
    contentRows.push(ctlText('替代说明', p.alt, function (v) { upd({ alt: v }); }, { placeholder: '图片加载失败时显示' }));
    contentRows.push(mk('p', 'hint', '本地图片会被嵌入网页中，导出后不依赖原文件；但请尽量使用小于 1.5MB 的图片。'));
  }
  if (el.type === 'input') {
    contentRows.push(ctlText('占位提示', p.placeholder, function (v) { upd({ placeholder: v }); }));
    contentRows.push(ctlSelect('输入类型', [
      { v: 'text', label: '单行文字' }, { v: 'email', label: '邮箱' }, { v: 'tel', label: '电话' }, { v: 'password', label: '密码' }
    ], p.inputType, function (v) { upd({ inputType: v }); }));
  }
  if (el.type === 'video') {
    contentRows.push(ctlText('嵌入地址', p.src, function (v) { upd({ src: v.trim() }); }, { placeholder: 'https://player.bilibili.com/player.html?bvid=…' }));
    contentRows.push(mk('p', 'hint', '支持 B 站 / 腾讯视频等提供「嵌入代码」的平台，把 iframe 里的 src 地址粘贴到这里。'));
  }
  if (el.type === 'nav') {
    contentRows.push(ctlText('品牌名称', p.brand, function (v) { upd({ brand: v }); }));
    contentRows.push(ctlText('菜单项', p.links, function (v) { upd({ links: v }); }, { placeholder: '用逗号分隔，例如：首页,功能,价格' }));
    contentRows.push(ctlColor('品牌色', p.brandColor, function (v) { upd({ brandColor: v }); }));
    contentRows.push(ctlColor('菜单色', p.linkColor, function (v) { upd({ linkColor: v }); }));
  }
  if (el.type === 'html') {
    var codeRow = mk('div', 'row');
    codeRow.style.alignItems = 'flex-start';
    codeRow.appendChild(mk('label', null, '代码'));
    var cf = mk('div', 'field');
    var ta = mk('textarea', 'inp inp-mono');
    ta.rows = 8;
    ta.value = p.code || '';
    ta.addEventListener('input', function () { upd({ code: ta.value }, false); });
    cf.appendChild(ta);
    codeRow.appendChild(cf);
    contentRows.push(codeRow);
    contentRows.push(mk('p', 'hint', '这里的内容会原样放进网页，适合粘贴统计代码、第三方组件。'));
  }
  if (el.type === 'table') {
    var tblRow = mk('div', 'row');
    tblRow.style.alignItems = 'flex-start';
    tblRow.appendChild(mk('label', null, '表格内容'));
    var tf = mk('div', 'field');
    var ta = mk('textarea', 'inp');
    ta.rows = 5;
    ta.value = String(p.rows || '');
    ta.addEventListener('input', function () { upd({ rows: ta.value }, false); });
    tf.appendChild(ta);
    tblRow.appendChild(tf);
    contentRows.push(tblRow);
    contentRows.push(mk('p', 'hint', '第一行会当成表头；每行用 | 分隔单元格'));
  }
  if (el.type === 'progress') {
    contentRows.push(ctlNumber('百分比', p.value, function (v) { upd({ value: clamp(Math.round(v), 0, 100) }); }, { min: 0, max: 100, step: 1 }));
    contentRows.push(ctlText('进度说明', p.note || '', function (v) { upd({ note: v }); }, { placeholder: '可以留空' }));
    contentRows.push(ctlColor('进度颜色', p.barColor || '#2d5f3f', function (v) { upd({ barColor: v }); }));
  }
  if (el.type === 'badge') {
    contentRows.push(ctlText('标签文字', p.text || '', function (v) { upd({ text: v }); }));
    contentRows.push(ctlColor('背景色', p.badgeBg || '#e7f7f0', function (v) { upd({ badgeBg: v }); }));
    contentRows.push(ctlColor('文字色', p.badgeColor || '#2d5f3f', function (v) { upd({ badgeColor: v }); }));
  }
  if (el.type === 'alert') {
    contentRows.push(ctlText('提示文字', p.text || '', function (v) { upd({ text: v }); }));
    contentRows.push(ctlSelect('提示类型', [
      { v: 'info', label: '普通提示' }, { v: 'ok', label: '成功' }, { v: 'warn', label: '注意' }, { v: 'danger', label: '警示' }
    ], p.alertType || 'info', function (v) { upd({ alertType: v }); }));
    contentRows.push(mk('p', 'hint', '提示条自带一条细边框和左侧图标，适合放在表单上方或页面顶部说明情况。'));
  }
  if (el.type === 'stat') {
    contentRows.push(ctlText('数值', p.value == null ? '' : String(p.value), function (v) { upd({ value: v }); }));
    contentRows.push(ctlText('单位', p.unit || '', function (v) { upd({ unit: v }); }, { placeholder: '可以留空，例如 % 或 万' }));
    contentRows.push(ctlText('说明文字', p.label || '', function (v) { upd({ label: v }); }));
    contentRows.push(ctlColor('数字颜色', p.color || '#111827', function (v) { upd({ color: v }); }));
    contentRows.push(ctlColor('说明颜色', p.statLabelColor || '#6b7280', function (v) { upd({ statLabelColor: v }); }));
  }
  if (el.type === 'quote') {
    contentRows.push(ctlText('引用文字', p.text || '', function (v) { upd({ text: v }); }));
    contentRows.push(ctlText('作者', p.author || '', function (v) { upd({ author: v }); }, { placeholder: '可以留空' }));
    contentRows.push(ctlColor('竖线颜色', p.quoteColor || '#d8dee6', function (v) { upd({ quoteColor: v }); }));
  }
  if (el.type === 'list') {
    var listRow = mk('div', 'row');
    listRow.style.alignItems = 'flex-start';
    listRow.appendChild(mk('label', null, '列表内容'));
    var lf = mk('div', 'field');
    var lta = mk('textarea', 'inp');
    lta.rows = 5;
    lta.value = String(p.items || '');
    lta.addEventListener('input', function () { upd({ items: lta.value }, false); });
    lf.appendChild(lta);
    listRow.appendChild(lf);
    contentRows.push(listRow);
    contentRows.push(ctlSeg('标记', [{ v: 'ul', label: '圆点' }, { v: 'ol', label: '数字' }], p.ordered ? 'ol' : 'ul', function (v) { upd({ ordered: v === 'ol' }, true); }));
    contentRows.push(mk('p', 'hint', '一行一条，空行会被忽略。'));
  }
  if (el.type === 'carousel') {
    var slideRow = mk('div', 'row');
    slideRow.style.alignItems = 'flex-start';
    slideRow.appendChild(mk('label', null, '每屏文字'));
    var sf = mk('div', 'field');
    var sta = mk('textarea', 'inp');
    sta.rows = 4;
    sta.value = String(p.slides || '');
    sta.addEventListener('input', function () { upd({ slides: sta.value }, false); });
    sf.appendChild(sta);
    slideRow.appendChild(sf);
    contentRows.push(slideRow);
    contentRows.push(mk('p', 'hint', '每行一屏，最多 6 屏；背景色按顺序自动分配，导出后点小圆点就能切换。'));
  }
  if (el.type === 'card' || el.type === 'shape' || el.type === 'divider') {
    contentRows.push(mk('p', 'hint', el.type === 'card'
      ? '卡片是一个纯色/渐变容器：先放卡片，再把文字图片叠在它上面（图层顺序在下方调整）。'
      : '形状可作为色块、背景条或分隔线，用圆角可以做成圆形/胶囊。'));
  }
  /* v6.0.0：新增模块的内容设置由 js/v6-modules.js 提供 */
  if (window.V6 && V6.contentRows) V6.contentRows(el, contentRows);
  if (contentRows.length) body.appendChild(groupBox('内容', contentRows));

  /* --- 文字样式 --- */
  if (el.type === 'text' || el.type === 'button' || el.type === 'icon' || el.type === 'nav' || el.type === 'input' ||
      el.type === 'alert' || el.type === 'quote' || el.type === 'list' ||
      (window.V6 && V6.textStyle && V6.textStyle(el))) {
    body.appendChild(groupBox('文字与字体', [
      ctlNumber('字号', p.fontSize, function (v) { upd({ fontSize: v }); }, { min: 8, max: 200 }),
      ctlSelect('字重', [
        { v: 300, label: '细体 300' }, { v: 400, label: '常规 400' }, { v: 500, label: '中等 500' },
        { v: 600, label: '半粗 600' }, { v: 700, label: '加粗 700' }, { v: 800, label: '特粗 800' }
      ], p.fontWeight, function (v) { upd({ fontWeight: parseInt(v, 10) }); }),
      ctlRange('行高', p.lineHeight, 1, 2.4, 0.05, function (v) { upd({ lineHeight: v }); }, ''),
      ctlRange('字距', p.letterSpacing, -2, 8, 0.5, function (v) { upd({ letterSpacing: v }); }, 'px'),
      ctlColor('文字色', p.color, function (v) { upd({ color: v }); }),
      ctlSeg('水平对齐', [{ v: 'left', label: '左' }, { v: 'center', label: '中' }, { v: 'right', label: '右' }], p.align, function (v) { upd({ align: v }); }),
      ctlSeg('垂直对齐', [{ v: 'top', label: '上' }, { v: 'center', label: '中' }, { v: 'bottom', label: '下' }], p.valign, function (v) { upd({ valign: v }); }),
      ctlSelect('字体', FONT_OPTIONS, p.fontFamily, function (v) { upd({ fontFamily: v }); })
    ]));
  }

  /* --- 位置与大小 --- */
  var posRows = [
    ctlNumber('X', el.x, function (v) { updPos({ x: Math.round(v) }); }, { min: 0 }),
    ctlNumber('Y', el.y, function (v) { updPos({ y: Math.round(v) }); }, { min: 0 }),
    ctlNumber('宽', el.w, function (v) { updPos({ w: Math.round(v) }); }, { min: 16 }),
    ctlNumber('高', el.h, function (v) { updPos({ h: Math.round(v) }); }, { min: 16 })
  ];
  var alignField = mk('div', 'field mini-grid');
  [
    { i: 'alignLeft', h: 'left', title: '靠左' }, { i: 'alignCenterX', h: 'centerX', title: '水平居中' }, { i: 'alignRight', h: 'right', title: '靠右' },
    { i: 'alignTop', h: 'top', title: '靠上' }, { i: 'alignCenterY', h: 'centerY', title: '垂直居中' }, { i: 'alignBottom', h: 'bottom', title: '靠下' }
  ].forEach(function (b) {
    var n = mk('button', 'btn-sm btn-ico', svgIcon(b.i, 16));
    n.type = 'button'; n.title = b.title;
    n.addEventListener('click', function () { alignEl(b.h); });
    alignField.appendChild(n);
  });
  var alignRow = mk('div', 'row');
  alignRow.appendChild(mk('label', null, '对齐'));
  alignRow.appendChild(alignField);
  posRows.push(alignRow);
  if (el.type === 'text' || el.type === 'button') {
    posRows.push(ctlButtons([{ label: '按内容自动高度', wide: true, onClick: fitToContent }]));
  }
  body.appendChild(groupBox('位置与大小', posRows));

  /* --- 外观 --- */
  var lookRows = [
    ctlSeg('背景', [{ v: 'none', label: '透明' }, { v: 'color', label: '纯色' }, { v: 'gradient', label: '渐变' }], p.bgType, function (v) {
      upd({ bgType: v }, true);
    })
  ];
  if (p.bgType === 'color') lookRows.push(ctlColor('背景色', p.bgColor, function (v) { upd({ bgColor: v }); }));
  if (p.bgType === 'gradient') {
    lookRows.push(ctlColor('起始色', p.bgColor, function (v) { upd({ bgColor: v }); }));
    lookRows.push(ctlColor('结束色', p.bgColor2, function (v) { upd({ bgColor2: v }); }));
    lookRows.push(ctlRange('角度', p.bgAngle, 0, 360, 5, function (v) { upd({ bgAngle: v }); }, '°'));
  }
  lookRows.push(ctlRange('圆角', p.radius, 0, 200, 1, function (v) { upd({ radius: v }); }, 'px'));
  lookRows.push(ctlRange('内边距', p.padding, 0, 80, 1, function (v) { upd({ padding: v }); }, 'px'));
  lookRows.push(ctlRange('透明度', p.opacity, 0.1, 1, 0.05, function (v) { upd({ opacity: v }); }, ''));
  lookRows.push(ctlSelect('阴影', SHADOW_OPTIONS, p.shadow, function (v) { upd({ shadow: v }); }));
  body.appendChild(groupBox('外观', lookRows));

  body.appendChild(groupBox('边框', [
    ctlNumber('粗细', p.borderWidth, function (v) { upd({ borderWidth: v }); }, { min: 0, max: 20 }),
    ctlColor('颜色', p.borderColor, function (v) { upd({ borderColor: v }); })
  ]));

  /* --- 动效 --- */
  var animRows = [
    ctlSelect('动效', ANIMATIONS.map(function (a) { return { v: a.v, label: a.label }; }), el.anim.type, function (v) { updAnim({ type: v }, true); })
  ];
  if (el.anim.type !== 'none') {
    animRows.push(ctlSelect('触发时机', TRIGGERS, el.anim.trigger, function (v) { updAnim({ trigger: v }); }));
    animRows.push(ctlRange('时长', el.anim.duration, 200, 3000, 50, function (v) { updAnim({ duration: v }); }, 'ms'));
    animRows.push(ctlRange('延迟', el.anim.delay, 0, 2000, 50, function (v) { updAnim({ delay: v }); }, 'ms'));
    animRows.push(ctlSelect('缓动', EASES.map(function (e) { return { v: e.v, label: e.label }; }), el.anim.ease, function (v) { updAnim({ ease: v }); }));
    animRows.push(ctlCheck('循环播放', el.anim.loop, function (v) { updAnim({ loop: v }); }));
    animRows.push(ctlButtons([{ label: '播放看看', wide: true, onClick: function () { playAnim(el.id); } }]));
    animRows.push(mk('p', 'hint', '「滚动到它时」适合长页面：用户往下滚动，元素才出现。'));
  }
  body.appendChild(groupBox('动效', animRows));
  /* v6.0.0：质感预设、动效预设等补充分组 */
  if (window.V6 && V6.extraGroups) V6.extraGroups(el, body);

  /* --- 图层 --- */
  var layerRows = [
    ctlNumber('层级', el.z, function (v) { pushHistory('z-' + el.id); el.z = Math.round(v); refreshElement(el); save(); }, { min: -99 }),
    ctlButtons([
      { label: '置顶', onClick: function () { moveLayer(el.id, 'top'); } },
      { label: '上移', onClick: function () { moveLayer(el.id, 'up'); } },
      { label: '下移', onClick: function () { moveLayer(el.id, 'down'); } },
      { label: '置底', onClick: function () { moveLayer(el.id, 'bottom'); } }
    ]),
    ctlCheck('锁定位置（防止误拖）', el.locked, function (v) { pushHistory('lock-' + el.id); el.locked = v; refreshElement(el); updateSelectionUI(); save(); }),
    ctlCheck('在页面上隐藏', el.hidden, function (v) { pushHistory('hide-' + el.id); el.hidden = v; renderPage(); refreshLayers(); save(); })
  ];
  body.appendChild(groupBox('图层', layerRows));

  return wrap;
}

function playAnim(id) {
  var el = findEl(id);
  if (!el || el.anim.type === 'none') { toast('先选择一个动效'); return; }
  var node = pageNode(id);
  if (!node) return;
  var page = $('#page');
  page.classList.add('da-anim-on');
  node.classList.remove('da-in', 'da-clicked');
  void node.offsetWidth;
  if (el.anim.trigger === 'scroll') node.classList.add('da-in');
  if (el.anim.trigger === 'click') node.classList.add('da-clicked');
  if (el.anim.trigger === 'hover') toast('把鼠标移到元素上就能看到效果');
  clearTimeout(playAnim._t);
  playAnim._t = setTimeout(function () {
    if (!state.previewing) page.classList.remove('da-anim-on');
  }, (el.anim.duration || 700) + (el.anim.delay || 0) + 700);
}

/* ---------- 页面面板 ---------- */
function pagePanel() {
  var frag = document.createDocumentFragment();
  var p = state.project.page;
  var head = mk('div', 'panel-head');
  head.innerHTML = '<span class="ph-ico">' + svgIcon('page', 16) + '</span><span class="ph-title">页面设置</span>';
  frag.appendChild(head);

  var body = mk('div', 'pbody');
  frag.appendChild(body);

  body.appendChild(groupBox('页面信息', [
    ctlText('网页标题', state.project.title, function (v) { state.project.title = v; save(); }, { placeholder: '显示在浏览器标签上' }),
    ctlNumber('画布宽度', p.width, function (v) { p.width = clamp(Math.round(v), 320, 2400); renderPage(); save(); }, { min: 320, max: 2400, step: 10 }),
    ctlNumber('最小高度', p.minHeight, function (v) { p.minHeight = clamp(Math.round(v), 400, 6000); renderPage(); save(); }, { min: 400, max: 6000, step: 50 })
  ]));

  /* 主题色卡：一排 10 个，点一下就换整页配色 */
  var themeRow = mk('div', 'row theme-row');
  themeRow.style.alignItems = 'flex-start';
  themeRow.appendChild(mk('label', null, '配色'));
  var themeField = mk('div', 'field theme-swatches');
  PAGE_THEMES.forEach(function (t) {
    var b = mk('button', 'theme-swatch' + ((p.theme || 'forest') === t.id ? ' active' : ''));
    b.type = 'button';
    b.title = t.name;
    b.setAttribute('data-theme', t.id);
    b.style.background = t.bgType === 'gradient'
      ? 'linear-gradient(' + t.bgAngle + 'deg,' + t.bgColor + ',' + t.bgColor2 + ')'
      : t.bgColor;
    b.innerHTML = '<span style="background:' + t.accent + '"></span>';
    b.addEventListener('click', function () { applyThemePreset(t.id); });
    themeField.appendChild(b);
  });
  themeRow.appendChild(themeField);
  body.appendChild(groupBox('主题', [
    themeRow,
    ctlButtons([
      { label: '打开主题库（10 套）', wide: true, onClick: openThemeGallery }
    ]),
    mk('p', 'hint', '主题换的是整页背景、全局字体和强调色；之后新加的按钮、进度条、标签会用这套强调色。')
  ]));

  body.appendChild(groupBox('网格', [
    ctlSelect('吸附步长', [{ v: 4, label: '4 像素' }, { v: 8, label: '8 像素' }, { v: 16, label: '16 像素' }], state.gridStep || 8, function (v) {
      state.gridStep = parseInt(v, 10) || 8;
      toast('吸附步长已改为 ' + state.gridStep + ' 像素');
    })
  ]));

  body.appendChild(groupBox('搜索与分享', [
    ctlText('页面描述', state.project.desc || '', function (v) { state.project.desc = v; save(); }, { placeholder: '一句话说明这个页面是干什么的' }),
    ctlText('关键词', state.project.keywords || '', function (v) { state.project.keywords = v; save(); }, { placeholder: '用逗号分隔，例如：作品集,前端' }),
    mk('p', 'hint', '这两项会写进导出页面的 meta description 与分享卡片，搜索引擎和社交平台能读到')
  ]));

  var bgRows = [
    ctlSeg('页面背景', [{ v: 'color', label: '纯色' }, { v: 'gradient', label: '渐变' }], p.bgType === 'gradient' ? 'gradient' : 'color', function (v) {
      p.bgType = v; renderPage(); save(); buildPanel();
    })
  ];
  if (p.bgType === 'gradient') {
    bgRows.push(ctlColor('起始色', p.bgColor, function (v) { p.bgColor = v; renderPage(); save(); }));
    bgRows.push(ctlColor('结束色', p.bgColor2, function (v) { p.bgColor2 = v; renderPage(); save(); }));
    bgRows.push(ctlRange('角度', p.bgAngle, 0, 360, 5, function (v) { p.bgAngle = v; renderPage(); save(); }, '°'));
  } else {
    bgRows.push(ctlColor('背景色', p.bgColor, function (v) { p.bgColor = v; renderPage(); save(); }));
  }
  bgRows.push(ctlSelect('全局字体', FONT_OPTIONS, p.font, function (v) { p.font = v; renderPage(); save(); }));
  body.appendChild(groupBox('背景', bgRows));

  var stat = mk('div', 'pgroup');
  stat.innerHTML = '<h4>统计</h4><p class="hint">当前页面共 <b>' + state.project.elements.length + '</b> 个元素，画布尺寸 ' +
    p.width + ' × ' + pageHeight() + '。</p>';
  body.appendChild(stat);

  /* v6.0.0：多页面站点、草稿快照、我的主题、部署指引 */
  if (window.V6 && V6.pageGroups) V6.pageGroups(body);

  body.appendChild(groupBox('快速开始', [
    ctlButtons([
      { label: svgIcon('layout', 16) + ' 套用模板', wide: true, onClick: function () { switchTab('templates'); } },
      { label: svgIcon('image', 16) + ' 添加图片', wide: true, onClick: function () { addElement('image'); } }
    ])
  ]));

  body.appendChild(groupBox('危险操作', [
    ctlButtons([{ label: '清空页面所有元素', danger: true, wide: true, onClick: clearAll }])
  ]));

  return frag;
}

function clearAll() {
  if (!state.project.elements.length) { toast('页面已经是空的'); return; }
  if (!confirm('确定清空页面上的所有元素吗？这一步可以用 Ctrl+Z 撤销。')) return;
  pushHistory();
  state.project.elements = [];
  state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('已清空');
}

/* ---------- 模块库 ---------- */
function buildModules() {
  var grid = $('#moduleGrid');
  if (!grid) return;
  grid.innerHTML = '';
  MODULES.forEach(function (m) {
    var card = mk('div', 'module-card', '<span class="mi">' + svgIcon(m.icon, 20) + '</span><span class="mn">' + m.name + '</span>');
    card.draggable = true;
    card.setAttribute('data-type', m.type);
    card.setAttribute('data-name', m.name);
    card.title = '点击添加，或拖到画布上指定位置';
    card.addEventListener('dragstart', function (e) {
      e.dataTransfer.setData('text/plain', m.type);
      e.dataTransfer.effectAllowed = 'copy';
    });
    card.addEventListener('click', function () { addElement(m.type); });
    grid.appendChild(card);
  });
  var search = $('#moduleSearch');
  if (search && !search._wired) {
    search._wired = true;
    search.addEventListener('input', function () { filterModules(search.value); });
  }
  if (search && search.value) filterModules(search.value);
  /* v6.0.0：模块分类（全部/布局/内容/数据/交互） */
  if (window.V6 && V6.afterBuildModules) V6.afterBuildModules();
}

/* 模块搜索：按模块名或类型过滤，模块多了也能一眼找到 */
function filterModules(q) {
  var s = String(q || '').trim().toLowerCase();
  $$('#moduleGrid .module-card').forEach(function (c) {
    var name = String(c.getAttribute('data-name') || '').toLowerCase();
    var type = String(c.getAttribute('data-type') || '').toLowerCase();
    var hit = !s || name.indexOf(s) >= 0 || type.indexOf(s) >= 0;
    if (hit && window.V6 && V6.matchesCat && !V6.matchesCat(c)) hit = false;
    c.style.display = hit ? '' : 'none';
  });
  if (window.V6 && V6.afterFilter) V6.afterFilter();
}

/* ---------- 模板 ---------- */
function buildTemplates() {
  var list = $('#templateList');
  if (!list) return;
  list.innerHTML = '';
  (window.TEMPLATES || []).forEach(function (t) {
    var en = window.TEMPLATE_EN && window.TEMPLATE_EN[t.id];
    var useEn = !!(en && window.I18N && I18N.getLang() === 'en');
    var card = mk('div', 'template-card');
    var thumb = mk('div', 'tpl-thumb');
    thumb.style.background = t.thumbBg;
    thumb.innerHTML = '<div class="tpl-glyph">' + svgIcon(t.icon, 24) + '</div>' +
      '<div class="tpl-bar" style="left:12px;top:12px;width:38px;height:6px"></div>' +
      '<div class="tpl-bar tpl-bar-2" style="left:12px;top:26px;width:78px;height:5px"></div>' +
      '<div class="tpl-bar tpl-bar-btn" style="left:12px;bottom:14px;width:46px;height:14px"></div>';
    var meta = mk('div', 'tpl-meta');
    meta.innerHTML = '<div class="tpl-name">' + (useEn ? en.name : t.name) + '</div><div class="tpl-desc">' +
      (useEn ? en.desc : t.desc) + '</div>';
    card.appendChild(thumb); card.appendChild(meta);
    card.addEventListener('click', function () { applyTemplate(t); });
    list.appendChild(card);
  });
}

function applyTemplate(t) {
  if (state.project.elements.length && !confirm('套用模板会替换当前页面内容，确定继续吗？（可用 Ctrl+Z 撤销）')) return;
  pushHistory();
  var project = t.build();
  state.project = migrate(project);
  state.selectedId = null;
  state.selectedIds = [];
  if (window.V6 && V6.ensurePages) V6.ensurePages(state.project);
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('已套用「' + t.name + '」');
}

/* ---------- 图层列表 ---------- */
function layerName(el) {
  var p = el.props;
  var raw = '';
  if (el.type === 'nav') raw = p.brand || '';
  else if (p.text) raw = String(p.text).replace(/<[^>]+>/g, ' ');
  if (!raw && window.V6 && V6.layerLabel) raw = V6.layerLabel(el) || '';
  if (!raw && el.type === 'image') raw = '图片';
  if (!raw && el.type === 'html') raw = 'HTML 片段';
  raw = raw.replace(/\s+/g, ' ').trim();
  if (raw.length > 13) raw = raw.slice(0, 13) + '…';
  return raw || (TYPE_META[el.type] ? TYPE_META[el.type].name : el.type);
}

function refreshLayers() {
  var list = $('#layerList');
  if (!list) return;
  list.innerHTML = '';
  if (!state.project.elements.length) {
    list.innerHTML = '<div class="layer-empty">还没有元素<br>先从「模块」里添加一个吧</div>';
    return;
  }
  var items = state.project.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
  items.forEach(function (el) {
    var item = mk('div', 'layer-item' + (el.id === state.selectedId ? ' active' : ''));
    item.innerHTML = '<span class="li-ico">' + svgIcon(TYPE_META[el.type] ? TYPE_META[el.type].icon : 'artboard', 16) + '</span>' +
      '<span class="li-name">' + escapeText(layerName(el)) + '</span>';
    var eye = mk('button', 'li-btn', svgIcon(el.hidden ? 'eyeOff' : 'eye', 16));
    eye.title = el.hidden ? '显示' : '隐藏';
    eye.addEventListener('click', function (e) {
      e.stopPropagation();
      pushHistory('eye-' + el.id);
      el.hidden = !el.hidden;
      renderPage(); refreshLayers(); save();
    });
    var lock = mk('button', 'li-btn', svgIcon(el.locked ? 'lock' : 'unlock', 16));
    lock.title = el.locked ? '解锁' : '锁定位置';
    lock.addEventListener('click', function (e) {
      e.stopPropagation();
      pushHistory('lock-' + el.id);
      el.locked = !el.locked;
      refreshElement(el); refreshLayers(); save();
    });
    item.appendChild(eye); item.appendChild(lock);
    item.addEventListener('click', function () { select(el.id); });
    list.appendChild(item);
  });
  /* v6.0.0：多选高亮、成组缩进、拖拽改层级 */
  if (window.V6 && V6.afterLayers) V6.afterLayers(list);
}

/* ---------- 图片选择 ---------- */
function pickImageFor(id) {
  var input = $('#fileImage');
  input.value = '';
  input.onchange = function () {
    var file = input.files && input.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('请选择图片文件'); return; }
    if (file.size > 4 * 1024 * 1024) { toast('图片超过 4MB，建议先压缩'); }
    var reader = new FileReader();
    reader.onload = function () {
      var el = findEl(id);
      if (!el) return;
      pushHistory('img-' + id);
      el.props.src = reader.result;
      if (el.props.alt == null) el.props.alt = '';
      refreshElement(el);
      save(); buildPanel();
      toast('图片已插入');
    };
    reader.readAsDataURL(file);
  };
  input.click();
}
