#!/usr/bin/env node

/**
 * 查询 Metabase 视图访问排行
 *
 * 原理：SSH 到 Metabase 服务器，拷贝 H2 应用数据库副本，
 *       通过 SSH stdin 传入 bash 脚本执行查询，查询 VIEW_LOG 表后清理。
 *
 * 用法：
 *   node scripts/metabase-views.js                  # 默认最近 30 天，Top 50
 *   node scripts/metabase-views.js --days 7         # 最近 7 天
 *   node scripts/metabase-views.js --top 20         # Top 20
 *   node scripts/metabase-views.js --type dashboard # 仅看 Dashboard
 *   node scripts/metabase-views.js --type card      # 仅看 Card
 *   node scripts/metabase-views.js --json           # JSON 输出（方便程序处理）
 */

const { execFileSync } = require('child_process');
const path = require('path');

// ── 配置 ──────────────────────────────────────────────
const CONFIG = {
  ssh: {
    host: '8.222.179.190',
    user: 'root',
  },
  metabase: {
    dir: '/data/application/metabase',
    dbFile: 'metabase.db',
    jar: 'metabase.jar',
  },
  tmpDb: '/tmp/_mb_views_tmp.db',
};

// ── 参数解析 ──────────────────────────────────────────
function parseArgs() {
  const args = process.argv.slice(2);
  const opts = { days: 30, top: 50, type: null, json: false };

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--days':  opts.days = parseInt(args[++i], 10) || 30; break;
      case '--top':   opts.top  = parseInt(args[++i], 10) || 50; break;
      case '--type':  opts.type = args[++i]; break;
      case '--json':  opts.json = true; break;
      case '--help':  printHelp(); process.exit(0);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`
Metabase 视图访问排行查询工具

用法: node scripts/metabase-views.js [options]

选项:
  --days <n>       统计最近 n 天（默认 30）
  --top  <n>       返回 Top n 条（默认 50）
  --type <type>    过滤类型：dashboard | card（默认全部）
  --json           输出 JSON 格式
  --help           显示帮助
  `.trim());
}

// ── 通过 stdin 传 bash 脚本到 SSH 执行 ───────────────
function sshScript(script) {
  const sshPath = 'ssh';
  const args = [
    '-o', 'StrictHostKeyChecking=no',
    '-o', 'ConnectTimeout=15',
    '-T',
    `${CONFIG.ssh.user}@${CONFIG.ssh.host}`,
    'bash -s',
  ];
  return execFileSync(sshPath, args, {
    input: script,
    encoding: 'utf-8',
    timeout: 180_000,
    stdio: ['pipe', 'pipe', 'pipe'],
  }).trim();
}

function parseH2Output(raw) {
  const lines = raw.split('\n').filter(l => l.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split('|').map(h => h.trim().toLowerCase());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line.startsWith('(') || line === '') continue;
    const cols = line.split('|').map(c => c.trim());
    if (cols.length !== headers.length) continue;
    const row = {};
    headers.forEach((h, j) => { row[h] = cols[j]; });
    rows.push(row);
  }
  return rows;
}

