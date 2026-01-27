# 阶段8任务清单 - US-09 拖动调整列表项顺序

> **目标**：实现装备列表的拖动排序功能，管理员可以通过拖动调整装备显示顺序

**预估时间**：1小时
**优先级**：⭐⭐⭐⭐
**负责人**：Cursor
**审核人**：Claude

---

## 📋 任务背景

### 当前状态
- 装备列表显示拖动手柄（☰）- 已完成
- 拖动手柄使用cursor-move样式
- 但还没有实现拖动功能

### 需要实现的功能
1. 使用@dnd-kit库实现拖动
2. 拖动时其他卡片自动让位
3. 拖动结束后保存新顺序到Supabase
4. 显示"顺序已保存"提示

### 拖动交互设计
- **拖动开始**：按住拖动手柄（☰）
- **拖动中**：卡片跟随鼠标，其他卡片自动调整位置
- **拖动结束**：卡片吸附到目标位置
- **自动保存**：新顺序保存到Supabase

---

## 🎯 核心任务（按顺序完成）

### 任务1：安装@dnd-kit库
**时间**：5分钟

**检查依赖**：
```bash
npm list @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**如果没安装**：
```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**验收标准**：
- [ ] @dnd-kit相关包已安装
- [ ] package.json中包含这些依赖

---

### 任务2：创建拖动排序Hook
**时间**：20分钟

**工作内容**：
1. 创建文件 `src/hooks/useEquipmentDragDrop.js`
2. 实现：
   - 使用@dnd-kit的DndContext和SortableContext
   - onDragEnd事件处理
   - 更新装备的order字段
   - 保存到Supabase

**代码提示**：
```javascript
import { useState } from 'react'
import { supabase } from '@/services/supabase'

/**
 * useEquipmentDragDrop Hook - 拖动排序逻辑
 *
 * @param {Array} equipments - 装备列表
 * @returns {object} 拖动相关的方法和状态
 */
export function useEquipmentDragDrop(equipments, setEquipments) {
  const [activeId, setActiveId] = useState(null)

  // 拖动结束处理
  const handleDragEnd = async (event) => {
    const { active, over } = event
    const { active: activeCard, over: overCard } = active.data.current
    const oldIndex = equipments.findIndex((item) => item.id === activeCard.id)
    const newIndex = equipments.findIndex((item) => item.id === overCard.id)

    if (oldIndex !== newIndex) {
      // 创建新数组
      const newEquipments = [...equipments]
      const [removed] = newEquipments.splice(oldIndex, 1)[0]
      newEquipments.splice(newIndex, 0, removed)

      // 更新order字段（根据新位置重新排序）
      const updatedEquipments = newEquipments.map((item, index) => ({
        ...item,
        order: index + 1,
      }))

      // 更新本地状态
      setEquipments(updatedEquipments)

      // 保存到Supabase（批量更新）
      try {
        await saveOrderToSupabase(updatedEquipments)
        console.log('顺序已保存')
      } catch (error) {
        console.error('保存顺序失败:', error)
      }
    }
  }

  return {
    activeId,
    sensors: useSensors(
      useSensorPointer(),
      useSensorMouse({
        activationConstraint: {
          distance: 10, // 10px移动后才开始拖动
        },
      }),
    ),
  }
}

// 保存order到Supabase
async function saveOrderToSupabase(equipments) {
  const updates = equipments.map((eq) => ({
    id: eq.id,
    order: eq.order,
  }))

  const { error } = await supabase
    .from('equipments')
    .upsert(updates)

  if (error) {
    throw error
  }
}
```

**验收标准**：
- [ ] Hook已创建
- [ ] handleDragEnd逻辑正确
- [ ] 更新本地状态
- [ ] 批量保存order到Supabase

---

### 任务3：重构EquipmentList组件（添加拖动）
**时间**：20分钟

