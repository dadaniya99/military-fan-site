# Supabase Storage 配置指南

本文档说明如何配置 Supabase Storage 以支持装备图片上传功能。

---

## 📋 前置要求

- 已登录 Supabase Dashboard
- 已有 Supabase 项目

---

## 🎯 配置步骤

### 步骤1：创建 Storage Bucket

1. 登录 [Supabase Dashboard](https://app.supabase.com/)
2. 选择你的项目
3. 点击左侧导航栏的 **"Storage"**
4. 点击 **"New bucket"** 按钮
5. 填写以下信息：
   - **Name**: `equipment-images`
   - **Public bucket**: ✅ **勾选**（允许公开访问）
6. 点击 **"Create bucket"**

### 步骤2：配置 RLS 策略（Row Level Security）

创建 bucket 后，需要配置访问权限：

1. 在 Storage 页面，找到 `equipment-images` bucket
2. 点击 bucket 名称进入详情页
3. 点击 **"Policies"** 标签
4. 点击 **"New Policy"** 或使用 SQL Editor 执行以下 SQL：

#### 策略1：允许所有人查看图片

```sql
-- 允许所有人查看图片
CREATE POLICY "允许所有人查看图片"
ON storage.objects FOR SELECT
USING ( bucket_id = 'equipment-images' );
```

#### 策略2：允许认证用户上传图片

```sql
-- 允许认证用户上传图片
CREATE POLICY "允许认证用户上传图片"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'equipment-images' AND
  auth.role() = 'authenticated'
);
```

#### 策略3：允许认证用户删除图片

```sql
-- 允许认证用户删除图片
CREATE POLICY "允许认证用户删除图片"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'equipment-images' AND
  auth.role() = 'authenticated'
);
```

#### 策略4：允许认证用户更新图片（可选）

```sql
-- 允许认证用户更新图片
CREATE POLICY "允许认证用户更新图片"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'equipment-images' AND
  auth.role() = 'authenticated'
);
```

---

## ✅ 验证配置

### 测试1：检查 Bucket 是否创建成功

1. 在 Storage 页面，应该能看到 `equipment-images` bucket
2. bucket 状态应该显示为 **"Public"**

### 测试2：测试上传功能

1. 登录管理员账号
2. 点击"添加装备"按钮
3. 尝试上传一张图片
4. 如果上传成功，说明配置正确

### 测试3：检查图片访问

上传成功后，图片应该可以通过公共 URL 访问。URL 格式类似：
```
https://[your-project].supabase.co/storage/v1/object/public/equipment-images/equipment-thumbnails/[timestamp].[ext]
```

---

## 🔒 安全说明

### 当前配置（开发环境）

- ✅ 所有人可以查看图片（公开访问）
- ✅ 只有认证用户（管理员）可以上传/删除图片

### 生产环境建议

如果需要更严格的权限控制，可以：

1. **限制图片访问**：移除"允许所有人查看图片"策略，改为仅认证用户可查看
2. **添加文件大小限制**：在 Supabase Dashboard 中配置 bucket 的文件大小限制
3. **添加文件类型限制**：在应用层验证文件类型（已在 `ImageUpload.jsx` 中实现）

---

## 🐛 常见问题

### 问题1：上传失败，提示权限不足

**解决方案**：
- 检查是否已登录管理员账号
- 检查 RLS 策略是否正确配置
- 确认 bucket 名称是否为 `equipment-images`

### 问题2：图片上传成功但无法访问

**解决方案**：
- 确认 bucket 已设置为 **Public**
- 检查图片 URL 是否正确
- 在 Supabase Dashboard 中查看 Storage 文件列表，确认文件已上传

### 问题3：上传时提示 bucket 不存在

**解决方案**：
- 确认 bucket 名称拼写正确：`equipment-images`
- 检查 bucket 是否已创建
- 刷新页面后重试

---

## 📝 相关文件

- `src/components/admin/ImageUpload.jsx` - 图片上传组件
- `src/components/admin/AddEquipmentForm.jsx` - 添加装备表单（使用 ImageUpload）

---

## 🎯 下一步

配置完成后，可以：
1. 测试添加装备功能
2. 上传图片验证功能
3. 查看图片是否正常显示

---

**最后更新**：2026-01-27  
**文档维护者**：Cursor
