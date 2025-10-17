const fs = require("fs")
const path = require("path")
const archiver = require("archiver")

const OUTPUT_FILE = "bibtex-copy.xpi"

// 删除旧的xpi文件
if (fs.existsSync(OUTPUT_FILE)) {
  fs.unlinkSync(OUTPUT_FILE)
  console.log("已删除旧的xpi文件")
}

// 创建输出流
const output = fs.createWriteStream(OUTPUT_FILE)
const archive = archiver("zip", {
  zlib: { level: 9 }, // 最高压缩级别
})

// 监听事件
output.on("close", () => {
  console.log(`✓ 打包完成！`)
  console.log(`✓ 文件大小: ${(archive.pointer() / 1024).toFixed(2)} KB`)
  console.log(`✓ 输出文件: ${OUTPUT_FILE}`)
  console.log("\n安装方法:")
  console.log("1. 打开Zotero")
  console.log("2. 工具 → 插件")
  console.log("3. 点击齿轮图标 → Install Add-on From File")
  console.log(`4. 选择 ${OUTPUT_FILE}`)
  console.log("5. 重启Zotero\n")
})

archive.on("error", (err) => {
  throw err
})

archive.on("warning", (err) => {
  if (err.code === "ENOENT") {
    console.warn("警告:", err)
  } else {
    throw err
  }
})

// 连接输出流
archive.pipe(output)

console.log("开始打包...\n")

// 添加文件
const filesToInclude = [
  "manifest.json",
  "bootstrap.js",
  "chrome.manifest",
  "chrome/content/overlay.xul",
  "updates.json",
]

filesToInclude.forEach((file) => {
  if (fs.existsSync(file)) {
    archive.file(file, { name: file })
    console.log(`✓ 添加: ${file}`)
  } else {
    console.warn(`⚠ 跳过不存在的文件: ${file}`)
  }
})

// 完成打包
archive.finalize()
