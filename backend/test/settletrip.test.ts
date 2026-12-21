import test from "node:test";
import assert from "node:assert/strict";
import { calculateSettlements } from "../src/settletrip/settletrip.js";

test("uses NetSettle heap settlement order", () => {
  const balances = [
    { uid: "debtor", bal: -40 },
    { uid: "creditor-a", bal: 30 },
    { uid: "creditor-b", bal: 10 }
  ];

  assert.deepEqual(calculateSettlements(balances), [
    { p: "debtor", r: "creditor-a", amt: 30, paid: false },
    { p: "debtor", r: "creditor-b", amt: 10, paid: false }
  ]);
});

test("handles two debtors and a creditor", () => {
  const balances = [
    { uid: "debtor-a", bal: -20 },
    { uid: "debtor-b", bal: -20 },
    { uid: "creditor", bal: 40 }
  ];

  assert.deepEqual(calculateSettlements(balances), [
    { p: "debtor-a", r: "creditor", amt: 20, paid: false },
    { p: "debtor-b", r: "creditor", amt: 20, paid: false }
  ]);
});
