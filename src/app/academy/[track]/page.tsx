import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, DomainBadge, PageHeader, Section, SectionHeading } from "@/components/ui";
import { tracks } from "@/content/academy";
import { modules } from "@/content/curriculum";
import { builds } from "@/content/progression";

export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

function getTrack(slug: string) {
  return tracks.find((t) => t.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/academy/[track]">): Promise<Metadata> {
  const { track } = await params;
  const t = getTrack(track);
  if (!t) return {};
  return {
    title: t.name,
    description: `${t.name} for ages ${t.ageMin}–${t.ageMax}: ${t.approach}`,
  };
}

export default async function TrackPage({ params }: PageProps<"/academy/[track]">) {
  const { track } = await params;
  const t = getTrack(track);
  if (!t) notFound();

  const other = tracks.find((x) => x.id !== t.id)!;

  return (
    <>
      <PageHeader eyebrow={`Ages ${t.ageMin}–${t.ageMax}`} title={t.name} intro={t.approach}>
        <ButtonLink href="/book-taster">Book a Free Taster</ButtonLink>
        <ButtonLink href={`/academy/${other.slug}`} variant="ghost">
          Compare: {other.name}
        </ButtonLink>
      </PageHeader>

      <Section labelledBy="format-title">
        <SectionHeading id="format-title" eyebrow="Format" title="How classes run" />
        <dl className="grid gap-4 sm:grid-cols-3">
          {[
            ["Weekly live session", `${t.sessionMinutes} minutes`],
            ["Cohort size", `${t.cohortMin}–${t.cohortMax} learners`],
            ["Teaching year", "36 weeks across three terms"],
          ].map(([k, v]) => (
            <div key={k} className="card p-6">
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="mt-1 font-heading text-xl font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-sm text-muted">
          These are planned starting values. Placement considers demonstrated competency, educational needs and
          instructor recommendation, not age alone.
        </p>
      </Section>

      <Section tone="alt" labelledBy="learn-title">
        <SectionHeading id="learn-title" eyebrow="What learners get" title={`Inside the ${t.name}`} />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t.provides.map((p) => (
            <li key={p} className="card flex items-center gap-3 p-4">
              <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-sm bg-cyan" />
              {p}
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="examples-title">
        <SectionHeading
          id="examples-title"
          eyebrow="Example modules"
          title="The same modules, taught for this stage."
          intro="Every core module has a Junior and a Senior version. Here is how a few of them look in this academy."
        />
        <ul className="grid gap-4 md:grid-cols-2">
          {modules.filter((m) => [1, 6, 12, 15].includes(m.number)).map((m) => (
            <li key={m.id} className="card p-6">
              <DomainBadge domain={m.domain} />
              <h3 className="mt-3 text-lg font-semibold">
                <Link href={`/courses/${m.slug}`} className="hover:text-cyan">
                  {m.title}
                </Link>
              </h3>
              <p className="mt-2 text-muted">{m.variants[t.id]}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="alt" labelledBy="projects-title">
        <SectionHeading id="projects-title" eyebrow="Projects" title="Engineering builds" />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {builds.map((b) => (
            <li key={b.slug}>
              <Link href={`/projects/${b.slug}`} className="card block p-5 hover:border-cyan">
                <span className="block font-semibold">{b.title}</span>
                <span className="mt-1 block text-sm text-muted">{b.focus}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
