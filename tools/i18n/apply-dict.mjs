/* 把 zh-en-v6.mjs 里的英文并进 extra-zh-en.json（键来自 unique.json，顺序一一对应） */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const zh = JSON.parse(fs.readFileSync(path.join(dir, 'unique.json'), 'utf8'));
const { default: en } = await import('./zh-en-v6.mjs');
if (zh.length !== en.length) {
  console.error('条数不一致：中文', zh.length, '英文', en.length);
  process.exit(1);
}
const dictPath = path.join(dir, 'extra-zh-en.json');
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
let added = 0, updated = 0;
zh.forEach((k, i) => {
  const v = en[i];
  if (!v) return;
  if (!(k in dict)) added++;
  else if (dict[k] !== v) updated++;
  dict[k] = v;
});
fs.writeFileSync(dictPath, JSON.stringify(dict, null, 2) + '\n', 'utf8');
console.log('词条总数', Object.keys(dict).length, '新增', added, '更新', updated);
