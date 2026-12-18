# Prompts worth copying

Swap in real workflow names, task queues, namespaces, and done checks. Informal wording works.

## Temporal design and change

- `/temporal-mode design a workflow for <business process>. include workflow ID strategy, state shape, primitive choices, timeout and retry policy, history budget, and a replay test plan. please don't implement yet.`
- `/temporal-design `<existing design or process>` and give me the design brief.`
- `/temporal-mode add <step> to <workflow>. old histories must replay. capture a history fixture first and prove it passes after.`
- `/temporal-change this diff changes the command order in <workflow>. classify it and pick the smallest compatible versioning tactic.`
- `/temporal-mode refactor <activity> for readability. behavior and external effects stay identical. run its idempotency test and workflow tests.`
- `/temporal-mode migrate <job queue job type> from <Celery/Sidekiq/BullMQ/cron> to Temporal. preserve retries, delays, dedupe, and failure behavior.`

## Debug and triage

- `/temporal-mode replay this failing history for <workflow> and tell me the first diverging event before changing anything.`
- `/temporal-mode <workflow> is stuck after <deploy/restart>. reproduce the nondeterminism locally, fix the root cause, add the history fixture as a regression.`
- `/temporal-mode investigate why <task queue> has growing schedule-to-start latency. read-only first. give me the evidence and the limiting resource.`
- `/temporal-triage <environment and namespace> <symptom>. don't mutate anything.`
- `/temporal-mode a worker is at <metric> under <load>. capture a baseline and tune one knob at a time with before and after numbers.`

## Review

- `/temporal-review this design for <workflow>. mark what is missing as inconclusive instead of assuming it is safe.`
- `/temporal-review the diff against main. try to break determinism, idempotency, retries, history growth, and versioning. only proven findings.`
- `/temporal-mode /interrogate this branch, but skeptically. don't change anything yet. no nitpicks unless it is a real Temporal bug or regression.`
- `/temporal-mode /architect this before writing code. include the Temporal primitive choices and proof plan.`

## Proof and tests

- `/temporal-replay-test this workflow change with a real exported history fixture and behavior tests for the failure path.`
- `/temporal-mode write a test for <workflow> that injects an activity failure and asserts the retry bound and workflow outcome.`
- `/temporal-mode prove the new continue-as-new path keeps <state> and passes replay on both runs.`

## General pstack workflows still apply

- `/temporal-mode investigate why <symptom>. give me what we know, what data you used, and your best hypotheses. don't change any code yet.`
- `/temporal-mode prove-it-works is not done until you show the real command, output, and evidence.`
- `/show-me-your-work capture the decisions from this long migration.`
- `/reflect capture what we learned about <failure> so the next run doesn't repeat it.`
- `/bro restates the last reply in plain words.`
