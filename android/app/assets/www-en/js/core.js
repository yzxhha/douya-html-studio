/* ===================================================================
   Douya HTML Studio · core
   =================================================================== */
'use strict';

var APP_KEY = 'douya_html_studio_v1';

/* ---------- helpers ---------- */
function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
function uid() { return 'el' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
function escapeText(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function escapeAttr(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function debounce(fn, ms) {
  var t; return function () { var a = arguments, self = this; clearTimeout(t); t = setTimeout(function () { fn.apply(self, a); }, ms); };
}

/* ---------- icon system (v3.0.0: inline SVG instead of emoji) ----------
   spec: viewBox 0 0 24 24 / fill none / stroke currentColor / stroke-width 1.5
   sizes: 16 small, 20 regular, 24 large; color inherits currentColor
*/
var ICON_PATHS = {
  text: '<path d="M5 6h14M12 6v12M9 18h6"/>',
  button: '<rect x="3.5" y="8" width="17" height="8" rx="4"/><circle cx="9" cy="12" r="1"/>',
  image: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M4.5 17l4.6-4.3 3.4 3.1 2.6-2.2 4.4 3.4"/>',
  card: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 10h17M8 14h8"/>',
  shape: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
  input: '<rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 10v4M17 10v4"/>',
  nav: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M3.5 9.5h17M6.5 7.2h2M16 7.2h1.6"/>',
  icon: '<path d="M12 4.5l2.2 4.6 5 .7-3.6 3.6.9 5-4.5-2.4-4.5 2.4.9-5L4.8 9.8l5-.7z"/>',
  video: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M10 9.2l5 2.8-5 2.8z"/>',
  divider: '<path d="M4 12h16M7 7h10M7 17h10"/>',
  html: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
  undo: '<path d="M8 8H5V5"/><path d="M5.5 8.5A7.5 7.5 0 1 1 6 16"/>',
  redo: '<path d="M16 8h3V5"/><path d="M18.5 8.5A7.5 7.5 0 1 0 18 16"/>',
  zoomOut: '<circle cx="11" cy="11" r="6.5"/><path d="M8.5 11h5M16 16l4 4"/>',
  zoomIn: '<circle cx="11" cy="11" r="6.5"/><path d="M8.5 11h5M11 8.5v5M16 16l4 4"/>',
  zoomReset: '<path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5"/>',
  preview: '<path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  export: '<path d="M12 4v10M8 10l4 4 4-4M5 18h14"/>',
  help: '<circle cx="12" cy="12" r="8"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.3c-.7.3-1 .8-1 1.5v.3M12 16.6v.1"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  trash: '<path d="M5 7h14M9.5 7V5h5v2M7 7l1 12h8l1-12M10.5 10v6M13.5 10v6"/>',
  duplicate: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 5.5H6a1.5 1.5 0 0 0-1.5 1.5v9"/>',
  folder: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h3.7l1.6 2h7.7A1.5 1.5 0 0 1 20 9.5v8A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z"/>',
  page: '<path d="M6 4.5h8l4 4v11H6z"/><path d="M14 4.5v4h4M9 13h6M9 16.5h4"/>',
  eye: '<path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff: '<path d="M4 5l16 14"/><path d="M9.2 7.3A8.6 8.6 0 0 1 12 6.5c6 0 9.5 5.5 9.5 5.5a17 17 0 0 1-2.9 3.4M6.4 8.7A17 17 0 0 0 2.5 12S6 17.5 12 17.5c1.2 0 2.3-.2 3.3-.6"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 1 1 7 0v2.5"/>',
  unlock: '<rect x="5.5" y="10.5" width="13" height="9" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.6-1.6"/>',
  alignLeft: '<path d="M3.5 4v16"/><path d="M7 7h13M7 12h9M7 17h11"/>',
  alignCenterX: '<path d="M12 3.5v17"/><path d="M5 7h14M3.5 12h17M6.5 17h11"/>',
  alignRight: '<path d="M20.5 4v16"/><path d="M4 7h13M8 12h9M6 17h11"/>',
  alignTop: '<path d="M4 3.5h16"/><path d="M7 7v9M12 7v13M17 7v6"/>',
  alignCenterY: '<path d="M3.5 12h17"/><path d="M7 5v14M12 8v8M17 6v12"/>',
  alignBottom: '<path d="M4 20.5h16"/><path d="M7 8v9M12 4v13M17 10v7"/>',
  sprout: '<path d="M12 20V10"/><path d="M12 10C12 6.5 9.6 4.5 6 4.5c0 3.6 2.4 5.5 6 5.5z"/><path d="M12 12.5c0-3 2.2-4.8 5.6-4.8 0 3-2.2 4.8-5.6 4.8z"/>',
  rocket: '<path d="M13.5 4.5c3.3 0 6 2.7 6 6 0 4-5 8-9 10-1.4.7-2.5 1-2.5 1s-.3-1.1.4-2.5c2-4 6-9 10-9"/><path d="M9 15l-3.5.5.5-3.5"/>',
  layout: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M4 9h16M9.5 9v10.5"/>',
  artboard: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M8 3.5v17M16 3.5v17M3.5 8h17M3.5 16h17"/>',
  carousel: '<rect x="3.5" y="6" width="13" height="12" rx="2"/><path d="M19.5 9.5v5A1.5 1.5 0 0 1 18 16"/><circle cx="7.6" cy="12" r="1"/><circle cx="12.4" cy="12" r="1"/>',
  table: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15M15 4.5v15"/>',
  progress: '<rect x="3.5" y="9.5" width="17" height="5" rx="2.5"/><path d="M3.5 12h9"/>',
  badge: '<path d="M11.6 4.5H19a1 1 0 0 1 1 1v7.4a1 1 0 0 1-.3.7l-6.4 6.4a1 1 0 0 1-1.4 0l-7-7a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 .7-.1z"/><circle cx="16.2" cy="8" r="1.2"/>',
  theme: '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  palette: '<circle cx="9" cy="9" r="4.5"/><circle cx="15" cy="15" r="4.5"/>',
  alert: '<path d="M12 4.5l8 14H4z"/><path d="M12 10v3.4M12 16.2v.1"/>',
  stat: '<path d="M5 19V9M11 19V4M17 19v-7"/><path d="M3.5 19h17"/>',
  quote: '<path d="M9.5 7.5C6.5 8.6 5 11 5 14c0 2 .9 3.2 2.4 3.2 1.4 0 2.4-1 2.4-2.4 0-1.3-.9-2.3-2.2-2.3"/><path d="M18.5 7.5C15.5 8.6 14 11 14 14c0 2 .9 3.2 2.4 3.2 1.4 0 2.4-1 2.4-2.4 0-1.3-.9-2.3-2.2-2.3"/>',
  list: '<path d="M8.5 7h11M8.5 12h11M8.5 17h11"/><circle cx="4.6" cy="7" r="1"/><circle cx="4.6" cy="12" r="1"/><circle cx="4.6" cy="17" r="1"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  ticket: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h13A1.5 1.5 0 0 1 20 8.5v2a1.6 1.6 0 0 0 0 3v2A1.5 1.5 0 0 1 18.5 17h-13A1.5 1.5 0 0 1 4 15.5v-2a1.6 1.6 0 0 0 0-3z"/><path d="M12 9v6"/>'
};
function svgIcon(name, size) {
  var s = size || 20;
  var d = ICON_PATHS[name] || ICON_PATHS.artboard;
  return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';
}
/* v6.0.0: icons added by the icon library are merged in here (shared by modules and toolbar buttons) */
if (window.V6 && V6.icons) {
  Object.keys(V6.icons).forEach(function (k) {
    if (!ICON_PATHS[k]) ICON_PATHS[k] = V6.icons[k];
  });
}

/* ---------- Changelog (collapsible block in the help dialog, shared by desktop and mobile) ---------- */
/* single source of the version number: change it here only; meta, status bar and guide all read it */
var APP_VERSION = '6.0.0';

var CHANGELOG_V60 = [
  '15 new modules — chart, code block, tabs, accordion, countdown, testimonial, pricing table, team, steps, form, QR code, timeline, footer, back to top, icon library — bringing the total to 34',
  'Editor: marquee and multi-select, align and distribute, grouping, drag layers to reorder, a history panel, rulers and guides, zoom shortcuts',
  'Visual: save your own themes on top of the 10 built-in ones and import or export them, texture presets, motion presets, dark preview, an icon library with 80+ icons',
  'Export: a multi-page site as one ZIP, HTML minification, a pre-export self-check, save and open project files, draft snapshots, a publishing guide',
  'Paste or drop an image straight onto the canvas; it is embedded as data, so the export is still a single file',
  '30-step undo, dark UI, carousel, tablet preview, Chinese/English switch, SEO fields — all 19 original modules are still here'
];
var CHANGELOG_V50 = [
  'Four new modules: notice bar, stat block, quote and list. Nineteen in total, still one dependency-free file on export',
  'Buttons now come in six presets: solid, outline, soft, ghost, text link and pill. One click sets colour and radius together',
  'Ten page themes: swap the page background, global font and accent colour in one click, and the accent travels into the exported file',
  'The module library has a search box now, and grid snapping can step by 4, 8 or 16 pixels',
  'Two new templates, Metrics dashboard and Product launch, show the new modules in use',
  'Everything from before stays: 30-step undo, dark editor, carousel, tablet preview, export confirmation, language switch and SEO fields'
];
var CHANGELOG_V31 = [
  'Undo history is capped at 30 steps, so long sessions stop growing memory',
  'Dark mode for the editor: one click from the toolbar, the choice is remembered, and the first launch follows your system theme. The canvas and exported pages stay white.',
  'Two new templates: Portfolio and Simple blog',
  'Tablet preview (768 px), plus a full-screen check before the file is saved',
  'Snapping now includes page thirds and the centre line, labelled "Centre" / "Thirds" on the guide',
  'New carousel block: pure CSS scroll snapping, tap the dots to switch, still a single file when exported',
  'The interface switches between Chinese and English on the fly (dictionary in js/i18n-dict.js) without touching canvas content or export output',
  'The status bar shows the time of the last autosave'
];
var CHANGELOG_V3 = CHANGELOG_V60.slice();

function buildChangelog() {
  var log = document.createElement('details');
  log.className = 'changelog';
  log.innerHTML = '<summary>v' + APP_VERSION + ' Changelog</summary><ol>' +
    CHANGELOG_V3.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
  return log;
}

var FONTS = {
  system: '"PingFang SC","Microsoft YaHei","Hiragino Sans GB","Noto Sans SC",system-ui,-apple-system,"Segoe UI",sans-serif',
  yahei: '"Microsoft YaHei","PingFang SC",system-ui,sans-serif',
  song: '"Songti SC","SimSun",Georgia,serif',
  hei: '"SimHei","Heiti SC","Microsoft YaHei",sans-serif',
  mono: '"JetBrains Mono",Consolas,"Courier New",monospace'
};
var FONT_OPTIONS = [
  { v: 'system', label: 'System default' },
  { v: 'yahei', label: 'Microsoft YaHei' },
  { v: 'song', label: 'Serif' },
  { v: 'hei', label: 'Heiti' },
  { v: 'mono', label: 'Monospace' }
];
/* ---------- page themes (v5.0.0): one theme = page background + global font + accent colour ---------- */
var PAGE_THEMES = [
  { id: 'forest', name: 'Forest green', accent: '#2d5f3f', bgType: 'color', bgColor: '#ffffff', bgColor2: '#e7f7f0', bgAngle: 160, font: 'system', swatchBg: '#e7f7f0' },
  { id: 'ocean', name: 'Deep ocean', accent: '#1d5b8f', bgType: 'color', bgColor: '#f7fbff', bgColor2: '#dbeafe', bgAngle: 150, font: 'system', swatchBg: '#dbeafe' },
  { id: 'sunset', name: 'Sunset orange', accent: '#c2562a', bgType: 'gradient', bgColor: '#fff7f0', bgColor2: '#ffe3d0', bgAngle: 160, font: 'system', swatchBg: '#ffe3d0' },
  { id: 'ink', name: 'Ink black', accent: '#1f2937', bgType: 'color', bgColor: '#ffffff', bgColor2: '#eef1f5', bgAngle: 160, font: 'hei', swatchBg: '#eef1f5' },
  { id: 'paper', name: 'Paper beige', accent: '#8a5a2b', bgType: 'color', bgColor: '#fbf7ee', bgColor2: '#f2e7d3', bgAngle: 160, font: 'song', swatchBg: '#f2e7d3' },
  { id: 'sakura', name: 'Sakura pink', accent: '#c2477a', bgType: 'gradient', bgColor: '#fffafc', bgColor2: '#ffe6f1', bgAngle: 150, font: 'system', swatchBg: '#ffe6f1' },
  { id: 'mint', name: 'Mint teal', accent: '#0f8b8d', bgType: 'color', bgColor: '#f5fdfc', bgColor2: '#d8f3f1', bgAngle: 160, font: 'system', swatchBg: '#d8f3f1' },
  { id: 'grape', name: 'Grape purple', accent: '#5b3d8f', bgType: 'gradient', bgColor: '#fbf9ff', bgColor2: '#ece3ff', bgAngle: 160, font: 'system', swatchBg: '#ece3ff' },
  { id: 'sand', name: 'Desert sand', accent: '#9a6b17', bgType: 'color', bgColor: '#fffdf5', bgColor2: '#f6ecc9', bgAngle: 160, font: 'system', swatchBg: '#f6ecc9' },
  { id: 'night', name: 'Night navy', accent: '#3b6ea5', bgType: 'gradient', bgColor: '#0f1a2b', bgColor2: '#1e3550', bgAngle: 165, font: 'system', swatchBg: '#1e3550' }
];
function themeDef(id) {
  for (var i = 0; i < PAGE_THEMES.length; i++) if (PAGE_THEMES[i].id === id) return PAGE_THEMES[i];
  return PAGE_THEMES[0];
}
/* The current accent colour: new buttons, progress bars and badges pick it up so a page stays consistent */
function pageAccent() {
  var p = state.project && state.project.page;
  return (p && p.accent) || themeDef(p && p.theme).accent;
}
function applyPageTheme(id) {
  var t = themeDef(id), p = state.project.page;
  p.theme = t.id;
  p.accent = t.accent;
  p.bgType = t.bgType;
  p.bgColor = t.bgColor;
  p.bgColor2 = t.bgColor2;
  p.bgAngle = t.bgAngle;
  p.font = t.font;
  return t;
}
/* Button presets only change properties, no CSS overrides, so the canvas and the export always match */
var BTN_STYLES = [
  { v: 'solid', label: 'Solid' },
  { v: 'outline', label: 'Outline' },
  { v: 'soft', label: 'Soft' },
  { v: 'ghost', label: 'Ghost' },
  { v: 'link', label: 'Text link' },
  { v: 'pill', label: 'Pill' }
];
function mixHex(hex, to, ratio) {
  var h = String(hex || '#2d5f3f').replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  var t = String(to || '#ffffff').replace('#', '');
  var out = '#';
  for (var i = 0; i < 3; i++) {
    var a = parseInt(h.substr(i * 2, 2), 16), b = parseInt(t.substr(i * 2, 2), 16);
    var v = Math.round(a + (b - a) * ratio);
    out += (v < 16 ? '0' : '') + v.toString(16);
  }
  return out;
}
function btnStyleProps(style, accent) {
  var a = accent || pageAccent();
  if (style === 'outline') return { bgType: 'none', borderWidth: 2, borderColor: a, color: a, radius: 10 };
  if (style === 'soft') return { bgType: 'color', bgColor: mixHex(a, '#ffffff', 0.86), color: a, borderWidth: 0, radius: 10 };
  if (style === 'ghost') return { bgType: 'none', borderWidth: 0, color: a, radius: 10 };
  if (style === 'link') return { bgType: 'none', borderWidth: 0, color: a, radius: 0 };
  if (style === 'pill') return { bgType: 'color', bgColor: a, color: '#ffffff', borderWidth: 0, radius: 999 };
  return { bgType: 'color', bgColor: a, color: '#ffffff', borderWidth: 0, radius: 10 };
}
var SHADOWS = {

  none: 'none',
  sm: '0 1px 2px rgba(16,24,40,.08)',
  md: '0 8px 24px rgba(16,24,40,.10)',
  lg: '0 18px 48px rgba(16,24,40,.16)',
  glow: '0 0 0 4px rgba(24,160,107,.14), 0 10px 30px rgba(24,160,107,.26)'
};
var SHADOW_OPTIONS = [
  { v: 'none', label: 'No shadow' }, { v: 'sm', label: 'Subtle' }, { v: 'md', label: 'Medium' },
  { v: 'lg', label: 'Strong' }, { v: 'glow', label: 'Green glow' }
];
var ANIMATIONS = [
  { v: 'none', label: 'No animation', name: '' },
  { v: 'fadeIn', label: 'Fade in', name: 'daFadeIn' },
  { v: 'fadeUp', label: 'Slide up', name: 'daFadeUp' },
  { v: 'fadeDown', label: 'Slide down', name: 'daFadeDown' },
  { v: 'fadeLeft', label: 'Slide in from right', name: 'daFadeLeft' },
  { v: 'fadeRight', label: 'Slide in from left', name: 'daFadeRight' },
  { v: 'zoomIn', label: 'Zoom in', name: 'daZoomIn' },
  { v: 'zoomOut', label: 'Zoom out', name: 'daZoomOut' },
  { v: 'bounceIn', label: 'Bounce in', name: 'daBounceIn' },
  { v: 'rotateIn', label: 'Rotate in', name: 'daRotateIn' },
  { v: 'flipIn', label: 'Flip in', name: 'daFlipIn' },
  { v: 'blurIn', label: 'Blur to sharp', name: 'daBlurIn' },
  { v: 'pulse', label: 'Pulse', name: 'daPulse' },
  { v: 'float', label: 'Float', name: 'daFloat' },
  { v: 'shake', label: 'Shake', name: 'daShake' }
];
var TRIGGERS = [
  { v: 'load', label: 'On page load' },
  { v: 'scroll', label: 'When scrolled into view' },
  { v: 'hover', label: 'On hover' },
  { v: 'click', label: 'On click' }
];
var EASES = [
  { v: 'easeOut', label: 'Ease out', css: 'cubic-bezier(.22,1,.36,1)' },
  { v: 'ease', label: 'Default', css: 'ease' },
  { v: 'linear', label: 'Linear', css: 'linear' },
  { v: 'back', label: 'Back', css: 'cubic-bezier(.34,1.56,.64,1)' }
];
function animDef(v) { for (var i = 0; i < ANIMATIONS.length; i++) if (ANIMATIONS[i].v === v) return ANIMATIONS[i]; return ANIMATIONS[0]; }
function easeCss(v) { for (var i = 0; i < EASES.length; i++) if (EASES[i].v === v) return EASES[i].css; return 'cubic-bezier(.22,1,.36,1)'; }

var MODULES = [
  { type: 'text', icon: 'text', name: 'Text' },
  { type: 'button', icon: 'button', name: 'Button' },
  { type: 'image', icon: 'image', name: 'Image' },
  { type: 'card', icon: 'card', name: 'Card' },
  { type: 'shape', icon: 'shape', name: 'Shape' },
  { type: 'input', icon: 'input', name: 'Input' },
  { type: 'nav', icon: 'nav', name: 'Navbar' },
  { type: 'icon', icon: 'icon', name: 'Icon' },
  { type: 'carousel', icon: 'carousel', name: 'Carousel' },
  { type: 'table', icon: 'table', name: 'Table' },
  { type: 'progress', icon: 'progress', name: 'Progress bar' },
  { type: 'badge', icon: 'badge', name: 'Badge' },
  { type: 'alert', icon: 'alert', name: 'Notice bar' },
  { type: 'stat', icon: 'stat', name: 'Stat block' },
  { type: 'quote', icon: 'quote', name: 'Quote' },
  { type: 'list', icon: 'list', name: 'List' },
  { type: 'video', icon: 'video', name: 'Video' },
  { type: 'divider', icon: 'divider', name: 'Divider' },
  { type: 'html', icon: 'html', name: 'HTML code' }
];
var TYPE_META = {
  text: { icon: 'text', name: 'Text' },
  button: { icon: 'button', name: 'Button' },
  image: { icon: 'image', name: 'Image' },
  card: { icon: 'card', name: 'Card' },
  shape: { icon: 'shape', name: 'Shape' },
  input: { icon: 'input', name: 'Input' },
  nav: { icon: 'nav', name: 'Navbar' },
  icon: { icon: 'icon', name: 'Icon' },
  carousel: { icon: 'carousel', name: 'Carousel' },
  table: { icon: 'table', name: 'Table' },
  progress: { icon: 'progress', name: 'Progress bar' },
  badge: { icon: 'badge', name: 'Badge' },
  alert: { icon: 'alert', name: 'Notice bar' },
  stat: { icon: 'stat', name: 'Stat block' },
  quote: { icon: 'quote', name: 'Quote' },
  list: { icon: 'list', name: 'List' },
  video: { icon: 'video', name: 'Video' },
  divider: { icon: 'divider', name: 'Divider' },
  html: { icon: 'html', name: 'HTML code' }
};
/* v6.0.0: merge the new modules (defined in js/v6-modules.js) */
if (window.V6 && V6.modules) {
  V6.modules.forEach(function (m) {
    MODULES.push({ type: m.type, icon: m.icon, name: m.name });
    TYPE_META[m.type] = { icon: m.icon, name: m.name };
  });
}
var FLEX_TYPES = { text: 1, button: 1, icon: 1, input: 1, nav: 1 };

/* ---------- runtime styles (shared by preview and export, so WYSIWYG holds) ---------- */
var RUNTIME_CSS = [
  '.da-page{position:relative;overflow:hidden;margin:0 auto;isolation:isolate}',
  '.da-el{position:absolute;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:flex-start;white-space:pre-wrap;word-break:break-word;line-height:1.5}',
  '.da-content{width:100%}',
  '.da-el--image,.da-el--video,.da-el--shape,.da-el--card,.da-el--table,.da-el--progress,.da-el--badge,.da-el--alert,.da-el--stat,.da-el--quote,.da-el--list{display:block}',
  '.da-table{width:100%;height:100%;border-collapse:collapse;font-size:14px}',
  '.da-table th,.da-table td{border:1px solid #e5e7eb;padding:10px 12px;text-align:left}',
  '.da-table th{background:#f6f8f7;font-weight:600}',
  '.da-progress{display:flex;align-items:center;gap:12px;width:100%;height:100%}',
  '.da-progress-track{flex:1;height:10px;border-radius:999px;background:#e9eeeb;overflow:hidden}',
  '.da-progress-bar{height:100%;border-radius:999px;background:#2d5f3f}',
  '.da-progress-num{font-size:13px;color:#4b5563;min-width:42px;text-align:right;font-variant-numeric:tabular-nums}',
  '.da-badge{display:inline-flex;align-items:center;height:100%;padding:0 14px;border-radius:999px;font-size:13px;font-weight:600}',
  '.da-alert{display:flex;align-items:center;gap:10px;width:100%;height:100%;padding:12px 16px;border-radius:10px;font-size:inherit;line-height:1.5;border:1px solid transparent}',
  '.da-alert svg{flex:none}',
  '.da-alert--info{background:#eef5ff;border-color:#cfe1fb;color:#1d4e89}',
  '.da-alert--ok{background:#eaf8f0;border-color:#c8ead6;color:#1b6b45}',
  '.da-alert--warn{background:#fff8e8;border-color:#f4e0b0;color:#8a5b12}',
  '.da-alert--danger{background:#fdefef;border-color:#f6cfcf;color:#9b2c2c}',
  '.da-stat{display:flex;flex-direction:column;justify-content:center;height:100%}',
  '.da-stat-num{font-size:44px;font-weight:800;line-height:1.1;font-variant-numeric:tabular-nums}',
  '.da-stat-unit{font-size:20px;font-weight:700;margin-left:2px}',
  '.da-stat-label{margin-top:6px;font-size:14px;color:#6b7280}',
  '.da-quote{margin:0;padding:2px 0 2px 16px;border-left:3px solid #d8dee6;height:100%;display:flex;flex-direction:column;justify-content:center;gap:8px}',
  '.da-quote p{margin:0;font-size:inherit;line-height:1.7}',
  '.da-quote cite{font-style:normal;font-size:13px;color:#6b7280}',
  '.da-list{margin:0;padding-left:20px;height:100%;font-size:inherit;line-height:1.9}',
  '.da-list li{margin:0}',
  '.da-el img{pointer-events:none}',
  '.da-btn{display:flex;align-items:center;justify-content:center;width:100%;height:100%;text-decoration:none;color:inherit;font:inherit;font-weight:inherit;letter-spacing:inherit;border-radius:inherit;transition:transform .25s cubic-bezier(.22,1,.36,1),box-shadow .25s ease,filter .25s ease,background-color .25s ease}',
  '.da-hover-lift:hover{transform:translateY(-3px);box-shadow:0 12px 26px rgba(16,24,40,.18)}',
  '.da-hover-grow:hover{transform:scale(1.045)}',
  '.da-hover-glow:hover{box-shadow:0 0 0 7px rgba(24,160,107,.16)}',
  '.da-hover-darken:hover{filter:brightness(.9)}',
  '.da-hover-underline:hover .da-btn-txt{text-decoration:underline;text-underline-offset:4px}',
  '.da-input{width:100%;height:100%;border:0;background:transparent;color:inherit;font:inherit;outline:none;padding:0}',
  '.da-input::placeholder{color:#9aa4b2}',
  '.da-carousel{position:relative;width:100%;height:100%;overflow:hidden;border-radius:inherit}',
  '.da-carousel-track{display:flex;width:100%;height:100%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
  '.da-carousel-track::-webkit-scrollbar{display:none}',
  '.da-slide{flex:0 0 100%;height:100%;scroll-snap-align:center;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font-size:24px;font-weight:600;letter-spacing:.02em;padding:0 24px}',
  '.da-carousel-dots{position:absolute;left:0;right:0;bottom:10px;display:flex;gap:6px;justify-content:center}',
  '.da-dot{width:8px;height:8px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.55);cursor:pointer}',
  '.da-dot.on{background:#fff}',
  '@keyframes daFadeIn{from{opacity:0}to{opacity:1}}',
  '@keyframes daFadeUp{from{opacity:0;transform:translateY(42px)}to{opacity:1;transform:none}}',
  '@keyframes daFadeDown{from{opacity:0;transform:translateY(-42px)}to{opacity:1;transform:none}}',
  '@keyframes daFadeLeft{from{opacity:0;transform:translateX(52px)}to{opacity:1;transform:none}}',
  '@keyframes daFadeRight{from{opacity:0;transform:translateX(-52px)}to{opacity:1;transform:none}}',
  '@keyframes daZoomIn{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:none}}',
  '@keyframes daZoomOut{from{opacity:0;transform:scale(1.16)}to{opacity:1;transform:none}}',
  '@keyframes daBounceIn{0%{opacity:0;transform:scale(.55)}55%{opacity:1;transform:scale(1.07)}78%{transform:scale(.97)}100%{transform:scale(1)}}',
  '@keyframes daRotateIn{from{opacity:0;transform:rotate(-16deg) scale(.9)}to{opacity:1;transform:none}}',
  '@keyframes daFlipIn{from{opacity:0;transform:perspective(900px) rotateX(-78deg)}to{opacity:1;transform:none}}',
  '@keyframes daBlurIn{from{opacity:0;filter:blur(12px)}to{opacity:1;filter:blur(0)}}',
  '@keyframes daPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}',
  '@keyframes daFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}',
  '@keyframes daShake{0%,100%{transform:translateX(0)}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-5px)}80%{transform:translateX(5px)}}',
  '.da-anim-on .da-el[data-trigger="scroll"]{opacity:0}',
  '.da-anim-on .da-el[data-trigger="scroll"].da-in{opacity:1}',
  '.da-anim-on .da-el[data-trigger="load"],.da-anim-on .da-el[data-trigger="scroll"].da-in,.da-anim-on .da-el[data-trigger="click"].da-clicked,.da-anim-on .da-el[data-trigger="hover"]:hover{animation-name:var(--da-name);animation-duration:var(--da-dur,700ms);animation-delay:var(--da-delay,0ms);animation-timing-function:var(--da-ease,ease);animation-fill-mode:both;animation-iteration-count:var(--da-iter,1)}'
].join('\n');
/* v6.0.0: runtime styles for the new modules are appended here, shared by the editor and the export */
if (window.V6 && V6.css) RUNTIME_CSS += '\n' + V6.css;

function injectRuntimeCss() {
  var st = document.createElement('style');
  st.id = 'runtimeCss';
  st.textContent = RUNTIME_CSS;
  document.head.appendChild(st);
}

/* ---------- state ---------- */
var state = {
  project: null,
  selectedId: null,
  selectedIds: [],
  zoom: 1,
  grid: false,
  gridStep: 8,
  editingId: null,
  previewing: false,
  ready: false
};
var hist = { undo: [], redo: [] };
var lastHistory = { tag: null, time: 0 };
var clipboard = null;

/* ---------- default props ---------- */
function baseProps() {
  return {
    bgType: 'none', bgColor: '#ffffff', bgColor2: '#18a06b', bgAngle: 135,
    color: '#111827', fontSize: 16, fontWeight: 400, lineHeight: 1.5, letterSpacing: 0,
    fontFamily: 'system', align: 'left', valign: 'top',
    radius: 0, borderWidth: 0, borderColor: '#e5e7eb', shadow: 'none', opacity: 1, padding: 0,
    btnStyle: 'solid', blur: 0
  };
}
function defaultAnim() {
  return { type: 'none', trigger: 'load', duration: 700, delay: 0, ease: 'easeOut', loop: false };
}

function createElement(type, x, y) {
  var p = baseProps();
  var size = { w: 360, h: 80 };
  var extra = {};
  switch (type) {
    case 'text':
      size = { w: 460, h: 72 };
      p.text = 'Double-click here to edit text';
      p.fontSize = 34; p.fontWeight = 700; p.color = '#111827';
      break;
    case 'button':
      size = { w: 176, h: 52 };
      p.text = 'Get started'; p.fontSize = 16; p.fontWeight = 600; p.color = '#ffffff';
      p.bgType = 'color'; p.bgColor = pageAccent(); p.radius = 10; p.align = 'center'; p.valign = 'center';
      p.href = '#'; p.target = '_self'; p.hover = 'lift'; p.btnStyle = 'solid';
      break;
    case 'image':
      size = { w: 400, h: 260 };
      p.src = ''; p.fit = 'cover'; p.radius = 12; p.shadow = 'md'; p.alt = 'Image';
      break;
    case 'card':
      size = { w: 340, h: 220 };
      p.bgType = 'color'; p.bgColor = '#ffffff'; p.radius = 16; p.shadow = 'md';
      p.borderWidth = 1; p.borderColor = '#eef1f5';
      break;
    case 'shape':
      size = { w: 260, h: 160 };
      p.bgType = 'color'; p.bgColor = '#e7f7f0'; p.radius = 16;
      break;
    case 'input':
      size = { w: 340, h: 48 };
      p.placeholder = 'Enter your email'; p.inputType = 'email'; p.fontSize = 15;
      p.bgType = 'color'; p.bgColor = '#ffffff'; p.borderWidth = 1; p.borderColor = '#dfe3e9';
      p.radius = 8; p.padding = 14; p.valign = 'center';
      break;
    case 'nav':
      size = { w: 1160, h: 68 };
      p.brand = 'Douya Studio'; p.links = 'Home,Features,Work,Contact';
      p.bgType = 'color'; p.bgColor = '#ffffff'; p.radius = 0;
      p.brandColor = '#111827'; p.linkColor = '#4b5563'; p.fontSize = 14; p.valign = 'center';
      p.borderWidth = 1; p.borderColor = '#eef1f5';
      break;
    case 'icon':
      size = { w: 84, h: 84 };
      p.text = '🌱'; p.fontSize = 48; p.align = 'center'; p.valign = 'center';
      break;
    case 'carousel':
      size = { w: 640, h: 320 };
      p.slides = 'Slide one\nSlide two\nSlide three'; p.radius = 12; p.shadow = 'md';
      break;
    case 'table':
      size = { w: 640, h: 240 };
      p.rows = 'Item|Qty|Status\nTemplates|6|Ready\nExport|HTML|Single file';
      break;
    case 'progress':
      size = { w: 440, h: 36 };
      p.value = 68; p.note = 'Progress bar'; p.barColor = pageAccent();
      break;
    case 'badge':
      size = { w: 140, h: 36 };
      p.text = 'New'; p.badgeBg = '#e7f7f0'; p.badgeColor = pageAccent();
      break;
    case 'alert':
      size = { w: 520, h: 56 };
      p.text = 'A notice like this: lead with the thing that matters most'; p.alertType = 'info';
      break;
    case 'stat':
      size = { w: 260, h: 110 };
      p.value = '68'; p.unit = '%'; p.label = 'Growth this month'; p.color = pageAccent(); p.statLabelColor = '#6b7280';
      break;
    case 'quote':
      size = { w: 560, h: 120 };
      p.text = 'Explaining an idea clearly is harder than piling up more features.'; p.author = 'Douya Studio'; p.quoteColor = '#d8dee6';
      break;
    case 'list':
      size = { w: 360, h: 140 };
      p.items = 'First thing\nSecond thing\nThird thing'; p.ordered = false; p.color = '#111827';
      break;
    case 'video':
      size = { w: 560, h: 315 };
      p.src = ''; p.radius = 12; p.shadow = 'md';
      break;
    case 'divider':
      size = { w: 480, h: 2 };
      p.bgType = 'color'; p.bgColor = '#e6e9ee';
      break;
    case 'html':
      size = { w: 380, h: 140 };
      p.code = '<div style="padding:16px;background:#f4fbf7;border-radius:12px;color:#2f7a5c">You can paste any HTML snippet here</div>';
      break;
    default:
      p.text = 'Text';
  }
  /* v6.0.0: default size and props for the new modules live in js/v6-modules.js */
  if (window.V6 && V6.create && V6.create[type]) {
    var v6out = V6.create[type](p, pageAccent());
    if (v6out) {
      if (v6out.size) size = v6out.size;
      if (v6out.props) p = v6out.props;
    }
  }
  var maxZ = 0;
  state.project.elements.forEach(function (e) { maxZ = Math.max(maxZ, e.z || 0); });
  return {
    id: uid(), type: type, x: Math.round(x || 40), y: Math.round(y || 40),
    w: size.w, h: size.h, z: maxZ + 1, locked: false, hidden: false,
    props: p, anim: defaultAnim(), extra: extra
  };
}

/* ---------- page ---------- */
function pageHeight() {
  var p = state.project.page, maxBottom = 0;
  state.project.elements.forEach(function (e) {
    if (e.hidden) return;
    maxBottom = Math.max(maxBottom, e.y + e.h);
  });
  return Math.max(p.minHeight || 900, Math.ceil(maxBottom + 80));
}
function pageBg(p) {
  if (p.bgType === 'gradient') return 'linear-gradient(' + (p.bgAngle || 135) + 'deg,' + p.bgColor + ',' + p.bgColor2 + ')';
  if (p.bgType === 'color') return p.bgColor;
  return '#ffffff';
}
function newProject(title) {
  return {
    version: 1,
    title: title || 'My page',
    page: {
      width: 1200, minHeight: 900, bgType: 'color', bgColor: '#ffffff',
      bgColor2: '#e7f7f0', bgAngle: 160, font: 'system', title: title || 'My page',
      theme: 'forest', accent: '#2d5f3f'
    },
    elements: []
  };
}
function findEl(id) {
  if (!id) return null;
  for (var i = 0; i < state.project.elements.length; i++) if (state.project.elements[i].id === id) return state.project.elements[i];
  return null;
}
function pageNode(id) {
  var page = $('#page');
  return page ? page.querySelector('.da-el[data-id="' + id + '"]') : null;
}
function maxZ() {
  var z = 0; state.project.elements.forEach(function (e) { z = Math.max(z, e.z || 0); }); return z;
}

/* ---------- render ---------- */
function applyStyles(node, el) {
  var p = el.props, s = node.style;
  s.position = 'absolute';
  s.left = el.x + 'px'; s.top = el.y + 'px';
  s.width = el.w + 'px'; s.height = el.h + 'px';
  s.zIndex = String(el.z || 1);
  s.boxSizing = 'border-box';
  s.display = el.hidden ? 'none' : (FLEX_TYPES[el.type] ? 'flex' : 'block');
  s.opacity = (p.opacity == null ? 1 : p.opacity);
  if (p.bgType === 'gradient') s.background = 'linear-gradient(' + (p.bgAngle || 135) + 'deg,' + p.bgColor + ',' + p.bgColor2 + ')';
  else if (p.bgType === 'color') s.background = p.bgColor;
  else s.background = 'transparent';
  s.borderRadius = (p.radius || 0) + 'px';
  s.border = p.borderWidth ? p.borderWidth + 'px solid ' + p.borderColor : 'none';
  s.boxShadow = SHADOWS[p.shadow] || 'none';
  s.padding = (p.padding || 0) + 'px';
  s.color = p.color || '#111827';
  s.fontSize = (p.fontSize || 16) + 'px';
  s.fontWeight = p.fontWeight || 400;
  s.lineHeight = String(p.lineHeight || 1.5);
  s.letterSpacing = (p.letterSpacing || 0) + 'px';
  s.textAlign = p.align || 'left';
  s.fontFamily = FONTS[p.fontFamily] || FONTS.system;
  s.alignItems = p.valign === 'center' ? 'center' : (p.valign === 'bottom' ? 'flex-end' : 'flex-start');
  s.justifyContent = 'flex-start';
  s.overflow = (el.type === 'image' || el.type === 'video') ? 'hidden' : 'visible';
  /* v6.0.0: backdrop blur behind the glass texture (carried into the export too) */
  if (p.blur) {
    s.backdropFilter = 'blur(' + p.blur + 'px)';
    s.webkitBackdropFilter = 'blur(' + p.blur + 'px)';
  } else {
    s.backdropFilter = '';
    s.webkitBackdropFilter = '';
  }
  s.cursor = (el.locked ? 'not-allowed' : '');
}

function buildInner(node, el, opts) {
  opts = opts || {};
  var p = el.props, html = '';
  var ro = opts.export ? '' : ' readonly tabindex="-1"';
  switch (el.type) {
    case 'text':
      html = '<div class="da-content da-edit">' + (p.text || '') + '</div>';
      break;
    case 'button':
      html = '<a class="da-btn da-hover-' + (p.hover || 'lift') + '" href="' + escapeAttr(p.href || '#') + '"' +
        (opts.export ? '' : ' onclick="return false;"') +
        ' target="' + escapeAttr(p.target || '_self') + '" rel="noopener">' +
        '<span class="da-btn-txt da-edit">' + (p.text || '') + '</span></a>';
      break;
    case 'icon':
      html = '<div class="da-content da-edit">' + (p.text || '') + '</div>';
      break;
    case 'image':
      if (p.src) {
        html = '<img src="' + escapeAttr(p.src) + '" alt="' + escapeAttr(p.alt || '') +
          '" style="width:100%;height:100%;object-fit:' + (p.fit || 'cover') + ';display:block;border-radius:inherit">';
      } else if (!opts.export) {
        html = '<div class="da-img-ph">' + svgIcon('image', 24) + '<span>Upload or paste an image URL on the right</span></div>';
      }
      break;
    case 'video':
      if (p.src) {
        html = '<iframe src="' + escapeAttr(p.src) + '" allowfullscreen frameborder="0" ' +
          'style="width:100%;height:100%;border:0;display:block;border-radius:inherit' + (opts.export ? '' : ';pointer-events:none') + '"></iframe>';
      } else if (!opts.export) {
        html = '<div class="da-img-ph">' + svgIcon('video', 24) + '<span>Paste a video embed URL on the right</span></div>';
      }
      break;
    case 'input':
      html = '<input class="da-input" type="' + escapeAttr(p.inputType || 'text') + '" placeholder="' +
        escapeAttr(p.placeholder || '') + '"' + ro + '>';
      break;
    case 'nav':
      var links = String(p.links || '').split(/[,，]/).filter(function (s) { return s.trim(); });
      html = '<div style="display:flex;align-items:center;justify-content:space-between;width:100%">' +
        '<span style="font-weight:700;font-size:19px;color:' + escapeAttr(p.brandColor || '#111827') + '">' +
        escapeText(p.brand || '') + '</span>' +
        '<div style="display:flex;align-items:center;gap:26px">' +
        links.map(function (l) {
          return '<a href="#"' + (opts.export ? '' : ' onclick="return false;"') + ' style="color:' + escapeAttr(p.linkColor || '#4b5563') +
            ';text-decoration:none;font-size:' + (p.fontSize || 14) + 'px">' + escapeText(l.trim()) + '</a>';
        }).join('') + '</div></div>';
      break;
    case 'divider':
      html = '';
      break;
    case 'carousel':
      var CAR_PALETTE = ['#2d5f3f', '#c2477a', '#23282b', '#3b6ea5', '#8a5a2b'];
      var slides = String(p.slides || '').split('\n').filter(function (line, i) {
        return i < 6 && String(line).trim() !== '';
      });
      if (!slides.length) slides = ['Slide one'];
      html = '<div class="da-carousel"><div class="da-carousel-track">' +
        slides.map(function (s, i) {
          return '<div class="da-slide" style="background:' + CAR_PALETTE[i % CAR_PALETTE.length] + '">' +
            escapeText(String(s).trim()) + '</div>';
        }).join('') + '</div><div class="da-carousel-dots">' +
        slides.map(function (s, i) {
          return '<button class="da-dot' + (i === 0 ? ' on' : '') + '" type="button" data-index="' + i +
            '" aria-label="slide ' + (i + 1) + '"></button>';
        }).join('') + '</div></div>';
      break;
    case 'table':
      var rows = String(p.rows || '').split('\n').filter(function (l) { return String(l).trim() !== ''; });
      if (!rows.length) rows = ['Item|Qty'];
      html = '<table class="da-table">' + rows.map(function (line, i) {
        var cells = String(line).split('|');
        var tag = i === 0 ? 'th' : 'td';
        return '<tr>' + cells.map(function (c) {
          return '<' + tag + '>' + escapeText(String(c).trim()) + '</' + tag + '>';
        }).join('') + '</tr>';
      }).join('') + '</table>';
      break;
    case 'progress':
      var pv = clamp(Math.round(Number(p.value) || 0), 0, 100);
      html = '<div class="da-progress"><div class="da-progress-track"><div class="da-progress-bar" style="width:' + pv +
        '%;background:' + (p.barColor || '#2d5f3f') + '"></div></div><div class="da-progress-num">' + (p.note ? escapeText(p.note) + ' ' : '') + pv + '%</div></div>';
      break;
    case 'badge':
      html = '<span class="da-badge" style="background:' + (p.badgeBg || '#e7f7f0') + ';color:' + (p.badgeColor || '#2d5f3f') + '">' + escapeText(p.text || '') + '</span>';
      break;
    case 'alert':
      var at = ['info', 'ok', 'warn', 'danger'].indexOf(p.alertType) >= 0 ? p.alertType : 'info';
      html = '<div class="da-alert da-alert--' + at + '">' + svgIcon('alert', 16) +
        '<span class="da-edit">' + escapeText(p.text || '') + '</span></div>';
      break;
    case 'stat':
      html = '<div class="da-stat"><div class="da-stat-num" style="color:' + escapeAttr(p.color || '#111827') + '">' +
        escapeText(p.value == null ? '' : String(p.value)) +
        (p.unit ? '<span class="da-stat-unit">' + escapeText(p.unit) + '</span>' : '') + '</div>' +
        '<div class="da-stat-label" style="color:' + escapeAttr(p.statLabelColor || '#6b7280') + '">' +
        escapeText(p.label || '') + '</div></div>';
      break;
    case 'quote':
      html = '<blockquote class="da-quote" style="border-left-color:' + escapeAttr(p.quoteColor || '#d8dee6') + '">' +
        '<p class="da-edit">' + escapeText(p.text || '') + '</p>' +
        (p.author ? '<cite>— ' + escapeText(p.author) + '</cite>' : '') + '</blockquote>';
      break;
    case 'list':
      var items = String(p.items || '').split('\n').filter(function (s) { return String(s).trim() !== ''; });
      if (!items.length) items = ['First thing'];
      var tag = p.ordered ? 'ol' : 'ul';
      html = '<' + tag + ' class="da-list">' + items.map(function (s) {
        return '<li>' + escapeText(String(s).trim()) + '</li>';
      }).join('') + '</' + tag + '>';
      break;
    case 'html':
      html = '<div style="width:100%' + (opts.export ? '' : ';pointer-events:none') + '">' + (p.code || '') + '</div>';
      break;
    default:
      /* v6.0.0: rendering for the new modules is delegated to js/v6-modules.js */
      if (window.V6 && V6.build && V6.build[el.type]) {
        V6.build[el.type](node, el, opts);
        return;
      }
      html = '';
  }
  node.innerHTML = html;
}

function applyAnim(node, el) {
  var a = el.anim || defaultAnim();
  node.classList.remove('da-in', 'da-clicked');
  if (!a.type || a.type === 'none') {
    node.removeAttribute('data-trigger');
    node.style.removeProperty('--da-name');
    node.style.removeProperty('--da-dur');
    node.style.removeProperty('--da-delay');
    node.style.removeProperty('--da-ease');
    node.style.removeProperty('--da-iter');
    return;
  }
  node.setAttribute('data-trigger', a.trigger || 'load');
  node.style.setProperty('--da-name', animDef(a.type).name);
  node.style.setProperty('--da-dur', (a.duration || 700) + 'ms');
  node.style.setProperty('--da-delay', (a.delay || 0) + 'ms');
  node.style.setProperty('--da-ease', easeCss(a.ease));
  node.style.setProperty('--da-iter', a.loop ? 'infinite' : '1');
}

function renderElement(el, opts) {
  var node = document.createElement('div');
  node.className = 'da-el da-el--' + el.type;
  node.setAttribute('data-id', el.id);
  if (el.locked) node.setAttribute('data-locked', '1');
  if (el.hidden) node.setAttribute('data-hidden', '1');
  applyStyles(node, el);
  buildInner(node, el, opts || {});
  applyAnim(node, el);
  return node;
}

function renderPage() {
  var page = $('#page'), p = state.project.page;
  page.innerHTML = '';
  page.style.width = p.width + 'px';
  page.style.height = pageHeight() + 'px';
  page.style.background = pageBg(p);
  page.style.fontFamily = FONTS[p.font || 'system'] || FONTS.system;
  page.style.padding = '0';
  page.style.setProperty('--da-accent', pageAccent());
  page.setAttribute('data-theme-id', p.theme || themeDef().id);
  page.classList.toggle('da-grid', !!state.grid);

  state.project.elements.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); })
    .forEach(function (el) { page.appendChild(renderElement(el)); });

  page.appendChild(buildOverlay());
  applyZoom();
  updateSelectionUI();
  updateEmptyTip();
  updateStatus();
}

