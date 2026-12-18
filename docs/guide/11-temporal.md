# Temporal workflow

This page explains what temporal-pstack adds to pstack for Temporal-based development. The plain Temporal skills own SDK, CLI, language, and product reference. The fork owns the working method around them.

## Start with the mode

```text
/temporal-mode <goal and checkable outcome>
```

`temporal-mode` applies the pstack rigor and adds Temporal triggers. It opens a todo list from the matched playbook, runs preflight, loads the matching plain Temporal reference, routes to the fork skills, and requires evidence before declaring done.

## Pick a playbook

| Situation | Playbook |
| --- | --- |
| New workflow, activity, child workflow, handler, or worker behavior | Workflow feature |
| Change workflow code that may have open executions, including patches and worker versioning | Workflow change |
| `NondeterminismError`, replay mismatch, or stuck workflow after deploy or restart | Nondeterminism debug |
| Live stuck workflow, retry storm, task queue backlog, worker outage, timeout cluster | Workflow incident |
| Critique a Temporal design, spec, or diff | Workflow review |
| Measured worker latency, throughput, slot, poller, or capacity problem | Worker tuning |
| Replace Celery, Sidekiq, BullMQ, cron, SQS plus workers, and similar queues | Job queue migration |

## Design before code

`temporal-design` produces a short brief before implementation. It settles Temporal fit, workflow ID and run identity, typed state, primitive choices, activity boundaries, timeout and retry policy per call, history budget and continue-as-new, versioning approach, worker topology, observability, and the proof plan. It defaults to regular activities over local activities and activities over child workflows unless partitioning, routing, ownership, or lifecycle needs justify them.

## Change open workflows as migrations

`temporal-change` treats a workflow diff against event history as a migration. It inventories open executions read-only, classifies each change hunk, captures pre-change history fixtures, chooses the smallest tactic, proves replay and behavior, and writes the rollout and rollback plan. Terminating or resetting live executions is never part of the code change. That is a separate operation under explicit authorization.

## Prove with replay

`temporal-replay-test` maps each kind of claim to proof. Workflow code that may replay old history gets a replay test against a real exported history. Behavior gets an SDK test-environment test covering failure, timeout, retry, signal, update, cancellation, and continue-as-new paths that matter. Worker wiring, converters, and integration get a local worker or dev-server run. Missing proof is reported as missing.

## Review adversarially

`temporal-review` runs the plain design-critic rubric, replay and test evidence, and parallel read-only `temporal-reviewer` subagents, each on one lens. A finding survives only with a command, replay, history event, or exact cited rule. Style nits and hypotheticals are dropped.

## Diagnose live systems read-only

`temporal-triage` establishes environment, namespace, scope, and symptom, then works the diagnosis ladder bottom-up with read-only commands, metrics, logs, and bounded history excerpts. Any cancel, terminate, reset, delete, batch, schedule change, or worker rollout is prepared as a plan with blast radius and verification. It pauses for explicit authorization and never runs from a diagnosis request.

## Code the lessons into structure

The fork ships two levers. `scripts/preflight.mjs` scans a repository once for SDKs, workflow and activity files, replay test hooks, history fixtures, test commands, dev server evidence, CLI, and environment flags. It is read-only and returns text or JSON. `scripts/validate-fork.mjs` checks metadata, links, required files, and playbook references. The installer tracks what it owns in a manifest so upstream and fork copies do not silently overwrite each other.

Next: [Recipes and pitfalls](./10-recipes-and-pitfalls.md).
