/* 临时脚本：把每个模板都套用一遍并截图，检查英文文案有没有把排版撑坏 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', process.env.DOUYA_TEST_APP || 'app-en');
const PORT = 8912;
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
  await page.setViewport({ width: 1400, height: 1100 });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.da-el');

  // 用画布 100% 查看每个模板，检查文字块有没有溢出/重叠
  for (const idx of [1, 2, 3]) {
    await page.evaluate((i) => {
      var t = TEMPLATES[i];
      state.project = t.build();
      state.sel = null;
      renderPage();
      document.querySelectorAll('.guide-modal,.modal-root .modal').forEach(function (m) { m.remove(); });
    }, idx);
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: path.join(__dirname, 'en-template-' + idx + '.png'), fullPage: false });
    // 检查文字块内的内容有没有超出自身高度
    const overflow = await page.evaluate(() => {
      return state.project.elements.filter(function (e) {
        if (e.type !== 'text' && e.type !== 'button') return false;
        var n = document.querySelector('.da-el[data-id="' + e.id + '"]');
        if (!n) return false;
        return n.scrollHeight > n.clientHeight + 2 || n.scrollWidth > n.clientWidth + 2;
      }).map(function (e) { return { type: e.type, text: (e.props.text || '').slice(0, 40), h: e.h, w: e.w }; });
    });
    console.log('template ' + idx + ' overflow: ' + JSON.stringify(overflow));
  }
  await browser.close();
  server.close();
})();
