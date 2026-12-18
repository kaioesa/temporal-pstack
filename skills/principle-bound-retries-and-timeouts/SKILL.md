---
name: principle-bound-retries-and-timeouts
description: "Apply when configuring activity calls, retry policies, or timers in Temporal workflows. Choose explicit timeouts and retry behavior per call so failures surface instead of hanging forever."
disable-model-invocation: true
---

# Bound Retries and Timeouts

A Temporal workflow that waits forever is a silent outage. Every call that can fail or hang needs an intentional deadline and retry policy.

**Why:** Temporal retries activities until a policy says stop. Defaults that are copied across every call hide permanent failures, create retry storms, and leave workflows open without anyone noticing. A workflow retry policy is not a substitute for a clear activity failure path.

**Rules:**
- Set a start-to-close timeout on every activity call. Add a schedule-to-close timeout when total wait time has a business limit. Add heartbeat timeout for long-running activities.
- Choose retry limits and backoff per activity. Bound maximum attempts or maximum interval when a permanent outage should surface. Mark validation, authorization, and other permanent errors non-retryable.
- Do not reuse one identical timeout and retry policy across unrelated activities. Name the reason for the numbers.
- Model business deadlines with workflow timers or explicit selection, not a workflow execution timeout alone. Handle the timeout path as a real outcome.
- Cancellation is a deadline too. Check how the activity learns it was cancelled and make cleanup idempotent.
- For external calls whose client library retries internally, decide which layer owns retries. Two retry layers multiply attempts and hide delays.

**The test:** Inject a permanent error, a slow response, and repeated transient failures. Show that each path either retries within its bound, surfaces the error, or runs the timeout branch. Cite the observed attempts and elapsed time.
