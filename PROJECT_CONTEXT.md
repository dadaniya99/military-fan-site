# 项目上下文文档 - 给Cursor开发者

> **重要**：在开始任何开发任务前，请先仔细阅读本文档！

---

## 📌 项目概述

**项目名称**：小白军迷科普站

**项目类型**：中国军事装备科普网站

**核心目标**：为军事爱好者（特别是初学者）提供一个系统化的中国军事装备知识平台，展示战斗机、战舰、坦克、导弹等国防装备。

**目标用户**：
- 主要：军事小白和初级军迷
- 次要：管理员（内容管理）

**Slogan**：现在的中国军迷有福了，想当年......

---

## 🎯 项目核心功能

### V1.0 核心功能（当前版本）
1. **装备浏览**：按4个军种（海军/空军/陆军/火箭军）浏览装备列表
2. **装备详情**：查看装备的详细介绍、参数对比、优缺点分析
3. **标签页切换**：在军种之间平滑切换
4. **军事要闻**：轮播展示最新军事动态
5. **占位功能**：AI小助手和留言板（V2.0实现）
6. **管理员功能**：登录、编辑内容、拖动排序、添加/编辑装备

### V2.0 计划功能（未来）
- AI小助手：基于大语言模型的问答
- 留言板：访客留言和管理员回复
- 内容搜索
- 装备分享

---

## 🛠 技术栈

### 前端
- **框架**：React 18 + Vite
- **路由**：React Router v6
- **状态管理**：Zustand
- **样式**：Tailwind CSS
- **拖拽**：dnd-kit
- **富文本编辑器**：Milkdown（管理员编辑装备详情用）
- **动画**：Framer Motion

### 后端
- **数据库**：Supabase (PostgreSQL)
- **文件存储**：Supabase Storage
- **身份验证**：Supabase Auth（邮箱+密码）
- **API请求**：Axios

---

## 📂 项目结构

```
src/
├── components/          # 组件
│   ├── layout/          # 布局组件 ✅ 已完成
│   │   ├── Header.jsx   # 网站标题 + Slogan
│   │   ├── Footer.jsx   # Copyright + 隐藏的登录入口
│   │   └── Sidebar.jsx  # 右侧边栏（AI小助手和留言板占位）
│   ├── equipment/       # 装备相关组件 ✅ 部分完成
│   │   ├── TabNavigation.jsx    # 标签页导航 ✅
│   │   ├── EquipmentList.jsx    # 装备列表 ✅
│   │   ├── EquipmentCard.jsx    # 装备卡片 ✅
│   │   └── EquipmentDetail.jsx  # 装备详情页 ⏳ 下一步
│   ├── news/            # 新闻相关组件 ⏳ 待开发
│   │   ├── NewsTicker.jsx       # 新闻轮播
│   │   └── NewsEditor.jsx       # 新闻编辑器
│   ├── admin/           # 管理员组件 ⏳ 待开发
│   │   ├── LoginModal.jsx       # 登录弹窗
│   │   ├── EquipmentEditor.jsx  # 装备编辑器
│   │   └── SloganEditor.jsx     # Slogan编辑器
│   └── common/          # 通用组件 ⏳ 待开发
│       ├── Button.jsx
│       ├── Input.jsx
│       └── Toast.jsx
├── pages/               # 页面组件
│   ├── Home.jsx         # 首页 ✅
│   └── NotFound.jsx     # 404页面
├── hooks/               # 自定义Hooks ⏳ 待开发
│   ├── useAuth.js
│   ├── useEquipment.js
│   └── useNews.js
├── services/            # API服务 ✅ 部分完成
│   ├── supabase.js      # Supabase客户端 ✅
│   ├── equipmentService.js  ⏳
│   ├── newsService.js   ⏳
│   └── authService.js   ⏳
├── store/               # 状态管理 ⏳ 待开发
│   ├── authStore.js
│   └── equipmentStore.js
├── utils/               # 工具函数 ✅ 已完成
│   ├── constants.js     # 常量（TABS、COLORS、PRESET_FIELDS）
│   └── helpers.js       # 辅助函数
├── styles/              # 样式文件
│   └── index.css        # 全局样式
├── App.jsx              # 根组件 ✅
└── main.jsx             # 入口文件
```

---

## 🎨 设计规范

