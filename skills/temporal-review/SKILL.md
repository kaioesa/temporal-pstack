---
name: temporal-review
description: "Adversarially review a Temporal workflow design, spec, diff, or worker configuration. Combines the Temporal design-critic rubric, replay and test evidence, and read-only temporal-reviewer subagents; only findings proven by a run, history event, or cited rule survive. Use for /temporal-review or before shipping a Temporal change."
disable-model-invocation: true
---

# Temporal Review

Review Temporal designs and changes for correctness, operability, and production readiness. A finding survives only with evidence. Do not apply fixes unless asked. Read [references/review-lenses.md](references/review-lenses.md) for the proof bar and fallback checklist.

## Steps

1. **Frame the scope and intent.** Use **in-your-own-words** from the user's message, diff, commits, or design doc. Name the target environment if known and mark unknowns. State whether this is a design critique or a code review.
2. **Load the reference.** Read the plain `temporal-workflow-design-critic` skill and its rubric, checklist, and decision guide when installed. If it is absent, use this skill's fallback checklist and say so. Read the language determinism and versioning references from `temporal-developer` for the project SDK when the review touches code.
3. **Run the design pass.** Evaluate Temporal fit, workflow identity, determinism, event history growth and payloads, activity idempotency and granularity, retry and timeout policies, child workflows, signals and updates, queries, schedules and timers, worker topology and task queues, data converters and visibility, versioning, continue-as-new, and observability. Mark a category inconclusive when required input is missing instead of assuming it is safe.
4. **Run the code and replay pass for a diff.** Use **temporal-replay-test**. Replay representative pre-change histories when workflow commands could change. Run the project tests and the changed path on a local worker when wiring changed. Read the diff for non-deterministic APIs, command order changes, unbounded retries, missing timeouts, side effects in workflow code, large payloads, and handler designs that mutate state non-deterministically.
5. **Fan out adversarial review.** Spawn read-only `temporal-reviewer` subagents with one lens per reviewer from [references/review-lenses.md](references/review-lenses.md). Give each the scope, intent, file pointers, and command hints. Ask for findings proven by a run, replay, history event, or exact cited line. Do not share other reviewers' findings. Use configured model roles per **temporal-mode**.
6. **Verify each finding.** Rerun the reproduction, inspect the cited history event or code path, and confirm it breaks the intended behavior or a stated Temporal rule. Drop nits, hypotheticals, and style comments. Merge duplicates by root cause. Downgrade a critical claim to inconclusive if the proof did not reproduce.
7. **Report.** Use the critic output structure for a design and a findings list for a diff. Lead with the verdict and top proven issues. State the evidence for each. Do not fix.

**Reply:** verdict, top proven issues with evidence and recommended fixes, category checklist with inconclusive items, rejected finding counts, and open questions.
