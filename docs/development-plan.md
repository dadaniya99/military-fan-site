# 小白军迷科普站 - 开发规划

## 技术栈确认

基于PRD中的需求，我们使用以下技术栈：

- **前端框架**: React 18 + Vite
- **路由**: React Router v6
- **状态管理**: Zustand（轻量级，适合中小项目）
- **UI组件库**: Tailwind CSS（快速样式开发）
- **富文本编辑器**: Milkdown（所见即所得 + Markdown）
- **拖拽库**: dnd-kit（现代化，性能好）
- **数据请求**: Axios
- **数据库**: Supabase（PostgreSQL）
- **文件存储**: Supabase Storage
- **身份验证**: Supabase Auth
- **部署**: Vercel（推荐）或 Netlify

---

## 项目目录结构

```
小白军迷科普站/
├── docs/                      # 文档
│   ├── prd/                   # PRD文档
│   │   └── PRD-V1.0.md
│   └── development-plan.md    # 本文件
├── public/                    # 静态资源
│   └── favicon.ico
├── src/                       # 源代码
│   ├── components/            # 公共组件
│   │   ├── layout/            # 布局组件
│   │   │   ├── Header.jsx     # 页头
│   │   │   ├── Footer.jsx     # 页脚
│   │   │   └── Sidebar.jsx    # 右侧边栏
│   │   ├── equipment/         # 装备相关组件
│   │   │   ├── EquipmentList.jsx      # 装备列表
│   │   │   ├── EquipmentCard.jsx      # 装备卡片
│   │   │   ├── EquipmentDetail.jsx    # 装备详情页
│   │   │   └── TabNavigation.jsx      # 标签页导航
│   │   ├── news/               # 新闻相关组件
│   │   │   ├── NewsTicker.jsx         # 新闻轮播
│   │   │   └── NewsEditor.jsx         # 新闻编辑器
│   │   ├── admin/              # 管理员组件
│   │   │   ├── LoginModal.jsx         # 登录弹窗
│   │   │   ├── EquipmentEditor.jsx    # 装备编辑器
│   │   │   └── SloganEditor.jsx       # Slogan编辑器
│   │   └── common/             # 通用组件
│   │       ├── Button.jsx
│   │       ├── Input.jsx
│   │       └── Toast.jsx
│   ├── pages/                  # 页面组件
│   │   ├── Home.jsx            # 首页
│   │   ├── Admin.jsx           # 管理员页面
│   │   └── NotFound.jsx        # 404页面
│   ├── hooks/                  # 自定义Hooks
│   │   ├── useAuth.js          # 认证Hook
│   │   ├── useEquipment.js     # 装备数据Hook
│   │   └── useNews.js          # 新闻数据Hook
│   ├── services/               # API服务
│   │   ├── supabase.js         # Supabase客户端
│   │   ├── equipmentService.js # 装备API
│   │   ├── newsService.js      # 新闻API
│   │   └── authService.js      # 认证API
│   ├── store/                  # 状态管理
│   │   ├── authStore.js        # 认证状态
│   │   └── equipmentStore.js   # 装备状态
│   ├── utils/                  # 工具函数
│   │   ├── constants.js        # 常量（配色方案等）
│   │   └── helpers.js          # 辅助函数
│   ├── styles/                 # 样式文件
│   │   └── index.css           # 全局样式
│   ├── App.jsx                 # 根组件
│   └── main.jsx                # 入口文件
├── .env.example                # 环境变量示例
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

---

## 开发阶段规划

### 🎯 阶段0：项目初始化（我来做）

**任务**:
1. 创建项目基础结构
2. 安装核心依赖
3. 配置Tailwind CSS
4. 配置React Router
5. 配置Supabase客户端

**分工**:
- ✅ **我（Claude）**: 创建所有文件夹、安装依赖、配置文件
- ⏸️ **Cursor**: 暂时不需要

---

### 🎯 阶段1：基础布局 + US-01装备列表展示（配合）

**任务**:
1. 创建布局组件（Header、Footer、Sidebar）
2. 实现标签页导航
3. 实现装备列表组件
4. 实现装备卡片组件
5. 连接Supabase获取数据
6. 实现滚动加载

**分工**:
- ✅ **我（Claude）**:
  - 设计组件结构和数据流
  - 创建Supabase表结构（equipments表）
  - 实现数据获取逻辑（useEquipment Hook）
  - 实现页面路由配置
  - Review代码

- ✅ **Cursor**:
  - 生成组件代码（Header、Footer、Sidebar、TabNavigation等）
  - 生成Tailwind样式代码
  - 实现装备列表和卡片组件

---

### 🎯 阶段2：US-02装备详情页（配合）

**任务**:
1. 创建装备详情页组件
2. 实现全景图展示
3. 实现基础信息卡片
4. 实现详细介绍展示（Markdown渲染）
5. 实现参数对比卡片

**分工**:
- ✅ **我（Claude）**:
  - 设计详情页布局
  - 规划数据流（从列表点击到详情展示）
  - 实现Markdown渲染逻辑
  - 设计参数对比卡片组件结构

- ✅ **Cursor**:
  - 生成EquipmentDetail组件代码
  - 生成基础信息卡片组件
  - 生成参数对比卡片组件

---

### 🎯 阶段3：US-03标签页切换（配合）

**任务**:
1. 实现标签页切换逻辑
2. 实现URL路由变化
3. 实现滚动位置记忆
4. 实现切换动画

**分工**:
- ✅ **我（Claude）**:
  - 规划路由结构（/navy、/air-force等）
  - 实现滚动位置记忆逻辑
  - 设计动画效果

- ✅ **Cursor**:
  - 实现标签页切换逻辑
  - 实现动画代码（CSS过渡）

---

### 🎯 阶段4：US-04军事要闻轮播（配合）

**任务**:
1. 创建新闻轮播组件
2. 创建Supabase news表
3. 实现纵向轮播逻辑
4. 实现鼠标悬停暂停
5. 实现点击跳转

**分工**:
- ✅ **我（Claude）**:
  - 创建Supabase news表结构
  - 实现新闻数据获取逻辑
  - 设计轮播动画时序

- ✅ **Cursor**:
  - 生成NewsTicker组件代码
  - 实现轮播动画和交互

---

### 🎯 阶段5：US-05/06侧边栏占位（简单，Cursor做）

**任务**:
1. 创建AI小助手占位组件
2. 创建留言板占位组件
3. 集成到右侧边栏

**分工**:
- ✅ **Cursor**: 独立完成这两个简单组件

---

### 🎯 阶段6：US-07管理员登录（配合）

**任务**:
1. 创建登录模态框组件
2. 配置Supabase Auth
3. 实现登录逻辑
4. 实现登录状态管理
5. 实现退出登录

**分工**:
- ✅ **我（Claude）**:
  - 配置Supabase Auth
  - 实现认证状态管理（authStore + useAuth Hook）
  - 设计登录流程和错误处理

- ✅ **Cursor**:
  - 生成LoginModal组件代码
  - 实现表单验证逻辑

---

### 🎯 阶段7：US-08编辑Slogan和新闻（配合）

**任务**:
1. 实现Slogan内联编辑
2. 实现新闻管理界面（列表、添加、编辑、删除）
3. 实现新闻拖动排序

**分工**:
- ✅ **我（Claude）**:
  - 创建site_config表（存储Slogan）
  - 实现内联编辑逻辑
  - 规划新闻CRUD操作流程

- ✅ **Cursor**:
  - 生成SloganEditor组件
  - 生成NewsEditor组件
  - 实现拖动排序逻辑

---

### 🎯 阶段8：US-09拖动排序装备列表（配合）

**任务**:
1. 配置dnd-kit库
2. 实现装备列表拖动
3. 实现拖动后保存到Supabase

**分工**:
- ✅ **我（Claude）**:
  - 规划拖动逻辑和数据流
  - 实现拖动后的数据更新逻辑
  - 设计拖动视觉反馈

- ✅ **Cursor**:
  - 集成dnd-kit到EquipmentList组件
  - 实现拖动手柄和拖动逻辑

---

### 🎯 阶段9：US-10添加装备（配合，复杂）

**任务**:
1. 创建装备编辑器页面（所见即所得）
2. 集成Milkdown富文本编辑器
3. 实现图片上传（Supabase Storage）
4. 实现基础信息卡片编辑（预设字段池）
5. 实现表单验证
6. 保存到Supabase

**分工**:
- ✅ **我（Claude）**:
  - 配置Supabase Storage（存储图片）
  - 设计编辑器页面布局
  - 规划数据提交流程
  - 设计表单验证逻辑
  - 设计预设字段池数据结构

- ✅ **Cursor**:
  - 生成EquipmentEditor页面代码
  - 集成Milkdown编辑器
  - 实现图片上传组件
  - 实现基础信息卡片表单
  - 实现表单验证

---

### 🎯 阶段10：US-11编辑装备（配合）

**任务**:
1. 复用US-10的编辑器组件
2. 实现编辑/预览模式切换
3. 预填充现有数据
4. 实现保存提示和未保存提醒

**分工**:
- ✅ **我（Claude）**:
  - 规划编辑/预览模式切换逻辑
  - 实现未保存修改检测

- ✅ **Cursor**:
  - 复用EquipmentEditor组件
  - 实现模式切换UI

---

### 🎯 阶段11：测试和优化（配合）

**任务**:
1. 功能测试
2. 响应式测试
3. 性能优化
4. Bug修复

**分工**:
- ✅ **我（Claude）**: 发现问题、分析原因、提供解决方案
- ✅ **Cursor**: 实现修复代码

---

## 开发优先级和时间估算

| 阶段 | 任务 | 优先级 | 预估时间 | 主要负责人 |
|------|------|--------|----------|------------|
| 0 | 项目初始化 | ⭐⭐⭐⭐⭐ | 30分钟 | Claude |
| 1 | 基础布局 + US-01 | ⭐⭐⭐⭐⭐ | 2-3小时 | 配合 |
| 2 | US-02装备详情页 | ⭐⭐⭐⭐ | 2小时 | 配合 |
| 3 | US-03标签页切换 | ⭐⭐⭐⭐ | 1小时 | 配合 |
| 4 | US-04军事要闻 | ⭐⭐⭐ | 1.5小时 | 配合 |
| 5 | US-05/06侧边栏 | ⭐⭐ | 30分钟 | Cursor |
| 6 | US-07管理员登录 | ⭐⭐⭐⭐ | 1.5小时 | 配合 |
| 7 | US-08编辑Slogan/新闻 | ⭐⭐⭐ | 1.5小时 | 配合 |
| 8 | US-09拖动排序 | ⭐⭐⭐ | 1小时 | 配合 |
| 9 | US-10添加装备 | ⭐⭐⭐⭐ | 3-4小时 | 配合 |
| 10 | US-11编辑装备 | ⭐⭐⭐ | 1-2小时 | 配合 |
| 11 | 测试和优化 | ⭐⭐⭐⭐ | 2-3小时 | 配合 |

**总计预估**: 约 18-24 小时

---

## 如何开始？

### 第一步：让我初始化项目（现在就可以开始）

我会帮你：
1. 创建项目文件夹结构
2. 初始化Git仓库
3. 创建package.json和配置文件
4. 配置Tailwind CSS
5. 配置React Router

### 第二步：配置Supabase

你需要：
1. 注册Supabase账号
2. 创建新项目
3. 创建数据库表（我会给你SQL脚本）
4. 获取API密钥

### 第三步：开始开发

我们按照上述阶段，逐步实现功能。

---

**准备好了吗？让我们从阶段0开始！**