### 配色方案（已配置在 tailwind.config.js）
```javascript
// 装备名称（统一）
'military-green': '#2F4F4F'  // 深军绿色

// 各军种边框色
'navy-light': '#87CEEB'       // 海军淡蓝
'airforce-light': '#B0E0E6'   // 空军淡蓝
'army-light': '#8FBC8F'       // 陆军浅绿
'rocket-light': '#FFB347'     // 火箭军淡橙

// 各军种指示器色
'navy-primary': '#1E90FF'     // 海军指示器
'airforce-primary': '#00BFFF' // 空军指示器
'army-primary': '#556B2F'     // 陆军指示器
'rocket-primary': '#FF8C00'   // 火箭军指示器
```

### 页面布局
- **主内容区**：70%
- **右侧边栏**：30%
- **右侧边栏内部**：AI小助手在上（50%），留言板在下（50%）

### 动画效果
- **标签页切换**：旧列表渐隐（0.3s），新列表从下方渐显上滑（0.3s）
- **列表项悬停**：图片放大105%，卡片上浮3px，阴影加深（0.2s）
- **滚动加载**：新加载的列表项依次淡入显示（stagger动画）

---

## 📊 当前进度

### ✅ 已完成（阶段0 + 阶段1）
- [x] 项目初始化（React + Vite + Tailwind + Supabase）
- [x] 布局组件（Header、Footer、Sidebar）
- [x] 标签页导航
- [x] 装备列表（从Supabase获取数据，2列网格展示）
- [x] 装备卡片（支持点击跳转、管理员模式拖动手柄）
- [x] 配色方案配置
- [x] 常量定义（TABS、COLORS、PRESET_FIELDS）

### ⏳ 进行中（阶段2）
- [ ] **装备详情页**（US-02）- **当前任务**
  - [ ] 创建 EquipmentDetail 组件
  - [ ] 实现全景图展示
  - [ ] 实现基础信息卡片
  - [ ] 实现详细介绍展示（Markdown渲染）
  - [ ] 实现参数对比卡片
  - [ ] 实现返回列表按钮

### 📋 待开发（阶段3-11）
- [ ] US-03：标签页切换动画和滚动位置记忆
- [ ] US-04：军事要闻轮播
- [ ] US-05/06：侧边栏占位（已完成）
- [ ] US-07：管理员登录
- [ ] US-08：编辑Slogan和新闻
- [ ] US-09：拖动排序装备列表
- [ ] US-10：添加新装备
- [ ] US-11：编辑装备详情
- [ ] 测试和优化

---

## 📖 重要文档

### 必读文档
1. **PRD文档**：`docs/prd/PRD-V1.0.md` - 完整的产品需求文档，包含所有用户故事的详细描述
2. **开发规划**：`docs/development-plan.md` - 开发阶段规划和分工
3. **本文档**：`PROJECT_CONTEXT.md` - 项目上下文（当前文件）

### 如何使用这些文档
- **开始新功能前**：先读PRD中对应的用户故事（US-XX），了解验收标准和业务逻辑
- **不确定实现方式时**：查看开发规划，了解技术实现方案
- **遇到问题时**：先检查PRD中的异常处理部分，看是否有明确的解决方案

---

## 🗄 数据库结构（Supabase）

### equipments 表（装备表）
```sql
CREATE TABLE equipments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,                    -- 装备名称
  tab TEXT NOT NULL,                            -- 所属标签页 (navy/air-force/army/rocket-force)
  summary TEXT,                                 -- 一句话介绍
  order INTEGER,                                -- 显示顺序
  thumbnail_url TEXT,                           -- 缩略图URL
  basic_info JSONB,                             -- 基础信息卡片（字段名+字段值）
  content TEXT,                                 -- 详细介绍（Markdown格式）
  comparison_data JSONB,                        -- 参数对比数据（可选）
  tags TEXT[],                                  -- 标签数组
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### news 表（新闻表）
```sql
CREATE TABLE news (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,                          -- 新闻标题
  url TEXT NOT NULL,                            -- 新闻链接
  source TEXT,                                  -- 来源（央视军事/中国军号/自定义）
  order INTEGER,                                -- 显示顺序
  created_at TIMESTAMP DEFAULT NOW()
);
```

### site_config 表（站点配置表）
```sql
CREATE TABLE site_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,                     -- 配置项名称（如 "slogan"）
  value TEXT,                                   -- 配置项值
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 📝 开发规范

