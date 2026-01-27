# Hero区轮播功能改进

> **目标**：让Hero区轮播展示所有装备的缩略图，而不是硬编码的精选装备

**预估时间**：15-20分钟
**优先级**：⭐⭐⭐⭐
**负责人**：Cursor
**审核人**：Claude

---

## 📋 需求说明

### 当前问题
1. 硬编码了4个精选装备名称（福建舰、歼-20、055型驱逐舰、东风-41）
2. 如果数据库里没有这些装备，轮播数量会减少
3. 无法自动展示新添加的装备

### 改进目标
1. **获取所有装备** - 从Supabase查询所有装备
2. **自动轮播** - 用所有装备的缩略图轮播
3. **缩短间隔** - 改为5秒切换（目前是15秒）
4. **展示数量** - 可以添加一个配置项，限制轮播数量（例如只轮播前10个）

---

## 🎯 实现方案

### 方案A：轮播所有装备（推荐）
```javascript
// 直接获取所有装备，按order排序
const { data } = await supabase
  .from('equipments')
  .select('*')
  .order('order', { ascending: true })
```

**优点**：
- 自动包含新添加的装备
- 不需要维护精选装备列表
- 每次添加装备都会出现在轮播中

**缺点**：
- 如果装备数量很多，轮播会很长

---

### 方案B：轮播前N个装备
```javascript
// 只获取前10个装备
const { data } = await supabase
  .from('equipments')
  .select('*')
  .order('order', { ascending: true })
  .limit(10)
```

**优点**：
- 控制轮播数量
- 管理员可以通过拖动调整哪些装备出现在轮播中

**缺点**：
- 需要管理员手动调整order

---

### 方案C：按标签轮播
```javascript
// 轮播当前标签页的装备
// 当用户切换标签页时，Hero区也切换到对应标签的装备
```

**优点**：
- Hero区和右侧列表联动
- 更符合用户浏览习惯

**缺点**：
- 实现稍复杂

---

## 🎯 推荐实现：方案A + 限制数量

采用**方案A**，但添加一个限制：

```javascript
const CAROUSEL_LIMIT = 10 // 最多轮播10个装备

useEffect(() => {
  async function fetchEquipments() {
    const { data } = await supabase
      .from('equipments')
      .select('*')
      .order('order', { ascending: true })
      .limit(CAROUSEL_LIMIT)

    setEquipments(data || [])
  }
  fetchEquipments()
}, [])
```

**为什么这样做**：
- ✅ 自动展示新装备（前10个）
- ✅ 管理员可以通过拖动调整哪些装备出现在轮播中
- ✅ 不会因为装备太多导致轮播过长

---

## 📝 具体修改

### 1. 移除硬编码的精选装备列表
```javascript
// 删除这行
const FEATURED_EQUIPMENT_NAMES = ['福建舰', '歼-20', '055型驱逐舰', '东风-41']
```

### 2. 修改数据获取逻辑
```javascript
// 获取装备数据（限制前10个）
const CAROUSEL_LIMIT = 10

useEffect(() => {
  async function fetchEquipments() {
    try {
      const { data, error } = await supabase
        .from('equipments')
        .select('*')
        .order('order', { ascending: true })
        .limit(CAROUSEL_LIMIT)

      if (error) {
        console.error('获取装备失败:', error)
        return
      }

      setEquipments(data || [])
    } catch (err) {
      console.error('获取装备出错:', err)
    } finally {
      setLoading(false)
    }
  }

  fetchEquipments()
}, [])
```

### 3. 修改轮播间隔为5秒
```javascript
const timer = setInterval(() => {
  setCurrentIndex((prev) => (prev + 1) % equipments.length)
}, 5000) // 5秒（原来是15秒）
```

### 4. 更新注释
```javascript
/**
 * HeroSection 组件 - Hero大图区
 *
 * 功能：
 * 1. 显示装备的大图（轮播前10个装备）
 * 2. 底部渐变蒙层叠加文字
 * 3. 左右切换箭头（手动切换）
 * 4. 自动轮播（每5秒切换）
 * 5. 管理员可通过拖动调整装备顺序，控制轮播内容
 */
```

---

## ✅ 验收标准

- [ ] 移除了硬编码的精选装备列表
- [ ] 从Supabase获取前10个装备
- [ ] 新添加的装备自动出现在轮播中
- [ ] 轮播间隔改为5秒
- [ ] 可以通过拖动调整装备顺序，控制轮播内容
- [ ] 轮播动画流畅

---

## 🎯 后续优化（可选）

### 1. 添加"设为精选"功能
在装备详情页添加"设为精选"按钮，将装备order设置为1-10之间。

### 2. 添加"跳过轮播"功能
添加一个字段`skip_hero`，某些装备不参加轮播。

### 3. 按标签轮播
Hero区根据当前选中的标签页显示对应装备。

---

**最后更新**：2026-01-27
**任务负责人**：Cursor
**审核人**：Claude Sonnet
