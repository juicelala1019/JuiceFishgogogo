#!/bin/bash

# Juicefish 游戏部署脚本
# 用于快速部署到GitHub Pages

echo "🐠 Juicefish 部署脚本"
echo "==================="

# 检查是否在git仓库中
if [ ! -d ".git" ]; then
    echo "❌ 当前目录不是git仓库"
    echo "请先运行以下命令初始化git仓库："
    echo "git init"
    echo "git add ."
    echo "git commit -m 'Initial commit'"
    echo "git branch -M main"
    echo "git remote add origin https://github.com/你的用户名/你的仓库名.git"
    exit 1
fi

# 检查是否有未提交的更改
if [ -n "$(git status --porcelain)" ]; then
    echo "📝 发现未提交的更改，正在提交..."
    git add .
    git commit -m "Update game files for deployment"
fi

# 推送到GitHub
echo "🚀 推送到GitHub..."
git push origin main

echo "✅ 部署完成！"
echo "📱 请在GitHub仓库设置中启用GitHub Pages"
echo "🌐 访问地址：https://你的用户名.github.io/你的仓库名"
echo ""
echo "💡 提示："
echo "1. 在GitHub仓库页面点击Settings"
echo "2. 滚动到Pages部分"
echo "3. 在Source下选择'Deploy from a branch'"
echo "4. 选择'main'分支和'/ (root)'文件夹"
echo "5. 点击Save"
echo "6. 等待几分钟后访问生成的URL"