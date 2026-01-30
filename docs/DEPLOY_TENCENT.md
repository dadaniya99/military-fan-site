# 腾讯云 COS + CDN 部署指南

本文档介绍如何将项目部署到腾讯云 COS + CDN，实现国内快速访问。

## 目录

- [前置要求](#前置要求)
- [配置步骤](#配置步骤)
- [部署流程](#部署流程)
- [常见问题](#常见问题)
- [高级配置](#高级配置)

---

## 前置要求

### 1. 腾讯云账号

- 已注册腾讯云账号：https://cloud.tencent.com/
- 完成实名认证

### 2. 开通服务

- **COS（对象存储）**：https://console.cloud.tencent.com/cos
- **CDN（内容分发网络）**：https://console.cloud.tencent.com/cdn

### 3. 获取访问密钥

访问密钥用于程序化调用腾讯云 API。

1. 打开 [访问密钥页面](https://console.cloud.tencent.com/cam/capi)
2. 点击"新建密钥"或查看已有密钥
3. 记录 `SecretId` 和 `SecretKey`

**注意**：请妥善保管密钥，不要提交到 Git 仓库！

---

## 配置步骤

### 方式一：使用环境变量（推荐）

这种方式更安全，适合团队协作和 CI/CD。

1. 复制环境变量示例文件：
   ```bash
   cp .env.example .env
   ```

2. 编辑 `.env` 文件，填写腾讯云配置：
   ```env
   # ==================== 腾讯云 COS + CDN 配置 ====================
   TENCENT_COS_SECRET_ID=你的SecretId
   TENCENT_COS_SECRET_KEY=你的SecretKey
   TENCENT_COS_BUCKET=your-bucket-name-1234567890
   TENCENT_COS_REGION=ap-guangzhou
   TENCENT_CDN_DOMAIN=your-cdn-domain.com
   ```

### 方式二：使用配置文件

适合本地开发使用。

1. 复制配置示例文件：
   ```bash
   cp tencent.config.js.example tencent.config.js
   ```

2. 编辑 `tencent.config.js`，填写配置信息

---

## 部署流程

### 1. 创建 COS 存储桶

1. 登录 [COS 控制台](https://console.cloud.tencent.com/cos)
2. 点击"创建存储桶"
3. 配置存储桶：
   - **名称**：例如 `military-fan-site-1234567890`
   - **地域**：选择距离用户最近的地域（如广州、上海、北京）
   - **访问权限**：选择"公共读，私有写"
4. 点击"创建"

### 2. 配置静态网站托管

1. 在存储桶列表中，点击刚创建的存储桶
2. 左侧菜单选择"基础配置" → "静态网站"
3. 点击"编辑"，开启静态网站托管
4. 设置：
   - **索引文档**：`index.html`
   - **错误文档**：`404.html`
5. 保存配置

### 3. 配置 CORS（跨域资源共享）

如果需要从其他域名访问 Supabase API，需要配置 CORS。

1. 在存储桶配置中，选择"安全管理" → "跨域访问 CORS 设置"
2. 添加规则：
   - **来源**：`https://your-cdn-domain.com`（或 `*` 用于测试）
   - **允许的 Method**：`GET`, `HEAD`, `POST`, `PUT`, `DELETE`
   - **允许的 Header**：`*`
   - **暴露的 Header**：`ETag`, `Content-Length`
   - **超时时间**：`600` 秒
3. 保存配置

### 4. 配置 CDN 加速（可选但推荐）

1. 登录 [CDN 控制台](https://console.cloud.tencent.com/cdn)
2. 点击"添加域名"
3. 配置：
   - **加速域名**：你的域名（如 `www.example.com`）
   - **业务类型**：静态加速
   - **源站类型**：COS 域名
   - **源站地址**：选择你的 COS 存储桶
4. 点击"提交"

5. 配置域名解析：
   - 在 CDN 域名详情页，找到 CNAME 记录
   - 在你的域名 DNS 管理中添加 CNAME 记录
   - 等待 DNS 生效（通常 10-30 分钟）

### 5. 配置 Supabase CORS

如果使用 CDN 域名访问，需要在 Supabase 中添加 CDN 域名到白名单。

1. 登录 [Supabase Dashboard](https://app.supabase.com/)
2. 选择你的项目
3. 进入 Settings → API
4. 在 "CORS allowed origins" 中添加：
   ```
   https://your-cdn-domain.com
   ```
5. 保存配置

### 6. 安装依赖并部署

1. 安装依赖（首次部署需要）：
   ```bash
   npm install
   ```

2. 构建项目：
   ```bash
   npm run build
   ```

3. 部署到 COS：
   ```bash
   npm run deploy:tencent
   ```

4. 或者一键构建+部署：
   ```bash
   npm run build:deploy
   ```

---

## 部署输出示例

部署脚本会显示详细的进度和结果：

```
============================================================
腾讯云 COS + CDN 自动化部署
============================================================

[INFO] 配置加载完成
[INFO] 构建产物目录: D:\Users\user\Documents\Cursor\小白军迷科普站\dist
[INFO] 找到 25 个文件

[INFO] COS SDK 初始化完成

配置信息：
  Bucket: military-fan-site-1234567890
  Region: ap-guangzhou
  Path: (根目录)
  CDN: www.example.com

准备上传 25 个文件...

[████████████████████████████████████████] 100% 25/25 (12.5 files/s, 2s remaining)

[INFO] 开始刷新 CDN 缓存...
[SUCCESS] CDN 缓存刷新成功: https://www.example.com/*

============================================================
部署结果汇总
============================================================

统计信息：
  成功上传: 25 个文件
  跳过文件: 0 个文件
  失败文件: 0 个文件
  总耗时: 5.23 秒

  总大小: 1.85 MB

访问地址：
  https://www.example.com

============================================================

[SUCCESS] 部署成功！
```

---

## 常见问题

### 1. 部署失败：配置验证失败

**错误信息**：
```
[ERROR] 配置验证失败：
  - 缺少 COS SecretId
  - 缺少 COS SecretKey
```

**解决方法**：
- 检查 `.env` 文件是否存在
- 确认环境变量已正确填写
- 如果使用配置文件，确保 `tencent.config.js` 存在且格式正确

### 2. 部署失败：构建产物目录不存在

**错误信息**：
```
[ERROR] 构建产物目录不存在: dist
```

**解决方法**：
```bash
npm run build
```

### 3. 上传失败：权限不足

**错误信息**：
```
AccessDenied: 没有权限访问该资源
```

**解决方法**：
- 检查 SecretId 和 SecretKey 是否正确
- 确认密钥具有 COS 的读写权限
- 在访问管理中检查密钥的权限策略

### 4. CDN 无法访问

**可能原因**：
- 域名解析未生效
- CDN 配置错误
- 存储桶权限设置错误

**排查步骤**：
1. 检查域名 DNS 解析是否正确
2. 在 CDN 控制台查看域名状态
3. 直接访问 COS 原始域名测试：
   ```
   https://your-bucket-name.cos.ap-guangzhou.myqcloud.com
   ```

### 5. API 请求失败（CORS 错误）

**错误信息**：
```
Access to fetch at 'https://xxx.supabase.co' from origin 'https://your-cdn.com' has been blocked by CORS policy
```

**解决方法**：
- 在 Supabase Dashboard 中添加 CDN 域名到 CORS 白名单
- 参考 [配置 Supabase CORS](#5-配置-supabase-cors)

### 6. 图片无法加载

**可能原因**：
- Content-Type 设置错误
- 文件未正确上传
- 路径错误

**解决方法**：
- 检查 COS 控制台确认文件已上传
- 查看文件的 Content-Type 是否正确
- 使用浏览器开发者工具检查实际请求路径

---

## 高级配置

### 1. 多环境部署

为不同环境（开发、测试、生产）配置不同的存储桶。

在 `tencent.config.js` 中：

```javascript
export const environments = {
  development: {
    cos: {
      bucket: 'dev-bucket-1234567890',
      path: 'dev/',
    },
    cdn: {
      domain: 'dev.example.com',
    },
  },
  production: {
    cos: {
      bucket: 'prod-bucket-1234567890',
      path: '',
    },
    cdn: {
      domain: 'www.example.com',
    },
  },
};
```

### 2. 自定义缓存策略

在 `tencent.config.js` 中修改 `fileTypes` 配置：

```javascript
fileTypes: {
  html: {
    contentType: 'text/html; charset=utf-8',
    cacheControl: 'no-cache', // HTML 不缓存
  },
  css: {
    contentType: 'text/css; charset=utf-8',
    cacheControl: 'public, max-age=31536000', // 1年
  },
  // ... 更多配置
}
```

### 3. 调整上传并发数

在配置文件中修改 `concurrent` 参数：

```javascript
deploy: {
  concurrent: 10, // 同时上传 10 个文件（默认 5）
}
```

**注意**：
- 并发数越大，上传越快，但占用更多网络带宽和内存
- 建议根据网络情况调整（5-10 为宜）

### 4. 跳过已存在的文件

增量部署模式，只上传变化的文件：

```javascript
deploy: {
  skipExisting: true, // 启用增量上传（默认启用）
}
```

**工作原理**：
- 对比本地和远程文件的大小
- 如果大小相同，跳过上传
- 如果大小不同，重新上传

### 5. 部署到子目录

如果网站部署到域名的子路径：

```javascript
cos: {
  path: 'web/', // 所有文件上传到 web/ 目录下
}
```

访问地址变为：`https://www.example.com/web/`

同时需要更新 `vite.config.js`：

```javascript
base: '/web/',
```

---

## 部署脚本功能详解

### 部署流程

```
1. 加载配置（环境变量或配置文件）
2. 验证配置完整性
3. 检查 dist/ 目录是否存在
4. 扫描所有待上传文件
5. 初始化 COS SDK
6. 并发上传文件到 COS
   - 自动设置 Content-Type
   - 自动设置缓存策略
   - 显示上传进度
7. 刷新 CDN 缓存
8. 显示部署结果和访问地址
```

### 支持的文件类型

脚本会自动识别并设置正确的 Content-Type：

| 扩展名 | Content-Type |
|--------|--------------|
| .html, .htm | text/html |
| .css | text/css |
| .js, .mjs | application/javascript |
| .json | application/json |
| .png | image/png |
| .jpg, .jpeg | image/jpeg |
| .gif | image/gif |
| .svg | image/svg+xml |
| .woff, .woff2 | font/woff2 |
| .ttf | font/ttf |
| .mp4 | video/mp4 |
| .pdf | application/pdf |

### 缓存策略

- **HTML 文件**：不缓存（`no-cache`）
- **JS/CSS 文件**：长期缓存（`max-age=31536000`，1年）
- **图片/字体**：长期缓存（`max-age=31536000`，1年）
- **JSON 文件**：中期缓存（`max-age=86400`，1天）
- **其他文件**：中期缓存（`max-age=86400`，1天）

---

## 监控和日志

### 查看上传日志

部署脚本会输出详细的日志，包括：

- 当前上传的文件
- 上传速度和剩余时间
- 成功/失败/跳过的文件统计
- 总文件大小和耗时

### 失败重试

如果某些文件上传失败：

- 脚本会继续上传其他文件（`continueOnError: true`）
- 最后会显示所有失败的文件列表
- 可以根据错误信息排查问题后重新部署

### 查看部署历史

在 COS 控制台中：

1. 进入存储桶
2. 选择"文件列表"
3. 可以查看所有已上传的文件
4. 查看文件的上传时间和大小

---

## 成本优化

### COS 计费说明

- **存储费用**：按存储容量计费（GB/月）
- **请求费用**：按 API 调用次数计费
- **流量费用**：按外网下行流量计费

### CDN 计费说明

- **流量费用**：按 CDN 下行流量计费
- **请求费用**：按请求次数计费

### 优化建议

1. **启用 CDN**：CDN 流量费用通常比直接从 COS 访问更低
2. **设置合理的缓存策略**：减少重复请求
3. **压缩资源**：Vite 会自动压缩 JS/CSS
4. **图片优化**：使用 WebP 格式，压缩图片大小

---

## 安全建议

### 1. 保护访问密钥

- **不要**将密钥提交到 Git 仓库
- **使用**环境变量或配置文件（添加到 .gitignore）
- **定期**轮换密钥
- **使用**子账号，并授予最小权限

### 2. 存储桶安全

- 设置为"公共读，私有写"
- 启用防盗链（Referer 白名单）
- 启用 HTTPS 访问
- 定期审查访问日志

### 3. CDN 安全

- 启用 HTTPS（需要配置 SSL 证书）
- 配置防盗链
- 设置访问频率限制
- 启用 IP 黑白名单

---

## 相关链接

- [腾讯云 COS 文档](https://cloud.tencent.com/document/product/436)
- [腾讯云 CDN 文档](https://cloud.tencent.com/document/product/228)
- [COS SDK for Node.js](https://cloud.tencent.com/document/product/436/8629)
- [Supabase 官方文档](https://supabase.com/docs)

---

## 技术支持

如有问题，请联系项目维护者或查阅相关文档。
