#!/usr/bin/env python3
"""
阿里云 SLS 日志查询工具

用法：
    python sls_query.py --endpoint cn-shenzhen.log.aliyuncs.com \
                        --project my-project \
                        --logstore my-logstore \
                        --query "level: ERROR" \
                        --minutes 15 \
                        --limit 100

    # 指定时间范围
    python sls_query.py --endpoint cn-shenzhen.log.aliyuncs.com \
                        --project my-project \
                        --logstore my-logstore \
                        --query "* | select status, count(*) as cnt group by status" \
                        --from-time "2026-03-17 10:00:00" \
                        --to-time "2026-03-17 11:00:00"

    # 列出可用的 project
    python sls_query.py --endpoint cn-shenzhen.log.aliyuncs.com --list-projects

    # 列出某个 project 下的 logstore
    python sls_query.py --endpoint cn-shenzhen.log.aliyuncs.com \
                        --project my-project --list-logstores
"""

import argparse
import json
import os
import sys
import time
from datetime import datetime


def get_credentials():
    """按优先级获取阿里云凭据：配置文件 > 环境变量 > 阿里云 CLI"""
    # 优先使用 sls_config 模块（支持配置文件中的凭据）
    try:
        script_dir = os.path.dirname(os.path.abspath(__file__))
        if script_dir not in sys.path:
            sys.path.insert(0, script_dir)
        from sls_config import get_credentials as _get_creds
        return _get_creds()
    except ImportError:
        pass

    # 回退：环境变量
    ak = os.environ.get('ALIBABA_CLOUD_ACCESS_KEY_ID')
    sk = os.environ.get('ALIBABA_CLOUD_ACCESS_KEY_SECRET')
    if ak and sk:
        return ak, sk

    return None, None


def parse_time(time_str):
    """解析时间字符串为 UNIX 时间戳"""
    for fmt in ('%Y-%m-%d %H:%M:%S', '%Y-%m-%d %H:%M', '%Y-%m-%d'):
        try:
            dt = datetime.strptime(time_str, fmt)
            return int(dt.timestamp())
        except ValueError:
            continue
    raise ValueError(f"无法解析时间: {time_str}")


def create_client(endpoint, ak, sk):
    """创建 SLS 客户端"""
    try:
        from aliyun.log import LogClient
    except ImportError:
        print("错误：未安装 aliyun-log-python-sdk", file=sys.stderr)
        print("请运行：uv pip install aliyun-log-python-sdk", file=sys.stderr)
        sys.exit(1)
    return LogClient(endpoint, ak, sk)


def list_projects(client):
    """列出所有 project"""
    from aliyun.log import ListProjectRequest
    offset = 0
    while True:
        req = ListProjectRequest(offset=offset, size=100)
        res = client.list_project(req)
        projects = res.get_projects()
        if not projects:
            break
        for p in projects:
            print(f"  {p['projectName']:<40} {p.get('description', '')}")
        offset += 100
        if offset >= res.get_total():
            break


def list_logstores(client, project):
    """列出 project 下所有 logstore"""
    res = client.list_logstore(project)
    for ls in res.get_logstores():
        print(f"  {ls}")


def query_logs(client, project, logstore, from_time, to_time, query, limit=100, reverse=True):
    """查询日志"""
    from aliyun.log import GetLogsRequest

    offset = 0
    batch = min(limit, 100)
    all_logs = []

    while offset < limit:
        req = GetLogsRequest(
            project, logstore, from_time, to_time,
            topic='', query=query, line=batch, offset=offset, reverse=reverse
        )
        res = client.get_logs(req)
        logs = res.get_logs()
        if not logs:
            break
        all_logs.extend(logs)
        if res.is_completed():
            offset += batch
        # 如果不完整，重试同一 offset

    return all_logs


def format_log(log, index=None):
    """格式化单条日志"""
    contents = log.get_contents()
    timestamp = contents.get('__time__', contents.get('time', ''))
    level = contents.get('level', contents.get('severity', ''))
    message = contents.get('message', contents.get('msg', contents.get('content', '')))

    prefix = f"[{index}] " if index is not None else ""

    # 级别图标
    icons = {'ERROR': '🔴', 'WARN': '🟡', 'WARNING': '🟡', 'INFO': '🔵', 'DEBUG': '⚪'}
    icon = icons.get(level.upper(), '⚫') if level else '⚫'

    # 格式化时间
    if timestamp and timestamp.isdigit():
        timestamp = datetime.fromtimestamp(int(timestamp)).strftime('%Y-%m-%d %H:%M:%S')

    print(f"{prefix}{icon} [{timestamp}] {level} - {message}")

    # 显示其他有用字段
    skip_keys = {'__time__', '__source__', '__topic__', 'time', 'level',
                 'severity', 'message', 'msg', 'content'}
    extras = {k: v for k, v in contents.items() if k not in skip_keys and v}
    if extras:
        for k, v in extras.items():
            print(f"   {k}: {v}")
    print()


def format_analytics(logs):
    """格式化分析结果为表格"""
    if not logs:
        print("（无结果）")
        return

    # 收集所有列
    rows = [log.get_contents() for log in logs]
    # 过滤掉 SLS 内置字段
    columns = []
    for key in rows[0].keys():
        if not key.startswith('__'):
            columns.append(key)

    if not columns:
        columns = list(rows[0].keys())

    # 计算列宽
    widths = {col: len(col) for col in columns}
    for row in rows:
        for col in columns:
            val = str(row.get(col, ''))
            widths[col] = max(widths[col], len(val))

    # 打印表头
    header = " | ".join(col.ljust(widths[col]) for col in columns)
    separator = "-|-".join("-" * widths[col] for col in columns)
    print(header)
    print(separator)

    # 打印数据
    for row in rows:
        line = " | ".join(str(row.get(col, '')).ljust(widths[col]) for col in columns)
        print(line)


