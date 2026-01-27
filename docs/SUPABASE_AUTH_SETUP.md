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

---

**注意事项**：

- Supabase Auth默认使用session storage
- 关闭浏览器后自动退出（符合PRD要求）
- 邮箱和密码通过HTTPS传输
- 密码不在前端存储
- 使用Supabase的JWT token验证
