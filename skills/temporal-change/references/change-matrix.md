# Workflow change matrix

Use this as a starting classification. Confirm SDK specifics in the plain `temporal-developer` versioning references for the project language.

| Change | Recorded commands affected | Default tactic | Proof required |
| --- | --- | --- | --- |
| Activity implementation only | No | None for workflow compatibility | Activity tests, idempotency check, integration if dependencies changed |
| Activity arguments or retry policy | Yes, in the call site | Patch or version marker if existing executions replay the changed call | Replay old histories and new behavior tests |
| Adding or removing or reordering activities, timers, or child workflows in workflow code | Yes | Patch or version marker, new workflow type, or worker versioning | Replay all representative histories, new behavior tests |
| Timer duration or schedule change | Yes when the timer is scheduled on replay | Check SDK semantics and patch if command comparison changes | Replay a history containing the timer |
| New signal, query, or update handler | Additive commands only | Usually compatible; keep handlers deterministic | Replay old histories, handler tests |
| Changing a signal or update handler body | No new commands unless it starts operations | Keep deterministic; no new side effects in handler | Handler behavior tests, replay when it starts activities |
| Workflow input or output contract | Initial event and result shape | New workflow type preferred; converter or input compatibility path otherwise | Old input fixtures, failure tests, integration |
| Data converter or payload codec change | Payload bytes and decoding | Compatible converter or staged migration | Replay fixtures decoded with new converter, cross-version test |
| Worker registration, task queue, or worker versioning | Routing and replay worker | Worker versioning or ordered rollout | Replay on new worker build, poller and routing check |
| Continue-as-new boundary or carry-over state | New run starts from explicit input | Patch or coordinate rollout, preserve state handoff | Continue-as-new test, replay both runs |

## Tactics

- **Activity-only.** Use when workflow code remains byte-compatible. Verify the implementation, not replay.
- **Patch or version marker.** Localized branch around the changed commands. Keep old and new paths until open executions using the old path close. Set a retirement condition.
- **New workflow type.** Use for incompatible contracts or a rewrite. Register old and new during transition, start new executions on the new type, let old executions drain, then remove the old type.
- **Worker versioning.** Use when deployment routing, pinned or auto-upgrade behavior, or fleet rollout is the requirement. Check server version and SDK support first.
- **Converter migration.** Use only with a compatibility test across old payloads and new workers. Treat search attributes and memo as outside codec protection.

## Rules

- Never terminate executions to avoid a versioning problem unless the operator authorizes that exact operation under **principle-protect-live-temporal-ops**.
- A replay test that uses fabricated events is weaker than one built from a real exported history. Capture real fixtures where possible.
- Keep fixture payloads redacted. Do not commit secrets or customer data.
