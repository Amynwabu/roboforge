import { describe, expect, it } from "vitest";
import { xpRules } from "@/content/progression";
import { awardXp, correctAward, idempotencyKeyFor, ledgerTotal, type XpAwardRequest } from "./xp-ledger";

function ids() {
  let n = 0;
  return () => `tx-${++n}`;
}

const at = new Date("2026-12-07T10:00:00Z");

function req(overrides: Partial<XpAwardRequest> = {}): XpAwardRequest {
  const learnerId = overrides.learnerId ?? "learner-1";
  return {
    learnerId,
    eventType: "class_completed",
    sourceEntity: "module:mod-01",
    verification: "automated",
    idempotencyKey: idempotencyKeyFor(learnerId, overrides.eventType ?? "class_completed", overrides.sourceEntity ?? "module:mod-01"),
    actorId: "system",
    at,
    ...overrides,
  };
}

describe("XP ledger", () => {
  it("derives the amount from the versioned rule set and records the audit fields", () => {
    const r = awardXp([], req(), xpRules, ids());
    expect(r.status).toBe("awarded");
    if (r.status !== "awarded") return;
    expect(r.transaction).toMatchObject({
      id: "tx-1",
      amount: 100,
      ruleVersion: "1.0.0",
      verification: "automated",
      kind: "award",
      audit: { actorId: "system" },
    });
  });

  it("awards a verified achievement exactly once", () => {
    const newId = ids();
    const first = awardXp([], req(), xpRules, newId);
    const second = awardXp(first.ledger, req(), xpRules, newId);
    expect(second.status).toBe("duplicate");
    expect(second.ledger).toHaveLength(1);
    expect(ledgerTotal(second.ledger, "learner-1")).toBe(100);
  });

  it("keeps learners' totals separate", () => {
    const newId = ids();
    let ledger = awardXp([], req(), xpRules, newId).ledger;
    ledger = awardXp(ledger, req({ learnerId: "learner-2", eventType: "robot_build_completed", sourceEntity: "build:scout-rover" }), xpRules, newId).ledger;
    expect(ledgerTotal(ledger, "learner-1")).toBe(100);
    expect(ledgerTotal(ledger, "learner-2")).toBe(350);
  });

  it("corrects with a compensating transaction and never rewrites history", () => {
    const newId = ids();
    const awarded = awardXp([], req(), xpRules, newId);
    const corrected = correctAward(awarded.ledger, "tx-1", { actorId: "admin-1", reason: "Awarded to wrong learner", at }, newId);
    expect(corrected).toHaveLength(2);
    expect(corrected[0]).toEqual(awarded.ledger[0]);
    expect(corrected[1]).toMatchObject({ kind: "correction", amount: -100, correctsTransactionId: "tx-1" });
    expect(ledgerTotal(corrected, "learner-1")).toBe(0);
  });

  it("refuses double corrections and corrections without a reason", () => {
    const newId = ids();
    const ledger = awardXp([], req(), xpRules, newId).ledger;
    expect(() => correctAward(ledger, "tx-1", { actorId: "a", reason: "  ", at }, newId)).toThrow();
    const once = correctAward(ledger, "tx-1", { actorId: "a", reason: "error", at }, newId);
    expect(() => correctAward(once, "tx-1", { actorId: "a", reason: "again", at }, newId)).toThrow();
  });
});
