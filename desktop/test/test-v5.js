/* v5.0.0 新功能验证：4 个新模块 / 按钮预设 / 页面主题 / 模块搜索 / 网格步长 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', process.env.DOUYA_TEST_APP || 'app');
const PORT = Number(process.env.DOUYA_TEST_PORT || 8899);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
function findBrowser() {
  return [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ].find((f) => fs.existsSync(f));
}
const results = [];
const ok = (n, pass, extra) => { results.push({ n, pass }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (extra ? '  -> ' + extra : '')); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: 'new', protocolTimeout: 240000,
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1680,1000'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1680, height: 1000 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('dialog', (d) => d.accept());

  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.da-el');
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.da-el');
  await page.evaluate(() => closeModal());
  await sleep(250);

  // 1 版本（meta / APP_VERSION / 状态栏三处一致）
  const ver = await page.evaluate(() => ({
    meta: document.querySelector('meta[name=version]').content,
    app: window.APP_VERSION,
    status: document.querySelector('.status-ver').textContent.trim()
  }));
  ok('版本号三处一致为 6.0.0', ver.meta === '6.0.0' && ver.app === '6.0.0' && ver.status === 'v6.0.0', JSON.stringify(ver));

  // 2 模块库 19 个且含四个新模块
  const mods = await page.evaluate(() => [...document.querySelectorAll('.module-card')].map((c) => c.dataset.type));
  ok('模块库 34 个并含提示条/数据块/引用/列表',
    mods.length === 34 && ['alert', 'stat', 'quote', 'list'].every((t) => mods.includes(t)), mods.join(','));

  // 3 模块搜索过滤
  const search = await page.evaluate(async () => {
    const total = document.querySelectorAll('.module-card').length;
    const inp = document.querySelector('#moduleSearch');
    /* 用一个只对应某一个模块的类型名（中英两份名字里都唯一）当搜索词 */
    const token = 'chart';
    inp.value = token;
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));
    const visible = [...document.querySelectorAll('.module-card')].filter((c) => c.style.display !== 'none').length;
    const allVisible = [...document.querySelectorAll('.module-card')].filter((c) => c.style.display !== 'none')
      .every((c) => c.getAttribute('data-name').indexOf(token) >= 0 || c.getAttribute('data-type').indexOf(token.toLowerCase()) >= 0);
    inp.value = '';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 120));
    const back = [...document.querySelectorAll('.module-card')].filter((c) => c.style.display !== 'none').length;
    return { total, visible, allVisible, back, token };
  });
  ok('搜索框能过滤模块并能清空恢复', search.visible >= 1 && search.visible < search.total && search.allVisible && search.back === search.total, JSON.stringify(search));

  // 4 提示条
  await page.evaluate(() => { state.project.elements = []; renderPage(); buildPanel(); refreshLayers(); });
  await sleep(200);
  await page.evaluate(() => { const el = addElement('alert'); el.x = 60; el.y = 60; refreshElement(el); select(el.id); });
  await sleep(250);
  const alert = await page.evaluate(() => {
    const n = document.querySelector('.da-el--alert .da-alert');
    return {
      cls: n && n.className, text: n && n.textContent.trim(), icon: n && !!n.querySelector('svg'),
      bw: n && getComputedStyle(n).borderTopWidth
    };
  });
  ok('提示条带图标、边框与文字', !!alert.cls && /da-alert--info/.test(alert.cls) && alert.text.length > 0 && alert.icon && parseFloat(alert.bw) > 0, JSON.stringify(alert));

  // 5 数据块
  await page.evaluate(() => { const el = addElement('stat'); el.x = 60; el.y = 200; refreshElement(el); select(el.id); });
  await sleep(250);
  const stat = await page.evaluate(() => {
    const num = document.querySelector('.da-el--stat .da-stat-num');
    const lbl = document.querySelector('.da-el--stat .da-stat-label');
    const unit = document.querySelector('.da-el--stat .da-stat-unit');
    return { num: num && num.textContent.trim(), lbl: lbl && lbl.textContent.trim(), unit: !!unit };
  });
  ok('数据块显示数值/单位/说明', stat.num === '68%' && stat.unit && stat.lbl.length > 0, JSON.stringify(stat));

  // 6 引用
  await page.evaluate(() => { const el = addElement('quote'); el.x = 60; el.y = 340; refreshElement(el); select(el.id); });
  await sleep(250);
  const quote = await page.evaluate(() => {
    const q = document.querySelector('.da-el--quote .da-quote');
    return { p: q && q.querySelector('p').textContent.trim(), cite: q && q.querySelector('cite') && q.querySelector('cite').textContent.trim(), bw: q && getComputedStyle(q).borderLeftWidth };
  });
  ok('引用有正文、作者与左侧竖线', quote.p.length > 0 && !!quote.cite && parseFloat(quote.bw) > 0, JSON.stringify(quote));

  // 7 列表（无序 / 有序）
  await page.evaluate(() => { const el = addElement('list'); el.x = 60; el.y = 480; refreshElement(el); select(el.id); });
  await sleep(250);
  const list = await page.evaluate(async () => {
    const first = document.querySelector('.da-el--list .da-list');
    const n1 = first.tagName.toLowerCase();
    const items = first.querySelectorAll('li').length;
    /* 找出「标记」这组二选一按钮：逐个点，直到列表变成 ol */
    const segs = [...document.querySelectorAll('#sidebarRight .seg')].filter((s) => s.children.length === 2);
    let n2 = null;
    for (const seg of segs) {
      const btns = [...seg.children];
      const target = btns.find((b) => b.className.indexOf('active') < 0) || btns[1];
      target.click();
      await new Promise((r) => setTimeout(r, 200));
      const now = document.querySelector('.da-el--list .da-list');
      if (now && now.tagName.toLowerCase() === 'ol') { n2 = 'ol'; break; }
    }
    return { n1, items, n2 };
  });
  ok('列表渲染 3 条并能在有序/无序间切换', list.n1 === 'ul' && list.items === 3 && list.n2 === 'ol', JSON.stringify(list));

  // 8 按钮预设：描边 / 胶囊
  const btn = await page.evaluate(async () => {
    const el = addElement('button'); el.x = 60; el.y = 680; refreshElement(el); select(el.id);
    await new Promise((r) => setTimeout(r, 160));
    const sel = [...document.querySelectorAll('#sidebarRight select')].find((s) => [...s.options].some((o) => /pill|胶囊/i.test(o.textContent)));
    if (!sel) return { found: false };
    const setStyle = async (v) => { sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true })); await new Promise((r) => setTimeout(r, 160)); };
    await setStyle('outline');
    const outline = { bg: document.querySelector('.da-el--button').style.background, bw: document.querySelector('.da-el--button').style.borderWidth };
    await setStyle('pill');
    const pill = { radius: getComputedStyle(document.querySelector('.da-el--button')).borderRadius, bg: document.querySelector('.da-el--button').style.background };
    return { found: true, outline, pill, count: [...sel.options].length };
  });
  ok('按钮样式可选 6 种，描边无底色有边框、胶囊为全圆角',
    btn.found && btn.count === 6 && /none|transparent|rgba\(0, 0, 0, 0\)/.test(btn.outline.bg) && parseFloat(btn.outline.bw) === 2 && parseFloat(btn.pill.radius) >= 100, JSON.stringify(btn));

  // 9 页面主题：应用第 2 套（深海蓝）
  const theme = await page.evaluate(async () => {
    const before = document.querySelector('#page').style.background;
    applyThemePreset('ocean');
    await new Promise((r) => setTimeout(r, 200));
    const page = document.querySelector('#page');
    return {
      before, now: page.style.background, id: page.getAttribute('data-theme-id'),
      accentVar: page.style.getPropertyValue('--da-accent').trim(),
      projectTheme: state.project.page.theme, projectAccent: state.project.page.accent
    };
  });
  ok('应用主题后页面背景/强调色/主题标记都变了',
    theme.id === 'ocean' && theme.projectTheme === 'ocean' && theme.projectAccent === '#1d5b8f' &&
    theme.accentVar === '#1d5b8f' && theme.now !== theme.before, JSON.stringify(theme));

  // 10 新加的按钮/进度条用主题强调色
  const accentNew = await page.evaluate(() => {
    const b = addElement('button');
    const pr = addElement('progress');
    const bd = addElement('badge');
    return { b: b.props.bgColor, p: pr.props.barColor, d: bd.props.badgeColor };
  });
  ok('主题强调色成为新按钮/进度条/标签的默认色',
    accentNew.b === '#1d5b8f' && accentNew.p === '#1d5b8f' && accentNew.d === '#1d5b8f', JSON.stringify(accentNew));

  // 11 主题库弹窗有 10 套
  const gallery = await page.evaluate(async () => {
    openThemeGallery();
    await new Promise((r) => setTimeout(r, 200));
    const cards = document.querySelectorAll('#modalRoot .theme-card');
    const ids = [...cards].map((c) => c.getAttribute('data-theme'));
    closeModal();
    return { n: cards.length, ids, themes: PAGE_THEMES.length };
  });
  ok('主题库弹窗列出 10 套主题', gallery.n === 10 && gallery.themes === 10, gallery.ids.join(','));

  // 12 网格步长 16：开网格拖动落点按 16 对齐
  const grid = await page.evaluate(async () => {
    const el = state.project.elements.find((e) => e.type === 'badge');
    el.x = 203; el.y = 517;
    refreshElement(el); select(el.id);
    state.grid = true; state.gridStep = 16; renderPage();
    const node = document.querySelector('.da-el--badge');
    const r = node.getBoundingClientRect();
    return { cx: r.x + 10, cy: r.y + 10, zoom: state.zoom };
  });
  await page.mouse.move(grid.cx, grid.cy);
  await page.mouse.down();
  await page.mouse.move(grid.cx + 5 * grid.zoom, grid.cy + 5 * grid.zoom, { steps: 6 });
  await sleep(150);
  const snapped = await page.evaluate(() => {
    const el = state.project.elements.find((e) => e.type === 'badge');
    return { x: el.x, y: el.y, step: state.gridStep };
  });
  await page.mouse.up();
  ok('网格步长 16 时落点按 16 对齐', snapped.step === 16 && snapped.x % 16 === 0 && snapped.y % 16 === 0, JSON.stringify(snapped));

  // 13 导出带着主题与强调色，且没有 undefined
  const exp = await page.evaluate(() => {
    const html = buildExportHTML();
    return {
      accent: /--da-accent:#1d5b8f/.test(html),
      themeId: /data-theme-id="ocean"/.test(html),
      alert: /class="da-alert da-alert--info"/.test(html),
      stat: /class="da-stat"/.test(html),
      quote: /class="da-quote"/.test(html),
      list: /class="da-list"/.test(html),
      clean: !/undefined/.test(html)
    };
  });
  ok('导出包含 4 个新模块、主题标记与强调色变量',
    exp.accent && exp.themeId && exp.alert && exp.stat && exp.quote && exp.list && exp.clean, JSON.stringify(exp));

  // 14 模板库新增两套
  const tpl = await page.evaluate(() => ({
    n: document.querySelectorAll('#templateList .template-card').length,
    ids: (window.TEMPLATES || []).map((t) => t.id),
    en: Object.keys(window.TEMPLATE_EN || {})
  }));
  ok('模板库 10 套并含数据看板/新品发布页/定价页/关于页',
    tpl.n === 10 && tpl.ids.includes('dashboard') && tpl.ids.includes('launch') &&
    tpl.ids.includes('pricingPage') && tpl.ids.includes('aboutPage') &&
    tpl.en.includes('dashboard') && tpl.en.includes('launch') &&
    tpl.en.includes('pricingPage') && tpl.en.includes('aboutPage'), tpl.ids.join(','));

  ok('无控制台错误', errors.length === 0, errors.slice(0, 2).join(' | '));

  const failed = results.filter((r) => !r.pass);
  console.log(`\n== ${results.length - failed.length}/${results.length} PASS ==`);
  fs.writeFileSync(path.join(__dirname, 'result-v5.json'), JSON.stringify({ results, errors }, null, 2), 'utf8');
  await browser.close();
  server.close();
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error('CRASH', e); process.exit(2); });
