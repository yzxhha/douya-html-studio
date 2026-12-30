/* 豆芽HTML编辑器 · 界面语言切换（中 / 英） */
/* 界面文案仍是中文写在代码里，英文由运行期词典即时替换；只改界面外壳，画布内容与导出结果都不动。 */
(function () {
  'use strict';

  var KEY = 'douya_lang';
  var dict = window.I18N_DICT || {};
  var rev = {};
  Object.keys(dict).forEach(function (zh) {
    var en = dict[zh];
    if (en && !(en in rev)) rev[en] = zh;
  });

  var lang = 'zh';
  var busy = false;
  var pending = 0;
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, TITLE: 1 };

  function readLS() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function writeLS(v) {
    try { localStorage.setItem(KEY, v); } catch (e) { /* 隐私模式忽略 */ }
  }

  /* 精确整串匹配才替换，避免「文字」这种短词误伤长句 */
  function tr(s) {
    var t = String(s == null ? '' : s);
    var core = t.trim();
    if (!core) return t;
    var hit = lang === 'en' ? dict[core] : rev[core];
    if (hit == null) return t;
    var i = t.indexOf(core);
    return t.slice(0, i) + hit + t.slice(i + core.length);
  }

  function isCanvas(node) {
    var el = node.nodeType === 1 ? node : node.parentNode;
    while (el && el !== document.body) {
      if (el.id === 'page') return true;
      if (el.hasAttribute && el.hasAttribute('data-no-i18n')) return true;
      if (el.className && typeof el.className === 'string' && el.className.indexOf('da-page') >= 0) return true;
      el = el.parentNode;
    }
    return false;
  }

  function translateNode(node) {
    if (node.nodeType === 3) {
      var s = node.nodeValue;
      var n = tr(s);
      if (n !== s) node.nodeValue = n;
      return;
    }
    if (node.nodeType !== 1) return;
    if (SKIP_TAGS[node.tagName]) return;
    var attrs = ['title', 'placeholder', 'aria-label'];
    for (var i = 0; i < attrs.length; i++) {
      var a = attrs[i];
      if (!node.hasAttribute || !node.hasAttribute(a)) continue;
      var v = node.getAttribute(a);
      var nv = tr(v);
      if (nv !== v) node.setAttribute(a, nv);
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { translateNode(root); return; }
    if (!document.createTreeWalker) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = w.nextNode())) {
      if (isCanvas(n)) continue;
      translateNode(n);
    }
  }

  function apply() {
    walk(document.body);
  }

  /* 顶栏两个按钮的标题跟着状态变，单独处理 */
  function syncTitles() {
    var tb = document.querySelector('#btnTheme');
    if (tb) {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      tb.title = tr(dark ? '切换到浅色' : '切换到深色');
      tb.setAttribute('aria-label', tb.title);
    }
    var lb = document.querySelector('#btnLang');
    if (lb) {
      lb.title = tr(lang === 'en' ? '切换到中文' : '切换到英文');
      lb.setAttribute('aria-label', lb.title);
      lb.textContent = lang === 'en' ? '中' : 'EN';
    }
  }

  function setLang(next, silent) {
    var want = next === 'en' ? 'en' : 'zh';
    if (!silent && want === lang) { syncTitles(); return; }
    lang = want;
    document.documentElement.setAttribute('data-lang', lang);
    if (!silent) writeLS(lang);
    apply();
    syncTitles();
  }

  function toggle() {
    setLang(lang === 'en' ? 'zh' : 'en');
    return lang;
  }

  /* 界面重新渲染后自动补翻（面板、图层、弹窗、Toast 都是动态生成的） */
  function watch() {
    if (!window.MutationObserver) return;
    var mo = new MutationObserver(function () {
      if (busy || lang === 'zh') return;
      if (pending) return;
      pending = requestAnimationFrame(function () {
        pending = 0;
        busy = true;
        apply();
        busy = false;
      });
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ['title', 'placeholder', 'aria-label'] });
  }

  function boot() {
    var enBuild = document.documentElement.getAttribute('lang') === 'en';
    var lb = document.querySelector('#btnLang');
    var saved = readLS();

    if (enBuild) {
      /* 英文包里界面本来就是英文，隐藏切换按钮，避免出现“中文却还是英文”的困惑 */
      lang = 'en';
      document.documentElement.setAttribute('data-lang', 'en');
      if (lb) lb.style.display = 'none';
      watch();
      return;
    }

    lang = saved === 'en' ? 'en' : 'zh';
    document.documentElement.setAttribute('data-lang', lang);
    if (lang === 'en') apply();
    syncTitles();
    watch();
  }

  window.I18N = {
    tr: tr,
    apply: apply,
    setLang: setLang,
    toggle: toggle,
    syncTitles: syncTitles,
    getLang: function () { return lang; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
