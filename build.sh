#!/bin/bash

OUTPUT_FILE="bibtex-copy.xpi"

# 删除旧的xpi文件
if [ -f "$OUTPUT_FILE" ]; then
    rm "$OUTPUT_FILE"
    echo "已删除旧的xpi文件"
fi

echo ""
echo "开始打包..."
echo ""

# 创建xpi文件（实际上是zip格式）
zip -r "$OUTPUT_FILE" \
    manifest.json \
    bootstrap.js \
    icons/ \
    updates.json \
    -x "*.DS_Store" "*.git*"

echo ""
echo "✓ 打包完成！"
echo "✓ 输出文件: $OUTPUT_FILE"
echo ""
echo "安装方法:"
echo "1. 打开Zotero"
echo "2. 工具 → 插件"
echo "3. 点击齿轮图标 → Install Add-on From File"
echo "4. 选择 $OUTPUT_FILE"
echo "5. 重启Zotero"
echo ""
