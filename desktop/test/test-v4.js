/* v4.0.0 新功能验证：表格 / 进度条 / 标签 / 网格吸附 / 导出 SEO meta */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', process.env.DOUYA_TEST_APP || 'app');
const PORT = Number(process.env.DOUYA_TEST_PORT || 8898);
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

  // 1 版本
  const ver = await page.evaluate(() => ({ meta: document.querySelector('meta[name=version]').content, app: window.APP_VERSION }));
  ok('版本号 meta 与 APP_VERSION 一致', ver.meta === ver.app && /^\d+\.\d+\.\d+$/.test(ver.app), JSON.stringify(ver));

  // 2 三个新模块出现在模块库
  const mods = await page.evaluate(() => [...document.querySelectorAll('.module-card')].map((c) => c.dataset.type));
  ok('模块库含表格/进度条/标签', ['table', 'progress', 'badge'].every((t) => mods.includes(t)), mods.join(','));

  // 3 表格渲染
  await page.evaluate(() => {
    state.project.elements = [];
    renderPage(); buildPanel(); refreshLayers();
  });
  await sleep(200);
  await page.evaluate(() => { const el = addElement('table'); el.x = 80; el.y = 80; refreshElement(el); select(el.id); });
  await sleep(300);
  const tbl = await page.evaluate(() => {
    const n = document.querySelector('.da-el--table');
    const th = n.querySelectorAll('th'), td = n.querySelectorAll('td');
    const html = buildExportHTML();
    return { th: th.length, td: td.length, first: th[0] && th[0].textContent, inExport: /class="da-table"/.test(html) };
  });
  ok('表格首行是表头、其余是单元格', tbl.th === 3 && tbl.td === 6 && tbl.first.length > 0, JSON.stringify(tbl));
  ok('表格进入导出文件', tbl.inExport);

  // 4 表格内容可改
  const tblEdit = await page.evaluate(async () => {
    const ta = [...document.querySelectorAll('#sidebarRight textarea')].find((t) => (t.value || '').includes('|'));
    if (!ta) return { ok: false };
    ta.value = 'A|B\n1|2';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 150));
    const n = document.querySelector('.da-el--table');
    return { ok: n.querySelectorAll('th').length === 2 && n.querySelectorAll('td').length === 2 };
  });
  ok('面板可改表格内容', tblEdit.ok, JSON.stringify(tblEdit));

  // 5 进度条
  await page.evaluate(() => { const el = addElement('progress'); el.x = 80; el.y = 420; refreshElement(el); select(el.id); });
  await sleep(300);
  const prog = await page.evaluate(() => {
    const bar = document.querySelector('.da-el--progress .da-progress-bar');
    const num = document.querySelector('.da-el--progress .da-progress-num');
    return { w: bar && bar.style.width, num: num && num.textContent.trim() };
  });
  ok('进度条按百分比渲染', prog.w === '68%' && /68/.test(prog.num), JSON.stringify(prog));

  // 6 标签
  await page.evaluate(() => { const el = addElement('badge'); el.x = 80; el.y = 520; refreshElement(el); select(el.id); });
  await sleep(300);
  const badge = await page.evaluate(() => {
    const b = document.querySelector('.da-el--badge .da-badge');
    return { text: b && b.textContent.trim(), bg: b && b.style.background, radius: getComputedStyle(b).borderRadius };
  });
  ok('标签是圆角胶囊并带文字', badge.text && badge.bg && badge.radius !== '0px', JSON.stringify(badge));

  // 7 网格吸附：开网格后拖动落点按 8px 对齐
  const grid = await page.evaluate(async () => {
    const el = state.project.elements.find((e) => e.type === 'badge');
    el.x = 203; el.y = 517;
    refreshElement(el); select(el.id);
    state.grid = true; renderPage();
    const node = document.querySelector('.da-el--badge');
    const r = node.getBoundingClientRect();
    return { cx: r.x + 10, cy: r.y + 10, zoom: state.zoom, x0: el.x, y0: el.y };
  });
  await page.mouse.move(grid.cx, grid.cy);
  await page.mouse.down();
  await page.mouse.move(grid.cx + 3 * grid.zoom, grid.cy + 3 * grid.zoom, { steps: 6 });
  await sleep(150);
  const snapped = await page.evaluate(() => {
    const el = state.project.elements.find((e) => e.type === 'badge');
    return { x: el.x, y: el.y };
  });
  await page.mouse.up();
  ok('打开网格后落点按 8px 对齐', snapped.x % 8 === 0 && snapped.y % 8 === 0, JSON.stringify(snapped));

  // 8 导出 SEO meta
  const seo = await page.evaluate(() => {
    state.project.desc = 'A portfolio page built with Douya HTML Studio';
    state.project.keywords = 'portfolio,html,no-code';
    const html = buildExportHTML();
    return {
      desc: /<meta name="description" content="A portfolio page built with Douya HTML Studio">/.test(html),
      kws: /<meta name="keywords" content="portfolio,html,no-code">/.test(html),
      og: /<meta property="og:title"/.test(html) && /<meta property="og:description"/.test(html),
      clean: !/undefined/.test(html)
    };
  });
  ok('导出写入 description / keywords / og 卡片', seo.desc && seo.kws && seo.og && seo.clean, JSON.stringify(seo));

  // 9 未填描述时不写空 meta
  const noSeo = await page.evaluate(() => {
    state.project.desc = ''; state.project.keywords = '';
    const html = buildExportHTML();
    return { hasDesc: /name="description"/.test(html), hasKw: /name="keywords"/.test(html) };
  });
  ok('没填就不写空 meta', !noSeo.hasDesc && !noSeo.hasKw, JSON.stringify(noSeo));

  ok('无控制台错误', errors.length === 0, errors.slice(0, 2).join(' | '));

  const failed = results.filter((r) => !r.pass);
  console.log(`\n== ${results.length - failed.length}/${results.length} PASS ==`);
  fs.writeFileSync(path.join(__dirname, 'result-v4.json'), JSON.stringify({ results, errors }, null, 2), 'utf8');
  await browser.close();
  server.close();
  process.exit(failed.length ? 1 : 0);
})().catch((e) => { console.error('CRASH', e); process.exit(2); });
