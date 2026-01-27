# 阶段3任务清单 - US-03 标签页切换优化

> **目标**：实现标签页切换动画（fade效果）和滚动位置记忆，提升用户体验

**预估时间**：1小时
**优先级**：⭐⭐⭐⭐
**负责人**：Cursor
**审核人**：Claude

---

## 📋 任务背景

### 改版后的布局变化
- **左侧Hero区（80%）**：精选装备轮播，不受标签页影响
- **右侧列表区（20%）**：显示装备列表，随标签页切换

### 需要实现的功能
1. **标签页切换动画**：fade效果（0.2s），适合小空间
2. **滚动位置记忆**：每个标签页独立记忆滚动位置

---

## 🎯 核心任务（按顺序完成）

### 任务1：创建滚动位置记忆Hook
**时间**：20分钟

**工作内容**：
1. 创建文件 `src/hooks/useScrollPosition.js`
2. 实现：
   - 保存每个标签页的滚动位置
   - 切换标签页时恢复之前的位置
   - 使用sessionStorage或localStorage持久化

**代码提示**：
```javascript
import { useEffect, useRef } from 'react'

/**
 * useScrollPosition Hook - 滚动位置记忆
 *
 * @param {string} key - 标签页的唯一标识（如 'navy', 'air-force'）
 * @returns {object} { containerRef, savePosition, restorePosition }
 */
export function useScrollPosition(key) {
  const containerRef = useRef(null)
  const positions = useRef({})

  // 保存当前滚动位置
  const savePosition = () => {
    if (containerRef.current) {
      positions.current[key] = containerRef.current.scrollTop
    }
  }

  // 恢复滚动位置
  const restorePosition = () => {
    if (containerRef.current && positions.current[key] !== undefined) {
      // 使用setTimeout确保DOM更新后再滚动
      setTimeout(() => {
        containerRef.current.scrollTop = positions.current[key] || 0
      }, 0)
    }
  }

  return {
    containerRef,
    savePosition,
    restorePosition
  }
}
```

**验收标准**：
- [ ] Hook已创建
- [ ] 能够保存和恢复滚动位置
- [ ] 每个标签页独立记忆

---

### 任务2：实现标签页切换动画（AnimatePresence）
**时间**：20分钟

**工作内容**：
1. 修改 `src/components/equipment/EquipmentList.jsx`
2. 实现：
   - 使用framer-motion的AnimatePresence
   - 切换时旧列表fade out（opacity: 1 → 0）
   - 新列表fade in（opacity: 0 → 1）
   - 动画时长0.2s

**代码提示**：
```jsx
import { motion, AnimatePresence } from 'framer-motion'

function EquipmentList({ tab, searchQuery, isAdmin, animationKey }) {
  // ... 现有状态和逻辑

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={animationKey || tab} // 使用animationKey或tab作为key
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="space-y-3"
      >
        {/* 加载中状态 */}
        {loading && (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-500">加载中...</div>
          </div>
        )}

        {/* 错误状态 */}
        {error && (
          <div className="flex justify-center items-center py-12">
            <div className="text-red-500">{error}</div>
          </div>
        )}

        {/* 空数据状态 */}
        {!loading && !error && equipments.length === 0 && (
          <div className="flex justify-center items-center py-12">
            <div className="text-gray-500">管理员正在加速更新</div>
          </div>
        )}

        {/* 正常渲染装备列表 */}
        {!loading && !error && equipments.length > 0 && (
          <div className="space-y-3">
            {equipments.map((equipment) => (
              <EquipmentCard
                key={equipment.id}
                equipment={equipment}
                onClick={() => handleCardClick(equipment.id)}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
```

**验收标准**：
- [ ] 切换标签页有fade效果
- [ ] 动画时长0.2s
- [ ] 过渡平滑，不闪烁

---

### 任务3：集成滚动位置记忆到Home页面
**时间**：15分钟

**工作内容**：
1. 修改 `src/pages/Home.jsx`
2. 实现：
   - 为每个标签页保存滚动位置
   - 切换标签页前保存当前位置
   - 切换到新标签页后恢复该标签页的位置
   - 使用useScrollPosition hook

