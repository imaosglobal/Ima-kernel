import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";

const source = await readFile("revenue/profitability.py", "utf8");
assert.match(source, /class ProfitabilityGuard/);
assert.match(source, /min_profit/);
assert.match(source, /min_margin/);

const run = spawnSync("python", ["-c", [
  "from decimal import Decimal",
  "from revenue.profitability import ProfitabilityGuard, ProfitabilityPolicy, TransactionEconomics",
  "g=ProfitabilityGuard(ProfitabilityPolicy(min_profit=Decimal('1.00'), min_margin=Decimal('0.10'), currency='USD'))",
  "a=g.evaluate(TransactionEconomics(price=Decimal('100'), payment_fee=Decimal('3'), partner_cost=Decimal('10')))",
  "assert a['approved'] is True and a['expected_profit']=='87.00'",
  "b=g.evaluate(TransactionEconomics(price=Decimal('10'), payment_fee=Decimal('3'), partner_cost=Decimal('8')))",
  "assert b['approved'] is False and b['expected_profit']=='-1.00'",
  "c=g.evaluate(TransactionEconomics(price=Decimal('10'), payment_fee=Decimal('1'), partner_cost=Decimal('8'), refund_reserve=Decimal('1')))",
  "assert c['approved'] is False",
  "print('PASS')"
].join(";")], { encoding: "utf8" });

assert.equal(run.status, 0, run.stderr || run.stdout);
console.log(run.stdout.trim());
