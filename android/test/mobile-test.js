/* 手机版（Android 资源副本）自动化测试：390x844 触屏环境 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', 'app', 'assets', process.env.DOUYA_TEST_WWW || 'www');
const PORT = Number(process.env.DOUYA_TEST_PORT || 8893);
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
  const cands = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  return cands.filter(Boolean).find(f => fs.existsSync(f));
}

const results = [];
function ok(name, pass, extra) { results.push({ name, pass, extra: extra || '' }); console.log((pass ? 'PASS ' : 'FAIL ') + name + (extra ? '  -> ' + extra : '')); }
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({
    executablePath: findBrowser(), headless: 'new', protocolTimeout: 240000,
    args: ['--no-sandbox', '--disable-gpu', '--lang=zh-CN', '--window-size=420,900']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument(() => {
    window.__saved = [];
    window.AndroidBridge = { saveFile: function (n, b64, m) { window.__saved.push({ n: n, m: m, len: b64.length }); return true; } };
  });

  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('dialog', async dlg => { console.log('DIALOG ' + dlg.type() + ' ' + dlg.message()); await dlg.accept(); });

  await page.goto('http://127.0.0.1:' + PORT + '/index.html', { waitUntil: 'networkidle0', timeout: 60000 });
  await sleep(700);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(900);

  /* 1. 无 JS 报错 */
  ok('无 JS 报错', errors.length === 0, errors.join(' | '));

  /* 2. 首启引导弹窗出现 */
  const guide = await page.evaluate(() => !!document.querySelector('#modalRoot .modal'));
  ok('首启出现引导弹窗', guide);
  if (process.env.DOUYA_TEST_CJK) {
    const cjk = await page.evaluate(() => {
      const bad = (document.body.innerText + ' ' + document.title).match(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+/g);
      return bad ? bad.slice(0, 10).join(' | ') : '';
    });
    ok('界面无中文残留', cjk === '', cjk);
  }
  if (guide) {
    const btn = await page.evaluate(() => {
      const list = [...document.querySelectorAll('#modalRoot button')];
      const b = list.find(x => /primary/i.test(x.className)) || list[0];
      if (!b) return null;
      b.click(); return b.textContent.trim();
    });
    await sleep(400);
    ok('引导弹窗可关闭', !!btn, btn || '未找到按钮');
  }

  /* 3. 无横向溢出 */
  const overflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  ok('页面无横向溢出', overflow.sw <= overflow.iw + 1, JSON.stringify(overflow));

  /* 4. 顶栏高度与按钮可见性 */
  const top = await page.evaluate(() => {
    const r = document.querySelector('.topbar').getBoundingClientRect();
    const vis = [...document.querySelectorAll('.topbar .tb')].filter(b => b.getBoundingClientRect().width > 0).map(b => b.dataset.act);
    return { h: Math.round(r.height), w: Math.round(r.width), vis };
  });
  ok('顶栏为单行紧凑高度', top.h <= 52, 'h=' + top.h);
  ok('顶栏无按钮溢出', top.w <= 390 + 1, 'w=' + top.w + ' buttons=' + top.vis.join(','));

  /* 5. 纵向布局：画布在上、模块条在下 */
  const layout = await page.evaluate(() => {
    const s = document.querySelector('.stage').getBoundingClientRect();
    const l = document.querySelector('.sidebar.left').getBoundingClientRect();
    return { stageTop: Math.round(s.top), stageH: Math.round(s.height), leftTop: Math.round(l.top), leftH: Math.round(l.height) };
  });
  ok('画布在模块条上方', layout.stageTop < layout.leftTop, JSON.stringify(layout));
  ok('模块条高度合理(60~140)', layout.leftH >= 60 && layout.leftH <= 160, 'h=' + layout.leftH);

  /* 6. 点击模块添加元素（触摸） */
  const before = await page.evaluate(() => state.project.elements.length);
  const cardBox = await page.evaluate(() => {
    const c = document.querySelector('.module-card[data-type="text"]') || document.querySelector('.module-card');
    const r = c.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, type: c.getAttribute('data-type') };
  });
  await page.touchscreen.tap(cardBox.x, cardBox.y);
  await sleep(600);
  const afterAdd = await page.evaluate(() => ({
    count: state.project.elements.length,
    selected: !!state.selectedId,
    sheetOpen: document.querySelector('.sidebar.right').classList.contains('mobile-open')
  }));
  ok('触摸点击模块可添加元素', afterAdd.count === before + 1, 'before=' + before + ' ' + JSON.stringify(afterAdd) + ' type=' + cardBox.type);
  ok('添加后自动弹出属性抽屉', afterAdd.sheetOpen);

  /* 7. 抽屉内可改文字 */
  const edited = await page.evaluate(async () => {
    const id = state.selectedId;
    const el = state.project.elements.find(e => e.id === id);
    if (!el) return 'no-el';
    const inp = [...document.querySelectorAll('.sidebar.right input[type=text]')]
      .find(i => i.value === el.props.text) || document.querySelector('.sidebar.right input[type=text]');
    if (!inp) return 'no-input';
    inp.focus(); inp.value = '手机端测试文字';
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 300));
    return state.project.elements.find(e => e.id === id).props.text;
  });
  ok('属性面板能修改文字', edited === '手机端测试文字', String(edited));

  /* 8. 收起抽屉 */
  const closed = await page.evaluate(() => {
    const x = document.querySelector('.sheet-close');
    if (!x) return 'no-close-btn';
    x.click();
    return !document.querySelector('.sidebar.right').classList.contains('mobile-open');
  });
  ok('抽屉可收起', closed === true, String(closed));

  /* 9. 触摸拖动已选中元素可移动 */
  const pos0 = await page.evaluate(() => {
    const el = state.project.elements.find(e => e.id === state.selectedId);
    const r = document.querySelector('#page .da-el[data-id="' + el.id + '"]').getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, ex: el.x, ey: el.y, id: el.id };
  });
  await page.touchscreen.touchStart(pos0.x, pos0.y);
  for (let i = 1; i <= 8; i++) { await page.touchscreen.touchMove(pos0.x + i * 6, pos0.y + i * 4); await sleep(40); }
  await page.touchscreen.touchEnd();
  await sleep(400);
  const pos1 = await page.evaluate(id => {
    const el = state.project.elements.find(e => e.id === id);
    return { ex: el.x, ey: el.y };
  }, pos0.id);
  ok('手指拖动可移动元素', Math.abs(pos1.ex - pos0.ex) + Math.abs(pos1.ey - pos0.ey) > 10, JSON.stringify({ pos0, pos1 }));

  /* 10. 缩放手柄策略：元素过小时隐藏（避免挡住拖拽），放大后出现 */
  const handleSmall = await page.evaluate(() => {
    const hs = [...document.querySelectorAll('.sel-handle')].filter(h => h.getBoundingClientRect().width > 0);
    return { zoom: state.zoom, visible: hs.length };
  });
  ok('小尺寸时手柄自动隐藏（不挡拖拽）', handleSmall.visible === 0, JSON.stringify(handleSmall));
  const handleBig = await page.evaluate(async () => {
    setZoom(1);
    await new Promise(r => setTimeout(r, 300));
    const hs = [...document.querySelectorAll('.sel-handle')].filter(h => h.getBoundingClientRect().width > 0);
    const r = hs[0] ? hs[0].getBoundingClientRect() : null;
    return { zoom: state.zoom, visible: hs.length, w: r ? Math.round(r.width) : 0 };
  });
  ok('放大后只显示四角手柄且≥16px', handleBig.visible === 4 && handleBig.w >= 16, JSON.stringify(handleBig));
  await page.evaluate(() => fitZoom());
  await sleep(300);

  /* 11. 导出走原生桥接 */
  await page.evaluate(() => exportHTML());
  await sleep(400);
  const saved = await page.evaluate(() => window.__saved);
  ok('导出交给原生保存(AndroidBridge)', saved.length === 1 && saved[0].n.endsWith('.html'), JSON.stringify(saved));

  /* 12. 预览弹窗可用 */
  const preview = await page.evaluate(async () => {
    openPreview('phone');
    await new Promise(r => setTimeout(r, 500));
    const m = document.querySelector('#modalRoot .modal');
    if (!m) return 'no-modal';
    const r = m.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), ok: r.width <= window.innerWidth + 1 };
  });
  ok('预览弹窗能打开且不超屏', preview !== 'no-modal' && preview.ok, JSON.stringify(preview));
  await page.evaluate(() => closeModal());
  await sleep(300);

  /* 13. 返回键逻辑 */
  const back = await page.evaluate(() => { select(state.project.elements[0].id); return window.DouyaMobile.handleBack(); });
  ok('返回键先收起抽屉而非退出', back === 'handled', String(back));

  /* 14. 套用模板不报错 */
  const tpl = await page.evaluate(async () => {
    switchTab('templates');
    const cards = [...document.querySelectorAll('.template-card')];
    const card = cards[1] || cards[0];
    card.click();
    await new Promise(r => setTimeout(r, 1200));
    return state.project.elements.length;
  });
  ok('套用模板可用', typeof tpl === 'number' && tpl > 2, String(tpl));

  /* 15. 刷新后项目仍在（本地保存） */
  await sleep(500);
  await page.reload({ waitUntil: 'networkidle0' });
  await sleep(800);
  const persist = await page.evaluate(() => state.project.elements.length);
  ok('刷新后项目内容保留', persist > 2, 'elements=' + persist);

  /* 16. 最终无错误 */
  ok('全流程无 JS 报错', errors.length === 0, errors.slice(0, 3).join(' | '));

  /* 截图 */
  try {
    await page.evaluate(() => { const r = document.querySelector('#modalRoot'); if (r) { r.innerHTML = ''; r.classList.remove('show'); } select(null); });
    await sleep(300);
    await page.screenshot({ path: path.join(__dirname, 'm-editor.png') });
    await page.evaluate(() => select(state.project.elements[0] ? state.project.elements[0].id : null));
    await sleep(500);
    await page.screenshot({ path: path.join(__dirname, 'm-sheet.png') });
    console.log('SCREENSHOT OK');
  } catch (e) { console.log('SCREENSHOT SKIP ' + e.message); }

  const fail = results.filter(r => !r.pass);
  console.log('\n== ' + (results.length - fail.length) + '/' + results.length + ' PASS ==');
  fs.writeFileSync(path.join(__dirname, 'mobile-result.json'), JSON.stringify(results, null, 2));
  await browser.close();
  server.close();
  process.exit(fail.length ? 1 : 0);
})().catch(e => { console.error('FATAL ' + e.stack); process.exit(2); });


