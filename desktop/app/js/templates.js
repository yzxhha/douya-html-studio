/* ===================================================================
   豆芽HTML编辑器 · 内置模板
   =================================================================== */
'use strict';

function TE(type, x, y, w, h, props, anim) {
  return {
    id: uid(), type: type, x: x, y: y, w: w, h: h, z: 0,
    locked: false, hidden: false,
    props: Object.assign(baseProps(), props || {}),
    anim: Object.assign(defaultAnim(), anim || {})
  };
}
function mkProject(title, els, page) {
  var p = newProject(title);
  Object.assign(p.page, page || {});
  p.elements = els;
  els.forEach(function (e, i) { e.z = i + 1; });
  return p;
}
function A(type, delay) {
  return { type: type, trigger: 'scroll', duration: 780, delay: delay || 0, ease: 'easeOut', loop: false };
}

var TEMPLATES = [
  {
    id: 'blank',
    name: '空白画布',
    desc: '从零开始，自由摆放每一个元素',
    icon: 'artboard',
    thumbBg: '#f1f3f6',
    build: function () { return newProject('我的网页'); }
  },
  {
    id: 'landing',
    name: '产品落地页',
    desc: '首屏大标题 + 按钮 + 三张卖点卡片，适合介绍产品或服务',
    icon: 'rocket',
    thumbBg: '#2d5f3f',
    build: function () {
      var els = [];
      els.push(TE('shape', 0, 0, 1200, 600, {
        bgType: 'gradient', bgColor: '#0b7d52', bgColor2: '#22c58b', bgAngle: 150, radius: 0
      }));
      els.push(TE('nav', 40, 24, 1120, 68, {
        bgType: 'none', borderWidth: 0, brand: '豆芽 Studio', links: '首页,功能,价格,联系',
        brandColor: '#ffffff', linkColor: '#d8f8ea', fontSize: 14
      }));
      els.push(TE('text', 120, 168, 780, 150, {
        text: '让想法<br>变成一个真正的网页',
        fontSize: 52, fontWeight: 800, color: '#ffffff', lineHeight: 1.24, letterSpacing: 0
      }, A('fadeUp')));
      els.push(TE('text', 122, 336, 640, 66, {
        text: '不需要写代码，拖一拖、改改字，十分钟做出可以分享的页面。',
        fontSize: 18, color: '#e2fbf0', lineHeight: 1.75
      }, A('fadeUp', 120)));
      els.push(TE('button', 122, 436, 184, 56, {
        text: '免费开始制作', fontSize: 16, fontWeight: 600, color: '#0b7d52',
        bgType: 'color', bgColor: '#ffffff', radius: 12, shadow: 'md',
        align: 'center', valign: 'center', href: '#', target: '_self', hover: 'lift'
      }, A('fadeUp', 220)));
      els.push(TE('button', 322, 436, 156, 56, {
        text: '看看示例', fontSize: 16, fontWeight: 600, color: '#ffffff',
        bgType: 'none', borderWidth: 1, borderColor: '#8fdcbc', radius: 12,
        align: 'center', valign: 'center', href: '#', target: '_self', hover: 'glow'
      }, A('fadeUp', 300)));
      els.push(TE('text', 120, 682, 700, 52, {
        text: '三个理由，让你今天就能上线', fontSize: 34, fontWeight: 700, color: '#111827', lineHeight: 1.4
      }, A('fadeUp')));
      var cards = [
        { x: 120, t: '拖拽即所见', d: '左边拖模块，右边改样式，画布就是最终效果。' },
        { x: 480, t: '动效一句话', d: '选一个动效、调下时长，滚动时自然浮现。' },
        { x: 840, t: '一键变网页', d: '导出标准 HTML，可直接发给朋友或上线。' }
      ];
      cards.forEach(function (c, i) {
        els.push(TE('card', c.x, 770, 320, 220, {
          bgType: 'color', bgColor: '#ffffff', radius: 20, shadow: 'md', borderWidth: 1, borderColor: '#eef1f5'
        }, A('fadeUp', i * 110)));
        els.push(TE('text', c.x + 28, 806, 250, 34, {
          text: c.t, fontSize: 20, fontWeight: 700, color: '#111827', lineHeight: 1.4
        }, A('fadeUp', i * 110 + 60)));
        els.push(TE('text', c.x + 28, 852, 266, 110, {
          text: c.d, fontSize: 14, color: '#6b7280', lineHeight: 1.85
        }, A('fadeUp', i * 110 + 110)));
      });
      els.push(TE('text', 380, 1070, 440, 28, {
        text: '© 2026 豆芽 Studio · 用豆芽HTML编辑器制作', fontSize: 13, color: '#9aa4b2', align: 'center'
      }));
      return mkProject('产品落地页', els, { minHeight: 1180, bgColor: '#ffffff' });
    }
  },
  {
    id: 'personal',
    name: '个人主页',
    desc: '头像 + 简介 + 作品展示，适合作品集、自由职业者',
    icon: 'layout',
    thumbBg: '#e8ede9',
    build: function () {
      var els = [];
      els.push(TE('nav', 60, 20, 1080, 64, {
        bgType: 'none', borderWidth: 0, brand: '林小满', links: '作品,关于,联系',
        brandColor: '#0f3d2c', linkColor: '#4b6b5e', fontSize: 14
      }));
      els.push(TE('shape', 120, 150, 96, 96, {
        bgType: 'gradient', bgColor: '#18a06b', bgColor2: '#7ee2b8', bgAngle: 140, radius: 48, shadow: 'md'
      }));
      els.push(TE('text', 248, 156, 520, 52, {
        text: '林小满 · 视觉设计师', fontSize: 34, fontWeight: 800, color: '#10241c', lineHeight: 1.35
      }, A('fadeUp')));
      els.push(TE('text', 250, 212, 600, 30, {
        text: '做品牌、做界面，也做一些让人会心一笑的小东西。', fontSize: 15, color: '#5b7a6d'
      }, A('fadeUp', 90)));
      els.push(TE('text', 120, 300, 680, 110, {
        text: '八年设计经验，服务过 30+ 品牌。喜欢把复杂的想法，讲成一句简单的话。<br>目前接受远程合作，欢迎聊聊你的项目。',
        fontSize: 16, color: '#41564c', lineHeight: 1.95
      }, A('fadeUp', 160)));
      els.push(TE('button', 120, 446, 168, 50, {
        text: '查看作品', fontSize: 15, fontWeight: 600, color: '#ffffff',
        bgType: 'color', bgColor: '#10241c', radius: 10, align: 'center', valign: 'center',
        href: '#', target: '_self', hover: 'lift'
      }, A('fadeUp', 220)));
      var works = [
        { x: 120, c1: '#1d7a5a', c2: '#4fd1a0', t: '茶品牌视觉重塑' },
        { x: 480, c1: '#26406b', c2: '#6f9ce8', t: '阅读 App 界面' },
        { x: 840, c1: '#6b3f2a', c2: '#e0a97b', t: '咖啡馆空间导视' }
      ];
      works.forEach(function (w, i) {
        els.push(TE('shape', w.x, 560, 320, 224, {
          bgType: 'gradient', bgColor: w.c1, bgColor2: w.c2, bgAngle: 140, radius: 18, shadow: 'md'
        }, A('zoomIn', i * 120)));
        els.push(TE('text', w.x + 22, 722, 260, 32, {
          text: w.t, fontSize: 16, fontWeight: 600, color: '#ffffff', lineHeight: 1.4
        }, A('fadeUp', i * 120 + 80)));
      });
      els.push(TE('card', 120, 860, 960, 150, {
        bgType: 'color', bgColor: '#ffffff', radius: 20, shadow: 'md', borderWidth: 1, borderColor: '#e6f1ec'
      }, A('fadeUp')));
      els.push(TE('text', 160, 896, 520, 32, {
        text: '有项目想聊聊？', fontSize: 20, fontWeight: 700, color: '#10241c'
      }, A('fadeUp', 80)));
      els.push(TE('text', 160, 938, 560, 30, {
        text: '发邮件到 hello@example.com，通常 24 小时内回复。', fontSize: 14, color: '#5b7a6d'
      }, A('fadeUp', 130)));
      els.push(TE('button', 900, 900, 140, 46, {
        text: '联系我', fontSize: 14, fontWeight: 600, color: '#ffffff',
        bgType: 'color', bgColor: '#18a06b', radius: 10, align: 'center', valign: 'center',
        href: 'mailto:hello@example.com', target: '_self', hover: 'lift'
      }, A('fadeUp', 180)));
      return mkProject('个人主页', els, {
        minHeight: 1100, bgType: 'gradient', bgColor: '#f7fdfa', bgColor2: '#e3f6ee', bgAngle: 165
      });
    }
  },
  {
    id: 'signup',
    name: '活动报名页',
    desc: '左侧活动信息 + 右侧报名表单，适合沙龙、课程、直播',
    icon: 'ticket',
    thumbBg: '#2c3e50',
    build: function () {
      var els = [];
      els.push(TE('shape', 0, 0, 1200, 760, {
        bgType: 'gradient', bgColor: '#0f2f4a', bgColor2: '#2f7ea8', bgAngle: 155, radius: 0
      }));
      els.push(TE('text', 110, 170, 500, 34, {
        text: '线下沙龙 · 限额 40 人', fontSize: 14, fontWeight: 600, color: '#a9e2ff', letterSpacing: 2
      }, A('fadeUp')));
      els.push(TE('text', 110, 214, 480, 150, {
        text: '从 0 到 1<br>做出你的第一个网站', fontSize: 46, fontWeight: 800, color: '#ffffff', lineHeight: 1.3
      }, A('fadeUp', 100)));
      els.push(TE('text', 112, 386, 460, 120, {
        text: '12 月 28 日（周日）14:00 - 17:00<br>天津市和平区 · 二层分享空间<br>免费参加，需提前报名',
        fontSize: 15, color: '#d3ecff', lineHeight: 2
      }, A('fadeUp', 180)));
      els.push(TE('card', 660, 150, 440, 520, {
        bgType: 'color', bgColor: '#ffffff', radius: 24, shadow: 'lg'
      }, A('fadeUp', 120)));
      els.push(TE('text', 700, 196, 360, 36, {
        text: '预约席位', fontSize: 22, fontWeight: 700, color: '#0f2f4a'
      }, A('fadeUp', 200)));
      els.push(TE('text', 700, 238, 360, 28, {
        text: '填完提交即可，我们会发确认短信。', fontSize: 13, color: '#7b8b9a'
      }, A('fadeUp', 250)));
      var fields = [
        { y: 286, ph: '你的姓名' },
        { y: 350, ph: '手机号' },
        { y: 414, ph: '邮箱（接收资料）' }
      ];
      fields.forEach(function (f, i) {
        els.push(TE('input', 700, f.y, 360, 48, {
          placeholder: f.ph, inputType: i === 1 ? 'tel' : 'text', fontSize: 14,
          bgType: 'color', bgColor: '#f7f9fb', borderWidth: 1, borderColor: '#e3e8ee',
          radius: 10, padding: 14, valign: 'center', color: '#0f2f4a'
        }));
      });
      els.push(TE('button', 700, 494, 360, 52, {
        text: '提交报名', fontSize: 16, fontWeight: 600, color: '#ffffff',
        bgType: 'gradient', bgColor: '#1b5c86', bgColor2: '#2f9ec4', bgAngle: 120, radius: 100,
        align: 'center', valign: 'center', href: '#', target: '_self', hover: 'lift', shadow: 'md'
      }, A('fadeUp', 320)));
      els.push(TE('text', 700, 566, 360, 26, {
        text: '提交即表示同意活动须知', fontSize: 12, color: '#9aa8b4', align: 'center'
      }));
      els.push(TE('text', 110, 810, 700, 60, {
        text: '带上电脑，现场会一起动手做一个页面。', fontSize: 16, color: '#5d7386', lineHeight: 1.8
      }, A('fadeUp')));
      return mkProject('活动报名页', els, {
        minHeight: 980, bgType: 'gradient', bgColor: '#f4f9fc', bgColor2: '#e8f2f8', bgAngle: 170
      });
    }
  },
  {
    id: 'portfolio',
    name: '作品集',
    desc: '顶部身份条 + 三格作品，适合求职、接活时展示做过的东西',
    icon: 'artboard',
    thumbBg: '#23282b',
    build: function () {
      var els = [];
      els.push(TE('shape', 0, 0, 1200, 250, {
        bgType: 'color', bgColor: '#1f2426', radius: 0
      }));
      els.push(TE('text', 80, 64, 720, 56, {
        text: '李明 · 前端开发', fontSize: 34, fontWeight: 700, color: '#ffffff', lineHeight: 1.35
      }, A('fadeUp')));
      els.push(TE('text', 80, 132, 640, 44, {
        text: '做能直接用的网页，不写废话。', fontSize: 16, color: '#b7c0ba'
      }, A('fadeUp', 90)));
      els.push(TE('text', 80, 186, 640, 32, {
        text: 'hello@example.com · 接受远程合作', fontSize: 13, color: '#8b968f'
      }, A('fadeUp', 150)));
      var works = [
        { t: '工具站', d: '把常用小工具收进一个页面，离线也能用。' },
        { t: '组件库', d: '30 个纯 CSS 组件，不依赖任何框架。' },
        { t: '小插件', d: '一个拖拽排序的小库，压缩后 4KB。' }
      ];
      works.forEach(function (w, i) {
        var x = 80 + i * 380;
        els.push(TE('card', x, 330, 320, 250, {
          bgType: 'color', bgColor: '#ffffff', radius: 12, borderWidth: 1, borderColor: '#e3e8e5', shadow: 'sm'
        }, A('fadeUp', i * 110)));
        els.push(TE('text', x + 24, 360, 272, 40, {
          text: w.t, fontSize: 20, fontWeight: 700, color: '#1a1f24'
        }, A('fadeUp', i * 110 + 40)));
        els.push(TE('text', x + 24, 408, 272, 120, {
          text: w.d, fontSize: 14, color: '#4d565f', lineHeight: 1.85
        }, A('fadeUp', i * 110 + 90)));
        els.push(TE('button', x + 24, 512, 132, 42, {
          text: '看详情', fontSize: 13, fontWeight: 600, color: '#ffffff',
          bgType: 'color', bgColor: '#2d5f3f', radius: 6, align: 'center', valign: 'center',
          href: '#', target: '_self', hover: 'darken'
        }, A('fadeUp', i * 110 + 140)));
      });
      els.push(TE('divider', 80, 640, 1040, 1, { bgType: 'color', bgColor: '#e3e8e5' }));
      els.push(TE('text', 80, 664, 640, 32, {
        text: '正在找前端或全栈的机会，随时可以聊。', fontSize: 15, color: '#4d565f'
      }));
      return mkProject('我的作品集', els, { minHeight: 800, bgColor: '#ffffff' });
    }
  },
  {
    id: 'blog',
    name: '简易博客',
    desc: '标题 + 文章列表 + 分割线，一个页面就能开始写东西',
    icon: 'page',
    thumbBg: '#f1f3f6',
    build: function () {
      var els = [];
      els.push(TE('text', 80, 60, 800, 56, {
        text: '写点东西', fontSize: 36, fontWeight: 800, color: '#1a1f24', lineHeight: 1.3
      }, A('fadeUp')));
      els.push(TE('text', 80, 122, 700, 36, {
        text: '不定期更新，想到就写。', fontSize: 15, color: '#8a929b'
      }, A('fadeUp', 80)));
      var posts = [
        { d: '2026-12-01', t: '怎么做一个落地页', s: '先把一句话讲清楚，再考虑配色和动效。' },
        { d: '2026-12-08', t: '我为什么不用框架', s: '不是反对框架，是这种小工具不需要它。' },
        { d: '2026-12-15', t: '把网页导出成单个文件', s: '一个 .html 文件就能发给别人，双击就能看。' }
      ];
      posts.forEach(function (p, i) {
        var y = 200 + i * 190;
        els.push(TE('text', 80, y, 160, 26, { text: p.d, fontSize: 13, color: '#8a929b' }));
        els.push(TE('text', 80, y + 30, 800, 44, {
          text: p.t, fontSize: 24, fontWeight: 700, color: '#1a1f24', lineHeight: 1.4
        }, A('fadeUp', i * 100)));
        els.push(TE('text', 80, y + 78, 860, 56, {
          text: p.s, fontSize: 15, color: '#4d565f', lineHeight: 1.8
        }, A('fadeUp', i * 100 + 50)));
        els.push(TE('divider', 80, y + 148, 1040, 1, { bgType: 'color', bgColor: '#e3e8e5' }));
      });
      els.push(TE('text', 80, 800, 1040, 30, {
        text: '© 2026 我的博客 · 用豆芽HTML编辑器制作', fontSize: 13, color: '#9aa4b2'
      }));
      return mkProject('我的博客', els, { minHeight: 900, bgColor: '#ffffff' });
    }
  },
  {
    id: 'dashboard',
    name: '数据看板',
    desc: '数据块 + 进度条 + 表格，适合汇报关键指标',
    icon: 'stat',
    thumbBg: '#eef5ff',
    build: function () {
      var els = [];
      els.push(TE('text', 80, 56, 720, 52, {
        text: '这个月跑得怎么样', fontSize: 34, fontWeight: 800, color: '#1a1f24', lineHeight: 1.3
      }, A('fadeUp')));
      els.push(TE('alert', 80, 118, 720, 52, {
        text: '数据每 5 分钟刷新一次，最后更新：今天 09:20', alertType: 'info', fontSize: 14
      }, A('fadeUp', 60)));
      var stats = [
        { v: '1,284', u: '', l: '新增线索' },
        { v: '63', u: '%', l: '到店转化' },
        { v: '4.8', u: '分', l: '客户评分' }
      ];
      stats.forEach(function (s, i) {
        els.push(TE('stat', 80 + i * 360, 200, 320, 120, {
          value: s.v, unit: s.u, label: s.l, color: '#1d5b8f', statLabelColor: '#6b7280'
        }, A('fadeUp', 120 + i * 90)));
      });
      els.push(TE('text', 80, 356, 420, 32, {
        text: '各渠道进度', fontSize: 18, fontWeight: 700, color: '#1a1f24'
      }));
      els.push(TE('progress', 80, 396, 560, 34, { value: 82, note: '线上投放', barColor: '#1d5b8f' }, A('fadeUp')));
      els.push(TE('progress', 80, 442, 560, 34, { value: 54, note: '线下地推', barColor: '#2d8fa0' }, A('fadeUp', 80)));
      els.push(TE('table', 700, 356, 420, 200, {
        rows: '渠道|线索|转化\n线上投放|860|78%\n线下地推|424|54%', radius: 10, borderWidth: 1, borderColor: '#e3e8ee'
      }, A('fadeUp', 120)));
      els.push(TE('badge', 80, 520, 150, 32, { text: '环比 +18%', badgeBg: '#e8f3ff', badgeColor: '#1d5b8f', fontSize: 13 }, A('fadeUp', 200)));
      els.push(TE('quote', 80, 576, 620, 110, {
        text: '数字只是结果，真正要看的是每个渠道背后的人。', author: '运营组', quoteColor: '#cfe1fb', fontSize: 15
      }));
      return mkProject('数据看板', els, { minHeight: 800, bgType: 'color', bgColor: '#f7fbff', theme: 'ocean', accent: '#1d5b8f' });
    }
  },
  {
    id: 'launch',
    name: '新品发布页',
    desc: '标签 + 大标题 + 亮点列表 + 按钮，适合上新公告',
    icon: 'rocket',
    thumbBg: '#fff7f0',
    build: function () {
      var els = [];
      els.push(TE('shape', 0, 0, 1200, 420, {
        bgType: 'gradient', bgColor: '#c2562a', bgColor2: '#f0a26b', bgAngle: 150, radius: 0
      }));
      els.push(TE('badge', 88, 76, 140, 32, { text: '今天上新', badgeBg: 'rgba(255,255,255,.22)', badgeColor: '#ffffff', fontSize: 13 }, A('fadeUp')));
      els.push(TE('text', 88, 128, 760, 120, {
        text: '新的季节<br>换一套新的活法', fontSize: 50, fontWeight: 800, color: '#ffffff', lineHeight: 1.25
      }, A('fadeUp', 80)));
      els.push(TE('text', 88, 268, 600, 40, {
        text: '限量首发，开售前 24 小时下单多送一份。', fontSize: 17, color: '#ffeee3'
      }, A('fadeUp', 160)));
      els.push(TE('button', 88, 328, 180, 54, {
        text: '立刻预约', fontSize: 16, fontWeight: 600, color: '#c2562a', bgType: 'color', bgColor: '#ffffff',
        radius: 999, align: 'center', valign: 'center', href: '#', target: '_self', hover: 'lift', btnStyle: 'pill'
      }, A('fadeUp', 240)));
      els.push(TE('text', 88, 470, 640, 44, {
        text: '为什么值得换', fontSize: 30, fontWeight: 700, color: '#1a1f24'
      }, A('fadeUp')));
      els.push(TE('list', 88, 530, 620, 140, {
        items: '用的料更扎实，明面上看得见\n价格没涨，包装倒是瘦了一圈\n用完的空瓶可以寄回来换积分',
        ordered: true, fontSize: 15, color: '#3a444d'
      }, A('fadeUp', 80)));
      els.push(TE('quote', 88, 700, 620, 100, {
        text: '我们把复杂留在工厂，把简单交给你。', author: '产品组', quoteColor: '#f0c4a8', fontSize: 15
      }, A('fadeUp', 160)));
      els.push(TE('divider', 88, 830, 1024, 1, { bgType: 'color', bgColor: '#f0e2d8' }));
      els.push(TE('text', 88, 852, 1024, 30, {
        text: '© 2026 豆芽 Studio · 这个页面用豆芽HTML编辑器做的', fontSize: 13, color: '#9aa4b2'
      }));
      return mkProject('新品发布页', els, { minHeight: 940, bgType: 'gradient', bgColor: '#fff7f0', bgColor2: '#ffe3d0', bgAngle: 160, theme: 'sunset', accent: '#c2562a' });
    }
  },
  {
    id: 'pricingPage',
    name: '定价与报价',
    desc: '三档价格表 + 客户评价 + 折叠问答 + 页脚',
    icon: 'pricing',
    thumbBg: '#eef4ff',
    build: function () {
      var els = [];
      els.push(TE('badge', 88, 64, 150, 32, { text: '价格透明', badgeBg: '#e7f0ff', badgeColor: '#1d5b8f', fontSize: 13 }, A('fadeUp')));
      els.push(TE('text', 88, 112, 820, 76, {
        text: '选一档，<br>剩下的交给豆芽', fontSize: 42, fontWeight: 800, color: '#111827', lineHeight: 1.25
      }, A('fadeUp', 60)));
      els.push(TE('text', 88, 208, 700, 44, {
        text: '所有档位都能导出完整 HTML，不加水印，随时可以换。', fontSize: 16, color: '#4b5563'
      }, A('fadeUp', 120)));
      els.push(TE('pricing', 88, 280, 1024, 330, {
        tiers: '基础版|0|永久|1 个页面;常用模块;导出无限制\n专业版|99|每年|10 个页面;全部 34 个模块;优先支持\n团队版|299|每年|不限页面;多人协作;专属顾问',
        featured: 1, fontSize: 14
      }, A('fadeUp', 180)));
      els.push(TE('review', 88, 660, 480, 180, {
        stars: 5, text: '从打开到发布只花了半个小时，导出就是一个文件。',
        author: '陈小满', role: '独立设计师', avatarColor: '#1d5b8f', fontSize: 15
      }, A('fadeUp', 80)));
      els.push(TE('review', 616, 660, 496, 180, {
        stars: 5, text: '同事不用装软件，打开网页就能一起改。',
        author: '周立', role: '市场负责人', avatarColor: '#c2477a', fontSize: 15
      }, A('fadeUp', 160)));
      els.push(TE('text', 88, 904, 700, 44, {
        text: '常见问题', fontSize: 30, fontWeight: 700, color: '#111827'
      }, A('fadeUp')));
      els.push(TE('accordion', 88, 956, 1024, 240, {
        items: '可以商用吗？::可以，导出的网页完全属于你，不加水印也不限制用途。\n换电脑会不会丢？::项目存在浏览器本机，也可以「另存项目」带走文件。\n需要联网吗？::不需要，断网也能编辑和导出。',
        fontSize: 15
      }, A('fadeUp', 100)));
      els.push(TE('footer', 0, 1236, 1200, 96, {
        brand: '豆芽 Studio', copyright: '© 2027 豆芽 Studio', links: '隐私,条款,联系',
        bgType: 'color', bgColor: '#f4f8ff', footerColor: '#4b5563', fontSize: 14
      }));
      return mkProject('定价与报价', els, { minHeight: 1332, bgType: 'color', bgColor: '#f7faff', theme: 'ocean', accent: '#1d5b8f' });
    }
  },
  {
    id: 'aboutPage',
    name: '关于我们',
    desc: '团队卡 + 时间线 + 三个步骤 + 留言表单',
    icon: 'team',
    thumbBg: '#f6f3ff',
    build: function () {
      var els = [];
      els.push(TE('text', 88, 72, 760, 70, {
        text: '一间小工作室，<br>做了七年网页', fontSize: 40, fontWeight: 800, color: '#1f2937', lineHeight: 1.28
      }, A('fadeUp')));
      els.push(TE('text', 88, 172, 720, 44, {
        text: '人不多，但每个项目都有人从第一版跟到上线。', fontSize: 16, color: '#4b5563'
      }, A('fadeUp', 100)));
      els.push(TE('team', 88, 260, 1024, 200, {
        members: '张三|创始人\n李四|设计\n王五|前端\n赵六|交付', avatarColor: '#5b3d8f', fontSize: 14
      }, A('fadeUp', 160)));
      els.push(TE('text', 88, 520, 700, 44, {
        text: '这些年做过的事', fontSize: 28, fontWeight: 700, color: '#1f2937'
      }, A('fadeUp')));
      els.push(TE('timeline', 88, 574, 480, 240, {
        items: '2019|接下第一个整站项目\n2022|开始只做浏览器里能改的页面\n2025|把编辑器开源出去\n2027|发布豆芽 6.0', fontSize: 14
      }, A('fadeUp', 80)));
      els.push(TE('steps', 616, 574, 496, 130, {
        steps: '聊需求\n出第一版\n改到满意\n上线交付', fontSize: 14
      }, A('fadeUp', 140)));
      els.push(TE('quote', 616, 740, 496, 120, {
        text: '我们不太会做提案，习惯直接把东西做出来给人看。', author: '张三', quoteColor: '#cfc4e8', fontSize: 15
      }, A('fadeUp', 200)));
      els.push(TE('text', 88, 900, 700, 44, {
        text: '想聊聊？留一句话就行', fontSize: 28, fontWeight: 700, color: '#1f2937'
      }, A('fadeUp')));
      els.push(TE('form', 88, 954, 480, 300, {
        fields: '怎么称呼|text\n邮箱|email\n想说的话|textarea', submitText: '发出去', formNote: '工作日内会回复你', fontSize: 14
      }, A('fadeUp', 80)));
      els.push(TE('footer', 0, 1290, 1200, 96, {
        brand: '豆芽 Studio', copyright: '© 2027 豆芽 Studio', links: '作品,团队,联系',
        bgType: 'color', bgColor: '#f6f3ff', footerColor: '#4b5563', fontSize: 14
      }));
      return mkProject('关于我们', els, { minHeight: 1386, bgType: 'color', bgColor: '#fbf9ff', theme: 'grape', accent: '#5b3d8f' });
    }
  }
];

/* 运行期切英文时用的模板名（英文安装包本身已是英文，这里只服务中文包里的即时切换） */
var TEMPLATE_EN = {
  blank: { name: 'Blank canvas', desc: 'Start from scratch and place every element yourself.' },
  landing: { name: 'Product landing page', desc: 'Hero headline, two buttons and three feature cards.' },
  personal: { name: 'Personal page', desc: 'Avatar, short intro and work samples for freelancers.' },
  signup: { name: 'Event sign-up', desc: 'Event details on the left, sign-up form on the right.' },
  portfolio: { name: 'Portfolio', desc: 'Name banner plus three project cards for showing your work.' },
  blog: { name: 'Simple blog', desc: 'Title, post list and dividers. One page is enough to start.' },
  dashboard: { name: 'Metrics dashboard', desc: 'Stat blocks, progress bars and a table for reporting key numbers.' },
  launch: { name: 'Product launch', desc: 'Badge, big headline, highlight list and a call-to-action button.' },
  pricingPage: { name: 'Pricing page', desc: 'Three tiers, two testimonials, an FAQ accordion and a footer.' },
  aboutPage: { name: 'About us', desc: 'Team cards, a timeline, three delivery steps and a contact form.' }
};