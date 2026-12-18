#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import process from "node:process";

const root = resolve(process.argv[2] ?? ".", ".");
const problems = [];
const seen = new Set();

function fail(path, message) {
  problems.push(`${relative(root, path) || "."}: ${message}`);
}

function read(path) {
  return readFileSync(path, "utf8");
}

function splitFrontmatter(text) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!match) return null;
  const fields = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (field) fields[field[1]] = field[2].replace(/^["']|["']$/g, "");
  }
  return { fields, body: text.slice(match[0].length) };
}

function checkLinks(path, text) {
  const linkPattern = /\[[^\]]*\]\(([^)]+)\)/g;
  for (const match of text.matchAll(linkPattern)) {
    let target = match[1].trim();
    if (target.startsWith("<") && target.endsWith(">")) target = target.slice(1, -1);
    target = target.split(/\s+/)[0];
    if (!target || /^(https?:|mailto:|#)/.test(target)) continue;
    target = target.split("#")[0];
    if (!target || target.includes("${") || target.includes("<")) continue;
    const resolved = resolve(dirname(path), target);
    if (!seen.has(`${path}->${resolved}`)) {
      seen.add(`${path}->${resolved}`);
      if (!existsSync(resolved)) fail(path, `broken link ${target}`);
    }
  }
}

const skillsDir = join(root, "skills");
if (!existsSync(skillsDir)) {
  console.error("missing skills/ directory");
  process.exit(1);
}

const skillNames = new Set();
for (const entry of readdirSync(skillsDir).sort()) {
  const dir = join(skillsDir, entry);
  if (!statSync(dir).isDirectory()) continue;
  const skillFile = join(dir, "SKILL.md");
  if (!existsSync(skillFile)) {
    fail(dir, "missing SKILL.md");
    continue;
  }
  const text = read(skillFile);
  const parsed = splitFrontmatter(text);
  if (!parsed) {
    fail(skillFile, "missing frontmatter");
    continue;
  }
  const { fields, body } = parsed;
  if (!fields.name) fail(skillFile, "frontmatter missing name");
  if (fields.name && fields.name !== entry) fail(skillFile, `frontmatter name ${fields.name} does not match directory ${entry}`);
  if (!fields.description) fail(skillFile, "frontmatter missing description");
  if (!body.trim()) fail(skillFile, "empty body");
  skillNames.add(entry);
  checkLinks(skillFile, body);
}

for (const dir of ["agents"]) {
  const full = join(root, dir);
  if (!existsSync(full)) continue;
  for (const entry of readdirSync(full).sort()) {
    if (!entry.endsWith(".md")) continue;
    const path = join(full, entry);
    const parsed = splitFrontmatter(read(path));
    if (!parsed) {
      fail(path, "missing frontmatter");
      continue;
    }
    if (!parsed.fields.name) fail(path, "frontmatter missing name");
    if (!parsed.fields.description) fail(path, "frontmatter missing description");
    checkLinks(path, parsed.body);
  }
}

for (const name of ["temporal-mode", "temporal-help", "setup-temporal-pstack", "temporal-design", "temporal-change", "temporal-replay-test", "temporal-review", "temporal-triage"]) {
  if (!skillNames.has(name)) fail(skillsDir, `expected skill ${name} is missing`);
}

for (const name of [
  "principle-workflow-determinism",
  "principle-events-are-the-contract",
  "principle-activities-are-idempotent",
  "principle-bound-retries-and-timeouts",
  "principle-keep-history-small",
  "principle-verify-by-replay",
  "principle-protect-live-temporal-ops",
]) {
  if (!skillNames.has(name)) fail(skillsDir, `expected Temporal principle ${name} is missing`);
}

const modeFile = join(skillsDir, "temporal-mode", "SKILL.md");
const modeBody = read(modeFile);
const playbooksDir = join(skillsDir, "temporal-mode", "playbooks");
for (const playbook of readdirSync(playbooksDir)) {
  if (!playbook.endsWith(".md")) continue;
  checkLinks(join(playbooksDir, playbook), read(join(playbooksDir, playbook)));
}
for (const temporalPlaybook of [
  "workflow-feature.md",
  "workflow-change.md",
  "nondeterminism-debug.md",
  "workflow-incident.md",
  "workflow-review.md",
  "worker-tuning.md",
  "job-queue-migration.md",
]) {
  if (!existsSync(join(playbooksDir, temporalPlaybook))) fail(playbooksDir, `missing Temporal playbook ${temporalPlaybook}`);
  if (!modeBody.includes(temporalPlaybook)) fail(modeFile, `playbook ${temporalPlaybook} is not referenced by temporal-mode`);
}

for (const path of [modeFile, join(skillsDir, "temporal-help", "SKILL.md"), join(root, "README.md")]) {
  if (!existsSync(path)) continue;
  const text = read(path);
  if (text.includes("poteto-mode") || text.includes("poteto-agent") || text.includes("setup-pstack")) {
    fail(path, "contains an upstream name that was not renamed");
  }
  checkLinks(path, text);
}

for (const required of ["README.md", "LICENSE", "plugin.json", ".cursor-plugin/plugin.json", "docs/harness/opencode.md", "docs/harness/claude-code.md", "scripts/install-opencode.py"]) {
  if (!existsSync(join(root, required))) fail(join(root, required), "required fork file is missing");
}

if (problems.length > 0) {
  console.error(`validate-fork: ${problems.length} problem(s)`);
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log(`validate-fork: ok (${skillNames.size} skills, ${problems.length} problems)`);
