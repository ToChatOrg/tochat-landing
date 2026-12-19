#!/usr/bin/env node
// Stop hook. In a cloud session, Claude can't finish while scripts/check.sh fails:
// exit 2 sends it back with the failure, exit 0 lets it stop.
// On a local computer it does nothing. Hooks run outside any sandbox, and here
// the checks run through /deploy and CI instead.
// Written in Node, not bash, because on this Windows computer hooks run in
// PowerShell and bash is not on the PATH; Node runs the same everywhere.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

if (process.env.CLAUDE_CODE_REMOTE !== "true") process.exit(0);

let sessionId = "session";
try {
  if (!process.stdin.isTTY) sessionId = JSON.parse(readFileSync(0, "utf8") || "{}").session_id || sessionId;
} catch {}

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const triesFile = join(tmpdir(), `claude-check-${sessionId}.tries`);

const run = spawnSync("bash", ["scripts/check.sh"], {
  cwd: projectDir,
  encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"],
  maxBuffer: 64 * 1024 * 1024,
});

if (run.status === 0) {
  rmSync(triesFile, { force: true });
  process.exit(0);
}

const tries = (existsSync(triesFile) ? Number(readFileSync(triesFile, "utf8")) || 0 : 0) + 1;
writeFileSync(triesFile, String(tries));

// After three failed tries, let Claude stop and say so, instead of looping.
// That means failing code can get past this hook: CI runs the checks again on the PR.
if (tries > 3) {
  console.log(JSON.stringify({ systemMessage: "scripts/check.sh is still failing after three tries" }));
  process.exit(0);
}

const output = `${run.stdout || ""}${run.stderr || ""}${run.error ? `\n${run.error.message}` : ""}`;
const tail = output.split("\n").slice(-80).join("\n").slice(-8000);
process.stderr.write(
  `scripts/check.sh failed (try ${tries} of 3):\n${tail}\n\n` +
    "Fix the cause. Don't skip, mock or weaken a check, or edit the tests, to make it pass. " +
    "If something outside the repo blocks you, stop and say what it is.\n",
);
process.exit(2);
