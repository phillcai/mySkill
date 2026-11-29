#!/usr/bin/env node

const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const { extractZip } = require('./archive-utils');

// 保留本机的软链接兼容逻辑，避免旧发行包覆盖它。
const MANAGED_INSTALL_FILES = [
  'scripts/install.js', 'scripts/install-remote.js', 'scripts/install-standalone.js', 'scripts/update.js',
];

const CONFIG = {
  REMOTE_BASE_URL: process.env.SKILL_UPDATE_URL || 'https://cooker-pubic.geebento.com/sunchuan/data-analyst-v2',
  LOCAL_SKILL_DIR: path.resolve(__dirname, '..'),
  PRESERVE_FILES: ['references/未命中口径记录.md'],
};

const LOCAL_VERSION_FILE = path.join(CONFIG.LOCAL_SKILL_DIR, 'version.json');

function getLocalVersion() {
  try {
    return JSON.parse(fs.readFileSync(LOCAL_VERSION_FILE, 'utf-8'));
  } catch {
    return { version: '0.0.0', updated: 'unknown' };
  }
}

function compareVersions(a, b) {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);

  for (let i = 0; i < 3; i++) {
    if ((left[i] || 0) > (right[i] || 0)) return 1;
    if ((left[i] || 0) < (right[i] || 0)) return -1;
  }

  return 0;
}

