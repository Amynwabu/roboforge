import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section, SectionHeading, StatusNote } from "@/components/ui";
import { tracks } from "@/content/academy";

export const metadata: Metadata = {
  title: "Book a Free Taster",
  description: "What happens in a RoboForgeLab free taster class, and how booking will work.",
};

const steps = [
  "Choose Junior (7–12) or Senior (13–18) Academy",
  "Give a few details — only what we need to book",
  "Pick an available taster session",
  "Join a live introductory class with an instructor",
  "Receive a recommended starting point for your child",
];

export default function BookTasterPage() {
  return (
    <>
      <PageHeader
        eyebrow="Free taster class"
        title="Try a live class, free."
        intro="A taster is a real, live introductory session with an instructor. Your child tries a hands-on activity, opens their first case file, and you get a recommendation for where they should start."
      />
      <Section>
        <div className="mb-10 max-w-3xl">
          <StatusNote>
            Taster booking is not open yet. Online booking will open alongside the first cohorts, once safeguarding and
            privacy review is complete.
          </StatusNote>
        </div>
        <SectionHeading id="how-title" eyebrow="How it will work" title="Five simple steps" />
        <ol className="grid max-w-3xl gap-3">
          {steps.map((s, i) => (
            <li key={s} className="card flex items-center gap-4 p-4">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan/15 font-heading font-bold text-cyan">
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {tracks.map((t) => (
            <Link key={t.id} href={`/academy/${t.slug}`} className="card block p-6 hover:border-cyan">
              <span className="font-heading text-sm font-semibold tracking-[0.12em] text-gold">
                AGES {t.ageMin}–{t.ageMax}
              </span>
              <span className="mt-1 block text-xl font-semibold">{t.name}</span>
              <span className="mt-2 block text-sm text-muted">
                {t.sessionMinutes}-minute weekly sessions · {t.cohortMin}–{t.cohortMax} learners
              </span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
