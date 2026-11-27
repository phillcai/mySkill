#!/usr/bin/env node

/**
 * data-analyst-v2 一键安装脚本（自包含，零依赖）
 *
 * 使用方式：
 *   macOS / Linux:
 *     curl -fsSL https://cooker-pubic.geebento.com/sunchuan/data-analyst-v2/install.js | node
 *   Windows PowerShell:
 *     irm https://cooker-pubic.geebento.com/sunchuan/data-analyst-v2/install.js -OutFile $env:TEMP\sc-install.js; node $env:TEMP\sc-install.js
 *   跨平台（需要 Node.js）:
 *     node -e "require('https').get('https://cooker-pubic.geebento.com/sunchuan/data-analyst-v2/install.js',{headers:{'User-Agent':'node'}},r=>{if(r.statusCode>=300&&r.headers.location){require('https').get(r.headers.location,{headers:{'User-Agent':'node'}},arguments.callee);return}let d=[];r.on('data',c=>d.push(c));r.on('end',()=>{const p=require('path').join(require('os').tmpdir(),'sc-install.js');require('fs').writeFileSync(p,Buffer.concat(d));require(p)})})"
 */

const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const zlib = require('zlib');

const REMOTE_BASE_URL = 'https://cooker-pubic.geebento.com/sunchuan/data-analyst-v2';
const SKILL_NAME = 'data-analyst-v2';
const PRESERVE_FILES = ['references/未命中口径记录.md'];

// ─── HTTP ────────────────────────────────────────────────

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
    req.on('timeout', () => { req.destroy(); reject(new Error(`请求超时: ${url}`)); });
  });
}

// ─── ZIP 解压（纯 JS，零依赖）─────────────────────────────

function decodeFileName(raw, gpFlag) {
  if (gpFlag & 0x0800) return raw.toString('utf-8');
  try { return new TextDecoder('gbk').decode(raw); } catch { return raw.toString('utf-8'); }
}

function extractZipJS(archivePath, destDir) {
  const buf = fs.readFileSync(archivePath);
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd === -1) throw new Error('Invalid zip: EOCD not found');

  const totalEntries = buf.readUInt16LE(eocd + 10);
  let pos = buf.readUInt32LE(eocd + 16);

  for (let i = 0; i < totalEntries; i++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error(`Invalid central directory entry at offset ${pos}`);
    }
    const gpFlag = buf.readUInt16LE(pos + 8);
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const fnLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);

    let fileName = decodeFileName(buf.slice(pos + 46, pos + 46 + fnLen), gpFlag).replace(/\\/g, '/');
    pos += 46 + fnLen + extraLen + commentLen;

    const destPath = path.join(destDir, fileName);
    if (fileName.endsWith('/')) { fs.mkdirSync(destPath, { recursive: true }); continue; }

    const localFnLen = buf.readUInt16LE(localOffset + 26);
    const localExtraLen = buf.readUInt16LE(localOffset + 28);
    const dataOffset = localOffset + 30 + localFnLen + localExtraLen;
    const compData = buf.slice(dataOffset, dataOffset + compSize);

    let fileData;
    if (method === 0) fileData = compData;
    else if (method === 8) fileData = zlib.inflateRawSync(compData);
    else throw new Error(`Unsupported compression method ${method} for ${fileName}`);

    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, fileData);
  }
}

// ─── 解压调度（优先系统工具，回退纯 JS）────────────────────

