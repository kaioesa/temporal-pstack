### Workflow feature

**You own the design, the invariants, and the verification.** Plan and review. Delegate implementation to `temporal-agent`.

1. Run `node scripts/preflight.mjs` from this skill directory and keep the SDK, test command, CLI, and fixture facts. Read the matching language reference in the plain `temporal-developer` skill before writing Temporal code.
2. Route to the **temporal-design** skill before implementation. Name the durable process, workflow ID scheme, business state, primitive choices, activity boundaries, timeout and retry policy per call, history budget, versioning approach, and proof plan. If the design forks on a real product or architecture choice, run **architect** or **prototype** instead of asking.
3. Write the throughput checkpoint as four todo items, keeping any dimension that does not apply with `n/a: <reason>`.
   - **Blocking first steps.** Data shape, temporal-design brief, and failing test harness run before fan-out.
   - **Independent workstreams.** Workflow, activity, worker registration, and tests parallelize only when boundaries are fixed.
   - **Shared mutable state.** Avoid shared workflow code edits across workers. Split by file or task queue.
   - **Smallest safe decomposition.** One owner for coupled workflow, activity, and worker changes unless slices are independent.
4. Write the behavior test first using the **temporal-replay-test** skill. Cover the happy path and at least one failure path that matters to the feature. If an old execution can exist, seed a pre-change history fixture and replay it. Confirm the test fails for the missing behavior.
5. Delegate the implementation to a `temporal-agent` with the design brief, file scope, and these constraints. Workflow code is deterministic. External effects live in activities with idempotency keys. Every activity call has explicit timeouts and a deliberate retry policy. Handlers validate without mutating state. Payloads stay small or hold references. Use the language SDK from the project. Add no side effects to workflow code. Success criteria are the commands and replay checks from the brief.
6. Run the matching verification. Unit tests, test-environment runs, replay tests, lint and type checks, and a real local worker run when wiring or integration changed. Capture the commands and output. An inconclusive check is a fail. If the repository has no test harness, build the smallest one that drives the workflow and keep it with the change. Apply **principle-prove-it-works**.
7. If workflow code changed and the workflow may have open executions, run the **temporal-change** gate before shipping. Add any missing replay fixture.
8. Run **temporal-review** when the design is contested, production-facing, or touches versioning, history shape, retries, signals, or worker topology. Fix proven findings.
9. Rebase into small ordered commits, each with its verification, and run **Opening a PR**.

**Reply:** what durable behavior changed, the design choices and tradeoffs, the primitive and timeout table, replay and test commands with results, throughput checkpoint, open decisions, and anything left unverified.
