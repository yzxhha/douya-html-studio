/* ===================================================================
   Douya HTML Studio · v6.0.0 — 15 new modules
   chart / code block / tabs / accordion / countdown / testimonial / pricing table /
   team / steps / form / QR code / timeline / footer / back to top / icon library
   All of it is dependency-free, and the export is still a single HTML file.
   =================================================================== */
'use strict';

var V6 = (window.V6 = window.V6 || {});

/* Extra icons (shared by the icon-library module and toolbar buttons; 80+ in total) */
V6.icons = {
  home: '<path d="M4 11.2 12 4l8 7.2"/><path d="M6.5 10.4V19h11v-8.6"/><path d="M10 19v-4.6h4V19"/>',
  user: '<circle cx="12" cy="8.6" r="3.6"/><path d="M5.5 19.4c.9-3.3 3.4-5 6.5-5s5.6 1.7 6.5 5"/>',
  users: '<circle cx="9.2" cy="9" r="3"/><path d="M3.6 18.6c.7-2.8 2.9-4.2 5.6-4.2s4.9 1.4 5.6 4.2"/><path d="M15.6 6.4a2.8 2.8 0 0 1 0 5.4"/><path d="M17.4 14.6c1.7.5 2.9 1.8 3.3 3.8"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  phone: '<path d="M7.4 4.6h3l1.2 3.4-2 1.4a10 10 0 0 0 5 5l1.4-2 3.4 1.2v3a1.6 1.6 0 0 1-1.8 1.6C11.6 17.8 6.2 12.4 5.8 6.4A1.6 1.6 0 0 1 7.4 4.6z"/>',
  mapPin: '<path d="M12 21s6-6.1 6-11a6 6 0 1 0-12 0c0 4.9 6 11 6 11z"/><circle cx="12" cy="10" r="2.4"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.6V12l3 1.8"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14" rx="2"/><path d="M4 9.5h16M8.5 3.5v4M15.5 3.5v4"/>',
  check: '<path d="M5 12.6 9.6 17 19 7.4"/>',
  checkCircle: '<circle cx="12" cy="12" r="8"/><path d="M8.4 12.2 11 14.8l4.6-5"/>',
  star: '<path d="M12 4.4l2.3 4.8 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2L4.5 9.9l5.2-.7z"/>',
  heart: '<path d="M12 19.4c-1.4-1.2-7-5.3-7-9.2A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.6c0 3.9-5.6 8-7 9.2z"/>',
  bookmark: '<path d="M6.5 4.5h11v15l-5.5-4-5.5 4z"/>',
  download: '<path d="M12 4v10M8 10.4l4 4 4-4M5 19h14"/>',
  upload: '<path d="M12 15V5M8 8.6l4-4 4 4M5 19h14"/>',
  share: '<circle cx="17.5" cy="6" r="2.4"/><circle cx="6.5" cy="12" r="2.4"/><circle cx="17.5" cy="18" r="2.4"/><path d="M8.7 10.9 15.3 7.1M8.7 13.1l6.6 3.8"/>',
  link: '<path d="M9.6 14.4 14.4 9.6"/><path d="M11 7.6 12.8 5.8a3.7 3.7 0 0 1 5.2 5.2L16.2 12.8"/><path d="M12.8 16.2 11 18a3.7 3.7 0 0 1-5.2-5.2L7.6 11"/>',
  settings: '<circle cx="12" cy="12" r="2.8"/><path d="M19 12a7 7 0 0 0-.2-1.2l1.4-1.1-1.7-2.9-1.7.7a6.8 6.8 0 0 0-2.1-1.2L14.5 4h-3.4l-.2 1.5a6.8 6.8 0 0 0-2.1 1.2l-1.7-.7-1.7 2.9 1.4 1.1a7 7 0 0 0 0 2.4L5.4 13.5l1.7 2.9 1.7-.7c.6.5 1.3 1 2.1 1.2l.2 1.5h3.4l.2-1.5c.8-.3 1.5-.7 2.1-1.2l1.7.7 1.7-2.9-1.4-1.1c.2-.4.2-.8.2-1.2z"/>',
  sliders: '<path d="M4 8h10M18 8h2M4 16h4M12 16h8"/><circle cx="16" cy="8" r="2"/><circle cx="10" cy="16" r="2"/>',
  filter: '<path d="M4 6h16l-6 7v6l-4-2v-4z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  more: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  arrowUp: '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/>',
  arrowDown: '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
  arrowLeft: '<path d="M19 12H5M10.5 6.5 5 12l5.5 5.5"/>',
  arrowRight: '<path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/>',
  chevronDown: '<path d="M6.5 9.5 12 15l5.5-5.5"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4l-8 8"/><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
  globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path d="M12 4c2.2 2.2 3.3 5 3.3 8s-1.1 5.8-3.3 8c-2.2-2.2-3.3-5-3.3-8S9.8 6.2 12 4z"/>',
  cloud: '<path d="M7.5 18.5a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.4 1.3 3.3 3.3 0 0 1-.4 6.7z"/>',
  wifi: '<path d="M4.5 9.5a11 11 0 0 1 15 0M7.5 13a6.6 6.6 0 0 1 9 0M10.4 16.4a2.4 2.4 0 0 1 3.2 0"/><circle cx="12" cy="19" r=".8"/>',
  database: '<ellipse cx="12" cy="6.5" rx="6.5" ry="2.5"/><path d="M5.5 6.5v11c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5v-11"/><path d="M5.5 12c0 1.4 2.9 2.5 6.5 2.5s6.5-1.1 6.5-2.5"/>',
  server: '<rect x="4" y="4.5" width="16" height="6" rx="1.5"/><rect x="4" y="13.5" width="16" height="6" rx="1.5"/><path d="M8 7.5h.1M8 16.5h.1"/>',
  terminal: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M7 9.5 9.5 12 7 14.5M11.5 15h5"/>',
  cpu: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3.5v3M14 3.5v3M10 17.5v3M14 17.5v3M3.5 10h3M3.5 14h3M17.5 10h3M17.5 14h3"/>',
  zap: '<path d="M13.5 3.5 6 13.5h5l-1.5 7 8-10.5h-5z"/>',
  award: '<circle cx="12" cy="9" r="4.4"/><path d="M9 13.2 7.5 20l4.5-2.4L16.5 20 15 13.2"/>',
  gift: '<rect x="4" y="10.5" width="16" height="9.5" rx="1.5"/><path d="M3.5 7h17v3.5h-17zM12 7v13"/><path d="M12 7c-1.2-2.6-3-3.4-4.2-2.6C6.6 5.2 7.6 7 12 7c4.4 0 5.4-1.8 4.2-2.6C15 3.6 13.2 4.4 12 7z"/>',
  fire: '<path d="M12 3.8c3.4 3.4 5.4 5.9 5.4 8.7a5.4 5.4 0 0 1-10.8 0c0-1.4.6-2.6 1.6-3.9.6 1.3 1.4 2 2.3 2.1-.4-2.4.2-4.3 1.5-6.9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"/>',
  moon: '<path d="M20 14.6A8.6 8.6 0 1 1 9.4 4a6.8 6.8 0 0 0 10.6 10.6z"/>',
  coffee: '<path d="M5 8h10v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z"/><path d="M15 9.5h1.8a2.2 2.2 0 0 1 0 4.4H15"/><path d="M4 20.5h13"/>',
  book: '<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v16H6.5A1.5 1.5 0 0 0 5 21.5z"/><path d="M5 18.5A1.5 1.5 0 0 1 6.5 17H19"/>',
  camera: '<path d="M4 8.5h3l1.4-2h7.2l1.4 2h3v10H4z"/><circle cx="12" cy="13" r="3"/>',
  play: '<circle cx="12" cy="12" r="8"/><path d="M10.4 8.8 15.4 12l-5 3.2z"/>',
  music: '<circle cx="7.5" cy="17" r="2.2"/><circle cx="17" cy="15.5" r="2.2"/><path d="M9.7 17V7.2l9.5-1.6v9.9"/>',
  message: '<path d="M4.5 6.5A1.5 1.5 0 0 1 6 5h12a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 18 17h-6l-4.5 3.4V17H6a1.5 1.5 0 0 1-1.5-1.5z"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2H5z"/><path d="M10 19.5a2 2 0 0 0 4 0"/>',
  tag: '<path d="M11.5 4.5H20v8.5l-7 7-8.5-8.5z"/><circle cx="16" cy="8" r="1.2"/>',
  cart: '<path d="M4 5h2.4l2 9.5h9.2L20 8H6.8"/><circle cx="9.5" cy="18.5" r="1.4"/><circle cx="17" cy="18.5" r="1.4"/>',
  cardPay: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10.5h17M7 14.5h3"/>',
  shield: '<path d="M12 3.8 19 6v5.4c0 4-3 6.9-7 8.8-4-1.9-7-4.8-7-8.8V6z"/><path d="M9 11.8 11.4 14l3.6-4"/>',
  key: '<circle cx="8" cy="12" r="3.4"/><path d="M11.4 12H20M17 12v3M14.5 12v2.5"/>',
  grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>',
  file: '<path d="M6.5 4h7l4 4v12h-11z"/><path d="M13.5 4v4h4"/>',
  clipboard: '<rect x="6" y="5" width="12" height="15" rx="2"/><path d="M9.5 5V3.8h5V5"/><path d="M9 10h6M9 13.5h6M9 17h3.5"/>',
  flag: '<path d="M6 20V4h9l-1 3 1 3H6"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".9"/>',
  compass: '<circle cx="12" cy="12" r="8"/><path d="M14.8 9.2 13 14.8 9.2 16.6 11 11z"/>',
  eye2: '<path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  layers: '<path d="M12 4 4 8.5l8 4.5 8-4.5z"/><path d="M4 12.5 12 17l8-4.5"/><path d="M4 16.5 12 21l8-4.5"/>',
  chart: '<path d="M4 19V5M4 19h16"/><rect x="7" y="12" width="3" height="5"/><rect x="12" height="8" y="9" width="3"/><rect x="17" y="6" width="3" height="11"/>',
  codeIcon: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4"/>',
  quoteMark: '<path d="M9.5 7.5C6.5 8.6 5 11 5 14c0 2 .9 3.2 2.4 3.2 1.4 0 2.4-1 2.4-2.4 0-1.3-.9-2.3-2.2-2.3"/><path d="M18.5 7.5C15.5 8.6 14 11 14 14c0 2 .9 3.2 2.4 3.2 1.4 0 2.4-1 2.4-2.4 0-1.3-.9-2.3-2.2-2.3"/>',
  qrIcon: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM19 14h1v3M14 19h3v1"/>',
  steps: '<path d="M5 20V9h4V4h5v7h5v9z"/>',
  pricing: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M8 9.5h.1M12 9.5h.1M16 9.5h.1M8 14.5h.1M12 14.5h.1M16 14.5h.1"/>',
  form: '<rect x="4" y="4.5" width="16" height="15" rx="2"/><path d="M7 8.5h7M7 12h10M7 15.5h5"/>',
  team: '<circle cx="8.5" cy="9" r="2.6"/><circle cx="15.5" cy="9" r="2.6"/><path d="M3.8 18c.5-2.3 2.4-3.6 4.7-3.6s4.2 1.3 4.7 3.6"/><path d="M15.5 14.4c2.3 0 4.2 1.3 4.7 3.6"/>',
  timeline: '<path d="M6 4v16"/><circle cx="6" cy="8" r="1.6"/><circle cx="6" cy="16" r="1.6"/><path d="M10 8h9M10 16h6"/>',
  footerIcon: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><path d="M3.5 14.5h17"/>'
};
/* Icons are merged after core.js defines its own; this file only supplies data */

