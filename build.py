#!/usr/bin/env python3
import os
import zipfile
from pathlib import Path

OUTPUT_FILE = 'bibtex-copy.xpi'

# 要包含的文件列表
FILES_TO_INCLUDE = [
    'manifest.json',
    'bootstrap.js',
    'chrome.manifest',
    'chrome/content/overlay.xul',
    'updates.json'
]

def build_xpi():
    # 删除旧的xpi文件
    if os.path.exists(OUTPUT_FILE):
        os.remove(OUTPUT_FILE)
        print('已删除旧的xpi文件')
    
    print('\n开始打包...\n')
    
    # 创建zip文件
    with zipfile.ZipFile(OUTPUT_FILE, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for file_path in FILES_TO_INCLUDE:
            if os.path.exists(file_path):
                zipf.write(file_path)
                print(f'✓ 添加: {file_path}')
            else:
                print(f'⚠ 跳过不存在的文件: {file_path}')
    
    # 获取文件大小
    file_size = os.path.getsize(OUTPUT_FILE) / 1024
    
    print(f'\n✓ 打包完成！')
    print(f'✓ 文件大小: {file_size:.2f} KB')
    print(f'✓ 输出文件: {OUTPUT_FILE}')
    print('\n安装方法:')
    print('1. 打开Zotero')
    print('2. 工具 → 插件')
    print('3. 点击齿轮图标 → Install Add-on From File')
    print(f'4. 选择 {OUTPUT_FILE}')
    print('5. 重启Zotero\n')

if __name__ == '__main__':
    build_xpi()
