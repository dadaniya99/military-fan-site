# 阶段10任务清单 - US-06 编辑装备详情

> **目标**：让管理员可以编辑现有装备的信息，复用AddEquipmentForm组件

**预估时间**：30-45分钟
**优先级**：⭐⭐⭐⭐⭐
**负责人**：Cursor
**审核人**：Claude

---

## 📋 任务背景

### 当前状态
- ✅ 阶段9完成：可以添加新装备
- ✅ 富文本编辑器、图片上传都已实现
- ✅ 表单验证和保存逻辑完善

### 需要实现的功能
1. 在装备详情页添加"编辑"按钮（管理员模式）
2. 创建编辑装备页面，复用AddEquipmentForm
3. 加载现有装备数据到表单
4. 保存时更新（UPDATE）而不是插入（INSERT）
5. 支持编辑所有字段：名称、分类、简介、缩略图、详细内容

### 用户体验设计
- 管理员登录后，在装备详情页看到"编辑装备"按钮
- 点击后跳转到编辑表单，预填充现有数据
- 修改内容后点击保存
- 更新成功后跳转回详情页查看修改

---

## 🎯 核心任务（按顺序完成）

### 任务1：修改AddEquipmentForm支持编辑模式
**时间**：20分钟

**工作内容**：
1. 修改 `src/components/admin/AddEquipmentForm.jsx`
2. 实现：
   - 接收`equipmentId`参数（可选）
   - 如果有equipmentId，加载现有数据
   - 保存时判断是INSERT还是UPDATE

**代码提示**：
```jsx
import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '@/services/supabase'
import RichTextEditor from './RichTextEditor'
import ImageUpload from './ImageUpload'
import { TABS } from '@/utils/constants'

/**
 * AddEquipmentForm 组件 - 添加/编辑装备表单
 *
 * 功能：
 * 1. 装备基本信息（名称、分类、简介）
 * 2. 缩略图上传
 * 3. 详细内容（富文本编辑器）
 * 4. 保存到Supabase（INSERT或UPDATE）
 * 5. 成功后跳转到详情页
 *
 * @param {Object} props
 * @param {string} props.equipmentId - 装备ID（编辑模式）
 * @param {boolean} props.isEditMode - 是否为编辑模式
 */
function AddEquipmentForm({ equipmentId: propEquipmentId, isEditMode: propIsEditMode }) {
  const navigate = useNavigate()
  const params = useParams()

  // 从props或URL参数获取equipmentId
  const equipmentId = propEquipmentId || params.id
  const isEditMode = propIsEditMode || !!equipmentId

  // 表单状态
  const [formData, setFormData] = useState({
    name: '',
    tab: 'navy',
    summary: '',
    thumbnail_url: '',
    content: '',
    tags: [],
  })

  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(isEditMode) // 编辑模式需要加载数据
  const [error, setError] = useState(null)

  // 加载装备数据（编辑模式）
  useEffect(() => {
    async function loadEquipment() {
      if (!isEditMode || !equipmentId) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const { data, error: queryError } = await supabase
          .from('equipments')
          .select('*')
          .eq('id', equipmentId)
          .single()

        if (queryError) {
          throw queryError
        }

        if (data) {
          setFormData({
            name: data.name || '',
            tab: data.tab || 'navy',
            summary: data.summary || '',
            thumbnail_url: data.thumbnail_url || '',
            content: data.content || '',
            tags: data.tags || [],
          })
        }
      } catch (err) {
        console.error('加载装备数据失败:', err)
        setError('加载装备数据失败，请返回重试')
      } finally {
        setLoading(false)
      }
    }

    loadEquipment()
  }, [isEditMode, equipmentId])

  // 更新表单字段
  const updateField = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  // 表单验证
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('请输入装备名称')
      return false
    }

    if (!formData.summary.trim()) {
      setError('请输入一句话简介')
      return false
    }

    if (!formData.content.trim() || formData.content.trim() === '<p></p>') {
      setError('请输入详细内容')
      return false
    }

    if (!formData.thumbnail_url) {
      setError('请上传缩略图')
      return false
    }

    return true
  }

  // 保存装备（INSERT或UPDATE）
  const handleSave = async () => {
    if (!validateForm()) {
      return
    }

    setSaving(true)
    setError(null)

    try {
      if (isEditMode && equipmentId) {
        // 更新现有装备
        const { error: updateError } = await supabase
          .from('equipments')
          .update({
            name: formData.name.trim(),
            tab: formData.tab,
            summary: formData.summary.trim(),
            thumbnail_url: formData.thumbnail_url,
            content: formData.content,
            tags: formData.tags,
            updated_at: new Date().toISOString(),
          })
          .eq('id', equipmentId)

        if (updateError) {
          throw updateError
        }

        // 跳转到详情页
        navigate(`/equipment/${equipmentId}`)
      } else {
        // 创建新装备
        // 获取当前最大的order值
        const { data: maxOrderData, error: maxOrderError } = await supabase
          .from('equipments')
          .select('order')
          .eq('tab', formData.tab)
          .order('order', { ascending: false })
          .limit(1)
          .maybeSingle()

        if (maxOrderError && maxOrderError.code !== 'PGRST116') {
          throw maxOrderError
        }

        const nextOrder = (maxOrderData?.order || 0) + 1

        // 插入装备数据
        const { data, error: insertError } = await supabase
          .from('equipments')
          .insert({
            name: formData.name.trim(),
            tab: formData.tab,
            summary: formData.summary.trim(),
            thumbnail_url: formData.thumbnail_url,
            content: formData.content,
            tags: formData.tags,
            order: nextOrder,
          })
          .select()
          .single()

        if (insertError) {
          throw insertError
        }

        // 跳转到详情页
        navigate(`/equipment/${data.id}`)
      }
    } catch (err) {
      console.error('保存装备失败:', err)
      setError(err.message || '保存失败，请重试')
    } finally {
      setSaving(false)
    }
  }

  // 取消并返回
  const handleCancel = () => {
    if (isEditMode && equipmentId) {
      navigate(`/equipment/${equipmentId}`)
    } else {
      navigate(-1)
    }
  }

  // 加载中状态
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
        <div className="flex justify-center items-center py-12">
          <div className="text-gray-500">加载中...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold text-military-green mb-6">
        {isEditMode ? '编辑装备' : '添加新装备'}
      </h2>

      {/* 错误提示 */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* 装备名称 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            装备名称 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder="例如：歼-20"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-military-green outline-none"
            disabled={saving}
          />
        </div>

        {/* 分类标签 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            分类 <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => updateField('tab', tab.id)}
                disabled={saving}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  formData.tab === tab.id
                    ? 'bg-military-green text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {tab.icon} {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* 一句话简介 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            一句话简介 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.summary}
            onChange={(e) => updateField('summary', e.target.value)}
            placeholder="例如：中国第五代隐身战斗机"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-military-green outline-none"
            disabled={saving}
          />
        </div>

        {/* 缩略图上传 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            缩略图 <span className="text-red-500">*</span>
          </label>
          <ImageUpload
            value={formData.thumbnail_url}
            onChange={(url) => updateField('thumbnail_url', url)}
          />
        </div>

        {/* 详细内容 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            详细内容 <span className="text-red-500">*</span>
          </label>
          <RichTextEditor
            value={formData.content}
            onChange={(html) => updateField('content', html)}
            placeholder="开始编写装备详细介绍..."
          />
        </div>

        {/* 按钮组 */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-military-green text-white rounded-lg hover:opacity-90 disabled:opacity-50 font-medium"
          >
            {saving ? '保存中...' : '保存'}
          </button>
          <button
            onClick={handleCancel}
            disabled={saving}
            className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 font-medium disabled:opacity-50"
          >
            取消
          </button>
        </div>
      </div>
    </div>
  )
}

export default AddEquipmentForm
```

