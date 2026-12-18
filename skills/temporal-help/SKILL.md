---
name: temporal-help
description: Guides users through temporal-pstack setup, /temporal-mode, playbooks, and picking the Temporal or pstack skill for a task. Type /temporal-help with a question.
disable-model-invocation: true
---

# Temporal help

Answer the user's question about temporal-pstack, hand them a prompt they can send, and link the file the answer came from. For a help question, do not start the work. The user asked how, and starting a Temporal run spends tokens and may touch live systems.

A message that asks for work, such as "use temporal-mode to fix this workflow", is not a help question. Read [`temporal-mode`](../temporal-mode/SKILL.md), do the work under it, and mention once that `/temporal-mode` keeps it on.

This file maps questions to the skills, playbooks, and docs that hold the answers. Those files own the details. Read the file you route to before you quote it. For OpenCode, read the adapter at `docs/harness/opencode.md`; for Claude Code, use `docs/harness/claude-code.md`. These map the skill's tool, model, and path names to the harness.

## Find out what they need

Infer the need from the message and the conversation. A named situation such as "how do I change a running workflow?" goes straight to its section. If the need is still unclear, ask one multiple-choice question with these options and then answer only the chosen section:

- Get set up
- Start a task with `/temporal-mode`
- Pick a skill or playbook for a Temporal situation
- Fix my Temporal setup or a run that went wrong
- Make the fork my own

Check state that changes the answer and mention it only when it matters:

- No `temporal-pstack-models.md` or `.mdc` at the active harness path means `/setup-temporal-pstack` has not run, so roles use defaults.
- No plain `temporal-developer` skill installed means language and CLI references are missing. Recommend installing the official Temporal plugin or standalone skills before relying on SDK-specific details.
- No replay fixtures or workflow tests in the project means Temporal changes have no scripted proof. Mention `/temporal-replay-test` and the preflight script.
- No `verify-*` skill or formal verification skill in the project means app-level proof or model-checked properties may be missing. Mention the pstack generators only when the question touches them.

## Get set up

1. Install the fork or read it from its checkout. In OpenCode, run `python3 scripts/install-opencode.py` from the fork root. It installs the fork skills, agents, commands, adapter, and model rule under the OpenCode config directory. It skips IDs already owned by another skill source unless `--force` is passed.
2. Install the plain Temporal skills if they are missing (`temporal-developer`, `temporal-ops`, `temporal-observability`, `temporal-workertuning`, `temporal-workflow-design-critic`, and siblings).
3. Run [`/setup-temporal-pstack`](../setup-temporal-pstack/SKILL.md) to pick a reasoning budget and map models to roles.
4. Start a task with `/temporal-mode`, a goal, and a check that can pass or fail. For example: "change the ingestion workflow to add a retryable validation step. Replay the existing histories and prove the new path with tests."

The [README](../../README.md) has the install and comparison details.

## Start a task with `/temporal-mode`

`/temporal-mode` matches the task to a playbook, copies its steps into the todo list verbatim, and routes to bundled skills as steps fire. A step you skip stays in the list with `skip: <reason>`. A good prompt states the goal and the check that proves it. Do not list skills yourself, because a hand-written sequence tends to drop or reorder steps the playbook keeps. Read [`references/prompting.md`](references/prompting.md) and [`references/recipes.md`](references/recipes.md) for examples.

Temporal playbooks:

| Situation | Playbook |
| --- | --- |
| New workflow, activity, handler, or worker behavior | Workflow feature |
| Change workflow code that may have open executions, input change, patch or versioning | Workflow change |
| `NondeterminismError`, replay mismatch, stuck after deploy or restart | Nondeterminism debug |
| Live stuck workflow, retry storm, backlog, worker outage, timeout cluster | Workflow incident |
| Critique a Temporal design or diff before shipping | Workflow review |
| Worker latency, throughput, slots, pollers, capacity | Worker tuning |
| Replace Celery, Sidekiq, BullMQ, cron, SQS plus workers | Job queue migration |

