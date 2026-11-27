#!/usr/bin/env python3
"""
SLS 本地配置管理工具

配置文件路径：~/.config/sls-analyst/config.yaml

用法：
    # 初始化配置（交互式）
    python sls_config.py init

    # 查看当前配置
    python sls_config.py show

    # 设置单个值
    python sls_config.py set endpoint cn-shenzhen.log.aliyuncs.com
    python sls_config.py set default_project my-project
    python sls_config.py set default_logstore my-logstore

    # 添加常用 logstore 别名
    python sls_config.py alias app my-project my-app-logstore
    python sls_config.py alias nginx my-project my-nginx-logstore

    # 查询时使用别名
    python sls_query.py --alias app --query "level: ERROR"
"""

import argparse
import json
import os

CONFIG_DIR = os.path.expanduser('~/.config/sls-analyst')
CONFIG_PATH = os.path.join(CONFIG_DIR, 'config.yaml')


def load_config():
    """加载配置文件"""
    if not os.path.exists(CONFIG_PATH):
        return {}
    try:
        import yaml
    except ImportError:
        # 没有 PyYAML 则用简单的 key: value 解析
        return _load_simple(CONFIG_PATH)

    with open(CONFIG_PATH) as f:
        return yaml.safe_load(f) or {}


def save_config(config):
    """保存配置文件"""
    os.makedirs(CONFIG_DIR, exist_ok=True)
    try:
        import yaml
        with open(CONFIG_PATH, 'w') as f:
            yaml.dump(config, f, default_flow_style=False, allow_unicode=True, sort_keys=False)
    except ImportError:
        _save_simple(CONFIG_PATH, config)


def _load_simple(path):
    """简易 YAML 解析（不依赖 PyYAML，仅支持扁平和一层嵌套）"""
    config = {}
    current_section = None
    with open(path) as f:
        for line in f:
            stripped = line.rstrip()
            if not stripped or stripped.startswith('#'):
                continue
            # 检测缩进
            indent = len(line) - len(line.lstrip())
            parts = stripped.split(':', 1)
            if len(parts) != 2:
                continue
            key = parts[0].strip()
            value = parts[1].strip()

            if indent == 0 and not value:
                # 这是一个 section
                current_section = key
                config[current_section] = {}
            elif indent > 0 and current_section:
                # section 内的 key
                config[current_section][key] = _parse_value(value)
            else:
                config[key] = _parse_value(value)
                current_section = None
    return config


def _parse_value(value):
    """解析值"""
    # 去掉引号
    if (value.startswith('"') and value.endswith('"')) or \
       (value.startswith("'") and value.endswith("'")):
        return value[1:-1]
    if value.lower() in ('true', 'yes'):
        return True
    if value.lower() in ('false', 'no'):
        return False
    try:
        return int(value)
    except ValueError:
        pass
    return value


def _save_simple(path, config):
    """简易 YAML 写入"""
    with open(path, 'w') as f:
        for key, value in config.items():
            if isinstance(value, dict):
                f.write(f"{key}:\n")
                for k, v in value.items():
                    f.write(f"  {k}: {v}\n")
            else:
                f.write(f"{key}: {value}\n")


def cmd_init(_args):
    """交互式初始化配置"""
    config = load_config()

    print("=== SLS 日志分析助手 - 配置初始化 ===\n")

    endpoint = input(f"SLS Endpoint [{config.get('endpoint', 'cn-shenzhen.log.aliyuncs.com')}]: ").strip()
    if endpoint:
        config['endpoint'] = endpoint
    elif 'endpoint' not in config:
        config['endpoint'] = 'cn-shenzhen.log.aliyuncs.com'

    project = input(f"默认 Project [{config.get('default_project', '')}]: ").strip()
    if project:
        config['default_project'] = project

    logstore = input(f"默认 Logstore [{config.get('default_logstore', '')}]: ").strip()
    if logstore:
        config['default_logstore'] = logstore

    minutes = input(f"默认查询时间范围(分钟) [{config.get('default_minutes', 15)}]: ").strip()
    if minutes:
        config['default_minutes'] = int(minutes)
    elif 'default_minutes' not in config:
        config['default_minutes'] = 15

    limit = input(f"默认返回条数 [{config.get('default_limit', 100)}]: ").strip()
    if limit:
        config['default_limit'] = int(limit)
    elif 'default_limit' not in config:
        config['default_limit'] = 100

    save_config(config)
    print(f"\n✅ 配置已保存到 {CONFIG_PATH}")
    cmd_show(None)


