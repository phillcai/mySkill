#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const os = require('os');
const { createZipJS } = require('./archive-utils');

const SKILL_DIR = path.resolve(__dirname, '..');
const VERSION_FILE = path.join(SKILL_DIR, 'version.json');
const CONFIG_FILE = path.join(SKILL_DIR, '.update-config.json');
const OSS_PREFIX = 'sunchuan/data-analyst-v2';
const EXCLUDE = [
  '.git',
  'node_modules',
  'evals',
  '.update-config.json',
  '.update-temp',
  '.update-temp.zip',
  '.publish-temp',
  '.publish-latest.zip',
];
const EXCLUDE_SUFFIX = ['-workspace'];

let localConfig = {};
try {
  localConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf-8'));
} catch {
  localConfig = {};
}

const OSS_CONFIG = {
  region: 'oss-cn-shenzhen',
  accessKeyId: localConfig.oss_access_key_id || process.env.OSS_ACCESS_KEY_ID || '',
  accessKeySecret: localConfig.oss_access_key_secret || process.env.OSS_ACCESS_KEY_SECRET || '',
  bucket: 'cooker-public',
};

function readVersion() {
  try {
    return JSON.parse(fs.readFileSync(VERSION_FILE, 'utf-8'));
  } catch {
    return {
      version: '1.0.0',
      updated: new Date().toISOString().slice(0, 10),
      changelog: '',
    };
  }
}

function bumpVersion(version, type) {
  const parts = version.split('.').map(Number);

  if (type === 'major') {
    parts[0] += 1;
    parts[1] = 0;
    parts[2] = 0;
  } else if (type === 'minor') {
    parts[1] += 1;
    parts[2] = 0;
  } else {
    parts[2] += 1;
  }

  return parts.join('.');
}

function shouldExclude(name) {
  if (EXCLUDE.includes(name)) return true;
  if (name.startsWith('.update-temp')) return true;
  return EXCLUDE_SUFFIX.some((suffix) => name.endsWith(suffix));
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });

  for (const entry of fs.readdirSync(src)) {
    if (shouldExclude(entry)) continue;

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

function createZip(outputPath) {
  const tempDir = path.join(os.tmpdir(), 'skill-publish-temp');
  const packageDir = path.join(tempDir, 'data-analyst-v2');

  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  fs.mkdirSync(packageDir, { recursive: true });
  copyDir(SKILL_DIR, packageDir);
  console.log('文件复制完成，开始压缩...');

  try {
    createZipJS(packageDir, outputPath);
  } finally {
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  }

  const size = fs.statSync(outputPath).size;
  console.log(`打包完成: ${(size / 1024).toFixed(1)} KB`);
  return outputPath;
}

async function uploadToOSS(zipPath, versionData) {
  if (!OSS_CONFIG.accessKeyId || !OSS_CONFIG.accessKeySecret) {
    console.error('错误: 缺少 OSS 凭证，请在 .update-config.json 或环境变量中配置。');
    process.exit(1);
  }

  const OSS = require('ali-oss');
  const client = new OSS(OSS_CONFIG);

  console.log('上传 latest.zip ...');
  const zipResult = await client.put(`${OSS_PREFIX}/latest.zip`, zipPath, {
    headers: { 'Content-Disposition': 'attachment; filename="latest.zip"' },
  });
  console.log(`  -> ${zipResult.url}`);

  console.log('上传 version.json ...');
  const versionResult = await client.put(
    `${OSS_PREFIX}/version.json`,
    Buffer.from(JSON.stringify(versionData, null, 2), 'utf-8'),
    { headers: { 'Content-Type': 'application/json; charset=utf-8' } }
  );
  console.log(`  -> ${versionResult.url}`);

  // 上传自包含安装脚本（零依赖，一条命令安装）
  const standalonePath = path.join(SKILL_DIR, 'scripts', 'install-standalone.js');
  if (fs.existsSync(standalonePath)) {
    console.log('上传 install.js (自包含) ...');
    const installResult = await client.put(`${OSS_PREFIX}/install.js`, standalonePath, {
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Content-Disposition': 'inline',
      },
    });
    console.log(`  -> ${installResult.url}`);
  }

  // 兼容旧版 install-remote.js
  const legacyPath = path.join(SKILL_DIR, 'scripts', 'install-remote.js');
  if (fs.existsSync(legacyPath)) {
    console.log('上传 install-remote.js (兼容) ...');
    const legacyResult = await client.put(`${OSS_PREFIX}/install-remote.js`, legacyPath, {
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Content-Disposition': 'inline',
      },
    });
    console.log(`  -> ${legacyResult.url}`);
  }

  return versionResult.url;
}

async function main() {
  console.log('data-analyst-v2 发布工具\n');

  const args = process.argv.slice(2);
  const bumpIdx = args.indexOf('--bump');
  const bumpType = bumpIdx !== -1 ? args[bumpIdx + 1] : null;

  const versionData = readVersion();
  const oldVersion = versionData.version;

  if (bumpType) {
    versionData.version = bumpVersion(oldVersion, bumpType);
    console.log(`版本: v${oldVersion} -> v${versionData.version}`);
  } else {
    console.log(`版本: v${versionData.version} (未递增)`);
  }

  versionData.updated = new Date().toISOString().slice(0, 10);

  if (bumpType) {
    const changelog = args.slice(bumpIdx + 2).join(' ').trim();
    if (changelog) versionData.changelog = changelog;
  }

  fs.writeFileSync(VERSION_FILE, JSON.stringify(versionData, null, 2) + '\n', 'utf-8');
  console.log(`更新日期: ${versionData.updated}`);
  if (versionData.changelog) {
    console.log(`更新内容: ${versionData.changelog}`);
  }

  const zipPath = path.join(os.tmpdir(), 'skill-publish-output.zip');

  try {
    createZip(zipPath);
    console.log('');
    await uploadToOSS(zipPath, versionData);
  } finally {
    if (fs.existsSync(zipPath)) {
      fs.rmSync(zipPath, { force: true });
    }
  }

  console.log('\n发布成功');
  console.log('用户可使用 install.js 或 install-remote.js 进行远程安装。');
}

main().catch((error) => {
  console.error(`发布失败: ${error.message}`);
  process.exit(1);
});
