const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = path.join(__dirname, '..', 'app', 'assets', 'www');
const PORT = 8890;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));
function findBrowser() {
  const cands = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ].filter(Boolean);
  return cands.find(f => fs.existsSync(f));
}
const sizes = [
  { n: '360x640 小屏', w: 360, h: 640 },
  { n: '390x844 iPhone', w: 390, h: 844 },
  { n: '412x915 安卓常见', w: 412, h: 915 },
  { n: '844x390 横屏', w: 844, h: 390 },
  { n: '768x1024 平板', w: 768, h: 1024 }
];
(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: 'new', protocolTimeout: 120000, args: ['--no-sandbox', '--disable-gpu'] });
  let pass = 0, fail = 0;
  for (const s of sizes) {
    const page = await browser.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: 1, isMobile: s.w < 700, hasTouch: true });
    await page.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'networkidle0' });
    await sleep(600);
    await page.evaluate(() => { const r = document.querySelector('#modalRoot'); if (r) { r.innerHTML = ''; r.classList.remove('show'); } });
    await sleep(200);
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const st = document.querySelector('.stage').getBoundingClientRect();
      const lf = document.querySelector('.sidebar.left').getBoundingClientRect();
      const tb = document.querySelector('.topbar').getBoundingClientRect();
      const cards = [...document.querySelectorAll('.module-card')];
      const cut = cards.filter(c => { const r = c.getBoundingClientRect(); return r.right > window.innerWidth + 1 || r.left < -1; }).length;
      return {
        sw: de.scrollWidth, iw: window.innerWidth, sh: de.scrollHeight, ih: window.innerHeight,
        topH: Math.round(tb.height), stageH: Math.round(st.height), leftH: Math.round(lf.height),
        stageTop: Math.round(st.top), leftTop: Math.round(lf.top), cutCards: cut, cards: cards.length,
        mobileCss: !!document.querySelector('link[href*="mobile.css"]')
      };
    });
    const bad = [];
    if (m.sw > m.iw + 1) bad.push('横向溢出 ' + m.sw + '>' + m.iw);
    if (m.sh > m.ih + 2) bad.push('纵向溢出 ' + m.sh + '>' + m.ih);
    if (m.stageTop >= m.leftTop) bad.push('布局非上下结构');
    if (m.stageH < 120) bad.push('画布过矮 ' + m.stageH);
    if (errs.length) bad.push('JS错误 ' + errs[0]);
    console.log((bad.length ? 'FAIL ' : 'PASS ') + s.n + '  ' + JSON.stringify(m) + (bad.length ? '  << ' + bad.join('; ') : ''));
    if (bad.length) fail++; else pass++;
    await page.close();
  }
  console.log('\n== ' + pass + '/' + (pass + fail) + ' PASS ==');
  await browser.close(); server.close();
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });

