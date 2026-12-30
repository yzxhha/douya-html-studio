// 从现有 i18n 词典生成运行期切换用的精简词典 js/i18n-dict.js
// 只保留「单行纯文本」条目（不含 HTML 片段、不含 %s 占位符），供编辑器界面即时中英切换
// 用法：node tools/i18n/make-dict.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const I18N = path.join(ROOT, 'tools/i18n');
const CJK = /[\u4e00-\u9fff]/;

const raw = JSON.parse(fs.readFileSync(path.join(I18N, 'raw-zh.json'), 'utf8'));
const keys = Object.keys(raw);

const enByIdx = new Map();
for (const name of ['en-1.tsv', 'en-2.tsv']) {
  let last = null;
  for (const line of fs.readFileSync(path.join(I18N, name), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^(\d+)\t([\s\S]*)$/);
    if (m) {
      last = Number(m[1]);
      if (Number.isFinite(last)) enByIdx.set(last, m[2]);
    } else if (last !== null && line !== '') {
      enByIdx.set(last, enByIdx.get(last) + '\n' + line);
    }
  }
}

const dict = new Map();
function add(zh, en) {
  const z = String(zh || '').trim();
  const e = String(en || '').trim();
  if (!z || !e) return;
  if (!CJK.test(z)) return;
  if (/[<>{}]/.test(z) || /[<>]/.test(e)) return;
  if (z.includes('\n') || e.includes('\n')) return;
  if (/%s|\$\{/.test(z)) return;
  if (z.length > 60 || e.length > 80) return;
  if (dict.has(z)) return;
  dict.set(z, e);
}

keys.forEach((zh, i) => add(zh, enByIdx.get(i + 1)));

const extraPath = path.join(I18N, 'extra-zh-en.json');
if (fs.existsSync(extraPath)) {
  for (const [zh, en] of Object.entries(JSON.parse(fs.readFileSync(extraPath, 'utf8')))) add(zh, en);
}

const obj = {};
for (const [zh, en] of [...dict.entries()].sort((a, b) => a[0].localeCompare(b[0], 'zh'))) obj[zh] = en;

const header = '/* 自动生成，请勿手改：node tools/i18n/make-dict.mjs（词典来源 tools/i18n/raw-zh.json + en-*.tsv + extra-zh-en.json） */\n';
const body = 'window.I18N_DICT = ' + JSON.stringify(obj, null, 0) + ';\n';

const targets = [
  path.join(ROOT, 'desktop/app/js/i18n-dict.js'),
  path.join(ROOT, 'android/app/assets/www/js/i18n-dict.js')
];
for (const t of targets) {
  fs.mkdirSync(path.dirname(t), { recursive: true });
  fs.writeFileSync(t, header + body, 'utf8');
}
console.log(`运行期词典 ${Object.keys(obj).length} 条 -> ${targets.map((t) => path.relative(ROOT, t)).join(' / ')}`);
