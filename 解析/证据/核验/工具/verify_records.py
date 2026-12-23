#!/usr/bin/env python3
"""按主题记录中的版本和证据核对当前安装源码，并生成锚点结果。"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import sys

try:
    import yaml
except ImportError as error:
    raise SystemExit("需要 PyYAML：python3 -m pip install pyyaml") from error


PROJECT_ROOT = Path(__file__).resolve().parents[4]
TOPIC_ROOT = PROJECT_ROOT / "解析" / "现行" / "主题"
RESULT_ROOT = PROJECT_ROOT / "解析" / "证据" / "核验" / "结果"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--install-root",
        default=os.environ.get(
            "DSH_TAVERN_APP",
            str(Path.home() / ".dsh-tavern" / "apps" / "dsh-tavern"),
        ),
        help="DSH Tavern 安装目录",
    )
    parser.add_argument(
        "--dsh-home",
        default=os.environ.get("DSH_HOME", str(Path.home() / ".dsh-tavern")),
        help="DSH 数据与运行时根目录",
    )
    parser.add_argument(
        "--upstream-root",
        default=os.environ.get("DSH_TAVERN_UPSTREAM"),
        help="同提交上游源码目录；未提供时，上游测试证据标记为未取回",
    )
    parser.add_argument(
        "--no-write",
        action="store_true",
        help="只校验，不生成核验结果文件",
    )
    parser.add_argument(
        "--strict",
        action="store_true",
        help="要求当前版本、提交完全一致，并且每条证据都命中；跳过和外部证据缺失也算失败",
    )
    return parser.parse_args()


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def read_install_identity(install_root: Path) -> tuple[str, str]:
    package = read_json(install_root / "package.json")
    release = read_json(install_root / ".dsh-tavern-release.json")
    version = str(package.get("version") or "")
    commit = str(release.get("commit") or "")
    if not version or not commit:
        raise SystemExit("安装目录缺少版本号或提交记录")
    return version, commit


def source_roots(args: argparse.Namespace) -> dict[str, Path | None]:
    install_root = Path(args.install_root).expanduser().resolve()
    dsh_home = Path(args.dsh_home).expanduser().resolve()
    upstream = (
        Path(args.upstream_root).expanduser().resolve()
        if args.upstream_root
        else None
    )
    return {
        "install": install_root,
        "runtime": dsh_home / "runtime" / "lib" / "node_modules",
        "upstream": upstream,
    }


def line_number(text: str, offset: int) -> int:
    return text.count("\n", 0, offset) + 1


def line_end(text: str, start: int, end: int) -> int:
    return text.count("\n", 0, max(start, end - 1)) + 1


def checked_path(root: Path, relative: str) -> Path | None:
    candidate = (root / relative).resolve()
    try:
        candidate.relative_to(root.resolve())
    except ValueError:
        return None
    return candidate


def inspect_evidence(evidence: dict, roots: dict[str, Path | None]) -> dict:
    kind = str(evidence.get("来源") or "未注明")
    root_name = str(evidence.get("根") or "")
    relative = str(evidence.get("路径") or "")
    symbol = str(evidence.get("符号") or "")
    snippet = str(evidence.get("原文片段") or "")
    base = roots.get(root_name)

    result = {
        "来源": kind,
        "根": root_name,
        "路径": relative,
        "符号": symbol,
        "片段": bool(snippet),
        "状态": "",
        "行号": "",
        "片段哈希": "",
    }

    if not root_name:
        result["状态"] = "记录缺少证据根"
        return result
    if base is None:
        result["状态"] = "上游目录未取回" if root_name == "upstream" else "该证据根未提供"
        return result
    if not relative:
        result["状态"] = "记录缺少路径"
        return result
    target = checked_path(base, relative)
    if target is None:
        result["状态"] = "路径越出证据根，拒绝读取"
        return result
    if not target.is_file():
        result["状态"] = "上游文件不存在" if root_name == "upstream" else "文件不存在"
        return result
    if not symbol and not snippet:
        result["状态"] = "缺少符号或原文片段"
        return result

    text = target.read_text(encoding="utf-8", errors="replace")
    found_ranges: list[tuple[int, int, str]] = []

    if snippet:
        start = text.find(snippet)
        if start < 0:
            result["状态"] = "原文片段缺失"
            return result
        found_ranges.append(
            (
                line_number(text, start),
                line_end(text, start, start + len(snippet)),
                hashlib.sha256(snippet.encode("utf-8")).hexdigest()[:12],
            )
        )

    if symbol:
        matches = list(re.finditer(re.escape(symbol), text))
        if not matches:
            result["状态"] = "符号缺失"
            return result
        if not found_ranges:
            escaped = re.escape(symbol)
            definition_patterns = [
                rf"^\s*(?:export\s+)?(?:async\s+)?function\s+{escaped}\s*\(",
                rf"^\s*(?:export\s+)?(?:const|let|var)\s+{escaped}\b",
                rf"^\s*(?:export\s+)?class\s+{escaped}\b",
                rf"^\s*{escaped}\s*\([^)]*\)\s*\{{",
            ]
            definition_matches = []
            for match in matches:
                start_line = line_number(text, match.start())
                source_line = text.splitlines()[start_line - 1]
                if any(re.search(pattern, source_line) for pattern in definition_patterns):
                    definition_matches.append(match)
            for match in (definition_matches or matches)[:5]:
                start_line = line_number(text, match.start())
                original_line = text.splitlines()[start_line - 1]
                digest = hashlib.sha256(original_line.encode("utf-8")).hexdigest()[:12]
                found_ranges.append((start_line, start_line, digest))

    lines = []
    hashes = []
    for start_line, end_line_value, digest in found_ranges:
        span = (
            str(start_line)
            if start_line == end_line_value
            else f"{start_line}-{end_line_value}"
        )
        if span not in lines:
            lines.append(span)
        if digest not in hashes:
            hashes.append(digest)

    result["状态"] = "命中"
    result["行号"] = "、".join(lines)
    result["片段哈希"] = "、".join(hashes)
    return result


def table_escape(value: object) -> str:
    return str(value or "").replace("|", "\\|").replace("\n", " ")


def build_topic_result(record: dict, rows: list[dict]) -> str:
    topic = str(record.get("主题") or "")
    title = str(record.get("名称") or topic)
    lines = [
        "# 主题锚点核验",
        "",
        f"主题：`{topic}` · {title}",
        f"适用版本：`{record.get('适用版本', '')}`",
        f"安装提交：`{record.get('安装提交', '')}`",
        "生成方式：由 `记录.yml` 中的路径、符号或原文片段按当前证据根重新定位；行号不在手写记录中保存。",
        "",
        "| 事实编号 | 证据来源 | 证据根 | 路径 | 符号 | 当前行号 | 片段哈希 | 状态 |",
        "|---|---|---|---|---|---|---|---|",
    ]
    for row in rows:
        evidence = row["证据"]
        lines.append(
            "| "
            + " | ".join(
                [
                    table_escape(row["编号"]),
                    table_escape(evidence["来源"]),
                    table_escape(evidence["根"] or "—"),
                    f"`{table_escape(evidence['路径'])}`",
                    table_escape(evidence["符号"] or "—"),
                    table_escape(evidence["行号"] or "—"),
                    table_escape(evidence["片段哈希"] or "—"),
                    table_escape(evidence["状态"]),
                ]
            )
            + " |"
        )
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    args = parse_args()
    roots = source_roots(args)
    install_root = roots["install"]
    if install_root is None:
        raise SystemExit("缺少安装目录")
    version, commit = read_install_identity(install_root)

    result_rows: list[dict] = []
    topic_rows: dict[str, list[dict]] = {}
    records: dict[str, dict] = {}
    summary_rows: list[dict] = []

    for record_path in sorted(TOPIC_ROOT.glob("*/记录.yml")):
        record = yaml.safe_load(record_path.read_text(encoding="utf-8")) or {}
        topic = str(record.get("主题") or record_path.parent.name)
        records[topic] = record
        topic_rows[topic] = []
        same_version = (
            str(record.get("适用版本", "")) == version
            and str(record.get("安装提交", "")) == commit
        )
        facts = record.get("事实") or []
        for fact in facts:
            fact_id = str(fact.get("编号") or "未编号")
            for evidence in fact.get("证据") or []:
                if same_version:
                    checked = inspect_evidence(evidence, roots)
                else:
                    checked = {
                        "来源": str(evidence.get("来源") or "未注明"),
                        "根": str(evidence.get("根") or ""),
                        "路径": str(evidence.get("路径") or ""),
                        "符号": str(evidence.get("符号") or ""),
                        "片段": bool(evidence.get("原文片段")),
                        "状态": "适用版本或提交不同，跳过当前安装核验",
                        "行号": "",
                        "片段哈希": "",
                    }
                row = {"主题": topic, "编号": fact_id, "证据": checked}
                topic_rows[topic].append(row)
                result_rows.append(row)
        summary_rows.append(
            {
                "主题": topic,
                "名称": record.get("名称", topic),
                "适用版本": record.get("适用版本", ""),
                "正文状态": record.get("正文状态", ""),
                "事实数": len(facts),
                "同当前安装": same_version,
            }
        )

    if not result_rows:
        raise SystemExit("没有找到主题事实记录")

    skipped_status = "适用版本或提交不同，跳过当前安装核验"
    current = [row for row in result_rows if row["证据"]["状态"] != skipped_status]
    failures = [
        row
        for row in current
        if row["证据"]["状态"] not in {"命中", "上游目录未取回", "该证据根未提供"}
    ]
    external_missing = [
        row for row in current if row["证据"]["状态"] in {"上游目录未取回", "该证据根未提供"}
    ]
    strict_issues = [row for row in result_rows if row["证据"]["状态"] != "命中"]

    lines = [
        "# 记录核验汇总",
        "",
        f"当前安装：`dsh-profile-tavern {version}`",
        f"安装提交：`{commit}`",
        "",
        "| 主题 | 名称 | 记录适用版本 | 正文状态 | 事实数 | 当前安装核验 |",
        "|---|---|---|---|---:|---|",
    ]
    for row in summary_rows:
        check = "是" if row["同当前安装"] else "否，仅保留历史或待核记录"
        lines.append(
            f"| `{row['主题']}` | {table_escape(row['名称'])} | `{row['适用版本']}` | "
            f"{table_escape(row['正文状态'])} | {row['事实数']} | {check} |"
        )
    lines.extend(
        [
            "",
            f"- 当前安装版本命中：{len(current) - len(failures) - len(external_missing)}",
            f"- 当前安装版本失败：{len(failures)}",
            f"- 外部证据未取回：{len(external_missing)}",
            f"- 因适用版本或提交不同而跳过：{len(result_rows) - len(current)}",
            f"- 严格模式：{'开启' if args.strict else '关闭'}",
            "",
        ]
    )
    if failures:
        lines.extend(["## 失败项", "", "| 主题 | 事实编号 | 路径 | 状态 |", "|---|---|---|---|"])
        for row in failures:
            evidence = row["证据"]
            lines.append(
                f"| `{row['主题']}` | `{row['编号']}` | `{evidence['路径']}` | "
                f"{table_escape(evidence['状态'])} |"
            )
        lines.append("")
    if args.strict and strict_issues:
        lines.extend(
            [
                "## 严格模式未通过项",
                "",
                "严格模式要求当前版本和提交一致，且每条证据都实际命中。"
                "上游证据需提供同提交的 `--upstream-root`。",
                "",
                "| 主题 | 事实编号 | 路径 | 状态 |",
                "|---|---|---|---|",
            ]
        )
        for row in strict_issues:
            evidence = row["证据"]
            lines.append(
                f"| `{row['主题']}` | `{row['编号']}` | `{evidence['路径']}` | "
                f"{table_escape(evidence['状态'])} |"
            )
        lines.append("")

    if args.no_write:
        print("\n".join(lines))
        return 1 if failures or (args.strict and strict_issues) else 0

    commit_short = commit[:8]
    output_root = RESULT_ROOT / f"{version}-{commit_short}"
    output_root.mkdir(parents=True, exist_ok=True)
    (output_root / "记录核验.md").write_text("\n".join(lines), encoding="utf-8")
    for topic, record in records.items():
        rows = topic_rows[topic]
        current_rows = [
            row
            for row in rows
            if row["证据"]["状态"] != "适用版本或提交不同，跳过当前安装核验"
        ]
        if current_rows:
            (output_root / f"{topic}-锚点.md").write_text(
                build_topic_result(record, current_rows), encoding="utf-8"
            )

    print(
        f"当前安装 {version} · {commit_short}："
        f"失败 {len(failures)}，外部未取回 {len(external_missing)}，"
        f"跳过 {len(result_rows) - len(current)}，"
        f"严格模式未通过 {len(strict_issues) if args.strict else 0}；"
        f"结果写入 {output_root}"
    )
    return 1 if failures or (args.strict and strict_issues) else 0


if __name__ == "__main__":
    sys.exit(main())
