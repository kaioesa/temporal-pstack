import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const script = resolve(here, "preflight.mjs");
const root = mkdtempSync(join(tmpdir(), "temporal-pstack-preflight-"));

function put(path, content) {
  const target = join(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, "utf8");
}

try {
  put(
    "package.json",
    JSON.stringify({
      dependencies: { "@temporalio/workflow": "1.0.0", "@temporalio/worker": "1.0.0" },
      devDependencies: { "@temporalio/testing": "1.0.0" },
      scripts: { test: "vitest run" },
    }),
  );
  put(
    "src/workflows/order.ts",
    "import { defineWorkflow, proxyActivities } from '@temporalio/workflow';\nexport const orderWorkflow = defineWorkflow(async () => { const now = Date.now(); return now; });\n",
  );
  put(
    "src/workflows/order.test.ts",
    "import { TestWorkflowEnvironment } from '@temporalio/testing';\nasync function sample() { return TestWorkflowEnvironment.createTimeSkipping(); }\n",
  );
  put("tests/fixtures/history.json", JSON.stringify({ events: [{ eventId: 1, eventType: "WorkflowExecutionStarted" }] }));
  put(
    "pyproject.toml",
    "[project]\nname = 'x'\ndependencies = ['temporalio>=1']\n[tool.pytest.ini_options]\ntestpaths = ['tests']\n",
  );

  const out = JSON.parse(execFileSync(process.execPath, [script, "--root", root, "--json"], { encoding: "utf8" }));
  assert.deepEqual(out.sdks, ["python", "typescript"]);
  assert.equal(out.files.workflows, 1);
  assert.equal(out.files.replayTests, 1);
  assert.equal(out.files.fixtures, 1);
  assert.equal(out.files.reviewHints, 1);
  assert.ok(out.testCommands.some((line) => line.includes("npm run test")));
  assert.ok(out.testCommands.includes("pytest"));
  assert.ok(out.notes.some((line) => line.includes("Multiple Temporal SDKs")));

  const clean = mkdtempSync(join(tmpdir(), "temporal-pstack-clean-"));
  try {
    const empty = JSON.parse(execFileSync(process.execPath, [script, "--root", clean, "--json"], { encoding: "utf8" }));
    assert.deepEqual(empty.sdks, []);
    assert.ok(empty.notes.some((line) => line.includes("No Temporal SDK")));
    assert.ok(empty.notes.some((line) => line.includes("No workflow history fixtures")));
  } finally {
    rmSync(clean, { recursive: true, force: true });
  }
  console.log("preflight test passed");
} finally {
  rmSync(root, { recursive: true, force: true });
}
