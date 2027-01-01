/* ===================================================================
   豆芽HTML编辑器 · v6.0.0 新增模块（15 个）
   图表 / 代码块 / 选项卡 / 折叠面板 / 倒计时 / 评价卡 / 价格表 /
   团队卡 / 步骤条 / 表单组 / 二维码 / 时间线 / 页脚 / 回到顶部 / 图标库
   全部零依赖，导出仍是单个 HTML 文件。
   =================================================================== */
'use strict';

var V6 = (window.V6 = window.V6 || {});

/* ---------- 补充图标（图标库模块 + 界面按钮共用，总数到 80+） ---------- */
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
/* 图标在 core.js 定义之后合并，这里只提供数据 */

/* 图标库里展示的中文名（其余用键名） */
V6.iconNames = {
  home: '主页', user: '用户', users: '团队', mail: '邮件', phone: '电话', mapPin: '定位', clock: '时钟',
  calendar: '日历', check: '对勾', checkCircle: '完成', star: '星标', heart: '喜欢', bookmark: '收藏',
  download: '下载', upload: '上传', share: '分享', link: '链接', settings: '设置', sliders: '调节',
  filter: '筛选', menu: '菜单', more: '更多', plus: '加号', minus: '减号', arrowUp: '上箭头',
  arrowDown: '下箭头', arrowLeft: '左箭头', arrowRight: '右箭头', chevronDown: '展开', external: '外链',
  globe: '全球', cloud: '云', wifi: '无线', database: '数据库', server: '服务器', terminal: '终端',
  cpu: '芯片', zap: '闪电', award: '奖章', gift: '礼物', fire: '热门', sun: '太阳', moon: '月亮',
  coffee: '咖啡', book: '书', camera: '相机', play: '播放', music: '音乐', message: '消息', bell: '铃铛',
  tag: '标签', cart: '购物车', cardPay: '付款', shield: '安全', key: '钥匙', grid: '网格', file: '文件',
  clipboard: '清单', flag: '旗帜', target: '目标', compass: '指南针', eye2: '眼睛', layers: '图层',
  chart: '图表', codeIcon: '代码', quoteMark: '引号', qrIcon: '二维码', steps: '阶梯', pricing: '价目',
  form: '表单', team: '成员', timeline: '时间线', footerIcon: '页脚', sprout: '豆芽', rocket: '火箭',
  search: '放大镜', theme: '主题', palette: '配色', alert: '提示', stat: '数据', quote: '引用', list: '列表'
};

/* ---------- 运行时样式 ---------- */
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

/* ---------- 模块清单 ---------- */
V6.modules = [
  { type: 'chart', icon: 'chart', name: '图表', cat: 'data' },
  { type: 'code', icon: 'codeIcon', name: '代码块', cat: 'content' },
  { type: 'tabs', icon: 'layers', name: '选项卡', cat: 'interactive' },
  { type: 'accordion', icon: 'list', name: '折叠面板', cat: 'interactive' },
  { type: 'countdown', icon: 'clock', name: '倒计时', cat: 'interactive' },
  { type: 'review', icon: 'star', name: '评价卡', cat: 'content' },
  { type: 'pricing', icon: 'pricing', name: '价格表', cat: 'data' },
  { type: 'team', icon: 'team', name: '团队卡', cat: 'content' },
  { type: 'steps', icon: 'steps', name: '步骤条', cat: 'content' },
  { type: 'form', icon: 'form', name: '表单组', cat: 'interactive' },
  { type: 'qr', icon: 'qrIcon', name: '二维码', cat: 'content' },
  { type: 'timeline', icon: 'timeline', name: '时间线', cat: 'content' },
  { type: 'footer', icon: 'footerIcon', name: '页脚', cat: 'layout' },
  { type: 'totop', icon: 'arrowUp', name: '回到顶部', cat: 'layout' },
  { type: 'iconlib', icon: 'grid', name: '图标库', cat: 'content' }
];

