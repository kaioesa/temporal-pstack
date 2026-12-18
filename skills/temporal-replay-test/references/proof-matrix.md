# Proof matrix

| Change or claim | Minimum proof | Stronger proof |
| --- | --- | --- |
| New workflow behavior | Test-environment test for the workflow outcome | Plus a local worker and dev server run |
| Workflow code that may replay old history | Replay test on real captured history | Replay several histories per branch and worker version |
| New or changed signal, query, or update handler | Test-environment test driving the handler and reading state | Replay old history that includes the handler |
| Activity retry, timeout, non-retryable classification | Test-environment failure injection asserting attempts and outcome | Local worker with a controlled failing external stub |
| Activity idempotency | Run twice and simulate a crash after the external write | Integration test against the real external system or a faithful emulator |
| Cancellation | Cancel while the activity is running, assert cancellation and cleanup | Cancellation across worker restart with heartbeat |
| Continue-as-new | Test that triggers the boundary and asserts carried state | Replay both runs and verify pending handler behavior |
| Timer or schedule behavior | Time-skipping test for timers, schedule test or live trigger for schedules | Local server with time advancement |
| Worker registration or task queue wiring | Start a worker and execute a workflow through a local dev server | Staging or integration environment run |
| Data converter or codec change | Decode old fixture with new converter and encode new payload | Cross-version worker test and redaction check |
| Worker capacity or tuning | Measured baseline and post-change on the same workload | Repeated samples with variance and a realistic backlog |
| Versioning or patch decision | Replay all representative old histories on the new build | Mixed-version rollout test and rollback path |

## Rules

- A mock at a boundary can prove workflow orchestration. It cannot prove the real side effect happened once.
- A replay test proves command compatibility. It does not prove external behavior or deployment routing.
- Every proof claim names the command, test, fixture, and output path. A missing check is reported as missing.