/* Labels shown in the icon picker (icons without a label fall back to their key) */
V6.iconNames = {
  home: 'Home', user: 'User', users: 'Team', mail: 'Mail', phone: 'Tel', mapPin: 'Location', clock: 'Clock',
  calendar: 'Calendar', check: 'Check', checkCircle: 'Finish', star: 'Star', heart: 'Like', bookmark: 'Bookmark',
  download: 'Download', upload: 'Upload', share: 'Share', link: 'Link', settings: 'Settings', sliders: 'Sliders',
  filter: 'Filter', menu: 'Menu', more: 'More', plus: 'Plus', minus: 'Minus', arrowUp: 'Arrow up',
  arrowDown: 'Arrow down', arrowLeft: 'Arrow left', arrowRight: 'Arrow right', chevronDown: 'Expand', external: 'External link',
  globe: 'Globe', cloud: 'Cloud', wifi: 'Wireless', database: 'Database', server: 'Server', terminal: 'Terminal',
  cpu: 'Chip', zap: 'Bolt', award: 'Medal', gift: 'Gift', fire: 'Trending', sun: 'Sun', moon: 'Moon',
  coffee: 'Coffee', book: 'Book', camera: 'Camera', play: 'Play', music: 'Music', message: 'Message', bell: 'Bell',
  tag: 'Badge', cart: 'Cart', cardPay: 'Payment', shield: 'Shield', key: 'Key', grid: 'Grid', file: 'File',
  clipboard: 'List', flag: 'Flag', target: 'Target', compass: 'Compass', eye2: 'Eye', layers: 'Layers',
  chart: 'Chart', codeIcon: 'Code', quoteMark: 'Quote', qrIcon: 'QR code', steps: 'Steps', pricing: 'Pricing',
  form: 'Form', team: 'Members', timeline: 'Timeline', footerIcon: 'Footer', sprout: 'Sprout', rocket: 'Rocket',
  search: 'Search', theme: 'Theme', palette: 'Palette', alert: 'Hint', stat: 'Data', quote: 'Quote', list: 'List'
};

