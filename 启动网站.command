#!/bin/bash
cd "$(dirname "$0")"
echo "🐶 小狗百科网站启动中..."
echo "请在浏览器打开: http://localhost:8080"
echo "按 Ctrl+C 可以关闭服务器"
echo ""
python3 -m http.server 8080
