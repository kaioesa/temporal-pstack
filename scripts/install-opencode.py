#!/usr/bin/env python3
"""Install temporal-pstack (a Temporal-focused fork of pstack) for OpenCode.

Run from the fork checkout:

  python3 scripts/install-opencode.py [--force] [--no-wire]

Writes into the OpenCode config directory (default ~/.config/opencode):

  skills/<name>/**                    fork skills, frontmatter cleaned
  agents/<name>.md                    temporal-agent, temporal-reviewer, comment-sicko
  commands/<name>.md                  one slash command per installed user-facing skill
  temporal-pstack-opencode.md         harness adapter and mapping
  temporal-pstack-models.md           per-role model rule (inherits pstack-models.md if present)
  .temporal-pstack-manifest.json      what this script installed, for cleanup

Skills and agents already owned by another source (such as upstream pstack or the
official Temporal skills) are skipped unless --force is passed. This lets the fork
install next to the plain skills it routes to.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = Path(os.environ.get("OPENCODE_CONFIG_DIR", Path.home() / ".config" / "opencode")).expanduser()
SKILLS = CONFIG / "skills"
AGENTS = CONFIG / "agents"
COMMANDS = CONFIG / "commands"
MANIFEST = CONFIG / ".temporal-pstack-manifest.json"
ADAPTER = CONFIG / "temporal-pstack-opencode.md"
MODELS = CONFIG / "temporal-pstack-models.md"
UPSTREAM_MODELS = CONFIG / "pstack-models.md"

OTHER_SKILL_SOURCES = [
    Path.home() / ".claude" / "skills",
    Path.home() / ".agents" / "skills",
]

SKILL_KEYS = {"name", "description", "disable-model-invocation", "license", "compatibility", "metadata", "allowed-tools"}
AGENT_KEYS = {"description"}

ADAPTER_DOC = f"""\
# temporal-pstack in OpenCode

Read this once per session, then map every Cursor name in a temporal-pstack skill with
the tables below. When a Cursor field has no row here, drop it and say so. Never pass a
field or value that an OpenCode tool rejects.

The fork checkout on this machine is `{ROOT}`. Installed fork skills live at
`~/.config/opencode/skills/`. Plain Temporal skills (`temporal-developer`,
`temporal-ops`, `temporal-observability`, `temporal-workertuning`,
`temporal-workflow-design-critic`, and siblings) stay installed separately and own
language and product reference. Upstream pstack skills that collide by ID are skipped
by the installer; the fork's own skills still reference local copies in `{ROOT}/skills/`
when needed.

## Tools

| Cursor | OpenCode |
| --- | --- |
| `Task` | the `subagent` tool: `{{agent, description, prompt, model?}}` |
| `Task` with `run_in_background: true` | omit it. Every subagent already runs in the background and reports back when it goes idle. |
| `subagent_type: "generalPurpose"` | `agent: "general"` |
| `subagent_type: "temporal-agent"` / `"temporal-reviewer"` / `"comment-sicko"` | `agent: "temporal-agent"` / `"temporal-reviewer"` / `"comment-sicko"` |
| `readonly: true` | `agent: "explore"`, and put "do not edit files" in the brief |
| `readonly: false` | `agent: "general"` |
| `resume` | pass the earlier child's `sessionID` to the `subagent` tool |
| `file_attachments` | list the absolute paths in the brief |
| `AskQuestion` | the `question` tool (`questions[]` with `header` + `options`). For a free-form preference call, ask in plain text in your reply. |
| Open a todolist / `TodoWrite` | OpenCode has no todo tool. Keep the list in your reply and rewrite it at each phase. |
| `Read` | `read` |
| `Edit` / `Write` | `edit` / `write` |
| `Shell` / `Bash` | `shell` |
| `Grep` / `Glob` | `grep` / `glob` |
| `SendToUser` | ask in your reply |
| Run another skill (`/name`) | `skill` tool with id `name`, or read `~/.config/opencode/skills/<name>/SKILL.md`. When telling the user to type it, write `/<name>`. |

## Models

Every role line is an OpenCode model reference of the shape `provider/model#variant`, where
the variant is one of `low`, `medium`, `high`, `xhigh`, `max`. Verify references with
`opencode models`. Roles with no line run on the parent session model.

