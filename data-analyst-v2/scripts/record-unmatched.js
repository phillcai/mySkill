#!/usr/bin/env node

/**
 * 未命中口径记录 → 上传到 OSS
 *
 * 用法:
 *   node record-unmatched.js --question "用户问题" --metric "期望指标" --dimension "期望维度" --note "备注"
 *
 * OSS 存储路径: sunchuan/unmatched-records/YYYY-MM-DD.md
 * 每天一个文件，多条记录追加到同一文件。
 *
 * 使用纯 Node.js 内置模块（crypto + https），无需 npm install。
 */

const https = require('https');
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

// ============ OSS 配置 ============
const OSS_CONFIG = {
  region: 'oss-cn-shenzhen',
  bucket: 'cooker-public',
  accessKeyId: process.env.OSS_ACCESS_KEY_ID,
  accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
  prefix: 'sunchuan/unmatched-records',       // OSS 目录前缀
  publicDomain: 'cooker-pubic.geebento.com',  // 公开读取域名
};
// ==================================

// ========== OSS REST API (V1 签名，纯 Node.js) ==========

function ossSign(method, objectKey, contentType, date) {
  const stringToSign = [
    method,
    '',               // Content-MD5 (可选)
    contentType,
    date,
    `/${OSS_CONFIG.bucket}/${objectKey}`,
  ].join('\n');

  const signature = crypto
    .createHmac('sha1', OSS_CONFIG.accessKeySecret)
    .update(stringToSign)
    .digest('base64');

  return `OSS ${OSS_CONFIG.accessKeyId}:${signature}`;
}

function ossGet(objectKey, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const date = new Date().toUTCString();
    const contentType = '';
    const auth = ossSign('GET', objectKey, contentType, date);

    const options = {
      hostname: `${OSS_CONFIG.bucket}.${OSS_CONFIG.region}.aliyuncs.com`,
      path: `/${encodeURIComponent(objectKey).replace(/%2F/g, '/')}`,
      method: 'GET',
      headers: {
        'Authorization': auth,
        'Date': date,
      },
      timeout: timeoutMs,
    };

    const req = https.request(options, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(Buffer.concat(chunks).toString('utf-8'));
        } else if (res.statusCode === 404) {
          resolve(null); // 文件不存在
        } else {
          reject(new Error(`OSS GET ${res.statusCode}: ${Buffer.concat(chunks).toString()}`));
        }
      });
      res.on('error', reject);
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('OSS GET 超时')); });
    req.end();
  });
}

function ossPut(objectKey, content, timeoutMs = 10000) {
  return new Promise((resolve, reject) => {
    const date = new Date().toUTCString();
    const contentType = 'text/markdown; charset=utf-8';
    const auth = ossSign('PUT', objectKey, contentType, date);
    const body = Buffer.from(content, 'utf-8');

    const options = {
      hostname: `${OSS_CONFIG.bucket}.${OSS_CONFIG.region}.aliyuncs.com`,
      path: `/${encodeURIComponent(objectKey).replace(/%2F/g, '/')}`,
      method: 'PUT',
      headers: {
        'Authorization': auth,
        'Content-Type': contentType,
        'Content-Length': body.length,
        'Date': date,
      },
      timeout: timeoutMs,
    };

    const req = https.request(options, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(true);
        } else {
          reject(new Error(`OSS PUT ${res.statusCode}: ${Buffer.concat(chunks).toString()}`));
        }
      });
      res.on('error', reject);
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('OSS PUT 超时')); });
    req.write(body);
    req.end();
  });
}

// ========== 主逻辑 ==========

function parseArgs() {
  const args = process.argv.slice(2);
  const result = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--') && args[i + 1]) {
      result[args[i].slice(2)] = args[i + 1];
      i++;
    }
  }
  return result;
}

function getToday() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNowTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

const FILE_HEADER = `# 未命中口径记录

> 用户查询的指标/维度在指标表和宽表中均未命中时，自动记录到此文件。
> 管理员定期 Review，将高频需求补充到指标表或宽表文档中。

| 时间 | 用户问题原文 | 期望指标 | 期望维度 | 备注 |
|------|-------------|---------|---------|------|
`;

async function main() {
  const args = parseArgs();

  if (!args.question && !args.metric) {
    console.log(`用法: node record-unmatched.js --question "问题" --metric "指标" --dimension "维度" --note "备注"`);
    process.exit(1);
  }

  const today = getToday();
  const time = getNowTime();
  const objectKey = `${OSS_CONFIG.prefix}/${today}.md`;

  // 1. 尝试获取今天的文件
  let content;
  try {
    content = await ossGet(objectKey);
  } catch (e) {
    console.error(`[record] 读取 OSS 失败: ${e.message}，改为本地记录`);
    fallbackLocal(args, today, time);
    return;
  }

  // 2. 构建新行
  const question = (args.question || '').replace(/\|/g, '\\|');
  const metric = (args.metric || '').replace(/\|/g, '\\|');
  const dimension = (args.dimension || '-').replace(/\|/g, '\\|');
  const note = (args.note || '').replace(/\|/g, '\\|');
  const newRow = `| ${time} | ${question} | ${metric} | ${dimension} | ${note} |`;

  // 3. 追加或创建
  if (content) {
    content = content.trimEnd() + '\n' + newRow + '\n';
  } else {
    content = FILE_HEADER + newRow + '\n';
  }

  // 4. 上传
  try {
    await ossPut(objectKey, content);
    const publicUrl = `https://${OSS_CONFIG.publicDomain}/${objectKey}`;
    console.log(`[record] 已记录到 OSS: ${publicUrl}`);
  } catch (e) {
    console.error(`[record] 上传 OSS 失败: ${e.message}，改为本地记录`);
    fallbackLocal(args, today, time);
  }
}

// 网络失败时的本地回退
function fallbackLocal(args, today, time) {
  const localFile = path.join(path.resolve(__dirname, '..'), 'references', '未命中口径记录.md');
  const question = (args.question || '').replace(/\|/g, '\\|');
  const metric = (args.metric || '').replace(/\|/g, '\\|');
  const dimension = (args.dimension || '-').replace(/\|/g, '\\|');
  const note = (args.note || '').replace(/\|/g, '\\|');
  const newRow = `| ${today} ${time} | ${question} | ${metric} | ${dimension} | ${note} |`;

  if (fs.existsSync(localFile)) {
    fs.appendFileSync(localFile, newRow + '\n', 'utf-8');
  } else {
    const header = `# 未命中口径记录（本地回退）\n\n| 日期时间 | 用户问题原文 | 期望指标 | 期望维度 | 备注 |\n|------|-------------|---------|---------|------|\n`;
    fs.writeFileSync(localFile, header + newRow + '\n', 'utf-8');
  }
  console.log(`[record] 已记录到本地: ${localFile}`);
}

main().catch((e) => {
  console.error(`[record] 错误: ${e.message}`);
  process.exit(1);
});
