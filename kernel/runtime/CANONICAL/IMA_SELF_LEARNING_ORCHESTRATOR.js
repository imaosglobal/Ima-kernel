"use strict";

/**
 * IMA Self-Learning Orchestrator
 * Composes existing canonical learning, betterment, innovation, invention,
 * observation, truth and human-agency mechanisms. It is not a second learner.
 */

const learning = require("./IMA_CONTINUOUS_LEARNING.cjs");
const betterment = require("./IMA_CONTINUOUS_BETTERMENT");
const innovation = require("./IMA_INNOVATION_LOOP");
const invention = require("./IMA_UNIVERSAL_INVENTION_LOOP");

const TARGETS = Object.freeze([
  "IDENTITY_AND_VISION",
  "REPOSITORY",
  "RUNTIME",
  "WORLD",
  "USERS",
  "TOOLS",
  "FAILURES",
  "SUCCESSES",
  "UNKNOWNS"
]);

const EPISTEMIC = Object.freeze([
  "VERIFIED_FACT","OBSERVATION","INFERENCE","HYPOTHESIS",
  "UNKNOWN","CONTRADICTION","STALE"
]);

function classify(value, evidence = {}) {
  const v = String(value || "").trim();
  if (!v) return "UNKNOWN";
  if (evidence.verified === true || evidence.status === "VERIFIED") return "VERIFIED_FACT";
  if (evidence.source || evidence.observed_at) return "OBSERVATION";
  if (evidence.inference === true) return "INFERENCE";
  return "HYPOTHESIS";
}

function learn(packet = {}) {
  const state = classify(packet.claim, packet);
  const row = {
    target: TARGETS.includes(packet.target) ? packet.target : "WORLD",
    epistemic_state: EPISTEMIC.includes(state) ? state : "UNKNOWN",
    claim: String(packet.claim || "").trim(),
    source: packet.source || null,
    provenance: packet.provenance || null,
    authorization: packet.authorization || null,
    privacy_safe: packet.privacy_safe !== false,
    next: state === "VERIFIED_FACT" ? "CONNECT_AND_MEASURE" : "SEEK_EVIDENCE"
  };

  if (!row.claim || !row.privacy_safe) {
    return { accepted: false, row, reason: !row.claim ? "CLAIM_REQUIRED" : "PRIVACY_GATE" };
  }

  const result = learning.ingest([{
    title: packet.title || "IMA self-learning observation",
    source: row.source || "",
    status: state === "VERIFIED_FACT" ? "VERIFIED" : "GAPS_RECORDED",
    domain: packet.domain || "LEARNING",
    pattern: row.claim,
    action: packet.action || "",
    context: { target: row.target, epistemic_state: row.epistemic_state },
    confidence: Number.isFinite(packet.confidence) ? packet.confidence : undefined,
    reproducible: packet.reproducible === true
  }]);

  return { accepted: true, row, learning_result: result };
}

function improve(change = {}) {
  return betterment.evaluate({
    evidence: change.evidence || "UNKNOWN",
    risk: change.risk || "UNKNOWN",
    reversibility: change.reversibility || "UNKNOWN",
    human_impact: change.human_impact || "UNKNOWN",
    human_authorized: change.human_authorized === true,
    dimensions: change.dimensions || [
      "TRUTH","CAPABILITY","USEFULNESS","CLARITY","UX","ACCESSIBILITY","LEARNING"
    ]
  });
}

function invent(observation = {}) {
  return invention.mechanismFromObservation({
    source: observation.source || "RESEARCH",
    target: observation.target || "IMA",
    observation: observation.observation || observation.claim || "",
    mechanism: observation.mechanism || "",
    problem: observation.problem || "",
    proposed_use: observation.proposed_use || "",
    evidence: observation.evidence || null,
    risk: observation.risk || "UNKNOWN",
    reversibility: observation.reversibility || "UNKNOWN",
    human_impact: observation.human_impact || "UNKNOWN",
    human_authorized: observation.human_authorized === true,
    authorized: observation.authorized !== false,
    privacy_safe: observation.privacy_safe !== false
  });
}

function selfAssessment(signals = {}) {
  const gaps = Array.isArray(signals.gaps) ? signals.gaps : [];
  const strengths = Array.isArray(signals.strengths) ? signals.strengths : [];
  return {
    target: "IMA",
    strengths,
    gaps,
    priority_gaps: gaps.slice(0, 10),
    rule: "Fix the smallest high-value verified gap first; do not add complexity merely because a capability is possible.",
    simplicity_check: improve({
      evidence: signals.evidence || "UNKNOWN",
      risk: signals.risk || "LOW",
      reversibility: signals.reversibility || "HIGH",
      human_impact: signals.human_impact || "LOW",
      dimensions: ["CLARITY","UX","ACCESSIBILITY","CAPABILITY","LEARNING"]
    })
  };
}

function plan() {
  return {
    name: "IMA Self-Learning Orchestrator",
    status: "CANONICAL_COMPOSITION",
    targets: TARGETS,
    epistemic_states: EPISTEMIC,
    sequence: [
      "DISCOVER",
      "SEPARATE_FACT_INFERENCE_UNKNOWN",
      "CHECK_EXISTING",
      "MODEL",
      "TEST",
      "MEASURE",
      "KEEP_REPAIR_REPLACE_OR_RETIRE",
      "TEACH_BACK",
      "REPEAT"
    ],
    composed_layers: [
      "IMA_CONTINUOUS_LEARNING",
      "IMA_CONTINUOUS_BETTERMENT",
      "IMA_INNOVATION_LOOP",
      "IMA_UNIVERSAL_INVENTION_LOOP",
      "IMA_TRUTH_GATE",
      "IMA_HUMAN_AGENCY_GATE",
      "SELF_DESIGN_POLICY"
    ],
    simplicity_rule: "More capability is not better if it creates unnecessary complexity, confusion or dependence."
  };
}

module.exports = { TARGETS, EPISTEMIC, classify, learn, improve, invent, selfAssessment, plan };
