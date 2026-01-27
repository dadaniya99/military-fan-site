# 阶段2任务清单 - US-02 装备详情页

> **目标**：实现装备详情页，让访客能够查看装备的详细信息

**预估时间**：2-3小时
**优先级**：⭐⭐⭐⭐⭐（核心功能）
**负责人**：Cursor
**审核人**：Claude

---

## 📋 任务清单

### ✅ 前置条件
- [x] 阶段1已完成（装备列表可以正常显示）
- [x] Supabase数据库已创建（equipments表）
- [x] 已阅读PRD中的US-02用户故事

---

### 🎯 核心任务（按顺序完成）

#### 任务1：创建基础组件结构
**时间**：15分钟

**工作内容**：
1. 创建文件 `src/components/equipment/EquipmentDetail.jsx`
2. 实现基础组件框架
3. 添加路由配置（App.jsx中添加详情页路由）

**代码提示**：
```jsx
// 基础结构
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '@/services/supabase'
import ReactMarkdown from 'react-markdown'

function EquipmentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [equipment, setEquipment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // TODO: 获取装备数据

  // TODO: 渲染详情页
}

export default EquipmentDetail
```

**验收标准**：
- [ ] 组件文件已创建
- [ ] 路由已配置 `/equipment/:id`
- [ ] 从装备列表点击可以跳转到详情页

---

#### 任务2：实现数据获取逻辑
**时间**：20分钟

**工作内容**：
1. 使用 `useEffect` 从Supabase获取装备详情数据
2. 查询字段：`id`, `name`, `summary`, `thumbnail_url`, `basic_info`, `content`, `comparison_data`, `tags`
3. 处理加载状态
4. 处理错误状态（数据不存在或查询失败）

**SQL查询参考**：
```javascript
const { data, error } = await supabase
  .from('equipments')
  .select('*')
  .eq('id', id)
  .single()
```

**验收标准**：
- [ ] 页面加载时自动获取数据
- [ ] 加载中显示"加载中..."
- [ ] 加载失败显示"加载失败，请重试"
- [ ] 数据不存在显示"装备不存在"

---

#### 任务3：实现全景图展示
**时间**：15分钟

**工作内容**：
1. 在详情页顶部展示装备全景图（使用 `thumbnail_url`）
2. 图片样式：宽度100%，高度自适应，圆角
3. 图片加载失败时显示占位图（🎖️ emoji）

**代码提示**：
```jsx
<div className="w-full rounded-lg overflow-hidden">
  {equipment?.thumbnail_url ? (
    <img
      src={equipment.thumbnail_url}
      alt={equipment?.name}
      className="w-full h-auto"
    />
  ) : (
    <div className="w-full h-64 bg-gray-200 flex items-center justify-center">
      <span className="text-6xl">🎖️</span>
    </div>
  )}
</div>
```

**验收标准**：
- [ ] 全景图正常显示
- [ ] 图片加载失败时显示占位图
- [ ] 图片响应式（移动端和桌面端都正常）

---

#### 任务4：实现标题区（装备名称 + 标签）
**时间**：10分钟

**工作内容**：
1. 显示装备名称（使用深军绿色 `text-military-green`）
2. 显示一句话介绍（summary）
3. 显示标签数组（tags）

**代码提示**：
```jsx
<h1 className="text-3xl font-bold text-military-green mb-2">
  {equipment?.name}
</h1>
<p className="text-gray-600 mb-4">{equipment?.summary}</p>
<div className="flex flex-wrap gap-2">
  {equipment?.tags?.map((tag, index) => (
    <span key={index} className="bg-gray-100 px-3 py-1 rounded-full text-sm">
      {tag}
    </span>
  ))}
</div>
```

**验收标准**：
- [ ] 装备名称显示正确，颜色为深军绿色
- [ ] 一句话介绍正常显示
- [ ] 标签以圆角徽章形式展示

---

#### 任务5：实现基础信息卡片
**时间**：30分钟

**工作内容**：
1. 从 `basic_info` JSONB字段读取基础信息
2. 以卡片形式展示（键值对列表）
3. 使用图标或emoji增强视觉效果
4. 处理空数据（不显示该字段）

**数据结构**：
```javascript
// basic_info 示例
{
  "立项时间": "2007年",
  "设计定位": "第五代隐身重型战斗机",
  "首次试飞": "2011年1月11日",
  "正式入列": "2017年"
}
```

