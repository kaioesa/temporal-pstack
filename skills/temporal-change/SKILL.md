---
name: temporal-change
description: "Change Temporal workflow code that may have open executions. Classifies the diff against event history, chooses a versioning approach (patch, new workflow type, worker versioning, or activity-only), and requires replay proof. Use for /temporal-change or any workflow evolution task."
disable-model-invocation: true
---

# Temporal Change

Treat a deployed workflow as a contract with its recorded event history. Classify the change before editing, capture proof before and after, and keep the rollout path explicit. Read [references/change-matrix.md](references/change-matrix.md) when deciding a tactic.

## Steps

1. **Ground the environment.** Run `node ../temporal-mode/scripts/preflight.mjs` or the installed script. Read the project language's determinism, versioning, and testing references in the plain `temporal-developer` skill. Identify whether the workflow is new, open in the target namespace, or drained by retention or known completion.
2. **Inventory open executions read-only.** List or count executions for the workflow type with the Temporal CLI or known deployment metadata. Never assume the environment is empty. If the namespace or profile is unknown, ask only for that fact or report which local evidence is missing.
3. **Classify each diff hunk.** For every workflow file, mark the change as activity implementation, activity argument or retry policy, timer or schedule, command order, handler addition, input or output contract, converter or payload shape, worker registration, or continue-as-new boundary. Use the matrix to choose one tactic per change. Examples:
   - Activity code only changes no workflow commands. Verify the activity behavior and keep its implementation idempotent.
   - Adding a query, signal, or update handler is additive on its own. Still replay old histories to confirm.
   - Adding, removing, or reordering activities, timers, or child workflows in workflow code needs a patch or version marker, a new workflow type, or worker versioning.
   - Changing workflow input or output is a contract change. Prefer a new workflow type unless a compatible converter and input migration path is proven.
4. **Capture history fixtures before editing.** Export representative history from a read-only CLI command such as `temporal workflow show --workflow-id <id> --output json`. Redact sensitive payloads. Keep fixtures in the repository test area. Write a replay test that currently passes on old code, or fails on the new code if the change is intentionally incompatible.
5. **Choose the smallest tactic and record why.** Prefer activity-only over workflow change, localized patch over new workflow type, and new workflow type over a growing pile of patches for a rewrite. Use worker versioning when deployment routing or auto-upgrade is the actual requirement. Every patch gets a retirement condition tied to open execution counts or retention. State rejected tactics in the decision log.
6. **Implement narrow.** Delegate to `temporal-agent` with the classification table, exact files, fixture paths, tactic, and proof commands. Forbid opportunistic changes to workflow command order or unrelated handler behavior. Keep patch branches explicit and additive.
7. **Prove replay and behavior.** Run the replay tests for every captured history, the new behavior tests, failure and timeout paths, and a real local worker integration when wiring changed. Confirm the pre-change fixture replays with zero `NondeterminismError` and the new path behaves as intended. Run lint, type checks, and the project test command. An unrun or inconclusive check is not proof.
8. **Write rollout and rollback.** State worker deploy order, which versions serve old and new executions, how long old patch paths remain, how open executions drain, and what rollback requires. Mutating live executions is separate. Propose it under **principle-protect-live-temporal-ops** and stop for explicit authorization.
9. **Review.** Run **temporal-review** on the diff and replay evidence for any command-sequence, versioning, converter, or worker change. Use **Opening a PR** at the end.

**Reply:** the classification table, chosen tactic per hunk and why alternatives were rejected, fixture paths and replay commands with before-and-after output, behavior test results, rollout and rollback plan, patch retirement condition, and what remains unverified.