function refreshElement(el) {
  var node = pageNode(el.id);
  if (!node) { renderPage(); return; }
  applyStyles(node, el);
  if (state.editingId !== el.id) buildInner(node, el);
  applyAnim(node, el);
  updateSelectionUI();
  updateEmptyTip();
}

function buildOverlay() {
  var ov = document.createElement('div');
  ov.className = 'overlay';
  ov.id = 'overlay';
  var dirs = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  ov.innerHTML = '<div class="sel-box" id="selBox"></div>' +
    dirs.map(function (d) { return '<div class="sel-handle" data-dir="' + d + '"></div>'; }).join('') +
    '<div class="guide gx" id="guideX"></div><div class="guide gy" id="guideY"></div>' +
    '<div class="size-tag" id="sizeTag"></div>';
  return ov;
}

function updateSelectionUI() {
  var box = $('#selBox'), tag = $('#sizeTag');
  var handles = $$('.sel-handle');
  var el = findEl(state.selectedId);
  if (!el || state.previewing) {
    if (box) box.style.display = 'none';
    if (tag) tag.style.display = 'none';
    handles.forEach(function (h) { h.style.display = 'none'; });
    return;
  }
  if (box) {
    box.style.display = 'block';
    box.style.left = el.x + 'px';
    box.style.top = el.y + 'px';
    box.style.width = el.w + 'px';
    box.style.height = el.h + 'px';
  }
  var pts = {
    nw: [el.x, el.y], n: [el.x + el.w / 2, el.y], ne: [el.x + el.w, el.y],
    e: [el.x + el.w, el.y + el.h / 2], se: [el.x + el.w, el.y + el.h],
    s: [el.x + el.w / 2, el.y + el.h], sw: [el.x, el.y + el.h], w: [el.x, el.y + el.h / 2]
  };
  handles.forEach(function (h) {
    var d = h.dataset.dir, pt = pts[d];
    h.style.display = (el.locked || el.hidden) ? 'none' : 'block';
    h.style.left = pt[0] + 'px';
    h.style.top = pt[1] + 'px';
  });
}

