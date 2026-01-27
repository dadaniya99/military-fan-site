# Supabase RLS (Row Level Security) 配置指南

## 问题说明

如果拖动排序功能显示"顺序已保存"但实际没有保存，很可能是 RLS 策略没有正确配置。

## 解决方案

### 步骤1：打开 Supabase SQL Editor

1. 登录 Supabase Dashboard
2. 进入你的项目
3. 点击左侧菜单的 **SQL Editor**
4. 点击 **New query**

### 步骤2：执行以下 SQL 脚本

```sql
-- ============================================
-- 配置 equipments 表的 RLS 策略
-- ============================================

-- 1. 启用 RLS
ALTER TABLE equipments ENABLE ROW LEVEL SECURITY;

-- 2. 允许所有人（包括匿名用户）读取装备数据
CREATE POLICY "允许所有人读取装备"
ON equipments
FOR SELECT
TO public
USING (true);

-- 3. 允许已认证用户更新装备（包括order字段）
CREATE POLICY "允许已认证用户更新装备"
ON equipments
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- 4. 允许已认证用户插入装备
CREATE POLICY "允许已认证用户插入装备"
ON equipments
FOR INSERT
TO authenticated
WITH CHECK (true);

-- 5. 允许已认证用户删除装备
CREATE POLICY "允许已认证用户删除装备"
ON equipments
FOR DELETE
TO authenticated
USING (true);
```

### 步骤3：验证配置

执行完 SQL 后，检查：

1. 在 Supabase Dashboard 中，点击 **Authentication** → **Policies**
2. 找到 `equipments` 表
3. 确认有以下策略：
   - ✅ 允许所有人读取装备 (SELECT)
   - ✅ 允许已认证用户更新装备 (UPDATE)
   - ✅ 允许已认证用户插入装备 (INSERT)
   - ✅ 允许已认证用户删除装备 (DELETE)

### 步骤4：测试

1. 在网站上登录管理员账号
2. 尝试拖动排序装备
3. 切换到其他标签页，再切换回来
4. 检查顺序是否已保存

---

## 如果仍然失败

### 检查1：确认已登录

打开浏览器控制台（F12），执行：
```javascript
// 检查 Supabase session
const { data: { session } } = await supabase.auth.getSession()
console.log('Session:', session)
```

如果 `session` 为 `null`，说明未登录，请先登录。

### 检查2：查看控制台日志

拖动排序后，查看浏览器控制台的日志：
- 应该看到 "准备保存顺序，装备数量: X"
- 应该看到 "成功更新 X/X 个装备的顺序"

如果看到 "成功更新 0/X"，说明更新操作被 RLS 策略拒绝了。

### 检查3：临时禁用 RLS（仅用于测试）

⚠️ **警告**：仅用于测试，生产环境请使用正确的 RLS 策略！

```sql
-- 临时禁用 RLS（仅用于测试）
ALTER TABLE equipments DISABLE ROW LEVEL SECURITY;
```

如果禁用 RLS 后可以保存，说明问题确实是 RLS 策略配置问题。

---

## 推荐的安全配置

对于生产环境，建议使用更严格的策略：

```sql
-- 更严格的策略：只允许管理员更新
CREATE POLICY "只允许管理员更新装备"
ON equipments
FOR UPDATE
TO authenticated
USING (
  -- 这里可以添加管理员检查逻辑
  -- 例如：检查用户的 email 或 role
  auth.jwt() ->> 'email' = 'admin@example.com'
)
WITH CHECK (
  auth.jwt() ->> 'email' = 'admin@example.com'
);
```

---

**最后更新**：2026-01-26
