# 腾讯云部署 - 快速开始

这是一个快速上手指南，帮助你在 10 分钟内完成腾讯云 COS + CDN 部署。

## 前置条件

- 已有腾讯云账号
- 已有 Supabase 项目（用于后端服务）
- 已有域名（可选，但推荐）

## 第一步：获取腾讯云密钥

1. 访问 [腾讯云访问密钥页面](https://console.cloud.tencent.com/cam/capi)
2. 如果没有密钥，点击"新建密钥"
3. 复制 `SecretId` 和 `SecretKey`（**重要：请妥善保管**）

## 第二步：创建 COS 存储桶

1. 访问 [COS 控制台](https://console.cloud.tencent.com/cos)
2. 点击"创建存储桶"
3. 填写配置：
   - **名称**：例如 `my-website-1234567890`（注意要加上你的 APPID）
   - **地域**：选择离你最近的地域（如广州）
   - **访问权限**：选择"公共读，私有写"
4. 点击"创建"

**记住你的存储桶名称！** 格式类似：`my-website-1234567890`

## 第三步：配置环境变量

在项目根目录下创建 `.env` 文件：

```bash
cp .env.example .env
```

编辑 `.env` 文件，添加腾讯云配置：

```env
# Supabase 配置（已有）
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-key

# 腾讯云配置（新增）
TENCENT_COS_SECRET_ID=你的SecretId
TENCENT_COS_SECRET_KEY=你的SecretKey
TENCENT_COS_BUCKET=你的存储桶名称（如：my-website-1234567890）
TENCENT_COS_REGION=ap-guangzhou
```

## 第四步：安装依赖

```bash
npm install
```

这会安装腾讯云 COS SDK（`cos-nodejs-sdk-v5`）。

## 第五步：构建并部署

```bash
npm run build:deploy
```

这个命令会：
1. 运行 `npm run build` 构建项目
2. 自动上传 `dist/` 目录到 COS
3. 显示上传进度和结果

## 第六步：配置静态网站托管

1. 在 [COS 控制台](https://console.cloud.tencent.com/cos) 中，点击你的存储桶
2. 左侧菜单选择"基础配置" → "静态网站"
3. 点击"编辑"，开启静态网站托管
4. 设置索引文档为 `index.html`
5. 保存

现在你可以通过 COS 的静态网站域名访问了！

域名格式类似：
```
https://my-website-1234567890.cos.ap-guangzhou.myqcloud.com
```

## 第七步：配置 CDN（可选但推荐）

让网站访问更快！

1. 访问 [CDN 控制台](https://console.cloud.tencent.com/cdn)
2. 点击"添加域名"
3. 配置：
   - **加速域名**：你的域名（如 `www.example.com`）
   - **业务类型**：静态加速
   - **源站类型**：COS 域名
   - **源站地址**：选择你的 COS 存储桶
4. 点击"提交"
5. 在域名 DNS 管理中添加 CNAME 记录（指向 CDN 提供的域名）

在 `.env` 文件中添加 CDN 域名：

```env
TENCENT_CDN_DOMAIN=www.example.com
```

再次运行部署：

```bash
npm run build:deploy
```

现在可以通过 `https://www.example.com` 访问了！

## 第八步：配置 Supabase CORS

重要！否则 API 请求会失败。

1. 访问 [Supabase Dashboard](https://app.supabase.com/)
2. 选择你的项目
3. 进入 Settings → API
4. 在 "CORS allowed origins" 中添加：
   - 你的 CDN 域名（如 `https://www.example.com`）
   - 或者 COS 静态网站域名
5. 保存

## 常见问题

### 1. 部署失败：缺少配置

确保 `.env` 文件存在且包含所有必需的配置：
- TENCENT_COS_SECRET_ID
- TENCENT_COS_SECRET_KEY
- TENCENT_COS_BUCKET
- TENCENT_COS_REGION

### 2. 上传成功但无法访问

检查存储桶权限：
1. 在 COS 控制台中，检查存储桶是否设置为"公共读"
2. 确认已开启静态网站托管

### 3. API 请求失败

检查 Supabase CORS 配置：
1. 在 Supabase Dashboard 中添加你的域名到白名单
2. 确保域名协议（http/https）一致

### 4. CDN 访问慢

CDN 配置生效需要时间：
- 通常 10-30 分钟
- 可以在 CDN 控制台查看域名状态
- 确认域名 DNS 解析已生效

## 下一步

- 查看完整文档：[腾讯云部署指南](./DEPLOY_TENCENT.md)
- 了解高级配置：多环境部署、缓存策略、性能优化
- 配置 CI/CD 自动部署

## 技术支持

遇到问题？查看：
- [常见问题](./DEPLOY_TENCENT.md#常见问题)
- [腾讯云 COS 文档](https://cloud.tencent.com/document/product/436)
- [腾讯云 CDN 文档](https://cloud.tencent.com/document/product/228)

---

祝部署顺利！🚀
