/* v6.0.0 新功能验证：15 个新模块 / 多选成组 / 历史面板 / 标尺辅助线 /
   我的主题 / 草稿快照 / 多页面站点 / 整站 ZIP / 压缩导出 / 导出自检 / 更多菜单 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');

const ROOT = path.join(__dirname, '..', process.env.DOUYA_TEST_APP || 'app');
const PORT = Number(process.env.DOUYA_TEST_PORT || 8866);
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
  const browser = await puppeteer.launch({
    executablePath: findBrowser(), headless: 'new', protocolTimeout: 240000,
    args: ['--no-sandbox', '--disable-gpu', '--window-size=1680,1000']
  });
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

  /* ---------- 1 版本与规模 ---------- */
  const meta = await page.evaluate(() => ({
    app: window.APP_VERSION,
    meta: document.querySelector('meta[name=version]').content,
    status: document.querySelector('.status-ver').textContent.trim(),
    mods: window.MODULES.length,
    tpl: window.TEMPLATES.length,
    more: !!document.getElementById('btnMore'),
    badge: !!document.getElementById('v6HistBadge'),
    rulers: document.documentElement.getAttribute('data-rulers')
  }));
  ok('版本三处一致为 6.0.0、34 模块、10 模板',
    meta.app === '6.0.0' && meta.meta === '6.0.0' && meta.status === 'v6.0.0' && meta.mods === 34 && meta.tpl === 10,
    JSON.stringify(meta));
  ok('顶栏有「更多」按钮且默认打开标尺', meta.more && meta.badge && meta.rulers === 'on', '');

  /* ---------- 2 模块分类 ---------- */
  const cat = await page.evaluate(() => {
    const btns = [...document.querySelectorAll('#moduleCats .cat-btn')];
    const visible = () => [...document.querySelectorAll('#moduleGrid .module-card')].filter(c => c.style.display !== 'none').length;
    const before = visible();
    const dataBtn = btns[3];              /* 全部 / 布局 / 内容 / 数据 / 交互 的第四组，与语言无关 */
    dataBtn.click();
    const dataCount = visible();
    const onlyData = [...document.querySelectorAll('#moduleGrid .module-card')].filter(c => c.style.display !== 'none').every(c => c.getAttribute('data-cat') === 'data');
    btns[0].click();
    return { names: btns.map(b => b.textContent), before, dataCount, onlyData, back: visible() };
  });
  ok('模块分类 5 组，切「数据」只剩数据模块，切回全部恢复 34',
    cat.names.length === 5 && cat.dataCount > 0 && cat.dataCount < cat.before && cat.onlyData && cat.back === 34,
    JSON.stringify(cat));

  /* ---------- 3 15 个新模块渲染 ---------- */
  const mods = await page.evaluate(() => {
    state.project = newProject('v6 模块测试');
    V6.ensurePages(state.project);
    state.selectedIds = []; state.selectedId = null;
    renderPage();
    const types = ['chart', 'code', 'tabs', 'accordion', 'countdown', 'review', 'pricing', 'team', 'steps', 'form', 'qr', 'timeline', 'footer', 'totop', 'iconlib'];
    types.forEach(t => { const el = addElement(t, 120, 100 + types.indexOf(t) * 8); el.x = 40; el.y = 40 + types.indexOf(t) * 30; });
    renderPage();
    const q = (s) => document.querySelectorAll(s).length;
    return {
      n: types.length, els: state.project.elements.length,
      chart: q('.da-chart svg polyline, .da-chart svg rect'),
      code: q('.da-code pre code'),
      tabs: q('.da-tabs .da-tab-btn'),
      acc: q('.da-acc details'),
      count: q('.da-count [data-u=d]'),
      stars: q('.da-review .da-review-stars'),
      tiers: q('.da-pricing .da-tier'),
      team: q('.da-team .da-member'),
      steps: q('.da-steps .da-step'),
      form: q('.da-form input, .da-form textarea'),
      qr: q('.da-qr svg path') && (document.querySelector('.da-qr svg path').getAttribute('d') || '').length,
      qrBg: q('.da-qr svg rect'),
      tl: q('.da-timeline .da-tl-item'),
      footer: q('.da-footer'),
      totop: q('[data-v6-totop]'),
      iconlib: q('.da-iconlib svg')
    };
  });
  ok('15 个新模块全部渲染出结构',
    mods.n === 15 && mods.chart > 0 && mods.code === 1 && mods.tabs === 3 && mods.acc === 3 &&
    mods.count === 1 && mods.stars === 1 && mods.tiers === 3 && mods.team === 3 && mods.steps === 3 &&
    mods.form === 3 && mods.qrBg === 1 && mods.qr > 200 && mods.tl === 3 && mods.footer === 1 && mods.totop === 1 && mods.iconlib === 1,
    JSON.stringify({ n: mods.n, chart: mods.chart, qrPathLen: mods.qr, qrBg: mods.qrBg }));

  /* ---------- 4 选项卡点击切换 / 折叠面板 ---------- */
  const inter = await page.evaluate(() => {
    const tabs = document.querySelector('.da-tabs');
    const btns = [...tabs.querySelectorAll('.da-tab-btn')];
    btns[2].click();
    const onIdx = [...tabs.querySelectorAll('.da-tab-btn')].findIndex(b => b.classList.contains('on'));
    const paneOn = [...tabs.querySelectorAll('.da-pane')].findIndex(p => p.classList.contains('on'));
    const acc = document.querySelector('.da-acc details:nth-child(2)');
    acc.querySelector('summary').click();
    return { onIdx, paneOn, accOpen: acc.hasAttribute('open') };
  });
  ok('选项卡点第三个、折叠面板点第二项都能就地展开',
    inter.onIdx === 2 && inter.paneOn === 2 && inter.accOpen, JSON.stringify(inter));

  /* ---------- 5 图表切饼图 / 二维码内容 ---------- */
  const viz = await page.evaluate(() => {
    const chart = state.project.elements.filter(e => e.type === 'chart')[0];
    chart.props.chartType = 'pie';
    refreshElement(chart);
    const pies = document.querySelectorAll('.da-chart svg path').length;
    const qr = state.project.elements.filter(e => e.type === 'qr')[0];
    const qrText = qr.props.qrText;
    const cap = (document.querySelector('.da-qr-cap') || {}).textContent || '';
    return { pies, qrText, cap, bytes: V6Bytes(qrText) };
  });
  ok('图表切饼图、二维码按 29×29 渲染并带说明文字',
    viz.pies >= 3 && viz.cap.length > 0 && viz.bytes <= 53, JSON.stringify(viz));

  /* ---------- 6 多选 / 真实 Shift 点选 ---------- */
  const setup = await page.evaluate(() => {
    state.project = newProject('v6 交互测试');
    V6.ensurePages(state.project);
    state.selectedIds = []; state.selectedId = null;
    const a = addElement('text', 300, 200); const b = addElement('text', 700, 200);
    a.text = ''; b.text = '';
    a.props.text = 'A'; b.props.text = 'B';
    a.x = 80; a.y = 200; a.w = 220; a.h = 80;
    b.x = 460; b.y = 340; b.w = 220; b.h = 80;
    renderPage(); buildPanel(); refreshLayers(); save();
    return { ids: [a.id, b.id], els: state.project.elements.length };
  });
  const sel2 = await page.evaluate((ids) => {
    V6.selectMany(ids, true);
    return {
      selected: state.selectedIds.length,
      rings: document.querySelectorAll('.v6-ring').length,
      title: (document.querySelector('.ph-title') || {}).textContent || ''
    };
  }, setup.ids);
  ok('选中 2 个后出现多选面板与 2 个虚线框',
    sel2.selected === 2 && sel2.rings === 2 && /2/.test(sel2.title), JSON.stringify(sel2));

  const rects = await page.evaluate(() => [...document.querySelectorAll('.da-el')].map(n => {
    const r = n.getBoundingClientRect();
    return { id: n.getAttribute('data-id'), x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }));
  await page.evaluate(() => { V6.selectMany([], true); });
  await page.keyboard.down('Shift');
  await page.mouse.click(rects[0].x, rects[0].y);
  await page.mouse.click(rects[1].x, rects[1].y);
  await page.keyboard.up('Shift');
  const shiftSel = await page.evaluate(() => ({ n: state.selectedIds.length, rings: document.querySelectorAll('.v6-ring').length }));
  ok('按住 Shift 点两个元素能同时选中并显示两个框',
    shiftSel.n === 2 && shiftSel.rings === 2, JSON.stringify(shiftSel));

  const align = await page.evaluate((ids) => {
    V6.selectMany(ids, true);
    const xs0 = state.project.elements.filter(e => ids.indexOf(e.id) >= 0).map(e => e.x);
    V6.alignSelection('left');
    const xs1 = state.project.elements.filter(e => ids.indexOf(e.id) >= 0).map(e => e.x);
    const lefts = [...document.querySelectorAll('.da-el')].map(n => n.style.left);
    return { xs0, xs1, lefts, histLabels: hist.undo.map(h => h.label) };
  }, setup.ids);
  ok('左对齐把两个元素对齐到同一条边，并记入历史',
    align.xs1[0] === align.xs1[1] && align.histLabels.slice(-1)[0] === 'multi-align', JSON.stringify(align));

  /* ---------- 7 成组：点组里任意一个整组选中 ---------- */
  const grouped = await page.evaluate((ids) => {
    V6.selectMany(ids, true);
    V6.groupSelection(false);
    const els = state.project.elements.filter(e => ids.indexOf(e.id) >= 0);
    return { hasGroup: els.every(e => !!e.group), same: els[0].group === els[1].group, group: els[0].group };
  }, setup.ids);
  const clickGroup = await page.evaluate(() => { select(null); return state.selectedIds.length; });
  await page.mouse.click(rects[0].x, rects[0].y);
  const groupSel = await page.evaluate(() => ({ n: state.selectedIds.length }));
  ok('成组后点其中一个元素会整组选中',
    grouped.hasGroup && grouped.same && clickGroup === 0 && groupSel.n === 2, JSON.stringify({ grouped, groupSel }));

  /* ---------- 8 历史面板 ---------- */
  const his = await page.evaluate(() => {
    const rows = hist.undo.slice(-3).map(h => ({ label: h.label, t: h.t }));
    V6.openHistory();
    const items = document.querySelectorAll('.v6-history .v6-history-item').length;
    const firstText = (document.querySelector('.v6-history .v6-history-item .n') || {}).textContent || '';
    closeModal();
    return { rows, items, firstText, badge: (document.getElementById('v6HistBadge') || {}).textContent };
  });
  ok('历史步骤带名字并能在面板里回退',
    his.items > 0 && his.rows.every(r => typeof r.label === 'string') && his.firstText.length > 0 && Number(his.badge) === his.items,
    JSON.stringify({ items: his.items, firstText: his.firstText, badge: his.badge }));

  /* ---------- 9 标尺与辅助线 ---------- */
  await page.evaluate(() => { V6.toggleRulers(true); });
  await sleep(150);
  const ruler = await page.evaluate(() => ({
    h: !!document.querySelector('.v6-ruler-h'),
    v: !!document.querySelector('.v6-ruler-v'),
    ticks: document.querySelectorAll('.v6-ruler-h .v6-ruler-tick').length,
    on: document.documentElement.getAttribute('data-rulers')
  }));
  const rb = await page.evaluate(() => {
    const r = document.querySelector('.v6-ruler-v').getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + 120 };
  });
  await page.mouse.move(rb.x, rb.y);
  await page.mouse.down();
  await page.mouse.move(rb.x + 260, rb.y, { steps: 6 });
  await page.mouse.up();
  await sleep(120);
  const guide = await page.evaluate(() => ({
    guides: (state.project.page.guides || []).length,
    lines: document.querySelectorAll('.v6-guide-line').length,
    pos: (state.project.page.guides || [])[0] ? (state.project.page.guides || [])[0].pos : -1
  }));
  ok('标尺打开后显示刻度，从左标尺拖出一条垂直辅助线',
    ruler.h && ruler.v && ruler.ticks > 5 && ruler.on === 'on' && guide.guides === 1 && guide.lines === 1 && guide.pos > 0,
    JSON.stringify({ ruler, guide }));

  /* ---------- 10 我的主题 / 草稿快照 ---------- */
  const theme = await page.evaluate(() => {
    V6.saveCurrentTheme();
    const arr = V6.customThemes();
    openThemeGallery();
    const subs = [...document.querySelectorAll('.v6-sub')].map(n => n.textContent);
    const curCardName = (document.querySelector('.theme-card .theme-name') || {}).textContent || '';
    closeModal();
    return { n: arr.length, custom: arr[0] && arr[0].custom, subs, curCardName };
  });
  ok('保存「我的主题」并出现在主题库最前',
    theme.n === 1 && theme.custom === true && theme.subs.length === 2 && theme.curCardName.length > 0,
    JSON.stringify(theme));

  const snap = await page.evaluate(() => {
    V6.saveSnapshot('测试快照');
    const arr = JSON.parse(localStorage.getItem('douya_snapshots') || '[]');
    V6.openSnapshots();
    const rows = document.querySelectorAll('.v6-history .v6-history-item').length;
    closeModal();
    return { n: arr.length, label: arr[0] && arr[0].label, rows, hasData: !!(arr[0] && arr[0].data) };
  });
  ok('草稿快照能存一份并在列表里看到',
    snap.n === 1 && snap.label === '测试快照' && snap.hasData && snap.rows === 1, JSON.stringify(snap));

  /* ---------- 11 多页面站点 ---------- */
  const pages = await page.evaluate(() => {
    const first = state.project.pages[0].id;
    const firstEls = state.project.elements.length;
    V6.addPage();
    state.project.page.width = 390;
    state.project.page.minHeight = 720;
    renderPage(); save();
    const afterAdd = { n: state.project.pages.length, els: state.project.elements.length, w: state.project.page.width };
    V6.switchPage(first);
    const back = { els: state.project.elements.length, w: state.project.page.width, title: state.project.title === state.project.pages[0].title };
    return { firstEls, afterAdd, back };
  });
  ok('新增 390 宽手机版页面，再切回第一页元素与宽度都对得上',
    pages.afterAdd.n === 2 && pages.afterAdd.els === 0 && pages.afterAdd.w === 390 &&
    pages.back.els === pages.firstEls && pages.back.w === 1200 && pages.back.title, JSON.stringify(pages));

  /* ---------- 12 整站 ZIP ---------- */
  const zipInfo = await page.evaluate(() => {
    const files = state.project.pages.map((p, i) => ({
      name: i === 0 ? 'index.html' : 'page-' + (i + 1) + '.html',
      content: buildExportHTML({ page: p.page, elements: p.elements, title: p.title || p.name })
    }));
    const bytes = V6Zip.build(files);
    const head = [bytes[0], bytes[1], bytes[2], bytes[3]];
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const b64 = btoa(bin);
    return { head, len: bytes.length, b64, names: files.map(f => f.name), sizes: files.map(f => f.content.length) };
  });
  fs.writeFileSync(path.join(__dirname, '.v6-site.zip'), Buffer.from(zipInfo.b64, 'base64'));
  ok('整站 ZIP 是标准 ZIP（PK\\x03\\x04 头，含两页）',
    zipInfo.head[0] === 80 && zipInfo.head[1] === 75 && zipInfo.head[2] === 3 && zipInfo.head[3] === 4 &&
    zipInfo.names.length === 2 && zipInfo.len > zipInfo.sizes[0], JSON.stringify({ head: zipInfo.head, len: zipInfo.len }));

  /* ---------- 13 压缩导出：更小、能打开、没报错 ---------- */
  const exp = await page.evaluate(() => {
    const plain = buildExportHTML();
    const min = buildExportHTML(undefined, true);
    return { plain: plain.length, min: min.length, html: min };
  });
  fs.writeFileSync(path.join(__dirname, '.v6-min.html'), exp.html, 'utf8');
  const minPage = await browser.newPage();
  const minErrors = [];
  minPage.on('pageerror', (e) => minErrors.push(e.message));
  minPage.on('console', (m) => { if (m.type() === 'error') minErrors.push(m.text()); });
  await minPage.goto('file:///' + path.join(__dirname, '.v6-min.html').replace(/\\/g, '/'), { waitUntil: 'networkidle0' });
  const minInfo = await minPage.evaluate(() => ({
    els: document.querySelectorAll('.da-el').length,
    title: document.title,
    hasAnim: !!document.querySelector('script')
  }));
  await minPage.close();
  /* 上一行需要页面元素数，单独再取一次，避免跨页面取值 */
  const elCount = await page.evaluate(() => state.project.elements.length);
  ok('压缩导出：体积 ' + exp.min + ' < ' + exp.plain + '，打开后 ' + minInfo.els + '/' + elCount + ' 个元素',
    exp.min < exp.plain && minInfo.els === elCount && minErrors.length === 0,
    JSON.stringify({ min: exp.min, plain: exp.plain, els: minInfo.els, elCount, err: minErrors.slice(0, 2) }));

  /* ---------- 14 导出自检 + 导出确认里的清单 ---------- */
  const check = await page.evaluate(() => {
    const el = addElement('image', 300, 300);
    el.props.src = '';
    refreshElement(el); save();
    const issues = V6.selfCheck();
    return { n: issues.length, hasError: issues.some(i => i.level === 'error'), texts: issues.slice(0, 3).map(i => i.text) };
  });
  await page.evaluate(() => { closeModal(); openExportConfirm(); });
  await sleep(300);
  const conf = await page.evaluate(() => ({
    check: !!document.querySelector('.v6-check'),
    items: document.querySelectorAll('.v6-check li').length,
    btns: [...document.querySelectorAll('.modal-foot .tb')].map(b => b.textContent.trim())
  }));
  await page.evaluate(() => closeModal());
  ok('自检能指出没填图片地址，导出确认里显示清单与三个按钮',
    check.hasError && conf.check && conf.items >= 1 && conf.btns.length === 3, JSON.stringify({ check, conf }));

  /* ---------- 15 快捷键弹窗 / 更多菜单 ---------- */
  const ui = await page.evaluate(() => {
    V6.openShortcuts();
    const keys = document.querySelectorAll('.v6-keys tr').length;
    closeModal();
    V6.openMore();
    const btns = [...document.querySelectorAll('.v6-row-actions .tb')].map(b => b.textContent.trim());
    closeModal();
    return { keys, btns };
  });
  ok('快捷键弹窗与「更多」菜单都列全了',
    ui.keys >= 14 && ui.btns.length >= 8 && ui.btns.some(t => /histor|历史/i.test(t)) && ui.btns.some(t => /snapshot|快照/i.test(t)) &&
    ui.btns.some(t => /ruler|标尺/i.test(t)) && ui.btns.some(t => /check|自检/i.test(t)), JSON.stringify(ui.btns));

  /* ---------- 16 图层拖拽改层级 ---------- */
  const layer = await page.evaluate(() => {
    state.project = newProject('图层测试');
    V6.ensurePages(state.project);
    const a = addElement('text', 300, 200); a.props.text = '底';
    const b = addElement('text', 300, 260); b.props.text = '上';
    renderPage(); refreshLayers();
    const before = state.project.elements.slice().sort((x, y) => y.z - x.z)[0].id;
    const items = [...document.querySelectorAll('#layerList .layer-item')];
    const srcId = b.id;
    const target = items[items.length - 1];
    const dt = new DataTransfer();
    dt.setData('text/plain', 'layer:' + srcId);
    target.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
    const order = state.project.elements.slice().sort((x, y) => y.z - x.z).map(e => e.id);
    return { before, srcId, top: order[0], draggable: items.every(i => i.draggable) };
  });
  ok('图层可拖拽，拖到列表底部后该元素下沉到最底层',
    layer.draggable && layer.before === layer.srcId && layer.top !== layer.srcId, JSON.stringify(layer));

  /* ---------- 17 无控制台错误 ---------- */
  ok('无控制台错误', errors.length === 0, errors.slice(0, 3).join(' | '));

  const failed = results.filter((r) => !r.pass);
  console.log(`\n== ${results.length - failed.length}/${results.length} PASS ==`);
  fs.writeFileSync(path.join(__dirname, 'result-v6.json'), JSON.stringify({ results, errors }, null, 2), 'utf8');
  await browser.close();
  server.close();
})().catch((e) => { console.error(e); process.exit(1); });
