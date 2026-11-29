#!/usr/bin/env node

const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const { extractZip } = require('./archive-utils');

const REMOTE_BASE_URL = 'https://cooker-pubic.geebento.com/sunchuan/data-analyst-v2';
const SKILL_NAME = 'data-analyst-v2';
const PRESERVE_FILES = ['references/未命中口径记录.md'];

const args = process.argv.slice(2);
const targetIdx = args.indexOf('--target');
const homeDir = process.env.HOME || process.env.USERPROFILE;
const entryDir = targetIdx !== -1 && args[targetIdx + 1]
  ? path.resolve(args[targetIdx + 1])
  : path.join(homeDir, '.claude', 'skills', SKILL_NAME);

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
      reject(new Error(`请求超时: ${url}`));
    });
  });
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
    console.log(`已恢复本地文件: ${relativePath}`);
  }
}

function shouldSkipEntry(entry) {
  return entry === '.git' || entry === '.DS_Store' || entry.startsWith('.install-temp');
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });

  for (const entry of fs.readdirSync(src)) {
    if (shouldSkipEntry(entry)) continue;

    const srcPath = path.join(src, entry);
    const destPath = path.join(dest, entry);
    const stat = fs.statSync(srcPath);

    if (stat.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// 保留本机的软链接兼容逻辑，避免旧发行包覆盖它。
const MANAGED_INSTALL_FILES = [
  'scripts/install.js', 'scripts/install-remote.js', 'scripts/install-standalone.js', 'scripts/update.js',
];

function managedSkillDir() {
  return path.join(require('os').homedir(), '.cc-switch', 'skills', 'data-analyst-v2');
}

function resolveInstallTarget(entry) {
  if (!fs.lstatSync(entry, { throwIfNoEntry: false })?.isSymbolicLink()) return entry;

  const managed = managedSkillDir();
  // 只允许直接指向 CC Switch 中同名实目录的入口。
  if (path.resolve(path.dirname(entry), fs.readlinkSync(entry)) !== managed
      || fs.realpathSync(managed) !== managed || !fs.statSync(managed).isDirectory()) {
    throw new Error(`安装目标是非托管软链接，已保留：${entry}`);
  }
  return managed;
}

function replaceManagedInstall(target, populate) {
  const temporary = fs.mkdtempSync(path.join(path.dirname(target), '.data-analyst-v2-install-'));
  const next = path.join(temporary, 'next');
  const previous = path.join(temporary, 'previous');
  let keepBackup = false;

  try {
    populate(next);
    fs.renameSync(target, previous);
    keepBackup = true;
    try {
      fs.renameSync(next, target);
    } catch (error) {
      fs.renameSync(previous, target);
      keepBackup = false;
      throw error;
    }
    keepBackup = false;
  } finally {
    // 恢复失败时保留旧目录，便于手动恢复。
    if (!keepBackup) fs.rmSync(temporary, { recursive: true, force: true });
  }
}

async function main() {
  const targetDir = resolveInstallTarget(entryDir);
  const managedInstall = targetDir === managedSkillDir() && fs.existsSync(targetDir);
  console.log(`${SKILL_NAME} 安装工具\n`);
  console.log('兼容平台: Windows PowerShell / macOS');

  console.log('\n检查最新版本...');
  let versionData;
  try {
    const raw = await httpGet(`${REMOTE_BASE_URL}/version.json`);
    versionData = JSON.parse(raw.toString('utf-8'));
  } catch (error) {
    console.error(`无法获取版本信息: ${error.message}`);
    process.exit(1);
  }

  console.log(`最新版本: v${versionData.version} (${versionData.updated})`);

  const localVersionFile = path.join(targetDir, 'version.json');
  if (fs.existsSync(localVersionFile)) {
    const local = JSON.parse(fs.readFileSync(localVersionFile, 'utf-8'));
    console.log(`已安装版本: v${local.version}`);

    if (local.version === versionData.version) {
      console.log('\n已是最新版本，无需重复安装。');
      console.log(`安装位置: ${targetDir}`);
      return;
    }

    console.log(`将更新: v${local.version} -> v${versionData.version}`);
  }

  console.log('\n下载安装包...');
  let zipData;
  try {
    zipData = await httpGet(`${REMOTE_BASE_URL}/latest.zip`);
  } catch (error) {
    console.error(`下载失败: ${error.message}`);
    process.exit(1);
  }

  console.log(`下载完成: ${(zipData.length / 1024).toFixed(1)} KB`);

  const tempParent = path.dirname(targetDir);
  const preserved = managedInstall ? [...PRESERVE_FILES, ...MANAGED_INSTALL_FILES] : PRESERVE_FILES;
  const backups = backupFiles(targetDir, preserved);

  fs.mkdirSync(tempParent, { recursive: true });
  const scratch = fs.mkdtempSync(path.join(tempParent, '.data-analyst-v2-download-'));
  const tempZip = path.join(scratch, 'package.zip');
  const tempDir = path.join(scratch, 'extracted');
  try {
    fs.writeFileSync(tempZip, zipData);
    fs.mkdirSync(tempDir);

    extractZip(tempZip, tempDir);

    let sourceDir = tempDir;
    const entries = fs.readdirSync(tempDir);
    if (entries.length === 1 && fs.statSync(path.join(tempDir, entries[0])).isDirectory()) {
      sourceDir = path.join(tempDir, entries[0]);
    }

    const populate = (destination) => {
      copyDir(sourceDir, destination);
      restoreFiles(destination, backups);
    };
    if (managedInstall) {
      replaceManagedInstall(targetDir, populate);
    } else {
      if (fs.existsSync(targetDir)) fs.rmSync(targetDir, { recursive: true, force: true });
      populate(targetDir);
    }
  } catch (error) {
    console.error(`安装失败: ${error.message}`);
    process.exitCode = 1;
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }

  if (process.exitCode) return;

  console.log(`\n安装成功: v${versionData.version}`);
  console.log(`安装位置: ${targetDir}`);
  console.log(`手动更新: node "${path.join(targetDir, 'scripts', 'update.js')}" update`);
  console.log(`检查版本: node "${path.join(targetDir, 'scripts', 'update.js')}" version`);
}

main().catch((error) => {
  console.error(`安装失败: ${error.message}`);
  process.exit(1);
});
