---
name: principle-verify-by-replay
description: "Apply before declaring a Temporal change done. Prove it with replay tests against real histories, time-skipping SDK tests for failures and timers, and a live or local worker run when integration matters."
disable-model-invocation: true
---

# Verify by Replay

Compiling, unit testing a pure helper, and reading the workflow code do not prove a Temporal change works. Replay the history, run the test environment, and exercise the real worker path.

**Why:** Temporal bugs live at the boundary between recorded events and new code. A change can pass ordinary tests and still fail replay for open executions. Retry and timeout fixes can pass a mock and still fail under real scheduling, heartbeats, and cancellation.

**Rules:**
- For every workflow code change that can alter commands, run a replay test against a real history from before the change. Keep representative histories as fixtures, redacted if needed.
- Use the SDK test environment with time skipping or local server for behavior tests. Cover success, activity failure, non-retryable failure, timeout expiry, retries, signals, queries, updates, cancellation, and continue-as-new where they apply.
- Test the observable behavior. Mock activities at the boundary, but assert workflow outcomes, emitted effects, and state visible through queries.
- For worker wiring, handlers, interceptors, converters, or deployment changes, start a worker against a local dev server or integration environment and drive a real workflow end to end.
- Reproduce a reported defect first with a failing replay, test, or live run. Add the regression fixture or test before the fix.
- State what remains unverified. Replay does not prove an external side effect is idempotent; a test-environment mock does not prove worker registration.

**The test:** Show the command, the replay or test name, the failing output before the fix when applicable, and the passing output after. Keep the fixture or test in the repo so the next change can rerun it.
