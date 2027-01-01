/* 生成 README 用的界面截图（桌面前端 / 安卓前端），支持中英文两套
 *
 * 用法：
 *   node shot-readme.js --lang=en           # 输出 docs/screenshots/en-*.png
 *   node shot-readme.js --lang=zh           # 输出 docs/screenshots/zh-*.png
 *   node shot-readme.js --lang=en --desktop-only
 *   node shot-readme.js --lang=en --mobile-only
 *
 * 不依赖界面文案（不按中文文本找元素），所以中英文两套都能跑。
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const pp = require('puppeteer-core');

const args = process.argv.slice(2);
const lang = (args.find((a) => a.startsWith('--lang=')) || '--lang=en').split('=')[1];
const desktopOnly = args.includes('--desktop-only');
const mobileOnly = args.includes('--mobile-only');

const OUT = path.join(__dirname, '..', '..', 'docs', 'screenshots');
const DESKTOP_ROOT = path.join(__dirname, '..', lang === 'en' ? 'app-en' : 'app');
const MOBILE_ROOT = path.join(__dirname, '..', '..', 'android', 'app', 'assets', lang === 'en' ? 'www-en' : 'www');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };

const BROWER_CANDIDATES = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function serve(root, port) {
    const server = http.createServer((req, res) => {
        let p = decodeURIComponent(req.url.split('?')[0]);
        if (p === '/') p = '/index.html';
        const f = path.join(root, p);
        if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); res.end('404'); return; }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
        fs.createReadStream(f).pipe(res);
    });
    return new Promise((r) => server.listen(port, '127.0.0.1', () => r(server)));
}

const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${lang}-${name}.png`), captureBeyondViewport: false });

(async () => {
    fs.mkdirSync(OUT, { recursive: true });
    const browser = await pp.launch({
        executablePath: BROWER_CANDIDATES.filter(Boolean).find((f) => fs.existsSync(f)),
        headless: 'new',
        protocolTimeout: 240000,
        args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars', `--lang=${lang === 'en' ? 'en-US' : 'zh-CN'}`],
    });

    if (!mobileOnly) {
        const server = await serve(DESKTOP_ROOT, 8921);
        const page = await browser.newPage();
        page.on('dialog', (d) => d.accept());
        await page.setViewport({ width: 1580, height: 940, deviceScaleFactor: 1.5 });
        await page.goto('http://127.0.0.1:8921/', { waitUntil: 'networkidle0' });
        await page.evaluate(() => localStorage.setItem('douya_guide_seen', '1'));
        await page.reload({ waitUntil: 'networkidle0' });
        await page.waitForSelector('.da-el');
        await wait(900);
        await shot(page, 'desktop-editor');

        // 选中一段文字，露出右侧属性面板
        await page.evaluate(() => {
            const el = state.project.elements.filter((e) => e.type === 'text')
                .sort((a, b) => (b.fontSize || 0) - (a.fontSize || 0))[0];
            select(el.id);
        });
        await wait(800);
        await shot(page, 'desktop-panel');

        // 模板库
        await page.evaluate(() => switchTab('templates'));
        await wait(700);
        await shot(page, 'desktop-templates');

        // v6.0.0：定价模板（价格表 / 评价卡 / 折叠面板 / 页脚），左侧模块分类
        await page.evaluate(() => {
            const t = (window.TEMPLATES || []).filter((x) => x.id === 'pricingPage')[0];
            if (t && window.applyTemplate) applyTemplate(t);
            switchTab('modules');
        });
        await wait(900);
        await shot(page, 'desktop-v6');

        // v6.0.0：多页面站点
        await page.evaluate(() => { if (window.V6 && V6.openPages) V6.openPages(); });
        await wait(700);
        await shot(page, 'desktop-pages');
        await page.evaluate(() => closeModal());
        await wait(300);

        // 深色模式（画布保持白底）
        await page.evaluate(() => applyTheme('dark'));
        await wait(600);
        await shot(page, 'desktop-dark');

        // 导出前确认：整屏预览 + 平板宽度
        await page.evaluate(() => { applyTheme('light'); openExportConfirm(); });
        await wait(900);
        await page.evaluate(() => {
            const bs = [...document.querySelectorAll('.preview-toolbar .seg button')];
            if (bs[1]) bs[1].click();
        });
        await wait(700);
        await shot(page, 'desktop-export');
        await page.evaluate(() => closeModal());
        await page.close();
        server.close();
    }

    if (!desktopOnly) {
        const server = await serve(MOBILE_ROOT, 8922);
        const page = await browser.newPage();
        page.on('dialog', (d) => d.accept());
        await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
        await page.evaluateOnNewDocument(() => {
            window.AndroidBridge = { saveFile: function () { return true; }, appVersion: function () { return '2.0.0'; } };
        });
        // 首次启动：引导弹窗
        await page.goto('http://127.0.0.1:8922/', { waitUntil: 'networkidle0' });
        await wait(1200);
        await shot(page, 'android-guide');

        // 关掉引导，进编辑器
        await page.evaluate(() => {
            const list = [...document.querySelectorAll('#modalRoot button')];
            const b = list.find((x) => /primary/i.test(x.className)) || list[0];
            if (b) b.click();
        });
        await wait(900);
        await page.evaluate(() => { const sc = document.querySelector('.stage-scroll'); if (sc) sc.scrollTop = 0; });
        await shot(page, 'android-editor');

        // 选中画布上最大的元素（首屏区块）-> 底部属性抽屉
        await page.evaluate(() => {
            const el = state.project.elements.slice()
                .sort((a, b) => (b.w || 0) * (b.h || 0) - (a.w || 0) * (a.h || 0))[0];
            select(el.id);
            const sc = document.querySelector('.stage-scroll'); if (sc) sc.scrollTop = 0;
        });
        await wait(1100);
        await shot(page, 'android-panel');
        await page.close();
        server.close();
    }

    await browser.close();
    console.log(`done: ${lang} screenshots -> ${OUT}`);
})().catch((e) => { console.error('SHOT CRASH', e); process.exit(1); });
