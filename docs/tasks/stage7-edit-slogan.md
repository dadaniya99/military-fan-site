# 阶段7任务清单 - US-08 编辑Slogan

> **目标**：让管理员可以点击Slogan直接编辑，保存到Supabase

**预估时间**：30分钟
**优先级**：⭐⭐⭐⭐
**负责人**：Cursor
**审核人**：Claude

---

## 📋 任务背景

### 需求变更说明
- 原PRD中US-08包含"编辑Slogan和军事要闻"
- 由于军事要闻已被搜索功能替代，**本阶段只实现编辑Slogan**
- 军事要闻功能暂不实现

### 编辑Slogan的功能
- 管理员登录后，鼠标悬停在Slogan上显示"点击编辑"提示
- 点击Slogan变为可编辑状态
- 修改文字
- 点击"保存"或按Enter保存
- 点击"取消"或按Esc取消
- 保存到Supabase的site_config表

---

## 🎯 核心任务（按顺序完成）

### 任务1：创建Supabase site_config表
**时间**：10分钟

**工作内容**：
1. 在Supabase SQL Editor中执行SQL
2. 创建site_config表（如果不存在）
3. 插入默认Slogan配置

**SQL脚本**：
```sql
-- 创建site_config表
CREATE TABLE IF NOT EXISTS site_config (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 插入默认Slogan
INSERT INTO site_config (key, value)
VALUES ('slogan', '现在的中国军迷有福了，想当年......')
ON CONFLICT (key) DO UPDATE SET
  value = EXCLUDED.value,
  updated_at = NOW();
```

**验收标准**：
- [ ] site_config表创建成功
- [ ] 默认Slogan插入成功
- [ ] 可以在Supabase Table Editor看到数据

---

### 任务2：创建Slogan编辑器组件
**时间**：15分钟

**工作内容**：
1. 创建文件 `src/components/admin/SloganEditor.jsx`
2. 实现：
   - 从Supabase获取Slogan
   - 显示模式：只读状态，悬停显示"点击编辑"提示
   - 编辑模式：输入框 + 保存/取消按钮
   - 保存到Supabase
   - 成功提示（Toast）

**代码提示**：
```jsx
import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { supabase } from '@/services/supabase'
import { motion, AnimatePresence } from 'framer-motion'

function SloganEditor() {
  const { isAdmin } = useAuthStore()
  const [slogan, setSlogan] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [error, setError] = useState(null)

  // 获取Slogan
  useEffect(() => {
    async function fetchSlogan() {
      try {
        const { data, error } = await supabase
          .from('site_config')
          .select('value')
          .eq('key', 'slogan')
          .single()

        if (error) throw error

        setSlogan(data?.value || '现在的中国军迷有福了，想当年......')
        setEditValue(data?.value || '现在的中国军迷有福了，想当年......')
      } catch (err) {
        console.error('获取Slogan失败:', err)
      }
    }

    fetchSlogan()
  }, [])

  // 保存Slogan
  const handleSave = async () => {
    if (!editValue.trim()) {
      setError('Slogan不能为空')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase
        .from('site_config')
        .upsert({
          key: 'slogan',
          value: editValue.trim(),
        })

      if (error) throw error

      setSlogan(editValue.trim())
      setIsEditing(false)
      setShowSuccess(true)

      // 3秒后隐藏成功提示
      setTimeout(() => setShowSuccess(false), 3000)
    } catch (err) {
      console.error('保存Slogan失败:', err)
      setError('保存失败，请重试')
    } finally {
      setLoading(false)
    }
  }

  // 取消编辑
  const handleCancel = () => {
    setEditValue(slogan)
    setIsEditing(false)
    setError(null)
  }

  // 开始编辑
  const handleStartEdit = () => {
    if (!isAdmin) return
    setIsEditing(true)
  }

  // 按Enter保存
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && isEditing) {
      e.preventDefault()
      handleSave()
    } else if (e.key === 'Escape' && isEditing) {
      e.preventDefault()
      handleCancel()
    }
  }

  return (
    <div className="text-center text-gray-600">
      <AnimatePresence mode="wait">
        {!isEditing ? (
          <motion.p
            key="display"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`text-lg ${isAdmin ? 'cursor-pointer hover:text-military-green transition-colors' : ''}`}
            onClick={handleStartEdit}
            title={isAdmin ? "点击编辑Slogan" : ""}
          >
            {slogan || '加载中...'}
          </motion.p>
        ) : (
          <motion.div
            key="edit"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-3"
          >
            {/* 输入框 */}
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入Slogan..."
              className="w-full px-4 py-2 border border-military-green rounded-lg focus:ring-2 focus:ring-military-green outline-none text-center"
              autoFocus
              disabled={loading}
            />

            {/* 按钮组 */}
            <div className="flex justify-center gap-2">
              <button
                onClick={handleSave}
                disabled={loading || !editValue.trim()}
                className="px-4 py-1 bg-military-green text-white rounded hover:opacity-90 disabled:opacity-50 text-sm"
              >
                {loading ? '保存中...' : '保存'}
              </button>
              <button
                onClick={handleCancel}
                className="px-4 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm"
              >
                取消
              </button>
            </div>

            {/* 错误提示 */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-1 rounded text-sm">
                {error}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 成功提示 */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-green-600 text-sm font-medium mt-2"
          >
            ✓ 保存成功！
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default SloganEditor
```

