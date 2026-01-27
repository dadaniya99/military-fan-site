# 任务清单 - 添加is_featured字段实现精选装备功能

> **目标**：添加is_featured字段，标记精选装备在Hero区轮播

**预估时间**：30-40分钟
**优先级**：⭐⭐⭐⭐⭐
**负责人**：Cursor
**审核人**：Claude

---

## 📋 任务背景

### 当前问题
- Hero区硬编码了4个精选装备名称
- 新增装备无法自动进入轮播
- 无法灵活控制哪些装备在Hero区轮播

### 解决方案
- 添加`is_featured`布尔字段
- 勾选了`is_featured`的装备在Hero区轮播
- 在添加/编辑表单中添加"设为精选装备"复选框
- 改为5秒轮播间隔

---

## 🎯 核心任务（按顺序完成）

### 任务1：在Supabase添加is_featured字段
**时间**：5分钟

**工作内容**：
1. 登录Supabase Dashboard
2. 在SQL Editor中执行SQL
3. 添加is_featured字段
4. 设置现有装备为精选

**SQL脚本**：
```sql
-- 1. 添加is_featured字段
ALTER TABLE equipments
ADD COLUMN is_featured BOOLEAN DEFAULT FALSE;

-- 2. 把现有装备设为精选（根据装备名称）
UPDATE equipments
SET is_featured = TRUE
WHERE name IN ('福建舰', '歼-20', '055型驱逐舰', '东风-41', '山东舰', '辽宁舰');

-- 3. 验证结果
SELECT id, name, is_featured, "order"
FROM equipments
ORDER BY "order" ASC;
```

**验收标准**：
- [ ] is_featured字段添加成功
- [ ] 默认值为FALSE
- [ ] 现有装备正确标记为精选
- [ ] 在Table Editor中可以看到is_featured列

---

### 任务2：修改AddEquipmentForm支持is_featured
**时间**：15分钟

**工作内容**：
1. 修改 `src/components/admin/AddEquipmentForm.jsx`
2. 在formData中添加is_featured字段
3. 在UI中添加复选框
4. 保存时包含is_featured字段
5. 加载数据时包含is_featured

**代码提示**：

**2.1 添加字段初始化**：
```javascript
// 在formData中添加is_featured字段
const [formData, setFormData] = useState({
  name: '',
  tab: 'navy',
  summary: '',
  thumbnail_url: '',
  content: '',
  tags: [],
  is_featured: false, // 新增：默认不是精选
})
```

**2.2 在"一句话简介"和"缩略图"之间添加复选框**：
```jsx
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

{/* 设为精选装备 - 新增 */}
<div className="flex items-center gap-2">
  <input
    type="checkbox"
    id="is_featured"
    checked={formData.is_featured}
    onChange={(e) => updateField('is_featured', e.target.checked)}
    className="w-4 h-4 text-military-green rounded focus:ring-military-green"
    disabled={saving}
  />
  <label htmlFor="is_featured" className="text-sm font-medium text-gray-700 cursor-pointer">
    ⭐ 设为精选装备（在首页Hero区轮播展示）
  </label>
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
```

**2.3 保存时包含is_featured字段（INSERT）**：
```javascript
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
    is_featured: formData.is_featured, // 新增
    order: nextOrder,
  })
  .select()
  .single()
```

**2.4 更新时包含is_featured字段（UPDATE）**：
```javascript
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
    is_featured: formData.is_featured, // 新增
    updated_at: new Date().toISOString(),
  })
  .eq('id', equipmentId)
```

**2.5 加载数据时包含is_featured**：
```javascript
if (data) {
  setFormData({
    name: data.name || '',
    tab: data.tab || 'navy',
    summary: data.summary || '',
    thumbnail_url: data.thumbnail_url || '',
    content: data.content || '',
    tags: data.tags || [],
    is_featured: data.is_featured || false, // 新增
  })
}
```

**验收标准**：
- [ ] formData包含is_featured字段，默认false
- [ ] 复选框正常显示和工作
- [ ] 保存时is_featured正确保存到数据库
- [ ] 编辑时正确加载is_featured状态