def cmd_show(_args):
    """显示当前配置（凭据脱敏）"""
    config = load_config()
    if not config:
        print(f"❌ 未找到配置文件 ({CONFIG_PATH})")
        print("运行 `python sls_config.py init` 初始化")
        return

    print(f"\n📄 配置文件: {CONFIG_PATH}\n")
    # 脱敏显示凭据
    display = dict(config)
    for key in ('access_key_id', 'access_key_secret'):
        val = display.get(key, '')
        if val and len(val) > 8:
            display[key] = val[:4] + '****' + val[-4:]
    _print_config(display)


def _print_config(config, indent=0):
    """递归打印配置"""
    prefix = "  " * indent
    for key, value in config.items():
        if isinstance(value, dict):
            print(f"{prefix}{key}:")
            _print_config(value, indent + 1)
        else:
            print(f"{prefix}{key}: {value}")


def cmd_set(args):
    """设置配置项"""
    config = load_config()
    config[args.key] = _parse_value(args.value)
    save_config(config)
    print(f"✅ {args.key} = {args.value}")


def cmd_alias(args):
    """添加 logstore 别名"""
    config = load_config()
    if 'aliases' not in config:
        config['aliases'] = {}
    config['aliases'][args.name] = {
        'project': args.project,
        'logstore': args.logstore,
    }
    save_config(config)
    print(f"✅ 别名 '{args.name}' → {args.project}/{args.logstore}")


def resolve_alias(alias_name):
    """解析别名，返回 (project, logstore) 或 None"""
    config = load_config()
    aliases = config.get('aliases', {})
    if alias_name in aliases:
        a = aliases[alias_name]
        return a.get('project'), a.get('logstore')
    return None, None


def get_credentials():
    """按优先级获取阿里云凭据：配置文件 > 环境变量 > 阿里云 CLI"""
    config = load_config()

    # 1. 配置文件
    ak = config.get('access_key_id')
    sk = config.get('access_key_secret')
    if ak and sk:
        return ak, sk

    # 2. 环境变量
    ak = os.environ.get('ALIBABA_CLOUD_ACCESS_KEY_ID')
    sk = os.environ.get('ALIBABA_CLOUD_ACCESS_KEY_SECRET')
    if ak and sk:
        return ak, sk

    # 3. 阿里云 CLI 配置
    cli_config_path = os.path.expanduser('~/.aliyun/config.json')
    if os.path.exists(cli_config_path):
        with open(cli_config_path) as f:
            cli_config = json.load(f)
            current = cli_config.get('current', '')
            for profile in cli_config.get('profiles', []):
                if profile.get('name') == current:
                    ak = profile.get('access_key_id')
                    sk = profile.get('access_key_secret')
                    if ak and sk:
                        return ak, sk

    return None, None


def get_defaults():
    """获取默认配置，返回 dict"""
    config = load_config()
    return {
        'endpoint': config.get('endpoint'),
        'project': config.get('default_project'),
        'logstore': config.get('default_logstore'),
        'minutes': config.get('default_minutes', 15),
        'limit': config.get('default_limit', 100),
    }


def main():
    parser = argparse.ArgumentParser(description='SLS 本地配置管理')
    sub = parser.add_subparsers(dest='command')

    sub.add_parser('init', help='交互式初始化配置')
    sub.add_parser('show', help='查看当前配置')

    p_set = sub.add_parser('set', help='设置配置项')
    p_set.add_argument('key', help='配置键')
    p_set.add_argument('value', help='配置值')

    p_alias = sub.add_parser('alias', help='添加 logstore 别名')
    p_alias.add_argument('name', help='别名')
    p_alias.add_argument('project', help='Project 名称')
    p_alias.add_argument('logstore', help='Logstore 名称')

    args = parser.parse_args()

    commands = {
        'init': cmd_init,
        'show': cmd_show,
        'set': cmd_set,
        'alias': cmd_alias,
    }

    if args.command in commands:
        commands[args.command](args)
    else:
        parser.print_help()


if __name__ == '__main__':
    main()
