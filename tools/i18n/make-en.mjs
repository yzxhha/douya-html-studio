// 从中文源生成英文版资源（前端 + 桌面前端 + 启动器/安装器）
// 做法：逐字面量（字符串 / 模板串 / 文本节点 / 属性值 / 注释）精确定位，只替换整条匹配的条目，
//       不做全文包含式替换，避免「中 / 左 / 文字」这类短词误伤其它句子。
// 词典：tools/i18n/raw-zh.json（中文清单，顺序即编号）+ en-1.tsv / en-2.tsv + extra-zh-en.json（注释补充）
// 用法：node tools/i18n/make-en.mjs
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const I18N = path.join(ROOT, 'tools/i18n');
const CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;

// ---------- 词典 ----------
const keys = Object.keys(JSON.parse(fs.readFileSync(path.join(I18N, 'raw-zh.json'), 'utf8')));
const enByIdx = new Map();
for (const name of ['en-1.tsv', 'en-2.tsv']) {
    let last = null;
    for (const line of fs.readFileSync(path.join(I18N, name), 'utf8').split(/\r?\n/)) {
        const m = line.match(/^(\d+)\t([\s\S]*)$/);
        if (m) {
            last = Number(m[1]);
            if (Number.isFinite(last)) enByIdx.set(last, m[2]);
        } else if (last !== null && line !== '') {
            // 续行：译文本身带换行（引导文案、错误提示里的 %s 占位行）
            enByIdx.set(last, enByIdx.get(last) + '\n' + line);
        } else if (last !== null && line === '') {
            enByIdx.set(last, enByIdx.get(last) + '\n');
        }
    }
}
for (const [idx, val] of enByIdx) enByIdx.set(idx, val.replace(/\n+$/, ''));
const dict = new Map();
const missingIdx = [];
keys.forEach((zh, i) => {
    const en = enByIdx.get(i + 1);
    if (en === undefined) missingIdx.push(`${i + 1}: ${zh}`);
    else dict.set(zh, en);
});
if (missingIdx.length) {
    console.error(`词典缺少 ${missingIdx.length} 条：\n${missingIdx.slice(0, 20).join('\n')}`);
    process.exit(1);
}
const extraPath = path.join(I18N, 'extra-zh-en.json');
if (fs.existsSync(extraPath)) {
    for (const [zh, en] of Object.entries(JSON.parse(fs.readFileSync(extraPath, 'utf8')))) {
        if (!dict.has(zh)) dict.set(zh, en);
    }
}

// ---------- 转义 ----------
function unescapeStr(src, quote) {
    let s = src;
    if (quote === "'") s = s.split("\\'").join("'");
    if (quote === '"') s = s.split('\\"').join('"');
    return s.split('\\n').join('\n').split('\\t').join('\t');
}
function escapeStr(en, quote) {
    let s = en.split('\\').join('\\\\');
    if (quote === "'") s = s.split("'").join("\\'");
    else if (quote === '"') s = s.split('"').join('\\"');
    else if (quote === '`') s = s.split('`').join('\\`');
    return s.split('\n').join('\\n').split('\t').join('\\t');
}
const escapeHtmlText = (en) => en.split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;');
const escapeAttr = (en, quote) => (quote === '"' ? en.split('"').join('&quot;') : en.split("'").join('&#39;'));

// ---------- JS 扫描：字符串 / 模板串 / 正则 / 块注释 / 行注释 ----------
const REGEX_OK_PREV = new Set(['', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '/', '%', '~', '^', '<', '>', '\n']);

function jsSpans(text, offset = 0) {
    const out = [];
    let i = 0;
    let prev = '';
    const push = (start, end, inner, quote, kind) => out.push({ start, end, inner, quote, kind });

    while (i < text.length) {
        const c = text[i];
        if (c === "'" || c === '"') {
            const start = i++;
            while (i < text.length) {
                if (text[i] === '\\') i += 2;
                else if (text[i] === c) break;
                else if (text[i] === '\n') break;
                else i++;
            }
            push(offset + start, offset + i + 1, text.slice(start + 1, i), c, 'string');
            i++;
            prev = 'a';
            continue;
        }
        if (c === '`') {
            const start = i++;
            while (i < text.length) {
                if (text[i] === '\\') i += 2;
                else if (text[i] === '`') break;
                else i++;
            }
            push(offset + start, offset + i + 1, text.slice(start + 1, i), '`', 'string');
            i++;
            prev = 'a';
            continue;
        }
        if (c === '/' && text[i + 1] === '*') {
            const start = i + 2;
            const end = text.indexOf('*/', i + 2);
            const stop = end < 0 ? text.length : end;
            push(offset + start, offset + stop, text.slice(start, stop), null, 'comment');
            i = stop + 2;
            prev = 'a';
            continue;
        }
        if (c === '/' && text[i + 1] === '/') {
            const start = i + 2;
            while (i < text.length && text[i] !== '\n') i++;
            push(offset + start, offset + i, text.slice(start, i), null, 'comment');
            continue;
        }
        if (c === '/' && REGEX_OK_PREV.has(prev)) {
            const start = i++;
            let inClass = false;
            while (i < text.length) {
                const d = text[i];
                if (d === '\\') { i += 2; continue; }
                if (d === '[') inClass = true;
                else if (d === ']') inClass = false;
                else if (d === '/' && !inClass) break;
                else if (d === '\n') break;
                i++;
            }
            i++;
            prev = 'a';
            continue;
        }
        if (!/\s/.test(c)) prev = c;
        else if (c === '\n') prev = '\n';
        i++;
    }
    return out;
}

