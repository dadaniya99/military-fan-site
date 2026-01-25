# 阶段1开发任务清单 - 给 Cursor 的开发指令

> **重要提示：请按照顺序逐个完成以下任务，每次只执行一个任务！**
>
> **完成一个任务后，暂停并等待 Claude（技术主管）的 Review！**

---

## 📋 总览

**阶段1目标**：实现基础布局 + US-01 装备列表展示

**任务数量**：6个
**预估总时间**：1-1.5小时

**执行顺序**：任务1 → 任务2 → 任务3 → 任务4 → 任务5 → 任务6

---

## 任务1：创建 Header 组件

### 文件路径
`src/components/layout/Header.jsx`

### 使用 Cursor 生成代码

**在 Cursor 中操作**：
1. 确保项目已在 Cursor 中打开
2. 使用快捷键 **Cmd+K** (Mac) 或 **Ctrl+K** (Windows)
3. 输入以下提示词：

```
创建一个Header组件，文件路径：src/components/layout/Header.jsx

要求：
1. 显示网站标题"小白军迷科普站"
   - 使用 Tailwind CSS 类：text-4xl font-bold text-military-green text-center py-4
   - text-military-green 是自定义颜色，已在 tailwind.config.js 中定义

2. 显示Slogan
   - 从 Supabase 的 site_config 表读取（key='slogan'）
   - 使用 src/services/supabase.js 中的 supabase 客户端
   - 使用 React 的 useEffect hook 在组件加载时获取数据
   - 如果加载失败或没有数据，显示默认值："现在的中国军迷有福了，想当年......"
   - Slogan 样式：text-center text-gray-600 mb-4

3. 使用函数组件 + React Hooks
4. 使用 Tailwind CSS 进行样式设计
5. 代码要简洁、易读、有注释
```

**预期结果**：
- Cursor 生成 `src/components/layout/Header.jsx` 文件
- 组件正常工作，能在浏览器中看到标题和 Slogan

---

## 任务2：创建 Footer 组件

### 文件路径
`src/components/layout/Footer.jsx`

### 使用 Cursor 生成代码

**在 Cursor 中操作**：
1. 使用 **Cmd+K**，输入以下提示词：

```
创建一个Footer组件，文件路径：src/components/layout/Footer.jsx

要求：
1. 在页面底部显示 copyright 文字："© 猫南北 2026"
   - 样式：text-center text-gray-500 text-xs py-4

2. 点击交互：
   - 鼠标悬停时：文字颜色变为 text-military-green，鼠标指针变为 cursor-pointer
   - 点击时：触发 onLoginClick 回调函数（作为 prop 传入）
   - 这是隐藏的管理员登录入口

3. 使用函数组件
4. 使用 Tailwind CSS
5. 添加注释说明这是登录入口
```

**预期结果**：
- Cursor 生成 `src/components/layout/Footer.jsx` 文件
- 点击 copyright 文字时触发回调

---

## 任务3：创建 TabNavigation 组件

### 文件路径
`src/components/equipment/TabNavigation.jsx`

### 使用 Cursor 生成代码

**在 Cursor 中操作**：
1. 使用 **Cmd+K**，输入以下提示词：

```
创建一个标签页导航组件，文件路径：src/components/equipment/TabNavigation.jsx

要求：
1. 导入常量：
   import { TABS } from '@/utils/constants'

2. 显示4个标签页：海军、空军、陆军、火箭军
   - 使用 TABS 数组渲染
   - 每个标签显示：button 样式，px-6 py-2

3. 选中状态指示器：
   - 底部显示 2px 粗的线条
   - 颜色根据标签页类型变化：
     * 海军:border-b-2 border-navy-primary
     * 空军:border-b-2 border-airforce-primary
     * 陆军:border-b-2 border-army-primary
     * 火箭军:border-b-2 border-rocket-primary

4. 路由集成：
   - 使用 React Router 的 useNavigate 和 useLocation
   - 从 URL 获取当前选中的标签页（pathname）
   - 点击标签页时：navigate 到对应路径（/navy, /air-force, /army, /rocket-force）

5. 未选中标签页的样式：
   - 文字颜色：text-gray-600
   - 无底部边框

6. 选中标签页的样式：
   - 文字颜色：根据标签类型（使用对应的 primary 颜色）
   - 有底部边框（对应颜色）

7. 使用函数组件 + Hooks
8. 使用 Tailwind CSS
```

**预期结果**：
- Cursor 生成 `src/components/equipment/TabNavigation.jsx` 文件
- 标签页可以点击切换，URL 发生变化
- 选中状态正确显示

---

## 任务4：创建 EquipmentCard 组件

### 文件路径
`src/components/equipment/EquipmentCard.jsx`

### 使用 Cursor 生成代码

**在 Cursor 中操作**：
1. 使用 **Cmd+K**，输入以下提示词：

