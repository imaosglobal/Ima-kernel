"use strict";

const registry = require("../../../core/standards/IMA_UNIVERSAL_STANDARDS_REGISTRY.json");

const LIFECYCLE = [
  "DISCOVER",
  "IDENTIFY",
  "MAP",
  "ASSESS",
  "TEST",
  "AUTHORIZE",
  "IMPLEMENT",
  "VERIFY",
  "MONITOR",
  "LEARN",
  "UPGRADE",
  "REVERIFY",
  "RETIRE"
];

function status() {
  return {
    protocol: registry.protocol,
    lifecycle: LIFECYCLE,
    standards: registry.standards.map(s => ({
      standard_id: s.standard_id,
      version: s.version,
      status: s.status,
      evidence_level: s.evidence_level
    })),
    economic_policy: registry.economic_policy
  };
}

function evaluate(input = {}) {
  const standardId = input.standard_id;
  const standard = registry.standards.find(s => s.standard_id === standardId);
  if (!standard) {
    return {
      allowed: false,
      status: "UNKNOWN_STANDARD",
      reason: "STANDARD_NOT_REGISTERED"
    };
  }

  const required = [
    "standard_id",
    "version",
    "source_url",
    "scope",
    "evidence_level",
    "dependencies",
    "review_due"
  ];

  const missing = required.filter(key => standard[key] === undefined || standard[key] === null);

  return {
    allowed: missing.length === 0,
    status: missing.length === 0 ? "REGISTERED" : "INCOMPLETE",
    standard_id: standard.standard_id,
    version: standard.version,
    missing
  };
}

function securitySignal({ claim_type = "unknown", independently_reviewed = false, feasible = false, demonstrated = false } = {}) {
  let level = "THEORETICAL";
  if (independently_reviewed) level = "REVIEWED";
  if (feasible) level = "FEASIBLE_ATTACK";
  if (demonstrated) level = "DEMONSTRATED_EXPLOIT";

  return {
    claim_type,
    level,
    independently_reviewed,
    feasible,
    demonstrated,
    practical_break: demonstrated === true
  };
}

module.exports = {
  LIFECYCLE,
  registry,
  status,
  evaluate,
  securitySignal
};
