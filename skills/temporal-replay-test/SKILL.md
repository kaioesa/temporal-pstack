---
name: temporal-replay-test
description: "Add and run Temporal workflow tests that prove behavior: replay tests against recorded histories, SDK test-environment tests with time skipping and mocks, failure and timeout cases, continue-as-new, and live local worker checks. Use for /temporal-replay-test or before declaring any Temporal change done."
disable-model-invocation: true
---

# Temporal Replay Test

Prove Temporal behavior with the SDK's real replay and test machinery. Read the project language's `testing.md`, `determinism.md`, and `versioning.md` in the plain `temporal-developer` skill for exact APIs and commands.

## Steps

1. **Detect the test surface.** Run `node ../temporal-mode/scripts/preflight.mjs` or the installed script. Read the project test command, SDK language, existing workflow tests, fixtures, and whether the Temporal CLI or dev server is available. Read the project's existing test file before adding a pattern.
2. **Choose the proof for the change.** Use [references/proof-matrix.md](references/proof-matrix.md). Every workflow code change that can alter commands gets a replay test against a real history. Behavior changes get test-environment tests. Worker registration, converters, handlers, and integration wiring get a local worker or dev-server run.
3. **Capture real history before changing code.** Export with `temporal workflow show --workflow-id <id> --output json` or the SDK/client equivalent, or use an existing recorded fixture. Redact sensitive fields and keep the fixture under the project's test directory. Record the source workflow type, the scenario it covers, and why it matters.
4. **Write the failing test first.** Seed a replay test using the SDK replayer for the language. For behavior tests use the SDK test environment with time skipping or local server. Mock only at activity or external boundaries. Inject failures, retries, timeouts, cancellation, and signals deterministically. Confirm the test fails for the missing behavior or shows the replay mismatch before the fix.
5. **Cover the failure modes the change touches.** Happy path, retryable activity failure, non-retryable failure, timeout expiry, cancellation, signal or update handler, query state, continue-as-new, converter path, and worker startup where relevant. Tests assert observable workflow outcomes and effects, not private implementation details.
6. **Run the tests and keep the evidence.** Run the narrow test first, then the project's full test command or the relevant suite. Record the commands and output. For replay, show the fixture path and passing output on the new code. Demonstrate the test fails against the old or broken code when practical.
7. **Check for gaps.** Say which proof types did not run. A test-environment mock does not prove a real external call, an activity idempotency claim, or production worker registration. A passing replay does not prove the new behavior is desired. Route remaining checks to the live local server or the relevant playbook.
8. **Keep the lever.** If the project lacks a reusable replay or workflow test harness, add the smallest script or test helper that makes the proof rerunnable. Follow **principle-encode-lessons-in-structure**.

**Reply:** tests added or run, fixture paths and source, exact commands and output, what failed before and passed after, and what remains unverified. Keep test artifacts where the next engineer can rerun them.
