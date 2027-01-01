/* 一次性辅助脚本：把 make-en.mjs 里列出的未翻译项整理成带下标的 JSON，便于逐条写英文 */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const raw = fs.readFileSync(path.join(dir, 'missing.txt'), 'utf8').split(/\r?\n/);
const seen = new Set();
const list = [];
for (const line of raw) {
  const m = line.match(/^([^\s]+)\s+\[([a-z]+)\]\s+"(.*)"\s*$/);
  if (!m) continue;
  let text;
  try { text = JSON.parse('"' + m[3] + '"'); } catch { text = m[3]; }
  if (seen.has(text)) continue;
  seen.add(text);
  list.push(text);
}
fs.writeFileSync(path.join(dir, 'unique.json'), JSON.stringify(list, null, 1), 'utf8');
console.log('唯一文案', list.length, '-> unique.json');
