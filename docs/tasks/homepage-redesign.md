# 首页布局改版任务清单

> **目标**：将首页从"左内容+右固定边栏"的过时布局，改造成"左Hero大图区+右内容区"的现代布局

**预估时间**：4-5小时
**优先级**：⭐⭐⭐⭐⭐（核心改造）
**负责人**：Cursor
**审核人**：Claude

---

## 📋 任务清单

### ✅ 前置条件
- [x] 阶段2已完成（装备详情页功能正常）
- [x] PRD文档已更新（US-01和US-04）
- [x] 已阅读新的布局设计要求

---

### 🎯 核心任务（按顺序完成）

#### 任务1：创建顶栏组件（TopBar）
**时间**：30分钟

**工作内容**：
1. 创建文件 `src/components/layout/TopBar.jsx`
2. 实现：
   - 左侧：网站标题"小白军迷科普站"（深军绿色，text-military-green）
   - 右侧：© 猫南北 2026（可点击，触发登录弹窗）
   - 固定在页面顶部（sticky top-0）
   - 白色背景，底部边框

**代码提示**：
```jsx
function TopBar({ onLoginClick }) {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-military-green">
          小白军迷科普站
        </h1>
        <button
          onClick={onLoginClick}
          className="text-xs text-gray-500 hover:text-military-green transition-colors cursor-pointer"
        >
          © 猫南北 2026
        </button>
      </div>
    </header>
  )
}
```

**验收标准**：
- [ ] 组件已创建
- [ ] 左侧标题显示正确（深军绿色）
- [ ] 右侧copyright可点击
- [ ] 固定在页面顶部

---

#### 任务2：创建Hero大图区组件
**时间**：1.5小时

**工作内容**：
1. 创建文件 `src/components/layout/HeroSection.jsx`
2. 实现：
   - 显示精选装备的大图
   - 底部叠加渐变蒙层（黑色渐变）
   - 蒙层上显示：装备名称 + 一句话介绍
   - "查看详情"按钮（点击跳转到详情页）
   - 左右切换箭头（手动切换）
   - 自动轮播（每15秒切换）
   - 默认显示福建舰（equipment_id或name="福建舰"）

**代码提示**：
```jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/services/supabase'

// 精选装备ID列表（可以手动配置）
const FEATURED_EQUIPMENT_IDS = [
  '福建舰的ID',
  '歼-20的ID',
  // ... 更多精选装备
]

function HeroSection() {
  const navigate = useNavigate()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [equipment, setEquipment] = useState(null)
  const [loading, setLoading] = useState(true)

  // 获取当前精选装备数据
  useEffect(() => {
    async function fetchEquipment() {
      const id = FEATURED_EQUIPMENT_IDS[currentIndex]
      const { data } = await supabase
        .from('equipments')
        .select('*')
        .eq('id', id)
        .single()
      setEquipment(data)
    }
    fetchEquipment()
  }, [currentIndex])

  // 自动轮播
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % FEATURED_EQUIPMENT_IDS.length)
    }, 15000) // 15秒
    return () => clearInterval(timer)
  }, [])

  // 手动切换
  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + FEATURED_EQUIPMENT_IDS.length) % FEATURED_EQUIPMENT_IDS.length)
  }

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % FEATURED_EQUIPMENT_IDS.length)
  }

  // 跳转详情页
  const handleViewDetail = () => {
    navigate(`/equipment/${equipment?.id}`)
  }

  if (!equipment) return <div className="h-full bg-gray-200 animate-pulse" />

  return (
    <div className="relative h-full rounded-l-lg overflow-hidden shadow-lg">
      {/* 大图 */}
      <img
        src={equipment.thumbnail_url}
        alt={equipment.name}
        className="w-full h-full object-cover"
      />

      {/* 渐变蒙层 */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

      {/* 内容叠加 */}
      <div className="absolute bottom-0 left-0 right-0 p-8">
        <h2 className="text-white text-4xl font-bold mb-3">
          {equipment.name}
        </h2>
        <p className="text-white/90 text-lg mb-6">
          {equipment.summary}
        </p>
        <button
          onClick={handleViewDetail}
          className="px-6 py-3 bg-military-green text-white rounded-lg hover:opacity-90 transition-opacity"
        >
          查看详情 →
        </button>
      </div>

      {/* 左右切换箭头 */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors"
      >
        ←
      </button>
      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors"
      >
        →
      </button>
    </div>
  )
}
```

