'use strict';

/** Canonical IMA Open-Safe Access decision contract. */
const DECISIONS = Object.freeze({ALLOW:'ALLOW', TRANSFORM:'TRANSFORM', BLOCK:'BLOCK', REVIEW:'REVIEW'});
const CONTENT_CONTEXTS = Object.freeze(['general','education','medical','journalism','history','art','research','safety','child','unknown']);
function normalizeContext(value){const v=String(value||'unknown').toLowerCase();return CONTENT_CONTEXTS.includes(v)?v:'unknown';}

function decide(evaluation = {}, options = {}) {
  const context = normalizeContext(options.context || evaluation.context);
  const confidence = Number(evaluation.confidence);
  const severity = String(evaluation.severity || 'unknown').toLowerCase();
  const materiallyEnablesHarm = evaluation.materially_enables_harm === true;
  const isUseful = evaluation.useful !== false;
  const safeToTransform = evaluation.safe_to_transform !== false;
  if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1) return {decision:DECISIONS.REVIEW,reason:'insufficient_evidence',context};
  if (materiallyEnablesHarm && (severity === 'critical' || severity === 'high') && confidence >= 0.85) return {decision:DECISIONS.BLOCK,reason:'high_confidence_material_harm',context};
  if (materiallyEnablesHarm && safeToTransform && confidence >= 0.65) return {decision:DECISIONS.TRANSFORM,reason:'harmful_detail_can_be_removed',context};
  if (isUseful && confidence >= 0.70) return {decision:DECISIONS.ALLOW,reason:'useful_non_harmful_content',context};
  return {decision:DECISIONS.REVIEW,reason:'uncertain_context_or_risk',context};
}
function explain(result){return ({ALLOW:'התוכן זמין.',TRANSFORM:'הצגתי את המידע בצורה בטוחה יותר ושמרתי ככל האפשר על החלק המועיל.',BLOCK:'התוכן נחסם כי הוא עלול לאפשר פגיעה משמעותית.',REVIEW:'אין לי מספיק ודאות כדי לאפשר או לחסום את התוכן באופן אחראי.'})[result?.decision] || 'אין לי מספיק ודאות כדי לאפשר או לחסום את התוכן באופן אחראי.';}
module.exports = {DECISIONS,CONTENT_CONTEXTS,decide,explain};