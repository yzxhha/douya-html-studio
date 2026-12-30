/* ===== 豆芽HTML编辑器 · 手机端交互层（仅 Android 版加载） ===== */
(function () {
  'use strict';

  var bridge = window.AndroidBridge || null;
  var d = document;
  function $(s, r) { return (r || d).querySelector(s); }

  /* ---------------- 1. 文件保存：交给原生写入“下载”目录 ---------------- */
  function toBase64(str) {
    // 处理 UTF-8 中文
    return btoa(unescape(encodeURIComponent(str)));
  }
  if (bridge && typeof bridge.saveFile === 'function') {
    window.download = function (name, text, mime) {
      try {
        var ok = bridge.saveFile(String(name), toBase64(String(text)), String(mime || 'text/plain'));
        if (ok === false) { toast('保存失败，请检查存储权限'); }
      } catch (e) {
        toast('保存失败：' + e);
      }
    };
  }

  /* ---------------- 2. 屏蔽与引导弹窗重复的提示 ---------------- */
  var _toast = window.toast;
  window.toast = function (msg) {
    var s = msg == null ? '' : String(msg);
    if (s.indexOf('已为你打开示例页面') >= 0) return;
    _toast.apply(null, arguments);
  };

  /* ---------------- 3. 属性面板抽屉 ---------------- */
  var sheet = null, fab = null;

  function ensureSheetChrome() {
    if (!sheet) sheet = $('.sidebar.right');
    if (!sheet) return;
    if (!$('.sheet-grip', sheet)) {
      var grip = d.createElement('div');
      grip.className = 'sheet-grip';
      sheet.insertBefore(grip, sheet.firstChild);
      // 抓手下滑收起
      var sy = 0;
      grip.addEventListener('touchstart', function (e) { sy = e.touches[0].clientY; }, { passive: true });
      grip.addEventListener('touchend', function (e) {
        if (e.changedTouches[0].clientY - sy > 26) closeSheet();
      });
    }
    if (!$('.sheet-close', sheet)) {
      var x = d.createElement('button');
      x.className = 'sheet-close';
      x.setAttribute('aria-label', '收起属性面板');
      x.innerHTML = svgIcon('close', 16);
      x.addEventListener('click', function (e) { e.preventDefault(); closeSheet(); });
      sheet.appendChild(x);
    }
    if (!fab) {
      fab = d.createElement('button');
      fab.className = 'mobile-fab';
      fab.textContent = '属性';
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

  /* 选中元素后自动弹出抽屉；取消选中自动收起 */
  var _buildPanel = window.buildPanel;
  window.buildPanel = function () {
    _buildPanel.apply(null, arguments);
    ensureSheetChrome();
    if (state.selectedId) { openSheet(); } else { closeSheet(); }
    syncFab();
  };

  /* ---------------- 3. 触屏拖动：选中后可直接拖动，未选中时滑动翻页 ---------------- */
  var _updateSelectionUI = window.updateSelectionUI;
  window.updateSelectionUI = function () {
    _updateSelectionUI.apply(null, arguments);
    var page = $('#page');
    if (!page) return;
    var nodes = page.querySelectorAll('.da-el');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      // 只有“已选中”的元素吞掉手势，其余保持默认可滚动
      n.style.touchAction = (n.dataset.id && n.dataset.id === state.selectedId) ? 'none' : 'pan-y';
    }
    // 元素在屏幕上太小时隐藏缩放手柄，避免手柄盖住整个元素导致拖不动
    var ov = $('#overlay');
    var el = state.selectedId ? findEl(state.selectedId) : null;
    var z = state.zoom || 1;
    var tiny = !el || (el.w * z < 44 || el.h * z < 36);
    if (ov) ov.classList.toggle('handles-hidden', !!tiny);
  };

  /* ---------------- 4. 双指缩放 + 手柄屏幕恒定大小 ---------------- */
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

  /* ---------------- 5. 状态栏文案改成手机说法 ---------------- */
  var _updateStatus = window.updateStatus;
  window.updateStatus = function (msg) {
    _updateStatus.apply(null, arguments);
    if (msg) return;
    var left = $('#statusLeft');
    if (!left) return;
    var el = state.selectedId ? findEl(state.selectedId) : null;
    left.textContent = el
      ? ('已选中：' + (TYPE_META[el.type] ? TYPE_META[el.type].name : el.type) + ' · 手指拖动可移动')
      : '提示：下方点模块添加 · 双指缩放画布';
  };

  /* ---------------- 6. 使用指引用手机说法重写 ---------------- */
  window.openGuide = function () {
    var steps = [
      { t: '添加内容', d: '点下方「模块」里的文字、按钮、图片，元素会加到画布中间；也可以按住拖到想要的位置。' },
      { t: '改文字和样式', d: '双击画布上的文字直接打字；选中元素后底部会弹出属性面板，可以改颜色、字号、圆角、阴影等。' },
      { t: '排位置', d: '手指按住已选中的元素就能拖动，靠近时会自动吸附对齐（出现粉色参考线）；看不清就双指放大画布。' },
      { t: '加动效', d: '属性面板里找到「动效」，选一个效果，比如「向上滑入 + 滚动到它时」，再点「播放看看」。' },
      { t: '导出', d: '点右上角「导出网页」，文件会存到手机「下载/豆芽HTML编辑器」文件夹，用浏览器打开就能看。' }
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
      tip.innerHTML = '小提示：画布右上角「预览」可以先看成品效果；误操作可以点顶栏的撤销按钮。';
      wrap.appendChild(tip);
      /* v3.0.0 更新日志（可折叠，内容在 core.js 里维护） */
      wrap.appendChild(buildChangelog());
      body.appendChild(wrap);
    }, {
      title: '5 步做出第一个网页', cls: 'guide-modal', dismissable: true,
      footer: [{ label: '开始制作', primary: true, onClick: closeModal }]
    });
  };

  /* ---------------- 7. 顶栏“更多”菜单补充（保留必要按钮） ---------------- */
  function compactTopbar() {
    var tb = $('.topbar');
    if (!tb) return;
    // 手机上把“导出/预览”之外的操作收进左侧，避免换行
    tb.style.flexWrap = 'nowrap';
    tb.style.overflow = 'hidden';
  }

  /* ---------------- 5. 图片选择：原生选择器 ---------------- */
  function patchFileInput() {
    d.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.tagName === 'INPUT' && t.type === 'file' && t.files && t.files.length) {
        toast('已选择图片：' + t.files[0].name);
      }
    }, true);
  }

  /* ---------------- 6. 供原生调用 ---------------- */
  window.DouyaMobile = {
    /* 返回键：先关弹窗/抽屉，再退出 */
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

  /* ---------------- 7. 启动 ---------------- */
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
