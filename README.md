# 🐠 Juicefish - 虚拟鱼养成游戏

一个基于HTML5的虚拟鱼养成游戏，让用户可以创建、培养和与虚拟鱼互动。

## 🎮 游戏特色

- **角色创建系统**：自定义鱼的名字、性格、颜色和特质
- **关系网络**：设置与主人的关系和对其他鱼的态度
- **成长机制**：通过互动获得经验和积分
- **聊天系统**：与虚拟鱼进行对话互动
- **成就系统**：解锁各种成就和奖励
- **数据持久化**：本地存储游戏进度

## 🚀 快速开始

### 本地运行

1. 克隆或下载项目文件
2. 在项目根目录启动本地服务器：
   ```bash
   # 使用Python
   python3 -m http.server 8000
   
   # 或使用Node.js
   npx serve .
   
   # 或使用PHP
   php -S localhost:8000
   ```
3. 在浏览器中访问 `http://localhost:8000`

### 在线部署

#### 方式一：GitHub Pages（推荐）

1. 将项目上传到GitHub仓库
2. 在仓库设置中启用GitHub Pages
3. 选择主分支作为源
4. 访问 `https://你的用户名.github.io/仓库名`

#### 方式二：Netlify

1. 访问 [Netlify](https://netlify.com)
2. 拖拽项目文件夹到部署区域
3. 获得自动生成的URL

#### 方式三：Vercel

1. 访问 [Vercel](https://vercel.com)
2. 导入GitHub仓库或上传文件
3. 自动部署并获得URL

## 📁 项目结构

```
Juicefish/
├── index.html          # 主页面
├── css/
│   ├── style.css       # 主样式文件
│   └── responsive.css  # 响应式样式
├── js/
│   ├── game.js         # 游戏主逻辑
│   ├── fish.js         # 鱼类管理
│   ├── chat.js         # 聊天系统
│   ├── storage.js      # 数据存储
│   ├── growth.js       # 成长系统
│   ├── achievements.js # 成就系统
│   └── utils.js        # 工具函数
└── README.md           # 项目说明
```

## 🎯 游戏玩法

1. **创建鱼**：设置鱼的基本信息和特质
2. **互动聊天**：与鱼进行对话，增进感情
3. **观察成长**：鱼会根据互动频率和质量成长
4. **解锁成就**：完成各种任务获得奖励
5. **个性化**：根据鱼的性格体验不同的互动

## 🔧 技术栈

- **前端**：HTML5, CSS3, JavaScript (ES6+)
- **存储**：LocalStorage
- **架构**：模块化设计，事件驱动
- **兼容性**：现代浏览器（Chrome, Firefox, Safari, Edge）

## 📱 移动端支持

游戏支持移动设备访问，具有响应式设计，可在手机和平板上正常游玩。

## 🤝 贡献

欢迎提交Issue和Pull Request来改进游戏！

## 📄 许可证

本项目采用MIT许可证。

## 🎉 开始游戏

现在就开始创建你的虚拟鱼伙伴吧！🐠✨