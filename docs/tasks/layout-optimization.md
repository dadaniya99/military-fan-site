# 首页布局优化任务清单

> **目标**：优化布局比例，让右侧列表区域能显示更多卡片，用户知道可以滚动

**预估时间**：30-45分钟
**优先级**：⭐⭐⭐⭐⭐
**负责人**：Cursor
**审核人**：Claude

---

## 📋 优化目标

### 当前问题
- 右侧只显示1-2个卡片，用户不知道可以滚动
- 顶栏占用空间太大
- 搜索框占用右侧空间

### 优化后效果
- 顶栏更窄（40px）
- 搜索框移到顶栏中间
- 左侧Hero区更大（80%）
- 右侧列表区能显示3-4个卡片
- 标签页改成文字样式，字体更小
- 整体更紧凑、更现代

---

## 🎯 核心任务（按顺序完成）

### 任务1：优化顶栏（TopBar组件）
**时间**：15分钟

**工作内容**：
1. 修改 `src/components/layout/TopBar.jsx`
2. 改造：
   - 高度从64px减到40px（h-16 → h-10）
   - 标题字体从2xl减到xl（或lg）
   - 中间添加搜索框
   - 右侧保留copyright

**代码提示**：
```jsx
function TopBar({ onLoginClick, searchQuery, onSearch }) {
  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 h-10 flex items-center justify-between gap-4">
        {/* 左侧：标题 */}
        <h1 className="text-lg font-bold text-military-green shrink-0">
          小白军迷科普站
        </h1>

        {/* 中间：搜索框 */}
        <div className="flex-1 max-w-md mx-4">
          <SearchBar onSearch={onSearch} value={searchQuery} />
        </div>

        {/* 右侧：copyright */}
        <button
          onClick={onLoginClick}
          className="text-xs text-gray-500 hover:text-military-green transition-colors cursor-pointer shrink-0"
        >
          © 猫南北 2026
        </button>
      </div>
    </header>
  )
}
```

**验收标准**：
- [ ] 顶栏高度40px
- [ ] 标题字体较小但清晰
- [ ] 搜索框在中间，占据剩余空间
- [ ] Copyright在右侧

---

### 任务2：优化搜索框组件（适配顶栏）
**时间**：10分钟

**工作内容**：
1. 修改 `src/components/common/SearchBar.jsx`
2. 改造：
   - 添加value参数（支持受控组件）
   - 减小输入框高度（py-3 → py-1.5或py-2）
   - 减小字体大小
   - 图标和清空按钮也相应缩小

**代码提示**：
```jsx
function SearchBar({ onSearch, value }) {
  const [query, setQuery] = useState(value || '')

  const debouncedQuery = useDebounce(query, 300)
  useEffect(() => {
    onSearch(debouncedQuery)
  }, [debouncedQuery, onSearch])

  const handleClear = () => {
    setQuery('')
  }

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
        🔍
      </span>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="搜索装备..."
        className="w-full pl-9 pr-8 py-1.5 bg-gray-100 border-0 rounded-md focus:ring-2 focus:ring-military-green focus:bg-white transition-all outline-none text-sm"
      />
      {query && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors text-sm"
          aria-label="清空搜索"
        >
          ✕
        </button>
      )}
    </div>
  )
}
```

**验收标准**：
- [ ] 搜索框适配顶栏高度
- [ ] 输入框和图标字体较小
- [ ] 支持受控组件（value参数）

---

### 任务3：优化Home页面布局比例
**时间**：10分钟

**工作内容**：
1. 修改 `src/pages/Home.jsx`
2. 改造：
   - 左侧Hero区从70%增加到80%
   - 右侧列表区从30%减少到20%
   - 调整容器高度计算（考虑新的顶栏高度）
   - 去掉右侧的搜索框（已移到顶栏）

