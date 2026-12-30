// 把桌面版前端同步到安卓 assets/www：js 与 app.css 直接复制，index.html 换成手机端写法
// 用法：node tools/sync-www.mjs （改完 desktop/app 后跑一次，再跑 tools/i18n/make-dict.mjs 与 make-en.mjs）
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'desktop/app');
const DST = path.join(ROOT, 'android/app/assets/www');

const MOBILE_VIEWPORT = '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">';
const VIEWPORT_RE = /<meta name="viewport" content="[^"]*">/;

function copy(rel) {
  const from = path.join(SRC, rel);
  const to = path.join(DST, rel);
  if (!fs.existsSync(from)) return false;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  return true;
}

const copied = [];
for (const dir of ['js', 'css']) {
  for (const name of fs.readdirSync(path.join(SRC, dir))) {
    if (!name.endsWith('.js') && !name.endsWith('.css')) continue;
    if (dir === 'css' && name !== 'app.css') continue;   // mobile.css 只属于手机端，不覆盖
    if (copy(`${dir}/${name}`)) copied.push(`${dir}/${name}`);
  }
}

let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
if (!VIEWPORT_RE.test(html)) throw new Error('桌面 index.html 里找不到 viewport meta');
html = html.replace(VIEWPORT_RE, MOBILE_VIEWPORT);
html = html.replace('<link rel="stylesheet" href="css/app.css">',
  '<link rel="stylesheet" href="css/app.css">\n<link rel="stylesheet" href="css/mobile.css">');
html = html.replace('<script src="js/main.js"></script>',
  '<script src="js/main.js"></script>\n<script src="js/mobile.js"></script>');
if (!html.includes('css/mobile.css')) throw new Error('注入 mobile.css 失败');
if (!html.includes('js/mobile.js')) throw new Error('注入 mobile.js 失败');

fs.writeFileSync(path.join(DST, 'index.html'), html, 'utf8');
copied.push('index.html');
console.log(`同步 ${copied.length} 个文件 -> android/app/assets/www：${copied.join(', ')}`);
