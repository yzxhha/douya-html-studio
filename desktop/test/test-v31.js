/* v3.1.0 新功能自动化验证：深色模式 / 中英切换 / 新模板 / 平板预览 / 导出确认 / 轮播 / 吸附标签 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', process.env.DOUYA_TEST_APP || 'app');
const PORT = Number(process.env.DOUYA_TEST_PORT || 8897);
const EN = !!process.env.DOUYA_TEST_CJK;   // 英文包：文案是英文，断言跟着变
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
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await puppeteer.launch({
    executablePath: findBrowser(),
    headless: 'new',
    protocolTimeout: 240000,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--window-size=1680,1000']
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
  await page.evaluate(() => { localStorage.clear(); });
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.da-el', { timeout: 5000 });
  await page.evaluate(() => closeModal());
  await sleep(300);

  // ---- 1 版本号单一来源 ----
  const ver = await page.evaluate(() => ({
    meta: document.querySelector('meta[name=version]').content,
    status: document.querySelector('.status-ver').textContent.trim(),
    app: window.APP_VERSION
  }));
  ok('版本号三处一致', ver.meta === ver.app && ver.status === 'v' + ver.app, JSON.stringify(ver));

  // ---- 2 更新日志里有 3.1.0 条目 ----
  const log = await page.evaluate(() => {
    const c = buildChangelog();
    return { summary: c.querySelector('summary').textContent, n: c.querySelectorAll('li').length };
  });
  ok('更新日志跟着版本号走', log.summary.indexOf(ver.app) >= 0 && log.n >= 4, JSON.stringify(log));

  // ---- 3 深色模式：切换 + 记忆 + 画布仍白底 ----
  const t0 = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  await page.click('#btnTheme');
  await sleep(250);
  const dark = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute('data-theme'),
    bg: getComputedStyle(document.body).backgroundColor,
    pageBg: getComputedStyle(document.querySelector('#page')).backgroundColor,
    stored: localStorage.getItem('douya_theme')
  }));
  ok('顶栏可切换深浅色', dark.theme !== t0 && dark.stored === dark.theme, JSON.stringify(dark) + ' from ' + t0);
  // 明确验证深色下画布白底
  await page.evaluate(() => applyTheme('dark'));
  await sleep(150);
  const darkUi = await page.evaluate(() => ({
    pageBg: getComputedStyle(document.querySelector('#page')).backgroundColor,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    panelBg: getComputedStyle(document.querySelector('.sidebar.right')).backgroundColor
  }));
  ok('深色下画布仍是白底', darkUi.pageBg === 'rgb(255, 255, 255)', JSON.stringify(darkUi));
  ok('深色下界面确实变暗', darkUi.bodyBg !== 'rgb(240, 240, 238)' || darkUi.panelBg !== 'rgb(245, 245, 244)', JSON.stringify(darkUi));
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.da-el');
  await page.evaluate(() => closeModal());
  await sleep(200);
  const kept = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
  ok('深色选择会被记住', kept === (dark.theme === 'dark' ? 'dark' : 'light'), String(kept));
  await page.evaluate(() => applyTheme('light'));
  await sleep(150);

  // ---- 4 模板库：6 个（新增作品集 / 简易博客） ----
  await page.evaluate(() => switchTab('templates'));
  await sleep(150);
  const tpls = await page.evaluate(() => [...document.querySelectorAll('.template-card')].map(c => c.querySelector('.tpl-name').textContent));
  const tplAll = await page.evaluate(() => (window.TEMPLATES || []).length)
  ok('模板库数量与内置模板一致（至少 6 套）', tpls.length === tplAll && tpls.length >= 6, tpls.join(' / '));

  // ---- 5 新模板可套用（索引 4、5） ----
  const applyAt = async (i) => {
    await page.evaluate((idx) => document.querySelectorAll('.template-card')[idx].click(), i);
    await sleep(450);
    return page.evaluate(() => ({ n: state.project.elements.length, title: state.project.title }));
  };
  const p1 = await applyAt(4);
  ok('套用「作品集」模板', p1.n >= 8, JSON.stringify(p1));
  const p2 = await applyAt(5);
  ok('套用「简易博客」模板', p2.n >= 8, JSON.stringify(p2));

  // ---- 6 轮播图模块 ----
  await page.evaluate(() => switchTab('modules'));
  await page.evaluate(() => {
    const c = [...document.querySelectorAll('.module-card')].find(x => x.dataset.type === 'carousel');
    if (c) c.click();
  });
  await sleep(350);
  const car = await page.evaluate(() => {
    const el = state.project.elements.find(e => e.type === 'carousel');
    const node = document.querySelector('.da-el--carousel');
    const html = buildExportHTML();
    return {
      exists: !!el,
      slides: node ? node.querySelectorAll('.da-slide').length : 0,
      dots: node ? node.querySelectorAll('.da-dot').length : 0,
      inExport: /da-carousel/.test(html) && (html.match(/class="da-slide"/g) || []).length === 3,
      css: /scroll-snap-type/.test(html)
    };
  });
  ok('轮播图模块可用', car.exists && car.slides === 3 && car.dots === 3, JSON.stringify(car));
  ok('轮播图导出为单文件（纯 CSS 吸附）', car.inExport && car.css, JSON.stringify(car));

  // ---- 7 面板可改「每屏文字」 ----
  const slideEdit = await page.evaluate(async () => {
    const ta = [...document.querySelectorAll('#sidebarRight textarea')].find(t => (t.value || '').split('\n').length >= 3);
    if (!ta) return { ok: false };
    ta.value = 'A 屏\nB 屏';
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise(r => setTimeout(r, 120));
    return { ok: document.querySelectorAll('.da-el--carousel .da-slide').length === 2 };
  });
  ok('轮播图面板可改屏数', slideEdit.ok, JSON.stringify(slideEdit));

  // ---- 8 预览三档（电脑 / 平板 / 手机） ----
  await page.evaluate(() => openPreview());
  await sleep(500);
  const seg = await page.evaluate(() => {
    const bs = [...document.querySelectorAll('.preview-toolbar .seg button')];
    return { n: bs.length, labels: bs.map(b => b.textContent) };
  });
  await page.evaluate(() => {
    const bs = [...document.querySelectorAll('.preview-toolbar .seg button')];
    if (bs[1]) bs[1].click();
  });
  await sleep(300);
  const tablet = await page.evaluate(() => {
    const f = document.querySelector('.preview-frame');
    return { cls: f.className, w: Math.round(f.getBoundingClientRect().width), ok: !!(f.contentDocument && f.contentDocument.querySelector('.da-page')) };
  });
  ok('预览有三档宽度', seg.n === 3, JSON.stringify(seg));
  ok('平板预览宽度 768', tablet.cls.indexOf('tablet') >= 0 && tablet.w === 768 && tablet.ok, JSON.stringify(tablet));
  await page.evaluate(() => closeModal());
  await sleep(150);

  // ---- 9 导出前确认弹窗 ----
  await page.evaluate(() => openExportConfirm());
  await sleep(600);
  const conf = await page.evaluate(() => {
    const m = document.querySelector('.modal');
    const btns = [...document.querySelectorAll('.modal-foot .tb')].map(b => b.textContent.trim());
    const f = document.querySelector('.preview-frame');
    return { cls: m.className, btns, hasPreview: !!(f && f.contentDocument && f.contentDocument.querySelector('.da-page')) };
  });
  ok('导出前先弹整屏预览', /export-confirm/.test(conf.cls) && conf.hasPreview, JSON.stringify(conf));
  ok('确认弹窗有「返回编辑 / 压缩后导出 / 确认导出」',
    conf.btns.length === 3 && conf.btns.some(t => /back|返回|编辑/i.test(t)) && conf.btns.some(t => /minif|压缩/i.test(t)),
    conf.btns.join(' / '));

  // 点「确认导出」应触发下载并关闭弹窗
  const dlDir = path.join(__dirname, 'tmp-download');
  fs.rmSync(dlDir, { recursive: true, force: true });
  fs.mkdirSync(dlDir, { recursive: true });
  const client = await page.target().createCDPSession();
  await client.send('Page.setDownloadBehavior', { behavior: 'allow', downloadPath: dlDir });
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.modal-foot .tb')].find(x => x.classList.contains('tb-primary'));
    b.click();
  });
  await sleep(1200);
  const files = fs.readdirSync(dlDir);
  ok('确认后真的导出文件', files.some(f => /\.html$/.test(f)), files.join(', '));
  ok('导出后弹窗关闭', await page.evaluate(() => !document.querySelector('#modalRoot').classList.contains('show')));

  // ---- 10 吸附标签：页面中线 / 三分点 ----
  const labels = await page.evaluate(() => {
    const W = state.project.page.width, H = state.project.page.minHeight;
    return { center: guideLabel('x', W / 2), third: guideLabel('x', W / 3), yCenter: guideLabel('y', H / 2), none: guideLabel('x', 17) };
  });
  ok('中线/三分点都能算出提示文字', labels.center.length > 0, JSON.stringify(labels));
  ok('吸附三分点有提示', labels.third.length > 0 && labels.none === '', JSON.stringify(labels));

  // ---- 11 真实拖动：靠近中线时吸附并显示「居中」标签 ----
  await page.evaluate(() => {
    state.project = TEMPLATES[0].build();
    state.project.elements = [];
    state.selectedId = null;
    renderPage(); buildPanel(); refreshLayers();
  });
  await sleep(200);
  await page.evaluate(() => {
    var el = addElement('text');
    el.x = 496; el.y = 260; el.w = 200; el.h = 60;   // 中线 596，距页面中线 600 只差 4px
    refreshElement(el); select(el.id); save();
  });
  await sleep(250);
  const g0 = await page.evaluate(() => {
    var n = document.querySelector('.da-el');
    var r = n.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + 20, zoom: state.zoom };
  });
  await page.mouse.move(g0.x, g0.y);
  await page.mouse.down();
  await page.mouse.move(g0.x + 2 * g0.zoom, g0.y + 20, { steps: 8 });   // 中线偏到 598，应被吸附回 600
  await sleep(200);
  const guide = await page.evaluate(() => {
    var gx = document.querySelector('#guideX');
    return { shown: gx.style.display === 'block', left: gx.style.left, label: gx.getAttribute('data-label'), x: state.project.elements[0].x };
  });
  await page.mouse.up();
  ok('拖到页面中线时自动吸附', guide.shown && Math.round(parseFloat(guide.left)) === 600 && guide.x === 500, JSON.stringify(guide));
  ok('吸附中线给出文字提示', guide.label === (EN ? 'Centre' : '居中'), JSON.stringify(guide));
  await sleep(300);
  const afterUp = await page.evaluate(() => document.querySelector('#guideX').style.display);
  ok('松手后参考线自动隐藏', afterUp === 'none', afterUp);

  // 按住 Alt 临时关闭吸附
  const g1 = await page.evaluate(() => {
    var n = document.querySelector('.da-el');
    var r = n.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + 20 };
  });
  await page.keyboard.down('Alt');
  await page.mouse.move(g1.x, g1.y);
  await page.mouse.down();
  await page.mouse.move(g1.x - 103 * g0.zoom, g1.y + 12 * g0.zoom, { steps: 12 });
  await sleep(150);
  const alt = await page.evaluate(() => ({ x: state.project.elements[0].x, shown: document.querySelector('#guideX').style.display }));
  await page.mouse.up();
  await page.keyboard.up('Alt');
  ok('按住 Alt 可临时关闭吸附', alt.shown === 'none' && alt.x !== 500, JSON.stringify(alt));
  // ---- 12 状态栏显示保存时间 ----
  await sleep(700);
  const saved = await page.evaluate(() => document.querySelector('#statusSave').textContent);
  ok('状态栏显示上次保存时间', EN ? /saved/i.test(saved) : /已自动保存\s*\d{2}:\d{2}/.test(saved), saved);

  // ---- 13 中英切换（英文包里已隐藏按钮，这里只测中文包） ----
  if (!EN) {
    const before = await page.evaluate(() => {
      const el = state.project.elements.find(e => e.type === 'text');
      return { zh: document.querySelector('[data-act="new"]').textContent.trim(), canvas: el ? el.props.text : '' };
    });
    await page.click('#btnLang');
    await sleep(500);
    const after = await page.evaluate(() => ({
      newBtn: document.querySelector('[data-act="new"]').textContent.trim(),
      exportBtn: document.querySelector('[data-act="export"]').textContent.trim(),
      exportParent: document.querySelector('[data-act="export"]').textContent.trim(),
      tab: document.querySelector('[data-tab="modules"]').textContent.trim(),
      langBtn: document.querySelector('#btnLang').textContent.trim(),
      canvas: (state.project.elements.find(e => e.type === 'text') || {}).props.text || '',
      canvasText: (document.querySelector('#page .da-el .da-content') || {}).textContent || '',
      panelTitle: (document.querySelector('.ph-title') || {}).textContent || ''
    }));
    ok('切英文后顶栏变英文', /^New$/.test(after.newBtn) && /Export/i.test(after.exportBtn), JSON.stringify(after));
    ok('切英文后侧栏标签变英文', after.tab.length > 0 && after.tab !== '模块', after.tab);
    ok('切英文不动画布内容', after.canvas === before.canvas && after.canvasText === before.canvas, `${before.canvas} | ${after.canvasText}`);
    ok('语言按钮显示反向', after.langBtn === '中', after.langBtn);

    // 导出的文件也不受语言影响
    const expZh = await page.evaluate(() => buildExportHTML());
    await page.click('#btnLang');
    await sleep(400);
    const expEn = await page.evaluate(() => buildExportHTML());
    ok('中英切换不影响导出结果', expZh === expEn, `${expZh.length} vs ${expEn.length}`);

    const back = await page.evaluate(() => document.querySelector('[data-act="new"]').textContent.trim());
    ok('可以切回中文', back === '新建', back);

    // 语言选择会被记住
    await page.click('#btnLang');
    await sleep(300);
    await page.reload({ waitUntil: 'networkidle0' });
    await page.waitForSelector('.da-el');
    await sleep(400);
    await page.evaluate(() => closeModal());
    await sleep(200);
    const remembered = await page.evaluate(() => document.querySelector('[data-act="new"]').textContent.trim());
    ok('语言选择会被记住', /^New$/.test(remembered), remembered);
    await page.evaluate(() => { I18N.setLang('zh', true); });
    await sleep(200);
  } else {
    const lb = await page.evaluate(() => {
      const b = document.querySelector('#btnLang');
      return b ? getComputedStyle(b).display : 'missing';
    });
    ok('英文包隐藏语言切换按钮', lb === 'none' || lb === 'missing', String(lb));
  }

  ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '));

  console.log('\n===== 结果 =====');
  const failed = results.filter(r => !r.pass);
  console.log(`通过 ${results.length - failed.length} / ${results.length}`);
  if (failed.length) console.log('失败项：' + failed.map(f => f.name).join(', '));
  fs.writeFileSync(path.join(__dirname, EN ? 'result-v31-en.json' : 'result-v31.json'), JSON.stringify({ results, errors }, null, 2), 'utf8');
  fs.rmSync(dlDir, { recursive: true, force: true });

  await browser.close();
  server.close();
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error('TEST CRASH', e); process.exit(2); });
