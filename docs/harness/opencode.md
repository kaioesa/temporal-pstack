# temporal-pstack in OpenCode

Read this once per session, then map every Cursor name in a temporal-pstack skill with the tables below. When a Cursor field has no row here, drop it and say so. Never pass a field or value that an OpenCode tool rejects.

The fork checkout holds `skills/`, `agents/`, `docs/`, `scripts/`, and `README.md`. Installed fork skills live at `~/.config/opencode/skills/`. Plain Temporal skills stay in their own skill directories and own language and product reference.

## Install

```bash
cd /path/to/temporal-pstack
python3 scripts/install-opencode.py
```

The installer writes `~/.config/opencode/temporal-pstack-opencode.md`, `temporal-pstack-models.md`, skills, agents, and commands. It skips colliding IDs unless `--force` is passed.

## Tools

| Cursor | OpenCode |
| --- | --- |
| `Task` | the `subagent` tool: `{agent, description, prompt, model?}` |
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

Every role line is an OpenCode model reference of the shape `provider/model#variant`, where the variant is one of `low`, `medium`, `high`, `xhigh`, `max`. Verify references with `opencode models`. Roles with no line run on the parent session model.

The fork reads `~/.config/opencode/temporal-pstack-models.md`, loaded through the `instructions` array in `opencode.json`. If it is absent, fall back to `~/.config/opencode/pstack-models.md` for matching role labels, then to the skill defaults through the adapter's table in the installed copy.

## Paths

| Cursor | OpenCode |
| --- | --- |
| `.cursor/skills/`, `~/.cursor/skills/` | `.opencode/skills/`, `~/.config/opencode/skills/` |
| `~/.cursor/plugins/` | `~/.config/opencode/skills/` |
| `.cursor/rules/*.mdc` | `~/.config/opencode/temporal-pstack-models.md`, or a project `AGENTS.md` |
| `.cursor-plugin/plugin.json` | `.temporal-pstack-manifest.json` in `~/.config/opencode/` |

## What OpenCode does not have

Say `Skipped in OpenCode: <step>. <reason>.` in one line and take the next step. Do not stop, ask, or retry. Leave a placeholder when a later step needed what the skip produced.

| Cursor thing | Reality in OpenCode |
| --- | --- |
| Transcripts at `~/.cursor/projects/<slug>/agent-transcripts/*.jsonl` | OpenCode keeps sessions in its own store, not as JSONL. Use `opencode session list` / the `session` tools if a step needs history; when there is none, skip and say so. |
| Cursor Automations, routine wakes, `api2.cursor.sh` webhooks | Skip. |
| Bugbot | Triage PR checks and review threads with `gh` instead. |
| Cursor cloud agents (`environment: "cloud"`) | Use an OpenCode worktree: `tools.opencode.worktree_create`, or `git worktree add`. Name the branch or commit in the brief. |
| A built-in PR tool | Use `gh pr create` and friends. That is a mapping, not a skip. |
| `/deslop`, `control-cli`, `control-ui` | Not installed. Skip the step and say so, unless the user installs that plugin too. |
