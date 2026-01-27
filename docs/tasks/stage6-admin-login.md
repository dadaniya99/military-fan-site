# 阶段6任务清单 - US-07 管理员登录

> **目标**：实现管理员登录功能，让管理员可以登录并进入管理模式

**预估时间**：1.5小时
**优先级**：⭐⭐⭐⭐
**负责人**：Cursor
**审核人**：Claude

---

## 📋 任务背景

### 登录入口
- **位置**：顶栏右侧的"© 猫南北 2026"文字
- **交互**：点击后弹出登录模态框

### 管理员登录后
- 顶栏右侧显示"退出管理员模式"按钮
- 装备列表显示拖动手柄（后期实现拖动）
- 显示"添加装备"按钮（后期实现添加功能）

---

## 🎯 核心任务（按顺序完成）

### 任务1：创建认证状态管理（Zustand Store）
**时间**：20分钟

**工作内容**：
1. 创建文件 `src/store/authStore.js`
2. 实现：
   - 登录状态：user, isAuthenticated, isAdmin
   - 登录方法：signIn
   - 退出方法：signOut
   - 使用Zustand管理状态

**代码提示**：
```javascript
import { create } from 'zustand'
import { supabase } from '@/services/supabase'

export const useAuthStore = create((set) => ({
  // 状态
  user: null,
  isAuthenticated: false,
  isAdmin: false,
  loading: false,
  error: null,

  // 登录方法
  signIn: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        set({ error: error.message, loading: false })
        return false
      }

      set({
        user: data.user,
        isAuthenticated: true,
        isAdmin: true, // 假设所有登录用户都是管理员
        loading: false,
      })
      return true
    } catch (error) {
      set({ error: error.message, loading: false })
      return false
    }
  },

  // 退出方法
  signOut: async () => {
    await supabase.auth.signOut()
    set({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
    })
  },

  // 清除错误
  clearError: () => set({ error: null }),
}))
```

**验收标准**：
- [ ] Store已创建
- [ ] signIn方法正确调用Supabase Auth
- [ ] signOut方法正确登出
- [ ] 状态管理清晰

---

### 任务2：创建登录模态框组件
**时间**：30分钟

**工作内容**：
1. 创建文件 `src/components/admin/LoginModal.jsx`
2. 实现：
   - 模态框UI（标题、邮箱输入框、密码输入框、登录按钮、关闭按钮）
   - 表单验证（邮箱格式、密码不能为空）
   - 调用authStore的signIn方法
   - 错误提示
   - 登录成功后关闭模态框

**代码提示**：
```jsx
import { useState } from 'react'
import { useAuthStore } from '@/store/authStore'

function LoginModal({ isOpen, onClose }) {
  const { signIn, error, clearError } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()

    // 验证
    if (!email || !password) {
      alert('请填写邮箱和密码')
      return
    }

    // 邮箱格式验证
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      alert('请输入有效的邮箱地址')
      return
    }

    const success = await signIn(email, password)
    if (success) {
      onClose()
      // 清空表单
      setEmail('')
      setPassword('')
    }
  }

  const handleClose = () => {
    clearError()
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
        {/* 标题栏 */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-800">管理员登录</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
            aria-label="关闭"
          >
            ×
          </button>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* 邮箱 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              📧 邮箱
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-military-green focus:border-transparent outline-none"
              required
            />
          </div>

          {/* 密码 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              🔒 密码
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-military-green focus:border-transparent outline-none"
              required
            />
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-2 rounded-lg text-sm">
              {error === 'Invalid login credentials' ? '邮箱或密码错误，请重试' : error}
            </div>
          )}

          {/* 登录按钮 */}
          <button
            type="submit"
            className="w-full py-3 bg-military-green text-white rounded-lg hover:opacity-90 font-medium transition-opacity"
          >
            登录
          </button>
        </form>
      </div>
    </div>
  )
}

export default LoginModal
```

**验收标准**：
- [ ] 模态框UI美观
- [ ] 表单验证正确
- [ ] 调用signIn方法
- [ ] 错误提示友好
- [ ] 登录成功后关闭

---

### 任务3：创建退出按钮组件
**时间**：15分钟

