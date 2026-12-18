---
name: principle-workflow-determinism
description: "Apply when writing or changing Temporal workflow code. Keep workflow code deterministic and side-effect free; move time, randomness, I/O, and external state into activities or SDK deterministic APIs."
disable-model-invocation: true
---

# Workflow Determinism

Temporal rebuilds workflow state by replaying event history. A workflow that returns a different command sequence on replay is a non-determinism bug.

**Why:** Every worker restart, cache eviction, and deployment re-executes workflow code against recorded events. Wall clocks, randomness, direct I/O, and mutable external state make the replayed commands diverge from history. The workflow then blocks until the code or the deployment is fixed.

**Rules:**
- Keep workflow code orchestration only. Put network calls, database access, filesystem reads, environment reads, secrets, and logs with side effects in activities.
- Use SDK deterministic APIs for time, timers, randomness, UUIDs, and side effects (`workflow.now`, `workflow.sleep`, `workflow.random`, `Workflow.SideEffect`, and their SDK equivalents). Do not call the language runtime directly.
- Pass parsed configuration and external values into the workflow as typed inputs. Do not read them inside workflow code.
- Branch on workflow state and recorded results, never on wall-clock time, process state, or external systems.
- Use SDK concurrency primitives for workflow-level parallelism. Native threads, locks, and unordered iteration can change command order.
- Keep helpers called from workflows deterministic too. A deterministic workflow that calls a non-deterministic helper is not deterministic.

**The test:** Replay a real history that includes the changed code path and confirm no `NondeterminismError`. Inspect workflow files for direct time, random, UUID, I/O, and environment calls. When in doubt, move the operation across the activity boundary.