function applyZoom() {
  var p = state.project.page;
  var page = $('#page'), holder = $('#canvasHolder');
  page.style.transform = 'scale(' + state.zoom + ')';
  holder.style.width = Math.round(p.width * state.zoom) + 'px';
  holder.style.height = Math.round(pageHeight() * state.zoom) + 'px';
  var zv = $('#zoomVal'); if (zv) zv.textContent = Math.round(state.zoom * 100) + '%';
}

function updateEmptyTip() {
  var tip = $('#emptyTip');
  if (!tip) return;
  tip.style.display = (state.project.elements.length === 0 && !state.previewing) ? 'block' : 'none';
}

function updateStatus(msg) {
  var n = state.project.elements.length;
  var mid = $('#statusMid'); if (mid) mid.textContent = n + ' elements';
  var left = $('#statusLeft');
  if (left) {
    if (msg) left.textContent = msg;
    else {
      var el = findEl(state.selectedId);
      left.textContent = el ? ('Selected: ' + (TYPE_META[el.type] ? TYPE_META[el.type].name : el.type) + ' · Drag to move, double-click to edit text, arrow keys to nudge') : 'Tip: drag modules from the left, double-click text to edit';
    }
  }
}
function flashSave() {
  var s = $('#statusSave');
  if (!s) return;
  s.textContent = 'Saving…';
  s.classList.add('pending');
  clearTimeout(flashSave._t);
  flashSave._t = setTimeout(function () {
    s.classList.remove('pending');
    s.textContent = savedTimeText();
  }, 420);
}
/* Show the last local save time in the status bar so the freshness of the draft is obvious */
function savedTimeText() {
  var t = Number(LS.get('douya_saved_at') || 0);
  if (!t) return 'Auto-saved';
  var d = new Date(t);
  var p = function (n) { return (n < 10 ? '0' : '') + n; };
  return 'Auto-saved ' + p(d.getHours()) + ':' + p(d.getMinutes());
}

