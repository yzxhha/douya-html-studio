const http = require('http'), fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const ROOT = path.join(__dirname, '..', 'app', 'assets', 'www');
const PORT = 8889;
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
(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: 'new', protocolTimeout: 120000, args: ['--no-sandbox', '--disable-gpu'] });
  for (const s of [{ tag: 'g360', w: 360, h: 640, guide: true }, { tag: 's412', w: 412, h: 915, guide: false }]) {
    const page = await browser.newPage();
    await page.setViewport({ width: s.w, height: s.h, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await page.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'networkidle0' });
    await sleep(900);
    if (!s.guide) {
      await page.evaluate(() => { const b = [...document.querySelectorAll('#modalRoot button')].find(x => /开始制作/.test(x.textContent)); if (b) b.click(); });
      await sleep(400);
      await page.evaluate(() => { select(state.project.elements[0].id); });
      await sleep(600);
    }
    await page.screenshot({ path: path.join(__dirname, 'shot-' + s.tag + '.png') });
    const box = await page.evaluate(() => {
      const m = document.querySelector('#modalRoot .modal');
      if (!m) return null;
      const r = m.getBoundingClientRect();
      const body = m.querySelector('.modal-body');
      return { w: Math.round(r.width), h: Math.round(r.height), iw: window.innerWidth, ih: window.innerHeight, overflowY: body ? body.scrollHeight - body.clientHeight : 0 };
    });
    console.log(s.tag, JSON.stringify(box));
    await page.close();
  }
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });

