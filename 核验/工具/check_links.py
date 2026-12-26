#!/usr/bin/env python3
"""检查项目当前 Markdown 文档中的本地相对链接。"""

from __future__ import annotations

from pathlib import Path
import re
import sys
from urllib.parse import unquote


PROJECT_ROOT = Path(__file__).resolve().parents[2]
# Wiki 导航保存公开页面的原样源稿，页内有不带扩展名的 Wiki 相对地址；
# 这些地址由 GitHub Wiki 解析，不能按本地文件路径检查。
SKIP_DIRS: set[Path] = set()
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")


def markdown_files() -> list[Path]:
    files = [PROJECT_ROOT / "README.md"]
    for directory in ("协作与模板", "开发制作", "基座机制", "核验", "示例与截图"):
        files.extend((PROJECT_ROOT / directory).rglob("*.md"))
    selected = []
    for path in files:
        if not path.is_file():
            continue
        if any(path.is_relative_to(skip) for skip in SKIP_DIRS):
            continue
        selected.append(path)
    return sorted(set(selected))


def main() -> int:
    broken: list[tuple[Path, str, Path]] = []
    checked = 0
    for file in markdown_files():
        text = file.read_text(encoding="utf-8")
        for match in LINK.finditer(text):
            raw = match.group(1).strip()
            if (
                not raw
                or raw.startswith(("#", "http://", "https://", "mailto:"))
                or "{{" in raw
            ):
                continue
            target_text = raw.split("#", 1)[0].strip()
            if target_text.startswith("<") and target_text.endswith(">"):
                target_text = target_text[1:-1]
            target_text = unquote(target_text)
            if not target_text:
                continue
            checked += 1
            target = (PROJECT_ROOT / target_text.lstrip('/')).resolve() if target_text.startswith('/') else (file.parent / target_text).resolve()
            if not target.exists():
                broken.append((file, raw, target))

    print(f"已检查本地链接 {checked} 条，失效 {len(broken)} 条")
    for file, raw, target in broken:
        print(f"{file.relative_to(PROJECT_ROOT)} -> {raw}")
    return 1 if broken else 0


if __name__ == "__main__":
    sys.exit(main())