/* ---------- local storage (safe under file:// too) ---------- */
var LS = {
  get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
};

/* ---------- save / load ---------- */
var doSave = debounce(function () {
  if (!state.ready) return;
  if (LS.set(APP_KEY, JSON.stringify(state.project))) {
    LS.set('douya_saved_at', String(Date.now()));
    flashSave();
  } else toast('Local storage unavailable; use Save project to back up');
}, 260);
function save() { doSave(); }

function loadProject() {
  try {
    var raw = LS.get(APP_KEY);
    if (raw) {
      var p = JSON.parse(raw);
      if (p && p.elements && p.page) return migrate(p);
    }
  } catch (e) { }
  return newProject('My page');
}
function migrate(p) {
  if (!p.page.width) p.page.width = 1200;
  if (!p.page.minHeight) p.page.minHeight = 900;
  if (!p.page.font) p.page.font = 'system';
  if (!p.page.theme) p.page.theme = 'forest';
  if (!p.page.accent) p.page.accent = themeDef(p.page.theme).accent;
  p.elements.forEach(function (el) {
    el.props = Object.assign(baseProps(), el.props || {});
    el.anim = Object.assign(defaultAnim(), el.anim || {});
    if (typeof el.z !== 'number') el.z = 1;
  });
  return p;
}

