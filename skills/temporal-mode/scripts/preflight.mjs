#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, relative, resolve, sep } from "node:path";

const IGNORED_DIRS = new Set([
  ".git",
  ".hg",
  ".svn",
  "node_modules",
  ".venv",
  "venv",
  "env",
  "__pycache__",
  ".mypy_cache",
  ".pytest_cache",
  ".ruff_cache",
  "dist",
  "build",
  "out",
  "target",
  ".next",
  ".nuxt",
  ".turbo",
  ".cache",
  "vendor",
  "coverage",
  "tmp",
  "temp",
]);

const CODE_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".mjs",
  ".cjs",
  ".py",
  ".go",
  ".java",
  ".kt",
  ".kts",
  ".cs",
  ".rb",
  ".rs",
  ".php",
]);

const MAX_FILE_BYTES = 400_000;
const MAX_FILES = 30_000;
const MAX_SAMPLES = 12;

const WORKFLOW_PATTERNS = [
  /defineWorkflow\s*\(/,
  /@workflow\.defn\b/,
  /@workflow_definition\b/,
  /@WorkflowInterface\b/,
  /@WorkflowMethod\b/,
  /@workflow\b/,
  /workflow\.New(?:Typed)?\s*\(/,
  /func\s+\w+\s*\([^)]*workflow\.Context/,
  /WorkflowRun\b/,
  /class\s+\w+\s*\([^)]*Workflow\b/,
  /Temporalio::Workflow/,
  /#\[workflow\]/,
];

const ACTIVITY_PATTERNS = [
  /proxyActivities\s*[<(]/,
  /@activity\.defn\b/,
  /@activity_definition\b/,
  /@ActivityMethod\b/,
  /@activity\b/,
  /workflow\.ExecuteActivity\b/,
  /workflow\.ExecuteLocalActivity\b/,
  /activity\.New\w*\s*\(/,
  /ActivityDefinition\b/,
  /#\[activity\]/,
];

const TEST_PATTERNS = [
  /TestWorkflowEnvironment/,
  /createTimeSkipping\s*\(/,
  /createLocal\s*\(/,
  /runReplayHistory\s*\(/,
  /runReplay\s*\(/,
  /WorkflowReplayer/,
  /NewWorkflowReplayer/,
  /ReplayWorkflowHistory/,
  /replayWorkflowHistory/,
  /WorkflowTestSuite/,
  /Temporalio\\Testing/,
  /Temporalio::Testing/,
];

const RISK_PATTERNS = [
  /\bDate\.now\s*\(/,
  /\bMath\.random\s*\(/,
  /\bnew\s+Date\s*\(/,
  /\bdatetime\.now\s*\(/,
  /\bdatetime\.utcnow\s*\(/,
  /\btime\.Now\s*\(/,
  /\brandom\.random\s*\(/,
  /\buuid\.uuid4\s*\(/,
  /\bUUID\.randomUUID\s*\(/,
  /\btime\.Sleep\s*\(/,
  /\bnew\s+Random\s*\(/,
  /\bLocalDate\.now\s*\(/,
  /\bDateTime\.Now\b/,
  /\bstd::thread\b/,
];

function parseArgs(argv) {
  const args = { json: false, root: process.cwd(), help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") args.json = true;
    else if (arg === "--help" || arg === "-h") args.help = true;
    else if (arg === "--root") args.root = argv[++i] ?? "";
    else if (!arg.startsWith("-")) args.root = arg;
  }
  return args;
}

function walk(root) {
  const files = [];
  const stack = [root];
  while (stack.length > 0 && files.length < MAX_FILES) {
    const dir = stack.pop();
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!IGNORED_DIRS.has(entry.name)) stack.push(full);
      } else if (entry.isFile()) {
        files.push(full);
        if (files.length >= MAX_FILES) break;
      }
    }
  }
  return files.sort();
}

function readSmall(file) {
  try {
    const info = statSync(file);
    if (!info.isFile() || info.size > MAX_FILE_BYTES) return null;
    return readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

function hasAny(text, patterns) {
  return patterns.some((pattern) => pattern.test(text));
}

function addSample(list, path, root) {
  const rel = relative(root, path).split(sep).join("/");
  if (list.length < MAX_SAMPLES) list.push(rel);
}

function detectSdk(file, text, sdks) {
  const name = file.split(sep).pop() ?? "";
  if (name === "package.json") {
    try {
      const pkg = JSON.parse(text);
      const deps = {
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {}),
        ...(pkg.peerDependencies ?? {}),
        ...(pkg.optionalDependencies ?? {}),
      };
      if (Object.keys(deps).some((key) => key === "temporalio" || key.startsWith("@temporalio/"))) {
        sdks.add("typescript");
      }
    } catch {
      return;
    }
  }
  if (
    name === "pyproject.toml" ||
    name === "Pipfile" ||
    name === "setup.py" ||
    name === "setup.cfg" ||
    /^requirements.*\.txt$/.test(name)
  ) {
    if (/\btemporalio\b/.test(text)) sdks.add("python");
  }
  if (name === "go.mod" && /go\.temporal\.io\/sdk/.test(text)) sdks.add("go");
  if (
    (name === "pom.xml" || /^build\.gradle(?:\.kts)?$/.test(name)) &&
    /(?:io\.temporal|temporal-sdk|temporal-serviceclient)/.test(text)
  ) {
    sdks.add("java");
  }
  if ((name.endsWith(".csproj") || name === "Directory.Packages.props") && /Temporalio/i.test(text)) {
    sdks.add("dotnet");
  }
  if ((name === "Gemfile" || name.endsWith(".gemspec")) && /\btemporalio\b/.test(text)) {
    sdks.add("ruby");
  }
  if (name === "Cargo.toml" && /temporal-sdk|temporalio/.test(text)) sdks.add("rust");
  if (name === "composer.json" && /temporal/i.test(text)) sdks.add("php");
}

function detectTests(files, root) {
  const commands = new Set();
  for (const file of files) {
    if (file.endsWith("package.json")) {
      try {
        const pkg = JSON.parse(readSmall(file) ?? "");
        for (const [name, command] of Object.entries(pkg.scripts ?? {})) {
          if (name === "test" || name.startsWith("test:")) commands.add(`npm run ${name} # ${command}`);
        }
      } catch {
        // ignore malformed package.json
      }
    }
    if (file.endsWith("pyproject.toml")) {
      const text = readSmall(file) ?? "";
      if (/\[tool\.pytest/.test(text)) commands.add("pytest");
      if (/\[tool\.poetry\]/.test(text)) commands.add("poetry run pytest");
    }
    if (file.endsWith("go.mod")) commands.add("go test ./...");
    if (file.endsWith("pom.xml")) commands.add("mvn test");
    if (file.endsWith("build.gradle") || file.endsWith("build.gradle.kts")) commands.add("./gradlew test");
    if (file.endsWith(".csproj")) commands.add("dotnet test");
    if (file.endsWith("Gemfile")) commands.add("bundle exec rspec");
  }
  if (commands.size === 0) commands.add("detect: no standard test command found");
  return [...commands].sort();
}

function detectDevServer(files, root) {
  const evidence = [];
  const compose = files.filter((file) => /docker-compose[^/]*\.ya?ml$/.test(file) || /compose\.ya?ml$/.test(file));
  for (const file of compose) {
    const text = readSmall(file) ?? "";
    if (/\btemporalio\/(?:auto-setup|server|temporal)\b/.test(text)) {
      evidence.push(`${relative(root, file).split(sep).join("/")} references a Temporal server image`);
    }
  }
  for (const file of files) {
    if (!file.endsWith("package.json")) continue;
    try {
      const pkg = JSON.parse(readSmall(file) ?? "");
      for (const [name, command] of Object.entries(pkg.scripts ?? {})) {
        if (/temporal\s+server\s+start-dev|temporal server start-dev/.test(String(command))) {
          evidence.push(`package.json script ${name} starts a dev server`);
        }
      }
    } catch {
      // ignore
    }
  }
  return evidence.sort();
}

function detectFixtures(files, root) {
  const fixtures = [];
  for (const file of files) {
    if (!/\.(json|jsonl|ndjson)$/.test(file)) continue;
    let info;
    try {
      info = statSync(file);
    } catch {
      continue;
    }
    if (info.size > 5_000_000) continue;
    const text = readSmall(file);
    if (!text) continue;
    if (/"eventType"\s*:/.test(text) || /"events"\s*:\s*\[/.test(text) || /"event_type"\s*:/.test(text)) {
      if (fixtures.length < MAX_SAMPLES) {
        fixtures.push({ path: relative(root, file).split(sep).join("/"), bytes: info.size });
      }
    }
  }
  return fixtures;
}

function preflight(root) {
  const absRoot = resolve(root);
  if (!existsSync(absRoot)) {
    return { error: `root does not exist: ${absRoot}` };
  }
  const files = walk(absRoot);
  const sdks = new Set();
  const workflows = [];
  const activities = [];
  const replayTests = [];
  const riskHints = [];

  for (const file of files) {
    const text = readSmall(file);
    if (text === null) continue;
    const name = file.split(sep).pop() ?? "";
    if (
      name === "package.json" ||
      name === "pyproject.toml" ||
      name === "Pipfile" ||
      name === "setup.py" ||
      name === "go.mod" ||
      name === "pom.xml" ||
      name === "build.gradle" ||
      name === "build.gradle.kts" ||
      name.endsWith(".csproj") ||
      name === "Gemfile" ||
      name === "Cargo.toml" ||
      name === "composer.json"
    ) {
      detectSdk(file, text, sdks);
    }
    if (!CODE_EXTENSIONS.has(`.${name.split(".").pop()}`)) continue;
    if (hasAny(text, WORKFLOW_PATTERNS)) {
      addSample(workflows, file, absRoot);
      if (hasAny(text, RISK_PATTERNS)) addSample(riskHints, file, absRoot);
    }
    if (hasAny(text, ACTIVITY_PATTERNS)) addSample(activities, file, absRoot);
    if (hasAny(text, TEST_PATTERNS)) addSample(replayTests, file, absRoot);
  }

  const cli = spawnSync("temporal", ["--version"], { encoding: "utf8", timeout: 3000 });
  const cliInfo = cli.error
    ? { available: false, version: null }
    : { available: true, version: (cli.stdout || cli.stderr || "").trim().split(/\r?\n/)[0] };

  const env = {
    TEMPORAL_ADDRESS: Boolean(process.env.TEMPORAL_ADDRESS),
    TEMPORAL_NAMESPACE: Boolean(process.env.TEMPORAL_NAMESPACE),
    TEMPORAL_API_KEY: Boolean(process.env.TEMPORAL_API_KEY),
    TEMPORAL_TLS_CERT: Boolean(process.env.TEMPORAL_TLS_CERT),
    configFile: existsSync(join(homedir(), ".config", "temporalio", "temporal.yaml")),
  };

  const fixtures = detectFixtures(files, absRoot);
  const testCommands = detectTests(files, absRoot);
  const devServer = detectDevServer(files, absRoot);

  const notes = [];
  if (sdks.size === 0) notes.push("No Temporal SDK dependency detected. Confirm the language and install path before using SDK commands.");
  if (sdks.size > 1) notes.push("Multiple Temporal SDKs detected. Run language-specific checks for each package.");
  if (fixtures.length === 0) notes.push("No workflow history fixtures detected. Export a real history before changing workflow code with open executions.");
  if (replayTests.length === 0) notes.push("No replay or workflow test hooks detected. Use temporal-replay-test before claiming a Temporal change is verified.");
  if (!cliInfo.available) notes.push("Temporal CLI not found on PATH. Install it or use an existing dev server before running CLI commands.");

  return {
    root: absRoot,
    sdks: [...sdks].sort(),
    cli: cliInfo,
    env,
    files: {
      scanned: files.length,
      workflows: workflows.length,
      workflowSamples: workflows,
      activities: activities.length,
      activitySamples: activities,
      replayTests: replayTests.length,
      replayTestSamples: replayTests,
      fixtures: fixtures.length,
      fixtureSamples: fixtures,
      reviewHints: riskHints.length,
      reviewHintSamples: riskHints,
    },
    testCommands,
    devServer,
    notes,
  };
}

function formatReport(result) {
  if (result.error) return `temporal-pstack preflight error: ${result.error}`;
  const lines = [
    "temporal-pstack preflight",
    `root: ${result.root}`,
    `sdks: ${result.sdks.length > 0 ? result.sdks.join(", ") : "none detected"}`,
    `cli: ${result.cli.available ? result.cli.version : "not found"}`,
    `env: TEMPORAL_ADDRESS=${result.env.TEMPORAL_ADDRESS}, TEMPORAL_NAMESPACE=${result.env.TEMPORAL_NAMESPACE}, TEMPORAL_API_KEY=${result.env.TEMPORAL_API_KEY}, configFile=${result.env.configFile}`,
    `files scanned: ${result.files.scanned}`,
    `workflow files: ${result.files.workflows}${result.files.workflowSamples.length ? ` (${result.files.workflowSamples.join(", ")})` : ""}`,
    `activity files: ${result.files.activities}${result.files.activitySamples.length ? ` (${result.files.activitySamples.join(", ")})` : ""}`,
    `replay or workflow test hooks: ${result.files.replayTests}${result.files.replayTestSamples.length ? ` (${result.files.replayTestSamples.join(", ")})` : ""}`,
    `history fixtures: ${result.files.fixtures}${result.files.fixtureSamples.length ? ` (${result.files.fixtureSamples.map((item) => item.path).join(", ")})` : ""}`,
    `review hints in workflow files: ${result.files.reviewHints}${result.files.reviewHintSamples.length ? ` (${result.files.reviewHintSamples.join(", ")})` : ""}`,
    `test commands: ${result.testCommands.join(" | ")}`,
    `dev server evidence: ${result.devServer.length > 0 ? result.devServer.join("; ") : "none"}`,
  ];
  if (result.notes.length > 0) {
    lines.push("notes:");
    for (const note of result.notes) lines.push(`- ${note}`);
  }
  return lines.join("\n");
}

const args = parseArgs(process.argv.slice(2));
if (args.help) {
  console.log("Usage: node preflight.mjs [--root <dir>] [--json]\n\nRead-only scan for Temporal SDKs, workflow and activity files, replay tests, fixtures, CLI, environment, and dev server evidence.");
  process.exit(0);
}

const result = preflight(args.root);
if (args.json) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(formatReport(result));
}
if (result.error) process.exit(2);
