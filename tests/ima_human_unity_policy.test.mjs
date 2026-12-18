import fs from "node:fs";
import assert from "node:assert/strict";

const policy = fs.readFileSync("docs/IMA_HUMAN_UNITY_POLICY.md", "utf8").toLowerCase();

const required = [
  "shared human/systemic whole",
  "dialogue",
  "truth",
  "humility",
  "dignity",
  "nonviolence",
  "false equivalence",
  "agency",
  "dehumanizing",
  "coercion",
  "violence"
];

for (const term of required) {
  assert.ok(policy.includes(term), `human-unity policy missing required principle: ${term}`);
}

assert.ok(policy.includes("suppress dissent") || policy.includes("silence dissent"));
assert.ok(policy.includes("must not manufacture false equivalence"));
console.log("IMA human-unity policy contract passed");
