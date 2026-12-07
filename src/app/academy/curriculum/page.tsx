import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section, StatusNote } from "@/components/ui";
import { domains } from "@/content/academy";
import { modules } from "@/content/curriculum";
import { domainColor } from "@/lib/domain-style";

export const metadata: Metadata = {
  title: "Curriculum",
  description: "The six academic domains of RoboForgeLab and the core modules in each.",
};

export default function CurriculumPage() {
  return (
    <>
      <PageHeader
        eyebrow="Curriculum"
        title="Six academic domains."
        intro="All learning content, projects and achievements belong to one or more of these domains. Each domain grows from foundations in the Junior Academy to advanced topics in the Senior Academy."
      />
      <Section>
        <div className="mb-10 max-w-3xl">
          <StatusNote>
            Module titles are provisional while the curriculum is finalised and reviewed. Topic lists show the full scope
            each domain will cover over time.
          </StatusNote>
        </div>
        <div className="grid gap-8">
          {domains.map((d) => {
            const mods = modules.filter((m) => m.domain === d.id);
            return (
              <article
                key={d.id}
                id={d.slug}
                aria-labelledby={`${d.slug}-title`}
                className="card scroll-mt-24 grid gap-8 border-l-4 p-6 md:grid-cols-[1.1fr_1fr] md:p-8"
                style={{ borderLeftColor: domainColor[d.id] }}
              >
                <div>
                  <h2 id={`${d.slug}-title`} className="text-2xl font-bold">
                    {d.name}
                  </h2>
                  <p className="mt-2 text-muted">{d.summary}</p>
                  <h3 className="mt-6 mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-muted">Scope</h3>
                  <ul className="flex flex-wrap gap-2">
                    {d.topics.map((t) => (
                      <li key={t} className="rounded-full border border-line px-3 py-1 text-sm">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-muted">Core modules</h3>
                  <ul className="grid gap-2">
                    {mods.map((m) => (
                      <li key={m.id}>
                        <Link
                          href={`/courses/${m.slug}`}
                          className="flex items-center gap-3 rounded-lg border border-line bg-navy-800 px-4 py-3 hover:border-cyan"
                        >
                          <span className="font-heading text-sm text-muted">{String(m.number).padStart(2, "0")}</span>
                          <span className="font-medium">{m.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </Section>
    </>
  );
}
