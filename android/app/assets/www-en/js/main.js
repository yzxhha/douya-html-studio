/* ===================================================================
   Douya HTML Studio · main (toolbar / export / preview / shortcuts / init)
   =================================================================== */
'use strict';

/* ---------- tabs ---------- */
function switchTab(name) {
  $$('#leftTabs .side-tab').forEach(function (b) {
    b.classList.toggle('active', b.getAttribute('data-tab') === name);
  });
  $$('.tab-pane').forEach(function (p) {
    p.classList.toggle('active', p.getAttribute('data-pane') === name);
  });
}

/* ---------- zoom ---------- */
function setZoom(z) {
  state.zoom = clamp(Math.round(z * 100) / 100, 0.3, 2);
  applyZoom();
  updateSelectionUI();
}
function fitZoom() {
  var w = $('#stageScroll').clientWidth - 90;
  var z = w / state.project.page.width;
  setZoom(clamp(Math.floor(z * 20) / 20, 0.3, 1));
}

/* ---------- export ---------- */
var EXPORT_JS = [
  '(function(){',
  '  var page=document.querySelector(".da-page");',
  '  var wrap=document.getElementById("da-wrap");',
  '  function fit(){',
  '    var w=page.offsetWidth||1200,h=page.offsetHeight||800;',
  '    var vw=document.documentElement.clientWidth;',
  '    var s=Math.min(1,vw/w);',
  '    page.style.transform="scale("+s+")";',
  '    wrap.style.width=Math.round(w*s)+"px";',
  '    wrap.style.height=Math.round(h*s)+"px";',
  '  }',
  '  fit();window.addEventListener("resize",fit);window.addEventListener("load",fit);',
  '  var sc=[].slice.call(document.querySelectorAll(\'.da-el[data-trigger="scroll"]\'));',
  '  if("IntersectionObserver" in window){',
  '    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("da-in");io.unobserve(e.target);}});},{threshold:0.12});',
  '    sc.forEach(function(n){io.observe(n);});',
  '  }else{sc.forEach(function(n){n.classList.add("da-in");});}',
  '  [].slice.call(document.querySelectorAll(\'.da-el[data-trigger="click"]\')).forEach(function(n){',
  '    n.addEventListener("click",function(){n.classList.remove("da-clicked");void n.offsetWidth;n.classList.add("da-clicked");});',
  '  });',
  '  [].slice.call(document.querySelectorAll(".da-carousel")).forEach(function(c){',
  '    var track=c.querySelector(".da-carousel-track"),dots=c.querySelectorAll(".da-dot");',
  '    if(!track||!dots.length)return;',
  '    function paint(){var i=Math.round(track.scrollLeft/(track.clientWidth||1));',
  '      [].forEach.call(dots,function(d,k){d.className="da-dot"+(k===i?" on":"");});}',
  '    [].forEach.call(dots,function(d){d.addEventListener("click",function(){',
  '      track.scrollTo({left:track.clientWidth*Number(d.dataset.index||0),behavior:"smooth"});});});',
  '    track.addEventListener("scroll",function(){clearTimeout(c._t);c._t=setTimeout(paint,90);});',
  '  });',
  '})();'
].join('\n');

