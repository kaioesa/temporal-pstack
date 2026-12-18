---
name: temporal-triage
description: "Diagnose Temporal workflow, worker, task queue, and cluster symptoms from evidence, read-only first. Covers stuck workflows, non-determinism errors, retry storms, backlog, worker health, timeouts, payload limits, and schedule misses. Use for /temporal-triage or any live Temporal incident."
disable-model-invocation: true
---

# Temporal Triage

Diagnose a Temporal symptom from the working environment. Read-only inspection is the default. Any mutating command pauses under **principle-protect-live-temporal-ops**. Read the plain `temporal-ops` diagnosis ladder and `temporal-observability` skill when installed. This skill owns the read-only discipline and routing, not an exhaustive CLI manual. Use `temporal <cmd> --help` for flags.

## Steps

1. **Frame the environment and symptom.** Name Cloud or self-hosted, namespace, endpoint or profile, affected workflow IDs or types, task queues, time window, impact, and recent deploy or config change. If the backend is ambiguous, ask only for that missing fact and state what local evidence you inspected. Do not guess environment-specific commands.
2. **Pick the starting layer.** Follow the plain diagnosis ladder bottom-up for reachability or auth failures. For a stuck workflow where clients still work, start at task queues, workers, and workflow history. For a post-deploy failure, start with worker version and workflow history replay.
3. **Collect read-only evidence.** Use the right layer commands. Check cluster or frontend health on self-hosted. Check task queue pollers, worker identity, and backlog. Describe the affected workflow and read pending activities, timers, retries, last failure, and event history. Pull bounded-window metrics and logs. Keep large histories and dumps in files and summarize.
4. **Classify the failure with evidence.** Walk the candidate set.
   - Connectivity, certificate, or authentication failure.
   - Frontend unhealthy or rate limited.
   - No poller, wrong task queue, missing registration, or worker build mismatch.
   - Non-determinism after deploy or restart. Hand to **nondeterminism-debug**.
   - Retry policy missing, unbounded, wrong non-retryable class, or retry storm.
   - Timeout too short, heartbeat lost, or activity blocked on downstream.
   - Payload too large or converter/codec mismatch.
   - Signal or update flood, history growth, continue-as-new failure.
   - Schedule miss, overlap policy, or worker capacity starvation.
   - Worker saturation, slot starvation, poller starvation, or downstream capacity. Hand to **worker-tuning**.
5. **Confirm the mechanism.** Separate trigger from cause. Cite the exact command, metric, log line, or history event that proves each link. Mark uncertain links as hypotheses and say which read-only check would settle them.
6. **Choose the next action.** Read-only next check, code fix, configuration fix, or live mutation. For any mutation prepare the exact command, namespace, filter, matching count, expected effect, irreversible risk, rollback, and verification. Pause for explicit authorization for that exact operation. Never cancel, terminate, reset, delete, batch, or rollout from a diagnosis request.
7. **Record the trail** for long incidents with **show-me-your-work**. Hand code failures to the matching code playbook and leave the state unchanged when the user asked for diagnosis only.

**Reply:** environment and scope, symptom timeline, evidence per claim, root cause with confidence and ruled-out layers, current impact, recommended action, exact mutating command only as a proposal, and open questions.
