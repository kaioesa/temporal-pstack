### Nondeterminism debug

**You own the diagnosis from the real event history.** Reproduce the replay failure locally before editing code or touching a live execution.

1. Capture the failing evidence read-only. Get the workflow ID, run ID, namespace, environment, worker error, stack trace, and the deployment or code version that failed. Export history with a read-only command such as `temporal workflow show --workflow-id <id> --output json`. Record whether the failure began after a deploy, code merge, dependency change, or worker restart.
2. Reproduce locally. Run the workflow against the captured history with the SDK replayer or a replay test from **temporal-replay-test**. Confirm the same `NondeterminismError` and record the exact event or command position where history and generated commands diverge. Do not reset, terminate, or edit the live workflow.
3. Identify the first divergence. Compare the event at that position with the code path that generates the next command. Check the likely classes against evidence. A workflow code change without patching, a non-deterministic API or helper, unordered iteration or native concurrency, dependency or SDK version drift, a change in activity call or timer ordering, or an earlier patch that was removed.
4. Use the **why** skill on the regression history when the introducing change is unclear. The record of deploys, commits, and patches explains which path the code was supposed to take.
5. Fix the root cause. If the change was accidental, revert or add the missing patch path that matches the recorded history. If the change is intentional, apply the versioning tactic from **temporal-change**. Do not add retries, wrapper catches, or a terminate operation to hide the error.
6. Add the captured history as a redacted replay fixture and keep the replay test that fails without the fix. Run the replay, the test-environment behavior tests for the affected paths, and the project test suite. Show before and after output.
7. If a live execution remains blocked after the code fix, hand the release step to the operator. Fixing the worker and deploying compatible code lets the workflow recover. A reset or terminate is a separate mutation that needs exact authorization under **principle-protect-live-temporal-ops**, names the reset event and whether signals or updates are reapplied, and accounts for already completed external side effects.
8. If the fix changes workflow code, run **temporal-review** and **Opening a PR**.

**Reply:** the workflow and history evidence, the first diverging event, root cause, fix, replay command and before-and-after output, regression fixture path, and any live recovery step proposed but not executed.
