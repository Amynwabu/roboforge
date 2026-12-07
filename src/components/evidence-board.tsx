"use client";

import { useState } from "react";
import type { DomainId, EvidenceFragment } from "@/domain/schemas";
import { domainColor } from "@/lib/domain-style";

export interface BoardFragment extends EvidenceFragment {
  domainName: string;
  moduleTitle: string;
  recovered: boolean;
}

/**
 * Public demonstration of the Evidence Board (skill §15) using the seeded
 * demo state. Real learner boards will render server-verified progress only.
 */
export function EvidenceBoard({ caseId, title, fragments }: { caseId: string; title: string; fragments: BoardFragment[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const found = fragments.filter((f) => f.recovered).length;
  const active = fragments.find((f) => f.id === selected);

  return (
    <div className="card border-purple/35 p-6">
      <div className="flex items-baseline justify-between gap-4 font-heading text-xs font-semibold tracking-[0.14em]">
        <span className="text-purple-200">CASE {caseId}</span>
        <span className="text-muted">DEMONSTRATION</span>
      </div>
      <h3 className="mt-1 mb-4 text-xl font-semibold">Evidence Board — {title}</h3>

      <div
        role="progressbar"
        aria-label="Evidence fragments recovered"
        aria-valuemin={0}
        aria-valuemax={fragments.length}
        aria-valuenow={found}
        className="h-2 overflow-hidden rounded-full bg-navy"
      >
        <div
          className="h-full bg-[linear-gradient(90deg,var(--color-purple),var(--color-cyan))]"
          style={{ width: `${(found / fragments.length) * 100}%` }}
        />
      </div>
      <p className="mt-2 mb-4 text-sm text-muted">
        {found} of {fragments.length} evidence fragments recovered
      </p>

      <ul className="grid gap-2">
        {fragments.map((f) => (
          <li key={f.id}>
            <button
              type="button"
              aria-pressed={selected === f.id}
              onClick={() => setSelected(f.id)}
              className={`flex w-full items-center gap-3 rounded-lg border bg-navy-800 px-3 py-3 text-left text-sm hover:border-purple aria-pressed:border-purple ${f.recovered ? "border-line" : "border-line/70"}`}
            >
              <span
                aria-hidden="true"
                className="h-8 w-1 shrink-0 rounded-full"
                style={{ background: domainColor[f.domain as DomainId], opacity: f.recovered ? 1 : 0.35 }}
              />
              <span className="flex-1">
                <span className={`block font-medium ${f.recovered ? "" : "text-muted"}`}>{f.title}</span>
                <span className="block text-xs text-muted">{f.domainName}</span>
              </span>
              <span
                className={`rounded-full px-2 py-0.5 font-heading text-[0.7rem] font-semibold tracking-wider ${f.recovered ? "bg-cyan/15 text-cyan" : "bg-muted/15 text-muted"}`}
              >
                {f.recovered ? "RECOVERED" : "LOCKED"}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div aria-live="polite" className="mt-4 min-h-20 rounded-lg border border-purple/30 bg-purple/10 p-4 text-sm">
        {active ? (
          active.recovered ? (
            <>
              <p className="font-heading font-semibold">{active.title}</p>
              <p className="mt-1 text-cloud/90">{active.revealSummary}</p>
              <p className="mt-2 text-xs text-muted">Recovered through: {active.moduleTitle}</p>
            </>
          ) : (
            <>
              <p className="font-heading font-semibold">{active.title} — locked</p>
              <p className="mt-1 text-cloud/90">
                Complete <strong>{active.moduleTitle}</strong> and demonstrate the learning outcome to recover this fragment.
              </p>
            </>
          )
        ) : (
          <p className="text-muted">Select a fragment to see what it reveals, or what it takes to recover it.</p>
        )}
      </div>
      <p className="mt-3 text-xs text-muted">
        Demonstration state only. Real learner accounts start with their own verified progress.
      </p>
    </div>
  );
}
