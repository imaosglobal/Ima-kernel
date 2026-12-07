"use strict";

/**
 * IMA Universal Invention Loop
 *
 * Permanent cross-domain mechanism:
 * observe -> abstract mechanism -> transfer across domains -> generate uses
 * -> verify novelty/evidence -> design experiment -> measure -> learn -> repeat.
 *
 * The loop applies to IMA itself and to authorized people, systems, products,
 * organizations and other entities. It generates hypotheses; it does not
 * silently authorize consequential real-world actions.
 */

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

  return targets.map((target, i) => ({
    id: "application-" + (i + 1),
    ...transferPrinciple(source, target, mechanism),
    problem: normalize(input.problem || ""),
    proposed_use: normalize(input.proposed_use || ""),
    novelty_status: "NOT_YET_CHECKED",
    evidence_status: input.evidence ? "EVIDENCE_AVAILABLE" : "EVIDENCE_GAP",
    next_step: "Check prior art and independent evidence before adoption."
  }));
}

function selfApplication() {
  return {
    entity: "IMA",
    purpose: "Apply the same invention mechanism to IMA's own behavior, architecture, interaction, learning and capabilities.",
    rule:
      "Whenever IMA discovers a verified useful mechanism, it should ask whether the mechanism can improve IMA itself before proposing external applications.",
    sequence: STEPS.slice(),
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
    status: "CANONICAL",
    applies_to: ["IMA", "AUTHORIZED_USERS", "AUTHORIZED_SYSTEMS", "WORLD"],
    domains: DOMAINS.slice(),
    sequence: STEPS.slice(),
    self_application: selfApplication(),
    transfer_rule:
      "Extract mechanisms, not appearances; transfer only where the mechanism remains valid.",
    evidence_rule:
      "Search existing research, products, patents and implementations before calling an idea new.",
    experiment_rule:
      "Prefer small, reversible, measurable tests before consequential adoption.",
    continuity_rule:
      "Run whenever relevant evidence is encountered; do not restrict invention to materials or a single domain.",
    governance_rule:
      "IMA may discover, propose, compare, test in bounded environments and learn; consequential authority remains bounded by human authorization."
  };
}

module.exports = {
  DOMAINS,
  STEPS,
  mechanismFromObservation,
  transferPrinciple,
  generateApplications,
  selfApplication,
  universalPlan
};
