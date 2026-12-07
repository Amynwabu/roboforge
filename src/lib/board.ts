import type { BoardFragment } from "@/components/evidence-board";
import { domains } from "@/content/academy";
import { getModule } from "@/content/curriculum";
import { demoRecoveredFragments, evidenceFragments } from "@/content/season-one";

/** Seeded demonstration board for public pages only. */
export function demoBoardFragments(): BoardFragment[] {
  const recovered = new Set<string>(demoRecoveredFragments);
  return evidenceFragments.map((f) => ({
    ...f,
    domainName: domains.find((d) => d.id === f.domain)!.name,
    moduleTitle: getModule(f.releasedBy)!.title,
    recovered: recovered.has(f.id),
  }));
}
