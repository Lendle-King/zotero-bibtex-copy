/**
 * BibTeX Copy Plugin for Zotero 7
 * Bootstrap entry point (legacy bootstrap)
 *
 * Note: In Zotero's bootstrap scope, Zotero/ChromeUtils/Components
 * are available as globals – do not require()/import() them.
 */

var BibTeXCopy = {
  id: null,
  version: null,
  rootURI: null,
  initialized: false,

  async startup({ id, version, rootURI }) {
    this.id = id
    this.version = version
    this.rootURI = rootURI

    await Zotero.uiReadyPromise

    // 为所有窗口添加菜单（兼容不同Zotero版本的API）
    try {
      // Prefer official helper if present
      const windows = typeof Zotero.getMainWindows === "function"
        ? Zotero.getMainWindows()
        : [typeof Zotero.getMainWindow === "function" ? Zotero.getMainWindow() : null].filter(Boolean)

      if (windows && windows.length) {
        windows.forEach((win) => this.addToWindow(win))
      } else {
        // Fallback: query via Services.wm
        const { Services } = ChromeUtils.import("resource://gre/modules/Services.jsm")
        const enumerator = Services.wm.getEnumerator("navigator:browser")
        while (enumerator.hasMoreElements()) {
          const win = enumerator.getNext()
          if (win && win.ZoteroPane) this.addToWindow(win)
        }
      }
    } catch (e) {
      Zotero.debug("BibTeX Copy: Failed to add menu to windows: " + e)
    }

    this.initialized = true
    Zotero.debug("BibTeX Copy: Plugin started")
  },

  async shutdown() {
    // 从所有窗口移除菜单
    try {
      const windows = typeof Zotero.getMainWindows === "function"
        ? Zotero.getMainWindows()
        : [typeof Zotero.getMainWindow === "function" ? Zotero.getMainWindow() : null].filter(Boolean)
      if (windows && windows.length) {
        windows.forEach((win) => this.removeFromWindow(win))
      }
    } catch (e) {
      // 忽略窗口遍历错误
    }

    this.initialized = false
    Zotero.debug("BibTeX Copy: Plugin shutdown")
  },

  /**
   * 添加菜单到窗口
   */
  addToWindow(window) {
    const doc = window.document
    const XUL_NS = "http://www.mozilla.org/keymaster/gatekeeper/there.is.only.xul"

    // 查找项目右键菜单
    const itemMenu = doc.getElementById("zotero-itemmenu")
    if (!itemMenu) {
      Zotero.debug("BibTeX Copy: Could not find item menu")
      return
    }

    // 避免重复添加
    if (doc.getElementById("bibtex-copy-menuitem")) {
      return
    }

    const menuSeparator = doc.createElementNS(XUL_NS, "menuseparator")
    menuSeparator.id = "bibtex-copy-separator"
    itemMenu.appendChild(menuSeparator)

    const menuItem = doc.createElementNS(XUL_NS, "menuitem")
    menuItem.id = "bibtex-copy-menuitem"
    menuItem.setAttribute("label", "复制BibTeX到剪贴板")
    menuItem.setAttribute("class", "menuitem-iconic")
    menuItem.addEventListener("command", () => {
      this.copyBibTeXToClipboard(window)
    })

    itemMenu.appendChild(menuItem)

    const keyset = doc.getElementById("mainKeyset")
    if (keyset) {
      const key = doc.createElementNS(XUL_NS, "key")
      key.id = "bibtex-copy-key"
      key.setAttribute("key", "B")
      key.setAttribute("modifiers", "accel shift")
      key.addEventListener("command", () => {
        this.copyBibTeXToClipboard(window)
      })
      keyset.appendChild(key)
    }

    Zotero.debug("BibTeX Copy: Menu added to window")
  },

  /**
   * 从窗口移除菜单
   */
  removeFromWindow(window) {
    const doc = window.document

    // 移除菜单项
    const menuItem = doc.getElementById("bibtex-copy-menuitem")
    if (menuItem) {
      menuItem.remove()
    }

    // 移除分隔符
    const separator = doc.getElementById("bibtex-copy-separator")
    if (separator) {
      separator.remove()
    }

    // 移除快捷键
    const key = doc.getElementById("bibtex-copy-key")
    if (key) {
      key.remove()
    }
  },

  /**
   * 获取选中的文章
   */
  getSelectedItems(window) {
    const ZoteroPane = window.ZoteroPane
    if (!ZoteroPane) {
      return []
    }

    const items = ZoteroPane.getSelectedItems()
    // 过滤掉附件和笔记，只保留文献条目
    return items.filter((item) => item.isRegularItem())
  },

  /**
   * 导出BibTeX
   */
  async exportBibTeX(items) {
    if (!items || items.length === 0) {
      return ""
    }

    try {
      // 使用Zotero的BibTeX翻译器
      const translatorID = "9cb70025-a888-4a29-a210-93ec52da40d4"

      const translation = new Zotero.Translate.Export()
      translation.setItems(items)
      translation.setTranslator(translatorID)

      // 设置导出选项
      translation.setDisplayOptions({
        exportNotes: false,
        exportFileData: false,
      })

      // 执行翻译并获取结果
      let bibtex = ""
      translation.setHandler("done", (obj, success) => {
        if (success) {
          bibtex = this.sanitizeBibTeX(obj.string)
        }
      })

      await translation.translate()

      return bibtex
    } catch (error) {
      Zotero.debug("BibTeX Copy: Error exporting BibTeX - " + error)
      throw error
    }
  },

  /**
   * 过滤导出的 BibTeX，移除指定字段
   */
  sanitizeBibTeX(text) {
    if (!text) return text
    const fields = /^(abstract|note|file)$/i
    const lines = text.split(/\r?\n/)
    let out = []
    let skipping = false
    let braceDepth = 0
    let inQuote = false
    let started = false
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      if (!skipping) {
        const m = line.match(/^\s*([a-zA-Z]+)\s*=\s*(.*)$/)
        if (m && fields.test(m[1])) {
          skipping = true
          braceDepth = 0
          inQuote = false
          started = true
          let rest = m[2] || ""
          for (let j = 0; j < rest.length; j++) {
            const ch = rest[j]
            if (!inQuote && ch === '"') inQuote = true
            else if (inQuote && ch === '"') inQuote = false
            else if (!inQuote && ch === '{') braceDepth++
            else if (!inQuote && ch === '}') braceDepth = Math.max(0, braceDepth - 1)
          }
          if (!inQuote && braceDepth === 0) {
            skipping = false
          }
          continue
        } else {
          out.push(line)
        }
      } else {
        let rest = line
        for (let j = 0; j < rest.length; j++) {
          const ch = rest[j]
          if (!inQuote && ch === '"') inQuote = true
          else if (inQuote && ch === '"') inQuote = false
          else if (!inQuote && ch === '{') braceDepth++
          else if (!inQuote && ch === '}') braceDepth = Math.max(0, braceDepth - 1)
        }
        if (!inQuote && braceDepth === 0) {
          skipping = false
        }
      }
    }
    return out.join("\n").replace(/\n{3,}/g, "\n\n")
  },

  /**
   * 复制到剪贴板
   */
  copyToClipboard(text) {
    const clipboardHelper = Components.classes["@mozilla.org/widget/clipboardhelper;1"].getService(
      Components.interfaces.nsIClipboardHelper,
    )
    clipboardHelper.copyString(text)
  },

  /**
   * 主功能：复制BibTeX到剪贴板
   */
  async copyBibTeXToClipboard(window) {
    try {
      // 获取选中的文章
      const selectedItems = this.getSelectedItems(window)

      if (selectedItems.length === 0) {
        const ps = Components.classes["@mozilla.org/embedcomp/prompt-service;1"].getService(
          Components.interfaces.nsIPromptService,
        )
        ps.alert(window, "BibTeX Copy", "请先选择至少一篇文章")
        return
      }

      // 显示进度提示
      const progressWindow = new Zotero.ProgressWindow()
      progressWindow.changeHeadline("正在导出BibTeX...")
      progressWindow.show()

      // 导出BibTeX
      const bibtex = await this.exportBibTeX(selectedItems)

      if (!bibtex) {
        throw new Error("导出BibTeX失败")
      }

      // 复制到剪贴板
      this.copyToClipboard(bibtex)

      // 显示成功消息（按导出的BibTeX条目数统计）
      const itemCount = this.countBibTeXEntries(bibtex)
      const message = `已复制 ${itemCount} 篇文章的BibTeX到剪贴板`

      progressWindow.changeHeadline("导出成功")
      progressWindow.addDescription(message)
      progressWindow.startCloseTimer(2000)

      Zotero.debug(`BibTeX Copy: Successfully copied ${itemCount} items`)
    } catch (error) {
      try {
        const { Services } = ChromeUtils.import("resource://gre/modules/Services.jsm")
        Services.prompt.alert(window, "BibTeX Copy 错误", "复制BibTeX时出错: " + error.message)
      } catch (_) {
        // 兜底日志
      }
      Zotero.debug("BibTeX Copy: Error - " + error)
    }
  },

  /**
   * 统计 BibTeX 条目数量
   */
  countBibTeXEntries(text) {
    if (!text) return 0
    const matches = text.match(/^\s*@\w+\s*\{/gm)
    return matches ? matches.length : 0
  },
}

// Bootstrap API
function startup(data, reason) {
  void BibTeXCopy.startup(data)
}

function shutdown(data, reason) {
  BibTeXCopy.shutdown()
}

function install(data, reason) {}

function uninstall(data, reason) {}