function buildExportHTML(over, minify) {
  var pg = (over && over.page) || state.project.page;
  var els = (over && over.elements) || state.project.elements;
  var title = (over && over.title) || state.project.title || pg.title || 'My page';
  var desc = String(((over && over.desc != null) ? over.desc : state.project.desc) || '').trim();
  var kws = String(((over && over.keywords != null) ? over.keywords : state.project.keywords) || '').trim();
  var font = FONTS[pg.font || 'system'] || FONTS.system;
  var accent = pg.accent || themeDef(pg.theme || 'forest').accent;
  var nodes = '';
  els.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); })
    .forEach(function (el) {
      if (el.hidden) return;
      nodes += renderElement(el, { export: true }).outerHTML;
    });
  var maxBottom = 0;
  els.forEach(function (el) { if (!el.hidden) maxBottom = Math.max(maxBottom, el.y + el.h); });
  var h = Math.max(pg.minHeight || 900, Math.ceil(maxBottom + 80));
  var head = '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n<meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
    '<title>' + escapeText(title) + '</title>\n' +
    (desc ? '<meta name="description" content="' + escapeText(desc) + '">\n' +
      '<meta property="og:title" content="' + escapeText(title) + '">\n' +
      '<meta property="og:description" content="' + escapeText(desc) + '">\n' : '') +
    (kws ? '<meta name="keywords" content="' + escapeText(kws) + '">\n' : '') +
    '<style>\n' +
    '*,*::before,*::after{box-sizing:border-box}\n' +
    'html,body{margin:0;padding:0}\n' +
    'body{background:' + pageBg(pg) + ';font-family:' + font + ';-webkit-font-smoothing:antialiased;overflow-x:hidden}\n' +
    '#da-wrap{position:relative;margin:0 auto}\n' +
    '.da-page{position:absolute;left:0;top:0;transform-origin:0 0;background:transparent;--da-accent:' + accent + '}\n' +
    RUNTIME_CSS + '\n</style>\n</head>\n<body>\n';
  var body = '<div id="da-wrap"><div class="da-page da-anim-on" data-theme-id="' + escapeAttr(pg.theme || 'forest') +
    '" style="width:' + pg.width + 'px;height:' + h +
    'px;font-family:' + font + '">' + nodes + '</div></div>\n' +
    '<script>\n' + EXPORT_JS + '\n' + (window.V6 && V6.exportJs ? V6.exportJs() : '') + '\n<\/script>\n</body>\n</html>';
  var out = head + body;
  if (minify && window.V6Min) out = V6Min.minify(out);
  return out;
}

function download(name, text, mime) {
  var blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () {
    URL.revokeObjectURL(url);
    a.remove();
  }, 1200);
}
function safeName(s) {
  return String(s || 'My page').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 40) || 'My page';
}

function exportHTML(minify) {
  var html = buildExportHTML(null, minify);
  download(safeName(state.project.title) + '.html', html, 'text/html');
  if (minify) toast('Exported and minified, file ' + Math.max(1, Math.round(V6Bytes(html) / 1024)) + ' KB');
  else toast('Page exported; double-click to open it in a browser');
}

function copyHTML() {
  var html = buildExportHTML();
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = html;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); toast('HTML copied'); }
    catch (e) { toast('Copy failed; use Export page instead'); }
    ta.remove();
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(html).then(function () { toast('HTML copied'); }, fallback);
  } else fallback();
}

/* ---------- Modals ---------- */
function closeModal() {
  var root = $('#modalRoot');
  root.classList.remove('show');
  root.innerHTML = '';
}
function openModal(build, opts) {
  opts = opts || {};
  var root = $('#modalRoot');
  root.innerHTML = '';
  root.classList.add('show');
  var mask = mk('div', 'modal-mask');
  mask.addEventListener('click', function () { if (opts.dismissable !== false) closeModal(); });
  var modal = mk('div', 'modal ' + (opts.cls || ''));
  if (opts.width) modal.style.width = opts.width;
  var head = mk('div', 'modal-head');
  head.innerHTML = '<h3>' + escapeText(opts.title || '') + '</h3>';
  var close = mk('button', 'modal-close', svgIcon('close', 16));
  close.title = 'Close'; close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', closeModal);
  head.appendChild(close);
  var body = mk('div', 'modal-body');
  if (opts.stage) {
    modal.appendChild(head);
    build(body, modal);
    modal.appendChild(body);
  } else {
    modal.appendChild(head);
    build(body, modal);
    modal.appendChild(body);
  }
  if (opts.footer) {
    var foot = mk('div', 'modal-foot');
    opts.footer.forEach(function (b) {
      var n = mk('button', b.primary ? 'tb tb-primary' : 'tb', b.label);
      n.addEventListener('click', function () { b.onClick ? b.onClick() : closeModal(); });
      foot.appendChild(n);
    });
    modal.appendChild(foot);
  }
  root.appendChild(mask);
  root.appendChild(modal);
  return { modal: modal, body: body };
}

/* ---------- Preview (desktop / tablet / phone) ---------- */
var PREVIEW_DEVICES = [
  { label: 'Desktop', cls: '' },
  { label: 'Tablet', cls: 'tablet' },
  { label: 'Mobile', cls: 'mobile' }
];

