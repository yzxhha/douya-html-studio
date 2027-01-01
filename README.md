🇺🇸 English | 🇨🇳 [中文](README_zh.md)

# Douya HTML Studio

**A free, offline drag-and-drop HTML page builder for Windows and Android. No coding, no account, no server — point, click, export a single `.html` file you can open or send to anyone.**

[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)
![platform](https://img.shields.io/badge/platform-Windows%20%7C%20Android-blue)
[![release](https://img.shields.io/badge/release-v6.0.0-2d5f3f)](https://github.com/yzxhha/douya-html-studio/releases/latest)

![Douya HTML Studio on Windows](docs/screenshots/en-desktop-editor.png)

Drag a module onto the canvas, type your text directly on the page, pick a style and an entrance animation, hit **Export page**. What you get is one self-contained HTML file: inline CSS, a few lines of JS for the animations, zero external requests. Double-click it, or attach it to an email — it just works.

Everything runs locally. The editor ships its own loopback HTTP server so drafts autosave in the browser's `localStorage`; nothing is uploaded, there is no telemetry and no cloud account.

---

## Download

Grab a build from [Releases](https://github.com/yzxhha/douya-html-studio/releases/latest) — no toolchain needed.

| Platform | English | 中文 |
| --- | --- | --- |
| Windows 10 / 11 | [Douya HTML Studio v6.0.0 Setup](https://github.com/yzxhha/douya-html-studio/releases/download/v6.0.0/douya-html-studio-6.0.0-en-windows-setup.exe) | [豆芽HTML编辑器 v6.0.0 安装程序](https://github.com/yzxhha/douya-html-studio/releases/download/v6.0.0/douya-html-studio-6.0.0-windows-setup.exe) |
| Android 7.0+ | [Douya HTML Studio v6.0.0 APK](https://github.com/yzxhha/douya-html-studio/releases/download/v6.0.0/douya-html-studio-6.0.0-en-android.apk) | [豆芽HTML编辑器 v6.0.0 APK](https://github.com/yzxhha/douya-html-studio/releases/download/v6.0.0/douya-html-studio-6.0.0-android.apk) |

The English edition is a **separate app**, not a skin: different program name, its own install folder and its own drafts, and on Android a different package (`com.douya.htmlstudio.en`), so both can live on the same machine without touching each other's files. The Chinese Windows build can also flip its own interface to English from the top bar, but that only relabels the editor — your page content is never translated, and the exported file stays byte-identical.

> Neither installer is code-signed. Windows SmartScreen will warn on first run (**More info → Run anyway**); Android will ask you to allow installs from unknown sources. The builds are reproducible from this repo if that matters to you — see [Build from source](#build-from-source).

---

## Quick start

1. **Install** — run the setup (or sideload the APK). On Windows it installs per-user, no admin rights.
2. **Pick a starting point** — the app opens with a demo page on the canvas; apply one of the ten templates, or drop modules from the left panel onto the canvas and double-click any text to type over it.
3. **Export** — click **Export page**. You get a self-check list plus a full-screen look at the real file (desktop / tablet / phone widths), then the file lands in your Downloads folder on Windows, or `Download/Douya HTML Studio` on Android. Need several pages or a slimmer file? **Pages → Export whole site (ZIP)** and **Export compressed** are one click away.

That's the whole loop. The in-app **Guide** button walks through the first five steps, and a collapsible *What's new* block sits at the bottom of it.

---

## Features

**Editing**
- 34 module types: heading, paragraph, button, image, card, shape, input, navbar, icon, carousel, table, progress bar, badge, notice bar, stat block, quote, list, divider, raw HTML snippet, plus chart, pricing table, tabs, accordion, countdown, testimonial, team, steps, form, QR code, timeline, footer, back-to-top, icon library and code block
- Module library split into categories (All / Layout / Content / Data / Interactive) with a search box, so thirty-four modules are still one keystroke away
- Grid snapping with a selectable 4 / 8 / 16 px step
- Drag to place with snap guides; lines appear within 5 px of the page centre or the thirds, and the guide names what it locked onto ("Centre", "Thirds"); hold <kbd>Alt</kbd> to drag freely
- Rulers along the top and left edge, plus guides you drag out of them and drop anywhere on the canvas (toggle the rulers off if you want the space back)
- Arrow keys nudge by 1 px, 8 resize handles (on touch only the corners — they hide when an element is too small to grab)
- Double-click to edit text in place (`contenteditable`, WYSIWYG); paste an image from the clipboard straight onto the canvas
- Select several elements — <kbd>Shift</kbd>+click, or drag a marquee on empty canvas — then align them (left / centre / right / top / middle / bottom), distribute them evenly, group them or move them as one
- Layers panel: rename, show/hide, lock, reorder, drag a row to restack; multi-select works there too
- History panel that lists the last steps by name ("Added chart", "Moved button") and lets you jump back to any of them, on top of a 30-step undo stack
- Undo/redo capped at 30 steps, duplicate, delete, clear
- Autosave to `localStorage` after every change, with the time of the last save in the status bar
- Snapshots: save the current canvas under a name, keep up to 10, restore any of them later

**Styling**
- Light and dark editor themes (`:root` CSS variables); the canvas and the preview stay white, because what you see is what you export
- Font family, size, weight, line height, letter spacing, horizontal/vertical alignment
- Background: transparent, solid, or two-stop gradient with angle
- Radius, border, shadow presets, blur, opacity, padding
- Six button presets — solid, outline, soft, ghost, text link and pill — that set colour, border and radius in one click
- Ten page themes (Forest green, Deep ocean, Sunset orange, Ink black, Paper beige, Sakura pink, Mint teal, Grape purple, Desert sand, Night navy): each swaps the page background, the global font and the accent colour
- **My themes**: tweak a theme, save it with your own name, and it joins the gallery next to the built-ins; export them as JSON and import them on another machine
- The accent colour is written into the exported page as `--da-accent`, and new buttons, progress bars and badges inherit it, so one page keeps one colour voice
- Button hover effects (lift / darken / outline)

**Animations**
- 12 entrance effects (fade, slide up/down/left/right, zoom in/out, rotate, flip, blur, …)
- Trigger on page load or when scrolled into view; duration, delay, easing and loop are adjustable
- Per-element **Play** preview without leaving the canvas

**Templates & pages**
- 10 built-in templates: blank canvas, product landing page, personal profile, event signup, portfolio, simple blog, metrics dashboard, product launch, pricing page, about page
- Multi-page project: add, duplicate, rename and delete pages, each with its own canvas and settings; the page list shows every page with its element count
- Add a dedicated 390 px phone page and export it as its own file — hand-tuned mobile beats a squeezed desktop layout
- Preview at desktop / tablet (768 px) / phone widths
- Export the whole site as a ZIP (`index.html`, `page-2.html`, …) with the page links already wired up

**Export**
- A self-check list before the export happens: empty text, images without a file or URL, elements hanging off the canvas, a blank page title
- Confirm screen showing the real exported page, full screen, in the width you pick, with a dark-canvas switch to check contrast
- Two ways out: **Export page** or **Export compressed** (whitespace stripped, typically 10–20 % smaller, opens the same)
- Export to a dependency-free single-file HTML (inline CSS plus minimal JS), with `meta description`, `keywords` and Open Graph tags taken from the page settings
- A deploy note after export (where to upload the file: GitHub Pages, Netlify, a folder on your own server)
- Save the project as `.json` and reopen it later

| Pricing template: price table, testimonials, accordion — module categories on the left, rulers on the canvas | Pages: add a 390 px phone page, or export the whole site as a ZIP |
| --- | --- |
| ![Pricing template and module categories](docs/screenshots/en-desktop-v6.png) | ![Pages dialog](docs/screenshots/en-desktop-pages.png) |

| Dark editor theme (canvas stays white) | Confirm export, tablet width |
| --- | --- |
| ![Dark mode](docs/screenshots/en-desktop-dark.png) | ![Export confirmation](docs/screenshots/en-desktop-export.png) |

---

## How it compares

Most "drag-and-drop builder" repos are **libraries you integrate**, not something you can install and use today. This one is the opposite trade-off.

| Project | Form | Relation to this project |
| --- | --- | --- |
| [GrapesJS](https://github.com/GrapesJS/grapesjs) | TS web-builder framework | The most complete base to build on — you write the UI, storage and backend yourself |
| [Puck](https://github.com/puckeditor/puck) | React visual editor | Embeds inside a React app |
| [h5-Dooring](https://github.com/MrXujiang/h5-Dooring) | Chinese H5 builder platform | Closest feature set, but needs Node + a database + accounts |
| [Instatic](https://github.com/CoreBunch/Instatic) | Self-hosted visual CMS | Open-source Webflow alternative with CMS and collaboration |
| [VvvebJs](https://github.com/givanz/VvvebJs) | Vanilla-JS drag-drop library | Nearest tech stack (no deps, static), still a library to embed |

What is different here:

- **A product, not an SDK** — Windows installer and an APK; install and start building. No npm install, no schema to configure.
- **Real mobile editing** — touch-tuned resize handles, a bottom properties drawer and pinch-zoom, so an Android phone can edit *and* export, not just preview.
- **No dependencies, no backend** — plain static front-end plus a loopback HTTP server. No Node, no database, no account, and the exported file opens without a network.
- **Made for non-developers** — click-and-type text, a five-step first-run guide, templates and animations; nothing to read before you start.

If you need a CMS, multi-user collaboration or backend data binding, GrapesJS / Instatic / Puck are the better fit. If you want a landing page finished today, this is less work.

---

## Two platforms, one engine

| | Windows desktop | Android |
| --- | --- | --- |
| How it runs | Python launcher starts a local HTTP server and opens the editor in an Edge/Chrome `--app` window (no address bar) | WebView loading an in-app local HTTP server on `127.0.0.1` |
| Installer | `Setup.exe` — tkinter wizard, per-user, shortcuts + uninstall entry | Self-signed APK, sideload to install |
| Interaction | Mouse drag, right-hand inspector, keyboard shortcuts | Tap/drag, bottom module bar, bottom properties drawer, pinch zoom |
| Export target | Browser downloads folder | `Download/Douya HTML Studio` |

Both share the same editor core (`desktop/app/js/core.js`); the Android build adds `mobile.css` + `mobile.js` for touch behaviour and the native file-save bridge. `tools/sync-www.mjs` copies the desktop front-end into the Android assets, so there is exactly one copy of the editor logic in the repository.

| Editor | Properties | First-run guide |
| --- | --- | --- |
| ![Android editor](docs/screenshots/en-android-editor.png) | ![Android properties panel](docs/screenshots/en-android-panel.png) | ![Android guide](docs/screenshots/en-android-guide.png) |

![Windows setup](docs/screenshots/en-windows-setup.png)

---

## Build from source

Requirements: Windows, Python 3.9+ with tkinter, and Edge or Chrome installed.

**Run the editor without packaging**

```powershell
cd desktop
py launcher\launcher.py
```

**Build the Windows installer**

```powershell
py -m pip install --upgrade pyinstaller
cd desktop
pwsh -File .\build.ps1
# -> desktop\build\dist\{DouyaHtmlStudio.exe, Uninstall.exe, Setup.exe}
```

**Build the APK** (no Gradle; the script calls `aapt2 → javac → d8 → zipalign → apksigner`)

```powershell
$env:JAVA_HOME        = "C:\path\to\jdk-17"
$env:ANDROID_SDK_ROOT = "C:\path\to\android-sdk"   # needs platforms;android-34 + build-tools;34.0.0
cd android
pwsh -File .\build.ps1
# -> android\豆芽HTML编辑器-6.0.0.apk (signed, installable)
```

Notes:

- Package `com.douya.htmlstudio`, `minSdk 21`, `targetSdk 34`. Permissions: `INTERNET` (loopback only) plus legacy storage write on Android 9 and below.
- Signing uses a demo keystore generated on first build (`android/keystore/douya-debug.keystore`, password `douya123`, git-ignored). Same machine ⇒ same signature across builds. **Replace it with your own key before publishing to a store.**
- Launcher icons are generated from `android/assets-icon-src.png` via `python tools/make-icons.py`.

**The English edition is generated, not forked**

`tools/i18n/raw-zh.json` is the Chinese inventory, `en-1.tsv` / `en-2.tsv` / `extra-zh-en.json` hold the per-string translations, and `make-en.mjs` replaces whole literals (JS strings, template strings, HTML text nodes and attributes, CSS/Python comments) — never regex-substituting inside sentences.

The editor's own interface can also switch between Chinese and English at runtime. That dictionary (`desktop/app/js/i18n-dict.js`, 1,085 strings) is generated by `make-dict.mjs` from the same translation files, so both mechanisms stay in sync; it only rewrites text nodes and `title` / `placeholder` / `aria-label`, never the canvas, and it is emptied out in the English build where the source text is already English.

```powershell
node tools/sync-www.mjs        # desktop/app -> android/app/assets/www (one copy of the editor)
node tools/i18n/make-dict.mjs  # runtime dictionary for the in-app language switch
node tools/i18n/make-en.mjs
# -> desktop/app-en, android/app/assets/www-en, desktop/launcher-en, desktop/installer-en
# exits with code 2 if any Chinese string is still untranslated

cd desktop ; pwsh -File .\build-en.ps1      # English setup
cd android ; pwsh -File .\build-en.ps1      # English APK (package .en, installs alongside)
```

---

## Tests

End-to-end in a real browser (Chromium via Puppeteer); the Android suites use a mobile viewport with touch events, so no emulator is needed.

```powershell
cd desktop\test ; npm install
node test.js                     # 18 checks: guide, add/drag/resize, edit, animation, undo, export, preview, templates, layers, reload
node test-v31.js                 # 33 checks: snapping + guide labels, 30-step history, autosave time, dark mode, 6 templates, carousel, tablet preview, export confirmation, runtime language switch
$env:DOUYA_TEST_APP='app-en'; $env:DOUYA_TEST_PORT='8900'; $env:DOUYA_TEST_CJK='1'
node test.js                     # 19 checks: same + "no Chinese left in the UI"
$env:DOUYA_TEST_PORT='8901'
node test-v31.js                 # 27 checks: same feature set against the English build
$env:DOUYA_TEST_PORT='8902'
node test-v4.js                  # 11 checks: table / progress bar / badge modules, 8 px grid snapping, export SEO meta
node test-v5.js                  # 15 checks: notice/stat/quote/list modules, button presets, ten page themes, module search, 16 px snapping
node test-v6.js                  # 21 checks: 34 modules / 10 templates, module categories, multi-select + align, marquee, history panel, rulers and guides, my themes, snapshots, multi-page + site ZIP, compressed export, self-check

cd ..\..\android\test ; npm install
node mobile-test.js              # 21 checks: touch add, drawer, drag, handle policy, native export bridge, back key, reload
$env:DOUYA_TEST_WWW='www-en'; $env:DOUYA_TEST_PORT='8894'; $env:DOUYA_TEST_CJK='1'
node mobile-test.js              # 22 checks: same + "no Chinese left in the UI"

node v6-mobile-check.js          # 6 checks: v6 chrome on a phone viewport — categories hidden, chart/QR/tabs render, More menu fits, pages dialog, self-check
node resp-check.js               # layout across 5 screen sizes
```

`LocalServer` (the embedded HTTP server) also has a JVM test that runs on the desktop JVM — routing, MIME types, 404, SPA fallback, 8 concurrent requests, port reuse. Details in the [Chinese README](README_zh.md#测试), or run `javac`/`java` as shown there.

Browser lookup is automatic (Chrome or Edge); set `CHROME_PATH` to override.

---

## Project layout

```
desktop/            Windows app: app/ (static front-end), launcher/, installer/, assets/, test/, build*.ps1
android/            Android app: app/ (Java + res + assets/www), test/, build*.ps1
tools/i18n/         Chinese inventory + en translations + the English build generator + runtime dictionary
tools/sync-www.mjs  desktop front-end -> Android assets sync
docs/screenshots/   README screenshots (en-* for the English edition)
```

Front-end internals, for anyone changing the code:

- **Zero-dependency front-end** — no framework, no build step. `core.js` owns state and rendering (`state`, `renderPage`, `applyStyles`, history), `panel.js` the inspector and module/template/layer lists, `main.js` the toolbar, shortcuts, preview and export, `templates.js` the template data, `i18n.js` the runtime language switch.
- **How export works** — `buildExportHTML()` turns every element back into an absolutely-positioned `<div>` from its `props`, inlining CSS and the animation runtime into one file; `RUNTIME_CSS` is what keeps the export pixel-identical to the canvas.
- **Why desktop runs an HTTP server** — under `file://`, `localStorage` and downloads are restricted in some browsers; a `127.0.0.1` static server is the reliable option, with a separate `--user-data-dir` so the editor gets its own session.
- **Why Android runs one too** — `file://` `localStorage` is unreliable inside a WebView and autosave depends on it; the server keeps a fixed port (stored in SharedPreferences) so drafts survive a process kill.
- **Native save bridge** — on export the web layer base64-encodes the HTML and calls `AndroidBridge.saveFile()`; the Java side writes through MediaStore on Android 10+ and the public downloads directory below that.

---

## Known limitations

- **Fixed canvas, not fluid layout.** Elements are absolutely positioned on a 1200 px canvas and the export scales that block to fit narrower screens. There is no per-element breakpoint editor; for a real phone layout, add a 390 px page under **Pages** and build it by hand. That is the honest answer to "is it responsive?" — it adapts by scaling, it does not reflow.
- **Pages are plain files.** A multi-page export is `index.html`, `page-2.html`, … in one folder, so the links work once the folder is opened together or uploaded to a host. A single exported page on its own has nothing to link to.
- **No backend, no accounts, no CMS.** Static HTML only; nothing to log into and nothing that stores submissions from the form module.
- The canvas is designed at 1200 px desktop width. On a phone it is scaled down (~30% by default) with pinch-zoom up to 100%; fine-grained layout is better on desktop.
- The Windows build relies on an installed Edge or Chrome; it does not bundle a browser engine.
- The APK is self-signed and not on any store; some devices need the "install unknown apps" permission.
- Drafts live in the app's own browser profile (`localStorage`). Uninstalling, clearing site data or switching machines loses them — save the project as `.json` or take a snapshot if it matters.

## Contributing

Issues and pull requests are welcome — please run the test suites above before sending a PR. Keep `build/`, `node_modules/`, `.apk` and `.exe` out of commits (already git-ignored); release artifacts belong in Releases.

If a translation reads awkwardly in your language, open an issue with the string — the English build is generated from `tools/i18n/` and fixes there apply to every generated file.

## License

[MIT](LICENSE) © 2026 Douya Studio

---

## What's new

**v6.0.0 — thirty-four modules, real multi-page sites, and a canvas you can measure.**

- **Fifteen new modules.** Chart (inline SVG drawn from your own numbers), pricing table, tabs, accordion, countdown, testimonial, team, steps, form, QR code, timeline, footer, back-to-top, icon library and code block. Thirty-four types in total, and the export is still one dependency-free file — the chart is SVG, the QR code is a real Version-3 matrix generated in the browser, and tabs/accordions are CSS-only.
- **A module library you can navigate.** Modules are grouped into All / Layout / Content / Data / Interactive, with a search box across all thirty-four.
- **Multi-select and layout tools.** Shift+click elements or drag a marquee across empty canvas, then align (left, centre, right, top, middle, bottom), distribute evenly, group with <kbd>Ctrl</kbd>+<kbd>G</kbd>, or copy and paste the whole selection. In the layers panel you can drag a row to restack it.
- **History you can see.** A panel lists the recent steps by name ("Added chart", "Moved button") and jumps back to any of them; it is the same 30-step stack, and the status bar shows how many steps you can undo. A shortcuts sheet in the **More** menu lists every key binding.
- **Rulers and guides.** Drag a guide out of the top or left ruler and drop it where you want it; elements snap to it, and a double-click deletes it. Rulers can be turned off in **More** when you want the space.
- **Snapshots.** Save the current canvas under a name, up to ten of them, and roll back when an experiment goes wrong.
- **My themes.** Restyle a built-in theme, save it with your own name, and it appears next to the ten presets; export the set as JSON and import it elsewhere.
- **Multi-page projects.** Add, duplicate, rename and delete pages, each with its own canvas; add a dedicated 390 px page for phones, and export the whole site as a ZIP (`index.html`, `page-2.html`, …) with the links already wired.
- **Export, tightened.** A self-check list catches empty text, images with no file or URL, elements hanging off the canvas and a blank page title; a compressed option strips the whitespace (10–20 % smaller, opens the same); the confirm screen can switch the canvas to dark so you can check contrast; and a short deploy note tells you where the file can go.
- **Two more templates** — Pricing page (three tiers, testimonials, FAQ accordion) and About page (team, timeline, steps, contact form) — ten in total.

**v5.0.0 — four more modules, ten page themes, and buttons that fit the job.**

- **Notice bar, stat block, quote and list.** Four modules people kept rebuilding by hand: an inline notice with icon and hairline border, a big-number block with caption, a quote with a rule, and a bulleted or numbered list. Nineteen module types now, and the export is still one dependency-free file.
- **Six button presets.** Solid, outline, soft, ghost, text link and pill. A preset sets background, border, text colour and radius together, so a button looks finished in one click instead of four. No CSS overrides — presets only change properties, so the canvas and the export stay identical.
- **Ten page themes.** Forest green, Deep ocean, Sunset orange, Ink black, Paper beige, Sakura pink, Mint teal, Grape purple, Desert sand and Night navy. A theme sets the page background, the global font and an accent colour; the accent is exported as `--da-accent`, and new buttons, progress bars and badges pick it up. Content you already placed is never touched.
- **Module search and a grid step.** The module library has a search box that filters by name or type, and grid snapping can step by 4, 8 or 16 pixels instead of a fixed 8.
- **Two templates that show it off:** Metrics dashboard (stat blocks, progress bars, a table) and Product launch (badge, headline, highlight list, pill button).
- Everything from 4.0.0 stays: table / progress bar / badge modules, SEO and Open Graph fields, 30-step undo, dark editor, carousel, tablet preview, export confirmation, runtime language switch.

**v4.0.0 — three modules, a tidier canvas, and pages that search engines can read.**

- **Table, progress bar and badge modules.** Tables take one line per row with `|` between cells and treat the first row as the header; progress bars take a percentage and colour; badges are pills you can recolour.
- **8 px grid snapping.** With the grid on, dragging rounds the drop position to 8 px; `Alt` still drags freely.
- **SEO and sharing fields.** A description and keywords in page settings become `meta description`, `keywords` and Open Graph tags in the export. Leave them blank and nothing is written.
**v3.1.0 — the editing loop got shorter, and the app finally has a night mode.**

- **Undo now survives real editing.** History is a 30-step stack of canvas snapshots (`Ctrl+Z` / `Ctrl+Y`, `Ctrl+Shift+Z` also works), so a long session no longer grows memory without limit. Dragging pushes one entry on mousedown, not one per pixel.
- **You can see when the draft was saved.** Status bar reads `Auto-saved 14:32`, so "did my work survive?" is answered without opening anything.
- **Dark editor theme.** One toggle in the top bar, remembered per install, following your OS preference on first run. The canvas and preview deliberately stay white — the export is white, and the canvas should not lie about it.
- **Two more templates** — Portfolio (name banner + three project cards) and Simple blog (title, post list, dividers) — alongside the existing four.
- **Snapping tells you what it snapped to.** Guides still appear at 5 px, and now carry a label: `Centre` when edges or the midpoint lock onto the page centre line, `Thirds` for the 1/3 and 2/3 lines. Hold `Alt` while dragging to ignore snapping entirely.
- **Carousel module, still zero-JS in the export.** Slides are one line of text each (up to 6), laid out with CSS scroll-snap; the only script is a 90 ms debounced dot indicator. No library, no images to host.
- **Tablet preview and an export confirmation step.** Preview switches between desktop, 768 px tablet and phone widths, and **Export page** now opens the real exported document full-screen first — check it, then save.
- **The Chinese build can switch its own interface to English** from the top bar (1,085-string runtime dictionary, generated from the same translation files as the English edition). Page content and the exported HTML are never touched; the English edition stays a separate app.

**v3.0.0 — visual refactor, zero functional change.** Same features, same interactions, same exported HTML as v2.0.0; the app chrome was rebuilt: no glow shadows or decorative gradients (hierarchy comes from 1px borders and lightness steps), one consistent inline SVG icon set instead of emoji, 8 px scrollbar gutters so the layout never shifts sideways, cards that size to their content, neutral surfaces with a single deep-green accent (`#2D5F3F`), no nested cards or decorative pill badges, left-aligned text, and a 6 / 12 / 50 % radius scale.

Full history, with the English notes first: [Releases](https://github.com/yzxhha/douya-html-studio/releases). Chinese release notes: [README_zh.md](README_zh.md#更新日志).
