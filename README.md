# 小白军迷科普站

<div align="center">

**中国军事装备科普网站**

展示中国先进战斗机、战舰、坦克、导弹等国防装备

[![V1.0](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/yourusername/military-fan-site)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

[在线演示](#) • [快速开始](#快速开始) • [功能特性](#功能特性) • [贡献指南](#贡献指南)

</div>

---

## ✨ 功能特性

### 🎖️ 装备展示
- **分类浏览**: 海军、空军、陆军、火箭军四大军种装备分类
- **装备详情**: 全景图展示、基础信息卡片、详细介绍、参数对比
- **精选装备**: Hero大图区轮播展示精选装备（每15秒自动切换）
- **搜索功能**: 实时搜索装备名称和介绍

### 🛠️ 管理功能
- **管理员登录**: 基于Supabase Auth的安全认证
- **内容管理**: 添加、编辑、删除装备
- **拖动排序**: 直观的拖拽式列表排序
- **富文本编辑**: TipTap编辑器支持图文混排
- **新闻管理**: 军事要闻轮播内容编辑

### 🎨 用户体验
- **流畅动画**: Framer Motion驱动的平滑过渡效果
- **响应式设计**: 适配桌面和移动设备
- **滚动记忆**: 标签页切换时自动记忆滚动位置
- **加载优化**: 图片懒加载和滚动加载更多

## 🏗️ 技术栈

- **前端框架**: React 18 + Vite
- **路由**: React Router v6
- **状态管理**: Zustand
- **样式**: Tailwind CSS
- **富文本编辑器**: TipTap
- **拖拽**: dnd-kit
- **动画**: Framer Motion
- **后端服务**: Supabase (PostgreSQL + Auth + Storage)

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env`，并填入你的Supabase配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件：

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000

### 4. 构建生产版本

```bash
npm run build
```

## 项目结构

```
src/
├── components/          # 组件
│   ├── layout/          # 布局组件
│   ├── equipment/       # 装备相关组件
│   ├── news/            # 新闻相关组件
│   ├── admin/           # 管理员组件
│   └── common/          # 通用组件
├── pages/               # 页面组件
├── hooks/               # 自定义Hooks
├── services/            # API服务
├── store/               # 状态管理
├── utils/               # 工具函数
└── styles/              # 样式文件
```

## 📦 部署

### Vercel 部署（推荐）

1. Fork本项目到你的GitHub账号
2. 访问 [Vercel](https://vercel.com) 并登录
3. 点击 "Import Project" 导入GitHub仓库
4. 配置环境变量：
   - `VITE_SUPABASE_URL`: 你的Supabase项目URL
   - `VITE_SUPABASE_ANON_KEY`: 你的Supabase匿名密钥
5. 点击 "Deploy" 开始部署

### 腾讯云 COS + CDN 部署（国内访问优化）

适合需要在国内快速访问的场景。

**快速开始：**

```bash
# 1. 安装依赖（包含腾讯云 SDK）
npm install

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填写腾讯云配置

# 3. 一键构建并部署
npm run build:deploy
```

**详细文档：**

查看 [腾讯云部署指南](./docs/DEPLOY_TENCENT.md) 了解完整的配置步骤。

### 手动部署

```bash
# 安装依赖
npm install

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

构建产物将输出到 `dist/` 目录，可部署到任何静态托管服务。

## 🗄️ Supabase配置

### 数据库表结构

项目使用以下Supabase表：

- `equipments`: 装备信息表
- `news`: 军事要闻表
- `site_config`: 网站配置表

详细表结构和SQL脚本请参考：
- [数据库设置指南](./docs/SUPABASE_SETUP.md)
- [RLS权限配置](./docs/SUPABASE_RLS_SETUP.md)
- [认证配置](./docs/SUPABASE_AUTH_SETUP.md)
- [存储配置](./docs/SUPABASE_STORAGE_SETUP.md)

## 📚 文档

- [产品需求文档 (PRD)](./docs/prd/PRD-V1.0.md)
- [开发规划](./docs/development-plan.md)
- [各阶段任务文档](./docs/tasks/)

## 🤝 贡献指南

欢迎贡献代码、报告问题或提出建议！

1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'feat: 添加某个功能'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📝 更新日志

查看 [CHANGELOG.md](./CHANGELOG.md) 了解版本更新历史。

## 👨‍💻 作者

**猫南北** © 2026

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

---

<div align="center">

**如果觉得这个项目有帮助，请给个⭐️Star支持一下！**

Made with ❤️ by 猫南北

</div>
