/* ===================================================================
   Douya HTML Studio · properties / modules / layers
   =================================================================== */
'use strict';

/* ---------- basic controls ---------- */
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

/* ---------- panel refresh ---------- */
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

/* ---------- element panel ---------- */
function buildPanel() {
  var host = $('#sidebarRight');
  if (!host) return;
  host.innerHTML = '';
  /* v6.0.0: multi-select panel (align / distribute / group) */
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
    '<button class="ph-btn" data-a="dup" title="Duplicate" aria-label="Duplicate">' + svgIcon('duplicate', 16) + '</button>' +
    '<button class="ph-btn danger" data-a="del" title="Delete (Delete)" aria-label="Delete">' + svgIcon('trash', 16) + '</button>' +
    '</div>';
  head.querySelector('[data-a=dup]').addEventListener('click', function () { duplicateElement(el.id); });
  head.querySelector('[data-a=del]').addEventListener('click', function () { deleteElement(el.id); });
  wrap.appendChild(head);

  var body = mk('div', 'pbody');
  wrap.appendChild(body);

  /* --- content --- */
  var contentRows = [];
  if (el.type === 'text' || el.type === 'icon') {
    contentRows.push(ctlText('Text', p.text, function (v) { upd({ text: v }); }, { placeholder: 'Enter text; use <br> for a line break' }));
    contentRows.push(mk('p', 'hint', 'Tip: you can also double-click text on the canvas to edit it.'));
  }
  if (el.type === 'button') {
    contentRows.push(ctlText('Button text', p.text, function (v) { upd({ text: v }); }));
    contentRows.push(ctlText('Click to open', p.href, function (v) { upd({ href: v }); }, { placeholder: 'https://… or #anchor' }));
    contentRows.push(ctlSelect('Open with', [{ v: '_self', label: 'Same window' }, { v: '_blank', label: 'New window' }], p.target, function (v) { upd({ target: v }); }));
    contentRows.push(ctlSelect('Button style', BTN_STYLES, p.btnStyle || 'solid', function (v) {
      upd(Object.assign({ btnStyle: v }, btnStyleProps(v)), true);
    }));
    contentRows.push(ctlSelect('Hover effect', [
      { v: 'none', label: 'None' }, { v: 'lift', label: 'Lift' }, { v: 'grow', label: 'Grow' },
      { v: 'glow', label: 'Glow' }, { v: 'darken', label: 'Darken' }, { v: 'underline', label: 'Underline' }
    ], p.hover, function (v) { upd({ hover: v }); }));
  }
  if (el.type === 'image') {
    var imgRow = mk('div', 'row');
    imgRow.appendChild(mk('label', null, 'Image'));
    var imgField = mk('div', 'field');
    var upBtn = mk('button', 'btn-sm btn-wide', svgIcon('folder', 16) + ' Choose image from computer');
    upBtn.type = 'button';
    upBtn.addEventListener('click', function () { pickImageFor(el.id); });
    imgField.appendChild(upBtn);
    imgRow.appendChild(imgField);
    contentRows.push(imgRow);
    contentRows.push(ctlText('Image URL', p.src, function (v) { upd({ src: v.trim() }); }, { placeholder: 'https://…jpg / png' }));
    contentRows.push(ctlSelect('Fit mode', [
      { v: 'cover', label: 'Cover' }, { v: 'contain', label: 'Contain' }, { v: 'fill', label: 'Stretch' }
    ], p.fit, function (v) { upd({ fit: v }); }));
    contentRows.push(ctlText('Alt text', p.alt, function (v) { upd({ alt: v }); }, { placeholder: 'Shown when an image fails to load' }));
    contentRows.push(mk('p', 'hint', 'Local images are embedded into the page, so the export does not depend on the original file. Please keep images under 1.5MB.'));
  }
  if (el.type === 'input') {
    contentRows.push(ctlText('Placeholder', p.placeholder, function (v) { upd({ placeholder: v }); }));
    contentRows.push(ctlSelect('Input type', [
      { v: 'text', label: 'Single line text' }, { v: 'email', label: 'Email' }, { v: 'tel', label: 'Tel' }, { v: 'password', label: 'Password' }
    ], p.inputType, function (v) { upd({ inputType: v }); }));
  }
  if (el.type === 'video') {
    contentRows.push(ctlText('Embed URL', p.src, function (v) { upd({ src: v.trim() }); }, { placeholder: 'https://player.bilibili.com/player.html?bvid=…' }));
    contentRows.push(mk('p', 'hint', 'For platforms that give you an embed code (Bilibili, Tencent Video, YouTube...), paste the iframe src URL here.'));
  }
  if (el.type === 'nav') {
    contentRows.push(ctlText('Brand name', p.brand, function (v) { upd({ brand: v }); }));
    contentRows.push(ctlText('Links', p.links, function (v) { upd({ links: v }); }, { placeholder: 'Comma separated, e.g. Home,Features,Pricing' }));
    contentRows.push(ctlColor('Brand color', p.brandColor, function (v) { upd({ brandColor: v }); }));
    contentRows.push(ctlColor('Link color', p.linkColor, function (v) { upd({ linkColor: v }); }));
  }
  if (el.type === 'html') {
    var codeRow = mk('div', 'row');
    codeRow.style.alignItems = 'flex-start';
    codeRow.appendChild(mk('label', null, 'Code'));
    var cf = mk('div', 'field');
    var ta = mk('textarea', 'inp inp-mono');
    ta.rows = 8;
    ta.value = p.code || '';
    ta.addEventListener('input', function () { upd({ code: ta.value }, false); });
    cf.appendChild(ta);
    codeRow.appendChild(cf);
    contentRows.push(codeRow);
    contentRows.push(mk('p', 'hint', 'The content goes into the page as-is; handy for analytics code or third-party widgets.'));
  }
  if (el.type === 'table') {
    var tblRow = mk('div', 'row');
    tblRow.style.alignItems = 'flex-start';
    tblRow.appendChild(mk('label', null, 'Table content'));
    var tf = mk('div', 'field');
    var ta = mk('textarea', 'inp');
    ta.rows = 5;
    ta.value = String(p.rows || '');
    ta.addEventListener('input', function () { upd({ rows: ta.value }, false); });
    tf.appendChild(ta);
    tblRow.appendChild(tf);
    contentRows.push(tblRow);
    contentRows.push(mk('p', 'hint', 'The first row becomes the header; separate cells with |'));
  }
  if (el.type === 'progress') {
    contentRows.push(ctlNumber('Percent', p.value, function (v) { upd({ value: clamp(Math.round(v), 0, 100) }); }, { min: 0, max: 100, step: 1 }));
    contentRows.push(ctlText('Progress label', p.note || '', function (v) { upd({ note: v }); }, { placeholder: 'Can be empty' }));
    contentRows.push(ctlColor('Progress colour', p.barColor || '#2d5f3f', function (v) { upd({ barColor: v }); }));
  }
  if (el.type === 'badge') {
    contentRows.push(ctlText('Badge text', p.text || '', function (v) { upd({ text: v }); }));
    contentRows.push(ctlColor('Background', p.badgeBg || '#e7f7f0', function (v) { upd({ badgeBg: v }); }));
    contentRows.push(ctlColor('Text color', p.badgeColor || '#2d5f3f', function (v) { upd({ badgeColor: v }); }));
  }
  if (el.type === 'alert') {
    contentRows.push(ctlText('Notice text', p.text || '', function (v) { upd({ text: v }); }));
    contentRows.push(ctlSelect('Notice type', [
      { v: 'info', label: 'Info' }, { v: 'ok', label: 'Success' }, { v: 'warn', label: 'Warning' }, { v: 'danger', label: 'Danger' }
    ], p.alertType || 'info', function (v) { upd({ alertType: v }); }));
    contentRows.push(mk('p', 'hint', 'A notice bar comes with a hairline border and a leading icon. Good above a form or at the top of a page.'));
  }
  if (el.type === 'stat') {
    contentRows.push(ctlText('Value', p.value == null ? '' : String(p.value), function (v) { upd({ value: v }); }));
    contentRows.push(ctlText('Unit', p.unit || '', function (v) { upd({ unit: v }); }, { placeholder: 'Optional, e.g. % or k' }));
    contentRows.push(ctlText('Caption', p.label || '', function (v) { upd({ label: v }); }));
    contentRows.push(ctlColor('Number colour', p.color || '#111827', function (v) { upd({ color: v }); }));
    contentRows.push(ctlColor('Caption colour', p.statLabelColor || '#6b7280', function (v) { upd({ statLabelColor: v }); }));
  }
  if (el.type === 'quote') {
    contentRows.push(ctlText('Quote text', p.text || '', function (v) { upd({ text: v }); }));
    contentRows.push(ctlText('Author', p.author || '', function (v) { upd({ author: v }); }, { placeholder: 'Can be empty' }));
    contentRows.push(ctlColor('Rule colour', p.quoteColor || '#d8dee6', function (v) { upd({ quoteColor: v }); }));
  }
  if (el.type === 'list') {
    var listRow = mk('div', 'row');
    listRow.style.alignItems = 'flex-start';
    listRow.appendChild(mk('label', null, 'List items'));
    var lf = mk('div', 'field');
    var lta = mk('textarea', 'inp');
    lta.rows = 5;
    lta.value = String(p.items || '');
    lta.addEventListener('input', function () { upd({ items: lta.value }, false); });
    lf.appendChild(lta);
    listRow.appendChild(lf);
    contentRows.push(listRow);
    contentRows.push(ctlSeg('Marker', [{ v: 'ul', label: 'Bullets' }, { v: 'ol', label: 'Numbers' }], p.ordered ? 'ol' : 'ul', function (v) { upd({ ordered: v === 'ol' }, true); }));
    contentRows.push(mk('p', 'hint', 'One item per line. Blank lines are ignored.'));
  }
  if (el.type === 'carousel') {
    var slideRow = mk('div', 'row');
    slideRow.style.alignItems = 'flex-start';
    slideRow.appendChild(mk('label', null, 'Slide text'));
    var sf = mk('div', 'field');
    var sta = mk('textarea', 'inp');
    sta.rows = 4;
    sta.value = String(p.slides || '');
    sta.addEventListener('input', function () { upd({ slides: sta.value }, false); });
    sf.appendChild(sta);
    slideRow.appendChild(sf);
    contentRows.push(slideRow);
    contentRows.push(mk('p', 'hint', 'One slide per line, up to 6. Background colours are assigned in order, and the dots switch slides in the exported file.'));
  }
  if (el.type === 'card' || el.type === 'shape' || el.type === 'divider') {
    contentRows.push(mk('p', 'hint', el.type === 'card'
      ? 'A card is a solid or gradient container: add the card first, then layer text and images on top (adjust layer order below).'
      : 'A shape works as a color block, background bar or divider; use radius for circles and pills.'));
  }
  /* v6.0.0: content settings for the new modules come from js/v6-modules.js */
  if (window.V6 && V6.contentRows) V6.contentRows(el, contentRows);
  if (contentRows.length) body.appendChild(groupBox('Content', contentRows));

  /* --- text styles --- */
  if (el.type === 'text' || el.type === 'button' || el.type === 'icon' || el.type === 'nav' || el.type === 'input' ||
      el.type === 'alert' || el.type === 'quote' || el.type === 'list' ||
      (window.V6 && V6.textStyle && V6.textStyle(el))) {
    body.appendChild(groupBox('Text and font', [
      ctlNumber('Size', p.fontSize, function (v) { upd({ fontSize: v }); }, { min: 8, max: 200 }),
      ctlSelect('Weight', [
        { v: 300, label: 'Light 300' }, { v: 400, label: 'Regular 400' }, { v: 500, label: 'Medium 500' },
        { v: 600, label: 'Semibold 600' }, { v: 700, label: 'Bold 700' }, { v: 800, label: 'ExtraBold 800' }
      ], p.fontWeight, function (v) { upd({ fontWeight: parseInt(v, 10) }); }),
      ctlRange('Line height', p.lineHeight, 1, 2.4, 0.05, function (v) { upd({ lineHeight: v }); }, ''),
      ctlRange('Letter spacing', p.letterSpacing, -2, 8, 0.5, function (v) { upd({ letterSpacing: v }); }, 'px'),
      ctlColor('Text color', p.color, function (v) { upd({ color: v }); }),
      ctlSeg('Horizontal align', [{ v: 'left', label: 'Left' }, { v: 'center', label: 'Center' }, { v: 'right', label: 'Right' }], p.align, function (v) { upd({ align: v }); }),
      ctlSeg('Vertical align', [{ v: 'top', label: 'Top' }, { v: 'center', label: 'Center' }, { v: 'bottom', label: 'Bottom' }], p.valign, function (v) { upd({ valign: v }); }),
      ctlSelect('Font', FONT_OPTIONS, p.fontFamily, function (v) { upd({ fontFamily: v }); })
    ]));
  }

  /* --- position and size --- */
  var posRows = [
    ctlNumber('X', el.x, function (v) { updPos({ x: Math.round(v) }); }, { min: 0 }),
    ctlNumber('Y', el.y, function (v) { updPos({ y: Math.round(v) }); }, { min: 0 }),
    ctlNumber('W', el.w, function (v) { updPos({ w: Math.round(v) }); }, { min: 16 }),
    ctlNumber('H', el.h, function (v) { updPos({ h: Math.round(v) }); }, { min: 16 })
  ];
  var alignField = mk('div', 'field mini-grid');
  [
    { i: 'alignLeft', h: 'left', title: 'Left' }, { i: 'alignCenterX', h: 'centerX', title: 'Center' }, { i: 'alignRight', h: 'right', title: 'Right' },
    { i: 'alignTop', h: 'top', title: 'Top' }, { i: 'alignCenterY', h: 'centerY', title: 'Middle' }, { i: 'alignBottom', h: 'bottom', title: 'Bottom' }
  ].forEach(function (b) {
    var n = mk('button', 'btn-sm btn-ico', svgIcon(b.i, 16));
    n.type = 'button'; n.title = b.title;
    n.addEventListener('click', function () { alignEl(b.h); });
    alignField.appendChild(n);
  });
  var alignRow = mk('div', 'row');
  alignRow.appendChild(mk('label', null, 'Align'));
  alignRow.appendChild(alignField);
  posRows.push(alignRow);
  if (el.type === 'text' || el.type === 'button') {
    posRows.push(ctlButtons([{ label: 'Auto height by content', wide: true, onClick: fitToContent }]));
  }
  body.appendChild(groupBox('Position and size', posRows));

  /* --- look --- */
  var lookRows = [
    ctlSeg('Background', [{ v: 'none', label: 'Transparent' }, { v: 'color', label: 'Solid' }, { v: 'gradient', label: 'Gradient' }], p.bgType, function (v) {
      upd({ bgType: v }, true);
    })
  ];
  if (p.bgType === 'color') lookRows.push(ctlColor('Background', p.bgColor, function (v) { upd({ bgColor: v }); }));
  if (p.bgType === 'gradient') {
    lookRows.push(ctlColor('Start color', p.bgColor, function (v) { upd({ bgColor: v }); }));
    lookRows.push(ctlColor('End color', p.bgColor2, function (v) { upd({ bgColor2: v }); }));
    lookRows.push(ctlRange('Angle', p.bgAngle, 0, 360, 5, function (v) { upd({ bgAngle: v }); }, '°'));
  }
  lookRows.push(ctlRange('Radius', p.radius, 0, 200, 1, function (v) { upd({ radius: v }); }, 'px'));
  lookRows.push(ctlRange('Padding', p.padding, 0, 80, 1, function (v) { upd({ padding: v }); }, 'px'));
  lookRows.push(ctlRange('Opacity', p.opacity, 0.1, 1, 0.05, function (v) { upd({ opacity: v }); }, ''));
  lookRows.push(ctlSelect('Shadow', SHADOW_OPTIONS, p.shadow, function (v) { upd({ shadow: v }); }));
  body.appendChild(groupBox('Look', lookRows));

  body.appendChild(groupBox('Border', [
    ctlNumber('Width', p.borderWidth, function (v) { upd({ borderWidth: v }); }, { min: 0, max: 20 }),
    ctlColor('Color', p.borderColor, function (v) { upd({ borderColor: v }); })
  ]));

  /* --- animation --- */
  var animRows = [
    ctlSelect('Animation', ANIMATIONS.map(function (a) { return { v: a.v, label: a.label }; }), el.anim.type, function (v) { updAnim({ type: v }, true); })
  ];
  if (el.anim.type !== 'none') {
    animRows.push(ctlSelect('Trigger', TRIGGERS, el.anim.trigger, function (v) { updAnim({ trigger: v }); }));
    animRows.push(ctlRange('Duration', el.anim.duration, 200, 3000, 50, function (v) { updAnim({ duration: v }); }, 'ms'));
    animRows.push(ctlRange('Delay', el.anim.delay, 0, 2000, 50, function (v) { updAnim({ delay: v }); }, 'ms'));
    animRows.push(ctlSelect('Easing', EASES.map(function (e) { return { v: e.v, label: e.label }; }), el.anim.ease, function (v) { updAnim({ ease: v }); }));
    animRows.push(ctlCheck('Loop', el.anim.loop, function (v) { updAnim({ loop: v }); }));
    animRows.push(ctlButtons([{ label: 'Play', wide: true, onClick: function () { playAnim(el.id); } }]));
    animRows.push(mk('p', 'hint', 'When scrolled into view suits long pages: the element appears as the user scrolls.'));
  }
  body.appendChild(groupBox('Animation', animRows));
  /* v6.0.0: extra groups such as texture and motion presets */
  if (window.V6 && V6.extraGroups) V6.extraGroups(el, body);

  /* --- layers --- */
  var layerRows = [
    ctlNumber('Layers', el.z, function (v) { pushHistory('z-' + el.id); el.z = Math.round(v); refreshElement(el); save(); }, { min: -99 }),
    ctlButtons([
      { label: 'Bring to front', onClick: function () { moveLayer(el.id, 'top'); } },
      { label: 'Move up', onClick: function () { moveLayer(el.id, 'up'); } },
      { label: 'Move down', onClick: function () { moveLayer(el.id, 'down'); } },
      { label: 'Send to back', onClick: function () { moveLayer(el.id, 'bottom'); } }
    ]),
    ctlCheck('Lock position (no accidental drag)', el.locked, function (v) { pushHistory('lock-' + el.id); el.locked = v; refreshElement(el); updateSelectionUI(); save(); }),
    ctlCheck('Hide on the page', el.hidden, function (v) { pushHistory('hide-' + el.id); el.hidden = v; renderPage(); refreshLayers(); save(); })
  ];
  body.appendChild(groupBox('Layers', layerRows));

  return wrap;
}

