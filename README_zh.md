🇨🇳 中文 | 🇺🇸 [English](README.md)

# 豆芽 HTML 编辑器 · Douya HTML Studio

> 零代码可视化网页编辑器：**拖模块 → 改文字 → 加动效 → 导出 HTML**。同一套前端同时跑在 **Windows 桌面** 和 **Android 手机** 上，面向完全不会写代码的新手。

不需要懂 HTML/CSS，把「文字 / 按钮 / 图片 / 卡片 / 形状」拖到画布上，右边改颜色字号圆角阴影，选一个入场动效，点「导出网页」就得到一个可以直接双击打开、也能直接发给别人的 `.html` 文件。

界面有 **中文版** 与 **English edition** 两个独立安装包，可同时装在一台机器上，互不影响（下载入口见下方表格）。中文版的界面本身也能在顶栏一键切换中 / 英，但那只是给编辑器换一层外壳，画布内容与导出结果都不会变。

![license](https://img.shields.io/badge/license-MIT-green) ![platform](https://img.shields.io/badge/platform-Windows%20%7C%20Android-blue)

---

## 直接下载（不想自己编译） / Downloads

| 平台 | 中文版 | English edition |
| --- | --- | --- |
| Windows 10/11 | [豆芽HTML编辑器 v6.0.0 安装程序](https://github.com/yzxhha/douya-html-studio/releases/download/v6.0.0/douya-html-studio-6.0.0-windows-setup.exe) | [Douya HTML Studio v6.0.0 Setup](https://github.com/yzxhha/douya-html-studio/releases/download/v6.0.0/douya-html-studio-6.0.0-en-windows-setup.exe) |
| Android 7.0+ | [豆芽HTML编辑器 v6.0.0 APK](https://github.com/yzxhha/douya-html-studio/releases/download/v6.0.0/douya-html-studio-6.0.0-android.apk) | [Douya HTML Studio v6.0.0 APK](https://github.com/yzxhha/douya-html-studio/releases/download/v6.0.0/douya-html-studio-6.0.0-en-android.apk) |

Windows 安装程序：双击 → 选安装位置 → 下一步，自动建桌面快捷方式，带卸载器。Android：手机扫码/传输后安装，允许「安装未知来源应用」即可。

The English edition is a **separate app**, not a language switch: it installs to its own folder (`%LOCALAPPDATA%\Programs\Douya HTML Studio`), keeps its own drafts (`%LOCALAPPDATA%\DouyaHtmlStudioEN`) and uses the Android package `com.douya.htmlstudio.en`, so the Chinese version keeps working untouched and both can be installed side by side.

全部版本见 [Releases](https://github.com/yzxhha/douya-html-studio/releases)。

> **装过 v1.0.x 的安卓用户请先卸载旧版再装 6.0.0**：v1.0.x 的 APK 里资源路径是坏的（打开只显示 `Not Found`，见 [issue #1](https://github.com/yzxhha/douya-html-studio/issues/1)），而且签名密钥与 3.x 不同，直接覆盖安装会报「签名冲突」。

> 两个安装包都没有做代码签名：Windows 首次运行可能提示 SmartScreen（点「更多信息 → 仍要运行」），Android 会提示「未知来源」。源码就在这里，介意的话可以自己按下面的步骤编译。

---

## 更新日志

### v6.0.0（2027-01-01）· 按钮更多、主题更多，能做成整站

- **新增 15 个模块**：图表（按你填的数字画内联 SVG）、价格表、选项卡、折叠面板、倒计时、评价卡、团队、步骤条、表单、二维码、时间线、页脚、回到顶部、图标库、代码块。模块总数 34 个，导出依然是零依赖单文件 —— 图表是 SVG、二维码是在浏览器里真算出来的 Version-3 矩阵、选项卡与折叠全靠 CSS。
- **模块库分分类**：全部 / 布局 / 内容 / 数据 / 交互，外加一个能搜全部 34 个的搜索框。
- **多选与排版工具**：按住 `Shift` 点元素、或在空白处拖一个框，就能多选；然后左 / 中 / 右 / 上 / 中 / 下对齐、等距分布、`Ctrl+G` 成组、整组复制粘贴。图层列表里可以直接拖行改层级。
- **能看见的历史**：历史面板按名字列出最近的操作（「添加了图表」「移动了按钮」），点一下回到那一步；底层还是那 30 步快照，状态栏会显示还能撤销几步，**更多**菜单里有快捷键说明。
- **标尺与辅助线**：从顶部 / 左侧标尺拖出参考线，元素会自动吸附，双击参考线删除；不想占地方可以在**更多**菜单里关掉标尺。
- **草稿快照**：给当前画布存一个名字，最多 10 个，改坏了随时回滚。
- **我的主题**：在 10 套预设上改颜色字体，存成自己的主题，和预设一起出现在主题库；可导出成 JSON 拿到另一台机器导入。
- **多页面站点**：页面可新增、复制、改名、删除，各自独立；可以单独加一个 390 宽的手机版页面；「导出整站 ZIP」会把 `index.html`、`page-2.html`… 连同互跳链接一起打包。
- **导出更稳**：导出前先跑一遍自检（空文字、图片没选文件或地址、元素跑出画布、页面标题为空），确认弹窗里能切深色底看对比度，还能选「压缩后导出」（去空白，通常小 10~20%，打开效果一样），导出后给一条「把网页发到网上」的落地说明。
- **新增两套模板**：定价与报价（三档价格表 + 评价 + 常见问题折叠）、关于我们（团队 + 时间线 + 步骤 + 联系表单），模板总数 10 套。
- 版本号统一到 `6.0.0`（`versionCode=600`），四套安装包重建。

### v5.0.0（2026-12-31）· 更多模块、更多主题

- **新增 4 个模块**：提示条（带图标的说明条）、数据块（大数字 + 说明）、引用（左侧竖线 + 作者）、列表（圆点或数字），模块总数 19 个，导出仍是零依赖单文件。
- **按钮 6 种预设**：实心、描边、柔色、幽灵、文字链、胶囊。点一下背景、边框、文字色和圆角一起就位；预设只改属性、不做 CSS 覆盖，画布和导出完全一致。
- **10 套页面主题**：森林绿、深海蓝、日落橙、墨黑、纸张米白、樱花粉、薄荷青、葡萄紫、沙漠土黄、夜航深蓝。一套主题换整页背景、全局字体和强调色；强调色会写进导出文件（`--da-accent`），之后新加的按钮、进度条、标签都用它，已经摆好的内容不动。
- **模块搜索框与网格步长**：模块库顶部可按名字或类型过滤；网格吸附步长可选 4 / 8 / 16 像素。
- **两套新模板**：数据看板（数据块 + 进度条 + 表格）、新品发布页（标签 + 大标题 + 亮点列表 + 胶囊按钮）。
- 版本号统一到 `5.0.0`（`versionCode=510`），四套安装包重建；桌面中文 18 + 33 + 15 项、英文 19 + 27 + 15 项、安卓中文 21 项 / 英文 22 项 / 布局 5 项全部通过。

### v4.0.0（2026-12-31）· 更多模块版

- **新增 3 个模块**：表格（一行一条记录、`|` 分隔单元格、首行当表头）、进度条（百分比 + 颜色 + 说明）、标签（胶囊可换底色）。
- **网格吸附**：打开网格后拖动按 8px 取整，按住 `Alt` 仍可自由拖动；关闭网格时中线 / 三分点提示照旧。
- **页面设置新增「搜索与分享」**：描述与关键词写进导出文件的 `meta description`、`keywords` 和分享卡片；不填就什么都不写，老项目导出结果不变。
- 3.1.0 的功能全部保留，版本号统一到 `4.0.0`（`versionCode=410`）。

### v3.1.0（2026-12-31）· 好用版

这一版只做一件事：把「改东西」这件事做顺，让新手不再怕改坏。

- **撤销 / 重做扩到 30 步**，历史里存的是整页快照；一次拖动只记一条（按下鼠标时记），不会一像素一条把内存吃满。`Ctrl+Z` / `Ctrl+Y`（也认 `Ctrl+Shift+Z`）。
- **状态栏显示上次自动保存的时间**（`已自动保存 14:32`），不用再猜「我刚才改的东西还在不在」。
- **深色模式**：顶栏月亮按钮一键切换，选择按安装记住，首次启动跟随系统设置；**画布与预览始终保持白底**，因为导出的是白底页面，画布不能骗人。
- **新增两套模板**：作品集（顶部身份条 + 三格作品卡）、简易博客（标题 + 文章列表 + 分割线），加上原来四套共 6 套。
- **吸附有名字了**：拖到距页面中线 / 三分点 5px 内会出现参考线，并标出「居中」「三分点」；按住 `Alt` 拖动可临时关掉吸附。
- **新增轮播图模块**：一行文字就是一屏（最多 6 屏），导出物里靠 CSS `scroll-snap` 实现，唯一的脚本是一个 90ms 防抖的小圆点指示器 —— 依然零依赖、不需要图床。
- **预览分三档 + 导出前确认**：预览可在电脑 / 平板（768）/ 手机宽度之间切；点「导出网页」先弹整屏真实导出效果，看过再保存。
- **中文版界面可在顶栏切换中 / 英**：1085 条运行期词典由 `tools/i18n` 的同一批翻译文件生成，只替换界面文字与 `title` / `placeholder` / `aria-label`，绝不碰画布和导出内容；英文版仍是独立安装包（且英文包里这份词典是空的）。
- 版本号统一到 `3.1.0`（`AndroidManifest` 的 `versionCode=310`、安装包文件属性、安装向导标题、安卓 `versionName` 全部同步），四套安装包重建。
- 测试：桌面中文 18 项 + 新增功能 33 项、桌面英文 19 项 + 27 项、安卓中文 21 项、安卓英文 22 项、安卓布局 5 项，全部通过。

### v3.0.0（2026-12-31）· 视觉重构版

一次**只改外观**的升级：界面重新做了视觉层，功能、交互、导出的 HTML、页面内容全部与 v2.0.0 完全一致。

- **去掉发光阴影与装饰渐变**，层级改用 1px 实线边框与明度色阶表达；画布底、顶栏、弹窗都不再叠阴影。
- **Emoji 全部换成内联 SVG 图标**（24 视口、`fill:none`、`stroke-width:1.5`、颜色继承 `currentColor`），图标集中在 `core.js` 的 `ICON_PATHS` 里维护，尺寸只有 16 / 20 / 24 三档；模块库、顶栏、图层面板、属性面板、按钮都用同一套线条。
- **滚动容器统一预留 8px 滚动条宽度**（`scrollbar-gutter: stable` + 8px 细滚动条），出现滚动条时界面不再左右跳动。
- **卡片不再强制等高**：模块卡由内容撑开，「文字」作为最常用模块占整行、其余两列；模板卡高度随内容走。
- **中性灰底 + 单一深绿强调色 `#2D5F3F`**，层次用透明度表达，不再出现第二种彩色。
- **删掉装饰性胶囊标签**（顶栏的「零代码」），只保留有真实含义的状态：保存状态与版本号。
- **消除卡片套卡片**：属性面板分组改成间距 + 1px 分割线，提示文字去掉底色只留左侧 3px 色条。
- **文本默认左对齐**，只有空状态插画居中。
- **圆角三级规范**：控件 6px、容器 12px、圆形 50%。
- **空泛文案改成具体动作**：「套用模板」「添加图片」「从电脑选择图片」「播放看看」。
- 版本号 `3.0.0`：`index.html` 增加 `<meta name="version">`，`core.js` 增加 `APP_VERSION`，状态栏显示当前版本，使用指引里新增可折叠的「v3.0.0 更新日志」。
- 中英文两版、Windows 与 Android 四套安装包同步重建，桌面端 18 / 19 项、安卓端 21 / 22 项浏览器测试全部通过。

### v2.0.0（2026-12-30）

修掉 v1.0.1 安卓版「安装后只显示 Not Found」的问题，并让打包过程自己把这类问题拦下来：

- **修复 issue #1：APK 内 assets 条目名用了反斜杠**。Windows 上的 `aapt2` 会把 `-A assets` 打成 `assets\www\index.html`，而 Android 的 `AssetManager` 只认 `assets/www/index.html`，读不到就抛 `IOException`，`LocalServer` 于是回了 404，页面上就是一行 `Not Found`。现在 `android/build.ps1` 在 zipalign 之前会用 `Repair-ApkEntryNames` 重写一遍 zip 条目名（压缩方式、时间戳原样保留，`resources.arsc` 与 PNG 仍是存储），并且打包时自检：只要还有反斜杠条目、或 `assets/www/index.html` 不在包里，直接构建失败。
- **签名密钥改为固定存放**（`android/keystore/douya-debug.keystore`，不进 Git）。以前密钥生成在 `build/` 里，每次清理构建目录就换一把新钥匙，导致新版本装不上旧版本；现在同一台机器反复构建签名一致。
- 版本号单一来源：`android/build.ps1` 顶部的 `$VERSION` / `$VERSION_CODE`，APK 文件名、`versionCode`、`versionName` 一起变。
- 桌面版与安卓版统一到 2.0.0（程序内版本号、EXE 文件属性、安装程序标题同步更新）。
- **新增英文版（English edition）**：Windows 安装包 + 安卓 APK，界面、安装向导、使用说明全部英文，与中文版并存安装。英文版不是另写一套代码，而是由 `tools/i18n` 的词典从中文源生成（`node tools/i18n/make-en.mjs` → `desktop/app-en`、`android/app/assets/www-en`、`desktop/launcher-en`、`desktop/installer-en`），生成后跑 `node --check`、`py_compile` 和浏览器端到端测试，并断言渲染出的界面里没有任何 CJK 字符，保证两种语言不会跑偏。
- **手机端状态栏改成单行显示**：英文文案比中文长，窄屏上「元素个数」「已自动保存」会被挤成两行并压到模块条上；现在左侧提示可以省略号截断，右侧统计与保存状态一律不换行（中英文两版同时生效）。
- README 截图补上英文版一整套（`docs/screenshots/en-*.png`），由 `desktop/test/shot-readme.js`（界面）与 `desktop/test/shot-installer.ps1`（安装向导实拍）生成。

### v1.0.1（2026-12-20）

首发版本的文档与下载入口完善。

### v1.0.0（2026-12-19）

首发：Windows 桌面版 + Android 版。

---

## 截图 / Screenshots

两个版本的界面各一套截图，功能完全相同，只是界面语言不同。

### 中文版（Chinese edition）

桌面版编辑器（模块库 + 画布 + 属性面板）：

![桌面版编辑器](docs/screenshots/desktop-editor.png)

选中元素后的属性面板：

![属性面板](docs/screenshots/desktop-panel.png)

模板库（10 个内置模板，点一下套用到画布）：

![模板库](docs/screenshots/desktop-templates.png)

定价模板：价格表 / 评价卡 / 折叠面板，左侧是模块分类，画布上有标尺：

![定价模板与模块分类](docs/screenshots/desktop-v6.png)

多页面站点：新增 390 宽手机版页面，或直接导出整站 ZIP：

![页面与站点](docs/screenshots/desktop-pages.png)

深色模式（界面变暗，画布仍然是白底）：

![深色模式](docs/screenshots/desktop-dark.png)

导出前确认（整屏看真实导出效果，可切平板宽度）：

![导出确认](docs/screenshots/desktop-export.png)

Windows 安装向导：

![安装向导](docs/screenshots/windows-setup.png)

Android 版（画布在上、模块条在下、属性面板从底部弹出）：

| 编辑器 | 属性面板 | 首次引导 |
| --- | --- | --- |
| ![安卓编辑器](docs/screenshots/android-editor.png) | ![安卓属性面板](docs/screenshots/android-panel.png) | ![安卓引导](docs/screenshots/android-guide.png) |

### 英文版（English edition）

Desktop editor (module library + canvas + properties panel):

![English desktop editor](docs/screenshots/en-desktop-editor.png)

Properties panel after selecting an element:

![English properties panel](docs/screenshots/en-desktop-panel.png)

Template library (10 built-in templates, one click to apply):

![English template library](docs/screenshots/en-desktop-templates.png)

Pricing template with module categories and rulers:

![English pricing template](docs/screenshots/en-desktop-v6.png)

Pages dialog: add a 390 px phone page or export the whole site as a ZIP:

![English pages dialog](docs/screenshots/en-desktop-pages.png)

Dark editor theme (the canvas stays white):

![English dark mode](docs/screenshots/en-desktop-dark.png)

Confirm export, tablet width:

![English export confirmation](docs/screenshots/en-desktop-export.png)

Windows setup wizard:

![English setup wizard](docs/screenshots/en-windows-setup.png)

Android edition (canvas on top, module bar at the bottom, properties panel sliding up from below):

| Editor | Properties panel | First-run guide |
| --- | --- | --- |
| ![English Android editor](docs/screenshots/en-android-editor.png) | ![English Android properties panel](docs/screenshots/en-android-panel.png) | ![English Android guide](docs/screenshots/en-android-guide.png) |

---

## 功能特性

**编辑**

- 34 种模块：标题文字、正文、按钮、图片、卡片、形状/色块、输入框、导航条、图标、轮播图、表格、进度条、标签、提示条、数据块、引用、列表、分隔线、HTML 片段，加上图表、价格表、选项卡、折叠面板、倒计时、评价卡、团队、步骤条、表单、二维码、时间线、页脚、回到顶部、图标库、代码块
- 模块库分「全部 / 布局 / 内容 / 数据 / 交互」五类，顶部还有跨全部 34 个的搜索框
- 拖拽摆放，距页面中线 / 三分点 5px 内自动吸附，参考线会标出「居中」或「三分点」；打开网格后按 4 / 8 / 16px 步长对齐；按住 `Alt` 拖动可临时关闭吸附；方向键 1px 微调
- 顶部与左侧标尺，可拖出参考线放在任意位置，元素吸附参考线，双击参考线删除
- 八向缩放手柄（手机端只留四角，元素太小自动隐藏，避免挡住拖动）
- 双击直接在画布上改文字（`contenteditable`，所见即所得）；剪贴板里的图片可直接粘贴到画布
- 多选（`Shift` 点选 / 空白处框选）后：六个方向对齐、等距分布、成组、整组复制粘贴与删除
- 图层列表：重命名、显示/隐藏、锁定、上下调层级、拖行重排，支持多选
- 历史面板：按名字列出最近的操作，点一下回到那一步；底层仍是 30 步撤销栈
- 撤销 / 重做 30 步（存整页快照，一次拖动只记一条）、复制元素、删除、清空
- 每次改动自动保存到 localStorage，状态栏显示上次保存时间
- 草稿快照：给画布存名字，最多 10 个，随时回滚

**样式**

- 界面深 / 浅色主题（`:root` CSS 变量切换），画布与预览固定白底，避免所见与导出不一致
- 字体（系统 / 黑体 / 宋体 / 楷体 / 圆体等）、字号、字重、行高、字距、对齐、垂直居中
- 背景：透明 / 纯色 / 双色渐变（可调角度）
- 圆角、边框、阴影（4 档预设）、透明度、背景模糊（毛玻璃）、内边距
- 按钮悬停效果（上浮 / 变暗 / 描边）；6 种按钮预设，一键定好底色、边框与圆角
- 10 套页面主题，一套换整页背景 + 全局字体 + 强调色
- 我的主题：在预设上改完存成自己的名字，可导出 / 导入 JSON

**动效**

- 12 种入场动效（淡入、上滑、下滑、左滑、右滑、放大、缩小、旋转、翻转、模糊…）
- 触发方式：进入页面即播 / 滚动到元素时播；可调时长、延迟、缓动曲线、循环
- 单个元素「播放看看」即时预览

**模板与页面**

- 10 套模板：空白画布、产品落地页、个人主页、活动报名页、作品集、简易博客、数据看板、新品发布页、定价与报价、关于我们（一键套用，可撤销）
- 多页面项目：新增、复制、改名、删除页面，每页有自己的画布与设置，页面列表显示每页元素数
- 可单独加一个 390 宽的手机版页面，导出成独立文件 —— 手工排的手机版比压缩桌面版好看
- 预览：电脑 / 平板（768）/ 手机 三种宽度实时预览
- 「导出整站 ZIP」：把 `index.html`、`page-2.html`… 连同互跳链接一起打包

**导出**

- 导出前自检清单：空文字、图片没选文件或地址、元素跑出画布、页面标题为空
- 导出前先弹整屏确认，看到的就是最终文件，还能切深色底看对比度
- 两种导出：正常导出 / 压缩后导出（去空白，通常小 10~20%，打开效果一样）
- 导出：生成**零依赖**单文件 HTML（内联 CSS + 极简 JS），并按页面设置写入 `meta description`、关键词与社交平台分享卡片信息，双击即用，可直接发给别人
- 导出后给一条「把网页发到网上」的部署说明
- 项目另存为 `.json`，随时「打开」继续编辑

---

## 和同类项目的区别

GitHub 上做「拖拽建站 / 可视化网页编辑」的项目不少，但绝大多数是**要写代码集成的框架或 SDK**，豆芽是**装完就能用的成品**。常被拿来对比的几个（Star 数为 2026 年 12 月快照）：

| 项目 | Stars | 形态 | 和豆芽的关系 |
| --- | --- | --- | --- |
| [GrapesJS](https://github.com/GrapesJS/grapesjs) | 26k+ | TypeScript 建站框架 | 功能最全的同类基座，但要自己写集成代码、自己配后端与 UI |
| [Puck](https://github.com/puckeditor/puck) | 13k+ | React 可视化编辑器 | 面向 React 项目内嵌，不是独立产品 |
| [h5-Dooring](https://github.com/MrXujiang/h5-Dooring) | 10k+ | 中文 H5 制作平台 | 最接近的中文项目，但需要 Node + 数据库 + 账号体系 |
| [Instatic](https://github.com/CoreBunch/Instatic) | 9k+ | 自托管视觉 CMS | 定位 Webflow 开源替代，带 CMS 与多用户协作 |
| [VvvebJs](https://github.com/givanz/VvvebJs) | 8k+ | 原生 JS 拖拽库 | 技术栈最接近（无依赖、纯静态），但仍是要嵌进网页的库 |
| [Builder.io](https://github.com/BuilderIO/builder) | 8k+ | 可视化开发 SDK | 给工程团队用的底层能力 |
| [craft.js](https://github.com/prevwong/craft.js) | 8k+ | React 页面编辑器框架 | 需要 React 工程承载 |

豆芽的四个不同点：

- **是产品，不是库**：提供 Windows 安装程序和 APK，装完即用；上面这些项目 clone 下来要先接进自己的工程。
- **手机能直接编辑**：同类项目基本只有浏览器 / 桌面端体验；这里为触屏重做了缩放手柄、底部属性抽屉和双指缩放，安卓 App 内可以完整编辑并导出。
- **真·零依赖零后端**：纯静态前端 + 本地回环 HTTP 服务，不需要 Node、数据库、账号；导出的单文件 HTML 不联网也能打开。
- **面向完全不会代码的人**：双击改字、首启 5 步引导、6 套模板、12 种动效，没有「先读文档再配置 schema」这一步。

> 需要 CMS、多用户协作、后端数据绑定时，GrapesJS / Instatic / Puck 更合适；只想今天做出一个落地页并发给别人，豆芽更省事。

---

## 两个平台

| | Windows 桌面版 | Android 手机版 |
| --- | --- | --- |
| 运行方式 | Python 启动器起本地 HTTP 服务，用 Edge/Chrome 的 `--app` 无地址栏窗口打开 | WebView 加载 App 内置的本地 HTTP 服务（`127.0.0.1`） |
| 安装包 | `Setup.exe`（tkinter 安装向导，写注册表 + 快捷方式 + 卸载项） | `apk`（自签名，可直接侧载安装） |
| 交互 | 鼠标拖拽、右侧属性栏、快捷键 | 手指点选/拖动、底部模块条、底部属性抽屉、双指缩放画布 |
| 导出文件 | 浏览器下载目录 | 手机「下载/豆芽HTML编辑器」目录 |

两个版本共用同一套编辑器内核（`app/js/core.js`），手机版在此基础上多了一层 `mobile.css` + `mobile.js` 做触屏适配和原生桥接。

---

## 目录结构

```
.
├── desktop/                  # Windows 桌面版
│   ├── app/                  # 前端（纯静态：index.html + css/ + js/）
│   ├── app-en/               # 英文版前端（由 tools/i18n 生成，勿手改）
│   ├── launcher/launcher.py  # 启动器：本地 HTTP 服务 + Edge --app 窗口 + 配置目录
│   ├── launcher-en/          # 英文版启动器（生成物）
│   ├── installer/            # tkinter 安装向导 / 卸载器 / 共用安装逻辑
│   ├── installer-en/         # 英文版安装向导与卸载器（生成物）
│   ├── assets/               # 图标、版本资源（含 *_en.txt）、exe 图标
│   ├── tools/mkpayload.py    # 把安装内容打成 payload.zip
│   ├── ReadMe_en.txt         # 英文版使用说明（打包后改名 ReadMe.txt）
│   ├── test/                 # Puppeteer 端到端测试
│   ├── build.ps1             # 一键出中文版 Setup.exe
│   └── build-en.ps1          # 一键出英文版 Setup.exe
├── android/                  # Android 版
│   ├── app/
│   │   ├── AndroidManifest.xml
│   │   ├── java/com/douya/htmlstudio/
│   │   │   ├── MainActivity.java   # WebView、JS 桥、文件选择、返回键、系统弹窗
│   │   │   └── LocalServer.java    # 内置极简 HTTP 服务器（保证 localStorage 可用）
│   │   ├── res/                    # 字符串、主题、各密度图标
│   │   └── assets/www/             # 编辑器前端（与 desktop/app 同源 + mobile.css/js）
│   │   └── assets/www-en/          # 英文版前端（生成物，打包时映射为 assets/www）
│   ├── tools/make-icons.py   # 生成各密度启动图标
│   ├── test/                 # 手机视口端到端测试 + LocalServer 的 JVM 测试
│   ├── build.ps1             # 一键出签名 APK（aapt2 + javac + d8 + zipalign + apksigner）
│   └── build-en.ps1          # 一键出英文版签名 APK（包名 .en，可与中文版共存）
├── tools/i18n/               # 中文清单 + 英译词典 + 英文版生成脚本 + 运行期界面词典
├── tools/sync-www.mjs        # desktop/app 前端同步进安卓 assets/www（只维护一份编辑器代码）
└── docs/screenshots/         # README 截图：中文版一套 + en-* 英文版一套
```

---

## 快速开始

### 桌面版：直接运行源码（不用打包）

```powershell
cd desktop
py launcher\launcher.py
```

前提：Windows + 已安装 Edge 或 Chrome + Python 3.9+（带 tkinter）。程序会起一个只监听 `127.0.0.1` 的本地服务，并用浏览器应用窗口打开编辑器。

### 桌面版：打安装包

```powershell
py -m pip install --upgrade pyinstaller
cd desktop
powershell -ExecutionPolicy Bypass -File .\build.ps1
# 产物：desktop\build\dist\{DouyaHtmlStudio.exe, Uninstall.exe, Setup.exe}
```

`Setup.exe` 会：校验安装路径 → 解压 `payload.zip` → 写 `HKCU\...\Uninstall\DouyaHtmlStudio` → 建桌面/开始菜单快捷方式 → 可选择立即启动。卸载走「应用和功能」或安装目录里的 `Uninstall.exe`，会询问是否保留作品数据（`%LOCALAPPDATA%\DouyaHtmlStudio`）。

### Android 版：打 APK

前置：

- JDK 17（`JAVA_HOME`）
- Android SDK，装好 `platforms;android-34` 与 `build-tools;35.0.0`（`ANDROID_SDK_ROOT`）
- 不需要 Gradle：脚本直接调 `aapt2 → javac → d8 → zipalign → apksigner`

```powershell
$env:JAVA_HOME        = "C:\path\to\jdk-17"
$env:ANDROID_SDK_ROOT = "C:\path\to\android-sdk"
cd android
powershell -ExecutionPolicy Bypass -File .\build.ps1
# 产物：android\豆芽HTML编辑器-6.0.0.apk（已签名，可直接安装）
```

说明：

- 包名 `com.douya.htmlstudio`，`minSdk 21`、`targetSdk 34`，只申请 `INTERNET`（仅用于 127.0.0.1 回环）与 Android 9 及以下的存储写入权限。
- 签名默认用脚本首次运行时生成的演示 keystore（`android/keystore/douya-debug.keystore`，密码 `douya123`），这个文件已在 `.gitignore` 里，`build/` 被清理也不会丢，所以同一台机器反复构建签名一致。**要发布到应用商店请换成你自己的密钥**。
- 图标由 `android/assets-icon-src.png`（1536×1536）生成：`python tools/make-icons.py`。

### 英文版（English edition）：生成 + 打包

英文版不维护第二套代码：`tools/i18n/raw-zh.json` 是中文清单，`en-1.tsv` / `en-2.tsv` / `extra-zh-en.json` 是逐条英译，`make-en.mjs` 按字面量（JS 字符串、模板串、HTML 文本节点与属性、CSS/Python 注释、Python 字符串）精确替换整条条目，不做事后正则替换，所以短词不会误伤句子。

```powershell
# 1. 改过 desktop/app 之后，先把前端同步进安卓（编辑器代码只维护这一份）
node tools/sync-www.mjs

# 2. 生成运行期界面词典（中文版顶栏切中 / 英用它，1085 条）
node tools/i18n/make-dict.mjs

# 3. 生成英文资源（已生成并入库，改中文源后需要重跑）
node tools/i18n/make-en.mjs
# 产物：desktop/app-en、android/app/assets/www-en、desktop/launcher-en、desktop/installer-en
# 脚本会打印仍未翻译的条目；有残留时退出码为 2

# 4. Windows 英文版安装包
cd desktop
pwsh -File .\build-en.ps1
# 产物：desktop\build-en\dist\{DouyaHtmlStudioEN.exe, Uninstall.exe, Setup.exe}

# 5. Android 英文版 APK（包名 com.douya.htmlstudio.en，可与中文版同时安装）
$env:JAVA_HOME        = "C:\path\to\jdk-17"
$env:ANDROID_SDK_ROOT = "C:\path\to\android-sdk"
cd android
pwsh -File .\build-en.ps1
# 产物：android\DouyaHtmlStudio-6.0.0-en.apk
```

英文版与中文版的隔离点：Windows 侧 `APP_ID=DouyaHtmlStudioEN`、主程序 `DouyaHtmlStudioEN.exe`、安装目录 `Programs\Douya HTML Studio`、草稿目录 `%LOCALAPPDATA%\DouyaHtmlStudioEN`；Android 侧包名加 `.en`、label 为 `Douya HTML Studio`、导出目录为「下载/Douya HTML Studio」。

---

## 测试

全部是真实浏览器端到端测试，不需要模拟器（Android 版用 Chrome 的手机视口 + 触摸事件模拟）。

```powershell
# 桌面版前端：18 项（首启模板/引导、点击与拖拽添加、缩放、双击编辑、动效、撤销重做
#              导出结构、导出页可独立打开、预览、模板、图层、刷新恢复、无 JS 报错）
cd desktop\test
npm install
node test.js

# 英文版桌面前端：同上 18 项 + 「界面无中文残留」，共 19 项
$env:DOUYA_TEST_APP='app-en'; $env:DOUYA_TEST_PORT='8900'; $env:DOUYA_TEST_CJK='1'
node test.js

# 桌面版 v3.1.0 新功能：33 项（吸附与辅助线标签、30 步历史、保存时间、深色模式、
#              6 套模板、轮播图、三档预览、导出确认、界面中英切换、Alt 临时关闭吸附）
node test-v31.js

# 英文版新功能：同上，共 27 项
$env:DOUYA_TEST_APP='app-en'; $env:DOUYA_TEST_PORT='8901'; $env:DOUYA_TEST_CJK='1'
node test-v31.js

# 安卓版前端：21 项（触摸点击添加、抽屉自动弹出/收起、手指拖动、手柄策略、
#              原生桥接导出、预览、返回键、模板、刷新恢复、无 JS 报错）
cd android\test
npm install
node mobile-test.js

# 英文版安卓前端：同上 21 项 + 「界面无中文残留」，共 22 项
$env:DOUYA_TEST_WWW='www-en'; $env:DOUYA_TEST_PORT='8894'; $env:DOUYA_TEST_CJK='1'
node mobile-test.js

# v4.0.0 新功能：11 项（表格 / 进度条 / 标签、8px 网格吸附、导出 SEO meta）
node test-v4.js

# v5.0.0 新功能：15 项（提示条 / 数据块 / 引用 / 列表、按钮预设、10 套主题、模块搜索、16px 吸附）
node test-v5.js

# v6.0.0 新功能：21 项（34 模块 / 10 模板、模块分类、多选与对齐、框选、历史面板、
#              标尺与辅助线、我的主题、草稿快照、多页面与整站 ZIP、压缩导出、导出自检）
node test-v6.js

# 英文版同理：DOUYA_TEST_APP='app-en'、DOUYA_TEST_CJK='1'，v6 也是 21 项

# 安卓 v6.0.0：6 项（手机视口下分类条隐藏、图表/二维码/选项卡渲染、更多菜单不超屏、
#              页面弹窗、自检弹窗）
node v6-mobile-check.js

# 安卓版布局：5 种屏幕（360×640 / 390×844 / 412×915 / 横屏 844×390 / 平板 768×1024）
node resp-check.js

# 安卓版内置 HTTP 服务器：13 项（路由、MIME、404、SPA 回退、8 并发、端口复用）
# 在桌面 JVM 上跑，无需设备
javac -encoding UTF-8 -cp "%ANDROID_SDK_ROOT%\platforms\android-34\android.jar" -d build\stest `
      app\java\com\douya\htmlstudio\LocalServer.java test\ServerTest.java
java -cp "build\stest;%ANDROID_SDK_ROOT%\platforms\android-34\android.jar" ServerTest app\assets
```

测试脚本默认自动查找 Chrome / Edge，也可以设 `CHROME_PATH` 指定浏览器。

README 里的截图也能重新生成（安装向导要真跑 GUI，所以得在 Windows 上做）：

```powershell
cd desktop\test
node shot-readme.js --lang=zh          # 中文版：docs\screenshots\desktop-*.png / android-*.png
node shot-readme.js --lang=en          # 英文版：docs\screenshots\en-*.png
pwsh -File shot-installer.ps1 -Exe ..\build-en\dist\Setup.exe `
     -Out ..\..\docs\screenshots\en-windows-setup.png -ExactTitle "Douya HTML Studio Setup"
```

---

## 实现要点（给想改代码的人）

- **前端零依赖**：没有框架、没有构建步骤，改完刷新就生效。`core.js` 负责状态与渲染（`state` / `renderPage` / `applyStyles` / 历史栈），`panel.js` 负责属性面板与模块/模板/图层，`main.js` 负责顶栏、快捷键、预览与导出，`templates.js` 是模板数据，`i18n.js` 是运行期界面语言切换。
- **导出原理**：`buildExportHTML()` 把每个元素按其 `props` 还原成绝对定位的 `<div>`，CSS 与运行时动效脚本内联进同一个文件，`RUNTIME_CSS` 保证导出页与画布像素一致。
- **桌面启动器为什么要有 HTTP 服务**：`file://` 下 localStorage 与下载行为在部分浏览器受限，起一个 `127.0.0.1` 的静态服务最稳；同时用独立 `--user-data-dir` 让编辑器有自己的会话，不污染用户浏览器。
- **安卓为什么也起 HTTP 服务**：WebView 里 `file://` 的 localStorage 不可靠，而草稿自动保存依赖它；`LocalServer` 固定端口（存在 SharedPreferences 里）是为了**杀进程重开后草稿还在**。
- **安卓原生桥**：导出时前端不再用 `Blob + a[download]`，而是把内容 base64 交给 `AndroidBridge.saveFile()`，原生侧在 Android 10+ 走 MediaStore 写「下载」，10 以下走公共下载目录。
- **触屏拖动的取舍**：只有「已选中」的元素才 `touch-action: none` 吞掉手势，其它区域保持可滚动；元素在屏幕上太小时自动隐藏缩放手柄，否则手柄会盖住整个元素让用户拖不动。

## 已知限制

- **固定画布，不是流式布局**：元素绝对定位在 1200 宽画布上，导出时整块等比缩放去适配窄屏，没有「每个元素单独设断点」的编辑器。想要真正的手机版，就在**页面**里新增一个 390 宽的页面自己排 —— 这才算一个诚实的「响应式」答案：它会缩放，但不会重排。
- **页面就是普通文件**：多页面导出是同一个文件夹里的 `index.html`、`page-2.html`…，链接要在整包打开或上传到服务器后才生效；单独一个 HTML 文件没有可跳转的对象。
- **没有后端、没有账号、没有 CMS**：导出的是纯静态 HTML，表单模块也不会真的收数据。
- 画布按 1200px 桌面宽度设计；手机上是等比缩小（默认约 30%）展示，双指可放大到 100% 精修，精细排版建议用桌面版。
- Windows 版依赖系统已安装 Edge 或 Chrome（不内置浏览器内核）。
- APK 自签名，未上架应用商店；部分手机需要手动允许「安装未知来源应用」。
- 草稿存在程序自带的浏览器配置目录里（`localStorage`），卸载、清站点数据或换机器都会丢 —— 重要的稿子请「另存为项目 `.json`」或存一个草稿快照。

## 贡献

欢迎提 Issue / PR。改前端时请顺手跑一遍上面的测试；提交前请不要把 `build/`、`node_modules/`、`.apk`、`.exe` 提交进来（已在 `.gitignore` 里排除，发布产物请走 Releases）。

## License

[MIT](LICENSE) © 2026 豆芽 Studio

> English version of this document: [README.md](README.md)。