// ── 主流程 ────────────────────────────────────────────
function main() {
  const opts = parseArgs();
  const { dir, dbFile, jar } = CONFIG.metabase;
  const tmpDb = CONFIG.tmpDb;

  const typeFilter = opts.type
    ? `AND MODEL = '${opts.type}'`
    : '';

  const sql = [
    `SELECT v.MODEL, v.MODEL_ID, v.VIEW_CNT, v.USERS,`,
    `  CASE WHEN v.MODEL='card' THEN (SELECT NAME FROM REPORT_CARD WHERE ID = v.MODEL_ID)`,
    `       WHEN v.MODEL='dashboard' THEN (SELECT NAME FROM REPORT_DASHBOARD WHERE ID = v.MODEL_ID)`,
    `  END AS NAME,`,
    `  CASE WHEN v.MODEL='card' THEN (SELECT c2.NAME FROM REPORT_CARD rc JOIN COLLECTION c2 ON rc.COLLECTION_ID = c2.ID WHERE rc.ID = v.MODEL_ID)`,
    `       WHEN v.MODEL='dashboard' THEN (SELECT c2.NAME FROM REPORT_DASHBOARD rd JOIN COLLECTION c2 ON rd.COLLECTION_ID = c2.ID WHERE rd.ID = v.MODEL_ID)`,
    `  END AS COLLECTION`,
    `FROM (`,
    `  SELECT MODEL, MODEL_ID, COUNT(*) AS VIEW_CNT, COUNT(DISTINCT USER_ID) AS USERS`,
    `  FROM VIEW_LOG`,
    `  WHERE TIMESTAMP >= DATEADD('DAY', -${opts.days}, NOW()) ${typeFilter}`,
    `  GROUP BY MODEL, MODEL_ID`,
    `  ORDER BY VIEW_CNT DESC`,
    `  LIMIT ${opts.top}`,
    `) v`,
    `ORDER BY v.VIEW_CNT DESC`,
  ].join(' ');

  // 构造完整的远程 bash 脚本
  const script = `
set -e
cp ${dir}/${dbFile}.mv.db ${tmpDb}.mv.db
cd ${dir}

SQL_FILE=/tmp/_mb_views_tmp.sql
cat > "$SQL_FILE" << 'EOSQL'
${sql}
EOSQL

java -cp ${jar} org.h2.tools.Shell \
  -url "jdbc:h2:file:${tmpDb};IFEXISTS=TRUE" \
  -user "" -password "" \
  -sql "$(cat $SQL_FILE)"

rm -f ${tmpDb}.mv.db "$SQL_FILE"
`;

  if (!opts.json) process.stderr.write('正在查询 Metabase VIEW_LOG...\n');

  let raw;
  try {
    raw = sshScript(script);
  } catch (e) {
    // 即使查询成功，rm 步骤出错也会 throw，尝试提取 stdout
    if (e.stdout) {
      raw = e.stdout.trim();
    } else {
      console.error('查询失败:', e.message);
      process.exit(1);
    }
  }

  if (!opts.json) process.stderr.write('查询完成\n\n');

  const rows = parseH2Output(raw);

  // 输出
  if (opts.json) {
    console.log(JSON.stringify(rows, null, 2));
    return;
  }

  console.log(`Metabase 视图访问排行（最近 ${opts.days} 天，Top ${opts.top}）\n`);

  const dashboards = rows.filter(r => r.model === 'dashboard');
  const cards = rows.filter(r => r.model === 'card');

  if (!opts.type || opts.type === 'dashboard') {
    console.log(`── Dashboard（${dashboards.length} 个）${'─'.repeat(50)}`);
    console.log(
      '排名'.padEnd(4) + '  ' +
      'ID'.padEnd(6) + '  ' +
      '浏览'.padEnd(6) + '  ' +
      '人数'.padEnd(4) + '  ' +
      '名称'
    );
    dashboards.forEach((r, i) => {
      console.log(
        String(i + 1).padEnd(4) + '  ' +
        r.model_id.padEnd(6) + '  ' +
        r.view_cnt.padEnd(6) + '  ' +
        r.users.padEnd(4) + '  ' +
        (r.name || '-') + '  [' + (r.collection || '-') + ']'
      );
    });
    console.log();
  }

  if (!opts.type || opts.type === 'card') {
    console.log(`── Card（${cards.length} 个）${'─'.repeat(54)}`);
    console.log(
      '排名'.padEnd(4) + '  ' +
      'ID'.padEnd(6) + '  ' +
      '浏览'.padEnd(6) + '  ' +
      '人数'.padEnd(4) + '  ' +
      '名称'
    );
    cards.forEach((r, i) => {
      console.log(
        String(i + 1).padEnd(4) + '  ' +
        r.model_id.padEnd(6) + '  ' +
        r.view_cnt.padEnd(6) + '  ' +
        r.users.padEnd(4) + '  ' +
        (r.name || '-') + '  [' + (r.collection || '-') + ']'
      );
    });
  }
}

main();