/* Runtime styles */
V6.css = [
  '.da-chart{position:relative;width:100%;height:100%;overflow:hidden;border-radius:inherit}',
  '.da-chart svg{width:100%;height:100%;display:block;overflow:visible}',
  '.da-chart-txt{font-size:10px;fill:#6b7280}',
  '.da-code{position:relative;width:100%;height:100%;border-radius:inherit;overflow:hidden}',
  '.da-code pre{margin:0;padding:16px 16px 18px;height:100%;box-sizing:border-box;overflow:auto;white-space:pre-wrap;word-break:break-word;font-family:ui-monospace,SFMono-Regular,Consolas,"Courier New",monospace;font-size:13px;line-height:1.7}',
  '.da-code-lang{position:absolute;right:0;top:0;padding:3px 8px;font-size:10px;border-bottom-left-radius:6px;opacity:.65;background:rgba(255,255,255,.08)}',
  '.da-code-copy{position:absolute;right:8px;bottom:8px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:inherit;font:inherit;font-size:11px;padding:3px 8px;border-radius:6px;cursor:pointer}',
  '.da-code-copy:hover{background:rgba(255,255,255,.18)}',
  '.da-tabs{width:100%;height:100%;display:flex;flex-direction:column;gap:8px}',
  '.da-tabs-nav{display:flex;gap:4px;flex-wrap:wrap;border-bottom:1px solid #e6e9ee}',
  '.da-tab-btn{border:0;background:none;padding:8px 14px;font:inherit;font-size:14px;color:#6b7280;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}',
  '.da-tab-btn.on{color:var(--da-accent,#2d5f3f);border-bottom-color:var(--da-accent,#2d5f3f);font-weight:600}',
  '.da-tabs-body{flex:1;min-height:0;overflow:auto;font-size:15px;line-height:1.75;color:inherit}',
  '.da-pane{display:none}.da-pane.on{display:block}',
  '.da-acc{width:100%;height:100%;overflow:auto}',
  '.da-acc details{border:1px solid #e6e9ee;border-radius:10px;margin-bottom:8px;background:#fff;overflow:hidden}',
  '.da-acc summary{cursor:pointer;font-weight:600;font-size:15px;padding:11px 14px;list-style:none}',
  '.da-acc summary::-webkit-details-marker{display:none}',
  '.da-acc summary:before{content:"+";float:right;color:#9aa4b2;font-weight:400}',
  '.da-acc details[open] summary:before{content:"−"}',
  '.da-acc .da-acc-body{padding:0 14px 12px;font-size:14px;line-height:1.75;color:#4b5563}',
  '.da-count{display:flex;align-items:center;justify-content:center;gap:10px;height:100%;flex-wrap:wrap}',
  '.da-count-label{font-size:14px;color:#6b7280}',
  '.da-count-box{min-width:62px;padding:8px 10px;border-radius:10px;background:#111827;color:#fff;text-align:center}',
  '.da-count-num{font-size:26px;font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums}',
  '.da-count-unit{font-size:10px;opacity:.72;letter-spacing:.04em}',
  '.da-review{display:flex;gap:12px;height:100%;box-sizing:border-box;padding:16px;background:#fff;border:1px solid #eef1f5;border-radius:14px}',
  '.da-review-ava{width:44px;height:44px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:17px}',
  '.da-review-body{min-width:0}',
  '.da-review-stars{color:#f59e0b;font-size:13px;letter-spacing:2px;line-height:1}',
  '.da-review-text{margin:6px 0 4px;font-size:15px;line-height:1.7}',
  '.da-review-who{font-size:12px;color:#6b7280}',
  '.da-pricing{display:flex;gap:12px;height:100%;align-items:stretch}',
  '.da-tier{flex:1;display:flex;flex-direction:column;gap:6px;padding:16px;background:#fff;border:1px solid #e6e9ee;border-radius:14px;box-sizing:border-box}',
  '.da-tier.on{border-color:var(--da-accent,#2d5f3f);box-shadow:0 12px 30px rgba(16,24,40,.10)}',
  '.da-tier-name{font-size:13px;color:#6b7280}',
  '.da-tier-price{font-size:26px;font-weight:800;line-height:1.2}',
  '.da-tier-price span{font-size:12px;font-weight:400;color:#6b7280;margin-left:4px}',
  '.da-tier ul{margin:4px 0 0;padding-left:18px;font-size:13px;color:#4b5563;line-height:1.9}',
  '.da-tier-flag{align-self:flex-start;font-size:10px;padding:2px 8px;border-radius:999px;background:var(--da-accent,#2d5f3f);color:#fff}',
  '.da-team{display:flex;gap:12px;height:100%;flex-wrap:wrap;align-items:flex-start}',
  '.da-member{flex:1;min-width:110px;text-align:center;padding:10px 6px}',
  '.da-member-ava{width:54px;height:54px;margin:0 auto 8px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:18px}',
  '.da-member-name{font-size:14px;font-weight:600}',
  '.da-member-role{font-size:12px;color:#6b7280;margin-top:2px}',
  '.da-steps{display:flex;gap:14px;align-items:flex-start;height:100%}',
  '.da-step{flex:1;position:relative;padding-top:32px;min-width:0}',
  '.da-step-num{position:absolute;left:0;top:0;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;background:var(--da-accent,#2d5f3f);color:#fff}',
  '.da-step:after{content:"";position:absolute;left:30px;right:-14px;top:12px;height:1px;background:#e6e9ee}',
  '.da-step:last-child:after{display:none}',
  '.da-step-t{font-size:14px;line-height:1.6;color:#374151}',
  '.da-form{width:100%;height:100%;display:flex;flex-direction:column;gap:9px;overflow:auto}',
  '.da-form-field{min-width:0}',
  '.da-form-field label{display:block;font-size:12px;color:#6b7280;margin-bottom:4px}',
  '.da-form-field input,.da-form-field textarea{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid #dfe3e9;border-radius:8px;font:inherit;font-size:14px;background:#fff;color:inherit;outline:none}',
  '.da-form-field textarea{min-height:64px;resize:vertical}',
  '.da-form-submit{align-self:flex-start;border:0;border-radius:8px;padding:9px 18px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;background:var(--da-accent,#2d5f3f);color:#fff}',
  '.da-form-note{font-size:12px;color:#9aa4b2}',
  '.da-qr{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:#fff;border-radius:inherit;padding:6px;box-sizing:border-box}',
  '.da-qr svg{width:auto;height:100%;max-width:100%;display:block}',
  '.da-qr-cap{font-size:11px;color:#6b7280;line-height:1}',
  '.da-timeline{height:100%;display:flex;flex-direction:column}',
  '.da-tl-item{display:flex;gap:10px;position:relative;padding-bottom:12px}',
  '.da-tl-item:last-child{padding-bottom:0}',
  '.da-tl-item:before{content:"";position:absolute;left:5px;top:13px;bottom:0;width:2px;background:#e6e9ee}',
  '.da-tl-item:last-child:before{display:none}',
  '.da-tl-dot{width:12px;height:12px;border-radius:50%;flex:none;margin-top:4px;background:var(--da-accent,#2d5f3f);position:relative;z-index:1}',
  '.da-tl-year{font-size:13px;font-weight:700;color:var(--da-accent,#2d5f3f)}',
  '.da-tl-text{font-size:14px;color:#374151;line-height:1.6}',
  '.da-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;height:100%;padding:0 20px;box-sizing:border-box;flex-wrap:wrap}',
  '.da-footer-brand{font-weight:700;font-size:15px}',
  '.da-footer-links{display:flex;gap:16px;font-size:13px}',
  '.da-footer-links a{color:#6b7280;text-decoration:none}',
  '.da-footer-copy{font-size:12px;color:#9aa4b2}',
  '.da-totop{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;height:100%;border:0;border-radius:inherit;background:var(--da-accent,#2d5f3f);color:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none}',
  '.da-totop:hover{filter:brightness(1.06)}',
  '.da-iconlib{display:flex;align-items:center;justify-content:center;width:100%;height:100%}',
  '.da-iconlib svg{width:100%;height:100%;stroke-width:1.4}'
].join('\n');

/* Module list */
V6.modules = [
  { type: 'chart', icon: 'chart', name: 'Chart', cat: 'data' },
  { type: 'code', icon: 'codeIcon', name: 'Code block', cat: 'content' },
  { type: 'tabs', icon: 'layers', name: 'Tabs', cat: 'interactive' },
  { type: 'accordion', icon: 'list', name: 'Accordion', cat: 'interactive' },
  { type: 'countdown', icon: 'clock', name: 'Countdown', cat: 'interactive' },
  { type: 'review', icon: 'star', name: 'Testimonial', cat: 'content' },
  { type: 'pricing', icon: 'pricing', name: 'Pricing table', cat: 'data' },
  { type: 'team', icon: 'team', name: 'Team', cat: 'content' },
  { type: 'steps', icon: 'steps', name: 'Steps', cat: 'content' },
  { type: 'form', icon: 'form', name: 'Form', cat: 'interactive' },
  { type: 'qr', icon: 'qrIcon', name: 'QR code', cat: 'content' },
  { type: 'timeline', icon: 'timeline', name: 'Timeline', cat: 'content' },
  { type: 'footer', icon: 'footerIcon', name: 'Footer', cat: 'layout' },
  { type: 'totop', icon: 'arrowUp', name: 'Back to top', cat: 'layout' },
  { type: 'iconlib', icon: 'grid', name: 'Icon library', cat: 'content' }
];

/* Default size and props for each type */
V6.create = {
  chart: function (p, accent) {
    p.chartType = 'bar';
    p.chartData = 'January,12\nFebruary,20\nMarch,16\nApril,26';
    p.chartColor = accent || '#2d5f3f';
    p.chartBg = '#ffffff';
    return { size: { w: 560, h: 300 }, props: p };
  },
  code: function (p) {
    p.code = 'npm install -g douya\n# or just double-click Setup.exe';
    p.lang = 'bash';
    p.codeBg = '#0f172a';
    p.codeColor = '#e2e8f0';
    p.radius = 12;
    return { size: { w: 560, h: 180 }, props: p };
  },
  tabs: function (p) {
    p.tabs = 'Features::Drag to lay out, double-click to edit the text.\nDownload::Windows and Android builds are in Releases.\nLicense::MIT, free for personal and commercial use.';
    p.tabActive = 0;
    return { size: { w: 640, h: 260 }, props: p };
  },
  accordion: function (p) {
    p.items = 'How do I export?::Click Export page in the top right and you get a .html file that opens with a double-click.\nCan I use it commercially?::Yes — MIT licensed, use it however you like.\nDoes it need internet?::No, everything runs offline.';
    return { size: { w: 640, h: 260 }, props: p };
  },
  countdown: function (p) {
    p.target = '2027-06-01T00:00';
    p.countdownLabel = 'Until launch';
    return { size: { w: 520, h: 90 }, props: p };
  },
  review: function (p, accent) {
    p.stars = 5;
    p.text = 'The whole page came together by dragging, and both Chinese and English feel natural.';
    p.author = 'Wang Xiaodou';
    p.role = 'Indie developer';
    p.avatarColor = accent || '#2d5f3f';
    return { size: { w: 480, h: 180 }, props: p };
  },
  pricing: function (p) {
    p.tiers = 'Starter|0|forever|1 page;core modules\nPro|99|per year|10 pages;all modules;priority support\nTeam|299|per year|unlimited pages;multiplayer;dedicated advisor';
    p.featured = 1;
    return { size: { w: 880, h: 340 }, props: p };
  },
  team: function (p, accent) {
    p.members = 'Alex Chen|Founder\nLi Si|Design\nWang Wu|Frontend';
    p.avatarColor = accent || '#2d5f3f';
    return { size: { w: 620, h: 180 }, props: p };
  },
  steps: function (p) {
    p.steps = 'Pick a template\nMake it yours\nExport the page';
    return { size: { w: 720, h: 120 }, props: p };
  },
  form: function (p) {
    p.fields = 'Name|text\nEmail|email\nMessage|textarea';
    p.submitText = 'Submit';
    p.formNote = 'We will get back to you shortly';
    return { size: { w: 480, h: 320 }, props: p };
  },
  qr: function (p) {
    p.qrText = 'https://github.com/yzxhha/douya-html-studio';
    p.qrColor = '#111827';
    p.qrCaption = 'Scan to open';
    return { size: { w: 200, h: 220 }, props: p };
  },
  timeline: function (p) {
    p.items = '2024|Started building the Douya editor\n2025|Shipped 1.0 with single-file export\n2026|Shipped 6.0 with 34 modules';
    return { size: { w: 520, h: 240 }, props: p };
  },
  footer: function (p) {
    p.brand = 'Douya Studio';
    p.copyright = '© 2027 Douya Studio';
    p.links = 'Privacy,Terms,Contact';
    p.bgType = 'color'; p.bgColor = '#f6f8f7';
    p.footerColor = '#4b5563';
    return { size: { w: 1160, h: 96 }, props: p };
  },
  totop: function (p, accent) {
    p.text = 'Back to top';
    p.bgType = 'color'; p.bgColor = accent || '#2d5f3f'; p.color = '#ffffff';
    p.radius = 999; p.align = 'center'; p.valign = 'center';
    return { size: { w: 132, h: 44 }, props: p };
  },
  iconlib: function (p, accent) {
    p.iconName = 'rocket';
    p.iconColor = accent || '#2d5f3f';
    p.iconStroke = 1.5;
    return { size: { w: 96, h: 96 }, props: p };
  }
};

