// 提取需要翻译的中文字面量（JS / HTML / CSS / Python），输出 JSON 供人工翻译
// 用法：node tools/i18n/extract.mjs <out.json>
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

const TARGETS = [
    'desktop/app/index.html',
    'desktop/app/css/app.css',
    'desktop/app/js/core.js',
    'desktop/app/js/main.js',
    'desktop/app/js/panel.js',
    'desktop/app/js/templates.js',
    'android/app/assets/www/css/mobile.css',
    'android/app/assets/www/js/mobile.js',
    'desktop/launcher/launcher.py',
    'desktop/installer/setup.py',
    'desktop/installer/installer_core.py',
    'desktop/installer/uninstall.py',
    'desktop/tools/mkpayload.py',
];

const CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;

function collect(file) {
    const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const found = new Map(); // string -> Set(files)

    const add = (s) => {
        const t = s.trim();
        if (!t || !CJK.test(t)) return;
        if (!found.has(t)) found.set(t, new Set());
        found.get(t).add(file);
    };

    const ext = path.extname(file);

    if (ext === '.js') {
        // 单/双引号与模板字符串，处理转义
        const re = /'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g;
        for (const m of text.matchAll(re)) {
            let raw = m[0].slice(1, -1);
            if (!CJK.test(raw)) continue;
            // 模板字符串里的 ${...} 保留占位，方便翻译
            add(raw.replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\n/g, '\n'));
        }
    } else if (ext === '.html') {
        // 先取文本节点
        const noScript = text.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '');
        for (const m of noScript.matchAll(/>([^<]+)</g)) add(m[1]);
        // 再取属性值
        for (const m of noScript.matchAll(/=\s*"([^"]*)"/g)) if (CJK.test(m[1])) add(m[1]);
        for (const m of noScript.matchAll(/=\s*'([^']*)'/g)) if (CJK.test(m[1])) add(m[1]);
        // script 里的字符串照旧处理
        for (const m of noScript.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) if (CJK.test(m[1])) add(m[1]);
    } else if (ext === '.css') {
        for (const m of text.matchAll(/\/\*([\s\S]*?)\*\//g)) add(m[1]);
    } else if (ext === '.py') {
        const re = /"""([\s\S]*?)"""|'''([\s\S]*?)'''|'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"/g;
        for (const m of text.matchAll(re)) {
            let raw = m[1] ?? m[2] ?? m[0].slice(1, -1);
            if (!CJK.test(raw)) continue;
            if (m[1] !== undefined || m[2] !== undefined) {
                for (const line of raw.split('\n')) add(line);
            } else {
                add(raw.replace(/\\'/g, "'").replace(/\\n/g, '\n'));
            }
        }
        // 注释里的中文
        for (const m of text.matchAll(/#\s*(.+)$/gm)) if (CJK.test(m[1])) add(m[1]);
    }

    return found;
}

const all = new Map();
for (const f of TARGETS) {
    for (const [s, files] of collect(f)) {
        if (!all.has(s)) all.set(s, new Set());
        for (const x of files) all.get(s).add(x);
    }
}

const out = {};
for (const s of [...all.keys()].sort((a, b) => b.length - a.length || a.localeCompare(b, 'zh'))) {
    out[s] = { en: '', used: [...all.get(s)] };
}

const dest = process.argv[2] || path.join(ROOT, 'tools/i18n/zh-en.json');
fs.writeFileSync(dest, JSON.stringify(out, null, 2) + '\n', 'utf8');

// 同时输出 TSV 清单（idx<TAB>文本），方便逐条翻译
const tsv = [...Object.keys(out)].map((s, i) => `${i + 1}\t${s.replace(/\t/g, ' ')}`).join('\n') + '\n';
fs.writeFileSync(path.join(path.dirname(dest), 'raw-zh.tsv'), tsv, 'utf8');
console.log(`提取 ${Object.keys(out).length} 条 -> ${dest}`);
