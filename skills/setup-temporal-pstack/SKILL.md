---
name: setup-temporal-pstack
description: Configure which models the Temporal fork uses per role and at what reasoning budget. Detects available models and writes the harness model rule. Use for /setup-temporal-pstack, "configure temporal pstack models", "temporal pstack budget", or changing the fork's model choices.
---

# Setup temporal-pstack

Write the model rule at the active harness path. Read `docs/harness/opencode.md` for OpenCode, `docs/harness/claude-code.md` for Claude Code, or the Cursor rule path `~/.cursor/rules/temporal-pstack-models.mdc`. The rule sets the fork's model per role.

## Steps

### 1. Detect available models

Enumerate the model references the current harness accepts. In OpenCode run `opencode models` and use `provider/model#variant` references. In Claude Code use the model and effort values the `Agent` tool lists. In Cursor use the model slugs the `Task` tool accepts. If you cannot detect any, ask the user to paste the references they have access to. Never write a real model reference you have not confirmed is available. The aliases `inherit-parent` and `auto` always pass too.

### 2. Load current state

Read the current rule file for the harness if it exists. Treat its `# budget` line and role values as current choices. Otherwise start from step 5 defaults. Drop a line for a role not in step 5. In OpenCode, the upstream `pstack-models.md` can be used as a starting reference for already-valid model references, but write the fork's own rule file so the two do not conflict.

A rule without `# defaults: 2` came from an older setup. Replace old default values using the same rules as the upstream for the harness, or rebuild from step 5 if the mapping is unclear. Tell the user which values changed.

### 3. Budget, map, and confirm

**(a) Ask for a budget.** Prefer the harness question tool over free text. Offer these labels and name the current budget when known. With no rule, say that `large` matches the skill defaults.

- `unlimited - max reasoning`
- `large - xhigh reasoning`
- `medium - high reasoning`
- `small - medium reasoning`

**(b) Apply it.** Keep role choices the user changed by family, list, or alias. A role's target effort moves from its default by the budget on the ladder `max` > `xhigh` > `high` > `medium` > `low`. `large` keeps it, `unlimited` raises one step, `medium` lowers one step, `small` lowers two steps. Clamp at the ends. Set the effort token of every real model reference to the target. If the reference is not available, use the same family's available reference at the highest effort at or below the target, or mark it as needing a choice. `inherit-parent` and `auto` do not change. Follow the harness adapter for effort and fast variants.

**(c) Show roles and confirm.** Show every role with its model and mark unavailable references as needing a choice. List dropped lines. Ask whether to accept or change specific roles. For panel roles the value is a list and the list length sets fan-out. `arena cross-judge pool` is ordered by preference and only a vendor other than the parent's judges. `swarm workers` is the default for every worker.

Temporal mapping hint for role choice:

- `feature, refactoring` covers workflow feature, worker changes, and job queue migration.
- `bug-fix` covers nondeterminism fixes and workflow bug fixes.
- `hardest tasks` covers workflow evolution, distributed state, concurrency, and subtle replay bugs.
- `judgment and prose` covers design briefs, reviews, and user replies.
- review panels cover Temporal design and diff reviews through `temporal-review`.
- `swarm workers` covers worker tuning experiments and verification.

### 4. Validate

Every real model reference written must be in the detected set. `inherit-parent` and `auto` always pass. If a chosen reference is unavailable, stop and ask again.

### 5. Write the rule

Write the harness path with the budget line, `# defaults: 2`, and one line per role, using the labels `temporal-mode` uses. Overwrite the whole file so re-runs stay idempotent. Use the harness adapter's shape. The default role table in Cursor/Claude slug form is shown in the upstream pstack setup skill. In OpenCode, use confirmed `provider/model#variant` references for the same role labels and include this file in the harness `instructions` array or follow the adapter's load note.

### 6. Confirm

Tell the user the rule was written and applies to new sessions. Re-running this skill updates it.

### 7. Offer a Temporal proof harness

Check whether the project has workflow tests, replay fixtures, and a scripted way to run them. If not, offer once to add them with `temporal-replay-test`. On yes, run that skill on the project's main workflow. On no, move on without pushing.

### 8. Offer a formal verification skill (optional)

Check whether the project has a formal verification skill covering its critical workflow or state-machine properties. If not, offer once to generate one with `/create-formal-verification-skill`, especially for retries, races, cancellation, or continue-as-new invariants. On yes, invoke it. On no, move on.
