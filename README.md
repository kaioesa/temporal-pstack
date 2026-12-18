# temporal-pstack

**pstack's rigor, focused on Temporal.** A fork of [pstack](https://github.com/cursor/plugins/tree/main/pstack) for teams building durable execution with [Temporal](https://temporal.io). The fork keeps pstack's principles, playbooks, delegation, review, and proof discipline. It adds the Temporal-specific rules and workflow that plain reference skills leave to chance.

The plain Temporal skills (`temporal-developer`, `temporal-ops`, `temporal-observability`, `temporal-workertuning`, `temporal-workflow-design-critic`, and their cloud and serverless siblings) answer what the SDK, CLI, and concepts are. This fork decides **when** to read them, **what order** to work in, **what proof** is required, and **where** an agent must stop before touching live executions.

## Install

Install the plain Temporal skills first. They own language, SDK, CLI, and product reference. The fork routes to them and reports a missing skill instead of inventing specific APIs.

### OpenCode

```bash
cd /path/to/temporal-pstack
python3 scripts/install-opencode.py
```

The installer writes the fork skills, agents, commands, the OpenCode adapter (`temporal-pstack-opencode.md`), and the model rule (`temporal-pstack-models.md`) under `~/.config/opencode`. It skips IDs already owned by upstream pstack or another skill source so the fork can live next to the plain skills. Pass `--force` to overwrite colliding generic IDs with the fork's copies. Pass `--no-wire` to skip the `instructions` edit in `opencode.json`.

Then:

```text
/setup-temporal-pstack
/temporal-mode build the ingestion workflow change. replay the existing histories and prove the failure path.
```

### Other harnesses

Read [docs/harness/opencode.md](docs/harness/opencode.md) for OpenCode mapping and [docs/harness/claude-code.md](docs/harness/claude-code.md) for Claude Code. Cursor uses the plugin manifests at `plugin.json` and `.cursor-plugin/plugin.json` plus the rule path in the setup skill.

### Validate the fork

```bash
node scripts/validate-fork.mjs
node --test skills/temporal-mode/scripts/preflight.test.mjs
python3 scripts/install-opencode.py --help
```

## What is in the fork

### Temporal playbooks

`/temporal-mode` matches the request to one playbook and copies its steps into the todo list. Each Temporal playbook has gates and proof built in.

| Playbook | Use for |
| --- | --- |
| Workflow feature | New or changed workflow, activity, handler, child workflow, or worker behavior |
| Workflow change | Evolving workflow code that may have open executions, including patches, new workflow types, and worker versioning |
| Nondeterminism debug | `NondeterminismError`, replay mismatch, or stuck workflow after a deploy or restart |
| Workflow incident | Live stuck workflow, retry storm, backlog, worker outage, timeout cluster, or payload limit |
| Workflow review | Adversarial review of a design, spec, or diff before shipping |
| Worker tuning | Measured worker latency, slot, poller, or capacity work |
| Job queue migration | Replacing Celery, Sidekiq, BullMQ, cron, SQS plus workers, and similar queues |

The general pstack playbooks remain: Investigation, Bug fix, Perf issue, Hillclimb, Runtime forensics, Trace forensics, Feature, Refactoring, Prototype, Visual parity, Authoring a skill, Eval, Babysit, Shipping, Autonomous run, Orchestrate, Autopilot-full, Autopilot-stack, Session pickup, Pause safely, Multi-phase plan, Worktree cleanup, and Opening a PR.

### Temporal skills

| Skill | What it forces |
| --- | --- |
| [`temporal-mode`](skills/temporal-mode/SKILL.md) | Main entry point. Routes Temporal tasks to playbooks and principles. Requires preflight, design, replay proof, and protected live ops. |
| [`temporal-design`](skills/temporal-design/SKILL.md) | Design brief before code: Temporal fit, workflow identity, state shape, primitive choice, retries and timeouts, history budget, versioning, worker topology, proof plan. |
| [`temporal-change`](skills/temporal-change/SKILL.md) | Classify a workflow diff against event history, choose the smallest compatible tactic, capture real history fixtures, replay before and after, plan rollout and rollback. |
| [`temporal-replay-test`](skills/temporal-replay-test/SKILL.md) | Proof matrix and procedure for replay tests, SDK test-environment tests, failure injection, continue-as-new, and local worker integration. |
| [`temporal-review`](skills/temporal-review/SKILL.md) | Combines the plain design-critic rubric with replay evidence and read-only adversarial reviewers. Only proven findings survive. |
| [`temporal-triage`](skills/temporal-triage/SKILL.md) | Read-only-first diagnosis ladder for stuck workflows, non-determinism, backlog, worker health, timeouts, payload limits, and schedule misses. |
| [`temporal-help`](skills/temporal-help/SKILL.md) | Maps Temporal situations to the right playbook, fork skill, or plain Temporal skill. |
| [`setup-temporal-pstack`](skills/setup-temporal-pstack/SKILL.md) | Picks a reasoning budget and per-role models for the fork. |

### Temporal principles

Seven new one-rule skills read on demand by `temporal-mode` and cited in replies.

