#!/usr/bin/env node

/**
 * 腾讯云 COS + CDN 自动化部署脚本
 *
 * 功能：
 * - 自动上传 dist/ 目录到腾讯云 COS
 * - 支持增量上传（只上传变化的文件）
 * - 自动设置 Content-Type 和缓存策略
 * - 上传完成后自动刷新 CDN 缓存
 * - 显示上传进度和详细日志
 *
 * 使用：
 * node deploy-tencent.js
 * 或
 * npm run deploy:tencent
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import COS from 'cos-nodejs-sdk-v5';
import dotenv from 'dotenv';

// 加载环境变量
dotenv.config();

// 获取当前文件的目录路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

// 日志工具
const log = {
  info: (msg) => console.log(`${colors.blue}[INFO]${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}[SUCCESS]${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}[WARNING]${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}[ERROR]${colors.reset} ${msg}`),
  progress: (msg) => console.log(`${colors.cyan}[PROGRESS]${colors.reset} ${msg}`),
};

// 进度条
class ProgressBar {
  constructor(total) {
    this.total = total;
    this.current = 0;
    this.width = 40;
    this.startTime = Date.now();
  }

  update(increment = 1) {
    this.current += increment;
    const progress = this.current / this.total;
    const filled = Math.round(this.width * progress);
    const empty = this.width - filled;
    const percentage = Math.round(progress * 100);

    // 计算速度和剩余时间
    const elapsed = (Date.now() - this.startTime) / 1000;
    const speed = this.current / elapsed;
    const remaining = (this.total - this.current) / speed;

    const bar = '█'.repeat(filled) + '░'.repeat(empty);
    process.stdout.write(
      `\r${colors.magenta}[${bar}] ${percentage}% ${colors.reset}` +
      `${this.current}/${this.total} ` +
      `(${speed.toFixed(1)} files/s, ${Math.round(remaining)}s remaining)`
    );

    if (this.current >= this.total) {
      console.log(); // 换行
    }
  }
}

// 加载配置
async function loadConfig() {
  let config;

  // 尝试加载 tencent.config.js
  const configPath = path.join(__dirname, 'tencent.config.js');

  if (fs.existsSync(configPath)) {
    try {
      const configModule = await import(`file://${configPath}`);
      config = configModule.default;
      log.info('已加载 tencent.config.js 配置文件');
    } catch (error) {
      log.warning(`加载配置文件失败: ${error.message}，将使用环境变量`);
    }
  }

  // 从环境变量读取配置
  const envConfig = {
    cos: {
      secretId: process.env.TENCENT_COS_SECRET_ID || '',
      secretKey: process.env.TENCENT_COS_SECRET_KEY || '',
      bucket: process.env.TENCENT_COS_BUCKET || '',
      region: process.env.TENCENT_COS_REGION || 'ap-guangzhou',
      path: process.env.TENCENT_COS_PATH || '',
      overwrite: true,
    },
    cdn: {
      domain: process.env.TENCENT_CDN_DOMAIN || '',
      refreshPath: '/*',
    },
    deploy: {
      distDir: 'dist',
      concurrent: 5,
      maxFileSize: 10,
      skipExisting: true,
      continueOnError: true,
      verbose: true,
    },
  };

  // 合并配置（环境变量优先）
  config = config || {};
  config.cos = { ...envConfig.cos, ...config.cos };
  config.cdn = { ...envConfig.cdn, ...config.cdn };
  config.deploy = { ...envConfig.deploy, ...config.deploy };

  return config;
}

// 验证配置
function validateConfig(config) {
  const errors = [];

  if (!config.cos.secretId) {
    errors.push('缺少 COS SecretId，请在环境变量中设置 TENCENT_COS_SECRET_ID 或在配置文件中设置');
  }
  if (!config.cos.secretKey) {
    errors.push('缺少 COS SecretKey，请在环境变量中设置 TENCENT_COS_SECRET_KEY 或在配置文件中设置');
  }
  if (!config.cos.bucket) {
    errors.push('缺少 COS Bucket，请在环境变量中设置 TENCENT_COS_BUCKET 或在配置文件中设置');
  }
  if (!config.cos.region) {
    errors.push('缺少 COS Region，请在环境变量中设置 TENCENT_COS_REGION 或在配置文件中设置');
  }

  if (errors.length > 0) {
    log.error('配置验证失败：');
    errors.forEach((err) => console.log(`  - ${err}`));
    console.log('');
    console.log('请按以下步骤配置：');
    console.log('1. 复制 tencent.config.js.example 为 tencent.config.js');
    console.log('2. 填写配置信息，或设置环境变量');
    console.log('3. 参考文档：https://cloud.tencent.com/document/product/436/10199');
    return false;
  }

  return true;
}

// 获取文件的 Content-Type
function getContentType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    '.html': 'text/html; charset=utf-8',
    '.htm': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.pdf': 'application/pdf',
    '.zip': 'application/zip',
    '.txt': 'text/plain; charset=utf-8',
  };

  return mimeTypes[ext] || 'application/octet-stream';
}

// 获取文件的缓存策略
function getCacheControl(filePath) {
  const ext = path.extname(filePath).toLowerCase();

  // HTML 文件不缓存
  if (['.html', '.htm'].includes(ext)) {
    return 'no-cache';
  }

  // 带有 hash 的资源文件（JS、CSS）可以长期缓存
  if (['.js', '.css', '.mjs'].includes(ext)) {
    return 'public, max-age=31536000, immutable';
  }

  // 图片、字体等静态资源长期缓存
  if (
    ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico', '.woff', '.woff2', '.ttf', '.eot'].includes(
      ext
    )
  ) {
    return 'public, max-age=31536000';
  }

  // JSON 文件缓存 1 天
  if (ext === '.json') {
    return 'public, max-age=86400';
  }

  // 其他文件缓存 1 天
  return 'public, max-age=86400';
}

// 递归获取所有文件
function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const filePath = path.join(dirPath, file);
    if (fs.statSync(filePath).isDirectory()) {
      arrayOfFiles = getAllFiles(filePath, arrayOfFiles);
    } else {
      arrayOfFiles.push(filePath);
    }
  });

  return arrayOfFiles;
}

// 上传单个文件
async function uploadFile(cos, config, localPath, remotePath) {
  const stats = fs.statSync(localPath);
  const fileSizeMB = stats.size / (1024 * 1024);

  // 检查文件大小
  if (fileSizeMB > config.deploy.maxFileSize) {
    log.warning(
      `文件 ${localPath} 大小为 ${fileSizeMB.toFixed(2)}MB，超过 ${config.deploy.maxFileSize}MB 限制`
    );
  }

  const contentType = getContentType(localPath);
  const cacheControl = getCacheControl(localPath);

  const params = {
    Bucket: config.cos.bucket,
    Region: config.cos.region,
    Key: remotePath,
    FilePath: localPath,
    ContentType: contentType,
    CacheControl: cacheControl,
    Headers: {
      'x-cos-meta-uploaded-by': 'deploy-tencent.js',
    },
  };

  try {
    if (config.deploy.verbose) {
      log.progress(`上传: ${path.basename(localPath)} -> ${remotePath}`);
    }

    await cos.sliceUploadFile(params);

    return {
      success: true,
      localPath,
      remotePath,
      size: stats.size,
    };
  } catch (error) {
    return {
      success: false,
      localPath,
      remotePath,
      error: error.message,
    };
  }
}

// 批量上传文件
async function uploadFiles(cos, config, files, baseDir) {
  log.info(`准备上传 ${files.length} 个文件...`);
  console.log('');

  const results = {
    success: [],
    failed: [],
    skipped: [],
  };

  const progressBar = new ProgressBar(files.length);

  // 并发上传
  const chunks = [];
  const chunkSize = config.deploy.concurrent;

  for (let i = 0; i < files.length; i += chunkSize) {
    chunks.push(files.slice(i, i + chunkSize));
  }

  for (const chunk of chunks) {
    const uploadPromises = chunk.map(async (localPath) => {
      // 计算远程路径（去掉 dist/ 前缀，添加配置的路径前缀）
      const relativePath = path.relative(baseDir, localPath);
      const remotePath = path.posix.join(config.cos.path, relativePath.replace(/\\/g, '/'));

      // 如果配置了跳过已存在的文件
      if (config.deploy.skipExisting) {
        try {
          const headParams = {
            Bucket: config.cos.bucket,
            Region: config.cos.region,
            Key: remotePath,
          };

          const data = await cos.headObject(headParams);
          const localStats = fs.statSync(localPath);

          if (data.ContentLength === localStats.size) {
            progressBar.update(1);
            results.skipped.push({
              localPath,
              remotePath,
              reason: '文件大小相同',
            });
            return;
          }
        } catch (error) {
          // 文件不存在，继续上传
        }
      }

      const result = await uploadFile(cos, config, localPath, remotePath);
      progressBar.update(1);

      if (result.success) {
        results.success.push(result);
      } else {
        results.failed.push(result);
      }

      return result;
    });

    await Promise.all(uploadPromises);
  }

  console.log('');

  return results;
}

// 刷新 CDN 缓存
async function refreshCDN(cos, config) {
  if (!config.cdn.domain) {
    log.warning('未配置 CDN 域名，跳过 CDN 缓存刷新');
    return;
  }

  log.info('开始刷新 CDN 缓存...');

  const refreshUrl = `https://${config.cdn.domain}${config.cdn.refreshPath}`;

  try {
    const params = {
      Url: refreshUrl,
    };

    await cos.cdnRefresh(params);
    log.success(`CDN 缓存刷新成功: ${refreshUrl}`);
  } catch (error) {
    log.error(`CDN 缓存刷新失败: ${error.message}`);
    log.info('请手动刷新 CDN 缓存: https://console.cloud.tencent.com/cdn');
  }
}

// 显示部署结果
function displayResults(config, results, startTime) {
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log('');
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.cyan}部署结果汇总${colors.reset}`);
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log('');

  // 统计信息
  console.log(`${colors.blue}统计信息：${colors.reset}`);
  console.log(`  成功上传: ${results.success.length} 个文件`);
  console.log(`  跳过文件: ${results.skipped.length} 个文件`);
  console.log(`  失败文件: ${results.failed.length} 个文件`);
  console.log(`  总耗时: ${elapsed} 秒`);
  console.log('');

  // 成功上传的文件大小
  if (results.success.length > 0) {
    const totalSize = results.success.reduce((sum, file) => sum + file.size, 0);
    const totalSizeMB = (totalSize / (1024 * 1024)).toFixed(2);
    console.log(`  总大小: ${totalSizeMB} MB`);
    console.log('');
  }

  // 失败的文件
  if (results.failed.length > 0) {
    console.log(`${colors.red}失败的文件：${colors.reset}`);
    results.failed.forEach((file) => {
      console.log(`  - ${file.localPath}`);
      console.log(`    错误: ${file.error}`);
    });
    console.log('');
  }

  // 访问地址
  if (config.cdn.domain) {
    const url = `https://${config.cdn.domain}`;
    console.log(`${colors.green}访问地址：${colors.reset}`);
    console.log(`  ${url}`);
    console.log('');
  }

  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log('');

  // 返回是否成功
  if (results.failed.length > 0 && !config.deploy.continueOnError) {
    log.error('部署失败！');
    return false;
  }

  if (results.failed.length > 0) {
    log.warning(`部署完成，但有 ${results.failed.length} 个文件上传失败`);
  } else {
    log.success('部署成功！');
  }

  return true;
}

// 主函数
async function main() {
  console.log('');
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.cyan}腾讯云 COS + CDN 自动化部署${colors.reset}`);
  console.log(`${colors.cyan}${'='.repeat(60)}${colors.reset}`);
  console.log('');

  const startTime = Date.now();

  try {
    // 加载配置
    const config = await loadConfig();
    log.info('配置加载完成');
    console.log('');

    // 验证配置
    if (!validateConfig(config)) {
      process.exit(1);
    }

    // 检查 dist 目录
    const distDir = path.join(__dirname, config.deploy.distDir);
    if (!fs.existsSync(distDir)) {
      log.error(`构建产物目录不存在: ${distDir}`);
      log.info('请先运行 npm run build 构建项目');
      process.exit(1);
    }

    log.info(`构建产物目录: ${distDir}`);

    // 获取所有文件
    const files = getAllFiles(distDir);
    log.info(`找到 ${files.length} 个文件`);
    console.log('');

    // 初始化 COS SDK
    const cos = new COS({
      SecretId: config.cos.secretId,
      SecretKey: config.cos.secretKey,
    });

    log.info('COS SDK 初始化完成');
    console.log('');
    console.log(`${colors.yellow}配置信息：${colors.reset}`);
    console.log(`  Bucket: ${config.cos.bucket}`);
    console.log(`  Region: ${config.cos.region}`);
    console.log(`  Path: ${config.cos.path || '(根目录)'}`);
    console.log(`  CDN: ${config.cdn.domain || '(未配置)'}`);
    console.log('');

    // 上传文件
    const results = await uploadFiles(cos, config, files, distDir);

    // 刷新 CDN
    await refreshCDN(cos, config);

    // 显示结果
    const success = displayResults(config, results, startTime);

    process.exit(success ? 0 : 1);
  } catch (error) {
    console.log('');
    log.error(`部署失败: ${error.message}`);
    console.log('');
    console.log(error.stack);
    process.exit(1);
  }
}

// 运行主函数
main();