**工作内容**：
1. 创建文件 `src/components/admin/AdminLogoutButton.jsx`
2. 实现：
   - 只在管理员模式下显示
   - 点击退出登录
   - 样式：小按钮，清晰可见

**代码提示**：
```jsx
import { useAuthStore } from '@/store/authStore'

function AdminLogoutButton() {
  const { isAdmin, signOut } = useAuthStore()

  if (!isAdmin) return null

  return (
    <button
      onClick={signOut}
      className="text-xs text-military-green hover:underline transition-colors"
    >
      退出管理员模式
    </button>
  )
}

export default AdminLogoutButton
```

**验收标准**：
- [ ] 只在管理员模式显示
- [ ] 点击正确退出
- [ ] 样式清晰

---

### 任务4：集成到TopBar组件
**时间**：10分钟

**工作内容**：
1. 修改 `src/components/layout/TopBar.jsx`
2. 实现：
   - 添加登录模态框状态
   - copyright点击触发登录
   - 显示退出按钮（管理员模式）
   - 传递搜索和登录相关的props

**代码提示**：
```jsx
import { useState } from 'react'
import AdminLogoutButton from '@/components/admin/AdminLogoutButton'
import LoginModal from '@/components/admin/LoginModal'

function TopBar({ onLoginClick, searchQuery, onSearch }) {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="container mx-auto px-4 h-10 flex items-center justify-between gap-4">
        <h1 className="text-lg font-bold text-military-green">
          小白军迷科普站
        </h1>

        {/* 中间：搜索框 */}
        <div className="flex-1 max-w-md mx-4">
          <SearchBar onSearch={onSearch} value={searchQuery} />
        </div>

        {/* 右侧区域 */}
        <div className="flex items-center gap-3">
          {/* 退出按钮（管理员模式） */}
          <AdminLogoutButton />

          {/* Copyright（登录入口） */}
          <button
            onClick={() => setIsLoginModalOpen(true)}
            className="text-xs text-gray-500 hover:text-military-green transition-colors cursor-pointer"
          >
            © 猫南北 2026
          </button>
        </div>
      </div>

      {/* 登录模态框 */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
      />
    </header>
  )
}
```

**验收标准**：
- [ ] Copyright可点击打开登录框
- [ ] 退出按钮在管理员模式显示
- [ ] 登录后退出按钮出现
- [ ] 退出后Copyright恢复

---

### 任务5：在装备列表显示拖动手柄（占位）
**时间**：10分钟

**工作内容**：
1. 修改 `src/components/equipment/EquipmentCard.jsx`
2. 实现：
   - 从authStore获取isAdmin状态
   - 管理员模式时显示拖动手柄（☰）
   - 手柄样式优化（半透明背景）

**代码提示**：
```jsx
import { useAuthStore } from '@/store/authStore'

function EquipmentCard({ equipment, onClick }) {
  const { isAdmin } = useAuthStore()
  const { name, summary, thumbnail_url } = equipment

  return (
    <div
      onClick={onClick}
      className="relative rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-200 hover:scale-105 cursor-pointer"
    >
      {/* 管理员模式：拖动手柄 */}
      {isAdmin && (
        <div className="absolute top-2 right-2 text-white/80 hover:text-white z-10 bg-black/30 rounded-full w-8 h-8 flex items-center justify-center backdrop-blur-sm cursor-move">
          ☰
        </div>
      )}

      {/* 背景图 */}
      {thumbnail_url ? (
        <img
          src={thumbnail_url}
          alt={name}
          className="w-full h-40 object-cover"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-40 bg-gray-300 flex items-center justify-center">
          <span className="text-gray-400 text-6xl">🎖️</span>
        </div>
      )}

      {/* 底部渐变蒙层 */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4">
        <h3 className="text-white font-bold text-lg mb-1 line-clamp-1">
          {name}
        </h3>
        <p className="text-white/90 text-sm line-clamp-2">
          {summary || '暂无简介'}
        </p>
      </div>
    </div>
  )
}
```

**注意**：EquipmentCard已经有了这个功能，需要确认isAdmin是否正确从authStore获取。

**验收标准**：
- [ ] 管理员模式显示拖动手柄
- [ ] 访客模式不显示
- [ ] 手柄样式清晰

