"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import type { CurriculumModule, Domain, DomainId } from "@/domain/schemas";
import { domainColor } from "@/lib/domain-style";

export function CourseExplorer({ modules, domains }: { modules: CurriculumModule[]; domains: Domain[] }) {
  const [filter, setFilter] = useState<DomainId | "all">("all");
  const [query, setQuery] = useState("");
  const searchId = useId();

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return modules.filter(
      (m) =>
        (filter === "all" || m.domain === filter) &&
        (!q || `${m.title} ${m.summary} ${m.clue}`.toLowerCase().includes(q)),
    );
  }, [modules, filter, query]);

  const domainName = (id: DomainId) => domains.find((d) => d.id === id)!.shortName;

  return (
    <div>
      <div role="group" aria-label="Filter by academic domain" className="mb-4 flex flex-wrap gap-2">
        {[{ id: "all" as const, name: "All domains" }, ...domains].map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={filter === d.id}
            onClick={() => setFilter(d.id)}
            className="rounded-full border border-line bg-navy-700 px-3.5 py-1.5 text-sm text-muted hover:text-cloud aria-pressed:border-cyan aria-pressed:text-cloud"
          >
            {d.name}
          </button>
        ))}
      </div>
      <label htmlFor={searchId} className="mb-1 block text-sm text-muted">
        Search modules
      </label>
      <input
        id={searchId}
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g. sensors, debugging, detection"
        className="mb-8 w-full max-w-sm rounded-lg border border-line bg-navy-700 px-4 py-2.5 text-cloud placeholder:text-subtle"
      />

      <p className="sr-only" aria-live="polite">
        {visible.length} {visible.length === 1 ? "module" : "modules"} shown
      </p>

      {visible.length === 0 ? (
        <p className="text-muted">No modules match that search. Try a different word or choose “All domains”.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((m) => (
            <li key={m.id} className="card flex flex-col p-5">
              <div className="mb-3 flex items-center justify-between">
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold text-navy"
                  style={{ background: domainColor[m.domain] }}
                >
                  {domainName(m.domain)}
                </span>
                <span className="font-heading text-xs text-muted">{String(m.number).padStart(2, "0")}</span>
              </div>
              <h3 className="text-lg font-semibold">
                <Link href={`/courses/${m.slug}`} className="hover:text-cyan">
                  {m.title}
                </Link>
              </h3>
              <p className="mt-1 flex-1 text-sm text-muted">{m.summary}</p>
              <p className="mt-4 border-t border-purple/25 pt-3 text-sm text-purple-200">
                <span className="sr-only">Investigation clue: </span>
                {m.clue}
              </p>
              {m.recoversFragment ? (
                <p className="mt-2 text-xs font-semibold text-gold">Releases a major evidence fragment</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
