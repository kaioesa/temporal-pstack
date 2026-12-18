# Set up temporal-pstack

This page installs the fork, installs the plain Temporal skills it routes to, and runs a first task.

## Install the plain Temporal skills

The fork does not duplicate the official Temporal reference. Install the plain skills first (`temporal-developer`, `temporal-ops`, `temporal-observability`, `temporal-workertuning`, `temporal-workflow-design-critic`, and siblings such as `temporal-cloud-setup` and `temporal-serverless`). Follow the Temporal marketplace or your skill installer for those.

## Install the fork

### OpenCode

From the fork checkout:

```bash
python3 scripts/install-opencode.py
```

The installer writes skills, agents, commands, the OpenCode adapter, and the model rule. It skips IDs already owned by upstream pstack or another skill source so the fork can live next to the plain skills.

### Other harnesses

See [the OpenCode adapter](../harness/opencode.md), [the Claude Code adapter](../harness/claude-code.md), or the Cursor plugin manifests at the fork root.

## Configure models

```text
/setup-temporal-pstack
```

It asks for a reasoning budget, maps a model to each role, and writes the harness model rule. The rule applies to new sessions. The roles are the pstack roles: code delegates, judgment and prose, hardest tasks, review panels, and swarm workers. Temporal mapping notes live in the setup skill.

Re-run `/setup-temporal-pstack` to change a budget or role. To restore a default, delete that role's line in the rule file.

## Run your first task

```text
/temporal-mode inspect this repository's Temporal setup, then add the validation step to the main workflow. replay existing histories and prove the rejected path is non-retryable.
```

Run `/temporal-help` if you are unsure which playbook or skill fits.

Next: [Route work through `/temporal-mode`](./02-temporal-mode.md).