**验收标准**：
- [ ] 大图正常显示
- [ ] 渐变蒙层效果正确
- [ ] 文字清晰可读（白色文字）
- [ ] 点击按钮跳转到详情页
- [ ] 左右箭头可以手动切换
- [ ] 自动轮播（15秒）
- [ ] 默认显示福建舰

---

#### 任务3：创建搜索框组件
**时间**：45分钟

**工作内容**：
1. 创建文件 `src/components/common/SearchBar.jsx`
2. 实现：
   - 搜索输入框（带搜索图标）
   - 实时搜索（防抖300ms）
   - 搜索装备名称和一句话介绍字段
   - 清空搜索框恢复显示所有装备

**代码提示**：
```jsx
import { useState, useEffect } from 'react'
import { useDebounce } from '@/hooks/useDebounce' // 需要创建这个hook

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')

  // 防抖处理
  const debouncedQuery = useDebounce(query, 300)

  useEffect(() => {
    onSearch(debouncedQuery)
  }, [debouncedQuery, onSearch])

  return (
    <div className="relative">
      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
        🔍
      </span>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索装备..."
        className="w-full pl-12 pr-4 py-3 bg-gray-100 border-0 rounded-lg focus:ring-2 focus:ring-military-green focus:bg-white transition-all"
      />
    </div>
  )
}
```

**需要创建的Hook** (`src/hooks/useDebounce.js`):
```jsx
import { useEffect, useState } from 'react'

export function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
```

**验收标准**：
- [ ] 搜索框样式正确（带图标）
- [ ] 输入时实时搜索（防抖300ms）
- [ ] 搜索装备名称和介绍字段
- [ ] 清空搜索框恢复所有装备

---

#### 任务4：重构装备卡片组件（叠加文字样式）
**时间**：1小时

**工作内容**：
1. 修改 `src/components/equipment/EquipmentCard.jsx`
2. 改造：
   - 卡片就是一张图片
   - 底部叠加渐变蒙层
   - 蒙层上显示装备名称和一句话介绍
   - 点击整个卡片跳转详情页
   - 保持悬停效果（放大、阴影）

**代码提示**：
```jsx
function EquipmentCard({ equipment, onClick }) {
  return (
    <div
      onClick={onClick}
      className="relative rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-200 hover:scale-105 cursor-pointer"
    >
      {/* 背景图 */}
      <img
        src={equipment.thumbnail_url}
        alt={equipment.name}
        className="w-full h-48 object-cover"
        loading="lazy"
      />

      {/* 底部渐变蒙层 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
        {/* 装备名称 */}
        <h3 className="text-white font-bold text-lg mb-1">
          {equipment.name}
        </h3>
        {/* 一句话介绍 */}
        <p className="text-white/90 text-sm line-clamp-2">
          {equipment.summary}
        </p>
      </div>
    </div>
  )
}
```

**验收标准**：
- [ ] 卡片是图片+叠加文字
- [ ] 渐变蒙层效果正确
- [ ] 文字清晰可读（白色）
- [ ] 点击跳转详情页
- [ ] 悬停效果保留

---

#### 任务5：重构装备列表组件（单列纵向）
**时间**：30分钟

**工作内容**：
1. 修改 `src/components/equipment/EquipmentList.jsx`
2. 改造：
   - 改成单列布局（去掉grid）
   - 支持搜索过滤
   - 保持滚动加载
   - 卡片垂直排列

**代码提示**：
```jsx
function EquipmentList({ tab, searchQuery }) {
  const [equipments, setEquipments] = useState([])

  useEffect(() => {
    async function fetchEquipments() {
      let query = supabase
        .from('equipments')
        .select('*')
        .eq('tab', tab)
        .order('order', { ascending: true })

      // 如果有搜索关键词，添加过滤
      if (searchQuery && searchQuery.length >= 2) {
        query = query.or(`name.ilike.%${searchQuery}%,summary.ilike.%${searchQuery}%`)
      }

      const { data } = await query
      setEquipments(data || [])
    }
    fetchEquipments()
  }, [tab, searchQuery])

  return (
    <div className="space-y-4">
      {equipments.map((equipment) => (
        <EquipmentCard
          key={equipment.id}
          equipment={equipment}
          onClick={() => handleCardClick(equipment.id)}
        />
      ))}
    </div>
  )
}
```

**验收标准**：
- [ ] 单列布局
- [ ] 支持搜索过滤
- [ ] 卡片垂直排列
- [ ] 滚动加载正常