/* ---------- history ---------- */
function pushHistory(tag) {
  if (!state.ready) return;
  var now = Date.now();
  if (tag && lastHistory.tag === tag && (now - lastHistory.time) < 900) { lastHistory.time = now; return; }
  lastHistory = { tag: tag || null, time: now };
  hist.undo.push({ snap: JSON.stringify(state.project), label: tag || '', t: now });
  if (hist.undo.length > 30) hist.undo.shift();  /* 30 steps is plenty, and long editing sessions stop growing memory */
  hist.redo.length = 0;
  updateHistoryButtons();
}
function updateHistoryButtons() {
  var u = $('#btnUndo'), r = $('#btnRedo');
  if (u) u.disabled = hist.undo.length === 0;
  if (r) r.disabled = hist.redo.length === 0;
  if (window.V6 && V6.onHistoryChange) V6.onHistoryChange();
}
function undo() {
  if (!hist.undo.length) return;
  var cur = hist.undo.pop();
  hist.redo.push({ snap: JSON.stringify(state.project), label: cur.label, t: Date.now() });
  state.project = JSON.parse(cur.snap);
  afterHistory();
  toast('Undone');
}
function redo() {
  if (!hist.redo.length) return;
  var cur = hist.redo.pop();
  hist.undo.push({ snap: JSON.stringify(state.project), label: cur.label, t: Date.now() });
  state.project = JSON.parse(cur.snap);
  afterHistory();
  toast('Redone');
}
function afterHistory() {
  if (state.selectedId && !findEl(state.selectedId)) state.selectedId = null;
  state.editingId = null;
  renderPage();
  buildPanel();
  refreshLayers();
  updateHistoryButtons();
  save();
}