function previewBody(html, opts) {
  opts = opts || {};
  return function (body, modal) {
    modal.classList.add('preview-modal');
    if (opts.cls) modal.classList.add(opts.cls);
    var tb = mk('div', 'preview-toolbar');
    tb.innerHTML = '<span class="preview-hint">' + escapeText(opts.hint || 'The preview matches the exported file') + '</span><span style="flex:1"></span>';
    var seg = mk('div', 'seg');
    var wrap = mk('div', 'preview-stage');
    var iframe = mk('iframe', 'preview-frame');
    iframe.setAttribute('title', 'Preview');
    iframe.srcdoc = html;
    wrap.appendChild(iframe);
    var btns = PREVIEW_DEVICES.map(function (d) {
      var b = mk('button', d.cls ? '' : 'active', d.label);
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        iframe.className = 'preview-frame' + (d.cls ? ' ' + d.cls : '');
      });
      seg.appendChild(b);
      return b;
    });
    tb.appendChild(seg);
    /* v6.0.0: dark preview (only a look at how the page reads in dark mode; the exported file is untouched) */
    var darkBtn = mk('button', 'preview-dark', 'Dark');
    darkBtn.type = 'button';
    darkBtn.title = 'Preview in a dark reading mode';
    darkBtn.addEventListener('click', function () {
      var doc = iframe.contentDocument;
      if (!doc || !doc.head) return;
      var old = doc.getElementById('v6-dark-preview');
      if (old) { old.remove(); darkBtn.classList.remove('active'); return; }
      var st = doc.createElement('style');
      st.id = 'v6-dark-preview';
      st.textContent = 'html,body{background:#0b0f14 !important}.da-page{background:#0b0f14 !important;filter:invert(.9) hue-rotate(180deg)}';
      doc.head.appendChild(st);
      darkBtn.classList.add('active');
    });
    tb.appendChild(darkBtn);
    body.appendChild(tb);
    body.appendChild(wrap);
    body.style.padding = '0';
    body.style.flex = '1';
    body.style.display = 'flex';
    body.style.flexDirection = 'column';
    body.style.minHeight = '0';
  };
}

function openPreview() {
  var html = buildExportHTML();
  var r = openModal(previewBody(html, {}), { title: 'Page preview', width: 'min(1280px,94vw)' });
  r.modal.style.height = 'min(880px,92vh)';
}

/* Before exporting: check the full-page preview and the self-check list, then decide whether to save */
function openExportConfirm() {
  var html = buildExportHTML();
  var issues = (window.V6 && V6.selfCheck) ? V6.selfCheck() : [];
  var r = openModal(function (body, modal) {
    previewBody(html, { hint: 'This is the file that will be saved to your computer', cls: 'export-confirm' })(body, modal);
    var box = mk('div', 'v6-check');
    var okAll = !issues.length;
    box.innerHTML = '<div class="v6-check-head">' + (okAll ? '✓ Self-check found nothing to fix' : 'Self-check: ' + issues.length + '  suggestions') + '</div>' +
      (okAll ? '' : '<ul>' + issues.map(function (it) {
        return '<li class="' + (it.level === 'error' ? 'err' : 'warn') + '">' + escapeText(it.text) + '</li>';
      }).join('') + '</ul>') +
      (okAll ? '' : '<p class="v6-check-tip">These hints do not block the export — fix them first or export right away.</p>');
    body.insertBefore(box, body.firstChild);
  }, {
    title: 'Confirm export', width: 'min(1280px,94vw)',
    footer: [
      { label: 'Back to editing', onClick: closeModal },
      { label: 'Export minified', onClick: function () { closeModal(); exportHTML(true); } },
      { label: 'Export', primary: true, onClick: function () { closeModal(); exportHTML(false); } }
    ]
  });
  r.modal.style.height = 'min(880px,92vh)';
}

/* ---------- theme gallery (v5.0.0: ten page themes, one click for background + font + accent) ---------- */
function applyThemePreset(id) {
  var t = applyPageTheme(id);
  renderPage();
  buildPanel();
  save();
  toast(t.name + ' theme applied');
}

