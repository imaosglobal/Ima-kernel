#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const now = new Date().toISOString();
const statePath = path.join(ROOT, "runtime", "ima-autonomy-state.json");
const logPath = path.join(ROOT, "runtime", "ima-autonomy-log.jsonl");

const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, "utf8")) : { version: 1, cycles: 0, completed: [], blocked: [], metrics: {} };
const checks = [];
const actions = [];

function check(id, ok, detail) { checks.push({ id, ok: Boolean(ok), detail: String(detail || "") }); }
function action(id, type, status, detail, evidence = {}) { actions.push({ id, type, status, detail, evidence }); }
function run(cmd, args = []) {
  try { return { ok: true, stdout: execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).slice(-12000) }; }
  catch (error) { return { ok: false, stdout: String(error.stdout || "").slice(-6000), stderr: String(error.stderr || error.message || "").slice(-6000) }; }
}
async function publicHttp(url) {
  try {
    const r = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000) });
    return { ok: r.ok, status: r.status, url: r.url, body: (await r.text()).slice(0, 1000) };
  } catch (error) { return { ok: false, status: 0, error: error.message }; }
}

async function main() {
  fs.mkdirSync(path.dirname(statePath), { recursive: true });
  check("repository", fs.existsSync(path.join(ROOT, "package.json")), "canonical repository root is readable");
  check("runtime", fs.existsSync(path.join(ROOT, "kernel/runtime/CANONICAL/IMA_RUNTIME.js")), "canonical runtime exists");
  check("action-engine", fs.existsSync(path.join(ROOT, "kernel/runtime/CANONICAL/orchestration/IMA_ACTION_ENGINE.js")), "action engine exists");
  check("public-ui", fs.existsSync(path.join(ROOT, "ima-ui/src/PublicApp.jsx")), "public UI exists");
  check("human-unity-policy", fs.existsSync(path.join(ROOT, "docs/IMA_HUMAN_UNITY_POLICY.md")), "human unity policy exists");
  check("human-unity-test", fs.existsSync(path.join(ROOT, "tests/ima_human_unity_policy.test.mjs")), "human unity policy contract test exists");

  const verification = run("npm", ["run", "ima:verify"]);
  action("verify-canonical", "verification", verification.ok ? "passed" : "failed", verification.ok ? "IMA verification passed" : "IMA verification failed", { stdout: verification.stdout, stderr: verification.stderr });
  const publicTest = run("npm", ["run", "test:public-ui"]);
  action("verify-public-ui", "verification", publicTest.ok ? "passed" : "failed", publicTest.ok ? "public UI contract passed" : "public UI contract failed", { stdout: publicTest.stdout, stderr: publicTest.stderr });
  const humanUnityTest = run("npm", ["run", "test:human-unity"]);
  action("verify-human-unity", "verification", humanUnityTest.ok ? "passed" : "failed", humanUnityTest.ok ? "human unity policy contract passed" : "human unity policy contract failed", { stdout: humanUnityTest.stdout, stderr: humanUnityTest.stderr });

  const endpoints = [
    ["live-site", "https://imaosglobal.github.io/Ima-kernel/", r => r.ok && r.status === 200],
    ["canonical-api", "https://ima-915m.onrender.com/health", r => r.ok && r.status === 200],
    ["action-core", "https://ima-universal-action-core.onrender.com/", r => r.ok && r.status < 500],
    ["browserglass", "https://ima-browserglass.onrender.com/", r => r.ok && r.status < 500]
  ];
  for (const [id, url, ok] of endpoints) {
    const r = await publicHttp(url);
    check(id, ok(r), JSON.stringify({ status: r.status, url: r.url || url }));
  }

  const spend = Number(process.env.IMA_AUTONOMY_SPEND_LIMIT || 0);
  check("spend-guard", spend === 0, "configured autonomous spend limit=" + spend + "; zero is the safe default");

  if (!process.env.IMA_SOCIAL_AUTOMATION_ENDPOINT) action("social", "distribution", "blocked", "No approved social automation endpoint is configured.");
  if (!process.env.IMA_PR_AUTOMATION_ENDPOINT) action("public-relations", "outreach", "blocked", "No approved PR automation endpoint is configured.");
  if (!process.env.IMA_FINANCE_AUTOMATION_ENDPOINT) action("finance", "finance", "blocked", "No approved finance automation endpoint is configured.");

  state.cycles += 1;
  state.last_cycle_at = now;
  state.checks = checks;
  state.actions = actions;
  state.metrics = {
    healthy_checks: checks.filter(x => x.ok).length,
    total_checks: checks.length,
    passed_actions: actions.filter(x => x.status === "passed").length,
    blocked_actions: actions.filter(x => x.status === "blocked").length
  };
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n");
  fs.appendFileSync(logPath, JSON.stringify({ at: now, checks, actions, metrics: state.metrics }) + "\n");
  console.log(JSON.stringify({ status: checks.every(x => x.ok) && actions.every(x => x.status !== "failed") ? "AUTONOMY_CYCLE_OK" : "AUTONOMY_CYCLE_NEEDS_ATTENTION", at: now, metrics: state.metrics, checks, actions }, null, 2));
  if (checks.some(x => !x.ok) || actions.some(x => x.status === "failed")) process.exitCode = 1;
}
main().catch(error => { console.error(JSON.stringify({ status: "AUTONOMY_CYCLE_FAILED", error: error.message }, null, 2)); process.exitCode = 1; });
