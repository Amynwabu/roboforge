import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, DomainBadge, PageHeader, Section } from "@/components/ui";
import { domains, tracks } from "@/content/academy";
import { getModule, modules } from "@/content/curriculum";
import { builds } from "@/content/progression";
import { episodes, evidenceFragments } from "@/content/season-one";

export function generateStaticParams() {
  return modules.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/courses/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const m = getModule(slug);
  return m ? { title: m.title, description: m.summary } : {};
}

export default async function CoursePage({ params }: PageProps<"/courses/[slug]">) {
  const { slug } = await params;
  const m = getModule(slug);
  if (!m) notFound();

  const domain = domains.find((d) => d.id === m.domain)!;
  const prereqs = m.prerequisites.map((id) => getModule(id)!);
  const fragment = evidenceFragments.find((f) => f.id === m.recoversFragment);
  const unlocksEpisode = episodes.find((e) => e.unlock.modules.includes(m.id));
  const usedIn = builds.filter((b) => b.prerequisites.includes(m.id));
  const idx = modules.findIndex((x) => x.id === m.id);
  const prev = modules[idx - 1];
  const next = modules[idx + 1];

  return (
    <>
      <PageHeader eyebrow={`Module ${String(m.number).padStart(2, "0")} · ${domain.name}`} title={m.title} intro={m.summary}>
        <ButtonLink href="/book-taster">Book a Free Taster</ButtonLink>
        <ButtonLink href="/courses" variant="ghost">
          All modules
        </ButtonLink>
      </PageHeader>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-10">
            <section aria-labelledby="outcomes">
              <h2 id="outcomes" className="text-2xl font-bold">
                Learning outcomes
              </h2>
              <ul className="mt-4 grid gap-2">
                {m.learningOutcomes.map((o) => (
                  <li key={o} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-cyan" />
                    {o}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="variants">
              <h2 id="variants" className="text-2xl font-bold">
                Junior and Senior versions
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {tracks.map((t) => (
                  <div key={t.id} className="card p-5">
                    <p className="font-heading text-sm font-semibold tracking-[0.12em] text-gold">
                      {t.name.toUpperCase()} · {t.ageMin}–{t.ageMax}
                    </p>
                    <p className="mt-2">{m.variants[t.id]}</p>
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="prereqs">
              <h2 id="prereqs" className="text-2xl font-bold">
                Before this module
              </h2>
              {prereqs.length === 0 ? (
                <p className="mt-3 text-muted">No prior modules needed — this is a starting point.</p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {prereqs.map((p) => (
                    <li key={p.id}>
                      <Link href={`/courses/${p.slug}`} className="inline-block rounded-full border border-line px-3 py-1 text-sm hover:border-cyan">
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="grid content-start gap-4" aria-label="Module details">
            <div className="card p-5">
              <DomainBadge domain={m.domain} />
              <p className="mt-3 text-sm text-muted">Status</p>
              <p className="font-medium">Provisional — in curriculum development</p>
            </div>
            <div className="card border-purple/35 bg-purple/10 p-5">
              <p className="font-heading text-xs font-semibold tracking-[0.14em] text-purple-200">INVESTIGATION CLUE</p>
              <p className="mt-2">{m.clue}</p>
              {fragment ? (
                <p className="mt-3 text-sm font-semibold text-gold">Releases evidence: {fragment.title}</p>
              ) : null}
              {unlocksEpisode ? (
                <p className="mt-2 text-sm">
                  Unlocks Episode {unlocksEpisode.number}: <em>{unlocksEpisode.title}</em>
                </p>
              ) : null}
            </div>
            {usedIn.length > 0 ? (
              <div className="card p-5">
                <p className="text-sm text-muted">Prepares learners for</p>
                <ul className="mt-2 grid gap-1">
                  {usedIn.map((b) => (
                    <li key={b.slug}>
                      <Link href={`/projects/${b.slug}`} className="font-medium text-cyan hover:underline">
                        {b.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </aside>
        </div>

        <nav aria-label="Module navigation" className="mt-14 flex justify-between gap-4 border-t border-line pt-6 text-sm">
          {prev ? (
            <Link href={`/courses/${prev.slug}`} className="hover:text-cyan">
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/courses/${next.slug}`} className="text-right hover:text-cyan">
              {next.title} →
            </Link>
          ) : null}
        </nav>
      </Section>
    </>
  );
}
