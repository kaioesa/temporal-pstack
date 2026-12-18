---
name: principle-keep-history-small
description: "Apply when designing loops, signals, fan-out, payloads, or long-running Temporal workflows. Bound event history with batching, continue-as-new, references instead of blobs, and justified child workflows."
disable-model-invocation: true
---

# Keep History Small

Workflow history is the durable state of an execution. Treat event count and payload size as capacity limits that the design must stay under.

**Why:** Every event is stored, replayed, and counted against history limits. A loop that schedules thousands of activities, a signal flood, or a large blob passed between steps makes replay slow and eventually blocks the workflow. The failure often appears months after the code shipped.

**Rules:**
- Use continue-as-new before an execution accumulates large history. Carry forward only the state the next run needs. Re-establish timers and waiting handlers deliberately.
- Bound loops and fan-out. Batch work into activities where retrying one unit still makes sense. Use child workflows only when partitioning, routing, ownership, or lifecycle isolation justifies them, not to organize code.
- Pass references such as object store keys or IDs to large data. Keep payloads small and use the data converter or codec already chosen for the service.
- Aggregate signals or shard high-volume entities. Avoid one workflow receiving unbounded user events or updates.
- Use a schedule for calendar or recurring starts and timers for relative delays inside a run. Do not use cron as a substitute for a durable workflow design.
- Check whether continue-as-new can race with pending handlers or signals. Resolve or reject work before the boundary.

**The test:** Measure events and payload size under a realistic long run. Show the continue-as-new path keeps needed state, clears old history, and passes the same behavior tests. Point to the threshold or trigger that forces the new run.
