import assert from "node:assert/strict";
import fs from "node:fs";

assert.ok(fs.existsSync("revenue/partner_engine.py"));
assert.ok(fs.existsSync("revenue/registry.json"));
assert.ok(fs.existsSync("revenue/schema.sql"));
assert.ok(fs.existsSync("revenue/runtime.py"));

const py = [
  "from decimal import Decimal",
  "from revenue.partner_engine import PartnerAgreement, PartnerRevenueEngine, RevenueEvent",
  "a=PartnerAgreement('p', True, transaction_share_bps=500)",
  "e=RevenueEvent('x','transaction_share','p','u',Decimal('100'),'ILS',True,True)",
  "assert PartnerRevenueEngine([a]).calculate(e) == Decimal('5.00')",
].join("; ");
const { execFileSync } = await import("node:child_process");
execFileSync("python", ["-c", py], { stdio: "inherit" });

console.log("PASS");