---

### 任务6：配置Supabase Auth
**时间**：15分钟（文档）

**工作内容**：
1. 创建Supabase文档说明
2. 用户需要：
   - 在Supabase创建用户
   - 启用Email Auth
   - 获取邮箱和密码

**文档内容**：
```markdown
# Supabase Auth 配置指南

## 1. 创建Supabase项目
如果还没有创建，请先访问 https://supabase.com 创建一个新项目。

## 2. 启用Email Auth
1. 进入Supabase Dashboard
2. 点击左侧导航的 "Authentication"
3. 点击 "Providers" 标签
4. 确保 "Email" 提供商已启用

## 3. 创建管理员用户
1. 在 Authentication 页面
2. 点击 "Users" 标签
3. 点击 "Add user" 按钮
4. 填写信息：
   - Email: 你的邮箱（如 admin@example.com）
   - Password: 设置一个密码
   - Auto Confirm User: 勾选（自动确认邮箱）
5. 点击 "Create user"

## 4. 测试登录
使用刚才创建的邮箱和密码在网站上登录。

## 5. 退出登录
点击右上角"退出管理员模式"按钮即可退出。
```

**验收标准**：
- [ ] 文档清晰易懂
- [ ] 用户能成功配置Supabase Auth

---

## 📦 需要创建的新文件

1. `src/store/authStore.js` - 认证状态管理
2. `src/components/admin/LoginModal.jsx` - 登录模态框
3. `src/components/admin/AdminLogoutButton.jsx` - 退出按钮

## 🔄 需要修改的现有文件

1. `src/components/layout/TopBar.jsx` - 集成登录功能
2. `src/components/equipment/EquipmentCard.jsx` - 添加isAdmin状态（可能已经有了）

---

## 🎨 管理员模式vs访客模式对比

### 访客模式
```
顶栏：[标题] [搜索框] [© 猫南北 2026]
列表：只显示卡片
卡片：无拖动手柄
```

### 管理员模式
```
顶栏：[标题] [搜索框] [退出管理员模式] [© 猫南北 2026]
列表：显示卡片 + 拖动手柄
卡片：右上角显示☰手柄
```

---

## ⚠️ 开发注意事项

1. **Session Storage**：
   - Supabase Auth默认使用session storage
   - 关闭浏览器后自动退出（符合PRD要求）

2. **安全考虑**：
   - 邮箱和密码通过HTTPS传输
   - 密码不在前端存储
   - 使用Supabase的JWT token验证

3. **错误处理**：
   - 邮箱或密码错误：友好提示
   - 网络错误：提示"网络连接失败"
   - 其他错误：显示具体错误信息

4. **用户体验**：
   - 登录按钮有loading状态
   - 登录成功后自动关闭模态框
   - 退出登录有确认提示（可选）

---

## ✅ 最终验收标准

### 功能验收
- [ ] 点击copyright打开登录框
- [ ] 登录表单验证正确
- [ ] 输入正确邮箱密码登录成功
- [ ] 输入错误邮箱密码显示错误提示
- [ ] 登录后显示"退出管理员模式"按钮
- [ ] 装备卡片显示拖动手柄（管理员模式）
- [ ] 点击退出按钮成功退出
- [ ] 退出后恢复访客模式

### 代码质量
- [ ] 代码符合项目规范
- [ ] Store设计合理
- [ ] 错误处理完善
- [ ] 无Console错误

### 用户体验
- [ ] 登录流程流畅
- [ ] 错误提示友好
- [ ] 管理员标识清晰

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有任务已完成
2. 代码已提交到Git
3. 简短说明实现的功能
4. 通知主管进行验收

**示例**：
```
✅ 阶段6已完成
- 实现了管理员登录功能
- 创建了authStore
- 登录模态框UI完善
- 退出按钮正常工作
- 装备卡片显示拖动手柄
- 代码已提交，请Review
```

---

## 🎯 下一步预告

完成阶段6后，接下来：
- 阶段7：编辑Slogan
- 阶段8：拖动排序
- 阶段9：添加装备
- 阶段10：编辑装备

---

**最后更新**：2026-01-26
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪 完成这个阶段后，你就可以真正管理网站内容了！
