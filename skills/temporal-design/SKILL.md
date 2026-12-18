---
name: temporal-design
description: "Design a Temporal workflow before writing code: Temporal fit, workflow identity, state shape, primitive choice, activity boundaries, retries and timeouts, history budget, versioning, and proof plan. Use for /temporal-design or before a new or reshaped durable process."
disable-model-invocation: true
---

# Temporal Design

Settle the durable process shape before code. The output is a short design brief that an implementer and reviewer can check without guessing.

1. **Ground the process.** Read the existing domain code, workflow definitions, activities, workers, callers, queue producers, and tests. Read the plain `temporal-workflow-design-critic` and `temporal-developer` references for the SDK language and the concepts the design touches. If the repository has not been inspected yet, run `node ../temporal-mode/scripts/preflight.mjs` or the installed skill script.
2. **Check Temporal fit.** Name the trigger, the business identity, the expected duration, the external effects, the waits, and the scale. Reject the design when a synchronous read-only call, low-latency data path, bulk transport, or single-step one-shot job is a better fit. Route one-step jobs to a standalone activity and recurring starts to a schedule.
3. **Name the workflow identity.** Choose the business workflow ID, run semantics, conflict policy, and reuse policy. A retried client start must not create a duplicate execution. Do not derive control flow from run IDs.
4. **Choose primitives with reasons.** Fill a decision table with workflow or standalone activity, regular or local activity, child workflow only for partitioning, routing, ownership, or lifecycle isolation, signals for state changes, queries for reads, updates for validated write calls, Nexus for cross-namespace service boundaries, timers for relative waits, and schedules for calendar starts. Record the rejected alternative for each surprising choice.
5. **Model the state and data shape per principle-model-the-domain.** Write the typed input, output, and workflow state. Keep large payloads by reference and keep state compact. Decide what survives continue-as-new. List every activity boundary, its side effect, idempotency key, timeout policy, retry limit or backoff, heartbeat policy, and non-retryable error class.
6. **Plan history and evolution.** Estimate activities, timers, signals, updates, and child workflows over a run. Set a continue-as-new threshold or batching strategy when the run can grow. Choose the versioning approach now. Activity implementation changes alone need no workflow patch. New workflows still need a plan for later workflow code changes, retention, worker versions, and rollback.
7. **Plan worker topology and observability.** Name task queues, worker deployment units, concurrency or worker tuner choices, poller needs, logging, metrics, tracing, and search attributes used only for visibility. Record any worker-specific queue because of hardware, locality, trust, or rate isolation.
8. **Write the proof plan.** List the behavior tests, failure injections, replay fixtures, continue-as-new test, and live local server check that will prove the design works. Use **temporal-replay-test**.
9. **Expose competing shapes when the decision is uncertain.** Run **architect** or **arena** for two or three structurally distinct decompositions, then synthesize. Use **temporal-review** on the chosen brief before implementation when the design crosses services or changes an existing workflow.

**Output template:**

```md
# <Process> design brief
## Goal and fit
## Identity and lifecycle
## State and data shapes
## Primitive decisions
## Activity boundaries, timeouts, and retries
## History budget and evolution
## Worker topology and observability
## Proof plan
## Open decisions
```

**Reply:** the chosen decomposition, primitive decisions with rejected alternatives, the failure and history limits, the proof plan, and any decision that still needs product input. Cite the plain Temporal references you read.
