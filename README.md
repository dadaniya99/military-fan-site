# 小白军迷科普站

中国军事装备科普网站，展示中国先进战斗机、战舰、坦克、导弹等国防装备。

## 技术栈

- **前端**: React 18 + Vite
- **路由**: React Router v6
- **状态管理**: Zustand
- **样式**: Tailwind CSS
- **富文本编辑器**: Milkdown
- **拖拽**: dnd-kit
- **后端**: Supabase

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

## 开发文档

- [PRD文档](./docs/prd/PRD-V1.0.md)
- [开发规划](./docs/development-plan.md)

## 许可证

© 猫南北 2026