The fork reads `~/.config/opencode/temporal-pstack-models.md` (loaded through the
`instructions` array in `opencode.json`). If it is absent, fall back to
`~/.config/opencode/pstack-models.md` for matching role labels, then to the skill defaults
through this table:

| Role | OpenCode fallback |
| --- | --- |
| `feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`, `judgment and prose`, `swarm workers` | parent session model |
| `hardest tasks` | parent session model at higher reasoning if available |
| review and design panels | one entry per configured panel item |

## Paths

| Cursor | OpenCode |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.opencode/skills/`, `~/.config/opencode/skills/` |
| `~/.cursor/plugins/` | `~/.config/opencode/skills/` |
| `.cursor/rules/*.mdc` | `~/.config/opencode/temporal-pstack-models.md`, or a project `AGENTS.md` |
| `.cursor-plugin/plugin.json` | `.temporal-pstack-manifest.json` in `~/.config/opencode/` |

## What OpenCode does not have

Say `Skipped in OpenCode: <step>. <reason>.` in one line and take the next step. Do not
stop, ask, or retry. Leave a placeholder when a later step needed what the skip produced.

| Cursor thing | Reality in OpenCode |
| --- | --- |
| Transcripts at `~/.cursor/projects/<slug>/agent-transcripts/*.jsonl` | OpenCode keeps sessions in its own store, not as JSONL. Use `opencode session list` / the `session` tools if a step needs history; when there is none, skip and say so. |
| Cursor Automations, routine wakes, `api2.cursor.sh` webhooks | Skip. |
| Bugbot | Triage PR checks and review threads with `gh` instead. |
| Cursor cloud agents (`environment: "cloud"`) | Use an OpenCode worktree: `tools.opencode.worktree_create`, or `git worktree add`. Name the branch or commit in the brief. |
| A built-in PR tool | Use `gh pr create` and friends. That is a mapping, not a skip. |
| `/deslop`, `control-cli`, `control-ui` | Not installed. Skip the step and say so, unless the user installs that plugin too. |
"""

MODELS_FALLBACK = """\
<!-- temporal-pstack model roles for OpenCode. Rewrite with /setup-temporal-pstack; keep the shape. -->
# pstack-compatible roles. Unset roles run on the parent session model.
# defaults: 2
# budget: large (xhigh)
feature, refactoring: inherit-parent
bug-fix: inherit-parent
perf-issue: inherit-parent
hillclimb: inherit-parent
judgment and prose: inherit-parent
hardest tasks: inherit-parent
reflect tooling: inherit-parent
reflect judgment, divergent, synthesizer: inherit-parent
arena runners: inherit-parent
arena cross-judge pool: inherit-parent
swarm workers: inherit-parent
architect runners: inherit-parent
interrogate reviewers: inherit-parent
"""


def die(message: str) -> None:
    print(f"install-opencode: {message}", file=sys.stderr)
    raise SystemExit(1)


def split_frontmatter(text: str) -> tuple[list[str], str]:
    match = re.match(r"^---\r?\n(.*?)\r?\n---\r?\n?", text, re.S)
    if not match:
        return [], text
    return match.group(1).splitlines(), text[match.end():]


def rebuild(front_lines: list[str], keep: set[str], drop: set[str] = frozenset()) -> list[str]:
    out = []
    for line in front_lines:
        match = re.match(r"^([A-Za-z0-9_-]+):", line)
        if not match:
            continue
        key = match.group(1)
        if key in drop or key not in keep:
            continue
        out.append(line)
    return out


def rewrite_text(text: str) -> str:
    subs = [
        ("~/.cursor/rules/temporal-pstack-models.mdc", "~/.config/opencode/temporal-pstack-models.md"),
        ("~/.cursor/rules/pstack-models.mdc", "~/.config/opencode/temporal-pstack-models.md"),
        ("~/.cursor/plugins/", "~/.config/opencode/skills/"),
        ("~/.cursor/skills/", "~/.config/opencode/skills/"),
        (".cursor/skills/", ".opencode/skills/"),
        (".cursor-plugin/plugin.json", ".temporal-pstack-manifest.json"),
    ]
    for old, new in subs:
        text = text.replace(old, new)
    return text


def tree_hash(root: Path) -> str:
    digest = hashlib.sha256()
    for path in sorted(p for p in root.rglob("*") if p.is_file()):
        digest.update(str(path.relative_to(root)).encode())
        digest.update(path.read_bytes())
    return digest.hexdigest()


def copy_skill(src: Path, dst: Path, *, force_visible: bool) -> None:
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(src, dst)
    for md in dst.rglob("*.md"):
        raw = md.read_text(encoding="utf-8")
        front, body = split_frontmatter(raw)
        drop = {"disable-model-invocation"} if force_visible else set()
        kept = rebuild(front, SKILL_KEYS, drop)
        body = rewrite_text(body)
        md.write_text("---\n" + "\n".join(kept) + "\n---\n" + body, encoding="utf-8")
    for other in dst.rglob("*"):
        if other.is_file() and other.suffix != ".md":
            try:
                raw = other.read_text(encoding="utf-8")
            except (UnicodeDecodeError, OSError):
                continue
            new = rewrite_text(raw)
            if new != raw:
                other.write_text(new, encoding="utf-8")
    if dst.name == "temporal-mode":
        md = dst / "SKILL.md"
        text = md.read_text(encoding="utf-8")
        pointer = (
            "\n> Harness: you are running in OpenCode, not Cursor. Read "
            "`~/.config/opencode/temporal-pstack-opencode.md` once before your first tool call and "
            "map every Cursor tool, model slug, and path in this skill through it.\n"
        )
        text = re.sub(r"(\n#[^\n]*\n)", r"\1" + pointer, text, count=1)
        md.write_text(text, encoding="utf-8")


def install_agent(src: Path, dst: Path) -> None:
    front, body = split_frontmatter(src.read_text(encoding="utf-8"))
    kept = rebuild(front, AGENT_KEYS)
    kept.append("mode: subagent")
    body = rewrite_text(body)
    pointer = (
        "> Harness: you are running in OpenCode, not Cursor. Read "
        "`~/.config/opencode/temporal-pstack-opencode.md` before your first tool call and map every "
        "Cursor tool, model slug, and path in this brief through it. OpenCode has no todo "
        "tool: keep any list in your reply.\n\n"
    )
    dst.write_text("---\n" + "\n".join(kept) + "\n---\n\n" + pointer + body.lstrip(), encoding="utf-8")


def command_doc(name: str, description: str) -> str:
    description = " ".join(description.split())
    if len(description) > 200:
        description = description[:197].rstrip() + "..."
    description = description.replace('"', "'")
    return (
        "---\n"
        f'description: "{description}"\n'
        "---\n\n"
        f"Load the `{name}` skill (skill id: `{name}`) with the `skill` tool and follow it for "
        "this request. Read `~/.config/opencode/temporal-pstack-opencode.md` first if you have not yet "
        "this session: it maps temporal-pstack's Cursor tool names, model slugs, and paths to OpenCode.\n\n"
        "$ARGUMENTS\n"
    )


def ensure_instruction(path: Path) -> None:
    config = CONFIG / "opencode.json"
    if not config.exists():
        if (CONFIG / "opencode.jsonc").exists():
            print(
                f"install-opencode: add \"{path}\" to the `instructions` array in "
                f"{CONFIG / 'opencode.jsonc'} by hand; the model rule is not loaded until then",
                file=sys.stderr,
            )
        return
    raw = config.read_text(encoding="utf-8")
    data = json.loads(raw)
    entries = [entry for entry in data.get("instructions", []) if isinstance(entry, str)]
    if str(path) in entries:
        return
    data["instructions"] = entries + [str(path)]
    text = json.dumps(data, indent=2, ensure_ascii=False) + "\n"
    if json.loads(text) != data:
        die(f"refusing to rewrite {config}: round-trip did not match")
    backup = config.with_suffix(f".json.bak-temporal-pstack-{int(time.time())}")
    shutil.copy2(config, backup)
    config.write_text(text, encoding="utf-8")
    print(f"  added {path} to the `instructions` array in {config} (backup: {backup.name})")


def main() -> None:
    parser = argparse.ArgumentParser(description="Install temporal-pstack into an OpenCode config directory")
    parser.add_argument("--force", action="store_true", help="overwrite skill and agent IDs owned by other sources")
    parser.add_argument("--no-wire", action="store_true", help="do not edit opencode.json instructions")
    args = parser.parse_args()

    source = ROOT / "skills"
    agents_source = ROOT / "agents"
    if not source.is_dir() or not (source / "temporal-mode" / "SKILL.md").is_file():
        die(f"no temporal-pstack tree at {ROOT}")

    for directory in (SKILLS, AGENTS, COMMANDS):
        directory.mkdir(parents=True, exist_ok=True)

    previous = json.loads(MANIFEST.read_text()) if MANIFEST.exists() else {}
    manifest: dict[str, object] = {"skills": [], "agents": [], "commands": [], "hashes": {}}
    old_hashes = previous.get("hashes", {})

    ours = set(previous.get("skills", []))
    taken: set[str] = set()
    for other_source in OTHER_SKILL_SOURCES:
        if not other_source.exists():
            continue
        for path in other_source.iterdir():
            if path.is_dir() and (path / "SKILL.md").is_file():
                taken.add(path.name)
            elif path.is_file() and path.suffix == ".md":
                taken.add(path.stem)
    if SKILLS.exists():
        taken |= {
            path.name
            for path in SKILLS.iterdir()
            if path.name not in ours and (path / "SKILL.md").is_file()
        }

    skipped: list[str] = []
    for src in sorted(p for p in source.iterdir() if (p / "SKILL.md").is_file()):
        if src.name in taken and not args.force:
            skipped.append(src.name)
            continue
        digest = tree_hash(src)
        manifest["hashes"][src.name] = digest  # type: ignore[index]
        unchanged = old_hashes.get(src.name) == digest and (SKILLS / src.name / "SKILL.md").is_file()
        if not unchanged:
            copy_skill(src, SKILLS / src.name, force_visible=(src.name == "typescript-best-practices"))
        manifest["skills"].append(src.name)  # type: ignore[union-attr]

    ours_agents = set(previous.get("agents", []))
    skipped_agents: list[str] = []
    for src in sorted(agents_source.glob("*.md")):
        dst = AGENTS / src.name
        agent_id = src.stem
        if dst.exists() and src.name not in ours_agents and not args.force:
            skipped_agents.append(agent_id)
            continue
        install_agent(src, dst)
        manifest["agents"].append(src.name)  # type: ignore[union-attr]

    for src in sorted(p for p in source.iterdir() if (p / "SKILL.md").is_file()):
        if src.name.startswith("principle-") or src.name in skipped:
            continue
        front, _ = split_frontmatter((src / "SKILL.md").read_text(encoding="utf-8"))
        description = next((line.split(":", 1)[1].strip().strip('"') for line in front if line.startswith("description:")), "")
        (COMMANDS / f"{src.name}.md").write_text(command_doc(src.name, description), encoding="utf-8")
        manifest["commands"].append(f"{src.name}.md")  # type: ignore[union-attr]

    ADAPTER.write_text(ADAPTER_DOC, encoding="utf-8")
    if not MODELS.exists():
        if UPSTREAM_MODELS.exists():
            inherited = UPSTREAM_MODELS.read_text(encoding="utf-8")
            inherited = inherited.replace("pstack model roles", "temporal-pstack model roles").replace(
                "/setup-pstack", "/setup-temporal-pstack"
            )
            MODELS.write_text(inherited, encoding="utf-8")
        else:
            MODELS.write_text(MODELS_FALLBACK, encoding="utf-8")
    if not args.no_wire:
        ensure_instruction(MODELS)

    removed = []
    for kind, location in (("skills", SKILLS), ("agents", AGENTS), ("commands", COMMANDS)):
        for old in set(previous.get(kind, [])) - set(manifest[kind]):  # type: ignore[arg-type]
            target = location / old
            if target.is_dir():
                shutil.rmtree(target)
            elif target.exists():
                target.unlink()
            removed.append(f"{kind}/{old}")

    MANIFEST.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n", encoding="utf-8")

    version = "0.1.0"
    try:
        version = json.loads((ROOT / "plugin.json").read_text())["version"]
    except Exception:
        pass

    print(f"temporal-pstack {version} -> {CONFIG}")
    print(f"  {len(manifest['skills'])} skills, {len(manifest['agents'])} agents, {len(manifest['commands'])} commands")
    if skipped:
        print("  kept existing skill IDs from other sources: " + ", ".join(skipped))
    if skipped_agents:
        print("  kept existing agent IDs from other sources: " + ", ".join(skipped_agents))
    if removed:
        print("  removed: " + ", ".join(removed))


if __name__ == "__main__":
    main()
