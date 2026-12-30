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
  }
];
