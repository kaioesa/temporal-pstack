---
name: principle-protect-live-temporal-ops
description: "Apply before any mutating operation on a live Temporal namespace or workflow. Diagnose read-only first, name the blast radius, and pause for cancel, terminate, reset, delete, batch, or rollout changes."
disable-model-invocation: true
---

# Protect Live Temporal Ops

A Temporal namespace is shared state with real business executions in it. Read-only inspection is cheap. Cancel, terminate, reset, delete, batch, schedule changes, and worker rollouts are not.

**Why:** One wrong batch terminate or reset can drop in-flight business processes, duplicate external side effects on replay, or strand executions on a worker version that no longer exists. The Temporal UI and CLI make destructive commands look as easy as `list`. The workflow history usually shows the blast radius before you touch it.

**Rules:**
- Start every live investigation with read-only commands. Describe the workflow, export or show history, inspect pending activities and timers, check task queue pollers and worker health, then read metrics, logs, and traces.
- Name the environment, namespace, workflow IDs or filters, current state, expected effect, and rollback or recovery path before any mutation. If any of those is unknown, gather it first.
- Treat cancel, terminate, reset, delete namespace, batch actions, schedule pause or trigger, and worker deployment changes as pause-worthy. Ask for explicit authorization for the exact operation and scope. A request to investigate is not authorization to mutate.
- Prefer one targeted workflow over a broad batch. Run a dry run or list the matching set first and show the count.
- Do not terminate or reset to make a determinism error disappear. Root-cause it first. A reset replays history and can repeat side effects that already happened.
- Verify the result after a mutation by reading the affected executions or state again, and record before and after evidence.

**The test:** Show the read-only evidence, the exact command, the matching count, and the before-and-after state. If the user did not authorize the mutation, the deliverable is the plan and the diagnosis.
