import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";

assert.equal(fs.existsSync("revenue/partner_engine.py"), true);
assert.equal(fs.existsSync("revenue/registry.json"), true);
assert.equal(fs.existsSync("revenue/schema.sql"), true);

const result = execFileSync(
  "python3",
  ["-c", [
    "from decimal import Decimal",
    "from revenue.partner_engine import PartnerAgreement, PartnerRevenueEngine, RevenueEvent",
    "a=PartnerAgreement('demo', True, transaction_share_bps=500, referral_bps=100)",
    "e=PartnerRevenueEngine([a])",
    "event=RevenueEvent('evt1','transaction_share','demo','u1',Decimal('100.00'),'ILS',True,True)",
    "assert e.calculate(event) == Decimal('5.00')",
    "unverified=RevenueEvent('evt2','transaction_share','demo','u1',Decimal('100.00'),'ILS',False,True)",
    "assert e.calculate(unverified) == Decimal('0.00')",
    "print('partner revenue engine ok')",
  ].join(";")],
  { encoding: "utf8" }
);

assert.match(result, /partner revenue engine ok/);
console.log("partner_revenue_engine.test.mjs: PASS");