function playAnim(id) {
  var el = findEl(id);
  if (!el || el.anim.type === 'none') { toast('Pick an animation first'); return; }
  var node = pageNode(id);
  if (!node) return;
  var page = $('#page');
  page.classList.add('da-anim-on');
  node.classList.remove('da-in', 'da-clicked');
  void node.offsetWidth;
  if (el.anim.trigger === 'scroll') node.classList.add('da-in');
  if (el.anim.trigger === 'click') node.classList.add('da-clicked');
  if (el.anim.trigger === 'hover') toast('Hover the element to see the effect');
  clearTimeout(playAnim._t);
  playAnim._t = setTimeout(function () {
    if (!state.previewing) page.classList.remove('da-anim-on');
  }, (el.anim.duration || 700) + (el.anim.delay || 0) + 700);
}

/* ---------- page panel ---------- */
function pagePanel() {
  var frag = document.createDocumentFragment();
  var p = state.project.page;
  var head = mk('div', 'panel-head');
  head.innerHTML = '<span class="ph-ico">' + svgIcon('page', 16) + '</span><span class="ph-title">Page settings</span>';
  frag.appendChild(head);

  var body = mk('div', 'pbody');
  frag.appendChild(body);

  body.appendChild(groupBox('Page info', [
    ctlText('Page title', state.project.title, function (v) { state.project.title = v; save(); }, { placeholder: 'Shown in the browser tab' }),
    ctlNumber('Canvas width', p.width, function (v) { p.width = clamp(Math.round(v), 320, 2400); renderPage(); save(); }, { min: 320, max: 2400, step: 10 }),
    ctlNumber('Min height', p.minHeight, function (v) { p.minHeight = clamp(Math.round(v), 400, 6000); renderPage(); save(); }, { min: 400, max: 6000, step: 50 })
  ]));

  /* Theme swatches: ten in a row, one click repaints the page */
  var themeRow = mk('div', 'row theme-row');
  themeRow.style.alignItems = 'flex-start';
  themeRow.appendChild(mk('label', null, 'Palette'));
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
  body.appendChild(groupBox('Theme', [
    themeRow,
    ctlButtons([
      { label: 'Open theme gallery (10)', wide: true, onClick: openThemeGallery }
    ]),
    mk('p', 'hint', 'A theme replaces the page background, global font and accent colour. New buttons, progress bars and badges will use that accent.')
  ]));

  body.appendChild(groupBox('Grid', [
    ctlSelect('Snap step', [{ v: 4, label: '4 px' }, { v: 8, label: '8 px' }, { v: 16, label: '16 px' }], state.gridStep || 8, function (v) {
      state.gridStep = parseInt(v, 10) || 8;
      toast('Snap step is now ' + state.gridStep + ' px');
    })
  ]));

  body.appendChild(groupBox('Search and sharing', [
    ctlText('Page description', state.project.desc || '', function (v) { state.project.desc = v; save(); }, { placeholder: 'One line on what this page is about' }),
    ctlText('Keywords', state.project.keywords || '', function (v) { state.project.keywords = v; save(); }, { placeholder: 'Comma separated, e.g. portfolio,frontend' }),
    mk('p', 'hint', 'Both go into the exported page\'s meta description and link preview, so search engines and social platforms can read them')
  ]));

  var bgRows = [
    ctlSeg('Page background', [{ v: 'color', label: 'Solid' }, { v: 'gradient', label: 'Gradient' }], p.bgType === 'gradient' ? 'gradient' : 'color', function (v) {
      p.bgType = v; renderPage(); save(); buildPanel();
    })
  ];
  if (p.bgType === 'gradient') {
    bgRows.push(ctlColor('Start color', p.bgColor, function (v) { p.bgColor = v; renderPage(); save(); }));
    bgRows.push(ctlColor('End color', p.bgColor2, function (v) { p.bgColor2 = v; renderPage(); save(); }));
    bgRows.push(ctlRange('Angle', p.bgAngle, 0, 360, 5, function (v) { p.bgAngle = v; renderPage(); save(); }, '°'));
  } else {
    bgRows.push(ctlColor('Background', p.bgColor, function (v) { p.bgColor = v; renderPage(); save(); }));
  }
  bgRows.push(ctlSelect('Global font', FONT_OPTIONS, p.font, function (v) { p.font = v; renderPage(); save(); }));
  body.appendChild(groupBox('Background', bgRows));

  var stat = mk('div', 'pgroup');
  stat.innerHTML = '<h4>Stats</h4><p class="hint">This page has <b>' + state.project.elements.length + '</b> elements, canvas size ' +
    p.width + ' × ' + pageHeight() + '.</p>';
  body.appendChild(stat);

  /* v6.0.0: multi-page site, draft snapshots, my themes, publishing guide */
  if (window.V6 && V6.pageGroups) V6.pageGroups(body);

  body.appendChild(groupBox('Quick start', [
    ctlButtons([
      { label: svgIcon('layout', 16) + ' Apply template', wide: true, onClick: function () { switchTab('templates'); } },
      { label: svgIcon('image', 16) + ' Add image', wide: true, onClick: function () { addElement('image'); } }
    ])
  ]));

  body.appendChild(groupBox('Danger zone', [
    ctlButtons([{ label: 'Clear all elements', danger: true, wide: true, onClick: clearAll }])
  ]));

  return frag;
}

function clearAll() {
  if (!state.project.elements.length) { toast('The page is already empty'); return; }
  if (!confirm('Remove every element from the page? You can undo with Ctrl+Z.')) return;
  pushHistory();
  state.project.elements = [];
  state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('Cleared');
}

/* ---------- module library ---------- */
function buildModules() {
  var grid = $('#moduleGrid');
  if (!grid) return;
  grid.innerHTML = '';
  MODULES.forEach(function (m) {
    var card = mk('div', 'module-card', '<span class="mi">' + svgIcon(m.icon, 20) + '</span><span class="mn">' + m.name + '</span>');
    card.draggable = true;
    card.setAttribute('data-type', m.type);
    card.setAttribute('data-name', m.name);
    card.title = 'Click to add, or drag onto the canvas';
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
  /* v6.0.0: module categories (all / layout / content / data / interactive) */
  if (window.V6 && V6.afterBuildModules) V6.afterBuildModules();
}

/* Module search: filter by name or type, so a long list is still quick to scan */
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

/* ---------- templates ---------- */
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
  if (state.project.elements.length && !confirm('Applying a template replaces the current page. Continue? (Ctrl+Z to undo)')) return;
  pushHistory();
  var project = t.build();
  state.project = migrate(project);
  state.selectedId = null;
  state.selectedIds = [];
  if (window.V6 && V6.ensurePages) V6.ensurePages(state.project);
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('Applied: ' + t.name );
}

/* ---------- layer list ---------- */
function layerName(el) {
  var p = el.props;
  var raw = '';
  if (el.type === 'nav') raw = p.brand || '';
  else if (p.text) raw = String(p.text).replace(/<[^>]+>/g, ' ');
  if (!raw && window.V6 && V6.layerLabel) raw = V6.layerLabel(el) || '';
  if (!raw && el.type === 'image') raw = 'Image';
  if (!raw && el.type === 'html') raw = 'HTML snippet';
  raw = raw.replace(/\s+/g, ' ').trim();
  if (raw.length > 13) raw = raw.slice(0, 13) + '…';
  return raw || (TYPE_META[el.type] ? TYPE_META[el.type].name : el.type);
}

function refreshLayers() {
  var list = $('#layerList');
  if (!list) return;
  list.innerHTML = '';
  if (!state.project.elements.length) {
    list.innerHTML = '<div class="layer-empty">No elements yet<br>Add one from Modules</div>';
    return;
  }
  var items = state.project.elements.slice().sort(function (a, b) { return (b.z || 0) - (a.z || 0); });
  items.forEach(function (el) {
    var item = mk('div', 'layer-item' + (el.id === state.selectedId ? ' active' : ''));
    item.innerHTML = '<span class="li-ico">' + svgIcon(TYPE_META[el.type] ? TYPE_META[el.type].icon : 'artboard', 16) + '</span>' +
      '<span class="li-name">' + escapeText(layerName(el)) + '</span>';
    var eye = mk('button', 'li-btn', svgIcon(el.hidden ? 'eyeOff' : 'eye', 16));
    eye.title = el.hidden ? 'Show' : 'Hide';
    eye.addEventListener('click', function (e) {
      e.stopPropagation();
      pushHistory('eye-' + el.id);
      el.hidden = !el.hidden;
      renderPage(); refreshLayers(); save();
    });
    var lock = mk('button', 'li-btn', svgIcon(el.locked ? 'lock' : 'unlock', 16));
    lock.title = el.locked ? 'Unlock' : 'Lock position';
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
  /* v6.0.0: multi-select highlight, grouped indent, drag to reorder */
  if (window.V6 && V6.afterLayers) V6.afterLayers(list);
}

/* ---------- image picker ---------- */
function pickImageFor(id) {
  var input = $('#fileImage');
  input.value = '';
  input.onchange = function () {
    var file = input.files && input.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('Please choose an image file'); return; }
    if (file.size > 4 * 1024 * 1024) { toast('Image is over 4MB; please compress it first'); }
    var reader = new FileReader();
    reader.onload = function () {
      var el = findEl(id);
      if (!el) return;
      pushHistory('img-' + id);
      el.props.src = reader.result;
      if (el.props.alt == null) el.props.alt = '';
      refreshElement(el);
      save(); buildPanel();
      toast('Image inserted');
    };
    reader.readAsDataURL(file);
  };
  input.click();
}