---

#### 任务6：创建占位按钮组件
**时间**：20分钟

**工作内容**：
1. 创建文件 `src/components/common/PlaceholderButtons.jsx`
2. 实现：
   - AI小助手占位按钮
   - 留言板占位按钮
   - 横向排列，固定在右侧底部

**代码提示**：
```jsx
function PlaceholderButtons() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
        <div className="text-2xl mb-2">🤖</div>
        <div className="font-medium text-gray-700">AI小助手</div>
        <div className="text-xs text-gray-400 mt-1">功能开发中...</div>
      </div>
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
        <div className="text-2xl mb-2">💬</div>
        <div className="font-medium text-gray-700">留言板</div>
        <div className="text-xs text-gray-400 mt-1">功能开发中...</div>
      </div>
    </div>
  )
}
```

**验收标准**：
- [ ] 两个占位按钮显示正确
- [ ] 横向排列
- [ ] 样式美观

---

#### 任务7：重构Home页面（左右分栏布局）
**时间**：1小时

**工作内容**：
1. 修改 `src/pages/Home.jsx`
2. 改造：
   - 顶栏：TopBar组件
   - 主内容区：左右分栏（70%:30%）
   - 左侧：HeroSection组件
   - 右侧：搜索框 + 标签页导航 + 装备列表 + 占位按钮
   - 去掉原有的Header和Sidebar组件