**代码提示**：
```jsx
import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useScrollPosition } from '@/hooks/useScrollPosition'
// ... 其他import

function HomePage() {
  const location = useLocation()
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)

  // 当前标签页
  const currentTab = getCurrentTab()

  // 滚动位置记忆
  const { containerRef, savePosition, restorePosition } = useScrollPosition(currentTab)

  // 切换标签页前保存位置
  useEffect(() => {
    return () => {
      savePosition()
    }
  }, [currentTab, savePosition])

  // 切换标签页后恢复位置
  useEffect(() => {
    restorePosition()
  }, [currentTab, restorePosition])

  const handleLoginClick = () => {
    setIsLoginModalOpen(true)
    console.log('打开登录弹窗')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <TopBar onLoginClick={handleLoginClick} />

      <div className="flex-1 container mx-auto px-4 py-4">
        <div className="flex gap-4 h-[calc(100vh-80px)]">
          <div className="w-[80%]">
            <HeroSection />
          </div>

          <div className="w-[20%] flex flex-col">
            <div className="mb-3 shrink-0">
              <TabNavigation />
            </div>

            {/* 装备列表（可滚动）- 添加containerRef */}
            <div
              ref={containerRef}
              className="flex-1 overflow-y-auto pr-2"
            >
              <EquipmentList
                tab={currentTab}
                searchQuery={searchQuery}
                animationKey={currentTab} // 传入当前标签页作为动画key
              />
            </div>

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
- [ ] 切换标签页前保存滚动位置
- [ ] 切换回原标签页时恢复位置
- [ ] 每个标签页独立记忆
- [ ] 滚动位置恢复准确

---

### 任务4：优化动画体验
**时间**：5分钟

**工作内容**：
1. 确保动画流畅
2. 调整动画时长和缓动函数

**代码提示**：
```jsx
// EquipmentList.jsx
<motion.div
  key={tab}
  initial={{ opacity: 0 }}
  animate={{ opacity: 1 }}
  exit={{ opacity: 0 }}
  transition={{
    duration: 0.2,
    ease: 'easeInOut' // 使用easeInOut让动画更自然
  }}
  className="space-y-3"
>
```

**验收标准**：
- [ ] 动画流畅，无卡顿
- [ ] 时长0.2s合适
- [ ] 过渡自然

---

## 📊 功能说明

### 滚动位置记忆逻辑
```
1. 用户在海军标签页滚动到位置500px
2. 切换到空军标签页
3. 空军标签页从位置0开始（或上次的位置）
4. 切换回海军标签页
5. 海军标签页自动滚动到500px位置
```

### 标签页切换动画
```
海军标签页 → 空军标签页
1. 海军列表：opacity 1 → 0 (0.2s)
2. 空军列表：opacity 0 → 1 (0.2s)
3. Hero区不受影响
```

---

## 🎨 视觉效果预期

**标签页切换动画**：
- 旧列表：渐隐消失（0.2s）
- 新列表：渐显出现（0.2s）
- Hero区：保持不变

**滚动位置记忆**：
- 每个标签页独立记忆
- 切换回来时恢复原位置
- 用户感觉非常自然

---

## ⚠️ 开发注意事项

1. **AnimatePresence要求**：
   - 父组件不能为null（需要包裹一个div）
   - key必须变化才能触发动画

2. **滚动位置恢复时机**：
   - 使用setTimeout确保DOM更新后再滚动
   - 或者在useEffect中恢复

3. **position存储**：
   - 使用useRef存储内存中的位置
   - 可选：使用localStorage持久化到本地存储

4. **动画模式**：
   - 使用mode="wait"确保旧动画完成再显示新动画

---

## ✅ 最终验收标准

### 功能验收
- [ ] 切换标签页有fade动画（0.2s）
- [ ] 动画流畅，不影响性能
- [ ] 每个标签页独立记忆滚动位置
- [ ] 切换回原标签页时位置正确
- [ ] Hero区不受标签页切换影响

### 代码质量
- [ ] 代码符合项目规范
- [ ] Hook可复用
- [ ] 无Console错误

### 用户体验
- [ ] 动画自然，不突兀
- [ ] 滚动位置恢复准确
- [ ] 切换标签页流畅

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有任务已完成
2. 代码已提交到Git
3. 简短说明实现的功能
4. 通知主管进行验收

**示例**：
```
✅ 阶段3已完成
- 实现了标签页切换fade动画（0.2s）
- 实现了滚动位置记忆功能
- 动画流畅，体验良好
- 代码已提交，请Review
```

---

**最后更新**：2026-01-26
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪 完成这个阶段后，所有访客功能就完善了！
