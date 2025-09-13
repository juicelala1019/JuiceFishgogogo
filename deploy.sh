#!/bin/bash

# JuiceFISH 部署脚本
# 使用方法: ./deploy.sh [platform]
# 支持平台: vercel, netlify, github, optimize

set -e

PLATFORM=${1:-"help"}
PROJECT_NAME="juicefish"
BUILD_DIR="dist"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 打印带颜色的消息
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查命令是否存在
check_command() {
    if ! command -v $1 &> /dev/null; then
        print_error "$1 未安装，请先安装后再运行此脚本"
        exit 1
    fi
}

# 创建优化版本
optimize_files() {
    print_info "开始优化文件..."
    
    # 创建构建目录
    mkdir -p $BUILD_DIR
    
    # 复制原始文件
    cp index.html $BUILD_DIR/
    cp styles.css $BUILD_DIR/
    cp game.js $BUILD_DIR/
    cp README.md $BUILD_DIR/
    
    # 检查是否安装了优化工具
    if command -v terser &> /dev/null; then
        print_info "压缩 JavaScript 文件..."
        terser game.js -o $BUILD_DIR/game.min.js -c -m
        # 更新 HTML 中的引用
        sed -i.bak 's/game.js/game.min.js/g' $BUILD_DIR/index.html
        rm $BUILD_DIR/index.html.bak
    else
        print_warning "terser 未安装，跳过 JS 压缩"
    fi
    
    if command -v cleancss &> /dev/null; then
        print_info "压缩 CSS 文件..."
        cleancss styles.css -o $BUILD_DIR/styles.min.css
        # 更新 HTML 中的引用
        sed -i.bak 's/styles.css/styles.min.css/g' $BUILD_DIR/index.html
        rm $BUILD_DIR/index.html.bak
    else
        print_warning "clean-css-cli 未安装，跳过 CSS 压缩"
    fi
    
    if command -v html-minifier &> /dev/null; then
        print_info "压缩 HTML 文件..."
        html-minifier --collapse-whitespace --remove-comments --minify-css --minify-js $BUILD_DIR/index.html -o $BUILD_DIR/index.min.html
        mv $BUILD_DIR/index.min.html $BUILD_DIR/index.html
    else
        print_warning "html-minifier 未安装，跳过 HTML 压缩"
    fi
    
    print_success "文件优化完成！优化后的文件在 $BUILD_DIR 目录中"
}

# 部署到 Vercel
deploy_vercel() {
    print_info "部署到 Vercel..."
    check_command "vercel"
    
    # 如果存在优化版本，使用优化版本
    if [ -d "$BUILD_DIR" ]; then
        cd $BUILD_DIR
        print_info "使用优化版本部署"
    fi
    
    vercel --prod
    
    if [ -d "$BUILD_DIR" ]; then
        cd ..
    fi
    
    print_success "Vercel 部署完成！"
}

# 部署到 Netlify
deploy_netlify() {
    print_info "部署到 Netlify..."
    check_command "netlify"
    
    # 如果存在优化版本，使用优化版本
    if [ -d "$BUILD_DIR" ]; then
        netlify deploy --prod --dir=$BUILD_DIR
        print_info "使用优化版本部署"
    else
        netlify deploy --prod --dir=.
    fi
    
    print_success "Netlify 部署完成！"
}

# 部署到 GitHub Pages
deploy_github() {
    print_info "准备 GitHub Pages 部署..."
    check_command "git"
    
    # 检查是否在 git 仓库中
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        print_error "当前目录不是 Git 仓库，请先初始化 Git 仓库"
        print_info "运行以下命令初始化："
        echo "  git init"
        echo "  git add ."
        echo "  git commit -m 'Initial commit'"
        echo "  git branch -M main"
        echo "  git remote add origin https://github.com/yourusername/juicefish.git"
        echo "  git push -u origin main"
        exit 1
    fi
    
    # 如果存在优化版本，使用优化版本
    if [ -d "$BUILD_DIR" ]; then
        print_info "使用优化版本创建 gh-pages 分支"
        
        # 创建 gh-pages 分支
        git checkout --orphan gh-pages
        git rm -rf .
        
        # 复制优化后的文件
        cp -r $BUILD_DIR/* .
        
        git add .
        git commit -m "Deploy optimized version to GitHub Pages"
        git push origin gh-pages
        
        # 切换回主分支
        git checkout main
    else
        print_info "提交当前版本到 main 分支"
        git add .
        git commit -m "Update for GitHub Pages deployment" || true
        git push origin main
    fi
    
    print_success "GitHub Pages 部署准备完成！"
    print_info "请在 GitHub 仓库设置中启用 GitHub Pages"
}

# 安装优化工具
install_tools() {
    print_info "安装部署和优化工具..."
    
    if command -v npm &> /dev/null; then
        npm install -g terser clean-css-cli html-minifier vercel netlify-cli
        print_success "工具安装完成！"
    else
        print_error "npm 未安装，请先安装 Node.js 和 npm"
        exit 1
    fi
}

# 显示帮助信息
show_help() {
    echo "JuiceFISH 部署脚本"
    echo ""
    echo "使用方法:"
    echo "  ./deploy.sh [command]"
    echo ""
    echo "可用命令:"
    echo "  optimize  - 优化文件（压缩 CSS/JS/HTML）"
    echo "  vercel    - 部署到 Vercel"
    echo "  netlify   - 部署到 Netlify"
    echo "  github    - 准备 GitHub Pages 部署"
    echo "  install   - 安装部署工具"
    echo "  help      - 显示此帮助信息"
    echo ""
    echo "示例:"
    echo "  ./deploy.sh optimize   # 优化文件"
    echo "  ./deploy.sh vercel     # 部署到 Vercel"
    echo "  ./deploy.sh netlify    # 部署到 Netlify"
    echo ""
    echo "注意: 首次使用请先运行 './deploy.sh install' 安装必要工具"
}

# 主逻辑
case $PLATFORM in
    "optimize")
        optimize_files
        ;;
    "vercel")
        optimize_files
        deploy_vercel
        ;;
    "netlify")
        optimize_files
        deploy_netlify
        ;;
    "github")
        optimize_files
        deploy_github
        ;;
    "install")
        install_tools
        ;;
    "help")
        show_help
        ;;
    *)
        print_error "未知命令: $PLATFORM"
        show_help
        exit 1
        ;;
esac

print_success "部署脚本执行完成！"