def load_defaults():
    """从本地配置文件加载默认值，并自动设置代理"""
    script_dir = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, script_dir)
    try:
        from sls_config import get_defaults, resolve_alias, load_config
        config = load_config()
        # 自动设置代理环境变量（如果配置了且环境变量未设置）
        proxy = config.get('https_proxy')
        if proxy and not os.environ.get('HTTPS_PROXY'):
            os.environ['HTTPS_PROXY'] = proxy
            os.environ['HTTP_PROXY'] = proxy
        return get_defaults(), resolve_alias
    except ImportError:
        return {}, lambda _: (None, None)


def main():
    defaults, resolve_alias = load_defaults()

    parser = argparse.ArgumentParser(description='阿里云 SLS 日志查询工具')
    parser.add_argument('--endpoint', default=defaults.get('endpoint'), help='SLS endpoint (如 cn-shenzhen.log.aliyuncs.com)')
    parser.add_argument('--project', default=defaults.get('project'), help='SLS project 名称')
    parser.add_argument('--logstore', default=defaults.get('logstore'), help='SLS logstore 名称')
    parser.add_argument('--alias', help='使用预配置的 logstore 别名（覆盖 project/logstore）')
    parser.add_argument('--query', default='*', help='查询语句')
    parser.add_argument('--minutes', type=int, default=defaults.get('minutes', 15), help='查询最近 N 分钟 (默认 15)')
    parser.add_argument('--from-time', help='起始时间 (格式: YYYY-MM-DD HH:MM:SS)')
    parser.add_argument('--to-time', help='结束时间 (格式: YYYY-MM-DD HH:MM:SS)')
    parser.add_argument('--limit', type=int, default=defaults.get('limit', 100), help='最大返回条数 (默认 100)')
    parser.add_argument('--reverse', action='store_true', default=True, help='按时间倒序')
    parser.add_argument('--json', action='store_true', help='以 JSON 格式输出')
    parser.add_argument('--list-projects', action='store_true', help='列出所有 project')
    parser.add_argument('--list-logstores', action='store_true', help='列出 logstore')

    args = parser.parse_args()

    # 别名覆盖 project/logstore
    if args.alias:
        alias_project, alias_logstore = resolve_alias(args.alias)
        if alias_project and alias_logstore:
            args.project = alias_project
            args.logstore = alias_logstore
        else:
            print(f"错误：未找到别名 '{args.alias}'", file=sys.stderr)
            print("使用 `python sls_config.py alias <name> <project> <logstore>` 添加", file=sys.stderr)
            sys.exit(1)

    # 检查 endpoint
    if not args.endpoint:
        print("错误：需要指定 --endpoint 或在配置文件中设置", file=sys.stderr)
        print("运行 `python sls_config.py init` 初始化配置", file=sys.stderr)
        sys.exit(1)

    # 获取凭据
    ak, sk = get_credentials()
    if not ak or not sk:
        print("错误：未找到阿里云凭据", file=sys.stderr)
        print("请设置环境变量 ALIBABA_CLOUD_ACCESS_KEY_ID 和 ALIBABA_CLOUD_ACCESS_KEY_SECRET", file=sys.stderr)
        print("或配置阿里云 CLI：aliyun configure", file=sys.stderr)
        sys.exit(1)

    client = create_client(args.endpoint, ak, sk)

    # 列出 project
    if args.list_projects:
        print("可用的 Project：")
        list_projects(client)
        return

    # 列出 logstore
    if args.list_logstores:
        if not args.project:
            print("错误：需要指定 --project", file=sys.stderr)
            sys.exit(1)
        print(f"Project [{args.project}] 下的 Logstore：")
        list_logstores(client, args.project)
        return

    # 查询日志
    if not args.project or not args.logstore:
        print("错误：需要指定 --project 和 --logstore", file=sys.stderr)
        sys.exit(1)

    # 计算时间范围
    if args.from_time and args.to_time:
        from_time = parse_time(args.from_time)
        to_time = parse_time(args.to_time)
    else:
        to_time = int(time.time())
        from_time = to_time - args.minutes * 60

    print(f"查询范围: {datetime.fromtimestamp(from_time)} ~ {datetime.fromtimestamp(to_time)}")
    print(f"查询语句: {args.query}")
    print(f"Project: {args.project} | Logstore: {args.logstore}")
    print("-" * 60)

    logs = query_logs(client, args.project, args.logstore, from_time, to_time,
                      args.query, args.limit, args.reverse)

    if not logs:
        print("（未查询到日志）")
        return

    print(f"共 {len(logs)} 条结果\n")

    # 判断是搜索还是分析（包含 | select 则为分析）
    is_analytics = '|' in args.query and 'select' in args.query.lower()

    if args.json:
        results = [log.get_contents() for log in logs]
        print(json.dumps(results, ensure_ascii=False, indent=2))
    elif is_analytics:
        format_analytics(logs)
    else:
        for i, log in enumerate(logs):
            format_log(log, i + 1)


if __name__ == '__main__':
    main()
