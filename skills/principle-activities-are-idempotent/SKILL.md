---
name: principle-activities-are-idempotent
description: "Apply when writing or changing a Temporal activity or any external side effect. Activities run at least once, so repeats and mid-run crashes must converge to the same state."
disable-model-invocation: true
---

# Activities Are Idempotent

Temporal retries activities after crashes, timeouts, lost heartbeats, and ambiguous network failures. Plan for the same activity to run more than once.

**Why:** An activity can finish its external effect and fail before Temporal records the result. The retry then repeats the effect. Without an idempotency key or a reconcile step, a payment charges twice, an email sends twice, or a row is appended twice.

**Rules:**
- Give every side-effecting activity an idempotency key derived from stable workflow identity, such as workflow ID plus step key. Pass it to the external system or store it in a dedupe record the activity checks first.
- Prefer read-compare-write or upsert operations over blind insert or increment. Converge to the target state instead of replaying the delta.
- Keep one activity boundary around one retryable unit. A broad activity that mixes unrelated effects makes retries repeat work that already succeeded.
- Long activities record heartbeat details with resumable progress and check cancellation. Set a heartbeat timeout short enough that a lost worker is noticed.
- Classify permanent failures as non-retryable. Transient network and rate-limit failures stay retryable and back off.
- Anything that cannot be made idempotent needs a workflow-level compensation or a human gate before the side effect.

**The test:** Run the activity twice with the same input and show one effect. Simulate a crash after the external write and before completion, rerun, and show the state converges. A comment claiming "it only runs once" is not evidence.
