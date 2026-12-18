---
name: principle-events-are-the-contract
description: "Apply before changing workflow code that may have open executions. Event history is the deployed contract; command-sequence changes need a versioning strategy and replay proof."
disable-model-invocation: true
---

# Events Are the Contract

A deployed workflow definition and its event history are one contract. Changing the code that replays an existing history is a migration, not an ordinary edit.

**Why:** Workers execute new code for workflows started under old code. If the new code schedules, skips, or reorders activities, timers, children, or signals, replay does not match the recorded commands. The execution blocks until a compatible worker returns.

**Rules:**
- Before editing workflow code, inventory open executions and the deployed worker versions for that workflow type, or confirm the retention window has drained old executions.
- Classify the change. Activity implementation changes do not alter workflow commands. Additive signal, query, and update handlers are usually compatible on their own. Changes to input, output, branching that changes commands, activity order, timers, child workflows, or continue-as-new boundaries need a versioning decision.
- Pick one strategy and record why. Use a workflow versioning or patching API for a localized command-sequence change, a new workflow type for an incompatible contract, or worker versioning when deployment routing is the right lever. Follow the SDK language guide for the exact API.
- Preserve old histories until every execution that needs the old path has closed or been migrated. Give every patch a retirement condition, not a permanent branch.
- Treat rollback as part of the plan. Workers running old and new code must not fight over the same open executions.

**The test:** Capture at least one representative history from before the change, replay it against the new code, and show the result. A versioning plan with no replay proof is a guess.