function htmlSpans(text) {
    const out = [];
    const scriptRanges = [];
    for (const m of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
        const start = m.index + m[0].indexOf('>') + 1;
        scriptRanges.push([start, start + m[1].length]);
        out.push(...jsSpans(m[1], start));
    }
    const inScript = (a, b) => scriptRanges.some(([s, e]) => a >= s && b <= e);

    for (const m of text.matchAll(/<!--([\s\S]*?)-->/g)) {
        if (inScript(m.index, m.index + m[0].length)) continue;
        out.push({ start: m.index + 4, end: m.index + m[0].length - 3, inner: m[1], quote: null, kind: 'comment' });
    }
    for (const m of text.matchAll(/>([^<]+)</g)) {
        if (inScript(m.index, m.index + m[0].length)) continue;
        const start = m.index + 1;
        out.push({ start, end: start + m[1].length, inner: m[1], quote: null, kind: 'text' });
    }
    for (const m of text.matchAll(/=\s*"([^"]*)"/g)) {
        if (inScript(m.index, m.index + m[0].length)) continue;
        const start = m.index + m[0].indexOf('"') + 1;
        out.push({ start, end: start + m[1].length, inner: m[1], quote: '"', kind: 'attr' });
    }
    for (const m of text.matchAll(/=\s*'([^']*)'/g)) {
        if (inScript(m.index, m.index + m[0].length)) continue;
        const start = m.index + m[0].indexOf("'") + 1;
        out.push({ start, end: start + m[1].length, inner: m[1], quote: "'", kind: 'attr' });
    }
    return out;
}

const cssSpans = (text) =>
    [...text.matchAll(/\/\*([\s\S]*?)\*\//g)].map((m) => ({
        start: m.index + 2,
        end: m.index + m[0].length - 2,
        inner: m[1],
        quote: null,
        kind: 'comment',
    }));

function pySpans(text) {
    const out = [];
    const re = /"""([\s\S]*?)"""|'''([\s\S]*?)'''|'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|#[^\n]*/g;
    for (const m of text.matchAll(re)) {
        const raw = m[0];
        if (raw.startsWith('#')) {
            out.push({ start: m.index + 1, end: m.index + raw.length, inner: raw.slice(1), quote: null, kind: 'comment' });
        } else if (m[1] !== undefined || m[2] !== undefined) {
            out.push({ start: m.index + 3, end: m.index + raw.length - 3, inner: m[1] ?? m[2], quote: raw.slice(0, 3), kind: 'triple' });
        } else {
            out.push({ start: m.index, end: m.index + raw.length, inner: raw.slice(1, -1), quote: raw[0], kind: 'string' });
        }
    }
    return out;
}

function spansFor(file, text) {
    const ext = path.extname(file);
    if (ext === '.js') return jsSpans(text);
    if (ext === '.html') return htmlSpans(text);
    if (ext === '.css') return cssSpans(text);
    if (ext === '.py') return pySpans(text);
    return [];
}

// ---------- 翻译 + 回写 ----------
function render(span, en) {
    if (span.kind === 'comment' || span.kind === 'triple') return en;
    if (span.kind === 'text') return escapeHtmlText(en);
    if (span.kind === 'attr') return escapeAttr(en, span.quote);
    return span.quote + escapeStr(en, span.quote) + span.quote;
}

// 整段未命中时按行翻译（多行注释 / docstring）
function translateBlock(inner, indent) {
    const lines = inner.split('\n');
    let every = true;
    const done = lines.map((line) => {
        const core = line.trim();
        if (!CJK.test(core)) return line;
        const en = dict.get(core);
        if (en === undefined) { every = false; return line; }
        const lead = line.match(/^\s*/)[0];
        return lead + en;
    });
    return every ? done.join('\n') : null;
}