**代码提示**：
```jsx
function HomePage() {
  // ... 现有代码

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 顶栏（包含搜索框） */}
      <TopBar
        onLoginClick={handleLoginClick}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />

      {/* 主内容区域：左右分栏 */}
      <div className="flex-1 container mx-auto px-4 py-6">
        <div className="flex gap-6 h-[calc(100vh-88px)]"> {/* 40px顶栏 + 48px padding */}
          {/* 左侧：Hero大图区 (80%) */}
          <div className="w-[80%]">
            <HeroSection />
          </div>

          {/* 右侧：内容区 (20%) */}
          <div className="w-[20%] flex flex-col">
            {/* 标签页导航 */}
            <div className="mb-3 shrink-0">
              <TabNavigation />
            </div>

            {/* 装备列表（可滚动） */}
            <div className="flex-1 overflow-y-auto pr-2">
              <EquipmentList tab={currentTab} searchQuery={searchQuery} />
            </div>

            {/* 占位按钮 */}
            <div className="mt-3 shrink-0">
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
- [ ] 左侧80%，右侧20%
- [ ] 高度计算正确（40px顶栏）
- [ ] 右侧去掉搜索框
- [ ] 标签页和按钮区域使用shrink-0，不占用滚动空间

---

### 任务4：优化标签页导航（文字样式）
**时间**：10分钟

**工作内容**：
1. 修改 `src/components/equipment/TabNavigation.jsx`
2. 改造：
   - 去掉按钮样式（背景、阴影）
   - 改成纯文字样式
   - 减小字体大小（text-sm或text-xs）
   - 选中状态：文字颜色变深军绿色 + 下划线或加粗
   - 未选中状态：灰色文字
   - 间距更紧凑

**代码提示**：
```jsx
function TabNavigation() {
  // ... 现有逻辑

  return (
    <nav className="flex justify-center gap-3">
      {TABS.map((tab) => {
        const isActive = currentTab === tab.id
        return (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab)}
            className={`text-xs font-medium transition-colors whitespace-nowrap ${
              isActive
                ? 'text-military-green font-bold'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="mr-0.5">{tab.icon}</span>
            {tab.name}
          </button>
        )
      })}
    </nav>
  )
}
```

**验收标准**：
- [ ] 标签页是纯文字样式（无背景）
- [ ] 字体较小（text-xs）
- [ ] 选中：深军绿色 + 加粗
- [ ] 未选中：灰色
- [ ] 图标和文字间距小（mr-0.5）
- [ ] 间距紧凑（gap-3）

---

### 任务5：优化装备卡片高度
**时间**：5分钟

**工作内容**：
1. 修改 `src/components/equipment/EquipmentCard.jsx`
2. 改造：
   - 卡片高度从240px减到160px（h-60 → h-40）
   - 渐变蒙层区域相应减小
   - 文字大小也相应减小

**代码提示**：
```jsx
function EquipmentCard({ equipment, onClick, isAdmin = false }) {
  return (
    <div
      onClick={onClick}
      className="relative rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-200 hover:scale-105 cursor-pointer"
    >
      {/* 背景图 */}
      {thumbnail_url ? (
        <img
          src={thumbnail_url}
          alt={name}
          className="w-full h-40 object-cover"  // h-60 → h-40
          loading="lazy"
        />
      ) : (
        <div className="w-full h-40 bg-gray-300 flex items-center justify-center">
          <span className="text-gray-400 text-5xl">🎖️</span>
        </div>
      )}

      {/* 底部渐变蒙层 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
        {/* 装备名称 */}
        <h3 className="text-white font-bold text-sm mb-1 line-clamp-1">
          {name}
        </h3>
        {/* 一句话介绍 */}
        <p className="text-white/90 text-xs line-clamp-2">
          {summary || '暂无简介'}
        </p>
      </div>
    </div>
  )
}
```

**验收标准**：
- [ ] 卡片高度160px（h-40）
- [ ] 图片高度160px
- [ ] 文字大小相应减小（text-sm + text-xs）
- [ ] 渐变蒙层padding减小（p-3）

---

### 任务6：优化占位按钮大小
**时间**：5分钟

**工作内容**：
1. 修改 `src/components/common/PlaceholderButtons.jsx`
2. 改造：
   - 减小padding
   - 减小emoji和文字大小
   - 让占位按钮占用更少空间

**代码提示**：
```jsx
function PlaceholderButtons() {
  return (
    <div className="grid grid-cols-2 gap-2">
      {/* AI小助手占位按钮 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 text-center hover:bg-blue-100 transition-colors cursor-pointer">
        <div className="text-lg mb-1">🤖</div>
        <div className="font-medium text-gray-700 text-xs">AI小助手</div>
        <div className="text-[10px] text-gray-400">开发中</div>
      </div>

      {/* 留言板占位按钮 */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 text-center hover:bg-blue-100 transition-colors cursor-pointer">
        <div className="text-lg mb-1">💬</div>
        <div className="font-medium text-gray-700 text-xs">留言板</div>
        <div className="text-[10px] text-gray-400">开发中</div>
      </div>
    </div>
  )
}
```

**验收标准**：
- [ ] padding减小（p-4 → p-2）
- [ ] emoji减小（text-2xl → text-lg）
- [ ] 文字减小（text-sm → text-xs）
- [ ] 提示文字简化
- [ ] 按钮间距减小（gap-4 → gap-2）

---

### 任务7：调整间距
**时间**：5分钟

**工作内容**：
1. 修改 `src/pages/Home.jsx`
2. 调整：
   - 顶部间距减小（py-6 → py-4）
   - 左右间距减小（gap-6 → gap-4）
   - 列表项间距减小（space-y-4 → space-y-3）

**代码提示**：
```jsx
// Home.jsx
<div className="flex-1 container mx-auto px-4 py-4">
  <div className="flex gap-4 h-[calc(100vh-80px)]">
    {/* ... */}
  </div>
</div>

// EquipmentList.jsx
<div className="space-y-3">
  {equipments.map((equipment) => (
    <EquipmentCard ... />
  ))}
</div>
```

**验收标准**：
- [ ] 整体更紧凑
- [ ] 右侧列表区域能显示3-4个卡片

---

## 📊 优化前后对比

| 项目 | 优化前 | 优化后 |
|------|--------|--------|
| 顶栏高度 | 64px (h-16) | 40px (h-10) |
| 标题字体 | text-2xl | text-lg |
| 左侧Hero区 | 70% | 80% |
| 右侧列表区 | 30% | 20% |
| 卡片高度 | 240px (h-60) | 160px (h-40) |
| 标签页样式 | 按钮样式 | 纯文字 |
| 标签页字体 | 默认 | text-xs |
| 右侧显示卡片数 | 1-2个 | 3-4个 |
| 搜索框位置 | 右侧顶部 | 顶栏中间 |

---

## 🎨 视觉效果预期

```
┌────────────────────────────────────────────────────────────────┐
│  小白军迷科普站  🔍[搜索...]  © 猫南北 2026   │ ← 40px高顶栏
├────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────┐  ┌────────────────┐ │
│  │                                       │  │ 🚢 海军 ✈️ 空军 │ │ ← 标签页（紧凑）
│  │   [福建舰全景大图]                    │  ├────────────────┤ │
│  │                                       │  │                │ │
│  │  福建舰                                │  │ ┌────────────┐ │ │
│  │  中国第三艘...                        │  │ │[辽宁舰图]  │ │ │ ← 卡片1
│  │                                       │  │ │辽宁舰      │ │ │
│  │  [查看详情 →]                         │  │ └────────────┘ │ │
│  │                                       │  │                │ │
│  │  ← 轮播切换 →                         │  │ ┌────────────┐ │ │ ← 卡片2
│  └────────────────────────────────────────┘  │ │[山东舰图]  │ │ │
│     (左侧80%)                              │  │ │山东舰      │ │ │
│                                            │  │ └────────────┘ │ │
│                                            │  │                │ │
│                                            │  │ ┌────────────┐ │ │ ← 卡片3
│                                            │  │ │[歼-15图]  │ │ │
│                                            │  │ └────────────┘ │ │
│                                            │  │                │ │
│                                            │  │ ┌────────────┐ │ │ ← 卡片4（部分）
│                                            │  │ │[歼-35图]  │ │ │    暗示可滚动
│                                            │  └────────────┘ │ │
│                                            │   (右侧20%)      │ │
│                                            ├────────────────┤ │
│                                            │ 🤖 AI  |  💬 留 │ │
│                                            └────────────────┘ │
└────────────────────────────────────────────────────────────────┘
```

---

## ✅ 最终验收标准

### 功能验收
- [ ] 顶栏高度40px，搜索框在中间
- [ ] 左侧80%，右侧20%
- [ ] 标签页是纯文字样式，字体较小
- [ ] 右侧列表能显示3-4个卡片
- [ ] 卡片点击跳转正常
- [ ] 搜索功能正常
- [ ] 轮播功能正常

### 视觉验收
- [ ] 整体更紧凑、更现代
- [ ] 右侧滚动区域明显
- [ ] 文字清晰可读
- [ ] 间距合理

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有优化已完成
2. 代码已提交到Git
3. 简短说明优化效果
4. 通知主管进行验收

**示例**：
```
✅ 首页布局优化已完成
- 顶栏40px，搜索框移到中间
- 左侧80%，右侧20%
- 标签页改成文字样式
- 卡片高度160px，右侧显示4个
- 整体更紧凑
- 代码已提交，请验收
```

---

**最后更新**：2026-01-26
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪 这次优化会让用户体验更好！
