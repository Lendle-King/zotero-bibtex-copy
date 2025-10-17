# Zotero BibTeX Copy Plugin

一个简单实用的Zotero插件，可以快速将选中的文章导出为BibTeX格式并复制到剪贴板。

## 功能特性

- ✅ 支持单选或多选文章
- ✅ 一键复制BibTeX到剪贴板
- ✅ 右键菜单快速访问
- ✅ 快捷键支持 (Ctrl+Shift+B / Cmd+Shift+B)
- ✅ 支持Zotero 6和Zotero 7
- ✅ 中英文界面

## 安装方法

### 方法一：从XPI文件安装

1. 下载最新的 `.xpi` 文件
2. 打开Zotero
3. 进入 `工具` → `插件`
4. 点击右上角齿轮图标 → `Install Add-on From File...`
5. 选择下载的 `.xpi` 文件
6. 重启Zotero

### 方法二：开发模式安装

1. 克隆或下载此仓库
2. 打开Zotero
3. 进入 `工具` → `开发者` → `Run JavaScript`
4. 输入以下代码（替换路径为你的插件目录）：
   \`\`\`javascript
   const { AddonManager } = ChromeUtils.import("resource://gre/modules/AddonManager.jsm");
   AddonManager.installTemporaryAddon(new FileUtils.File("/path/to/manifest.json"));
   \`\`\`

## 使用方法

### 方法一：右键菜单

1. 在Zotero文献库中选择一篇或多篇文章
2. 右键点击选中的文章
3. 选择 `复制BibTeX到剪贴板`
4. BibTeX内容已复制到剪贴板，可以直接粘贴使用

### 方法二：快捷键

1. 在Zotero文献库中选择一篇或多篇文章
2. 按下快捷键：
   - Windows/Linux: `Ctrl + Shift + B`
   - macOS: `Cmd + Shift + B`
3. BibTeX内容已复制到剪贴板

## 构建插件

如果你想自己构建插件：

### 方法一：使用Node.js脚本（推荐）

\`\`\`bash
# 安装依赖
npm install

# 打包生成xpi文件
npm run build
\`\`\`

### 方法二：使用Python脚本

\`\`\`bash
python3 build.py
\`\`\`

### 方法三：使用Shell脚本（Linux/macOS）

\`\`\`bash
chmod +x build.sh
./build.sh
\`\`\`

### 方法四：手动打包

\`\`\`bash
# 创建XPI文件（实际上是一个ZIP文件）
zip -r bibtex-copy.xpi manifest.json background.js chrome.manifest chrome/ icons/ updates.json -x "*.DS_Store"
\`\`\`

所有方法都会在项目根目录生成 `bibtex-copy.xpi` 文件。

## 开发说明

### 项目结构

\`\`\`
zotero-bibtex-copy/
├── manifest.json          # 插件清单文件（Zotero 7）
├── background.js          # 主要功能代码
├── chrome.manifest        # Chrome清单（Zotero 6兼容）
├── chrome/
│   ├── content/
│   │   └── overlay.xul   # UI覆盖层
│   ├── locale/
│   │   ├── zh-CN/        # 中文语言包
│   │   └── en-US/        # 英文语言包
│   └── skin/
│       └── overlay.css   # 样式文件
├── icons/                 # 图标文件
├── updates.json          # 更新配置
└── README.md
\`\`\`

### 主要API

- `Zotero.getActiveZoteroPane()` - 获取当前活动的Zotero面板
- `zoteroPane.getSelectedItems()` - 获取选中的文献条目
- `Zotero.Translate.Export()` - 导出翻译器
- `Components.interfaces.nsIClipboardHelper` - 剪贴板操作

## 兼容性

- Zotero 6.x
- Zotero 7.x

## 许可证

MIT License

## 贡献

欢迎提交Issue和Pull Request！

## 更新日志

### v1.0.0 (2025-01-15)
- 初始版本发布
- 支持单选和多选文章
- 右键菜单和快捷键支持
- 中英文界面