**关键修改点**：
1. 使用`useParams`从URL获取`equipmentId`
2. 添加`isEditMode`判断是否为编辑模式
3. 编辑模式时使用`useEffect`加载现有数据
4. `handleSave`中判断INSERT或UPDATE
5. 标题动态显示"添加新装备"或"编辑装备"
6. 取消按钮根据模式返回不同页面

**验收标准**：
- [ ] AddEquipmentForm支持编辑模式
- [ ] 从URL参数获取equipmentId
- [ ] 加载现有数据到表单
- [ ] 保存时更新而不是插入
- [ ] 仍然支持添加模式

---

### 任务2：创建编辑装备页面
**时间**：5分钟

**工作内容**：
1. 创建文件 `src/pages/EditEquipment.jsx`
2. 集成AddEquipmentForm组件
3. 添加路由

**代码提示**：
```jsx
import AddEquipmentForm from '@/components/admin/AddEquipmentForm'

/**
 * EditEquipment 页面 - 编辑装备
 */
function EditEquipmentPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <AddEquipmentForm />
    </div>
  )
}

export default EditEquipmentPage
```

**路由配置**（在 `src/App.jsx` 中）：
```jsx
import EditEquipment from './pages/EditEquipment'

// 在路由中添加（在equipment/:id路由之前）
<Route
  path="/equipment/:id/edit"
  element={
    <ProtectedRoute>
      <EditEquipment />
    </ProtectedRoute>
  }
/>
```

**注意**：将`/equipment/:id/edit`路由放在`/equipment/:id`之前，避免路由冲突！

**验收标准**：
- [ ] 编辑页面正常显示
- [ ] 路由配置正确（顺序正确）
- [ ] 只有管理员可以访问

---

### 任务3：在装备详情页添加"编辑"按钮
**时间**：10分钟

**工作内容**：
1. 修改 `src/components/equipment/EquipmentDetail.jsx`
2. 在返回按钮旁边添加"编辑"按钮
3. 只在管理员模式显示