function httpGet(url, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const req = client.get(url, { timeout: timeoutMs }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return httpGet(res.headers.location, timeoutMs).then(resolve).catch(reject);
      }

      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} - ${url}`));
      }

      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error(`请求超时 (${timeoutMs}ms): ${url}`));
    });
  });
}

async function getRemoteVersion(timeoutMs = 30000) {
  const raw = await httpGet(`${CONFIG.REMOTE_BASE_URL}/version.json`, timeoutMs);
  return JSON.parse(raw.toString('utf-8'));
}

function backupFiles(baseDir, relativePaths) {
  const backups = {};

  for (const relativePath of relativePaths) {
    const filePath = path.join(baseDir, relativePath);
    if (fs.existsSync(filePath)) {
      backups[relativePath] = fs.readFileSync(filePath, 'utf-8');
    }
  }

  return backups;
}

function restoreFiles(baseDir, backups) {
  for (const [relativePath, content] of Object.entries(backups)) {
    const filePath = path.join(baseDir, relativePath);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`恢复本地文件: ${relativePath}`);
  }
}

function shouldSkipEntry(entry) {
  return entry === '.git' || entry === '.DS_Store' || entry.startsWith('.update-temp');
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });

  for (const entry of fs.readdirSync(src)) {
    if (shouldSkipEntry(entry)) continue;

    const srcPath = path.join(src, entry);
    const destPath = path.join(dest, entry);
    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

async function downloadAndApply() {
  const tempZip = path.join(CONFIG.LOCAL_SKILL_DIR, '.update-temp.zip');
  const tempDir = path.join(CONFIG.LOCAL_SKILL_DIR, '.update-temp');
  const managedDir = path.join(require('os').homedir(), '.cc-switch', 'skills', 'data-analyst-v2');
  const preserved = CONFIG.LOCAL_SKILL_DIR === managedDir
    ? [...CONFIG.PRESERVE_FILES, ...MANAGED_INSTALL_FILES]
    : CONFIG.PRESERVE_FILES;
  const backups = backupFiles(CONFIG.LOCAL_SKILL_DIR, preserved);

  try {
    const zipData = await httpGet(`${CONFIG.REMOTE_BASE_URL}/latest.zip`);
    fs.writeFileSync(tempZip, zipData);
    console.log(`下载完成: ${(zipData.length / 1024).toFixed(1)} KB`);

    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
    fs.mkdirSync(tempDir, { recursive: true });

    extractZip(tempZip, tempDir);

    let sourceDir = tempDir;
    const entries = fs.readdirSync(tempDir);
    if (entries.length === 1 && fs.statSync(path.join(tempDir, entries[0])).isDirectory()) {
      sourceDir = path.join(tempDir, entries[0]);
    }

    copyDirRecursive(sourceDir, CONFIG.LOCAL_SKILL_DIR);
    restoreFiles(CONFIG.LOCAL_SKILL_DIR, backups);
  } finally {
    if (fs.existsSync(tempZip)) fs.rmSync(tempZip, { force: true });
    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

async function cmdCheck() {
  const local = getLocalVersion();
  console.log(`当前版本: v${local.version} (${local.updated})`);

  let remote;
  try {
    remote = await getRemoteVersion();
  } catch (error) {
    console.error(`无法获取远程版本: ${error.message}`);
    return;
  }

  console.log(`远程版本: v${remote.version} (${remote.updated})`);

  if (compareVersions(remote.version, local.version) > 0) {
    console.log('\n发现新版本，可执行以下命令更新:');
    console.log(`  node "${path.resolve(__dirname, 'update.js')}" update`);
    if (remote.changelog) {
      console.log(`更新内容: ${remote.changelog}`);
    }
    return;
  }

  console.log('\n已是最新版本。');
}

async function cmdUpdate() {
  const local = getLocalVersion();
  console.log(`当前版本: v${local.version}`);

  let remote;
  try {
    remote = await getRemoteVersion();
  } catch (error) {
    console.error(`无法获取远程版本: ${error.message}`);
    process.exit(1);
  }

  console.log(`远程版本: v${remote.version}`);

  if (compareVersions(remote.version, local.version) <= 0) {
    console.log('已是最新版本，无需更新。');
    return;
  }

  console.log(`\n开始更新: v${local.version} -> v${remote.version}`);
  if (remote.changelog) {
    console.log(`更新内容: ${remote.changelog}`);
  }

  try {
    await downloadAndApply();
  } catch (error) {
    console.error(`更新失败: ${error.message}`);
    process.exit(1);
  }

  const nextLocal = getLocalVersion();
  console.log(`\n更新成功: v${local.version} -> v${nextLocal.version}`);
}

function cmdVersion() {
  const local = getLocalVersion();
  console.log(`data-analyst-v2 v${local.version}`);
  console.log(`更新日期: ${local.updated}`);
  if (local.changelog) {
    console.log(`更新内容: ${local.changelog}`);
  }
}

async function cmdAuto() {
  const local = getLocalVersion();
  const timeoutMs = 5000;

  let remote;
  try {
    remote = await getRemoteVersion(timeoutMs);
  } catch (error) {
    console.log(`[auto-update] v${local.version} | 跳过检查 (${error.message.includes('超时') ? '网络超时' : '无法连接'})`);
    process.exit(0);
  }

  if (compareVersions(remote.version, local.version) <= 0) {
    console.log(`[auto-update] v${local.version} | 已是最新`);
    process.exit(0);
  }

  console.log(`[auto-update] 发现新版本 v${local.version} -> v${remote.version}，正在更新...`);

  try {
    await downloadAndApply();
    const nextLocal = getLocalVersion();

    if (compareVersions(nextLocal.version, remote.version) < 0) {
      console.log(`[auto-update] 更新异常: 文件已下载但版本未变更 (本地 ${nextLocal.version}, 远程 ${remote.version})，建议手动执行 node update.js update`);
      process.exit(0);
    }

    console.log(`[auto-update] 更新成功 v${nextLocal.version} | ${remote.changelog || ''}`);
    process.exit(2);
  } catch (error) {
    console.log(`[auto-update] 更新失败 (${error.message})，继续使用 v${local.version}`);
    process.exit(0);
  }
}

async function main() {
  const command = process.argv[2] || 'check';

  switch (command) {
    case 'check':
    case 'c':
      await cmdCheck();
      break;
    case 'update':
    case 'u':
      await cmdUpdate();
      break;
    case 'auto':
    case 'a':
      await cmdAuto();
      break;
    case 'version':
    case 'v':
      cmdVersion();
      break;
    default:
      console.log(`
data-analyst-v2 更新工具

用法:
  node update.js check
  node update.js update
  node update.js auto
  node update.js version

环境变量:
  SKILL_UPDATE_URL   远程更新地址
`);
  }
}

main().catch((error) => {
  console.error(`错误: ${error.message}`);
  process.exit(1);
});
