"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import type { Level } from "@/domain/schemas";

export function LevelExplorer({ levels }: { levels: Level[] }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    let next: number | null = null;
    if (e.key === "ArrowRight") next = (i + 1) % levels.length;
    if (e.key === "ArrowLeft") next = (i - 1 + levels.length) % levels.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = levels.length - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div>
      <div role="tablist" aria-label="Progression levels" className="mb-6 flex flex-wrap gap-2">
        {levels.map((l, i) => (
          <button
            key={l.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`level-tab-${l.id}`}
            aria-selected={active === i}
            aria-controls={`level-panel-${l.id}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className="rounded-lg border border-line bg-navy-700 px-4 py-2 font-heading text-sm font-semibold text-muted hover:text-cloud aria-selected:border-cyan aria-selected:bg-cyan/10 aria-selected:text-cloud"
          >
            {l.number} · {l.name}
          </button>
        ))}
      </div>

      {levels.map((l, i) => (
        <div
          key={l.id}
          role="tabpanel"
          id={`level-panel-${l.id}`}
          aria-labelledby={`level-tab-${l.id}`}
          hidden={active !== i}
          className="card grid gap-8 p-6 md:grid-cols-2 md:p-8"
        >
          <div>
            <p className="font-heading text-sm font-semibold tracking-[0.14em] text-cyan">
              LEVEL {l.number} · {l.xpThreshold.toLocaleString("en-GB")} XP
            </p>
            <h3 className="mt-1 text-3xl font-bold">{l.name}</h3>
            <p className="mt-3 text-muted">{l.summary}</p>
            <div className="mt-6 rounded-lg border-l-4 border-purple bg-purple/10 p-4">
              <p className="font-heading text-xs font-semibold tracking-[0.14em] text-purple-200">MYSTERY HOOK</p>
              <p className="mt-1">{l.mysteryHook}</p>
            </div>
          </div>
          <div>
            <h4 className="mb-3 text-sm font-semibold uppercase tracking-[0.12em] text-muted">Unlocks</h4>
            <ul className="grid gap-2">
              {l.unlocks.map((u) => (
                <li key={u} className="rounded-lg border border-line bg-navy-800 px-4 py-3 text-sm">
                  {u}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}
