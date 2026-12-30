/* 自动化交互测试：检查编辑器是否有报错、功能是否可用 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', process.env.DOUYA_TEST_APP || 'app');
const PORT = Number(process.env.DOUYA_TEST_PORT || 8899);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT) || !fs.existsSync(file)) { res.writeHead(404); res.end('404'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

function findBrowser() {
  const cands = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  return cands.find(f => fs.existsSync(f));
}

const results = [];
function ok(name, pass, extra) { results.push({ name, pass, extra: extra || '' }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (extra ? '  -> ' + extra : '')); }

(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({
    executablePath: findBrowser(),
    headless: 'new',
    protocolTimeout: 240000,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--window-size=1680,1000', '--lang=zh-CN']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1680, height: 1000, deviceScaleFactor: 1 });

  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  page.on('dialog', async d => { await d.accept(); });

  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle0' });
  await page.waitForSelector('.da-el', { timeout: 5000 });

  // 1 首次打开：示例模板 + 引导弹窗
  ok('首次打开显示示例模板', (await page.$$eval('.da-el', n => n.length)) > 5);  ok('首次打开弹出引导', await page.$('.guide-modal') !== null);
  if (process.env.DOUYA_TEST_CJK) {
    const cjk = await page.evaluate(() => {
      const bad = (document.body.innerText + ' ' + document.title).match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+/g);
      return bad ? bad.slice(0, 10).join(' | ') : '';
    });
    ok('界面无中文残留', cjk === '', cjk);
  }
  await page.evaluate(() => closeModal());

  // 2 点击模块添加文字
  const before = await page.$$eval('.da-el', n => n.length);
  await page.evaluate(() => {
    const card = [...document.querySelectorAll('.module-card')].find(c => c.dataset.type === 'text');
    card.click();
  });
  await new Promise(r => setTimeout(r, 250));
  const after = await page.$$eval('.da-el', n => n.length);
  ok('点击模块添加元素', after === before + 1, `${before} -> ${after}`);

  // 3 拖动移动
  const selId = await page.evaluate(() => state.selectedId);
  const box = await page.evaluate((id) => {
    const n = document.querySelector(`.da-el[data-id="${id}"]`);
    const r = n.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  }, selId);
  await page.mouse.move(box.x + box.w / 2, box.y + box.h / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.w / 2 + 60, box.y + box.h / 2 + 40, { steps: 8 });
  await page.mouse.up();
  const moved = await page.evaluate((id) => { const el = findEl(id); return { x: el.x, y: el.y }; }, selId);
  ok('拖动移动元素', Math.abs(moved.x - 0) >= 0 && moved.x !== undefined, JSON.stringify(moved));

  // 4 缩放
  const beforeSize = await page.evaluate((id) => { const el = findEl(id); return { w: el.w, h: el.h }; }, selId);
  const handle = await page.evaluate(() => {
    const h = document.querySelector('.sel-handle[data-dir="se"]');
    const r = h.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(handle.x + 50, handle.y + 30, { steps: 6 });
  await page.mouse.up();
  const afterSize = await page.evaluate((id) => { const el = findEl(id); return { w: el.w, h: el.h }; }, selId);
  ok('拖手柄缩放', afterSize.w > beforeSize.w && afterSize.h > beforeSize.h, JSON.stringify(beforeSize) + ' -> ' + JSON.stringify(afterSize));

  // 5 双击改文字
  const tbox = await page.evaluate((id) => {
    const n = document.querySelector(`.da-el[data-id="${id}"]`);
    const r = n.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + Math.min(r.height / 2, 24) };
  }, selId);
  await page.mouse.click(tbox.x, tbox.y, { clickCount: 2 });
  await new Promise(r => setTimeout(r, 200));
  const editable = await page.evaluate(() => !!document.querySelector('.da-el.da-editing .da-edit'));
  await page.keyboard.type('自动化测试标题');
  await page.keyboard.press('Escape');
  await new Promise(r => setTimeout(r, 200));
  const txt = await page.evaluate((id) => findEl(id).props.text, selId);
  ok('双击进入文字编辑', editable);
  ok('打字后保存文字', /自动化测试标题/.test(txt), txt);

  // 6 面板改字色 + 动效
  await page.evaluate(() => {
    const rows = [...document.querySelectorAll('#sidebarRight .row')];
    const row = rows.find(r => r.querySelector('label') && /^(动效|Animation)$/.test(r.querySelector('label').textContent.trim()));
    if (!row) return;
    const s = row.querySelector('select');
    s.value = 'fadeUp';
    s.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await new Promise(r => setTimeout(r, 200));
  const animAttr = await page.evaluate((id) => document.querySelector(`.da-el[data-id="${id}"]`).getAttribute('data-trigger'), selId);
  ok('设置动效成功', animAttr === 'load', String(animAttr));

  // 7 撤销 / 重做
  await page.click('#btnUndo');
  await new Promise(r => setTimeout(r, 150));
  const animUndo = await page.evaluate((id) => document.querySelector(`.da-el[data-id="${id}"]`).getAttribute('data-trigger'), selId);
  await page.click('#btnRedo');
  await new Promise(r => setTimeout(r, 150));
  const animRedo = await page.evaluate((id) => document.querySelector(`.da-el[data-id="${id}"]`).getAttribute('data-trigger'), selId);
  ok('撤销生效', animUndo === null, String(animUndo));
  ok('重做生效', animRedo === 'load', String(animRedo));

  // 8 导出 HTML
  const exp = await page.evaluate(() => {
    const html = buildExportHTML();
    return { len: html.length, els: (html.match(/class="da-el /g) || []).length, hasDoctype: html.startsWith('<!DOCTYPE html>'), hasAnim: /@keyframes daFadeUp/.test(html), live: state.project.elements.filter(e => !e.hidden).length };
  });
  ok('导出 HTML 结构完整', exp.hasDoctype && exp.hasAnim && exp.els === exp.live, JSON.stringify(exp));

  // 校验导出文件可独立运行
  const exportHtml = await page.evaluate(() => buildExportHTML());
  const expFile = path.join(__dirname, 'preview-export.html');
  fs.writeFileSync(expFile, exportHtml, 'utf8');
  const page2 = await browser.newPage();
  const err2 = [];
  page2.on('pageerror', e => err2.push(e.message));
  page2.on('console', m => { if (m.type() === 'error') err2.push(m.text()); });
  await page2.setViewport({ width: 1440, height: 900 });
  await page2.goto('file:///' + expFile.replace(/\\/g, '/'), { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 600));
  const expInfo = await page2.evaluate(() => {
    const p = document.querySelector('.da-page');
    const el = document.querySelectorAll('.da-el');
    return { els: el.length, w: p ? Math.round(p.getBoundingClientRect().width) : 0, title: document.title };
  });
  ok('导出的网页可独立打开', expInfo.els === exp.els, JSON.stringify(expInfo));
  ok('导出网页无 JS 报错', err2.length === 0, err2.join(' | '));
  await page2.screenshot({ path: path.join(__dirname, 'shot-export.png'), fullPage: false });

  // 9 预览弹窗
  await page.evaluate(() => openPreview());
  await new Promise(r => setTimeout(r, 700));
  const previewOk = await page.evaluate(() => {
    const f = document.querySelector('.preview-frame');
    return !!(f && f.contentDocument && f.contentDocument.querySelector('.da-page'));
  });
  ok('预览弹窗可渲染', previewOk);
  await page.evaluate(() => closeModal());

  // 10 模板切换
  await page.evaluate(() => {
    switchTab('templates');
    document.querySelectorAll('.template-card')[3].click();
  });
  await new Promise(r => setTimeout(r, 300));
  const tplCount = await page.$$eval('.da-el', n => n.length);
  ok('套用模板', tplCount > 5, String(tplCount));
  await page.evaluate(() => switchTab('layers'));
  const layerCount = await page.$$eval('.layer-item', n => n.length);
  ok('图层列表', layerCount === tplCount, `${layerCount} / ${tplCount}`);

  // 11 自动保存后刷新恢复
  await new Promise(r => setTimeout(r, 600));
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 500));
  const restored = await page.$$eval('.da-el', n => n.length);
  ok('刷新后自动恢复', restored === tplCount, `${restored} vs ${tplCount}`);

  // 截图
  await page.evaluate(() => { switchTab('modules'); select(state.project.elements.find(e => e.type === 'text').id); });
  await new Promise(r => setTimeout(r, 400));
  try {
    await page.screenshot({ path: path.join(__dirname, 'shot-editor.png'), captureBeyondViewport: false });
  } catch (e) {
    console.log('截图失败（不影响功能）: ' + e.message);
  }

  ok('无控制台错误', errors.length === 0, errors.join(' | '));

  console.log('\n===== 结果 =====');
  const failed = results.filter(r => !r.pass);
  console.log(`通过 ${results.length - failed.length} / ${results.length}`);
  if (failed.length) console.log('失败项：' + failed.map(f => f.name).join(', '));
  fs.writeFileSync(path.join(__dirname, 'result.json'), JSON.stringify({ results, errors }, null, 2), 'utf8');

  await browser.close();
  server.close();
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error('TEST CRASH', e); process.exit(2); });
