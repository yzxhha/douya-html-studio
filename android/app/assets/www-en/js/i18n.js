/* Douya HTML Studio · Interface language switch (Chinese / English) */
/* UI copy stays in Chinese inside the code; English is swapped in at runtime from a dictionary. Only the UI shell changes — canvas content and export output stay untouched. */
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
    try { localStorage.setItem(KEY, v); } catch (e) { /* Ignored in private mode */ }
  }

  /* Replace only on an exact whole-string match so short words cannot damage longer sentences */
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

  /* The two toolbar buttons change their titles with state, so handle them separately */
  function syncTitles() {
    var tb = document.querySelector('#btnTheme');
    if (tb) {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      tb.title = tr(dark ? 'Switch to light' : 'Switch to dark');
      tb.setAttribute('aria-label', tb.title);
    }
    var lb = document.querySelector('#btnLang');
    if (lb) {
      lb.title = tr(lang === 'en' ? 'Switch to Chinese' : 'Switch to English');
      lb.setAttribute('aria-label', lb.title);
      lb.textContent = lang === 'en' ? 'Center' : 'EN';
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

  /* Re-translate automatically after the UI re-renders (panel, layers, dialogs and toasts are generated on the fly) */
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
      /* The English package is already English, so hide the toggle instead of leaving a "Chinese button that stays English" */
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
