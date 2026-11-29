#!/usr/bin/env node

/**
 * data-analyst-v2 一键安装脚本
 *
 * 用法:
 *   node install.js                    -- 安装到默认 Claude skills 目录
 *   node install.js --target <path>    -- 安装到指定目录
 *
 * 安装后用户即可在 Claude Code 中使用 data-analyst-v2 skill。
 * 后续更新运行: node ~/.claude/skills/data-analyst-v2/scripts/update.js update
 */

const fs = require('fs');
const path = require('path');

// 解析命令行参数
const args = process.argv.slice(2);
let entryDir;
const targetIdx = args.indexOf('--target');
if (targetIdx !== -1 && args[targetIdx + 1]) {
  entryDir = path.resolve(args[targetIdx + 1]);
} else {
  // 默认安装路径: ~/.claude/skills/data-analyst-v2/
  const home = process.env.HOME || process.env.USERPROFILE;
  entryDir = path.join(home, '.claude', 'skills', 'data-analyst-v2');
}

// 源目录: install.js 所在目录的上一级
const sourceDir = path.resolve(__dirname, '..');

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src)) {
    // 跳过不需要安装的内容
    if (['.git', 'node_modules', 'evals', '.update-temp', '.update-temp.zip'].includes(entry)) {
      continue;
    }
    // 跳过 workspace 目录
    if (entry.endsWith('-workspace')) continue;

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

function main() {
  const targetDir = resolveInstallTarget(entryDir);
  const managedInstall = targetDir === managedSkillDir() && fs.existsSync(targetDir);
  console.log('data-analyst-v2 安装工具\n');
  console.log(`源目录:   ${sourceDir}`);
  console.log(`安装到:   ${targetDir}`);

  // 检查源目录
  const skillFile = path.join(sourceDir, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    console.error('\n错误: 找不到 SKILL.md，请确认在正确的目录运行此脚本');
    process.exit(1);
  }

  if (fs.realpathSync(sourceDir) === targetDir) {
    console.log('该 skill 已位于主目录，现有文件和入口已保留。');
    return;
  }

  // 检查目标目录是否已存在
  if (fs.existsSync(targetDir)) {
    const versionFile = path.join(targetDir, 'version.json');
    if (fs.existsSync(versionFile)) {
      const existing = JSON.parse(fs.readFileSync(versionFile, 'utf-8'));
      console.log(`\n检测到已安装版本: v${existing.version} (${existing.updated})`);
      console.log('将覆盖安装（本地未命中口径记录会保留）...');
    }

    // 备份本地文件
    const preserveFiles = ['references/未命中口径记录.md'];
    if (managedInstall) preserveFiles.push(...MANAGED_INSTALL_FILES);
    const backups = {};
    for (const file of preserveFiles) {
      const filePath = path.join(targetDir, file);
      if (fs.existsSync(filePath)) {
        backups[file] = fs.readFileSync(filePath, 'utf-8');
      }
    }

    const populate = (destination) => {
      copyDirRecursive(sourceDir, destination);
      for (const [file, content] of Object.entries(backups)) {
        const filePath = path.join(destination, file);
        fs.mkdirSync(path.dirname(filePath), { recursive: true });
        fs.writeFileSync(filePath, content, 'utf-8');
        console.log(`已恢复本地文件: ${file}`);
      }
    };
    if (managedInstall) {
      replaceManagedInstall(targetDir, populate);
    } else {
      fs.rmSync(targetDir, { recursive: true });
      populate(targetDir);
    }
  } else {
    copyDirRecursive(sourceDir, targetDir);
  }

  // 读取版本
  const version = JSON.parse(fs.readFileSync(path.join(targetDir, 'version.json'), 'utf-8'));

  console.log(`\n安装完成！v${version.version}`);
  console.log('\n使用方式:');
  console.log('  在 Claude Code 中直接提问数据相关问题即可自动触发 skill');
  console.log('\n后续更新:');
  console.log(`  node "${path.join(targetDir, 'scripts', 'update.js')}" update`);
  console.log('\n检查版本:');
  console.log(`  node "${path.join(targetDir, 'scripts', 'update.js')}" version`);
}

main();
