# Supabase 配置指南

## 步骤1：创建 Supabase 项目

1. 访问 [Supabase官网](https://supabase.com)
2. 注册账号并登录
3. 点击 "New Project"
4. 填写项目信息：
   - **Name**: 小白军迷科普站
   - **Database Password**: 设置一个强密码（请保存好）
   - **Region**: 选择离你最近的区域（如 Singapore 或 Tokyo）
5. 点击 "Create new project"，等待项目创建完成（约1-2分钟）

---

## 步骤2：获取 API 密钥

1. 在项目仪表板，左侧菜单点击 **Settings** → **API**
2. 复制以下信息：
   - **Project URL**: 类似 `https://xxxxx.supabase.co`
   - **anon public**: 类似 `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

---

## 步骤3：创建本地环境变量文件

1. 在项目根目录创建 `.env` 文件：
   ```bash
   cp .env.example .env
   ```

2. 编辑 `.env` 文件，填入刚才复制的配置：
   ```env
   VITE_SUPABASE_URL=你的-project-url
   VITE_SUPABASE_ANON_KEY=你的-anon-key
   ```

**示例**：
```env
VITE_SUPABASE_URL=https://abcdefg.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmciLCJicmFuZCI6InByb2R1Y3Rpb24iLCJpYXQiOjE2MzAwMDAwMDAsImV4cCI6MTk0NTAwMDAwMH0.xxx
```

---

## 步骤4：执行数据库脚本

### 方法1：使用 Supabase SQL Editor（推荐）

1. 在 Supabase 项目仪表板，左侧菜单点击 **SQL Editor**
2. 点击 "New query"
3. 复制 `supabase/schema.sql` 文件的内容
4. 粘贴到 SQL Editor 中
5. 点击 "Run" 执行
6. 等待执行完成，应该看到 "Success" 提示

### 方法2：使用 Supabase CLI（高级）

如果你安装了 Supabase CLI：
```bash
# 安装 Supabase CLI（如果未安装）
npm install -g supabase

# 链接到你的项目
supabase link --project-ref 你的项目ID

# 执行SQL脚本
supabase db push
```

---

## 步骤5：验证配置

1. 启动开发服务器：
   ```bash
   npm run dev
   ```

2. 打开浏览器控制台（F12），检查是否有错误

3. 如果一切正常，访问网站应该能看到：
   - ✅ 装备列表（福建舰、歼-20等示例数据）
   - ✅ 新闻轮播
   - ✅ 无控制台错误

---

## 常见问题

### Q1: 提示 "缺少Supabase配置"
**A**: 检查 `.env` 文件是否存在，且配置正确

### Q2: 提示 "权限不足" 或 "RLS policy"
**A**: 确保 SQL 脚本中的 RLS 策略已正确执行

### Q3: 无法连接数据库
**A**:
- 检查网络连接
- 确认 Supabase 项目状态（暂停/暂停）
- 检查 `.env` 文件中的 URL 和 Key 是否正确

---

## 下一步

配置完成后，告诉我，我们继续 **阶段1：基础布局 + US-01装备列表展示**！