function translateFile(file, text, leftover) {
    const spans = spansFor(file, text).sort((a, b) => a.start - b.start);
    let out = '';
    let last = 0;
    for (const span of spans) {
        if (span.start < last) continue;
        const raw = text.slice(span.start, span.end);
        const un = span.kind === 'string' ? unescapeStr(span.inner, span.quote) : span.inner;

        if (!CJK.test(un)) {
            out += text.slice(last, span.end);
            last = span.end;
            continue;
        }

        const lead = un.match(/^\s*/)[0];
        const rest = un.slice(lead.length);
        const core = rest.replace(/\s+$/, '');
        const tail = rest.slice(core.length);

        let body = null;
        const en = dict.get(core);
        if (en !== undefined) body = render(span, lead + en + tail);
        else if (span.kind === 'comment' || span.kind === 'triple' || span.kind === 'text') {
            const block = translateBlock(un, lead);
            if (block !== null) body = block;
        }

        if (body === null) {
            leftover.push({ file, kind: span.kind, text: core.slice(0, 200) });
            out += text.slice(last, span.end);
        } else {
            out += text.slice(last, span.start) + body;
        }
        last = span.end;
    }
    return out + text.slice(last);
}

// ---------- 收尾润色 ----------
function polish(file, text) {
    if (file.endsWith('.html')) text = text.split('lang="zh-CN"').join('lang="en"');
    // 「已添加「x」」译成 Added: x 后，拼接会留下空串常量
    if (file.endsWith('.js')) text = text.split("+ '')").join(')').split("' + '')").join("')");
    return text;
}

// ---------- 目标 ----------
const COPY_TREES = [
    ['desktop/app', 'desktop/app-en'],
    ['android/app/assets/www', 'android/app/assets/www-en'],
];
const SINGLE = [
    ['desktop/launcher/launcher.py', 'desktop/launcher-en/launcher.py'],
    ['desktop/installer/installer_core.py', 'desktop/installer-en/installer_core.py'],
    ['desktop/installer/setup.py', 'desktop/installer-en/setup.py'],
    ['desktop/installer/uninstall.py', 'desktop/installer-en/uninstall.py'],
];
// 与中文版共存：换应用 ID 与主程序名，避免覆盖安装、共用草稿目录
const PY_IDENTITY = [
    ['APP_ID = "DouyaHtmlStudio"', 'APP_ID = "DouyaHtmlStudioEN"'],
    ['DouyaHtmlStudio.exe', 'DouyaHtmlStudioEN.exe'],
];

function* walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) yield* walk(p);
        else yield p;
    }
}
function writeFile(dst, text) {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.writeFileSync(dst, text, 'utf8');
}

const leftover = [];
const files = [];

for (const [srcDir, dstDir] of COPY_TREES) {
    for (const file of walk(path.join(ROOT, srcDir))) {
        const rel = path.relative(srcDir, file).split(path.sep).join('/');
        // 英文包整份文案已是英文，不需要「中文 -> 英文」查表：
        // 这里写成空词典，既避免把中文键带进英文安装包，也让 i18n.js 的加载与调用照常工作。
        if (rel === 'js/i18n-dict.js') {
            writeFile(path.join(ROOT, dstDir, rel),
                '/* Douya HTML Studio (English build) - the interface is English in source, so no runtime dictionary is needed. */\n' +
                'window.I18N_DICT = {};\n');
            files.push(`${dstDir}/${rel}`);
            continue;
        }
        let out = translateFile(`${dstDir}/${rel}`, fs.readFileSync(file, 'utf8'), leftover);
        out = polish(`${dstDir}/${rel}`, out);
        writeFile(path.join(ROOT, dstDir, rel), out);
        files.push(`${dstDir}/${rel}`);
    }
}
for (const [src, dst] of SINGLE) {
    let out = translateFile(dst, fs.readFileSync(path.join(ROOT, src), 'utf8'), leftover);
    for (const [from, to] of PY_IDENTITY) out = out.split(from).join(to);
    writeFile(path.join(ROOT, dst), out);
    files.push(dst);
}

console.log(`生成 ${files.length} 个英文文件`);
if (leftover.length) {
    const uniq = new Map();
    for (const l of leftover) uniq.set(`${l.file}\u0000${l.text}`, l);
    console.error(`\n仍有 ${uniq.size} 条中文未翻译：`);
    for (const l of uniq.values()) console.error(`${l.file.split('/').pop()} [${l.kind}] ${JSON.stringify(l.text)}`);
    process.exit(2);
}
console.log('全部翻译完成，无中文残留。');