| Principle | Rule |
| --- | --- |
| [`principle-workflow-determinism`](skills/principle-workflow-determinism/SKILL.md) | Workflow code is deterministic and orchestration only. Move time, randomness, I/O, and external state across the activity boundary. |
| [`principle-events-are-the-contract`](skills/principle-events-are-the-contract/SKILL.md) | Event history is the deployed contract. Command-sequence changes need a versioning tactic and replay proof. |
| [`principle-activities-are-idempotent`](skills/principle-activities-are-idempotent/SKILL.md) | Activities run at least once. Repeats and mid-run crashes must converge to the same state. |
| [`principle-bound-retries-and-timeouts`](skills/principle-bound-retries-and-timeouts/SKILL.md) | Every activity call has explicit timeouts and intentional retry behavior. Failures surface instead of hanging. |
| [`principle-keep-history-small`](skills/principle-keep-history-small/SKILL.md) | Bound event history with batching, continue-as-new, references, and justified child workflows. |
| [`principle-verify-by-replay`](skills/principle-verify-by-replay/SKILL.md) | Prove Temporal changes with replay tests, SDK test-environment tests, and a real worker run where integration matters. |
| [`principle-protect-live-temporal-ops`](skills/principle-protect-live-temporal-ops/SKILL.md) | Diagnose read-only first. Pause for cancel, terminate, reset, delete, batch, schedule, and worker rollout mutations. |

The original 24 pstack principles remain available and are indexed in `temporal-mode`.

### Agents and commands

- `temporal-agent` runs delegate steps under the full `temporal-mode` contract, including the Temporal principles.
- `temporal-reviewer` is a read-only adversarial reviewer for one lens. Findings need a run, replay, history event, or exact cited rule.
- Slash commands are generated for every installed user-facing fork skill. Principles have no command.

### Levers that encode lessons in structure

- `skills/temporal-mode/scripts/preflight.mjs` scans the repository once for Temporal SDKs, workflow and activity files, replay test hooks, history fixtures, test commands, dev server evidence, CLI availability, and environment flags. It is read-only and supports `--json`.
- `scripts/validate-fork.mjs` checks skill frontmatter, name-directory agreement, relative links, required fork files, and playbook references in `temporal-mode`.
- `scripts/install-opencode.py` installs without clobbering skills owned by upstream pstack or the plain Temporal plugin, tracks ownership in `.temporal-pstack-manifest.json`, and cleans up removed fork skills on upgrade.
- `skills/temporal-mode/scripts/preflight.test.mjs` is a fixture test that proves the preflight detector works on a synthetic repo.

## Why this beats plain skills in a clean session

A clean session with plain skills has excellent reference material and no enforced workflow. The agent reads a reference, improvises an order, and often stops at code that compiles. The fork changes the defaults.

| Fork piece | Plain skills at a clean session |
| --- | --- |
| `temporal-mode` playbooks | Skills are descriptions the model may or may not load. The mode matches intent to a copied step list and keeps skipped steps visible with a reason. |
| Temporal principles | Reference docs list rules in bulk. The principles are short, cite-able triggers that the mode injects into every Temporal task and requires the agent to name in its reply. |
| `temporal-design` before code | Plain developer guidance answers questions when asked. The design gate forces identity, state, primitives, timeouts, history budget, versioning, and proof to be settled first. |
| `temporal-change` | Versioning reference explains options. The change gate inventories open executions, classifies each diff hunk, captures pre-change histories, and requires replay proof before shipping. |
| `temporal-replay-test` | Testing reference shows APIs. The skill supplies a proof matrix per change type and forces failing-test-first, real history fixtures, and explicit missing checks. |
| `temporal-review` and `temporal-reviewer` | One critic skill gives a rubric. The fork adds replay and diff evidence, parallel read-only reviewers per lens, and drops unproven findings. |
| `temporal-triage` | Ops reference is a manual. The fork enforces read-only first, works the ladder bottom-up, and blocks destructive mutations behind an explicit authorization gate. |
| Temporal playbooks for incident, tuning, and queue migration | A clean session will improvise and may skip baseline measurement, parity tests, or rollback. The playbooks impose measurement, parity, and cutover evidence. |
| Preflight script | The agent spends turns discovering SDK, tests, CLI, fixtures, and dev server. One read-only command returns a repeatable summary and JSON. |
| Validator and installer | Fork skills drift or collide with upstream copies. The validator and manifest-based installer keep the fork installable beside pstack and check links and metadata. |
| Temporal model roles and adapters | Plain skills do not tell OpenCode or Claude Code how to map Cursor names and role models. The adapter and setup skill make the workflow portable. |
| Inherited pstack rigor | Unslopped replies, `architect`, `arena`, `swarm`, `interrogate`, `why`, `how`, `statechart`, `show-me-your-work`, `reflect`, `correct`, and formal verification remain available and wired into the Temporal playbooks. |

The result is less dependence on the model remembering Temporal pitfalls, fewer unproven "it works" claims, safer changes to running workflows, and far fewer accidental live mutations.

## Repository layout

```
temporal-pstack/
  agents/                  temporal-agent, temporal-reviewer, comment-sicko
  docs/harness/            OpenCode and Claude Code adapters
  docs/guide/              inherited pstack guide, fork-adapted names
  skills/                  Temporal and pstack skills, principles, playbooks, scripts
  scripts/                 validator and OpenCode installer
  plugin.json              agent-plugins manifest
  .cursor-plugin/          Cursor plugin manifest
```

## Attribution

Forked from [pstack](https://github.com/cursor/plugins/tree/main/pstack) by Lauren Tan, MIT licensed. Temporal reference material stays in the official Temporal skills. See [LICENSE](LICENSE).
