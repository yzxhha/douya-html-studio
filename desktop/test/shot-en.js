/* 临时脚本：给英文版桌面界面截图，人工确认排版没被更长的英文撑坏 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', 'app-en');
const PORT = 8911;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

const browserPath = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].find((f) => fs.existsSync(f));

(async () => {
  await new Promise((r) => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: browserPath, headless: 'new', args: ['--no-sandbox', '--lang=en-US'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1680, height: 1000 });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.da-el');
  await page.screenshot({ path: path.join(__dirname, 'en-guide.png') });
  await page.evaluate(() => closeModal());
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => select(state.project.elements.find((e) => e.type === 'text').id));
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: path.join(__dirname, 'en-editor.png') });
  await browser.close();
  server.close();
  console.log('ok');
})();