/* 各类型的默认尺寸与属性 */
V6.create = {
  chart: function (p, accent) {
    p.chartType = 'bar';
    p.chartData = '一月,12\n二月,20\n三月,16\n四月,26';
    p.chartColor = accent || '#2d5f3f';
    p.chartBg = '#ffffff';
    return { size: { w: 560, h: 300 }, props: p };
  },
  code: function (p) {
    p.code = 'npm install -g douya\n# 或者直接双击 Setup.exe';
    p.lang = 'bash';
    p.codeBg = '#0f172a';
    p.codeColor = '#e2e8f0';
    p.radius = 12;
    return { size: { w: 560, h: 180 }, props: p };
  },
  tabs: function (p) {
    p.tabs = '功能::拖拽就能排版，双击就能改字。\n下载::Windows 版与安卓版都在 Release 里。\n许可::MIT，个人和商用都可以。';
    p.tabActive = 0;
    return { size: { w: 640, h: 260 }, props: p };
  },
  accordion: function (p) {
    p.items = '怎么导出网页？::点右上角「导出网页」，得到一个 .html 文件，双击就能打开。\n能商用吗？::可以，MIT 协议，随便用。\n需要联网吗？::不需要，全程离线。';
    return { size: { w: 640, h: 260 }, props: p };
  },
  countdown: function (p) {
    p.target = '2027-06-01T00:00';
    p.countdownLabel = '距离上线还有';
    return { size: { w: 520, h: 90 }, props: p };
  },
  review: function (p, accent) {
    p.stars = 5;
    p.text = '拖一拖就把网页做完了，中文英文都顺手。';
    p.author = '王小豆';
    p.role = '独立开发者';
    p.avatarColor = accent || '#2d5f3f';
    return { size: { w: 480, h: 180 }, props: p };
  },
  pricing: function (p) {
    p.tiers = '基础版|0|永久|1 个页面;常用模块\n专业版|99|每年|10 个页面;全部模块;优先支持\n团队版|299|每年|不限页面;多人协作;专属顾问';
    p.featured = 1;
    return { size: { w: 880, h: 340 }, props: p };
  },
  team: function (p, accent) {
    p.members = '张三|创始人\n李四|设计\n王五|前端';
    p.avatarColor = accent || '#2d5f3f';
    return { size: { w: 620, h: 180 }, props: p };
  },
  steps: function (p) {
    p.steps = '选一个模板\n改成自己的内容\n导出成网页';
    return { size: { w: 720, h: 120 }, props: p };
  },
  form: function (p) {
    p.fields = '姓名|text\n邮箱|email\n想说的话|textarea';
    p.submitText = '提交';
    p.formNote = '提交后会尽快联系你';
    return { size: { w: 480, h: 320 }, props: p };
  },
  qr: function (p) {
    p.qrText = 'https://github.com/yzxhha/douya-html-studio';
    p.qrColor = '#111827';
    p.qrCaption = '扫码打开';
    return { size: { w: 200, h: 220 }, props: p };
  },
  timeline: function (p) {
    p.items = '2024|开始做豆芽编辑器\n2025|发布 1.0，支持导出单文件\n2026|发布 6.0，34 个模块';
    return { size: { w: 520, h: 240 }, props: p };
  },
  footer: function (p) {
    p.brand = '豆芽 Studio';
    p.copyright = '© 2027 豆芽 Studio';
    p.links = '隐私,条款,联系';
    p.bgType = 'color'; p.bgColor = '#f6f8f7';
    p.footerColor = '#4b5563';
    return { size: { w: 1160, h: 96 }, props: p };
  },
  totop: function (p, accent) {
    p.text = '回到顶部';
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

/* ---------- 渲染（画布与导出共用） ---------- */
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
  /* 图表：柱状 / 折线 / 饼图，纯 SVG */
  chart: function (node, el, opts) {
    var p = el.props;
    var rows = v6Pairs(v6Lines(p.chartData), ',').map(function (r) {
      return { label: r.a.trim(), value: Math.max(0, Number(String(r.b).trim()) || 0) };
    });
    if (!rows.length) rows = [{ label: '一月', value: 10 }];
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
      (opts && opts.export ? '<button class="da-code-copy" type="button">复制</button>' : '') +
      '</div>';
  },

  tabs: function (node, el, opts) {
    var p = el.props;
    var items = v6Pairs(v6Lines(p.tabs), '::');
    if (!items.length) items = [{ a: '标签', b: '内容' }];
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
    if (!items.length) items = [{ a: '问题', b: '答案' }];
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
      '<span class="da-count-box"><span class="da-count-num" data-u="d">00</span><div class="da-count-unit">天</div></span>' +
      '<span class="da-count-box"><span class="da-count-num" data-u="h">00</span><div class="da-count-unit">时</div></span>' +
      '<span class="da-count-box"><span class="da-count-num" data-u="m">00</span><div class="da-count-unit">分</div></span>' +
      '<span class="da-count-box"><span class="da-count-num" data-u="s">00</span><div class="da-count-unit">秒</div></span>' +
      '</div>';
    /* 画布里也算一次，保证所见即所得；导出后由脚本每秒刷新 */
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
    if (!tiers.length) tiers = [{ name: '基础版', price: '0', period: '永久', feats: ['常用模块'] }];
    var feat = clamp(Number(p.featured) || 0, 0, tiers.length - 1);
    node.innerHTML = '<div class="da-pricing">' + tiers.map(function (t, i) {
      return '<div class="da-tier' + (i === feat ? ' on' : '') + '">' +
        (i === feat ? '<span class="da-tier-flag">推荐</span>' : '') +
        '<div class="da-tier-name">' + escapeText(t.name) + '</div>' +
        '<div class="da-tier-price">' + escapeText(t.price) + '<span>' + escapeText(t.period) + '</span></div>' +
        '<ul>' + t.feats.map(function (f) { return '<li>' + escapeText(f.trim()) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  },

  team: function (node, el) {
    var p = el.props;
    var people = v6Pairs(v6Lines(p.members), '|');
    if (!people.length) people = [{ a: '张三', b: '创始人' }];
    node.innerHTML = '<div class="da-team">' + people.map(function (m) {
      return '<div class="da-member"><div class="da-member-ava" style="background:' + escapeAttr(p.avatarColor || '#2d5f3f') + '">' +
        escapeText(v6Initial(m.a)) + '</div><div class="da-member-name">' + escapeText(m.a) + '</div>' +
        '<div class="da-member-role">' + escapeText(m.b) + '</div></div>';
    }).join('') + '</div>';
  },

  steps: function (node, el) {
    var list = v6Lines(el.props.steps);
    if (!list.length) list = ['第一步'];
    node.innerHTML = '<div class="da-steps">' + list.map(function (s, i) {
      return '<div class="da-step"><div class="da-step-num">' + (i + 1) + '</div><div class="da-step-t">' + escapeText(s) + '</div></div>';
    }).join('') + '</div>';
  },

  form: function (node, el, opts) {
    var p = el.props;
    var fields = v6Pairs(v6Lines(p.fields), '|');
    if (!fields.length) fields = [{ a: '姓名', b: 'text' }];
    var html = fields.map(function (f, i) {
      var type = String(f.b || 'text').trim();
      var id = el.id + '-f' + i;
      var input = type === 'textarea'
        ? '<textarea id="' + id + '" placeholder="请输入' + escapeAttr(f.a) + '"></textarea>'
        : '<input id="' + id + '" type="' + escapeAttr(type) + '" placeholder="请输入' + escapeAttr(f.a) + '">';
      return '<div class="da-form-field"><label for="' + id + '">' + escapeText(f.a) + '</label>' + input + '</div>';
    }).join('');
    node.innerHTML = '<form class="da-form"' + (opts && opts.export ? ' onsubmit="return false;"' : ' onsubmit="return false;"') + '>' + html +
      '<button class="da-form-submit" type="submit">' + escapeText(p.submitText || '提交') + '</button>' +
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
    if (!items.length) items = [{ a: '2026', b: '开始' }];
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
      ICON_PATHS.arrowUp + '</svg><span>' + escapeText(el.props.text || '回到顶部') + '</span></button>';
  },

  iconlib: function (node, el) {
    var p = el.props;
    var name = ICON_PATHS[p.iconName] ? p.iconName : 'sprout';
    node.innerHTML = '<div class="da-iconlib" style="color:' + escapeAttr(p.iconColor || '#2d5f3f') + '">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (p.iconStroke || 1.5) +
      '" stroke-linecap="round" stroke-linejoin="round">' + ICON_PATHS[name] + '</svg></div>';
  }
};

/* ---------- 属性面板（由 panel.js 调用） ---------- */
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
    rows.push(ctlSelect('图表类型', [{ v: 'bar', label: '柱状图' }, { v: 'line', label: '折线图' }, { v: 'pie', label: '饼图' }], p.chartType || 'bar', function (v) { upd({ chartType: v }, true); }));
    rows.push(v6Textarea('数据', p.chartData, function (v) { upd({ chartData: v }, false); }, 5, '一行一项，「名称,数值」用英文逗号分隔'));
    rows.push(ctlColor('主色', p.chartColor || pageAccent(), function (v) { upd({ chartColor: v }); }));
    rows.push(ctlColor('底色', p.chartBg || '#ffffff', function (v) { upd({ chartBg: v }); }));
  }
  if (type === 'code') {
    rows.push(v6Textarea('代码', p.code, function (v) { upd({ code: v }, false); }, 6));
    rows.push(ctlText('语言标签', p.lang || '', function (v) { upd({ lang: v }); }, { placeholder: 'bash / js / html，可留空' }));
    rows.push(ctlColor('底色', p.codeBg || '#0f172a', function (v) { upd({ codeBg: v }); }));
    rows.push(ctlColor('文字色', p.codeColor || '#e2e8f0', function (v) { upd({ codeColor: v }); }));
    rows.push(mk('p', 'hint', '导出后代码块右下角会自动出现「复制」按钮。'));
  }
  if (type === 'tabs') {
    rows.push(v6Textarea('标签与内容', p.tabs, function (v) { upd({ tabs: v }, false); }, 6, '一行一个「标题::内容」，点画布上的标签可以切着看'));
    rows.push(ctlNumber('默认第几个', (p.tabActive || 0) + 1, function (v) { upd({ tabActive: clamp(Math.round(v) - 1, 0, 9) }); }, { min: 1, max: 10 }));
  }
  if (type === 'accordion') {
    rows.push(v6Textarea('问答列表', p.items, function (v) { upd({ items: v }, false); }, 6, '一行一条「问题::答案」，第一条默认展开'));
  }
  if (type === 'countdown') {
    rows.push(ctlText('目标时间', p.target || '', function (v) { upd({ target: v }); }, { placeholder: '2027-06-01T00:00' }));
    rows.push(ctlText('前面的话', p.countdownLabel || '', function (v) { upd({ countdownLabel: v }); }, { placeholder: '例如：距离上线还有' }));
    rows.push(mk('p', 'hint', '格式是 年-月-日T时:分；导出后会自动每秒更新，时间到了就停在 00。'));
  }
  if (type === 'review') {
    rows.push(v6Textarea('评价内容', p.text, function (v) { upd({ text: v }, false); }, 3));
    rows.push(ctlText('姓名', p.author || '', function (v) { upd({ author: v }); }));
    rows.push(ctlText('身份', p.role || '', function (v) { upd({ role: v }); }, { placeholder: '例如：产品经理' }));
    rows.push(ctlNumber('星级', p.stars, function (v) { upd({ stars: clamp(Math.round(v), 0, 5) }); }, { min: 0, max: 5, step: 1 }));
    rows.push(ctlColor('头像底色', p.avatarColor || pageAccent(), function (v) { upd({ avatarColor: v }); }));
  }
  if (type === 'pricing') {
    rows.push(v6Textarea('套餐', p.tiers, function (v) { upd({ tiers: v }, false); }, 6, '一行一个「名称|价格|周期|特点;特点」'));
    rows.push(ctlNumber('高亮第几个', (p.featured || 0) + 1, function (v) { upd({ featured: clamp(Math.round(v) - 1, 0, 4) }); }, { min: 1, max: 5 }));
  }
  if (type === 'team') {
    rows.push(v6Textarea('成员', p.members, function (v) { upd({ members: v }, false); }, 5, '一行一位「姓名|职位」'));
    rows.push(ctlColor('头像底色', p.avatarColor || pageAccent(), function (v) { upd({ avatarColor: v }); }));
  }
  if (type === 'steps') {
    rows.push(v6Textarea('步骤', p.steps, function (v) { upd({ steps: v }, false); }, 5, '一行一步，序号自动生成'));
  }
  if (type === 'form') {
    rows.push(v6Textarea('字段', p.fields, function (v) { upd({ fields: v }, false); }, 5, '一行一个「标签|类型」，类型可写 text / email / tel / textarea'));
    rows.push(ctlText('提交按钮文字', p.submitText || '', function (v) { upd({ submitText: v }); }));
    rows.push(ctlText('按钮下方说明', p.formNote || '', function (v) { upd({ formNote: v }); }, { placeholder: '可以留空' }));
  }
  if (type === 'qr') {
    rows.push(v6Textarea('二维码内容', p.qrText, function (v) { upd({ qrText: v }, false); }, 3, '最多 53 个字节，链接太长可以先用短链'));
    rows.push(ctlText('下方说明', p.qrCaption || '', function (v) { upd({ qrCaption: v }); }, { placeholder: '例如：扫码打开' }));
    rows.push(ctlColor('码点颜色', p.qrColor || '#111827', function (v) { upd({ qrColor: v }); }));
    rows.push(mk('p', 'hint', '二维码在本地生成，不联网也不上传内容。'));
  }
  if (type === 'timeline') {
    rows.push(v6Textarea('时间线', p.items, function (v) { upd({ items: v }, false); }, 5, '一行一条「年份|事件」'));
  }
  if (type === 'footer') {
    rows.push(ctlText('品牌名', p.brand || '', function (v) { upd({ brand: v }); }));
    rows.push(ctlText('版权信息', p.copyright || '', function (v) { upd({ copyright: v }); }));
    rows.push(ctlText('链接', p.links || '', function (v) { upd({ links: v }); }, { placeholder: '用逗号分隔，例如：隐私,条款,联系' }));
    rows.push(ctlColor('文字色', p.footerColor || '#4b5563', function (v) { upd({ footerColor: v }); }));
  }
  if (type === 'totop') {
    rows.push(ctlText('按钮文字', p.text || '', function (v) { upd({ text: v }); }));
    rows.push(mk('p', 'hint', '导出后点击它会平滑滚回页面顶部，适合放在页脚旁边。'));
  }
  if (type === 'iconlib') {
    rows.push(v6IconPicker(p.iconName || 'rocket', function (name) { upd({ iconName: name }, true); }));
    rows.push(ctlColor('图标颜色', p.iconColor || pageAccent(), function (v) { upd({ iconColor: v }); }));
    rows.push(ctlRange('线条粗细', p.iconStroke || 1.5, 0.6, 3, 0.1, function (v) { upd({ iconStroke: v }); }, ''));
  }
};

/* 图标选择器：可搜索的图标网格 */
function v6IconPicker(current, onPick) {
  var r = mk('div', 'row');
  r.style.alignItems = 'flex-start';
  r.appendChild(mk('label', null, '图标'));
  var f = mk('div', 'field');
  var search = mk('input', 'inp');
  search.type = 'search';
  search.placeholder = '搜索图标，例如：火箭';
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

/* 元素级补充分组：质感预设、动效预设、响应式（导出为手机版时用） */
V6.extraGroups = function (el, body) {
  var p = el.props;
  var texRow = mk('div', 'row');
  texRow.appendChild(mk('label', null, '质感'));
  var texField = mk('div', 'field btn-row');
  [
    { k: 'card', label: '卡片' }, { k: 'flat', label: '扁平' }, { k: 'glass', label: '玻璃' },
    { k: 'float', label: '浮起' }, { k: 'line', label: '描边' }
  ].forEach(function (t) {
    var b = mk('button', 'btn-sm', t.label);
    b.type = 'button';
    b.addEventListener('click', function () { applyTexture(t.k); });
    texField.appendChild(b);
  });
  texRow.appendChild(texField);
  body.appendChild(groupBox('质感预设', [
    texRow,
    mk('p', 'hint', '卡片=圆角 16 + 中等阴影；玻璃=半透明白底 + 背景模糊；浮起=大圆角 + 强阴影。'),
    ctlRange('背景模糊', p.blur || 0, 0, 20, 1, function (v) { upd({ blur: v }); }, 'px')
  ]));

  var animRow = mk('div', 'row');
  animRow.appendChild(mk('label', null, '动效预设'));
  var animField = mk('div', 'field btn-row');
  [
    { label: '滚动淡入', a: { type: 'fadeUp', trigger: 'scroll', duration: 700, delay: 0, ease: 'easeOut' } },
    { label: '缩放出现', a: { type: 'zoomIn', trigger: 'scroll', duration: 600, delay: 0, ease: 'back' } },
    { label: '弹跳', a: { type: 'bounceIn', trigger: 'scroll', duration: 800, delay: 0, ease: 'back' } },
    { label: '呼吸', a: { type: 'pulse', trigger: 'load', duration: 2000, delay: 0, ease: 'ease', loop: true } },
    { label: '漂浮', a: { type: 'float', trigger: 'load', duration: 3000, delay: 0, ease: 'ease', loop: true } },
    { label: '关闭', a: { type: 'none' } }
  ].forEach(function (item) {
    var b = mk('button', 'btn-sm', item.label);
    b.type = 'button';
    b.addEventListener('click', function () {
      updAnim(Object.assign({}, defaultAnim(), item.a), true);
      toast('动效已套用「' + item.label + '」');
    });
    animField.appendChild(b);
  });
  animRow.appendChild(animField);
  body.appendChild(groupBox('动效预设', [
    animRow,
    mk('p', 'hint', '「滚动淡入」「缩放出现」「弹跳」会在用户滚动到元素时播放。')
  ]));
};

/* 质感预设：一次改圆角、阴影、边框、透明度与模糊 */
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
  toast('已套用质感预设');
}