**代码提示**：
```jsx
<div className="bg-gray-50 rounded-lg p-6 mb-6">
  <h2 className="text-xl font-bold mb-4">📋 基础信息</h2>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {Object.entries(equipment?.basic_info || {}).map(([key, value]) => (
      <div key={key} className="flex">
        <span className="font-medium w-32 text-gray-700">{key}:</span>
        <span className="text-gray-600">{value}</span>
      </div>
    ))}
  </div>
</div>
```

**验收标准**：
- [ ] 基础信息以卡片形式展示
- [ ] 字段为空时不显示
- [ ] 响应式布局（桌面端2列，移动端1列）

---

#### 任务6：实现详细介绍（Markdown渲染）
**时间**：30分钟

**工作内容**：
1. 安装 `react-markdown` 库：`npm install react-markdown`
2. 从 `content` 字段读取Markdown内容
3. 使用 `react-markdown` 渲染
4. 自定义样式（标题、列表、引用等）

**代码提示**：
```jsx
import ReactMarkdown from 'react-markdown'

<div className="prose max-w-none mb-6">
  <h2 className="text-xl font-bold mb-4">📖 详细介绍</h2>
  <ReactMarkdown>{equipment?.content || '暂无详细介绍'}</ReactMarkdown>
</div>
```

**样式配置**（可选）：
- 安装 Tailwind Typography插件：`npm install @tailwindcss/typography`
- 在 `tailwind.config.js` 中添加插件

**验收标准**：
- [ ] Markdown内容正常渲染
- [ ] 标题、列表、引用等样式美观
- [ ] 支持图片、链接等Markdown语法
- [ ] 内容为空时显示"暂无详细介绍"

---

#### 任务7：实现参数对比卡片（可选）
**时间**：30分钟

**优先级**：⭐⭐⭐（可选功能，有时间再做）

**工作内容**：
1. 从 `comparison_data` JSONB字段读取参数对比数据
2. 展示本装备与对比装备的参数对比
3. 使用表格或卡片形式展示
4. 高亮优势参数（✅ emoji）

**数据结构**：
```javascript
// comparison_data 示例
{
  "target": "F-22猛禽",
  "params": [
    { "name": "最大速度", "our": "2.0马赫", "their": "2.25马赫" },
    { "name": "最大航程", "our": "5500km", "their": "3000km", "advantage": "our" }
  ]
}
```

**代码提示**：
```jsx
{equipment?.comparison_data && (
  <div className="bg-blue-50 rounded-lg p-6 mb-6">
    <h2 className="text-xl font-bold mb-4">⚔️ 参数对比</h2>
    <p className="text-gray-600 mb-4">
      {equipment?.name} vs {equipment?.comparison_data?.target}
    </p>
    <div className="space-y-3">
      {equipment?.comparison_data?.params?.map((param, index) => (
        <div key={index} className="flex items-center justify-between">
          <span className="font-medium">{param.name}:</span>
          <span>
            {param.our} vs {param.their}
            {param.advantage === 'our' && ' ✅'}
          </span>
        </div>
      ))}
    </div>
  </div>
)}
```

**验收标准**：
- [ ] 参数对比数据正常展示
- [ ] 对比目标显示清晰
- [ ] 优势参数有视觉标识
- [ ] 数据为空时不显示该卡片

---

#### 任务8：实现返回列表按钮
**时间**：10分钟

**工作内容**：
1. 在详情页顶部（固定）添加返回按钮
2. 点击后返回上一个标签页
3. 按钮样式：左侧，深色背景

**代码提示**：
```jsx
<div className="sticky top-0 bg-white border-b z-10 px-4 py-3 mb-6">
  <button
    onClick={() => navigate(-1)}
    className="flex items-center text-gray-700 hover:text-military-green"
  >
    <span className="mr-2">←</span>
    返回列表
  </button>
</div>
```

**验收标准**：
- [ ] 返回按钮固定在顶部
- [ ] 点击后正确返回列表页
- [ ] 按钮样式美观

---

#### 任务9：添加动画和交互优化
**时间**：20分钟

**工作内容**：
1. 详情页从右侧滑入（0.3s）
2. 列表项依次淡入（stagger动画）
3. 图片懒加载优化
4. 悬停效果优化

**代码提示**：
```jsx
// 使用 Framer Motion
import { motion } from 'framer-motion'

<motion.div
  initial={{ opacity: 0, x: 20 }}
  animate={{ opacity: 1, x: 0 }}
  transition={{ duration: 0.3 }}
>
  {/* 详情页内容 */}
</motion.div>
```

**验收标准**：
- [ ] 详情页切换有平滑动画
- [ ] 动画不影响性能
- [ ] 移动端动画流畅

---

#### 任务10：测试和修复
**时间**：30分钟