function openThemeGallery() {
  openModal(function (body) {
    var cur = (state.project.page && state.project.page.theme) || 'forest';
    var grid = mk('div', 'theme-grid');
    PAGE_THEMES.forEach(function (t) {
      var card = mk('button', 'theme-card' + (t.id === cur ? ' active' : ''));
      card.type = 'button';
      card.setAttribute('data-theme', t.id);
      var prev = mk('div', 'theme-prev');
      prev.style.background = t.bgType === 'gradient'
        ? 'linear-gradient(' + t.bgAngle + 'deg,' + t.bgColor + ',' + t.bgColor2 + ')'
        : t.bgColor;
      prev.innerHTML = '<span class="theme-dot" style="background:' + t.accent + '"></span>' +
        '<span class="theme-bar" style="background:' + t.accent + '"></span>' +
        '<span class="theme-line"></span><span class="theme-line short"></span>';
      var name = mk('span', 'theme-name', t.name);
      card.appendChild(prev); card.appendChild(name);
      card.addEventListener('click', function () {
        applyThemePreset(t.id);
        closeModal();
      });
      grid.appendChild(card);
    });
    var tip = mk('div', 'tip-box');
    tip.style.marginTop = '12px';
    tip.textContent = 'A theme only changes the page background, the global font and the accent colour. Content and styles you already placed stay as they are, and new buttons, progress bars and badges pick up the accent.';
    body.appendChild(grid);
    body.appendChild(tip);
  }, { title: 'Page theme', width: 'min(760px,92vw)', dismissable: true });
}

/* ---------- Light / dark theme ---------- */
var THEME_KEY = 'douya_theme';

function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t === 'dark' ? 'dark' : 'light');
  var b = $('#btnTheme');
  if (!b) return;
  if (window.I18N) { I18N.syncTitles(); return; }
  b.title = t === 'dark' ? 'Switch to light' : 'Switch to dark';
  b.setAttribute('aria-label', b.title);
}

function toggleTheme() {
  var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  LS.set(THEME_KEY, next);
  toast(next === 'dark' ? 'Switched to dark mode' : 'Switched to light mode');
}

function bootTheme() {
  var saved = LS.get(THEME_KEY);
  var sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (sysDark ? 'dark' : 'light'));
}

/* ---------- Interface language ---------- */
function toggleLang() {
  if (!window.I18N) return;
  var next = I18N.toggle();
  buildModules();
  buildTemplates();
  buildPanel();
  refreshLayers();
  updateStatus();
  toast(next === 'en' ? 'Interface switched to English' : 'Interface switched to Chinese');
}

/* ---------- guide ---------- */
function openGuide() {
  var steps = [
    { t: 'Add content', d: 'Click a module on the left, or drag text, button or image straight onto the canvas.' },
    { t: 'Edit text and styles', d: 'Double-click text on the canvas to type; select an element and change color, size, radius, shadow on the right.' },
    { t: 'Position', d: 'Drag an element to move it, drag the 8 handles to resize. Pink guide lines appear when it snaps aligned.' },
    { t: 'Add animation', d: 'Pick an effect under Animation on the right, such as Slide up + When scrolled into view, then click Play preview.' },
    { t: 'Export', d: 'Click Export in the top right to get a .html file. Double-click it to open in a browser, or send it to anyone.' }
  ];
  openModal(function (body) {
    var wrap = mk('div');
    steps.forEach(function (s, i) {
      var d = mk('div', 'guide-step');
      d.innerHTML = '<div class="guide-num">' + (i + 1) + '</div><div><h4>' + s.t + '</h4><p>' + s.d + '</p></div>';
      wrap.appendChild(d);
    });
    var tip = mk('div', 'tip-box');
    tip.style.marginTop = '12px';
    tip.innerHTML = 'Shortcuts: Ctrl+Z undo · Ctrl+D duplicate · Delete remove · Arrow keys nudge · Ctrl+S save';
    wrap.appendChild(tip);

    /* v3.0.0 changelog (collapsible; content lives in core.js) */
    wrap.appendChild(buildChangelog());

    body.appendChild(wrap);
  }, {
    title: 'Build your first page in 5 steps', cls: 'guide-modal', dismissable: true,
    footer: [{ label: 'Start creating', primary: true, onClick: closeModal }]
  });
}