**代码提示**：
```jsx
import { useAuthStore } from '@/store/authStore'
import { useNavigate, useParams } from 'react-router-dom'

function EquipmentDetail() {
  const { isAdmin } = useAuthStore()
  const navigate = useNavigate()
  const { id } = useParams()

  // ... 现有代码

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* 左侧：返回按钮 */}
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <span>←</span>
              <span>返回</span>
            </button>

            {/* 右侧：编辑按钮（管理员模式） */}
            {isAdmin && (
              <button
                onClick={() => navigate(`/equipment/${id}/edit`)}
                className="px-4 py-2 bg-military-green text-white rounded hover:opacity-90 transition-opacity text-sm font-medium"
              >
                ✏️ 编辑装备
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ... 其余内容 */}
    </div>
  )
}

export default EquipmentDetail
```

**验收标准**：
- [ ] "编辑装备"按钮显示在返回按钮旁边
- [ ] 只在管理员模式显示
- [ ] 点击后跳转到编辑页面

---

### 任务4：测试编辑功能
**时间**：10分钟

**测试清单**：
```
□ 管理员登录
□ 进入装备详情页
□ 看到右上角"编辑装备"按钮
□ 点击后跳转到编辑表单
□ 表单预填充现有数据
□ 修改装备名称
□ 修改详细内容（富文本编辑器）
□ 上传新缩略图
□ 点击保存
□ 跳转回详情页，看到修改已生效
□ 访客模式看不到"编辑"按钮
```

**验收标准**：
- [ ] 所有测试项通过
- [ ] 无Console错误
- [ ] 数据正确更新

---

## 📊 数据流程图

```
管理员在装备详情页
    ↓
点击"编辑装备"按钮
    ↓
跳转到编辑页面（/equipment/:id/edit）
    ↓
AddEquipmentForm加载现有数据
    ↓
预填充表单字段
    ↓
管理员修改内容
    ↓
点击保存
    ↓
UPDATE equipments表
    ↓
跳转回详情页
    ↓
看到修改后的内容
```

---

## 🎨 UI/UX 设计

### 编辑模式标识
- 标题显示"编辑装备"而不是"添加新装备"
- 表单预填充现有数据

### 按钮行为
- **保存**：更新后跳转回详情页
- **取消**：返回详情页（不是返回上一页）

### 加载状态
- 编辑模式初始显示"加载中..."
- 数据加载完成后显示表单

---

## ⚠️ 开发注意事项

1. **路由顺序**：
   ```jsx
   // ✅ 正确：具体路由在前
   <Route path="/equipment/:id/edit" ... />
   <Route path="/equipment/:id" ... />

   // ❌ 错误：:id会匹配edit
   <Route path="/equipment/:id" ... />
   <Route path="/equipment/:id/edit" ... />
   ```

2. **UPDATE vs INSERT**：
   - 编辑模式：`supabase.from('equipments').update().eq('id', equipmentId)`
   - 添加模式：`supabase.from('equipments').insert()`

3. **字段更新**：
   - 更新时添加`updated_at`字段
   - 只更新允许修改的字段
   - 保留order字段（不修改）

4. **图片上传**：
   - 复用ImageUpload组件
   - 可以替换现有图片
   - 新图片上传到Supabase Storage

5. **权限控制**：
   - 使用ProtectedRoute保护编辑路由
   - 只在管理员模式显示"编辑"按钮

---

## 📦 需要创建的新文件

1. `src/pages/EditEquipment.jsx` - 编辑装备页面

## 🔄 需要修改的现有文件

1. `src/components/admin/AddEquipmentForm.jsx` - 支持编辑模式
2. `src/App.jsx` - 添加编辑路由（注意顺序）
3. `src/components/equipment/EquipmentDetail.jsx` - 添加"编辑"按钮

---

## ✅ 最终验收标准

### 功能验收
- [ ] 装备详情页显示"编辑"按钮（管理员）
- [ ] 点击后跳转到编辑表单
- [ ] 表单预填充现有数据
- [ ] 可以修改所有字段
- [ ] 保存后数据更新
- [ ] 跳转回详情页查看修改
- [ ] 访客看不到"编辑"按钮

### 代码质量
- [ ] 代码符合项目规范
- [ ] 复用AddEquipmentForm组件
- [ ] INSERT/UPDATE逻辑正确
- [ ] 无Console错误

### 用户体验
- [ ] 编辑模式标题正确
- [ ] 数据预填充正确
- [ ] 保存流程直观
- [ ] 错误提示友好

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有任务已完成
2. 代码已提交到Git
3. 简短说明实现的功能
4. 通知主管进行验收

**示例**：
```
✅ 阶段10已完成
- AddEquipmentForm支持编辑模式
- 创建了EditEquipment页面
- 详情页添加"编辑"按钮
- 可以修改装备信息
- 代码已提交，请Review
```

---

## 🎯 下一步预告

完成阶段10后，接下来：
- 阶段11：删除装备（添加删除按钮）
- 阶段12：美化UI（AI小助手、留言板）

---

**最后更新**：2026-01-27
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪 这个阶段比较简单，主要是复用现有组件！