**工作内容**：
1. 功能测试（正常流程）
2. 错误处理测试（数据不存在、加载失败）
3. 响应式测试（桌面端、平板、手机）
4. 性能测试（加载速度）
5. 修复发现的Bug

**测试清单**：
- [ ] 从列表点击可以进入详情页
- [ ] 装备ID不存在时显示错误提示
- [ ] 网络断开时显示友好提示
- [ ] 桌面端布局正常
- [ ] 移动端布局正常
- [ ] 图片加载慢时有占位
- [ ] 返回按钮功能正常
- [ ] 所有数据字段都正确显示

**验收标准**：
- [ ] 所有测试用例通过
- [ ] 无Console错误
- [ ] 无明显性能问题

---

## 📦 需要安装的依赖

```bash
npm install react-markdown
npm install @tailwindcss/typography  # 可选，用于美化Markdown样式
npm install framer-motion            # 已安装，用于动画
```

---

## 🎨 参考设计

### ASCII线框图（来自PRD）
```
┌────────────────────────────────────────────────────────────────────────────────────┐
│  ← 返回列表                              小白军迷科普站                │
│  ↑固定在顶部，不跟随滚动                           深军绿色 #2F4F4F          │
└────────────────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────────────┐
│                                                                                │
│  ┌─────────────────────────────────────────────────────────────────────────┐    │
│  │  ┌─────────────────────────────────────────────────────────────────┐    │    │
│  │  │              [全景图 - 歼-20战斗机整体外观]                       │    │    │
│  └─────────────────────────────────────────────────────────────────┘    │    │
│                                                                          │    │
│  ┌───────────────────────────────────────────────────────────────────┐  │    │
│  │  歼-20                                                      │  │    │  │    │
│  │  中国第五代隐身战斗机                     │  │    │  │    │
│  │  [ 隐身战机 ] [ 第五代 ] [ 空军 ]                                │  │    │  │    │
│  └───────────────────────────────────────────────────────────────────┘  │    │
│                                                                          │    │
│  ┌───────────────────────────────────────────────────────────────────┐  │    │
│  │  📋 基础信息                                                      │  │    │  │    │
│  │  立项时间: 2007年  设计定位: 第五代隐身重型战斗机                  │  │    │  │    │
│  │  首次试飞: 2011年1月11日  正式入列: 2017年                        │  │    │  │    │
│  └───────────────────────────────────────────────────────────────────┘  │    │
│                                                                          │    │
│  ┌───────────────────────────────────────────────────────────────────┐  │    │
│  │  📖 详细介绍（图文夹杂）                                          │  │    │  │    │
│  │  歼-20（代号：威龙）是中国成都飞机工业集团...                     │  │    │  │    │
│  │  [歼-20试飞图片]                                                  │  │    │  │    │
│  │  歼-20采用了单座、双发、全动双垂尾...                             │  │    │  │    │
│  │                                                                  │  │    │  │    │
│  │  ⚔️ 参数对比                                                     │  │    │  │    │
│  │  歼-20 vs F-22"猛禽"                                              │  │    │  │    │
│  │  最大速度: 2.0马赫 vs 2.25马赫                                   │  │    │  │    │
│  │  最大航程: 5500km vs 3000km ✅                                   │  │    │  │    │
│  │                                                                  │  │    │  │    │
│  └───────────────────────────────────────────────────────────────────┘  │    │
│                                                                          │    │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔗 相关文档

- **PRD用户故事**：`docs/prd/PRD-V1.0.md` - 第184-253行（US-02）
- **项目上下文**：`PROJECT_CONTEXT.md`
- **开发规划**：`docs/development-plan.md` - 第127-148行

---

## ✅ 最终验收标准

### 功能验收
- [ ] 装备详情页所有功能正常工作
- [ ] 所有数据字段正确显示
- [ ] 加载、错误、空数据状态处理完善
- [ ] 返回列表功能正常

### 代码质量
- [ ] 代码符合项目规范（组件结构、注释）
- [ ] 无Console错误或警告
- [ ] 代码可读性好，命名清晰

### 用户体验
- [ ] 页面加载速度 < 2秒
- [ ] 动画流畅，不影响性能
- [ ] 响应式布局适配良好（桌面端和移动端）
- [ ] 错误提示友好

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有任务已完成
2. 代码已提交到Git
3. 简短说明实现的功能和遇到的问题
4. 通知主管进行代码Review

**示例**：
```
✅ 阶段2已完成
- 实现了装备详情页的所有核心功能
- 参数对比卡片已实现
- 已通过所有测试用例
- 代码已提交，请Review
```

---

**最后更新**：2026-01-26
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪
