### Workflow review

**You own the verdict. Findings survive only when a replay, test, history event, or cited rule proves them.**

1. Frame the scope and intent with **in-your-own-words**. Name whether the object is a design document, spec, workflow code diff, worker configuration, or a proposed migration. Read the change and its surrounding workflow, activity, and worker code.
2. Route to the **temporal-review** skill. Load the plain `temporal-workflow-design-critic` rubric or checklist when installed. Run the rubric over Temporal fit, workflow determinism, event history and payload size, workflow and activity identity, activities and idempotency, retries and timeouts, children, signals, queries, updates, schedules and timers, workers and task queues, converters, visibility, versioning, continue-as-new, and observability.
3. For a code diff, run the replay and behavior tests per **temporal-replay-test**. Capture at least one pre-change history fixture when workflow commands could change. Read the diff for non-deterministic APIs and command-order edits.
4. Fan out adversarial reviewers with `subagent_type: "temporal-reviewer"` and distinct briefs. Give each reviewer the scope and the lens. Try to break determinism, idempotency, retry and timeout bounds, history growth, signal and update safety, worker topology, versioning, and failure semantics. Pass each a fresh scope and ask for a proven finding per defect with the command, output, and the rule or intent it violates. Do not seed them with each other's findings.
5. Verify each finding by rerunning its reproduction or checking the cited history event and code path. Drop style nits, hypotheticals, and findings that do not break the intent. Merge duplicates by root cause.
6. Report. Do not apply fixes unless the user asked. Route accepted fixes to **workflow-feature** or **workflow-change**.

**Reply:** intent, verdict with severity, each verified finding with its evidence and recommended fix, dropped counts, and open questions. Use the design-critic output structure when the subject is a design.
