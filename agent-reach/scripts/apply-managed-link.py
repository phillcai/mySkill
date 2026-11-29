from importlib.util import find_spec
import os
from pathlib import Path
import stat
import tempfile

SKILL_OLD = '''def skill_dir() -> Path:
    return home_dir() / ".agents" / "skills" / SKILL_NAME
'''
SKILL_NEW = '''def skill_dir() -> Path:
    from agent_reach.utils.paths import ensure_no_symlink_path

    home = home_dir()
    entry = home / ".agents" / "skills" / SKILL_NAME
    managed = home / ".cc-switch" / "skills" / SKILL_NAME
    if entry.is_symlink():
        # 只支持共享入口直连 CC Switch 中同名的实际目录。
        target = Path(os.path.abspath(entry.parent / entry.readlink()))
        if target == managed:
            ensure_no_symlink_path(entry.parent, "skill entry parent")
            ensure_no_symlink_path(managed, "CC Switch skill directory")
            if managed.is_dir():
                return managed
    return entry
'''
UPGRADE_OLD = '''        exe = shutil.which("agent-reach") or sys.argv[0]
        out = subprocess.run([exe, "update", "--sync-only"], capture_output=True, text=True, timeout=1800)
'''
UPGRADE_NEW = '''        exe = shutil.which("agent-reach") or sys.argv[0]
        managed = home_dir() / ".cc-switch" / "skills" / SKILL_NAME
        if skill_dir() == managed:
            # uv 会替换安装包，先给新版本恢复路径兼容，再同步 skill。
            repair = managed / "scripts" / "apply-managed-link.py"
            proc = subprocess.run([sys.executable, str(repair)], capture_output=True, text=True, timeout=30)
            if proc.returncode != 0:
                raise ReachError(UPSTREAM_BROKEN, f"无法恢复 CC Switch 路径兼容：{proc.stderr.strip()}") from None
        out = subprocess.run([exe, "update", "--sync-only"], capture_output=True, text=True, timeout=1800)
        if out.returncode != 0:
            raise ReachError(UPSTREAM_BROKEN, "Agent Reach 已升级，配套 skill 同步失败",
                             hint=out.stdout.strip().split("\\n")[-1] or out.stderr.strip()) from None
'''

def apply(package_root: Path) -> None:
    target = package_root / "runtime" / "manage.py"
    content = target.read_text(encoding="utf-8")
    updated = content
    for old, new in ((SKILL_OLD, SKILL_NEW), (UPGRADE_OLD, UPGRADE_NEW)):
        if new in updated:
            continue
        if updated.count(old) != 1:
            raise SystemExit("当前 Agent Reach 的同步代码已变化，请先检查兼容性。")
        updated = updated.replace(old, new, 1)
    if updated == content:
        return
    compile(updated, str(target), "exec")
    mode = stat.S_IMODE(target.stat().st_mode)
    with tempfile.TemporaryDirectory(dir=target.parent) as folder:
        staged = Path(folder) / "manage.py"
        staged.write_text(updated, encoding="utf-8")
        staged.chmod(mode)
        os.replace(staged, target)

if __name__ == "__main__":
    spec = find_spec("agent_reach")
    if spec is None or not spec.origin:
        raise SystemExit("当前 Python 环境中没有安装 Agent Reach。")
    apply(Path(spec.origin).parent)