/* ---------- selection ---------- */
function select(id) {
  state.selectedId = id || null;
  state.selectedIds = id ? [id] : [];
  if (window.V6 && V6.clearRings) V6.clearRings();
  updateSelectionUI();
  buildPanel();
  refreshLayers();
  updateStatus();
}

/* ---------- element actions ---------- */
function addElement(type, pageX, pageY) {
  var el = createElement(type, 0, 0);
  var W = state.project.page.width;
  if (pageX == null) {
    var sr = $('#stageScroll').getBoundingClientRect();
    var pr = $('#page').getBoundingClientRect();
    pageX = (sr.left + sr.width / 2 - pr.left) / state.zoom - el.w / 2;
    pageY = (sr.top + Math.max(120, sr.height / 3) - pr.top) / state.zoom - el.h / 2;
  } else {
    pageX -= el.w / 2; pageY -= el.h / 2;
  }
  el.x = clamp(Math.round(pageX), 0, Math.max(0, W - el.w));
  el.y = Math.max(0, Math.round(pageY));
  pushHistory();
  state.project.elements.push(el);
  renderPage(); select(el.id);
  save(); updateHistoryButtons();
  toast('Added: ' + (TYPE_META[type] ? TYPE_META[type].name : type) );
  return el;
}

function deleteElement(id) {
  var el = findEl(id || state.selectedId);
  if (!el) return;
  pushHistory();
  state.project.elements = state.project.elements.filter(function (e) { return e.id !== el.id; });
  state.selectedId = null;
  renderPage(); buildPanel(); refreshLayers(); save(); updateHistoryButtons();
  toast('Deleted');
}