/* ---------- new / open / save ---------- */
function newPage() {
  if (state.project.elements.length && !confirm('Create a new page and clear the canvas? (Save project first to keep a backup)')) return;
  pushHistory();
  state.project = newProject('My page');
  state.selectedId = null;
  state.selectedIds = [];
  if (window.V6 && V6.ensurePages) V6.ensurePages(state.project);
  renderPage(); buildPanel(); refreshLayers(); save();
  toast('New blank page created');
}
function saveProjectFile() {
  download(safeName(state.project.title) + '.douya.json', JSON.stringify(state.project, null, 2), 'application/json');
  toast('Project saved; open it next time to keep editing');
}
function openProjectFile() {
  var input = $('#fileProject');
  input.value = '';
  input.onchange = function () {
    var f = input.files && input.files[0];
    if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var p = JSON.parse(reader.result);
        if (!p || !p.elements || !p.page) throw new Error('Wrong format');
        pushHistory();
        state.project = migrate(p);
        state.selectedId = null;
        state.selectedIds = [];
        if (window.V6 && V6.ensurePages) V6.ensurePages(state.project);
        renderPage(); buildPanel(); refreshLayers(); save();
        toast('Project opened');
      } catch (e) {
        alert('Open failed: this is not a valid project file.');
      }
    };
    reader.readAsText(f, 'utf-8');
  };
  input.click();
}

/* ---------- event bindings ---------- */
function wireTopbar() {
  $$('.topbar [data-act]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-act');
      if (act === 'new') newPage();
      else if (act === 'undo') undo();
      else if (act === 'redo') redo();
      else if (act === 'zoom-in') setZoom(state.zoom + 0.1);
      else if (act === 'zoom-out') setZoom(state.zoom - 0.1);
      else if (act === 'zoom-reset') fitZoom();
      else if (act === 'preview') openPreview();
      else if (act === 'export') openExportConfirm();
      else if (act === 'theme') toggleTheme();
      else if (act === 'palette') openThemeGallery();
      else if (act === 'pages') { if (window.V6 && V6.openPages) V6.openPages(); }
      else if (act === 'lang') toggleLang();
      else if (act === 'help') openGuide();
      else if (act === 'project-save') saveProjectFile();
      else if (act === 'project-open') openProjectFile();
    });
  });
  var grid = $('#gridToggle');
  if (grid) {
    grid.checked = !!state.grid;
    grid.addEventListener('change', function () {
      state.grid = grid.checked;
      var page = $('#page');
      page.classList.toggle('da-grid', state.grid);
    });
  }
}

function wireTabs() {
  $$('#leftTabs .side-tab').forEach(function (b) {
    b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
  });
}

function isTypingTarget(t) {
  if (!t) return false;
  var tag = (t.tagName || '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || t.isContentEditable;
}

function wireKeyboard() {
  document.addEventListener('keydown', function (e) {
    var typing = isTypingTarget(e.target);
    var key = e.key;
    var mod = e.ctrlKey || e.metaKey;

    if (key === 'Escape') {
      if ($('#modalRoot').classList.contains('show')) { closeModal(); return; }
      if (state.editingId) return;
      select(null);
      return;
    }
    if (mod && (key === 'z' || key === 'Z')) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && (key === 'y' || key === 'Y')) { e.preventDefault(); redo(); return; }
    if (mod && (key === 's' || key === 'S')) {
      e.preventDefault();
      if (e.shiftKey) { saveProjectFile(); return; }
      LS.set(APP_KEY, JSON.stringify(state.project));
      toast('Saved to this computer');
      flashSave();
      return;
    }
    if (mod && (key === 'e' || key === 'E')) { e.preventDefault(); exportHTML(); return; }
    if (mod && key === '0') { e.preventDefault(); fitZoom(); return; }
    if (mod && key === '1') { e.preventDefault(); setZoom(1); return; }
    if (mod && (key === '=' || key === '+')) { e.preventDefault(); setZoom(state.zoom + 0.1); return; }
    if (mod && key === '-') { e.preventDefault(); setZoom(state.zoom - 0.1); return; }
    if (typing) return;

    if (mod && (key === 'c' || key === 'C')) {
      if (window.V6 && V6.copySelection) { V6.copySelection(); return; }
      var el = findEl(state.selectedId);
      if (el) { clipboard = JSON.parse(JSON.stringify(el)); toast('Element copied'); }
      return;
    }
    if (mod && (key === 'v' || key === 'V')) {
      if (window.V6 && V6.pasteSelection) { e.preventDefault(); V6.pasteSelection(); return; }
      if (!clipboard) return;
      e.preventDefault();
      pushHistory();
      var copy = JSON.parse(JSON.stringify(clipboard));
      copy.id = uid();
      copy.x = clamp(copy.x + 28, 0, state.project.page.width - copy.w);
      copy.y = copy.y + 28;
      copy.z = maxZ() + 1;
      state.project.elements.push(copy);
      renderPage(); select(copy.id); save();
      toast('Pasted');
      return;
    }
    if (mod && (key === 'd' || key === 'D')) { e.preventDefault(); duplicateElement(); return; }
    if (mod && (key === 'g' || key === 'G')) {
      e.preventDefault();
      if (window.V6 && V6.groupSelection) V6.groupSelection(e.shiftKey);
      return;
    }

    if (key === 'Delete' || key === 'Backspace') {
      var many = state.selectedIds && state.selectedIds.length > 1;
      if (many && window.V6 && V6.deleteSelection) { e.preventDefault(); V6.deleteSelection(); return; }
      if (state.selectedId) { e.preventDefault(); deleteElement(); }
      return;
    }
    if (key.indexOf('Arrow') === 0 && state.selectedId) {
      var el2 = findEl(state.selectedId);
      if (!el2 || el2.locked) return;
      e.preventDefault();
      var step = e.shiftKey ? 10 : 1;
      pushHistory('nudge-' + el2.id);
      if (key === 'ArrowLeft') el2.x = Math.max(0, el2.x - step);
      if (key === 'ArrowRight') el2.x = Math.min(state.project.page.width - el2.w, el2.x + step);
      if (key === 'ArrowUp') el2.y = Math.max(0, el2.y - step);
      if (key === 'ArrowDown') el2.y = el2.y + step;
      refreshElement(el2); save();
    }
  });
}

