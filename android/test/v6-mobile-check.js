/* 安卓（手机宽度）下 v6.0.0 功能的冒烟检查：新模块渲染、更多菜单、页面弹窗、模块分类在小屏隐藏 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', 'app', 'assets', process.env.DOUYA_TEST_WWW || 'www');
const PORT = Number(process.env.DOUYA_TEST_PORT || 8950);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
function findBrowser() {
  return [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
  ].find((f) => fs.existsSync(f));
}
const results = [];
const ok = (n, pass, extra) => { results.push({ n, pass }); console.log((pass ? 'PASS ' : 'FAIL ') + n + (extra ? '  -> ' + extra : '')); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-gpu'] });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('dialog', (d) => d.accept());
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(() => {
    window.AndroidBridge = { saveFile: function () { return true; }, appVersion: function () { return '2.0.0'; } };
  });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle0' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(1200);
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('#modalRoot button')].find((x) => /primary/i.test(x.className));
    if (b) b.click();
  });
  await sleep(600);

  const base = await page.evaluate(() => ({
    ver: window.APP_VERSION,
    mods: window.MODULES.length,
    tpl: window.TEMPLATES.length,
    catsHidden: getComputedStyle(document.querySelector('#moduleCats')).display === 'none'
  }));
  ok('手机端版本 6.0.0 / 34 模块 / 10 模板，分类条在小屏隐藏',
    base.ver === '6.0.0' && base.mods === 34 && base.tpl === 10 && base.catsHidden, JSON.stringify(base));

  const mods = await page.evaluate(() => {
    state.project = newProject('mobile v6');
    if (window.V6 && V6.ensurePages) V6.ensurePages(state.project);
    const chart = addElement('chart', 200, 200); chart.x = 20; chart.y = 20;
    const qr = addElement('qr', 200, 400); qr.x = 20; qr.y = 240;
    const tabs = addElement('tabs', 200, 600); tabs.x = 20; tabs.y = 420;
    renderPage();
    return {
      els: state.project.elements.length,
      chart: !!document.querySelector('.da-chart svg path, .da-chart svg rect'),
      qr: !!document.querySelector('.da-qr svg path'),
      tabs: document.querySelectorAll('.da-tabs .da-tab-btn').length
    };
  });
  ok('手机端能添加并渲染图表 / 二维码 / 选项卡',
    mods.els === 3 && mods.chart && mods.qr && mods.tabs === 3, JSON.stringify(mods));

  const more = await page.evaluate(() => {
    V6.openMore();
    const n = document.querySelectorAll('.v6-row-actions .tb').length;
    const fits = document.querySelector('.modal').getBoundingClientRect().width <= window.innerWidth;
    closeModal();
    return { n, fits };
  });
  ok('手机端「更多」菜单能打开且不超屏', more.n >= 8 && more.fits, JSON.stringify(more));

  const pages = await page.evaluate(() => {
    V6.openPages();
    const items = document.querySelectorAll('.v6-page-item').length;
    closeModal();
    V6.addPage();
    return { items, after: state.project.pages.length };
  });
  ok('手机端页面弹窗能列页面并新增一页', pages.items >= 1 && pages.after === 2, JSON.stringify(pages));

  const chk = await page.evaluate(() => {
    const issues = V6.selfCheck();
    V6.openCheck();
    const shown = document.querySelectorAll('.modal ul li').length;
    closeModal();
    return { n: issues.length, shown: shown > 0 || issues.length === 0 };
  });
  ok('手机端自检弹窗可用', chk.shown, JSON.stringify(chk));

  ok('无 JS 报错', errors.length === 0, errors.slice(0, 2).join(' | '));

  const failed = results.filter((r) => !r.pass);
  console.log(`\n== ${results.length - failed.length}/${results.length} PASS ==`);
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