function duplicateElement(id) {
  var el = findEl(id || state.selectedId);
  if (!el) return;
  pushHistory();
  var copy = JSON.parse(JSON.stringify(el));
  copy.id = uid();
  copy.x = clamp(el.x + 24, 0, state.project.page.width - el.w);
  copy.y = el.y + 24;
  copy.z = maxZ() + 1;
  state.project.elements.push(copy);
  renderPage(); select(copy.id); save(); updateHistoryButtons();
  toast('Duplicated');
}

function moveLayer(id, dir) {
  var el = findEl(id || state.selectedId);
  if (!el) return;
  var list = state.project.elements.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); });
  var idx = list.indexOf(el);
  var swap = null;
  if (dir === 'up' && idx < list.length - 1) swap = list[idx + 1];
  if (dir === 'down' && idx > 0) swap = list[idx - 1];
  if (dir === 'top') swap = list[list.length - 1];
  if (dir === 'bottom') swap = list[0];
  if (!swap || swap === el) {
    if (dir === 'top') { pushHistory(); el.z = maxZ() + 1; refreshElement(el); save(); toast('Brought to front'); }
    if (dir === 'bottom') {
      pushHistory();
      var minZ = Math.min.apply(null, state.project.elements.map(function (e) { return e.z || 0; }));
      el.z = minZ - 1; refreshElement(el); save(); toast('Sent to back');
    }
    refreshLayers(); return;
  }
  pushHistory();
  var t = el.z; el.z = swap.z; swap.z = t;
  // re-normalize order after re-layout so equal z values do not stack
  state.project.elements.slice().sort(function (a, b) { return (a.z || 0) - (b.z || 0); })
    .forEach(function (e, i) { e.z = i + 1; });
  renderPage(); refreshLayers(); save();
}

/* ---------- align ---------- */
function alignEl(how) {
  var el = findEl(state.selectedId);
  if (!el) return;
  var W = state.project.page.width;
  pushHistory('align-' + el.id);
  if (how === 'centerX') el.x = Math.round((W - el.w) / 2);
  if (how === 'left') el.x = 0;
  if (how === 'right') el.x = W - el.w;
  if (how === 'centerY') {
    var others = state.project.elements.filter(function (e) { return e.id !== el.id && !e.hidden; });
    var total = others.reduce(function (m, e) { return Math.max(m, e.y + e.h); }, 0);
    el.y = Math.max(0, Math.round((total - el.h) / 2));
  }
  if (how === 'top') el.y = 0;
  if (how === 'bottom') {
    var maxB = 0;
    state.project.elements.forEach(function (e) { if (e.id !== el.id && !e.hidden) maxB = Math.max(maxB, e.y + e.h); });
    el.y = Math.max(0, maxB - el.h);
  }
  refreshElement(el); updateSelectionUI(); save();
}

function fitToContent() {
  var el = findEl(state.selectedId);
  if (!el) return;
  var node = pageNode(el.id);
  if (!node) return;
  var h0 = el.h;
  node.style.height = 'auto';
  var h = node.offsetHeight;
  node.style.height = h0 + 'px';
  if (h > 0) {
    pushHistory();
    el.h = Math.ceil(h);
    refreshElement(el); updateSelectionUI(); save();
    toast('Height fitted to content');
  }
}

/* ---------- drag ---------- */
var drag = null;
var lastTap = { id: null, time: 0 };

function onPagePointerDown(e) {
  if (state.previewing) return;
  if (e.button !== 0) return;
  var handle = e.target.closest ? e.target.closest('.sel-handle') : null;
  if (handle) { e.preventDefault(); startResize(e, handle.dataset.dir); return; }
  var node = e.target.closest ? e.target.closest('.da-el') : null;
  if (node) {
    var el = findEl(node.getAttribute('data-id'));
    if (!el) return;
    var now = Date.now();
    var isDouble = lastTap.id === el.id && (now - lastTap.time) < 400;
    lastTap = { id: el.id, time: isDouble ? 0 : now };
    if (state.selectedId !== el.id) select(el.id);
    if (isDouble) {
      e.preventDefault();
      startEdit(el.id);
      return;
    }
    if (state.editingId === el.id) return;
    if (el.locked) return;
    e.preventDefault();
    startMove(e, el, node);
    return;
  }
  select(null);
}

