# JuiceFISH 部署指南

## 🚀 快速部署选项

### 1. Vercel 部署（推荐）

1. 安装 Vercel CLI：
```bash
npm i -g vercel
```

2. 在项目根目录运行：
```bash
vercel
```

3. 按照提示完成配置，几分钟内即可获得生产环境URL

### 2. Netlify 部署

1. 访问 [netlify.com](https://netlify.com)
2. 拖拽整个项目文件夹到 Netlify 部署区域
3. 自动部署完成，获得生产环境URL

### 3. GitHub Pages 部署

1. 将项目推送到 GitHub 仓库
2. 在仓库设置中启用 GitHub Pages
3. 选择 main 分支作为源
4. 访问 `https://yourusername.github.io/juicefish`

### 4. 自建服务器部署

#### Nginx 配置示例

创建 `/etc/nginx/sites-available/juicefish` 文件：

```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # 重定向到 HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    # SSL 证书配置
    ssl_certificate /path/to/your/certificate.crt;
    ssl_certificate_key /path/to/your/private.key;
    
    # 安全头部
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # 网站根目录
    root /var/www/juicefish;
    index index.html;
    
    # 静态文件缓存
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # HTML 文件缓存
    location ~* \.html$ {
        expires 1h;
        add_header Cache-Control "public";
    }
    
    # 主页面
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;
}
```

启用站点：
```bash
sudo ln -s /etc/nginx/sites-available/juicefish /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 📦 生产环境优化

### 文件压缩

使用以下工具压缩文件：

```bash
# 安装压缩工具
npm install -g terser clean-css-cli html-minifier

# 压缩 JavaScript
terser game.js -o game.min.js -c -m

# 压缩 CSS
cleancss styles.css -o styles.min.css

# 压缩 HTML
html-minifier --collapse-whitespace --remove-comments --minify-css --minify-js index.html -o index.min.html
```

### CDN 加速

推荐使用以下 CDN 服务：
- Cloudflare（免费）
- AWS CloudFront
- 阿里云 CDN
- 腾讯云 CDN

## 🔒 安全配置

### HTTPS 证书

使用 Let's Encrypt 免费证书：

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo crontab -e
# 添加：0 12 * * * /usr/bin/certbot renew --quiet
```

### 安全头部

在服务器配置中添加安全头部：

```
X-Frame-Options: SAMEORIGIN
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'
```

## 📊 性能监控

### 推荐监控工具

1. **Google Analytics** - 用户行为分析
2. **Google PageSpeed Insights** - 性能评分
3. **Lighthouse** - 综合性能审计
4. **Uptime Robot** - 网站可用性监控

### 性能优化检查清单

- [ ] 启用 Gzip 压缩
- [ ] 设置适当的缓存头部
- [ ] 压缩 CSS/JS 文件
- [ ] 优化图片（如有）
- [ ] 启用 HTTP/2
- [ ] 配置 CDN
- [ ] 设置安全头部

## 🌐 域名配置

### DNS 设置

```
# A 记录
your-domain.com.     A     your-server-ip
www.your-domain.com. A     your-server-ip

# 或使用 CNAME（适用于 CDN）
your-domain.com.     CNAME your-cdn-domain.com
```

## 🔄 持续部署

### GitHub Actions 示例

创建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        vercel-args: '--prod'
```

## 📱 移动端优化

确保以下配置已添加到 `index.html`：

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#FF9A00">
<link rel="manifest" href="manifest.json">
```

## 🎯 部署后验证

部署完成后，请验证以下功能：

1. ✅ 页面正常加载
2. ✅ 鱼儿创建功能
3. ✅ 数据存储功能
4. ✅ 响应式设计
5. ✅ 所有交互功能
6. ✅ 性能评分 > 90

---

**部署成功后，你的 JuiceFISH 游戏就可以在全世界访问了！** 🌍🐠