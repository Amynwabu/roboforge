import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceBoard } from "@/components/evidence-board";
import { ButtonLink, PageHeader, Section, SectionHeading } from "@/components/ui";
import { getModule } from "@/content/curriculum";
import { builds, houses, levels } from "@/content/progression";
import { episodes, seasonOne } from "@/content/season-one";
import { demoBoardFragments } from "@/lib/board";

export const metadata: Metadata = {
  title: "The Forge Protocol",
  description: "Season 1 of the RoboForgeLab adventure: investigate why FORGE-01 stopped working by learning, experimenting and building.",
};

function unlockText(e: (typeof episodes)[number]) {
  if (e.isFinale) {
    const lvl = levels.find((l) => l.id === e.unlock.minLevel)!;
    return `Level ${lvl.number} (${lvl.name}), all six evidence fragments, the ${builds.find((b) => b.slug === e.unlock.builds[0])!.title} build and integrated competencies`;
  }
  if (e.unlock.modules.length === 0) return "Available from the start of the season";
  return `Complete ${e.unlock.modules.map((id) => getModule(id)!.title).join(", ")}`;
}

export default function AdventurePage() {
  return (
    <>
      <PageHeader
        eyebrow={`Season ${seasonOne.number}`}
        title={seasonOne.title}
        intro={seasonOne.premise}
      >
        <ButtonLink href="/book-taster">Book a Free Taster</ButtonLink>
      </PageHeader>

      <Section tone="story" labelledBy="board-title">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <SectionHeading
            id="board-title"
            eyebrow="The Evidence Board"
            eyebrowClass="!text-purple-200"
            title="Six fragments. Six domains."
            intro="Each major fragment of FORGE-01's records is recovered by demonstrating the learning in one matching module — robotics, programming, AI, machine learning, computer vision, and research. Story content is never released by guessing."
          />
          <EvidenceBoard caseId={seasonOne.caseId} title={seasonOne.title} fragments={demoBoardFragments()} />
        </div>
      </Section>

      <Section labelledBy="episodes-title">
        <SectionHeading
          id="episodes-title"
          eyebrow="Episodic drama"
          title="Six episodes"
          intro="Each episode introduces or reinforces a learning objective. Transcripts and captions will always be provided, and learning never depends on watching."
        />
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {episodes.map((e) => (
            <li key={e.slug} className={`card overflow-hidden ${e.isFinale ? "border-gold/45" : ""}`}>
              <div
                className={`border-b border-line p-5 ${e.isFinale ? "bg-[linear-gradient(140deg,rgba(245,158,11,0.28),var(--color-navy-700))]" : "bg-[linear-gradient(140deg,rgba(139,92,246,0.32),var(--color-navy-700))]"}`}
              >
                <p className={`font-heading text-xs font-semibold tracking-[0.14em] ${e.isFinale ? "text-gold" : "text-purple-200"}`}>
                  {e.isFinale ? "SEASON FINALE" : `EPISODE ${e.number}`}
                </p>
                <h3 className="mt-1 text-xl font-semibold">{e.title}</h3>
              </div>
              <div className="p-5 text-sm">
                <p className="text-cloud/90">{e.synopsis}</p>
                <p className="mt-3 text-muted">
                  <span className="font-semibold text-cloud">Learning focus: </span>
                  {e.learningObjective}
                </p>
                <p className="mt-3 text-muted">
                  <span className="font-semibold text-cloud">Unlock: </span>
                  {unlockText(e)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section tone="alt" labelledBy="houses-title">
        <SectionHeading
          id="houses-title"
          eyebrow="Houses · from Level 2"
          title="Four houses. Every domain. One team."
          intro="Optional, instructor-managed team challenges that reward collaboration, creativity, technical understanding, reliability and documentation. Individual results are never ranked publicly."
        />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {houses.map((h, i) => (
            <li key={h.slug} className="card p-6 text-center">
              <span
                aria-hidden="true"
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl font-heading text-2xl font-bold text-navy"
                style={{ background: ["var(--color-cyan)", "var(--color-purple)", "var(--color-gold)", "var(--color-domain-research)"][i] }}
              >
                {h.monogram}
              </span>
              <h3 className="mt-4 text-lg font-semibold">{h.name}</h3>
              <p className="text-sm text-muted">{h.strengths}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="more-title">
        <h2 id="more-title" className="text-2xl font-bold">
          The story follows the learning
        </h2>
        <p className="mt-3 max-w-2xl text-muted">
          Every one of the 16 core modules carries a unique supporting clue, and every level brings a new mystery hook.
        </p>
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
          <Link href="/courses" className="font-semibold text-cyan hover:underline">
            See the clues in each module →
          </Link>
          <Link href="/#progression-title" className="font-semibold text-cyan hover:underline">
            See the six levels →
          </Link>
        </div>
      </Section>
    </>
  );
}
