import type { Metadata } from "next";
import { Faq, ParentConfidence } from "@/components/home-sections";
import { ButtonLink, PageHeader, Section, SectionHeading } from "@/components/ui";
import { xpRules } from "@/content/progression";

export const metadata: Metadata = {
  title: "For parents",
  description: "Safeguarding, progress reporting and how gamification works at RoboForgeLab.",
};

export default function ParentsPage() {
  return (
    <>
      <PageHeader
        eyebrow="For parents"
        title="Real learning you can see."
        intro="RoboForgeLab is an instructor-led academy first. The story and game elements exist to reward real learning — never to keep children on screens."
      >
        <ButtonLink href="/book-taster">Book a Free Taster</ButtonLink>
      </PageHeader>
      <ParentConfidence />
      <Section tone="alt" labelledBy="xp-title">
        <SectionHeading
          id="xp-title"
          eyebrow="How XP works"
          title="Rewards for achievement, not attention."
          intro="XP is only awarded on our servers for verified achievements, recorded in an auditable ledger, and never for time spent, streaks or purchases."
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(xpRules.awards).map(([k, v]) => (
            <li key={k} className="card flex items-center gap-4 p-5">
              <span className="min-w-16 font-heading text-2xl font-bold text-gold">+{v}</span>
              <span>{xpRules.labels[k as keyof typeof xpRules.labels]}</span>
            </li>
          ))}
        </ul>
      </Section>
      <Faq />
    </>
  );
}
