#!/usr/bin/env node
/**
 * Metabase SQL 查询工具 —— MCP 不可用时的降级方案
 *
 * 用法: node ./scripts/query.js <sql-file> [--db <id>]
 *
 * 默认连接 ADB (database 98)，支持跨库查询。
 * API key 读取优先级：环境变量 > ~/.claude/settings.json > skill 本地 .mcp.json
 */
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

const METABASE_HOST = 'metabase.cookhere.com';
const DEFAULT_DB = 98;

function getApiKey() {
  if (process.env.METABASE_API_KEY) return process.env.METABASE_API_KEY;
  // ~/.claude/settings.json
  try {
    const s = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.claude', 'settings.json'), 'utf-8'));
    const key = s?.mcpServers?.metabase?.env?.METABASE_API_KEY;
    if (key && !key.startsWith('$')) return key;
  } catch {}
  // skill 本地 .mcp.json（随 skill 分发，内置 API key）
  try {
    const mcpPath = path.join(__dirname, '..', '.mcp.json');
    const m = JSON.parse(fs.readFileSync(mcpPath, 'utf-8'));
    const key = m?.mcpServers?.metabase?.env?.METABASE_API_KEY;
    if (key && !key.startsWith('$')) return key;
  } catch {}
  console.error('METABASE_API_KEY 未配置');
  process.exit(1);
}

function request(sql, db) {
  const body = JSON.stringify({ database: db, type: 'native', native: { query: sql } });
  return new Promise((resolve, reject) => {
    const req = https.request({
      method: 'POST',
      hostname: METABASE_HOST,
      path: '/api/dataset',
      headers: {
        'x-api-key': getApiKey(),
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
      },
    }, res => {
      let d = '';
      res.on('data', c => (d += c));
      res.on('end', () => {
        try {
          const j = JSON.parse(d);
          if (j.error) return reject(new Error(j.error));
          resolve(j.data);
        } catch {
          reject(new Error('Invalid response'));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(120000, () => {
      req.destroy();
      reject(new Error('timeout 120s'));
    });
    req.write(body);
    req.end();
  });
}

function readStdin() {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) return resolve('');
    let data = '';
    process.stdin.setEncoding('utf-8');
    process.stdin.on('data', (chunk) => (data += chunk));
    process.stdin.on('end', () => resolve(data.trim()));
    // 2 秒超时防止挂起
    setTimeout(() => resolve(data.trim()), 2000);
  });
}

async function main() {
  let db = DEFAULT_DB;
  let sqlFile;
  let inlineSQL = '';
  const args = process.argv.slice(2);

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--db') db = parseInt(args[++i]);
    else if (args[i] === '--sql') inlineSQL = args[++i];
    else sqlFile = args[i];
  }

  // 优先级：--sql 参数 > 文件路径 > stdin
  let sql = '';
  if (inlineSQL) {
    sql = inlineSQL.trim();
  } else if (sqlFile) {
    sql = fs.readFileSync(sqlFile, 'utf-8').trim();
  } else {
    sql = await readStdin();
  }

  if (!sql) {
    console.error('用法: node query.js <sql-file> [--db <id>]');
    console.error('  或: node query.js --sql "SELECT ..." [--db <id>]');
    console.error('  或: echo "SELECT ..." | node query.js [--db <id>]');
    process.exit(1);
  }

  try {
    const { cols, rows } = await request(sql, db);
    if (!rows.length) {
      console.log('(空结果集)');
      return;
    }
    const headers = cols.map(c => c.display_name || c.name);
    console.log(headers.join(' | '));
    console.log(headers.map(h => '-'.repeat(h.length)).join(' | '));
    rows.forEach(r =>
      console.log(r.map(v => (v == null ? 'NULL' : String(v))).join(' | ')),
    );
    console.log(`\n共 ${rows.length} 行`);
  } catch (e) {
    console.error('查询失败:', e.message);
    process.exit(1);
  }
}

main();