function extractZip(archivePath, destDir) {
  fs.mkdirSync(destDir, { recursive: true });

  // 优先尝试系统工具
  const { execFileSync } = require('child_process');
  const tryNative = (cmd, args) => {
    try { execFileSync(cmd, args, { stdio: 'pipe' }); return true; } catch { return false; }
  };

  if (process.platform === 'win32') {
    const ps = `$ErrorActionPreference="Stop";Expand-Archive -LiteralPath '${archivePath.replace(/'/g, "''")}' -DestinationPath '${destDir.replace(/'/g, "''")}' -Force`;
    if (tryNative('powershell', ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', ps])) return;
  } else if (process.platform === 'darwin') {
    if (tryNative('ditto', ['-x', '-k', archivePath, destDir])) return;
    if (tryNative('unzip', ['-q', archivePath, '-d', destDir])) return;
  } else {
    if (tryNative('unzip', ['-q', archivePath, '-d', destDir])) return;
  }

  // 回退：纯 JS 解压
  extractZipJS(archivePath, destDir);
}

// ─── 文件操作 ─────────────────────────────────────────────

function backupFiles(baseDir, relativePaths) {
  const backups = {};
  for (const rp of relativePaths) {
    const fp = path.join(baseDir, rp);
    if (fs.existsSync(fp)) backups[rp] = fs.readFileSync(fp, 'utf-8');
  }
  return backups;
}

function restoreFiles(baseDir, backups) {
  for (const [rp, content] of Object.entries(backups)) {
    const fp = path.join(baseDir, rp);
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, content, 'utf-8');
    console.log(`已恢复本地文件: ${rp}`);
  }
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    if (entry === '.git' || entry === '.DS_Store' || entry.startsWith('.install-temp')) continue;
    const s = path.join(src, entry), d = path.join(dest, entry);
    fs.statSync(s).isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

// ─── 主流程 ───────────────────────────────────────────────

async function main() {
  const args = process.argv.slice(2);
  const targetIdx = args.indexOf('--target');
  const homeDir = process.env.HOME || process.env.USERPROFILE;
  const targetDir = targetIdx !== -1 && args[targetIdx + 1]
    ? path.resolve(args[targetIdx + 1])
    : path.join(homeDir, '.claude', 'skills', SKILL_NAME);

  console.log(`\n${SKILL_NAME} 一键安装\n`);

  // 1. 检查版本
  console.log('检查最新版本...');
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

  // 2. 下载
  console.log('\n下载安装包...');
  let zipData;
  try {
    zipData = await httpGet(`${REMOTE_BASE_URL}/latest.zip`);
  } catch (error) {
    console.error(`下载失败: ${error.message}`);
    process.exit(1);
  }
  console.log(`下载完成: ${(zipData.length / 1024).toFixed(1)} KB`);

  // 3. 解压安装
  const tempParent = path.dirname(targetDir);
  const tempZip = path.join(tempParent, '.install-temp.zip');
  const tempDir = path.join(tempParent, '.install-temp');
  const backups = backupFiles(targetDir, PRESERVE_FILES);

  try {
    fs.mkdirSync(tempParent, { recursive: true });
    fs.writeFileSync(tempZip, zipData);

    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
    fs.mkdirSync(tempDir, { recursive: true });

    extractZip(tempZip, tempDir);

    let sourceDir = tempDir;
    const entries = fs.readdirSync(tempDir);
    if (entries.length === 1 && fs.statSync(path.join(tempDir, entries[0])).isDirectory()) {
      sourceDir = path.join(tempDir, entries[0]);
    }

    if (fs.existsSync(targetDir)) fs.rmSync(targetDir, { recursive: true, force: true });
    copyDir(sourceDir, targetDir);
    restoreFiles(targetDir, backups);
  } catch (error) {
    console.error(`安装失败: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (fs.existsSync(tempZip)) fs.rmSync(tempZip, { force: true });
    if (fs.existsSync(tempDir)) fs.rmSync(tempDir, { recursive: true, force: true });
  }

  if (process.exitCode) return;

  console.log(`\n安装成功! v${versionData.version}`);
  console.log(`安装位置: ${targetDir}`);
  console.log(`\n后续更新: node "${path.join(targetDir, 'scripts', 'update.js')}" update`);
}

main().catch((error) => { console.error(`安装失败: ${error.message}`); process.exit(1); });
