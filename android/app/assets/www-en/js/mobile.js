/* ===== Douya HTML Studio · mobile interaction layer (Android build only) ===== */
(function () {
  'use strict';

  var bridge = window.AndroidBridge || null;
  var d = document;
  function $(s, r) { return (r || d).querySelector(s); }

  /* ---------------- 1. file save: native writes into the Download folder ---------------- */
  function toBase64(str) {
    // handle UTF-8 text
    return btoa(unescape(encodeURIComponent(str)));
  }
  if (bridge && typeof bridge.saveFile === 'function') {
    window.download = function (name, text, mime) {
      try {
        var ok = bridge.saveFile(String(name), toBase64(String(text)), String(mime || 'text/plain'));
        if (ok === false) { toast('Save failed; check storage permission'); }
      } catch (e) {
        toast('Save failed: ' + e);
      }
    };
  }

  /* ---------------- 2. suppress hints that the guide modal already shows ---------------- */
  var _toast = window.toast;
  window.toast = function (msg) {
    var s = msg == null ? '' : String(msg);
    if (s.indexOf('Example page opened for you') >= 0) return;
    _toast.apply(null, arguments);
  };

  /* ---------------- 3. properties drawer ---------------- */
  var sheet = null, fab = null;

  function ensureSheetChrome() {
    if (!sheet) sheet = $('.sidebar.right');
    if (!sheet) return;
    if (!$('.sheet-grip', sheet)) {
      var grip = d.createElement('div');
      grip.className = 'sheet-grip';
      sheet.insertBefore(grip, sheet.firstChild);
      // drag the grabber down to close
      var sy = 0;
      grip.addEventListener('touchstart', function (e) { sy = e.touches[0].clientY; }, { passive: true });
      grip.addEventListener('touchend', function (e) {
        if (e.changedTouches[0].clientY - sy > 26) closeSheet();
      });
    }
    if (!$('.sheet-close', sheet)) {
      var x = d.createElement('button');
      x.className = 'sheet-close';
      x.setAttribute('aria-label', 'Collapse the panel');
      x.innerHTML = svgIcon('close', 16);
      x.addEventListener('click', function (e) { e.preventDefault(); closeSheet(); });
      sheet.appendChild(x);
    }
    if (!fab) {
      fab = d.createElement('button');
      fab.className = 'mobile-fab';
      fab.textContent = 'Properties';
      fab.addEventListener('click', openSheet);
      d.body.appendChild(fab);
    }
  }

  function openSheet() {
    if (!sheet) return;
    sheet.classList.add('mobile-open');
    if (fab) fab.classList.add('hide');
    document.documentElement.classList.add('sheet-open');
  }
  function closeSheet() {
    if (!sheet) return;
    sheet.classList.remove('mobile-open');
    syncFab();
  }
  function syncFab() {
    if (!fab) return;
    var has = !!state.selectedId;
    fab.classList.toggle('show', has);
    fab.classList.toggle('hide', !has || (sheet && sheet.classList.contains('mobile-open')));
  }

  /* open the drawer when an element is selected; close it on deselect */
  var _buildPanel = window.buildPanel;
  window.buildPanel = function () {
    _buildPanel.apply(null, arguments);
    ensureSheetChrome();
    if (state.selectedId) { openSheet(); } else { closeSheet(); }
    syncFab();
  };

  /* ---------------- 3. touch drag: drag once selected, otherwise swipe to scroll ---------------- */
  var _updateSelectionUI = window.updateSelectionUI;
  window.updateSelectionUI = function () {
    _updateSelectionUI.apply(null, arguments);
    var page = $('#page');
    if (!page) return;
    var nodes = page.querySelectorAll('.da-el');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      // only selected elements swallow gestures; everything else keeps default scrolling
      n.style.touchAction = (n.dataset.id && n.dataset.id === state.selectedId) ? 'none' : 'pan-y';
    }
    // hide resize handles when the element is tiny, so handles do not cover it and block dragging
    var ov = $('#overlay');
    var el = state.selectedId ? findEl(state.selectedId) : null;
    var z = state.zoom || 1;
    var tiny = !el || (el.w * z < 44 || el.h * z < 36);
    if (ov) ov.classList.toggle('handles-hidden', !!tiny);
  };

  /* ---------------- 4. pinch zoom + handles at constant screen size ---------------- */
  function syncHandleScale() {
    var z = (state && state.zoom) || 1;
    d.documentElement.style.setProperty('--mz', String(Math.min(6, 1 / z)));
  }
  var _setZoom = window.setZoom;
  window.setZoom = function (z) {
    _setZoom.call(null, z);
    syncHandleScale();
  };
  var _applyZoom = window.applyZoom;
  window.applyZoom = function () {
    _applyZoom.apply(null, arguments);
    syncHandleScale();
  };

  function wirePinch() {
    var sc = $('#stageScroll');
    if (!sc) return;
    var d0 = 0, z0 = 1, pinching = false;
    function dist(t) {
      var dx = t[0].clientX - t[1].clientX, dy = t[0].clientY - t[1].clientY;
      return Math.sqrt(dx * dx + dy * dy) || 1;
    }
    sc.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) { pinching = true; d0 = dist(e.touches); z0 = state.zoom; }
    }, { passive: true });
    sc.addEventListener('touchmove', function (e) {
      if (!pinching || e.touches.length !== 2) return;
      e.preventDefault();
      var z = z0 * (dist(e.touches) / d0);
      setZoom(Math.max(0.3, Math.min(2, z)));
    }, { passive: false });
    sc.addEventListener('touchend', function (e) {
      if (e.touches.length < 2) pinching = false;
    });
    sc.addEventListener('touchcancel', function () { pinching = false; });
  }

  /* ---------------- 5. status bar text in phone wording ---------------- */
  var _updateStatus = window.updateStatus;
  window.updateStatus = function (msg) {
    _updateStatus.apply(null, arguments);
    if (msg) return;
    var left = $('#statusLeft');
    if (!left) return;
    var el = state.selectedId ? findEl(state.selectedId) : null;
    left.textContent = el
      ? ('Selected: ' + (TYPE_META[el.type] ? TYPE_META[el.type].name : el.type) + ' · Drag with a finger to move')
      : 'Tip: tap a module below to add · pinch to zoom the canvas';
  };

  /* ---------------- 6. guide rewritten in phone wording ---------------- */
  window.openGuide = function () {
    var steps = [
      { t: 'Add content', d: 'Tap text, button or image in the Modules bar below and the element lands in the middle of the canvas. You can also press and drag it where you want.' },
      { t: 'Edit text and styles', d: 'Double-tap text on the canvas to type; selecting an element opens the panel at the bottom where you can change color, size, radius, shadow and more.' },
      { t: 'Position', d: 'Press and hold a selected element to drag it; it snaps to guides (pink lines) when close. Pinch to zoom the canvas if it is hard to see.' },
      { t: 'Add animation', d: 'In the panel open Animation, pick an effect such as Slide up + When scrolled into view, then click Play preview.' },
      { t: 'Export', d: 'Tap Export in the top right; the file is saved to the Download/Douya HTML Studio folder on your phone. Open it in a browser to view.' }
    ];
    openModal(function (body) {
      var wrap = d.createElement('div');
      steps.forEach(function (s, i) {
        var row = d.createElement('div');
        row.className = 'guide-step';
        row.innerHTML = '<div class="guide-num">' + (i + 1) + '</div><div><h4>' + s.t + '</h4><p>' + s.d + '</p></div>';
        wrap.appendChild(row);
      });
      var tip = d.createElement('div');
      tip.className = 'tip-box';
      tip.style.marginTop = '12px';
      tip.innerHTML = 'Tip: use Preview in the top-right of the canvas to see the result; if you make a mistake, tap Undo in the top bar.';
      wrap.appendChild(tip);
      /* v3.0.0 changelog (collapsible; content lives in core.js) */
      wrap.appendChild(buildChangelog());
      body.appendChild(wrap);
    }, {
      title: 'Build your first page in 5 steps', cls: 'guide-modal', dismissable: true,
      footer: [{ label: 'Start creating', primary: true, onClick: closeModal }]
    });
  };

  /* ---------------- 7. extra more menu in the top bar (keep the essential buttons) ---------------- */
  function compactTopbar() {
    var tb = $('.topbar');
    if (!tb) return;
    // on phones everything except export/preview moves to the left so the bar does not wrap
    tb.style.flexWrap = 'nowrap';
    tb.style.overflow = 'hidden';
  }

  /* ---------------- 5. image picker: native selector ---------------- */
  function patchFileInput() {
    d.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.tagName === 'INPUT' && t.type === 'file' && t.files && t.files.length) {
        toast('Image selected: ' + t.files[0].name);
      }
    }, true);
  }

  /* ---------------- 6. called from native ---------------- */
  window.DouyaMobile = {
    /* back key: close modals/drawer first, then exit */
    handleBack: function () {
      var root = $('#modalRoot');
      if (root && root.classList.contains('show')) { closeModal(); return 'handled'; }
      if (state.editingId) {
        var ed = $('#page .da-editing');
        if (ed) ed.blur();
        return 'handled';
      }
      if (sheet && sheet.classList.contains('mobile-open')) { closeSheet(); return 'handled'; }
      if (state.selectedId) { select(null); return 'handled'; }
      return 'exit';
    },
    onResize: function () {
      try { fitZoom(); } catch (e) {}
    }
  };

  /* ---------------- 7. boot ---------------- */
  function boot() {
    ensureSheetChrome();
    compactTopbar();
    patchFileInput();
    wirePinch();
    syncHandleScale();
    try { window.updateSelectionUI(); } catch (e) {}
    syncFab();
    window.addEventListener('resize', function () { syncFab(); });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () { try { fitZoom(); } catch (e) {} syncFab(); }, 260);
    });
  }

  if (d.readyState === 'loading') {
    d.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 60); });
  } else {
    setTimeout(boot, 60);
  }
})();