**工作内容**：
1. 修改 `src/components/equipment/EquipmentList.jsx`
2. 实现：
   - 使用DndContext和SortableContext包裹列表
   - 使用SortableContext配置拖动
   - 集成useEquipmentDragDrop hook
   - 拖动手柄使用useDraggable

**代码提示**：
```jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { useEquipmentDragDrop } from '@/hooks/useEquipmentDragDrop'
import EquipmentCard from './EquipmentCard'

function EquipmentList({ tab, searchQuery = '', isAdmin }) {
  const navigate = useNavigate()
  const [equipments, setEquipments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // 获取装备数据
  useEffect(() => {
    async function fetchEquipments() {
      // ... 现有的fetchEquipments逻辑
    }

    fetchEquipments()
  }, [tab, searchQuery])

  // 拖动排序功能
  const { activeId, sensors } = useEquipmentDragDrop(equipments, setEquipments)

  if (!isAdmin || loading || error || equipments.length === 0) {
    // 非管理员或加载中或错误时，显示普通列表（无拖动）
    return (
      <div className="space-y-3">
        {/* ... 现有的渲染逻辑 */}
      </div>
    )
  }

  // 管理员模式：可拖动排序
  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={activeId ? undefined : undefined}
    >
      <SortableContext
        items={equipments}
        strategy={verticalListSortingStrategy}
        modifier={restrictToVerticalAxis}
        itemComparator={(a, b) => a.id === b.id}
      >
        <div className="space-y-3">
          {equipments.map((equipment, index) => (
            <SortableItem
              key={equipment.id}
              id={equipment.id}
              index={index}
            >
              <EquipmentCard
                equipment={equipment}
                onClick={() => navigate(`/equipment/${equipment.id}`)}
                isDragging={activeId === equipment.id}
              />
            </SortableItem>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

// SortableItem组件（内部组件）
function SortableItem({ id, index, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id,
    transition,
    container: () => ({
      transition: 'transform 0.2s ease',
    }),
  })

  const style = {
    transform: CSS.Transform.toString(transform),
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
    >
      {children}
    </div>
  )
}

export default EquipmentList
```

**验收标准**：
- [ ] 管理员模式可拖动
- [ ] 访客模式不可拖动（显示列表但无拖动功能）
- [ ] 拖动时其他卡片自动让位
- [ ] 拖动结束后自动保存

---

### 任务4：优化EquipmentCard组件（可拖动）
**时间**：10分钟

**工作内容**：
1. 修改 `src/components/equipment/EquipmentCard.jsx`
2. 实现：
   - 从props接收isDragging状态
   - 拖动时添加视觉反馈（透明度、阴影）
   - 确保拖动手柄可点击