```
创建一个装备卡片组件，文件路径：src/components/equipment/EquipmentCard.jsx

Props 接口：
- equipment: 对象，包含 { id, name, summary, thumbnail_url, tags }
- onClick: 函数，点击卡片时触发
- isAdmin: 布尔值，是否为管理员模式（可选，默认 false）

要求：
1. 布局结构：
   - 使用 div 容器，bg-white border rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-all duration-200
   - 鼠标悬停效果：scale-105 -translate-y-1

2. 缩略图：
   - 如果有 thumbnail_url：显示图片（img 标签，w-full h-40 object-cover）
   - 如果没有 thumbnail_url：显示占位 div（w-full h-40 bg-gray-200）

3. 内容区域：
   - 装备名称：text-military-green font-bold text-lg mb-1（truncate 单行省略）
   - 一句话介绍：text-gray-600 text-sm mb-2（line-clamp-2，最多2行）
   - 标签：flex flex-wrap gap-1
     * 如果有 tags：显示每个标签为 badge 样式（bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full）
     * 如果没有 tags：不显示标签区域

4. 管理员模式（isAdmin=true 时）：
   - 右上角显示拖动手柄（☰ emoji 或图标）

5. 点击交互：
   - 整个卡片可点击（onClick）
   - 鼠标指针：cursor-pointer

6. 使用函数组件
7. 使用 Tailwind CSS
8. 添加必要的 props 验证（使用 propTypes 或 TypeScript）
```

**预期结果**：
- Cursor 生成 `src/components/equipment/EquipmentCard.jsx` 文件
- 卡片显示正确，悬停有动画效果

---

## 任务5：创建 EquipmentList 组件

### 文件路径
`src/components/equipment/EquipmentList.jsx`

### 使用 Cursor 生成代码

**在 Cursor 中操作**：
1. 使用 **Cmd+K**，输入以下提示词：

```
创建一个装备列表组件，文件路径：src/components/equipment/EquipmentList.jsx

Props 接口：
- tab: 字符串，当前标签页类型（'navy' | 'air-force' | 'army' | 'rocket-force'）
- isAdmin: 布尔值，是否为管理员模式

要求：
1. 数据获取：
   - 使用 supabase 客户端从 equipments 表查询数据
   - 查询条件：where('tab', 'eq', tab)
   - 排序：order('order', { ascending: true })
   - 使用 useEffect 和 useState 管理数据和加载状态

2. 布局：
   - 使用 grid 布局：grid grid-cols-1 md:grid-cols-2 gap-4
   - 响应式设计：小屏幕单列，中屏幕及以上双列

3. 渲染：
   - 使用 EquipmentCard 组件渲染每个装备
   - 传递 props：equipment, onClick, isAdmin

4. 加载状态：
   - 数据加载中：显示 "加载中..." 或 loading spinner
   - 数据加载失败：显示错误提示 "加载失败，请刷新重试"
   - 数据为空：显示 "管理员正在加速更新"

5. 点击交互：
   - 点击卡片：使用 React Router 的 navigate 跳转到详情页（/equipment/:id）

6. 管理员功能（预留，后续实现）：
   - 暂时不需要实现拖动排序
   -isAdmin prop 用于未来扩展

7. 使用函数组件 + Hooks
8. 使用 Tailwind CSS
9. 导入 EquipmentCard 组件：import EquipmentCard from './EquipmentCard'
```

**预期结果**：
- Cursor 生成 `src/components/equipment/EquipmentList.jsx` 文件
- 能正确从 Supabase 获取并显示装备数据

---

## 任务6：创建 Sidebar 组件

### 文件路径
`src/components/layout/Sidebar.jsx`

### 使用 Cursor 生成代码

**在 Cursor 中操作**：
1. 使用 **Cmd+K**，输入以下提示词：

```
创建一个右侧边栏组件，文件路径：src/components/layout/Sidebar.jsx

要求：
1. 布局结构：
   - 使用 div 容器，固定宽度（md:w-[30%]）
   - 使用 flex flex-col，分为上下两部分

2. 上半部分 - AI小助手占位：
   - 占 50% 高度
   - 标题："【AI小助手】 🚧"
   - 内容：emoji 🤖 + "功能开发中..."（换行）+ "敬请期待！"
   - 样式：bg-blue-50 border border-gray-200 rounded-lg p-5 mb-4
   - 文字颜色：text-gray-600

3. 下半部分 - 留言板占位：
   - 占 50% 高度（剩余空间）
   - 标题："【留言板】 🚧"
   - 内容：emoji 💬 + "功能开发中..."（换行）+ "敬请期待！"
   - 样式：bg-blue-50 border border-gray-200 rounded-lg p-5
   - 文字颜色：text-gray-600

4. 整体样式：
   - 右侧边栏固定，可以添加自定义类名
   - 使用 flex-1 确保占满剩余空间

5. 使用函数组件
6. 使用 Tailwind CSS
7. 添加注释说明这是 V1.0 占位组件
```

**预期结果**：
- Cursor 生成 `src/components/layout/Sidebar.jsx` 文件
- 右侧边栏正确显示两个占位区域

---

## 📝 任务完成后

### ✅ 所有6个任务完成后

1. **告诉 Claude（技术主管）**
   - 说"所有任务完成了"
   - Claude 会 Review 代码
   - Claude 会创建新的 Git commit

2. **测试功能**
   - 在浏览器中访问 http://localhost:3001
   - 检查是否能看到：
     * 标题和 Slogan
     * 底部 copyright
     * 标签页导航
     * 装备列表（从 Supabase 加载的示例数据）
     * 右侧边栏的占位区域

3. **遇到问题**
   - 随时告诉 Claude
   - 描述错误信息或问题
   - Claude 会帮你解决

---

## 🎯 执行原则

1. **每次只执行一个任务**
2. **完成一个后暂停，等待 Review**
3. **不要跳过任务顺序**
4. **遇到问题立即告诉 Claude**

---

**现在开始执行任务1：创建 Header 组件！** 🚀
