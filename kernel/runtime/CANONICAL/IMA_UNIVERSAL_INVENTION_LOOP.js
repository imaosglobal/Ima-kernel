"use strict";

/**
 * IMA Universal Invention Loop
 *
 * ORCHESTRATION LAYER, not a competing learning engine.
 * It composes existing canonical capabilities:
 *   - IMA_INNOVATION_LOOP: signals, causal lessons, prevention, resilience,
 *     compassion, bounded experiments and transferable principles.
 *   - IMA_CONTINUOUS_BETTERMENT: evidence/risk/reversibility/human-impact gate.
 *   - IMA_CONTINUOUS_LEARNING: provenance-aware world evidence and synthesis.
 *   - IMA_TRUTH_GATE / IMA_HUMAN_AGENCY_GATE: truth and authorization boundaries.
 *
 * This layer adds the missing cross-domain invention operation:
 * extract a mechanism -> deliberately transfer it -> generate application
 * hypotheses -> route them through the existing canonical gates.
 */

const innovation = require("./IMA_INNOVATION_LOOP.js");
const betterment = require("./IMA_CONTINUOUS_BETTERMENT.js");

const DOMAINS = Object.freeze([
  "NATURE","SCIENCE","MATERIALS","ENGINEERING","MEDICINE","TECHNOLOGY",
  "SOFTWARE","AI","EDUCATION","BUSINESS","SOCIETY","ART","MUSIC",
  "LANGUAGE","DESIGN","ARCHITECTURE","ENERGY","SPACE","ENVIRONMENT",
  "HUMAN_BEHAVIOR","IMA"
]);

const STEPS = Object.freeze([
  "OBSERVE",
  "ABSTRACT_MECHANISM",
  "TRANSFER",
  "GENERATE_APPLICATIONS",
  "CHECK_EXISTING_WORK",
  "ASSESS_EVIDENCE_AND_RISK",
  "DESIGN_REVERSIBLE_TEST",
  "MEASURE",
  "LEARN",
  "INTEGRATE_OR_REJECT",
  "REPEAT"
]);

function normalize(v) {
  return typeof v === "string" ? v.trim() : v;
}

function mechanismFromObservation(observation = {}) {
  return {
    observation: normalize(observation.observation || ""),
    mechanism: normalize(observation.mechanism || ""),
    boundary_conditions: Array.isArray(observation.boundary_conditions)
      ? observation.boundary_conditions.filter(Boolean)
      : [],
    evidence: observation.evidence || null,
    provenance: observation.provenance || null
  };
}

function transferPrinciple(source, target, mechanism) {
  return {
    source_domain: source || "UNKNOWN",
    target_domain: target || "UNKNOWN",
    mechanism: mechanism || "",
    transfer_question:
      "Can the underlying mechanism solve a different problem without copying the original object?",
    status: "HYPOTHESIS"
  };
}

function generateApplications(input = {}) {
  const source = normalize(input.source_domain) || "UNKNOWN";
  const mechanism = normalize(input.mechanism) || "";
  const targets = Array.isArray(input.target_domains) && input.target_domains.length
    ? input.target_domains
    : DOMAINS.filter(d => d !== source).slice(0, 8);

  const transferred = targets.map((target, i) => ({
    id: "application-" + (i + 1),
    ...transferPrinciple(source, target, mechanism),
    problem: normalize(input.problem || ""),
    proposed_use: normalize(input.proposed_use || ""),
    novelty_status: "NOT_YET_CHECKED",
    evidence_status: input.evidence ? "EVIDENCE_AVAILABLE" : "EVIDENCE_GAP",
    next_step: "Check prior art and independent evidence before adoption."
  }));

  // Route every generated hypothesis through the EXISTING canonical innovation
  // and betterment layers instead of creating a second decision engine.
  const candidates = innovation.generateCandidates([{
    source: input.source || "SCIENCE",
    horizon: input.horizon || "NOW",
    entity_type: input.entity_type || "SYSTEM",
    claim: mechanism || input.proposed_use || "",
    outcome: input.outcome || null,
    cause: input.cause || null,
    evidence: input.evidence || null,
    provenance: input.provenance || null,
    authorized: input.authorized !== false,
    privacy_safe: input.privacy_safe !== false
  }]);

  return transferred.map((item, i) => ({
    ...item,
    canonical_innovation_candidate: candidates[0] || null,
    betterment_gate: betterment.evaluate({
      evidence: input.evidence ? "STRONG" : "UNKNOWN",
      risk: input.risk || "UNKNOWN",
      reversibility: input.reversibility || "UNKNOWN",
      human_impact: input.human_impact || "UNKNOWN",
      human_authorized: input.human_authorized === true,
      dimensions: ["CAPABILITY","USEFULNESS","SAFETY","HUMAN_AGENCY"]
    })
  }));
}

function selfApplication() {
  return {
    entity: "IMA",
    purpose: "Apply the invention mechanism to IMA itself while reusing its existing canonical learning, innovation, betterment, truth and agency gates.",
    sequence: STEPS.slice(),
    composed_layers: [
      "IMA_INNOVATION_LOOP",
      "IMA_CONTINUOUS_LEARNING",
      "IMA_CONTINUOUS_BETTERMENT",
      "IMA_TRUTH_GATE",
      "IMA_HUMAN_AGENCY_GATE",
      "SELF_DESIGN_POLICY"
    ],
    boundaries: [
      "No silent changes to credentials, secrets, authorization, safety controls or governance.",
      "No irreversible consequential action without required human authorization.",
      "Hypothesis is never presented as verified fact.",
      "Every adopted improvement requires tests and evidence.",
      "Preserve human agency and the ability to reject or undo changes."
    ]
  };
}

function universalPlan() {
  return {
    name: "IMA Universal Invention Loop",
    status: "CANONICAL_ORCHESTRATOR",
    applies_to: ["IMA", "AUTHORIZED_USERS", "AUTHORIZED_SYSTEMS", "WORLD"],
    domains: DOMAINS.slice(),
    sequence: STEPS.slice(),
    self_application: selfApplication(),
    existing_canonical_layers: {
      innovation: "IMA_INNOVATION_LOOP",
      learning: "IMA_CONTINUOUS_LEARNING",
      betterment: "IMA_CONTINUOUS_BETTERMENT",
      truth: "IMA_TRUTH_GATE",
      agency: "IMA_HUMAN_AGENCY_GATE",
      self_design: "SELF_DESIGN_POLICY"
    },
    transfer_rule:
      "Extract mechanisms, not appearances; transfer only where the mechanism remains valid.",
    integration_rule:
      "Do not create a parallel learning, innovation, evaluation or authority loop when a canonical layer already owns that function.",
    evidence_rule:
      "Search existing research, products, patents and implementations before calling an idea new.",
    experiment_rule:
      "Prefer small, reversible, measurable tests before consequential adoption.",
    continuity_rule:
      "Run whenever relevant evidence is encountered; do not restrict invention to materials or a single domain.",
    governance_rule:
      "Discover and propose broadly; route consequential decisions through existing authorization, truth, safety and human-agency gates."
  };
}

module.exports = {
  DOMAINS,
  STEPS,
  mechanismFromObservation,
  transferPrinciple,
  generateApplications,
  selfApplication,
  universalPlan,
  composedCanonicalLayers: [
    "IMA_INNOVATION_LOOP",
    "IMA_CONTINUOUS_LEARNING",
    "IMA_CONTINUOUS_BETTERMENT",
    "IMA_TRUTH_GATE",
    "IMA_HUMAN_AGENCY_GATE",
    "SELF_DESIGN_POLICY"
  ]
};
