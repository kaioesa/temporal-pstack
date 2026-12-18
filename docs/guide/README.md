# The temporal-pstack guide

temporal-pstack is a fork of pstack focused on Temporal-based development. Use `/temporal-mode` at the start of a Temporal task. It matches the request to a playbook, runs the fork's skills and the plain Temporal skills as the steps need them, and shows you the evidence.

If you are new to Temporal with this fork, read [Temporal workflow](./11-temporal.md) first. It explains the new playbooks, skills, principles, and proof gates.

The pages inherited from pstack teach the general habit:

1. [Set up temporal-pstack](./01-setup.md). Install the fork, plain Temporal skills, and model rule.
2. [Route work through `/temporal-mode`](./02-temporal-mode.md). Give it a goal and watch it pick a playbook.
3. [Understand the code](./03-understand.md). Read-only investigation, then `/how`, `/why`, `/teach`, and `/recall`.
4. [Design the change](./04-design.md). `/architect`, `/arena`, `/swarm`, `/interrogate`, prototypes, and plans.
5. [Build and clean the change](./05-build-and-clean.md). Build playbooks, `/tdd`, `/unslop`, and `/no-comments`.
6. [Verify and ship](./06-verify-and-ship.md). Prove behavior, verify invariants, vet numbers, open a PR, and drive it to merged.
7. [Run work while you sleep](./07-overnight.md). Loops, decision logs, and program coordination.
8. [Steer with principle names](./08-principles.md). pstack's principles plus the Temporal principles.
9. [Make it yours](./09-make-it-yours.md). Personal modes, `/correct`, and testing skill changes.
10. [Recipes and pitfalls](./10-recipes-and-pitfalls.md). Prompts to copy and mistakes to skip.
11. [Temporal workflow](./11-temporal.md). What the fork adds for durable execution.

When you are stuck, type [`/temporal-help`](../../skills/temporal-help/SKILL.md) with your question. It answers, hands you a prompt, and links the file the answer came from. It does not start the work.

## If you only remember one thing

Give the agent a goal and a way to check it. For Temporal work, name the invariant you care about.

```text
/temporal-mode add the validation step to the ingestion workflow. old histories must replay, and the rejected path must not retry.
```

`/temporal-mode` matches the Workflow feature playbook, runs preflight and design, writes the replay proof first, delegates implementation to `temporal-agent`, and verifies with replay and behavior tests before opening a PR.

Next: [Set up temporal-pstack](./01-setup.md).