function wirePage() {
  var page = $('#page');
  page.addEventListener('pointerdown', onPagePointerDown);
  page.addEventListener('dblclick', function (e) {
    var node = e.target.closest ? e.target.closest('.da-el') : null;
    if (!node) return;
    e.preventDefault();
    startEdit(node.getAttribute('data-id'));
  });
  page.addEventListener('contextmenu', function (e) {
    var node = e.target.closest ? e.target.closest('.da-el') : null;
    if (node) { e.preventDefault(); select(node.getAttribute('data-id')); }
  });

  /* dropped from the module library */
  page.addEventListener('dragover', function (e) {
    e.preventDefault();
    try { e.dataTransfer.dropEffect = 'copy'; } catch (err) { }
  });
  page.addEventListener('drop', function (e) {
    e.preventDefault();
    var dt = e.dataTransfer;
    if (!dt) return;
    var pr = page.getBoundingClientRect();
    var px = (e.clientX - pr.left) / state.zoom;
    var py = (e.clientY - pr.top) / state.zoom;
    var files = dt.files;
    if (files && files.length) {
      var f = files[0];
      if (!/^image\//.test(f.type)) { toast('Only image files can be dropped here'); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var el = addElement('image', px, py);
        el.props.src = reader.result;
        refreshElement(el); save(); buildPanel();
      };
      reader.readAsDataURL(f);
      return;
    }
    var type = dt.getData('text/plain');
    if (type && TYPE_META[type]) addElement(type, px, py);
  });

  /* Ctrl + wheel zoom */
  $('#stageScroll').addEventListener('wheel', function (e) {
    if (!e.ctrlKey) return;
    e.preventDefault();
    setZoom(state.zoom + (e.deltaY > 0 ? -0.05 : 0.05));
  }, { passive: false });
}

/* ---------- boot ---------- */
function init() {
  injectRuntimeCss();
  bootTheme();
  state.project = loadProject();
  if (window.V6 && V6.ensurePages) V6.ensurePages(state.project);
  state.grid = false;
  state.ready = true;

  renderPage();
  buildModules();
  buildTemplates();
  buildPanel();
  refreshLayers();
  wireTopbar();
  wireTabs();
  wireKeyboard();
  wirePage();
  updateHistoryButtons();
  fitZoom();
  updateStatus();
  if (window.V6 && V6.boot) V6.boot();

  var firstRun = !LS.get('douya_guide_seen');
  if (firstRun && state.project.elements.length === 0) {
    state.project = TEMPLATES[1].build();
    state.ready = true;
    renderPage(); buildPanel(); refreshLayers(); save();
    toast('An example page is open: edit it, or click New');
  }
  if (firstRun) {
    LS.set('douya_guide_seen', '1');
    setTimeout(openGuide, 450);
  }
}

document.addEventListener('DOMContentLoaded', init);