function snapTargets(el) {
  var W = state.project.page.width;
  var H = state.project.page.minHeight || 900;
  /* Page thirds and the centre line also take part in snapping: common layout anchor points */
  var xs = [0, Math.round(W / 3), W / 2, Math.round(W * 2 / 3), W];
  var ys = [0, Math.round(H / 3), H / 2, Math.round(H * 2 / 3)];
  state.project.elements.forEach(function (o) {
    if (o.id === el.id || o.hidden) return;
    xs.push(o.x, o.x + o.w / 2, o.x + o.w);
    ys.push(o.y, o.y + o.h / 2, o.y + o.h);
  });
  return { xs: xs, ys: ys };
}
function snapAxis(val, size, targets, tol) {
  var edges = [{ off: 0 }, { off: size / 2 }, { off: size }];
  var best = null;
  edges.forEach(function (ed) {
    targets.forEach(function (t) {
      var d = t - (val + ed.off);
      if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) best = { d: d, t: t };
    });
  });
  return best;
}
/* Show a text hint when snapped to the page centre or thirds; otherwise just draw the line */
function guideLabel(axis, pos) {
  var W = state.project.page.width, H = state.project.page.minHeight || 900;
  var mid = axis === 'x' ? W / 2 : H / 2;
  if (Math.abs(pos - mid) < 1) return 'Centre';
  var third = axis === 'x' ? W / 3 : H / 3;
  if (Math.abs(pos - third) < 1.5 || Math.abs(pos - third * 2) < 1.5) return 'Thirds';
  return '';
}
function showGuide(axis, pos) {
  var gx = $('#guideX'), gy = $('#guideY');
  var label = guideLabel(axis, pos);
  if (axis === 'x' && gx) {
    gx.style.display = 'block';
    gx.style.left = pos + 'px';
    gx.setAttribute('data-label', label);
  }
  if (axis === 'y' && gy) {
    gy.style.display = 'block';
    gy.style.top = pos + 'px';
    gy.setAttribute('data-label', label);
  }
}
function hideGuides() {
  var gx = $('#guideX'), gy = $('#guideY');
  if (gx) gx.style.display = 'none';
  if (gy) gy.style.display = 'none';
}
function showSizeTag(el, node) {
  var tag = $('#sizeTag');
  if (!tag) return;
  tag.style.display = 'block';
  tag.textContent = Math.round(el.w) + ' × ' + Math.round(el.h);
  tag.style.left = (el.x + el.w / 2) + 'px';
  tag.style.top = Math.max(0, el.y - 22) + 'px';
  tag.style.transform = 'translateX(-50%)';
}

function startMove(e, el, node) {
  var startX = e.clientX, startY = e.clientY;
  var ox = el.x, oy = el.y;
  var targets = snapTargets(el);
  var tol = 6 / state.zoom;
  var moved = false;
  pushHistory('move-' + el.id);
  node.style.willChange = 'left,top';
  function move(ev) {
    var dx = (ev.clientX - startX) / state.zoom;
    var dy = (ev.clientY - startY) / state.zoom;
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) moved = true;
    var nx = ox + dx, ny = oy + dy;
    hideGuides();
    if (!ev.altKey) {
      var sx = snapAxis(nx, el.w, targets.xs, tol);
      if (sx) { nx += sx.d; showGuide('x', sx.t); }
      var sy = snapAxis(ny, el.h, targets.ys, tol);
      if (sy) { ny += sy.d; showGuide('y', sy.t); }
    }
    var W = state.project.page.width;
    if (state.grid && !ev.altKey) {
      var step = state.gridStep || 8;
      nx = Math.round(nx / step) * step;
      ny = Math.round(ny / step) * step;
    }
    nx = clamp(Math.round(nx), 0, Math.max(0, W - el.w));
    ny = Math.max(0, Math.round(ny));
    el.x = nx; el.y = ny;
    node.style.left = nx + 'px';
    node.style.top = ny + 'px';
    updateSelectionUI();
    showSizeTag(el, node);
    var page = $('#page');
    page.style.height = pageHeight() + 'px';
    applyZoom();
  }
  function up() {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    node.style.willChange = '';
    hideGuides();
    var tag = $('#sizeTag'); if (tag) tag.style.display = 'none';
    if (moved) { save(); updateStatus(); } else { hist.undo.pop(); updateHistoryButtons(); }
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

function startResize(e, dir) {
  var el = findEl(state.selectedId);
  if (!el) return;
  var startX = e.clientX, startY = e.clientY;
  var ox = el.x, oy = el.y, ow = el.w, oh = el.h;
  var node = pageNode(el.id);
  if (!node) return;
  pushHistory('resize-' + el.id);
  function move(ev) {
    var dx = (ev.clientX - startX) / state.zoom;
    var dy = (ev.clientY - startY) / state.zoom;
    var nx = ox, ny = oy, nw = ow, nh = oh;
    if (dir.indexOf('e') >= 0) nw = ow + dx;
    if (dir.indexOf('s') >= 0) nh = oh + dy;
    if (dir.indexOf('w') >= 0) { nw = ow - dx; nx = ox + dx; }
    if (dir.indexOf('n') >= 0) { nh = oh - dy; ny = oy + dy; }
    if (nw < 24) { if (dir.indexOf('w') >= 0) nx = ox + ow - 24; nw = 24; }
    if (nh < 16) { if (dir.indexOf('n') >= 0) ny = oy + oh - 16; nh = 16; }
    if (ev.shiftKey && (dir === 'se' || dir === 'nw' || dir === 'ne' || dir === 'sw')) {
      var ratio = ow / oh;
      if (Math.abs(nw - ow) > Math.abs(nh - oh)) nh = nw / ratio; else nw = nh * ratio;
      if (dir.indexOf('w') >= 0) nx = ox + ow - nw;
      if (dir.indexOf('n') >= 0) ny = oy + oh - nh;
    }
    el.x = Math.round(nx); el.y = Math.max(0, Math.round(ny));
    el.w = Math.round(nw); el.h = Math.round(nh);
    applyStyles(node, el);
    updateSelectionUI();
    showSizeTag(el, node);
    applyZoom();
  }
  function up() {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    var tag = $('#sizeTag'); if (tag) tag.style.display = 'none';
    save();
  }
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

/* ---------- inline text editing ---------- */
function startEdit(id) {
  var el = findEl(id);
  if (!el || state.previewing || el.locked) return;
  if (state.editingId === id) return;
  var node = pageNode(id);
  if (!node) return;
  var target = node.querySelector('.da-edit');
  if (!target) { toast('Edit this module in the panel on the right'); return; }
  state.editingId = id;
  node.classList.add('da-editing');
  target.setAttribute('contenteditable', 'true');
  target.focus();
  try {
    var range = document.createRange();
    range.selectNodeContents(target);
    var sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(range);
  } catch (e) { }
  function finish() {
    target.removeAttribute('contenteditable');
    node.classList.remove('da-editing');
    state.editingId = null;
    var html = sanitizeHTML(target.innerHTML);
    target.innerHTML = html;
    if (html !== el.props.text) {
      pushHistory();
      el.props.text = html;
      refreshElement(el);
      save();
      if (state.selectedId === el.id) buildPanel();
    }
    target.removeEventListener('blur', finish);
  }
  target.addEventListener('blur', finish);
  target.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); target.blur(); }
    else if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); ev.stopPropagation(); document.execCommand('insertLineBreak'); }
  });
}

function sanitizeHTML(html) {
  var ALLOWED = { br: 1, b: 1, strong: 1, i: 1, em: 1, u: 1, s: 1, span: 1, a: 1 };
  var box = document.createElement('div');
  box.innerHTML = html;
  function conv(node) {
    var out = '';
    Array.prototype.forEach.call(node.childNodes, function (n) {
      if (n.nodeType === 3) { out += escapeText(n.nodeValue); return; }
      if (n.nodeType !== 1) return;
      var tag = n.tagName.toLowerCase();
      if (tag === 'br') { out += '<br>'; return; }
      if (tag === 'script' || tag === 'style' || tag === 'iframe' || tag === 'object' || tag === 'link') return;
      if (tag === 'a') {
        var href = n.getAttribute('href') || '';
        var ok = /^(https?:\/\/|mailto:|tel:|#|\/)/i.test(href);
        out += ok ? '<a href="' + escapeAttr(href) + '" target="_blank" rel="noopener">' + conv(n) + '</a>' : conv(n);
        return;
      }
      if (ALLOWED[tag]) { out += '<' + tag + '>' + conv(n) + '</' + tag + '>'; return; }
      out += conv(n);
    });
    return out;
  }
  return conv(box).replace(/\u200B/g, '');
}

/* ---------- toasts ---------- */
function toast(msg) {
  var wrap = $('.toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.className = 'toast-wrap';
    document.body.appendChild(wrap);
  }
  var t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  wrap.appendChild(t);
  setTimeout(function () {
    t.style.transition = 'opacity .25s, transform .25s';
    t.style.opacity = '0';
    t.style.transform = 'translateY(6px)';
    setTimeout(function () { t.remove(); }, 260);
  }, 1500);
}