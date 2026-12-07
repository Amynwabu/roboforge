import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, DomainBadge, PageHeader, Section } from "@/components/ui";
import { getModule } from "@/content/curriculum";
import { builds, getBuild } from "@/content/progression";

export function generateStaticParams() {
  return builds.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const b = getBuild(slug);
  return b ? { title: b.title, description: b.brief } : {};
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 grid gap-2">
      {items.map((x) => (
        <li key={x} className="flex gap-3">
          <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-sm bg-cyan" />
          {x}
        </li>
      ))}
    </ul>
  );
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const b = getBuild(slug);
  if (!b) notFound();
  const next = builds.find((x) => x.order === b.order + 1);

  return (
    <>
      <PageHeader eyebrow={`Build ${b.order}${b.order === 4 ? " · Capstone" : ""}`} title={b.title} intro={b.brief}>
        <ButtonLink href="/book-taster">Book a Free Taster</ButtonLink>
        <ButtonLink href="/projects" variant="ghost">
          All projects
        </ButtonLink>
      </PageHeader>
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div className="grid gap-10">
            <section aria-labelledby="objectives">
              <h2 id="objectives" className="text-2xl font-bold">Learning objectives</h2>
              <List items={b.learningObjectives} />
            </section>
            <section aria-labelledby="milestones">
              <h2 id="milestones" className="text-2xl font-bold">Milestones</h2>
              <ol className="mt-4 grid gap-3">
                {b.milestones.map((m, i) => (
                  <li key={m} className="card flex items-center gap-4 p-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan/15 font-heading font-bold text-cyan">
                      {i + 1}
                    </span>
                    {m}
                  </li>
                ))}
              </ol>
            </section>
            <section aria-labelledby="equipment">
              <h2 id="equipment" className="text-2xl font-bold">Equipment</h2>
              <List items={b.equipment} />
              <p className="mt-4 rounded-lg border border-line bg-navy-800 p-4">
                <strong>No kit? </strong>
                {b.simulationAlternative}
              </p>
            </section>
            <section aria-labelledby="safety">
              <h2 id="safety" className="text-2xl font-bold">Safety</h2>
              <List items={b.safety} />
            </section>
          </div>
          <aside className="grid content-start gap-4" aria-label="Project details">
            <div className="card p-5">
              <p className="text-sm text-muted">Focus</p>
              <p className="font-medium">{b.focus}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {b.domains.map((d) => (
                  <DomainBadge key={d} domain={d} />
                ))}
              </div>
            </div>
            <div className="card border-purple/35 bg-purple/10 p-5">
              <p className="font-heading text-xs font-semibold tracking-[0.14em] text-purple-200">INVESTIGATION OUTCOME</p>
              <p className="mt-2">{b.narrativeOutcome}</p>
            </div>
            <div className="card p-5">
              <p className="text-sm text-muted">Recommended modules first</p>
              <ul className="mt-2 grid gap-1">
                {b.prerequisites.map((id) => {
                  const m = getModule(id)!;
                  return (
                    <li key={id}>
                      <Link href={`/courses/${m.slug}`} className="text-cyan hover:underline">
                        {m.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
            <p className="text-xs text-muted">
              Equipment lists are proposals while kits are selected. Physical activities are low-voltage and supervised.
            </p>
          </aside>
        </div>
        {next ? (
          <p className="mt-14 border-t border-line pt-6 text-sm">
            Next build:{" "}
            <Link href={`/projects/${next.slug}`} className="font-semibold text-cyan hover:underline">
              {next.title} →
            </Link>
          </p>
        ) : null}
      </Section>
    </>
  );
}
