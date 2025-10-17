# Zotero BibTeX Copy Plugin

A simple, practical Zotero add-on that exports the selected items to BibTeX and copies it to your clipboard.

## Features

- ✅ Single or multiple item selection
- ✅ One-click copy of BibTeX to clipboard
- ✅ Quick access via context menu
- ✅ Keyboard shortcut (Ctrl+Shift+B / Cmd+Shift+B)
- ✅ Supports Zotero 6 and Zotero 7
- ✅ English and Chinese UI

## Installation

### Method 1: Install from XPI

1. Download the latest `.xpi` file
2. Open Zotero
3. Go to Tools → Add-ons
4. Click the gear icon (top-right) → Install Add-on From File...
5. Select the downloaded `.xpi` file
6. Restart Zotero

### Method 2: Developer mode (temporary install)

1. Clone or download this repository
2. Open Zotero
3. Go to Tools → Developer → Run JavaScript
4. Enter the following code (replace the path with your add-on directory):
   ```javascript
   const { AddonManager } = ChromeUtils.import("resource://gre/modules/AddonManager.jsm");
   AddonManager.installTemporaryAddon(new FileUtils.File("/path/to/manifest.json"));
   ```

## Usage

### Method 1: Context menu

1. In your Zotero library, select one or more items
2. Right-click the selection
3. Choose "Copy BibTeX to Clipboard"
4. The BibTeX output is now in your clipboard and can be pasted anywhere

### Method 2: Keyboard shortcut

1. In your Zotero library, select one or more items
2. Press:
   - Windows/Linux: `Ctrl + Shift + B`
   - macOS: `Cmd + Shift + B`
3. The BibTeX output is copied to the clipboard

## Build the add-on

If you want to build the add-on yourself:

### Method 1: Node.js script (recommended)

```bash
# Install dependencies
npm install

# Build and generate the XPI
npm run build
```

### Method 2: Python script

```bash
python3 build.py
```

### Method 3: Shell script (Linux/macOS)

```bash
chmod +x build.sh
./build.sh
```

### Method 4: Manual packaging

```bash
# Create the XPI file (it's a ZIP file)
zip -r bibtex-copy.xpi manifest.json background.js chrome.manifest chrome/ icons/ updates.json -x "*.DS_Store"
```

All methods will produce `bibtex-copy.xpi` in the project root.

## Development Notes

### Project structure

```
zotero-bibtex-copy/
├── manifest.json          # Add-on manifest (Zotero 7)
├── background.js          # Main functionality
├── chrome.manifest        # Chrome manifest (compat for Zotero 6)
├── chrome/
│   ├── content/
│   │   └── overlay.xul   # UI overlay
│   ├── locale/
│   │   ├── zh-CN/        # Chinese locale
│   │   └── en-US/        # English locale
│   └── skin/
│       └── overlay.css   # Stylesheet
├── icons/                 # Icons
├── updates.json           # Update configuration
└── README.md
```

### Key APIs

- `Zotero.getActiveZoteroPane()` - Get the active Zotero pane
- `zoteroPane.getSelectedItems()` - Get selected items
- `Zotero.Translate.Export()` - Export translator
- `Components.interfaces.nsIClipboardHelper` - Clipboard operations

## Compatibility

- Zotero 6.x
- Zotero 7.x

## License

MIT License

## Contributing

Issues and pull requests are welcome!

## Changelog

### v1.0.0 (2025-01-15)
- Initial release
- Support for single and multiple item selection
- Context menu and keyboard shortcut
- English and Chinese UI