General pstack playbooks such as Investigation, Bug fix, Refactoring, Perf, Feature, Prototype, Babysit, Shipping, Autonomous run, Orchestrate, and Opening a PR remain available. The full list lives in [`temporal-mode`](../temporal-mode/SKILL.md).

## Pick a skill

The default answer is `/temporal-mode`. Name a skill directly when the user wants more or less than the playbook gives. Read the skill before recommending it.

Temporal-specific skills:

| The user wants to | Skill |
| --- | --- |
| Design a workflow before coding | [`/temporal-design`](../temporal-design/SKILL.md) |
| Safely change workflow code for open executions | [`/temporal-change`](../temporal-change/SKILL.md) |
| Write replay tests, test-environment tests, or prove a workflow | [`/temporal-replay-test`](../temporal-replay-test/SKILL.md) |
| Adversarially review a workflow design or diff | [`/temporal-review`](../temporal-review/SKILL.md) |
| Diagnose a live Temporal symptom read-only first | [`/temporal-triage`](../temporal-triage/SKILL.md) |
| Pick a model or budget for the fork | [`/setup-temporal-pstack`](../setup-temporal-pstack/SKILL.md) |
| Get help with the fork | `/temporal-help` |

Plain Temporal skills that the fork routes to, when installed:

| The user wants to | Plain skill |
| --- | --- |
| SDK code, API, CLI, local dev server, determinism, versioning, patterns | `temporal-developer` |
| Namespace admin, batch, health checks, diagnosis ladders, resets | `temporal-ops` |
| Metrics, dashboards, alerts, Prometheus queries, worker health signals | `temporal-observability` |
| Worker slots, tuners, pollers, cache, latency tuning | `temporal-workertuning` |
| Production readiness critique, rubric, checklist, verdict | `temporal-workflow-design-critic` |
| Cloud setup or serverless workers | `temporal-cloud-setup`, `temporal-serverless` |

General pstack skills remain available. Common ones are `/architect`, `/arena`, `/swarm`, `/interrogate`, `/why`, `/how`, `/unslop`, `/technical-writing`, `/show-me-your-work`, `/reflect`, `/correct`, `/no-comments`, `/benchmark-checklist`, `/figure-it-out`, and `/statechart`.

## Fix a setup or run that went wrong

| Symptom | Fix |
| --- | --- |
| `/temporal-mode` does not appear | Run the OpenCode installer from the fork root, then start a new session. Check the manifest and loaded skills. |
| A plain Temporal skill is missing | Install the official Temporal plugin or standalone skills. The fork reports a missing skill instead of inventing SDK details. |
| A new model choice has no effect | The model rule applies to new sessions. Start one. |
| Agents are guessing CLI flags or SDK APIs | Ask them to load the plain language and CLI references, or reinstall the missing Temporal skill. |
| A workflow change has no replay test | Run `/temporal-replay-test`, or `/temporal-change` for open executions. |
| An agent wants to terminate or reset workflows | Stop it. Apply **principle-protect-live-temporal-ops** and run `/temporal-triage` read-only first. |
| The reply claims success from "it compiles" | Ask for the replay command, test output, history event, or live workflow evidence. That is **principle-verify-by-replay**. |
| A run costs more than expected | Rerun `/setup-temporal-pstack` with a smaller budget or cheaper models, or use `auto`/`inherit-parent` roles. |

## Make the fork your own

- [`/reflect`](../reflect/SKILL.md) turns a session's lessons into skill edits after approval.
- [`/correct`](../correct/SKILL.md) moves repeated mistakes into architecture, types, lint, tests, and only then docs.
- `/temporal-mode` with the Authoring a skill playbook validates and ships a skill change.
- Fix a misbehaving skill in its own change, not tangled into feature work.
- `node scripts/validate-fork.mjs` checks frontmatter, links, and playbook references before you ship a fork edit.

## Reply

Lead with the answer. Give at most one example prompt in a code block, adapted from [`references/recipes.md`](references/recipes.md) when one fits, then the link to that file. Keep it short unless the user asked for the whole map.
