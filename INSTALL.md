
# Installation and Usage Guide

## Quick Start

### 1. Prepare icon files

Create an `icons` folder in the project root and add icons with the following sizes:
- `icon@48.png` (48x48 pixels)
- `icon@96.png` (96x96 pixels)

You can use any PNG icons; icons related to BibTeX or copy actions are recommended.

### 2. Package the add-on

From the project root run one of the following commands:

#### Method 1: Node.js script (recommended)

```bash
# Install dependencies on first use
npm install

# Build/package
npm run build
```

#### Method 2: Python script

```bash
python3 build.py
```

#### Method 3: Shell script (Linux/macOS)

```bash
chmod +x build.sh
./build.sh
```

#### Method 4: Manual packaging

```bash
# Linux/macOS
zip -r bibtex-copy.xpi manifest.json background.js chrome.manifest chrome/ icons/ updates.json -x "*.DS_Store"

# Windows (using 7-Zip)
7z a -tzip bibtex-copy.xpi manifest.json background.js chrome.manifest chrome icons updates.json
```

After packaging you will get the `bibtex-copy.xpi` file.

### 3. Install into Zotero

1. Open Zotero
2. Go to the menu Tools → Add-ons
3. Click the gear icon in the top-right
4. Choose `Install Add-on From File...`
5. Select the generated `bibtex-copy.xpi` file
6. Restart Zotero

### 4. Verify installation

After restarting Zotero:
1. Select one or more items in your library
2. Right-click the selection — you should see a "Copy BibTeX to Clipboard" option
3. Click it and the BibTeX output will be copied to the clipboard
4. Paste into any text editor to verify

## Tips

### Batch copy

1. Hold `Ctrl` (Windows/Linux) or `Cmd` (macOS) to select multiple non-contiguous items
2. Or hold `Shift` to select a contiguous range of items
3. Use the right-click menu or the shortcut `Ctrl+Shift+B` / `Cmd+Shift+B`
4. BibTeX entries for all selected items will be concatenated and copied to the clipboard

### Shortcut

- Windows/Linux: `Ctrl + Shift + B`
- macOS: `Cmd + Shift + B`

### Customization

To change the keyboard shortcut, edit the following in `chrome/content/overlay.xul`:

```xml
<key id="bibtex-copy-key"
     key="B"
     modifiers="accel shift"
     oncommand="BibTeXCopy.copyBibTeXToClipboard();"/>
```

Change `key="B"` to another letter.

## Troubleshooting

### Add-on not visible

1. Make sure your Zotero version is >= 6.999
2. Check that the add-on is enabled under Tools → Add-ons
3. Try restarting Zotero

### Cannot copy

1. Ensure you have bibliographic items selected (not attachments or notes)
2. Check Zotero's Error Console: Help → Developer → Error Console
3. Look for any error messages

### Developer debugging

To enable debug logging:
1. Open Zotero's configuration editor: Edit → Preferences → Advanced → Config Editor
2. Search for `extensions.zotero.debug.log`
3. Set it to `true`
4. Restart Zotero
5. View debug output: Help → Developer → View Output