**代码提示**：
```jsx
function EquipmentCard({ equipment, onClick, isDragging = false }) {
  const { isAdmin } = useAuthStore()
  const { name, summary, thumbnail_url } = equipment

  const cardImage = getCardImage()

  return (
    <div
      onClick={onClick}
      className={`relative rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-200 hover:scale-105 cursor-pointer ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      {/* 管理员模式：拖动手柄 */}
      {isAdmin && (
        <div className="absolute top-2 right-2 text-white/80 hover:text-white z-10 bg-black/30 rounded-full w-8 h-8 flex items-center justify-center backdrop-blur-sm cursor-move">
          ☰
        </div>
      )}

      {/* 背景图 */}
      {cardImage ? (
        <img
          src={cardImage}
          alt={name}
          className="w-full h-40 object-cover"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-40 bg-gray-300 flex items-center justify-center">
          <span className="text-gray-400 text-5xl">🎖️</span>
        </div>
      )}

      {/* 底部渐变蒙层 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
        <h3 className="text-white font-bold text-sm mb-1 line-clamp-1">
          {name}
        </h3>
        <p className="text-white/90 text-xs line-clamp-2">
          {summary || '暂无简介'}
        </p>
      </div>
    </div>
  )
}
```

**验收标准**：
- [ ] 拖动时透明度变化（opacity-50）
- [ ] 拖动手柄不干扰点击跳转
- [ ] 其他卡片自动让位

---

### 任务5：添加顺序保存提示
**时间**：5分钟

**工作内容**：
1. 在useEquipmentDragDrop hook中
2. 保存成功后显示Toast提示

**代码提示**：
```javascript
// 可以创建一个简单的Toast提示
const showOrderSavedToast = () => {
  // 创建一个临时的提示元素
  const toast = document.createElement('div')
  toast.className = 'fixed bottom-4 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg z-50'
  toast.textContent = '✓ 顺序已保存'
  document.body.appendChild(toast)

  setTimeout(() => {
    toast.remove()
  }, 2000)
}

// 在handleDragEnd成功调用
if (success) {
  showOrderSavedToast()
}
```

**或者使用更优雅的方式**：在EquipmentList组件添加状态提示。

**验收标准**：
- [ ] 拖动结束后显示"顺序已保存"提示
- [ ] 2秒后自动消失
- [ ] 不影响用户体验

---

## 📊 拖动交互设计

### 拖动流程
```
1. 管理员登录，看到拖动手柄☰
2. 按住拖动手柄
3. 卡片跟随鼠标移动
4. 其他卡片自动让位
5. 松开鼠标
6. 卡片吸附到新位置
7. 自动保存到Supabase
8. 显示"顺序已保存"提示
```

### 视觉反馈
- **拖动前**：正常显示
- **拖动中**：
  - 被拖动的卡片：透明度50%
  - 其他卡片：向下或向上移动让位
- **拖动后**：卡片吸附到新位置

---

## ⚠️ 开发注意事项

1. **只对管理员模式启用拖动**：
   - 访客模式：显示普通列表，无拖动功能
   - 管理员模式：显示可拖动列表

2. **拖动冲突处理**：
   - 卡片点击跳转和拖动不要冲突
   - 拖动手柄区域（☰）专门用于拖动
   - 卡片其他区域用于点击跳转

3. **性能优化**：
   - 使用requestAnimationFrame优化动画
   - 避免频繁保存到Supabase
   - 考虑防抖或延迟保存

4. **边界情况**：
   - 只有一个装备：不启用拖动
   - 列表为空：不启用拖动
   - 拖动到原位置：不触发保存

---

## 📦 需要安装的依赖

```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**如果缺少TypeScript类型定义**：
```bash
npm install --save-dev @types/@dnd-kit/core
```

---

## 🔄 需要修改的现有文件

1. `src/components/equipment/EquipmentList.jsx` - 添加拖动功能
2. `src/components/equipment/EquipmentCard.jsx` - 优化拖动视觉效果
3. `src/hooks/useEquipmentDragDrop.js` - 创建拖动逻辑

---

## ✅ 最终验收标准

### 功能验收
- [ ] @dnd-kit依赖已安装
- [ ] 管理员模式可以拖动卡片
- [ ] 拖动时其他卡片自动让位
- [ ] 松开鼠标后卡片吸附
- [ ] 新顺序自动保存到Supabase
- [ ] 显示"顺序已保存"提示
- [ ] 访客模式无法拖动

### 代码质量
- [ ] 代码符合项目规范
- [ ] 拖动逻辑正确
- [ ] 无Console错误

### 用户体验
- [ ] 拖动流畅无卡顿
- [ ] 视觉反馈清晰
- [ ] 保存成功提示

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有任务已完成
2. 代码已提交到Git
3. 简短说明实现的功能
4. 通知主管进行验收

**示例**：
```
✅ 阶段8已完成
- 实现了拖动排序功能
- 使用@dnd-kit库
- 管理员模式可以拖动调整顺序
- 自动保存到Supabase
- 显示"顺序已保存"提示
- 代码已提交，请Review
```

---

## 🎯 下一步预告

完成阶段8后，接下来：
- 阶段9：添加新装备（富文本编辑器）
- 阶段10：编辑装备详情

---

**最后更新**：2026-01-26
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪 完成这个阶段后，你就可以自由调整装备顺序了！