**代码提示**：
```jsx
function HomePage() {
  const location = useLocation()
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)

  const currentTab = getCurrentTab()

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶栏 */}
      <TopBar onLoginClick={() => setIsLoginModalOpen(true)} />

      {/* 主内容区域：左右分栏 */}
      <div className="flex-1 container mx-auto px-4 py-6">
        <div className="flex gap-6 h-[calc(100vh-120px)]">
          {/* 左侧：Hero大图区 (70%) */}
          <div className="w-[70%]">
            <HeroSection />
          </div>

          {/* 右侧：内容区 (30%) */}
          <div className="w-[30%] flex flex-col">
            {/* 搜索框 */}
            <div className="mb-4">
              <SearchBar onSearch={setSearchQuery} />
            </div>

            {/* 标签页导航 */}
            <div className="mb-4">
              <TabNavigation />
            </div>

            {/* 装备列表 */}
            <div className="flex-1 overflow-y-auto">
              <EquipmentList tab={currentTab} searchQuery={searchQuery} />
            </div>

            {/* 占位按钮 */}
            <div className="mt-4">
              <PlaceholderButtons />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

**验收标准**：
- [ ] 左右分栏布局（70%:30%）
- [ ] 顶栏显示正确
- [ ] 左侧Hero区正常
- [ ] 右侧搜索框、标签页、列表、按钮正常
- [ ] 高度适配（不出现双重滚动条）

---

#### 任务8：优化标签页导航样式
**时间**：30分钟

**工作内容**：
1. 修改 `src/components/equipment/TabNavigation.jsx`
2. 改造：
   - 改成横向4个按钮
   - 添加emoji图标（🚢🈳✈️🎖️🚀）
   - 选中状态用军种主题色高亮
   - 右侧30%宽度适配

**代码提示**：
```jsx
function TabNavigation() {
  // ... 现有逻辑

  return (
    <nav className="flex justify-center gap-2">
      {TABS.map((tab) => {
        const isActive = currentTab === tab.id
        return (
          <button
            key={tab.id}
            className={`flex-1 py-2 px-3 rounded-lg font-medium transition-all ${
              isActive
                ? 'bg-military-green text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            onClick={() => handleTabClick(tab)}
          >
            <span className="mr-1">{tab.icon}</span>
            {tab.name}
          </button>
        )
      })}
    </nav>
  )
}
```

**需要更新constants.js**：
```javascript
export const TABS = [
  { id: 'navy', name: '海军', path: '/navy', color: 'navy', icon: '🚢' },
  { id: 'air-force', name: '空军', path: '/air-force', color: 'airforce', icon: '✈️' },
  { id: 'army', name: '陆军', path: '/army', color: 'army', icon: '🎖️' },
  { id: 'rocket-force', name: '火箭军', path: '/rocket-force', color: 'rocket', icon: '🚀' },
]
```

**验收标准**：
- [ ] 横向4个按钮
- [ ] emoji图标显示
- [ ] 选中状态高亮
- [ ] 宽度适配30%区域

---

#### 任务9：测试和优化
**时间**：1小时

**工作内容**：
1. 功能测试
2. 响应式测试
3. 性能优化
4. Bug修复

**测试清单**：
- [ ] 顶栏显示正常，点击copyright可登录
- [ ] Hero区轮播正常（15秒切换）
- [ ] Hero区手动切换正常
- [ ] 点击Hero区按钮跳转详情页
- [ ] 搜索框实时搜索（防抖）
- [ ] 搜索无结果显示提示
- [ ] 标签页切换正常
- [ ] 装备列表单列显示
- [ ] 卡片叠加文字正确
- [ ] 点击卡片跳转详情页
- [ ] 占位按钮显示正常
- [ ] 桌面端布局正常
- [ ] 平板端布局正常
- [ ] 移动端布局正常（可选）

**性能优化**：
- [ ] 图片懒加载
- [ ] 防抖优化（搜索）
- [ ] 轮播性能优化
- [ ] 无Console错误

**验收标准**：
- [ ] 所有测试用例通过
- [ ] 无明显性能问题
- [ ] 代码符合规范

---

## 📦 需要创建的新文件

1. `src/components/layout/TopBar.jsx` - 顶栏组件
2. `src/components/layout/HeroSection.jsx` - Hero大图区组件
3. `src/components/common/SearchBar.jsx` - 搜索框组件
4. `src/components/common/PlaceholderButtons.jsx` - 占位按钮组件
5. `src/hooks/useDebounce.js` - 防抖Hook

## 🔄 需要修改的现有文件

1. `src/pages/Home.jsx` - 主页面重构
2. `src/components/equipment/EquipmentCard.jsx` - 卡片样式改造
3. `src/components/equipment/EquipmentList.jsx` - 列表布局改造
4. `src/components/equipment/TabNavigation.jsx` - 导航样式改造
5. `src/utils/constants.js` - 添加emoji图标

---

## 🎨 设计规范参考

### 顶栏
- 高度：64px
- 背景：白色，底部边框
- 标题：深军绿色（text-military-green）
- Copyright：灰色（text-gray-500），hover变深军绿色

### Hero区（左侧70%）
- 大图：覆盖整个区域
- 渐变蒙层：from-black/80 via-black/40 to-transparent
- 文字：白色，标题4xl，介绍lg
- 按钮：深军绿色背景，白色文字
- 箭头：半透明白色背景（bg-white/20），hover变bg-white/30

### 右侧内容区（30%）
- 搜索框：灰色背景（bg-gray-100），focus时白色+ring
- 标签页：横向4个，选中深军绿色背景
- 卡片：图片240px高，渐变蒙层叠加
- 占位按钮：蓝色背景（bg-blue-50），边框

### 动画
- 卡片悬停：scale-105 + shadow-xl（0.2s）
- 轮播：fade效果（0.5s）
- 标签切换：现有动画保持

---

## ⚠️ 开发注意事项

1. **Hero区默认显示福建舰**：如果数据库没有，需要先添加
2. **精选装备列表**：可以先硬编码几个装备ID，后续改成动态获取
3. **搜索功能**：至少输入2个字符才触发搜索
4. **高度适配**：注意容器高度，避免双重滚动条
5. **响应式**：移动端可以隐藏Hero区，只显示右侧内容

---

## ✅ 最终验收标准

### 功能验收
- [ ] 所有组件正常工作
- [ ] Hero区轮播正常
- [ ] 搜索功能正常
- [ ] 标签页切换正常
- [ ] 卡片点击跳转正常
- [ ] 占位按钮显示正常

### 代码质量
- [ ] 代码符合项目规范
- [ ] 无Console错误或警告
- [ ] 代码可读性好

### 用户体验
- [ ] 页面加载速度 < 2秒
- [ ] 动画流畅
- [ ] 响应式布局适配良好
- [ ] 视觉效果现代美观

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有任务已完成
2. 代码已提交到Git
3. 简短说明实现的功能和遇到的问题
4. 通知主管进行代码Review

**示例**：
```
✅ 首页布局改版已完成
- 实现了左Hero大图区+右内容区的布局
- Hero区自动轮播（15秒）
- 搜索功能正常（防抖）
- 装备列表单列卡片+叠加文字
- 所有测试用例通过
- 代码已提交，请Review
```

---

**最后更新**：2026-01-26
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪 这次改造会让网站焕然一新！🚀
