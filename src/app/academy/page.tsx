import type { Metadata } from "next";
import Link from "next/link";
import { Domains, Tracks, WeeklyCycle } from "@/components/home-sections";
import { ButtonLink, PageHeader, Section, SectionHeading } from "@/components/ui";
import { terms } from "@/content/academy";

export const metadata: Metadata = {
  title: "The Academy",
  description: "How RoboForgeLab teaches: weekly live classes, two academies, six academic domains and a 36-week teaching year.",
};

export default function AcademyPage() {
  return (
    <>
      <PageHeader
        eyebrow="The Academy"
        title="An instructor-led engineering academy."
        intro="RoboForgeLab is built around live teaching. Every week, small cohorts meet an instructor, learn a real technical idea and put it to work in a lab, a project and an investigation."
      >
        <ButtonLink href="/book-taster">Book a Free Taster</ButtonLink>
        <ButtonLink href="/academy/curriculum" variant="ghost">
          See the curriculum
        </ButtonLink>
      </PageHeader>
      <WeeklyCycle />
      <Tracks />
      <Section labelledBy="year-title">
        <SectionHeading
          id="year-title"
          eyebrow="The teaching year"
          title="Three terms, 36 weeks."
          intro="Our proposed academic year is divided into three 12-week terms, each with its own focus. Holidays and rescheduled classes are planned into the calendar."
        />
        <ol className="grid gap-4 md:grid-cols-3">
          {terms.map((t) => (
            <li key={t.number} className="card p-6">
              <p className="font-heading text-sm font-semibold tracking-[0.12em] text-cyan">TERM {t.number}</p>
              <h3 className="mt-1 text-xl font-semibold">{t.title}</h3>
              <p className="mt-2 text-sm text-muted">{t.weeks} weeks</p>
            </li>
          ))}
        </ol>
      </Section>
      <Domains />
      <Section tone="alt" labelledBy="next-title">
        <h2 id="next-title" className="text-2xl font-bold">
          Where next?
        </h2>
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2">
          <li>
            <Link href="/courses" className="font-semibold text-cyan hover:underline">
              Browse the 16 core modules →
            </Link>
          </li>
          <li>
            <Link href="/projects" className="font-semibold text-cyan hover:underline">
              See the engineering projects →
            </Link>
          </li>
        </ul>
      </Section>
    </>
  );
}
