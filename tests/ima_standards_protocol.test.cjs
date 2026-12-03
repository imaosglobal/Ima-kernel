"use strict";

const assert = require("assert");
const standards = require("../kernel/runtime/CANONICAL/IMA_STANDARDS");

const report = standards.status();

assert.strictEqual(report.protocol.id, "IUSP");
assert.strictEqual(report.protocol.version, "1.0");
assert.ok(report.lifecycle.includes("VERIFY"));
assert.ok(report.lifecycle.includes("UPGRADE"));
assert.ok(report.standards.some(s => s.standard_id === "IUSP-PQC-1"));

const pqc = standards.evaluate({ standard_id: "IUSP-PQC-1" });
assert.strictEqual(pqc.allowed, true);

const unknown = standards.evaluate({ standard_id: "NOT-REGISTERED" });
assert.strictEqual(unknown.allowed, false);

const theoretical = standards.securitySignal({
  claim_type: "AI-discovered cryptanalytic result"
});
assert.strictEqual(theoretical.level, "THEORETICAL");
assert.strictEqual(theoretical.practical_break, false);

const exploit = standards.securitySignal({
  claim_type: "demonstrated attack",
  independently_reviewed: true,
  feasible: true,
  demonstrated: true
});
assert.strictEqual(exploit.level, "DEMONSTRATED_EXPLOIT");
assert.strictEqual(exploit.practical_break, true);

console.log("IMA standards protocol tests passed");