---

### 任务3：修改HeroSection查询精选装备
**时间**：10分钟

**工作内容**：
1. 修改 `src/components/layout/HeroSection.jsx`
2. 移除硬编码的FEATURED_EQUIPMENT_NAMES
3. 改为查询is_featured=true的装备
4. 修改轮播间隔为5秒
5. 更新注释

**代码提示**：

**3.1 移除硬编码的FEATURED_EQUIPMENT_NAMES**：
```javascript
// 删除这几行
// const FEATURED_EQUIPMENT_NAMES = [
//   '福建舰',
//   '歼-20',
//   '055型驱逐舰',
//   '东风-41',
// ]
```

**3.2 修改查询条件**：
```javascript
// 获取精选装备数据（is_featured=true）
useEffect(() => {
  async function fetchFeaturedEquipments() {
    try {
      const { data, error } = await supabase
        .from('equipments')
        .select('*')
        .eq('is_featured', true) // 只查询精选装备
        .order('order', { ascending: true })

      if (error) {
        console.error('获取精选装备失败:', error)
        return
      }

      setEquipments(data || [])
    } catch (err) {
      console.error('获取精选装备出错:', err)
    } finally {
      setLoading(false)
    }
  }

  fetchFeaturedEquipments()
}, [])
```

**3.3 修改轮播间隔为5秒**：
```javascript
// 自动轮播
useEffect(() => {
  if (equipments.length <= 1) return

  const timer = setInterval(() => {
    setCurrentIndex((prev) => (prev + 1) % equipments.length)
  }, 5000) // 改为5秒（原来是15秒）

  return () => clearInterval(timer)
}, [equipments.length])
```

**3.4 更新组件注释**：
```javascript
/**
 * HeroSection 组件 - Hero大图区
 *
 * 功能：
 * 1. 显示精选装备的大图（is_featured=true）
 * 2. 底部渐变蒙层叠加文字
 * 3. 左右切换箭头（手动切换）
 * 4. 自动轮播（每5秒切换）
 * 5. 管理员可在添加/编辑装备时勾选"设为精选装备"
 */
```

**验收标准**：
- [ ] 移除了FEATURED_EQUIPMENT_NAMES
- [ ] 查询is_featured=true的装备
- [ ] 轮播间隔改为5秒
- [ ] 只显示勾选了精选的装备
- [ ] 轮播动画流畅

---

### 任务4：在EquipmentCard显示"精选"标记（可选）
**时间**：5分钟

**工作内容**：
1. 修改 `src/components/equipment/EquipmentCard.jsx`
2. 在管理员模式下显示"精选"标记
3. 方便管理员识别哪些装备是精选

**代码提示**：

