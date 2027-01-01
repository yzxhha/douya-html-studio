/* ===================================================================
   Douya HTML Studio · built-in templates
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
    name: 'Blank canvas',
    desc: 'Start empty and place every element yourself',
    icon: 'artboard',
    thumbBg: '#f1f3f6',
    build: function () { return newProject('My page'); }
  },
  {
    id: 'landing',
    name: 'Product landing page',
    desc: 'Hero headline + button + three feature cards, good for a product or service intro',
    icon: 'rocket',
    thumbBg: '#2d5f3f',
    build: function () {
      var els = [];
      els.push(TE('shape', 0, 0, 1200, 600, {
        bgType: 'gradient', bgColor: '#0b7d52', bgColor2: '#22c58b', bgAngle: 150, radius: 0
      }));
      els.push(TE('nav', 40, 24, 1120, 68, {
        bgType: 'none', borderWidth: 0, brand: 'Douya Studio', links: 'Home,Features,Pricing,Contact',
        brandColor: '#ffffff', linkColor: '#d8f8ea', fontSize: 14
      }));
      els.push(TE('text', 120, 168, 780, 150, {
        text: 'Turn an idea<br>into a real web page',
        fontSize: 52, fontWeight: 800, color: '#ffffff', lineHeight: 1.24, letterSpacing: 0
      }, A('fadeUp')));
      els.push(TE('text', 122, 336, 640, 66, {
        text: 'No code needed: drag, edit the words, and share a page in ten minutes.',
        fontSize: 18, color: '#e2fbf0', lineHeight: 1.75
      }, A('fadeUp', 120)));
      els.push(TE('button', 122, 436, 184, 56, {
        text: 'Start for free', fontSize: 16, fontWeight: 600, color: '#0b7d52',
        bgType: 'color', bgColor: '#ffffff', radius: 12, shadow: 'md',
        align: 'center', valign: 'center', href: '#', target: '_self', hover: 'lift'
      }, A('fadeUp', 220)));
      els.push(TE('button', 322, 436, 156, 56, {
        text: 'See the example', fontSize: 16, fontWeight: 600, color: '#ffffff',
        bgType: 'none', borderWidth: 1, borderColor: '#8fdcbc', radius: 12,
        align: 'center', valign: 'center', href: '#', target: '_self', hover: 'glow'
      }, A('fadeUp', 300)));
      els.push(TE('text', 120, 682, 700, 52, {
        text: 'Three reasons you can publish today', fontSize: 34, fontWeight: 700, color: '#111827', lineHeight: 1.4
      }, A('fadeUp')));
      var cards = [
        { x: 120, t: 'Drag and see it', d: 'Modules on the left, styles on the right, and the canvas is the final result.' },
        { x: 480, t: 'Effect summary', d: 'Pick an effect, adjust the duration, and it appears as you scroll.' },
        { x: 840, t: 'One click to a page', d: 'Exports standard HTML you can send to friends or publish.' }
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
        text: '© 2026 Douya Studio · Made with Douya HTML Studio', fontSize: 13, color: '#9aa4b2', align: 'center'
      }));
      return mkProject('Product landing page', els, { minHeight: 1180, bgColor: '#ffffff' });
    }
  },
  {
    id: 'personal',
    name: 'Personal page',
    desc: 'Avatar + bio + portfolio grid, good for a portfolio or freelancer page',
    icon: 'layout',
    thumbBg: '#e8ede9',
    build: function () {
      var els = [];
      els.push(TE('nav', 60, 20, 1080, 64, {
        bgType: 'none', borderWidth: 0, brand: 'Xiaoman Lin', links: 'Work,About,Contact',
        brandColor: '#0f3d2c', linkColor: '#4b6b5e', fontSize: 14
      }));
      els.push(TE('shape', 120, 150, 96, 96, {
        bgType: 'gradient', bgColor: '#18a06b', bgColor2: '#7ee2b8', bgAngle: 140, radius: 48, shadow: 'md'
      }));
      els.push(TE('text', 248, 156, 520, 52, {
        text: 'Xiaoman Lin · Visual Designer', fontSize: 34, fontWeight: 800, color: '#10241c', lineHeight: 1.35
      }, A('fadeUp')));
      els.push(TE('text', 250, 212, 600, 30, {
        text: 'I do brands, interfaces, and small things that make people smile.', fontSize: 15, color: '#5b7a6d'
      }, A('fadeUp', 90)));
      els.push(TE('text', 120, 300, 680, 110, {
        text: 'Eight years in design, 30+ brands served. I like turning complex ideas into one simple sentence.<br>Open to remote work — let us talk about your project.',
        fontSize: 16, color: '#41564c', lineHeight: 1.95
      }, A('fadeUp', 160)));
      els.push(TE('button', 120, 446, 168, 50, {
        text: 'View work', fontSize: 15, fontWeight: 600, color: '#ffffff',
        bgType: 'color', bgColor: '#10241c', radius: 10, align: 'center', valign: 'center',
        href: '#', target: '_self', hover: 'lift'
      }, A('fadeUp', 220)));
      var works = [
        { x: 120, c1: '#1d7a5a', c2: '#4fd1a0', t: 'Tea brand identity' },
        { x: 480, c1: '#26406b', c2: '#6f9ce8', t: 'The app interface' },
        { x: 840, c1: '#6b3f2a', c2: '#e0a97b', t: 'Cafe wayfinding' }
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
        text: 'Have a project in mind?', fontSize: 20, fontWeight: 700, color: '#10241c'
      }, A('fadeUp', 80)));
      els.push(TE('text', 160, 938, 560, 30, {
        text: 'Email hello@example.com, usually a reply within 24 hours.', fontSize: 14, color: '#5b7a6d'
      }, A('fadeUp', 130)));
      els.push(TE('button', 900, 900, 140, 46, {
        text: 'Contact me', fontSize: 14, fontWeight: 600, color: '#ffffff',
        bgType: 'color', bgColor: '#18a06b', radius: 10, align: 'center', valign: 'center',
        href: 'mailto:hello@example.com', target: '_self', hover: 'lift'
      }, A('fadeUp', 180)));
      return mkProject('Personal page', els, {
        minHeight: 1100, bgType: 'gradient', bgColor: '#f7fdfa', bgColor2: '#e3f6ee', bgAngle: 165
      });
    }
  },
  {
    id: 'signup',
    name: 'Event sign-up page',
    desc: 'Event details on the left, sign-up form on the right, good for meetups, courses and streams',
    icon: 'ticket',
    thumbBg: '#2c3e50',
    build: function () {
      var els = [];
      els.push(TE('shape', 0, 0, 1200, 760, {
        bgType: 'gradient', bgColor: '#0f2f4a', bgColor2: '#2f7ea8', bgAngle: 155, radius: 0
      }));
      els.push(TE('text', 110, 170, 500, 34, {
        text: 'In-person meetup · 40 seats', fontSize: 14, fontWeight: 600, color: '#a9e2ff', letterSpacing: 2
      }, A('fadeUp')));
      els.push(TE('text', 110, 214, 480, 150, {
        text: 'From 0 to 1<br>your first website', fontSize: 46, fontWeight: 800, color: '#ffffff', lineHeight: 1.3
      }, A('fadeUp', 100)));
      els.push(TE('text', 112, 386, 460, 120, {
        text: 'December 28 (Sunday) 14:00 - 17:00<br>Heping District, Tianjin · 2F Sharing Space<br>Free entry, please register in advance',
        fontSize: 15, color: '#d3ecff', lineHeight: 2
      }, A('fadeUp', 180)));
      els.push(TE('card', 660, 150, 440, 520, {
        bgType: 'color', bgColor: '#ffffff', radius: 24, shadow: 'lg'
      }, A('fadeUp', 120)));
      els.push(TE('text', 700, 196, 360, 36, {
        text: 'Reserve a seat', fontSize: 22, fontWeight: 700, color: '#0f2f4a'
      }, A('fadeUp', 200)));
      els.push(TE('text', 700, 238, 360, 28, {
        text: 'Fill in and submit; we send a confirmation text.', fontSize: 13, color: '#7b8b9a'
      }, A('fadeUp', 250)));
      var fields = [
        { y: 286, ph: 'Your name' },
        { y: 350, ph: 'Phone' },
        { y: 414, ph: 'Email (to receive details)' }
      ];
      fields.forEach(function (f, i) {
        els.push(TE('input', 700, f.y, 360, 48, {
          placeholder: f.ph, inputType: i === 1 ? 'tel' : 'text', fontSize: 14,
          bgType: 'color', bgColor: '#f7f9fb', borderWidth: 1, borderColor: '#e3e8ee',
          radius: 10, padding: 14, valign: 'center', color: '#0f2f4a'
        }));
      });
      els.push(TE('button', 700, 494, 360, 52, {
        text: 'Submit', fontSize: 16, fontWeight: 600, color: '#ffffff',
        bgType: 'gradient', bgColor: '#1b5c86', bgColor2: '#2f9ec4', bgAngle: 120, radius: 100,
        align: 'center', valign: 'center', href: '#', target: '_self', hover: 'lift', shadow: 'md'
      }, A('fadeUp', 320)));
      els.push(TE('text', 700, 566, 360, 26, {
        text: 'Submitting means you agree to the event terms', fontSize: 12, color: '#9aa8b4', align: 'center'
      }));
      els.push(TE('text', 110, 810, 700, 60, {
        text: 'Bring a laptop and we build a page together on site.', fontSize: 16, color: '#5d7386', lineHeight: 1.8
      }, A('fadeUp')));
      return mkProject('Event sign-up page', els, {
        minHeight: 980, bgType: 'gradient', bgColor: '#f4f9fc', bgColor2: '#e8f2f8', bgAngle: 170
      });
    }
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    desc: 'Name banner plus three project cards, good for job hunting or freelance work',
    icon: 'artboard',
    thumbBg: '#23282b',
    build: function () {
      var els = [];
      els.push(TE('shape', 0, 0, 1200, 250, {
        bgType: 'color', bgColor: '#1f2426', radius: 0
      }));
      els.push(TE('text', 80, 64, 720, 56, {
        text: 'Li Ming · Front-end developer', fontSize: 34, fontWeight: 700, color: '#ffffff', lineHeight: 1.35
      }, A('fadeUp')));
      els.push(TE('text', 80, 132, 640, 44, {
        text: 'I build pages that work, without the fluff.', fontSize: 16, color: '#b7c0ba'
      }, A('fadeUp', 90)));
      els.push(TE('text', 80, 186, 640, 32, {
        text: 'hello@example.com · open to remote work', fontSize: 13, color: '#8b968f'
      }, A('fadeUp', 150)));
      var works = [
        { t: 'Tool site', d: 'Everyday utilities gathered into one page that works offline.' },
        { t: 'Component library', d: 'Thirty pure-CSS components with no framework.' },
        { t: 'Small plugin', d: 'A drag-to-sort helper that weighs 4 KB.' }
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
          text: 'View details', fontSize: 13, fontWeight: 600, color: '#ffffff',
          bgType: 'color', bgColor: '#2d5f3f', radius: 6, align: 'center', valign: 'center',
          href: '#', target: '_self', hover: 'darken'
        }, A('fadeUp', i * 110 + 140)));
      });
      els.push(TE('divider', 80, 640, 1040, 1, { bgType: 'color', bgColor: '#e3e8e5' }));
      els.push(TE('text', 80, 664, 640, 32, {
        text: 'Looking for front-end or full-stack work — happy to talk any time.', fontSize: 15, color: '#4d565f'
      }));
      return mkProject('My portfolio', els, { minHeight: 800, bgColor: '#ffffff' });
    }
  },
  {
    id: 'blog',
    name: 'Simple blog',
    desc: 'Title, post list and dividers. One page is enough to start writing.',
    icon: 'page',
    thumbBg: '#f1f3f6',
    build: function () {
      var els = [];
      els.push(TE('text', 80, 60, 800, 56, {
        text: 'Notes', fontSize: 36, fontWeight: 800, color: '#1a1f24', lineHeight: 1.3
      }, A('fadeUp')));
      els.push(TE('text', 80, 122, 700, 36, {
        text: 'Updated whenever something comes to mind.', fontSize: 15, color: '#8a929b'
      }, A('fadeUp', 80)));
      var posts = [
        { d: '2026-12-01', t: 'How to build a landing page', s: 'Say the one thing clearly first; colours and motion come later.' },
        { d: '2026-12-08', t: 'Why I skip frameworks', s: 'Not against frameworks — this kind of tool just doesn\'t need one.' },
        { d: '2026-12-15', t: 'Export a page as a single file', s: 'One .html file you can send to anyone and open with a double click.' }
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
        text: '© 2026 My blog · made with Douya HTML Studio', fontSize: 13, color: '#9aa4b2'
      }));
      return mkProject('My blog', els, { minHeight: 900, bgColor: '#ffffff' });
    }
  },
  {
    id: 'dashboard',
    name: 'Metrics dashboard',
    desc: 'Stat blocks, progress bars and a table for reporting key numbers.',
    icon: 'stat',
    thumbBg: '#eef5ff',
    build: function () {
      var els = [];
      els.push(TE('text', 80, 56, 720, 52, {
        text: 'How is this month going', fontSize: 34, fontWeight: 800, color: '#1a1f24', lineHeight: 1.3
      }, A('fadeUp')));
      els.push(TE('alert', 80, 118, 720, 52, {
        text: 'Refreshed every 5 minutes — last update: today 09:20', alertType: 'info', fontSize: 14
      }, A('fadeUp', 60)));
      var stats = [
        { v: '1,284', u: '', l: 'New leads' },
        { v: '63', u: '%', l: 'Store conversion' },
        { v: '4.8', u: 'pts', l: 'Customer rating' }
      ];
      stats.forEach(function (s, i) {
        els.push(TE('stat', 80 + i * 360, 200, 320, 120, {
          value: s.v, unit: s.u, label: s.l, color: '#1d5b8f', statLabelColor: '#6b7280'
        }, A('fadeUp', 120 + i * 90)));
      });
      els.push(TE('text', 80, 356, 420, 32, {
        text: 'Progress by channel', fontSize: 18, fontWeight: 700, color: '#1a1f24'
      }));
      els.push(TE('progress', 80, 396, 560, 34, { value: 82, note: 'Online ads', barColor: '#1d5b8f' }, A('fadeUp')));
      els.push(TE('progress', 80, 442, 560, 34, { value: 54, note: 'Field sales', barColor: '#2d8fa0' }, A('fadeUp', 80)));
      els.push(TE('table', 700, 356, 420, 200, {
        rows: 'Channel|Leads|Conversion\nOnline ads|860|78%\nField sales|424|54%', radius: 10, borderWidth: 1, borderColor: '#e3e8ee'
      }, A('fadeUp', 120)));
      els.push(TE('badge', 80, 520, 150, 32, { text: '+18% MoM', badgeBg: '#e8f3ff', badgeColor: '#1d5b8f', fontSize: 13 }, A('fadeUp', 200)));
      els.push(TE('quote', 80, 576, 620, 110, {
        text: 'Numbers are only the outcome. What matters is the people behind each channel.', author: 'Ops team', quoteColor: '#cfe1fb', fontSize: 15
      }));
      return mkProject('Metrics dashboard', els, { minHeight: 800, bgType: 'color', bgColor: '#f7fbff', theme: 'ocean', accent: '#1d5b8f' });
    }
  },
  {
    id: 'launch',
    name: 'Product launch',
    desc: 'Badge, big headline, highlight list and a button for launch announcements.',
    icon: 'rocket',
    thumbBg: '#fff7f0',
    build: function () {
      var els = [];
      els.push(TE('shape', 0, 0, 1200, 420, {
        bgType: 'gradient', bgColor: '#c2562a', bgColor2: '#f0a26b', bgAngle: 150, radius: 0
      }));
      els.push(TE('badge', 88, 76, 140, 32, { text: 'Out today', badgeBg: 'rgba(255,255,255,.22)', badgeColor: '#ffffff', fontSize: 13 }, A('fadeUp')));
      els.push(TE('text', 88, 128, 760, 120, {
        text: 'A new season<br>A new way to live', fontSize: 50, fontWeight: 800, color: '#ffffff', lineHeight: 1.25
      }, A('fadeUp', 80)));
      els.push(TE('text', 88, 268, 600, 40, {
        text: 'Limited first run — order within the first 24 hours and get one extra.', fontSize: 17, color: '#ffeee3'
      }, A('fadeUp', 160)));
      els.push(TE('button', 88, 328, 180, 54, {
        text: 'Pre-order now', fontSize: 16, fontWeight: 600, color: '#c2562a', bgType: 'color', bgColor: '#ffffff',
        radius: 999, align: 'center', valign: 'center', href: '#', target: '_self', hover: 'lift', btnStyle: 'pill'
      }, A('fadeUp', 240)));
      els.push(TE('text', 88, 470, 640, 44, {
        text: 'Why switch', fontSize: 30, fontWeight: 700, color: '#1a1f24'
      }, A('fadeUp')));
      els.push(TE('list', 88, 530, 620, 140, {
        items: 'Better materials you can actually see\nSame price, slimmer packaging\nSend the empty bottle back for points',
        ordered: true, fontSize: 15, color: '#3a444d'
      }, A('fadeUp', 80)));
      els.push(TE('quote', 88, 700, 620, 100, {
        text: 'We keep the complexity in the factory and hand you the simple part.', author: 'Product team', quoteColor: '#f0c4a8', fontSize: 15
      }, A('fadeUp', 160)));
      els.push(TE('divider', 88, 830, 1024, 1, { bgType: 'color', bgColor: '#f0e2d8' }));
      els.push(TE('text', 88, 852, 1024, 30, {
        text: '© 2026 Douya Studio · Made with Douya HTML Studio', fontSize: 13, color: '#9aa4b2'
      }));
      return mkProject('Product launch', els, { minHeight: 940, bgType: 'gradient', bgColor: '#fff7f0', bgColor2: '#ffe3d0', bgAngle: 160, theme: 'sunset', accent: '#c2562a' });
    }
  },
  {
    id: 'pricingPage',
    name: 'Pricing',
    desc: 'Three pricing tiers, customer quotes, an FAQ accordion and a footer',
    icon: 'pricing',
    thumbBg: '#eef4ff',
    build: function () {
      var els = [];
      els.push(TE('badge', 88, 64, 150, 32, { text: 'Clear pricing', badgeBg: '#e7f0ff', badgeColor: '#1d5b8f', fontSize: 13 }, A('fadeUp')));
      els.push(TE('text', 88, 112, 820, 76, {
        text: 'Pick a tier,<br>we handle the rest', fontSize: 42, fontWeight: 800, color: '#111827', lineHeight: 1.25
      }, A('fadeUp', 60)));
      els.push(TE('text', 88, 208, 700, 44, {
        text: 'Every tier exports a complete HTML file with no watermark, and you can switch tiers whenever you like.', fontSize: 16, color: '#4b5563'
      }, A('fadeUp', 120)));
      els.push(TE('pricing', 88, 280, 1024, 330, {
        tiers: 'Starter|0|forever|1 page;core modules;unlimited exports\nPro|99|per year|10 pages;all 34 modules;priority support\nTeam|299|per year|unlimited pages;multiplayer;dedicated advisor',
        featured: 1, fontSize: 14
      }, A('fadeUp', 180)));
      els.push(TE('review', 88, 660, 480, 180, {
        stars: 5, text: 'Opening the app to publishing took half an hour, and the export was a single file.',
        author: 'Chen Xiaoman', role: 'Freelance designer', avatarColor: '#1d5b8f', fontSize: 15
      }, A('fadeUp', 80)));
      els.push(TE('review', 616, 660, 496, 180, {
        stars: 5, text: 'Nobody on the team had to install anything — we just opened the page and edited together.',
        author: 'Zhou Li', role: 'Head of marketing', avatarColor: '#c2477a', fontSize: 15
      }, A('fadeUp', 160)));
      els.push(TE('text', 88, 904, 700, 44, {
        text: 'Frequently asked', fontSize: 30, fontWeight: 700, color: '#111827'
      }, A('fadeUp')));
      els.push(TE('accordion', 88, 956, 1024, 240, {
        items: 'Can I use it commercially?::Yes. The exported page is yours, with no watermark and no usage limits.\nWill I lose work if I switch computers?::Projects live in your browser, and Save project lets you carry the file with you.\nDoes it need internet?::No. Editing and exporting work fully offline.',
        fontSize: 15
      }, A('fadeUp', 100)));
      els.push(TE('footer', 0, 1236, 1200, 96, {
        brand: 'Douya Studio', copyright: '© 2027 Douya Studio', links: 'Privacy,Terms,Contact',
        bgType: 'color', bgColor: '#f4f8ff', footerColor: '#4b5563', fontSize: 14
      }));
      return mkProject('Pricing', els, { minHeight: 1332, bgType: 'color', bgColor: '#f7faff', theme: 'ocean', accent: '#1d5b8f' });
    }
  },
  {
    id: 'aboutPage',
    name: 'About us',
    desc: 'Team cards, a timeline, three steps and a contact form',
    icon: 'team',
    thumbBg: '#f6f3ff',
    build: function () {
      var els = [];
      els.push(TE('text', 88, 72, 760, 70, {
        text: 'A small studio,<br>seven years of building websites', fontSize: 40, fontWeight: 800, color: '#1f2937', lineHeight: 1.28
      }, A('fadeUp')));
      els.push(TE('text', 88, 172, 720, 44, {
        text: 'We are not a big team, but someone stays with every project from the first draft to launch.', fontSize: 16, color: '#4b5563'
      }, A('fadeUp', 100)));
      els.push(TE('team', 88, 260, 1024, 200, {
        members: 'Alex Chen|Founder\nLi Si|Design\nWang Wu|Frontend\nZhao Liu|Delivery', avatarColor: '#5b3d8f', fontSize: 14
      }, A('fadeUp', 160)));
      els.push(TE('text', 88, 520, 700, 44, {
        text: 'What we have shipped', fontSize: 28, fontWeight: 700, color: '#1f2937'
      }, A('fadeUp')));
      els.push(TE('timeline', 88, 574, 480, 240, {
        items: '2019|Our first full site project\n2022|Started building pages that edit in the browser\n2025|Open-sourced the editor\n2027|Shipped Douya 6.0', fontSize: 14
      }, A('fadeUp', 80)));
      els.push(TE('steps', 616, 574, 496, 130, {
        steps: 'Talk it over\nFirst draft\nIterate until it feels right\nLaunch', fontSize: 14
      }, A('fadeUp', 140)));
      els.push(TE('quote', 616, 740, 496, 120, {
        text: 'We are not good at slide decks; we would rather build the thing and show you.', author: 'Alex Chen', quoteColor: '#cfc4e8', fontSize: 15
      }, A('fadeUp', 200)));
      els.push(TE('text', 88, 900, 700, 44, {
        text: 'Want to talk? Leave a line.', fontSize: 28, fontWeight: 700, color: '#1f2937'
      }, A('fadeUp')));
      els.push(TE('form', 88, 954, 480, 300, {
        fields: 'Name|text\nEmail|email\nMessage|textarea', submitText: 'Send it', formNote: 'We reply within one business day', fontSize: 14
      }, A('fadeUp', 80)));
      els.push(TE('footer', 0, 1290, 1200, 96, {
        brand: 'Douya Studio', copyright: '© 2027 Douya Studio', links: 'Work,Team,Contact',
        bgType: 'color', bgColor: '#f6f3ff', footerColor: '#4b5563', fontSize: 14
      }));
      return mkProject('About us', els, { minHeight: 1386, bgType: 'color', bgColor: '#fbf9ff', theme: 'grape', accent: '#5b3d8f' });
    }
  }
];

/* Template names for the runtime English switch (the English package is already English; this only serves the live switch in the Chinese package) */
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