/* Rendering (shared by the canvas and the export) */
function v6Lines(text) {
  return String(text == null ? '' : text).split('\n').filter(function (l) { return String(l).replace(/\s+$/, '') !== ''; });
}
function v6Pairs(lines, sep) {
  return lines.map(function (line) {
    var i = String(line).indexOf(sep);
    return { a: i < 0 ? String(line) : String(line).slice(0, i), b: i < 0 ? '' : String(line).slice(i + sep.length) };
  });
}
function v6Initial(name) {
  var s = String(name || '').trim();
  return s ? s.slice(0, 1) : '·';
}

V6.build = {
  /* Charts: bar, line and pie, pure SVG */
  chart: function (node, el, opts) {
    var p = el.props;
    var rows = v6Pairs(v6Lines(p.chartData), ',').map(function (r) {
      return { label: r.a.trim(), value: Math.max(0, Number(String(r.b).trim()) || 0) };
    });
    if (!rows.length) rows = [{ label: 'January', value: 10 }];
    var color = p.chartColor || '#2d5f3f';
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; })) || 1;
    var W = 320, H = 180, pad = 26, innerW = W - pad * 2, innerH = H - pad - 14;
    var svg = '';
    if (p.chartType === 'pie') {
      var total = rows.reduce(function (s, r) { return s + r.value; }, 0) || 1;
      var start = -Math.PI / 2, cx = 110, cy = 90, r0 = 74;
      rows.forEach(function (row, i) {
        var ang = row.value / total * Math.PI * 2;
        var end = start + ang;
        var big = ang > Math.PI ? 1 : 0;
        var x1 = cx + r0 * Math.cos(start), y1 = cy + r0 * Math.sin(start);
        var x2 = cx + r0 * Math.cos(end), y2 = cy + r0 * Math.sin(end);
        var fill = i === 0 ? color : mixHex(color, '#ffffff', i / (rows.length + 1));
        svg += '<path d="M' + cx + ' ' + cy + 'L' + x1.toFixed(2) + ' ' + y1.toFixed(2) +
          'A' + r0 + ' ' + r0 + ' 0 ' + big + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2) + 'Z" fill="' + fill + '"/>';
        start = end;
      });
      var ly = 32;
      rows.forEach(function (row, i) {
        var fill = i === 0 ? color : mixHex(color, '#ffffff', i / (rows.length + 1));
        svg += '<rect x="208" y="' + (ly - 8) + '" width="10" height="10" rx="2" fill="' + fill + '"/>' +
          '<text class="da-chart-txt" x="224" y="' + ly + '">' + escapeText(row.label + ' ' + row.value) + '</text>';
        ly += 22;
      });
      svg += '<circle cx="' + cx + '" cy="' + cy + '" r="28" fill="#fff"/>' +
        '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#111827">' + total + '</text>';
    } else {
      svg += '<line x1="' + pad + '" y1="' + (H - 14) + '" x2="' + (W - pad) + '" y2="' + (H - 14) + '" stroke="#e6e9ee"/>';
      if (p.chartType === 'line') {
        var pts = rows.map(function (row, i) {
          var x = pad + (rows.length === 1 ? innerW / 2 : innerW * i / (rows.length - 1));
          var y = H - 14 - innerH * row.value / max;
          return { x: x, y: y, row: row };
        });
        svg += '<polyline fill="none" stroke="' + color + '" stroke-width="2.5" points="' +
          pts.map(function (pt) { return pt.x.toFixed(1) + ',' + pt.y.toFixed(1); }).join(' ') + '"/>';
        pts.forEach(function (pt) {
          svg += '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="4" fill="#fff" stroke="' + color + '" stroke-width="2.5"/>' +
            '<text class="da-chart-txt" x="' + pt.x.toFixed(1) + '" y="' + (pt.y - 9).toFixed(1) + '" text-anchor="middle">' + pt.row.value + '</text>';
        });
      } else {
        var bw = innerW / rows.length * 0.56;
        rows.forEach(function (row, i) {
          var cx = pad + innerW * (i + 0.5) / rows.length;
          var h = Math.max(2, innerH * row.value / max);
          svg += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (H - 14 - h).toFixed(1) + '" width="' + bw.toFixed(1) +
            '" height="' + h.toFixed(1) + '" rx="4" fill="' + color + '"/>' +
            '<text class="da-chart-txt" x="' + cx.toFixed(1) + '" y="' + (H - 14 - h - 6).toFixed(1) + '" text-anchor="middle">' + row.value + '</text>';
        });
      }
      rows.forEach(function (row, i) {
        var cx = pad + innerW * (i + 0.5) / rows.length;
        svg += '<text class="da-chart-txt" x="' + cx.toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle">' + escapeText(row.label) + '</text>';
      });
    }
    node.innerHTML = '<div class="da-chart" style="background:' + escapeAttr(p.chartBg || '#ffffff') + '">' +
      '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet">' + svg + '</svg></div>';
  },

  code: function (node, el, opts) {
    var p = el.props;
    node.innerHTML = '<div class="da-code" style="background:' + escapeAttr(p.codeBg || '#0f172a') + ';color:' +
      escapeAttr(p.codeColor || '#e2e8f0') + '">' +
      '<pre><code>' + escapeText(p.code || '') + '</code></pre>' +
      (p.lang ? '<span class="da-code-lang">' + escapeText(p.lang) + '</span>' : '') +
      (opts && opts.export ? '<button class="da-code-copy" type="button">Copy</button>' : '') +
      '</div>';
  },

  tabs: function (node, el, opts) {
    var p = el.props;
    var items = v6Pairs(v6Lines(p.tabs), '::');
    if (!items.length) items = [{ a: 'Badge', b: 'Content' }];
    var act = clamp(Number(p.tabActive) || 0, 0, items.length - 1);
    var nav = items.map(function (it, i) {
      return '<button class="da-tab-btn' + (i === act ? ' on' : '') + '" type="button" data-v6-tab="' + i + '">' + escapeText(it.a) + '</button>';
    }).join('');
    var panes = items.map(function (it, i) {
      return '<div class="da-pane' + (i === act ? ' on' : '') + '" data-pane="' + i + '">' + escapeText(it.b) + '</div>';
    }).join('');
    node.innerHTML = '<div class="da-tabs"><div class="da-tabs-nav">' + nav + '</div><div class="da-tabs-body">' + panes + '</div></div>';
  },

  accordion: function (node, el) {
    var items = v6Pairs(v6Lines(el.props.items), '::');
    if (!items.length) items = [{ a: 'Question', b: 'Answer' }];
    node.innerHTML = '<div class="da-acc">' + items.map(function (it, i) {
      return '<details' + (i === 0 ? ' open' : '') + '><summary>' + escapeText(it.a) + '</summary>' +
        '<div class="da-acc-body">' + escapeText(it.b) + '</div></details>';
    }).join('') + '</div>';
  },

  countdown: function (node, el, opts) {
    var p = el.props;
    var target = Date.parse(String(p.target || '').replace(/-/g, '/').replace('T', ' ')) || 0;
    node.innerHTML = '<div class="da-count" data-target="' + escapeAttr(p.target || '') + '">' +
      '<span class="da-count-label">' + escapeText(p.countdownLabel || '') + '</span>' +
      '<span class="da-count-box"><span class="da-count-num" data-u="d">00</span><div class="da-count-unit">days</div></span>' +
      '<span class="da-count-box"><span class="da-count-num" data-u="h">00</span><div class="da-count-unit">hours</div></span>' +
      '<span class="da-count-box"><span class="da-count-num" data-u="m">00</span><div class="da-count-unit">minutes</div></span>' +
      '<span class="da-count-box"><span class="da-count-num" data-u="s">00</span><div class="da-count-unit">seconds</div></span>' +
      '</div>';
    /* Counts once on the canvas too, so what you see is what you get; the exported script refreshes it every second */
    var box = node.querySelector('.da-count');
    if (box && target) {
      var left = Math.max(0, target - Date.now());
      var d = Math.floor(left / 86400000), h = Math.floor(left % 86400000 / 3600000);
      var m = Math.floor(left % 3600000 / 60000), s = Math.floor(left % 60000 / 1000);
      var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
      box.querySelector('[data-u=d]').textContent = pad2(d);
      box.querySelector('[data-u=h]').textContent = pad2(h);
      box.querySelector('[data-u=m]').textContent = pad2(m);
      box.querySelector('[data-u=s]').textContent = pad2(s);
    }
  },

  review: function (node, el) {
    var p = el.props;
    var n = clamp(Math.round(Number(p.stars) || 0), 0, 5);
    var stars = '';
    for (var i = 0; i < 5; i++) stars += i < n ? '★' : '☆';
    node.innerHTML = '<div class="da-review">' +
      '<div class="da-review-ava" style="background:' + escapeAttr(p.avatarColor || '#2d5f3f') + '">' + escapeText(v6Initial(p.author)) + '</div>' +
      '<div class="da-review-body"><div class="da-review-stars">' + stars + '</div>' +
      '<p class="da-review-text">' + escapeText(p.text || '') + '</p>' +
      '<div class="da-review-who">' + escapeText(p.author || '') + (p.role ? ' · ' + escapeText(p.role) : '') + '</div></div></div>';
  },

  pricing: function (node, el) {
    var p = el.props;
    var tiers = v6Lines(p.tiers).map(function (line) {
      var parts = String(line).split('|');
      return { name: parts[0] || '', price: parts[1] || '', period: parts[2] || '', feats: String(parts[3] || '').split(';').filter(function (s) { return s.trim(); }) };
    });
    if (!tiers.length) tiers = [{ name: 'Starter', price: '0', period: 'forever', feats: ['core modules'] }];
    var feat = clamp(Number(p.featured) || 0, 0, tiers.length - 1);
    node.innerHTML = '<div class="da-pricing">' + tiers.map(function (t, i) {
      return '<div class="da-tier' + (i === feat ? ' on' : '') + '">' +
        (i === feat ? '<span class="da-tier-flag">Popular</span>' : '') +
        '<div class="da-tier-name">' + escapeText(t.name) + '</div>' +
        '<div class="da-tier-price">' + escapeText(t.price) + '<span>' + escapeText(t.period) + '</span></div>' +
        '<ul>' + t.feats.map(function (f) { return '<li>' + escapeText(f.trim()) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  },

  team: function (node, el) {
    var p = el.props;
    var people = v6Pairs(v6Lines(p.members), '|');
    if (!people.length) people = [{ a: 'Alex Chen', b: 'Founder' }];
    node.innerHTML = '<div class="da-team">' + people.map(function (m) {
      return '<div class="da-member"><div class="da-member-ava" style="background:' + escapeAttr(p.avatarColor || '#2d5f3f') + '">' +
        escapeText(v6Initial(m.a)) + '</div><div class="da-member-name">' + escapeText(m.a) + '</div>' +
        '<div class="da-member-role">' + escapeText(m.b) + '</div></div>';
    }).join('') + '</div>';
  },

  steps: function (node, el) {
    var list = v6Lines(el.props.steps);
    if (!list.length) list = ['Step one'];
    node.innerHTML = '<div class="da-steps">' + list.map(function (s, i) {
      return '<div class="da-step"><div class="da-step-num">' + (i + 1) + '</div><div class="da-step-t">' + escapeText(s) + '</div></div>';
    }).join('') + '</div>';
  },

  form: function (node, el, opts) {
    var p = el.props;
    var fields = v6Pairs(v6Lines(p.fields), '|');
    if (!fields.length) fields = [{ a: 'Name', b: 'text' }];
    var html = fields.map(function (f, i) {
      var type = String(f.b || 'text').trim();
      var id = el.id + '-f' + i;
      var input = type === 'textarea'
        ? '<textarea id="' + id + '" placeholder="Enter ' + escapeAttr(f.a) + '"></textarea>'
        : '<input id="' + id + '" type="' + escapeAttr(type) + '" placeholder="Enter ' + escapeAttr(f.a) + '">';
      return '<div class="da-form-field"><label for="' + id + '">' + escapeText(f.a) + '</label>' + input + '</div>';
    }).join('');
    node.innerHTML = '<form class="da-form"' + (opts && opts.export ? ' onsubmit="return false;"' : ' onsubmit="return false;"') + '>' + html +
      '<button class="da-form-submit" type="submit">' + escapeText(p.submitText || 'Submit') + '</button>' +
      (p.formNote ? '<div class="da-form-note">' + escapeText(p.formNote) + '</div>' : '') + '</form>';
  },

  qr: function (node, el) {
    var p = el.props;
    var text = String(p.qrText || '');
    var svg = '';
    try { svg = V6Qr.svg(text, p.qrColor || '#111827'); } catch (e) { svg = ''; }
    node.innerHTML = '<div class="da-qr">' + svg +
      (String(p.qrCaption || '').trim() ? '<div class="da-qr-cap">' + escapeText(p.qrCaption) + '</div>' : '') + '</div>';
  },

  timeline: function (node, el) {
    var items = v6Pairs(v6Lines(el.props.items), '|');
    if (!items.length) items = [{ a: '2026', b: 'Start' }];
    node.innerHTML = '<div class="da-timeline">' + items.map(function (it) {
      return '<div class="da-tl-item"><span class="da-tl-dot"></span><div><div class="da-tl-year">' + escapeText(it.a) +
        '</div><div class="da-tl-text">' + escapeText(it.b) + '</div></div></div>';
    }).join('') + '</div>';
  },

  footer: function (node, el, opts) {
    var p = el.props;
    var links = String(p.links || '').split(/[,，]/).filter(function (s) { return s.trim(); });
    node.innerHTML = '<div class="da-footer" style="color:' + escapeAttr(p.footerColor || '#4b5563') + '">' +
      '<span class="da-footer-brand">' + escapeText(p.brand || '') + '</span>' +
      '<span class="da-footer-links">' + links.map(function (l) {
        return '<a href="#"' + (opts && opts.export ? '' : ' onclick="return false;"') + '>' + escapeText(l.trim()) + '</a>';
      }).join('') + '</span>' +
      '<span class="da-footer-copy">' + escapeText(p.copyright || '') + '</span></div>';
  },

  totop: function (node, el) {
    node.innerHTML = '<button class="da-totop" type="button" data-v6-totop="1">' +
      '<svg class="ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' +
      ICON_PATHS.arrowUp + '</svg><span>' + escapeText(el.props.text || 'Back to top') + '</span></button>';
  },

  iconlib: function (node, el) {
    var p = el.props;
    var name = ICON_PATHS[p.iconName] ? p.iconName : 'sprout';
    node.innerHTML = '<div class="da-iconlib" style="color:' + escapeAttr(p.iconColor || '#2d5f3f') + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (p.iconStroke || 1.5) +
      '" stroke-linecap="round" stroke-linejoin="round">' + ICON_PATHS[name] + '</svg></div>';
  }
};

/* Property panel (called from panel.js) */
V6.textStyle = function (el) {
  return ['code', 'tabs', 'accordion', 'countdown', 'review', 'pricing', 'team', 'steps', 'form', 'timeline', 'footer'].indexOf(el.type) >= 0;
};

function v6Textarea(label, value, onInput, rows, hint) {
  var r = mk('div', 'row');
  r.style.alignItems = 'flex-start';
  r.appendChild(mk('label', null, label));
  var f = mk('div', 'field');
  var ta = mk('textarea', 'inp');
  ta.rows = rows || 5;
  ta.value = value == null ? '' : String(value);
  ta.addEventListener('input', function () { onInput(ta.value); });
  f.appendChild(ta);
  if (hint) f.appendChild(mk('p', 'hint', hint));
  r.appendChild(f);
  return r;
}

V6.contentRows = function (el, rows) {
  var p = el.props;
  var type = el.type;
  if (type === 'chart') {
    rows.push(ctlSelect('Chart type', [{ v: 'bar', label: 'Bar' }, { v: 'line', label: 'Line' }, { v: 'pie', label: 'Pie' }], p.chartType || 'bar', function (v) { upd({ chartType: v }, true); }));
    rows.push(v6Textarea('Data', p.chartData, function (v) { upd({ chartData: v }, false); }, 5, 'One entry per line as “name,value”, separated by a comma'));
    rows.push(ctlColor('Main color', p.chartColor || pageAccent(), function (v) { upd({ chartColor: v }); }));
    rows.push(ctlColor('Background', p.chartBg || '#ffffff', function (v) { upd({ chartBg: v }); }));
  }
  if (type === 'code') {
    rows.push(v6Textarea('Code', p.code, function (v) { upd({ code: v }, false); }, 6));
    rows.push(ctlText('Language label', p.lang || '', function (v) { upd({ lang: v }); }, { placeholder: 'bash / js / html, optional' }));
    rows.push(ctlColor('Background', p.codeBg || '#0f172a', function (v) { upd({ codeBg: v }); }));
    rows.push(ctlColor('Text color', p.codeColor || '#e2e8f0', function (v) { upd({ codeColor: v }); }));
    rows.push(mk('p', 'hint', 'After export a Copy button appears at the bottom right of the code block.'));
  }
  if (type === 'tabs') {
    rows.push(v6Textarea('Tabs and content', p.tabs, function (v) { upd({ tabs: v }, false); }, 6, 'One “title::content” per line; click the tabs on the canvas to switch between them'));
    rows.push(ctlNumber('Which one is active', (p.tabActive || 0) + 1, function (v) { upd({ tabActive: clamp(Math.round(v) - 1, 0, 9) }); }, { min: 1, max: 10 }));
  }
  if (type === 'accordion') {
    rows.push(v6Textarea('Questions and answers', p.items, function (v) { upd({ items: v }, false); }, 6, 'One “question::answer” per line; the first one starts expanded'));
  }
  if (type === 'countdown') {
    rows.push(ctlText('Target time', p.target || '', function (v) { upd({ target: v }); }, { placeholder: '2027-06-01T00:00' }));
    rows.push(ctlText('Label', p.countdownLabel || '', function (v) { upd({ countdownLabel: v }); }, { placeholder: 'e.g. Until launch' }));
    rows.push(mk('p', 'hint', 'The format is year-month-dayThour:minute; the export updates every second and stops at 00 when the time is up.'));
  }
  if (type === 'review') {
    rows.push(v6Textarea('Testimonial text', p.text, function (v) { upd({ text: v }, false); }, 3));
    rows.push(ctlText('Name', p.author || '', function (v) { upd({ author: v }); }));
    rows.push(ctlText('Role', p.role || '', function (v) { upd({ role: v }); }, { placeholder: 'e.g. Product manager' }));
    rows.push(ctlNumber('Stars', p.stars, function (v) { upd({ stars: clamp(Math.round(v), 0, 5) }); }, { min: 0, max: 5, step: 1 }));
    rows.push(ctlColor('Avatar color', p.avatarColor || pageAccent(), function (v) { upd({ avatarColor: v }); }));
  }
  if (type === 'pricing') {
    rows.push(v6Textarea('Tiers', p.tiers, function (v) { upd({ tiers: v }, false); }, 6, 'One “name|price|period|feature;feature” per line'));
    rows.push(ctlNumber('Which one is highlighted', (p.featured || 0) + 1, function (v) { upd({ featured: clamp(Math.round(v) - 1, 0, 4) }); }, { min: 1, max: 5 }));
  }
  if (type === 'team') {
    rows.push(v6Textarea('Members', p.members, function (v) { upd({ members: v }, false); }, 5, 'One “name|role” per line'));
    rows.push(ctlColor('Avatar color', p.avatarColor || pageAccent(), function (v) { upd({ avatarColor: v }); }));
  }
  if (type === 'steps') {
    rows.push(v6Textarea('Steps', p.steps, function (v) { upd({ steps: v }, false); }, 5, 'One step per line, numbered automatically'));
  }
  if (type === 'form') {
    rows.push(v6Textarea('Fields', p.fields, function (v) { upd({ fields: v }, false); }, 5, 'One “label|type” per line; the type can be text / email / tel / textarea'));
    rows.push(ctlText('Submit button text', p.submitText || '', function (v) { upd({ submitText: v }); }));
    rows.push(ctlText('Note under the button', p.formNote || '', function (v) { upd({ formNote: v }); }, { placeholder: 'Can be empty' }));
  }
  if (type === 'qr') {
    rows.push(v6Textarea('QR content', p.qrText, function (v) { upd({ qrText: v }, false); }, 3, 'Up to 53 bytes; use a short link if the URL is long'));
    rows.push(ctlText('Caption', p.qrCaption || '', function (v) { upd({ qrCaption: v }); }, { placeholder: 'e.g. Scan to open' }));
    rows.push(ctlColor('Module color', p.qrColor || '#111827', function (v) { upd({ qrColor: v }); }));
    rows.push(mk('p', 'hint', 'The QR code is generated locally — nothing is uploaded and no network is needed.'));
  }
  if (type === 'timeline') {
    rows.push(v6Textarea('Timeline', p.items, function (v) { upd({ items: v }, false); }, 5, 'One “year|event” entry per line'));
  }
  if (type === 'footer') {
    rows.push(ctlText('Brand name', p.brand || '', function (v) { upd({ brand: v }); }));
    rows.push(ctlText('Copyright', p.copyright || '', function (v) { upd({ copyright: v }); }));
    rows.push(ctlText('Link', p.links || '', function (v) { upd({ links: v }); }, { placeholder: 'Separate with commas, e.g. Privacy,Terms,Contact' }));
    rows.push(ctlColor('Text color', p.footerColor || '#4b5563', function (v) { upd({ footerColor: v }); }));
  }
  if (type === 'totop') {
    rows.push(ctlText('Button text', p.text || '', function (v) { upd({ text: v }); }));
    rows.push(mk('p', 'hint', 'After export, clicking it scrolls smoothly back to the top; it sits nicely next to the footer.'));
  }
  if (type === 'iconlib') {
    rows.push(v6IconPicker(p.iconName || 'rocket', function (name) { upd({ iconName: name }, true); }));
    rows.push(ctlColor('Icon color', p.iconColor || pageAccent(), function (v) { upd({ iconColor: v }); }));
    rows.push(ctlRange('Stroke width', p.iconStroke || 1.5, 0.6, 3, 0.1, function (v) { upd({ iconStroke: v }); }, ''));
  }
};

/* Icon picker: a searchable icon grid */
function v6IconPicker(current, onPick) {
  var r = mk('div', 'row');
  r.style.alignItems = 'flex-start';
  r.appendChild(mk('label', null, 'Icon'));
  var f = mk('div', 'field');
  var search = mk('input', 'inp');
  search.type = 'search';
  search.placeholder = 'Search icons, e.g. rocket';
  var grid = mk('div', 'v6-icon-grid');
  var keys = Object.keys(ICON_PATHS);
  function paint(q) {
    grid.innerHTML = '';
    var s = String(q || '').trim().toLowerCase();
    keys.forEach(function (k) {
      var name = V6.iconNames[k] || k;
      if (s && k.toLowerCase().indexOf(s) < 0 && name.indexOf(s) < 0) return;
      var b = mk('button', 'v6-icon-cell' + (k === current ? ' active' : ''));
      b.type = 'button';
      b.title = name;
      b.innerHTML = svgIcon(k, 18);
      b.addEventListener('click', function () { onPick(k); });
      grid.appendChild(b);
    });
  }
  search.addEventListener('input', function () { paint(search.value); });
  paint('');
  f.appendChild(search);
  f.appendChild(grid);
  r.appendChild(f);
  return r;
}

/* Extra groups per element: texture presets, motion presets, responsive (used when exporting a mobile version) */
V6.extraGroups = function (el, body) {
  var p = el.props;
  var texRow = mk('div', 'row');
  texRow.appendChild(mk('label', null, 'Texture'));
  var texField = mk('div', 'field btn-row');
  [
    { k: 'card', label: 'Card' }, { k: 'flat', label: 'Flat' }, { k: 'glass', label: 'Glass' },
    { k: 'float', label: 'Raised' }, { k: 'line', label: 'Outline' }
  ].forEach(function (t) {
    var b = mk('button', 'btn-sm', t.label);
    b.type = 'button';
    b.addEventListener('click', function () { applyTexture(t.k); });
    texField.appendChild(b);
  });
  texRow.appendChild(texField);
  body.appendChild(groupBox('Texture presets', [
    texRow,
    mk('p', 'hint', 'Card = 16 px radius with a medium shadow; Glass = translucent white with backdrop blur; Raised = large radius with a strong shadow.'),
    ctlRange('Backdrop blur', p.blur || 0, 0, 20, 1, function (v) { upd({ blur: v }); }, 'px')
  ]));

  var animRow = mk('div', 'row');
  animRow.appendChild(mk('label', null, 'Motion presets'));
  var animField = mk('div', 'field btn-row');
  [
    { label: 'Fade in on scroll', a: { type: 'fadeUp', trigger: 'scroll', duration: 700, delay: 0, ease: 'easeOut' } },
    { label: 'Scale in', a: { type: 'zoomIn', trigger: 'scroll', duration: 600, delay: 0, ease: 'back' } },
    { label: 'Bounce', a: { type: 'bounceIn', trigger: 'scroll', duration: 800, delay: 0, ease: 'back' } },
    { label: 'Breathe', a: { type: 'pulse', trigger: 'load', duration: 2000, delay: 0, ease: 'ease', loop: true } },
    { label: 'Float', a: { type: 'float', trigger: 'load', duration: 3000, delay: 0, ease: 'ease', loop: true } },
    { label: 'Close', a: { type: 'none' } }
  ].forEach(function (item) {
    var b = mk('button', 'btn-sm', item.label);
    b.type = 'button';
    b.addEventListener('click', function () {
      updAnim(Object.assign({}, defaultAnim(), item.a), true);
      toast('Applied motion “' + item.label );
    });
    animField.appendChild(b);
  });
  animRow.appendChild(animField);
  body.appendChild(groupBox('Motion presets', [
    animRow,
    mk('p', 'hint', 'Fade in on scroll, Scale in and Bounce play when the reader scrolls to the element.')
  ]));
};

/* Texture presets: change the radius, shadow, border, opacity and blur in one click */
function applyTexture(kind) {
  var el = findEl(state.selectedId);
  if (!el) return;
  var accent = pageAccent();
  var patch = {};
  if (kind === 'card') patch = { radius: 16, shadow: 'md', borderWidth: 1, borderColor: '#eef1f5', bgType: 'color', bgColor: '#ffffff', opacity: 1, blur: 0 };
  if (kind === 'flat') patch = { radius: 8, shadow: 'none', borderWidth: 0, opacity: 1, blur: 0 };
  if (kind === 'glass') patch = { radius: 16, shadow: 'sm', borderWidth: 1, borderColor: '#ffffff', bgType: 'color', bgColor: '#ffffff', opacity: 0.72, blur: 10 };
  if (kind === 'float') patch = { radius: 24, shadow: 'lg', borderWidth: 0, opacity: 1, blur: 0 };
  if (kind === 'line') patch = { radius: 12, shadow: 'none', borderWidth: 2, borderColor: accent, opacity: 1, blur: 0 };
  upd(patch, true);
  toast('Applied the texture preset');
}
