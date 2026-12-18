# Review lenses and proof bar

Use one lens per `temporal-reviewer` subagent. Each reviewer gets its own scope, intent, and evidence access. Reviewers do not see each other's output until the parent aggregates.

## Lenses

- **Determinism and replay.** Direct time, randomness, UUID, I/O, environment reads, mutable external state, native concurrency, unordered iteration, helper functions called from workflow code. Check replay fixtures and command-order diffs.
- **Event history and versioning.** Unbounded loops, signal or update volume, payload size, continue-as-new carry-over, timer re-establishment, child workflow count, patch retirement, mixed worker versions, rollback.
- **Activities and effects.** At-least-once execution, missing idempotency key, non-idempotent external write, missing heartbeat or cancellation, blocking call inside async worker, missing non-retryable classification.
- **Retries and timeouts.** Missing start-to-close timeout, unbounded retry, schedule-to-close misuse, heartbeat timeout too short, workflow retry policy compensating for activity failure, duplicate retry layers in client library and workflow.
- **Topology and operations.** Task queue names, inconsistent worker registration, poller and slot capacity, worker version settings, routing assumptions, ordering assumptions, visibility and metrics gaps, secrets in search attributes.

## Finding format

Every finding includes:

- Title and severity (`critical`, `high`, `medium`, `low`).
- File, line, history event, or design section.
- Exact command run, or the cited rule and why the current evidence establishes the violation.
- Observed output and the output or intent the change requires.
- Minimal recommended fix, or the question that must be answered.

## Reject

- Style, naming, or preference without a behavioral consequence.
- A risk that needs an unstated future change and no current failure.
- A finding not reproduced or not grounded in a cited rule.
- Duplicate findings reported by several lenses. Merge by root cause.

## Fallback checklist when the plain critic skill is absent

- Temporal fit and primitive selection justified.
- Workflow code deterministic and orchestration only.
- Input, output, and state shapes typed and compact.
- Workflow ID, conflict policy, and reuse policy intentional.
- Activities idempotent with explicit timeouts, retry limits, and heartbeat where long.
- Handlers deterministic, validated, and safe under replay and continue-as-new.
- History budget and continue-as-new strategy exist for long or high-volume runs.
- Versioning approach covers open executions and has a patch retirement plan.
- Worker topology, task queues, and registration match the routing needs.
- Observability, search attributes, and redaction are addressed.
- Replay and behavior tests exist and are rerunnable.