### 代码风格
- **组件命名**：PascalCase（如 `EquipmentCard`）
- **文件命名**：PascalCase（如 `EquipmentCard.jsx`）
- **变量命名**：camelCase（如 `equipmentList`）
- **常量命名**：UPPER_SNAKE_CASE（如 `DEFAULT_TAB`）

### 组件结构
```jsx
/**
 * 组件名称 - 简短描述
 *
 * 功能：
 * 1. 功能点1
 * 2. 功能点2
 *
 * @param {Object} props
 * @param {Type} props.propName - 参数描述
 */
function ComponentName({ prop1, prop2 }) {
  // 1. 状态定义
  const [state, setState] = useState()

  // 2. 副作用
  useEffect(() => {
    // ...
  }, [])

  // 3. 事件处理函数
  const handleClick = () => {
    // ...
  }

  // 4. 渲染
  return (
    <div>...</div>
  )
}

export default ComponentName
```

### 注释规范
- **组件顶部**：必须包含组件描述和功能说明
- **复杂逻辑**：添加注释解释为什么这样做
- **TODO**：使用 `// TODO:` 标记待完成的功能
- **FIXME**：使用 `// FIXME:` 标记需要修复的问题

### 路径别名
- `@/` 指向 `src/` 目录
- 示例：`import { supabase } from '@/services/supabase'`

---

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
复制 `.env.example` 为 `.env`，填入你的Supabase配置：
```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:5173

---

## ⚠️ 开发注意事项

### 1. 始终先读PRD
在实现任何功能前，**必须**先阅读PRD中对应的用户故事，了解：
- 业务逻辑和前置条件
- Happy Path（正常流程）
- 异常处理
- 验收标准（AC）

### 2. 不要过度工程化
- 只实现当前需求的功能，不要提前实现"可能以后需要"的功能
- 保持代码简单，3行相似代码不需要抽取成函数
- 不要添加不必要的抽象层

### 3. 安全第一
- 防止XSS攻击：对用户输入进行过滤和转义
- 防止SQL注入：使用Supabase参数化查询
- 验证用户输入：在前后端都进行验证

### 4. 用户体验
- 加载状态：使用Loading提示
- 错误处理：友好提示用户
- 空数据：显示"管理员正在加速更新"
- 图片懒加载：优化性能

### 5. 性能优化
- 列表滚动加载：避免一次性加载过多数据
- 图片懒加载：使用Intersection Observer
- 代码分割：使用React.lazy和Suspense

---

## 🤝 协作流程

### 任务分配
1. **主管（Claude）**：规划任务、设计架构、Review代码
2. **开发（Cursor）**：实现功能、编写代码、修复Bug

### 沟通方式
- **明确需求**：开始任务前，确保理解PRD和验收标准
- **及时反馈**：遇到问题及时沟通，不要自己猜测
- **代码提交**：完成功能后，提交代码并通知主管Review

---

## 🎯 下一步任务

### 当前任务：阶段2 - US-02 装备详情页

**任务描述**：实现装备详情页，让访客能够查看装备的详细信息

**具体工作**：
1. 创建 `src/components/equipment/EquipmentDetail.jsx`
2. 实现以下功能：
   - 全景图展示
   - 标题区（装备名称 + 标签）
   - 基础信息卡片（立项时间、设计定位等）
   - 详细介绍（Markdown渲染）
   - 参数对比卡片（可选）
   - 返回列表按钮

**技术要点**：
- 使用 `react-router-dom` 的 `useParams` 获取装备ID
- 从Supabase查询装备详情数据
- 使用 `react-markdown` 或类似库渲染Markdown
- 实现响应式布局（桌面端和平板）
- 添加加载状态和错误处理

**参考文档**：
- PRD：`docs/prd/PRD-V1.0.md` - 搜索 "US-02"
- ASCII线框图：PRD第213-252行

**完成后**：通知主管进行代码Review

---

## 📞 联系方式

如果你在开发过程中遇到任何问题，请及时沟通：
- **需求不明确**：查看PRD或询问主管
- **技术难题**：与主管讨论解决方案
- **进度更新**：及时告知主管当前状态

---

**最后更新时间**：2026-01-26
**文档维护者**：Claude Sonnet（项目主管）

---

加油！让我们一起打造一个优秀的军事装备科普平台！🚀
