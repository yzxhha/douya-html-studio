/* 三个 v6 文件头部注释逐行英文（make-en 对多行注释是按行查表的） */
import fs from 'node:fs';
import path from 'node:path';

const dir = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const add = {
  '豆芽HTML编辑器 · v6.0.0 底层小工具（零依赖）': 'Douya HTML Studio · v6.0.0 low-level helpers (zero dependencies)',
  '- V6Qr：二维码矩阵（版本 3 / 纠错 L / 字节模式 / 掩码 0）': '- V6Qr: QR matrices (version 3 / level L / byte mode / mask 0)',
  '- V6Zip：极简 ZIP 打包（只存储不压缩，带 CRC32）': '- V6Zip: a minimal ZIP writer (store only, with CRC32)',
  '- V6Min：导出前的 HTML 瘦身': '- V6Min: HTML slimming before export',
  '- V6Bytes：按 UTF-8 计算字节数': '- V6Bytes: UTF-8 byte length',
  '豆芽HTML编辑器 · v6.0.0 新增模块（15 个）': 'Douya HTML Studio · v6.0.0 — 15 new modules',
  '图表 / 代码块 / 选项卡 / 折叠面板 / 倒计时 / 评价卡 / 价格表 /': 'chart / code block / tabs / accordion / countdown / testimonial / pricing table /',
  '团队卡 / 步骤条 / 表单组 / 二维码 / 时间线 / 页脚 / 回到顶部 / 图标库': 'team / steps / form / QR code / timeline / footer / back to top / icon library',
  '全部零依赖，导出仍是单个 HTML 文件。': 'All of it is dependency-free, and the export is still a single HTML file.',
  '豆芽HTML编辑器 · v6.0.0 编辑器增强': 'Douya HTML Studio · v6.0.0 editor enhancements',
  '多选/成组/对齐分布、图层拖拽、历史步骤、标尺辅助线、画布缩放、': 'multi-select, grouping, align and distribute, layer drag, history, rulers and guides, zoom,',
  '我的主题、草稿快照、多页面站点、整站 ZIP、导出自检、部署指引、': 'my themes, draft snapshots, multi-page site, site ZIP, pre-export self-check, publishing guide,',
  '模块分类、图片粘贴、快捷键说明': 'module categories, image paste, keyboard shortcuts'
};
const dictPath = path.join(dir, 'extra-zh-en.json');
const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
let added = 0;
for (const [k, v] of Object.entries(add)) {
  if (!(k in dict)) added++;
  dict[k] = v;
}
fs.writeFileSync(dictPath, JSON.stringify(dict, null, 2) + '\n', 'utf8');
console.log('词条总数', Object.keys(dict).length, '本次新增', added);