**验收标准**：
- [ ] 从Supabase获取Slogan
- [ ] 管理员模式悬停显示"点击编辑"提示
- [ ] 点击切换到编辑模式
- [ ] 输入框、保存/取消按钮
- [ ] 保存成功显示"✓ 保存成功！"
- [ ] 按Enter保存，按Esc取消
- [ ] 错误提示友好

---

### 任务3：集成到Header组件
**时间**：5分钟

**工作内容**：
1. 修改 `src/components/layout/Header.jsx`
2. 实现：
   - 导入SloganEditor组件
   - 替换原有的硬编码Slogan显示
   - 传递isAdmin状态（如果需要）

**代码提示**：
```jsx
import SloganEditor from '@/components/admin/SloganEditor'

function Header() {
  // 移除 useState slogan，直接使用SloganEditor

  return (
    <header>
      {/* 网站标题 */}
      <h1 className="text-4xl font-bold text-military-green text-center py-4">
        小白军迷科普站
      </h1>

      {/* Slogan编辑器 */}
      <SloganEditor />

      {/* ... 原有代码 ... */}
    </header>
  )
}
```

**注意**：检查现有的Header组件，可能在HeroSection或TopBar中也有Slogan，需要确认位置。

**验收标准**：
- [ ] SloganEditor正确集成
- [ 编辑功能正常工作
- [ ] 保存成功

---

## 📊 功能说明

### 编辑流程

```
1. 管理员登录
   ↓
2. 鼠标悬停在Slogan上
   ↓
3. 显示"点击编辑Slogan"提示
   ↓
4. 点击Slogan
   ↓
5. 变成输入框 + 保存/取消按钮
   ↓
6. 修改文字
   ↓
7. 点击"保存"或按Enter
   ↓
8. 保存到Supabase
   ↓
9. 显示"✓ 保存成功！"
```

### 访客模式
- Slogan正常显示
- 鼠标悬停无提示
- 点击无反应

---

## 🎨 UI/UX 设计

### 显示模式
- 文字居中，深军绿色
- 管理员模式：悬停变色 + 显示"点击编辑"提示

### 编辑模式
- 输入框：深军绿色边框，居中
- 按钮：保存（绿色）+ 取消（灰色）
- 动画：fade过渡（0.2s）

### 成功提示
- 绿色文字，轻微向下移动
- 3秒后自动消失

---

## ⚠️ 开发注意事项

1. **表单验证**：
   - 不能保存空字符串
   - trim()去除首尾空格

2. **错误处理**：
   - Supabase错误：显示"保存失败，请重试"
   - 网络错误：同样提示

3. **用户体验**：
   - 保存时loading状态，按钮显示"保存中..."
   - 按Enter快捷保存
   - 按Esc快捷取消

4. **动画优化**：
   - 使用AnimatePresence实现平滑切换
   - mode="wait"确保旧动画完成

---

## 📦 需要创建的新文件

1. `src/components/admin/SloganEditor.jsx` - Slogan编辑器组件

## 🔄 需要修改的现有文件

1. `src/components/layout/Header.jsx` - 集成SloganEditor
2. 或 `src/components/layout/HeroSection.jsx` - 如果Slogan在这里

---

## ✅ 最终验收标准

### 功能验收
- [ ] 从Supabase正确获取Slogan
- [ ] 管理员可以点击编辑
- [ ] 输入框、保存/取消按钮正常工作
- [ ] 保存到Supabase成功
- [ ] 成功提示显示
- [ ] 访客模式无法编辑

### 代码质量
- [ ] 代码符合项目规范
- [ ] 错误处理完善
- [ ] 无Console错误

### 用户体验
- [ ] 编辑流程直观
- [ ] 快捷键支持（Enter/Esc）
- [ ] 成功提示清晰

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有任务已完成
2. 代码已提交到Git
3. 简短说明实现的功能
4. 通知主管进行验收

**示例**：
```
✅ 阶段7已完成
- 实现了Slogan点击编辑功能
- 集成到Header组件
- 保存到Supabase成功
- 成功提示正常
- 代码已提交，请Review
```

---

**最后更新**：2026-01-26
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪 完成这个阶段后，你就可以随时修改网站标语了！
