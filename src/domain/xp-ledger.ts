import type { XpEventType, XpRuleSet } from "./schemas";

/**
 * Append-only XP ledger logic (skill §12).
 *
 * These are pure functions. In production they run inside a server-side,
 * transactional operation backed by PostgreSQL with a unique constraint on
 * the idempotency key. Clients never submit award amounts: the amount is
 * always derived here from the versioned rule set.
 */

export type VerificationStatus = "automated" | "instructor_verified";

export interface XpAwardRequest {
  learnerId: string;
  eventType: XpEventType;
  /** The entity that earned the award, e.g. "module:mod-05" or "build:scout-rover". */
  sourceEntity: string;
  verification: VerificationStatus;
  /** Stable key for this achievement, so retries never double-award. */
  idempotencyKey: string;
  actorId: string;
  at: Date;
}

export interface XpTransaction {
  id: string;
  learnerId: string;
  kind: "award" | "correction";
  eventType: XpEventType;
  sourceEntity: string;
  amount: number;
  awardedAt: string;
  verification: VerificationStatus;
  ruleVersion: string;
  idempotencyKey: string;
  /** For corrections: the transaction being compensated. */
  correctsTransactionId?: string;
  audit: { actorId: string; reason?: string };
}

export type AwardResult =
  | { status: "awarded"; transaction: XpTransaction; ledger: readonly XpTransaction[] }
  | { status: "duplicate"; existing: XpTransaction; ledger: readonly XpTransaction[] };

export function idempotencyKeyFor(learnerId: string, eventType: XpEventType, sourceEntity: string): string {
  return `${learnerId}:${eventType}:${sourceEntity}`;
}

export function awardXp(
  ledger: readonly XpTransaction[],
  req: XpAwardRequest,
  rules: XpRuleSet,
  newId: () => string,
): AwardResult {
  const existing = ledger.find((t) => t.idempotencyKey === req.idempotencyKey);
  if (existing) return { status: "duplicate", existing, ledger };

  const transaction: XpTransaction = {
    id: newId(),
    learnerId: req.learnerId,
    kind: "award",
    eventType: req.eventType,
    sourceEntity: req.sourceEntity,
    amount: rules.awards[req.eventType],
    awardedAt: req.at.toISOString(),
    verification: req.verification,
    ruleVersion: rules.version,
    idempotencyKey: req.idempotencyKey,
    audit: { actorId: req.actorId },
  };
  return { status: "awarded", transaction, ledger: [...ledger, transaction] };
}

/**
 * Authorised correction via a compensating transaction. History is never
 * overwritten; the original award stays in the ledger.
 */
export function correctAward(
  ledger: readonly XpTransaction[],
  transactionId: string,
  correction: { actorId: string; reason: string; at: Date },
  newId: () => string,
): readonly XpTransaction[] {
  const original = ledger.find((t) => t.id === transactionId && t.kind === "award");
  if (!original) throw new Error(`No award transaction ${transactionId}`);
  if (ledger.some((t) => t.correctsTransactionId === transactionId)) {
    throw new Error(`Transaction ${transactionId} has already been corrected`);
  }
  if (!correction.reason.trim()) throw new Error("A correction needs a reason");

  const tx: XpTransaction = {
    ...original,
    id: newId(),
    kind: "correction",
    amount: -original.amount,
    awardedAt: correction.at.toISOString(),
    idempotencyKey: `correction:${original.id}`,
    correctsTransactionId: original.id,
    audit: { actorId: correction.actorId, reason: correction.reason },
  };
  return [...ledger, tx];
}

export function ledgerTotal(ledger: readonly XpTransaction[], learnerId: string): number {
  return ledger.filter((t) => t.learnerId === learnerId).reduce((sum, t) => sum + t.amount, 0);
}
