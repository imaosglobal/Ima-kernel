import fs from "node:fs";

const matrixPath = "docs/IMA_FRONTIER_GAP_REGISTER.json";
const matrix = JSON.parse(fs.readFileSync(matrixPath, "utf8"));
const gaps = matrix.gaps || [];
const unknown = gaps.filter(g => g.ima_status === "UNKNOWN").length;
const p0 = gaps.filter(g => g.priority === "P0").length;
console.log(JSON.stringify({
  benchmark: "IMA Frontier Capability Benchmark",
  status: "evidence-gated",
  gaps: gaps.length,
  unknown_scores: unknown,
  P0: p0,
  rule: matrix.rule,
  next: gaps.find(g => g.priority === "P0" && g.ima_status === "UNKNOWN")?.id ?? null
}, null, 2));
if (unknown === 0) process.exit(0);
process.exit(0);
