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
let targetDir;
const targetIdx = args.indexOf('--target');
if (targetIdx !== -1 && args[targetIdx + 1]) {
  targetDir = path.resolve(args[targetIdx + 1]);
} else {
  // 默认安装路径: ~/.claude/skills/data-analyst-v2/
  const home = process.env.HOME || process.env.USERPROFILE;
  targetDir = path.join(home, '.claude', 'skills', 'data-analyst-v2');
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

function main() {
  console.log('data-analyst-v2 安装工具\n');
  console.log(`源目录:   ${sourceDir}`);
  console.log(`安装到:   ${targetDir}`);

  // 检查源目录
  const skillFile = path.join(sourceDir, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    console.error('\n错误: 找不到 SKILL.md，请确认在正确的目录运行此脚本');
    process.exit(1);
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
    const backups = {};
    for (const file of preserveFiles) {
      const filePath = path.join(targetDir, file);
      if (fs.existsSync(filePath)) {
        backups[file] = fs.readFileSync(filePath, 'utf-8');
      }
    }

    // 清理旧文件并重新安装
    fs.rmSync(targetDir, { recursive: true });
    copyDirRecursive(sourceDir, targetDir);

    // 恢复备份
    for (const [file, content] of Object.entries(backups)) {
      const filePath = path.join(targetDir, file);
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, content, 'utf-8');
      console.log(`已恢复本地文件: ${file}`);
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