```jsx
function EquipmentCard({ equipment, onClick, isDragging = false, dragHandleProps }) {
  const { isAdmin } = useAuthStore()
  const { name, summary, thumbnail_url, is_featured } = equipment // 解构is_featured

  // ... getCardImage()

  return (
    <div
      onClick={onClick}
      className={`relative rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-200 hover:scale-105 cursor-pointer ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      {/* 管理员模式：精选标记 + 拖动手柄 */}
      {isAdmin && (
        <div className="absolute top-2 right-2 flex items-center gap-2 z-10">
          {/* 精选标记 */}
          {is_featured && (
            <span className="bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-medium shadow-sm">
              ⭐ 精选
            </span>
          )}

          {/* 拖动手柄 */}
          <div
            {...(dragHandleProps || {})}
            className="text-white/80 hover:text-white bg-black/30 rounded-full w-8 h-8 flex items-center justify-center backdrop-blur-sm cursor-move"
            onClick={(e) => e.stopPropagation()}
          >
            ☰
          </div>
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
- [ ] 精选装备显示"⭐ 精选"标记
- [ ] 只在管理员模式显示
- [ ] 标记样式美观（黄色背景）
- [ ] 不影响拖动手柄

---

### 任务5：测试功能
**时间**：5分钟

**测试清单**：

**5.1 添加装备测试**：
```
□ 点击"添加装备"
□ 勾选"⭐ 设为精选装备"
□ 填写其他信息
□ 保存
□ 新装备出现在Hero区轮播中
```

**5.2 编辑装备测试**：
```
□ 进入装备详情页
□ 点击"编辑装备"
□ 修改"设为精选装备"复选框（勾选/取消勾选）
□ 保存
□ Hero区轮播正确更新
```

**5.3 Hero轮播测试**：
```
□ Hero区只显示精选装备
□ 轮播间隔为5秒
□ 可以手动左右切换
□ 轮播指示器正确显示
□ 轮播动画流畅
```

**5.4 精选标记测试**：
```
□ 管理员模式看到"⭐ 精选"标记
□ 访客模式不显示标记
□ 标记只出现在精选装备上
```

**验收标准**：
- [ ] 所有测试项通过
- [ ] 无Console错误
- [ ] 功能符合预期

---

## 📊 数据流程图

```
管理员添加/编辑装备
    ↓
勾选"⭐ 设为精选装备"
    ↓
is_featured = true
    ↓
保存到Supabase
    ↓
HeroSection查询 is_featured=true
    ↓
轮播显示精选装备（5秒切换）
```

---

## 🎨 UI/UX 设计

### 复选框样式
- 使用Tailwind默认样式
- 文案清晰："⭐ 设为精选装备（在首页Hero区轮播展示）"
- 可点击标签（cursor-pointer）

### 精选标记
- 黄色背景（bg-yellow-400）
- 深黄色文字（text-yellow-900）
- 圆角pill形状（rounded-full）
- 只有管理员看到

---

## ⚠️ 开发注意事项

1. **字段默认值**：
   - is_featured默认为FALSE
   - 只有明确勾选才是精选

2. **查询优化**：
   - HeroSection只查询is_featured=true的装备
   - 减少数据传输量

3. **轮播间隔**：
   - 改为5秒（原来是15秒）
   - 更符合用户浏览习惯

4. **权限控制**：
   - 精选标记只在管理员模式显示
   - 访客看不到标记

5. **编辑功能**：
   - 编辑装备时可以修改精选状态
   - 实时更新Hero轮播

---

## 📦 需要修改的现有文件

1. **Supabase** - 添加is_featured字段（SQL）
2. `src/components/admin/AddEquipmentForm.jsx` - 添加复选框
3. `src/components/layout/HeroSection.jsx` - 改查询条件
4. `src/components/equipment/EquipmentCard.jsx` - 显示精选标记（可选）

---

## ✅ 最终验收标准

### 功能验收
- [ ] is_featured字段添加成功
- [ ] 添加装备时可以勾选"设为精选装备"
- [ ] 编辑装备时可以修改精选状态
- [ ] Hero区只轮播精选装备
- [ ] 轮播间隔改为5秒
- [ ] 精选装备显示"⭐ 精选"标记（管理员）

### 代码质量
- [ ] 代码符合项目规范
- [ ] 复选框样式美观
- [ ] 查询逻辑正确
- [ ] 无Console错误

### 用户体验
- [ ] 添加/编辑流程直观
- [ ] 精选标记清晰可见
- [ ] 轮播流畅自然
- [ ] 权限控制正确

---

## 📝 完成后请通知主管

**提交清单**：
1. 确认所有任务已完成
2. 代码已提交到Git
3. 简短说明实现的功能
4. 通知主管进行验收

**示例**：
```
✅ is_featured精选功能已完成
- 添加了is_featured字段
- 添加/编辑表单支持精选复选框
- Hero区只轮播精选装备（5秒）
- 精选装备显示"⭐ 精选"标记
- 代码已提交，请Review
```

---

## 🎯 下一步

完成后可以：
- 提交所有代码（阶段10 + is_featured功能）
- 创建tag v0.10
- 准备下一阶段功能

---

**最后更新**：2026-01-27
**任务负责人**：Cursor
**审核人**：Claude Sonnet

加油！💪 这个功能很实用，完成后就可以灵活控制Hero轮播了！
