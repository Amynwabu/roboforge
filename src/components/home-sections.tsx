import Link from "next/link";
import { domains, learningCycle, tracks } from "@/content/academy";
import { builds, levels } from "@/content/progression";
import { seasonOne } from "@/content/season-one";
import { demoBoardFragments } from "@/lib/board";
import { domainColor, domainIcon } from "@/lib/domain-style";
import { EvidenceBoard } from "./evidence-board";
import { LevelExplorer } from "./level-explorer";
import { ButtonLink, DomainBadge, Section, SectionHeading } from "./ui";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_30%,rgba(34,211,238,0.12),transparent_70%),radial-gradient(40%_40%_at_85%_10%,rgba(139,92,246,0.14),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 [background-image:linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(70%_60%_at_50%_35%,#000,transparent)]"
      />
      <div className="container-page relative py-24 text-center md:py-32">
        <p className="mb-6 inline-block rounded-full border border-cyan/35 bg-cyan/10 px-4 py-1.5 font-heading text-xs font-semibold tracking-[0.18em] text-cyan">
          LEARN · BUILD · INVESTIGATE · INNOVATE
        </p>
        <h1 id="hero-title" className="mx-auto max-w-4xl text-5xl font-bold md:text-7xl">
          Big ideas. <span className="text-cyan">Real inventions.</span>{" "}
          <span className="text-purple">Extraordinary futures.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted md:text-xl">
          Discover robotics, artificial intelligence and programming through weekly live classes, exciting engineering
          missions and immersive scientific adventures.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/book-taster">Book a Free Taster</ButtonLink>
          <ButtonLink href="/academy" variant="ghost">
            Explore the Academy
          </ButtonLink>
        </div>
        <dl className="mx-auto mt-16 grid max-w-3xl grid-cols-2 gap-6 sm:grid-cols-4">
          {[
            ["6", "academic domains"],
            ["16", "core modules"],
            ["4", "flagship builds"],
            ["7–18", "ages, two academies"],
          ].map(([n, l]) => (
            <div key={l}>
              <dt className="sr-only">{l}</dt>
              <dd>
                <span className="block font-heading text-3xl font-bold">{n}</span>
                <span className="block text-sm text-muted">{l}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

const valueProps = [
  ["Weekly live teaching", "Small instructor-led cohorts meet every week — not a library of videos to watch alone."],
  ["Real engineering projects", "Learners build working rovers, arms and vision systems, with a simulation option for every build."],
  ["Interactive laboratories", "Virtual labs and simulations let learners experiment safely between classes."],
  ["Structured competency development", "Progress is measured by what learners can demonstrate, not by time on screen."],
  ["Personalised support", "Instructor feedback every week, with learning matched to each learner's track and pace."],
  ["A story that rewards learning", "Clues in The Forge Protocol are released only when learning has been demonstrated."],
];

export function ValueProposition() {
  return (
    <Section tone="alt" labelledBy="value-title">
      <SectionHeading
        id="value-title"
        eyebrow="Learning by inventing"
        title="A real engineering academy, supported by a gamified world."
        intro="Children develop real technical competencies by attending live classes, solving scientific mysteries, building intelligent systems and creating original inventions."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {valueProps.map(([t, d]) => (
          <li key={t} className="card p-6">
            <h3 className="text-lg font-semibold">{t}</h3>
            <p className="mt-2 text-sm text-muted">{d}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Domains() {
  return (
    <Section labelledBy="domains-title">
      <SectionHeading
        id="domains-title"
        eyebrow="Six academic domains"
        title="Everything we teach maps to six disciplines."
        intro="Every class, project and achievement belongs to at least one domain, so learners — and parents — can see how skills build up."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {domains.map((d) => (
          <li key={d.id} className="card relative overflow-hidden p-6">
            <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1" style={{ background: domainColor[d.id] }} />
            <span aria-hidden="true" className="text-2xl" style={{ color: domainColor[d.id] }}>
              {domainIcon[d.id]}
            </span>
            <h3 className="mt-3 text-lg font-semibold">
              <Link href={`/academy/curriculum#${d.slug}`} className="after:absolute after:inset-0 hover:text-cyan">
                {d.name}
              </Link>
            </h3>
            <p className="mt-2 text-sm text-muted">{d.summary}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Tracks() {
  return (
    <Section tone="alt" labelledBy="tracks-title">
      <SectionHeading
        id="tracks-title"
        eyebrow="Two academies"
        title="One adventure. Two levels of challenge."
        intro="Junior and Senior learners follow the same story. Their lessons, assessments and engineering challenges are differentiated for each stage."
      />
      <div className="grid gap-6 md:grid-cols-2">
        {tracks.map((t) => (
          <article key={t.id} className="card flex flex-col p-8">
            <p className="font-heading text-sm font-semibold tracking-[0.12em] text-gold">
              AGES {t.ageMin}–{t.ageMax}
            </p>
            <h3 className="mt-1 text-2xl font-bold">{t.name}</h3>
            <p className="mt-3 text-muted">{t.approach}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-navy-800 p-3">
                <dt className="text-muted">Weekly live session</dt>
                <dd className="font-semibold">{t.sessionMinutes} minutes</dd>
              </div>
              <div className="rounded-lg bg-navy-800 p-3">
                <dt className="text-muted">Cohort size</dt>
                <dd className="font-semibold">
                  {t.cohortMin}–{t.cohortMax} learners
                </dd>
              </div>
            </dl>
            <ul className="mt-5 grid flex-1 gap-1.5 text-sm sm:grid-cols-2">
              {t.provides.slice(0, 6).map((p) => (
                <li key={p} className="flex gap-2">
                  <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-sm bg-cyan" />
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Link href={`/academy/${t.slug}`} className="font-semibold text-cyan hover:underline">
                About the {t.name} <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        Session lengths and cohort sizes are our planned starting configuration. Placement considers demonstrated
        competency and instructor recommendation, not age alone.
      </p>
    </Section>
  );
}

export function WeeklyCycle() {
  return (
    <Section labelledBy="cycle-title">
      <SectionHeading
        id="cycle-title"
        eyebrow="How weekly learning works"
        title="Every week follows the same engineering cycle."
      />
      <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {learningCycle.map((s) => (
          <li key={s.order} className="card p-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan/15 font-heading font-bold text-cyan">
              {s.order}
            </span>
            <h3 className="mt-3 font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm text-muted">{s.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function AdventurePreview() {
  return (
    <Section id="adventure" tone="story" labelledBy="adventure-title">
      <div className="grid items-start gap-12 lg:grid-cols-2">
        <div>
          <SectionHeading
            id="adventure-title"
            eyebrow={`Season ${seasonOne.number} · ${seasonOne.title}`}
            eyebrowClass="!text-purple-200"
            title={
              <>
                An intelligent system has stopped working.{" "}
                <span className="text-purple">Find out why.</span>
              </>
            }
            intro={`${seasonOne.centralSystem}, an experimental intelligent system, has gone silent. Its research records are fragmented, its robotic subsystems behave inconsistently and its intelligence configuration is incomplete. Learners investigate by learning, experimenting and building — never by guessing.`}
          />
          <h3 className="mb-4 font-heading text-sm font-semibold uppercase tracking-[0.14em]">The Detective Lab</h3>
          <ol className="grid gap-4">
            {[
              ["Investigate", "Meet the mystery question, the available evidence and the science behind it."],
              ["Learn", "Go to the matching class to build the knowledge the case needs."],
              ["Experiment", "Code, simulate, research or build — recording hypotheses and results."],
              ["Discover", "Validated findings recover evidence and unlock the next part of the story."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple font-heading font-bold">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-muted">{d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8">
            <ButtonLink href="/adventure" variant="story">
              Explore The Forge Protocol
            </ButtonLink>
          </div>
        </div>
        <EvidenceBoard caseId={seasonOne.caseId} title={seasonOne.title} fragments={demoBoardFragments()} />
      </div>
    </Section>
  );
}

export function FeaturedProjects() {
  return (
    <Section labelledBy="projects-title">
      <SectionHeading
        id="projects-title"
        eyebrow="Engineering Project Studio"
        title="Four builds. Each one moves the case forward."
        intro="Progressive projects with briefs, milestones and testing criteria. Every build has a simulation alternative when hardware isn't available."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {builds.map((b) => (
          <li key={b.slug} className={`card relative flex flex-col p-6 ${b.order === 4 ? "border-gold/45" : ""}`}>
            <p className={`font-heading text-xs font-semibold tracking-[0.14em] ${b.order === 4 ? "text-gold" : "text-cyan"}`}>
              BUILD {b.order}
              {b.order === 4 ? " · CAPSTONE" : ""}
            </p>
            <h3 className="mt-2 text-xl font-semibold">
              <Link href={`/projects/${b.slug}`} className="after:absolute after:inset-0 hover:text-cyan">
                {b.title}
              </Link>
            </h3>
            <p className="mt-2 flex-1 text-sm text-muted">{b.focus}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {b.domains.slice(0, 3).map((d) => (
                <DomainBadge key={d} domain={d} />
              ))}
            </div>
            <p className="mt-4 rounded-lg bg-purple/10 p-3 text-sm text-purple-200">{b.narrativeOutcome}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Progression() {
  return (
    <Section tone="alt" labelledBy="progression-title">
      <SectionHeading
        id="progression-title"
        eyebrow="Engineering progression"
        title={
          <>
            From Explorer to <span className="text-cyan">Researcher</span>
          </>
        }
        intro="Six competency-based levels. XP comes from verified achievements, but levelling up also needs the required classes, project evidence and instructor verification."
      />
      <LevelExplorer levels={levels} />
    </Section>
  );
}

export function ParentConfidence() {
  const items = [
    ["Safeguarding first", "No open messaging between children, private portfolios by default, and live classes restricted to enrolled learners."],
    ["Progress you can read", "Reports separate attendance, activities completed and competencies demonstrated — no invented percentages."],
    ["Healthy by design", "No rewards for screen time, streaks or spending, and no penalties for taking a break."],
    ["Instructor support", "Every learner gets weekly feedback from the instructor who teaches their cohort."],
  ];
  return (
    <Section labelledBy="parents-title">
      <SectionHeading
        id="parents-title"
        eyebrow="For parents"
        title="Designed for children, built for parents' confidence."
      />
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([t, d]) => (
          <li key={t} className="card p-6">
            <h3 className="font-semibold">{t}</h3>
            <p className="mt-2 text-sm text-muted">{d}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Link href="/for-parents" className="font-semibold text-cyan hover:underline">
          More for parents <span aria-hidden="true">→</span>
        </Link>
      </div>
    </Section>
  );
}

export const faqs = [
  ["What ages is RoboForgeLab for?", "Junior Academy is planned for ages 7–12 and Senior Academy for 13–18. We place learners by what they can already do, so a confident 12-year-old may join Senior Academy."],
  ["Does my child need any experience?", "No. Both academies start from the fundamentals. A taster session helps the instructor recommend the right starting point."],
  ["Are classes really live?", "Yes. Each cohort meets an instructor online once a week, with practical activities and digital labs to continue between sessions."],
  ["What equipment is needed?", "A computer with a modern browser. Robotics kits are optional: every project has a simulation alternative."],
  ["What happens if we miss a lesson?", "Learners can catch up using the lesson resources and missed-class activities, and instructors will help them rejoin the cohort."],
  ["How are children kept safe online?", "Live classes are restricted to enrolled learners, there is no unrestricted messaging, and portfolios are private by default. Our full safeguarding policy is being prepared for independent review before launch."],
  ["Can we cancel?", "Membership terms, including cancellation, will be published with pricing before enrolment opens."],
];

export function Faq() {
  return (
    <Section tone="alt" labelledBy="faq-title">
      <SectionHeading id="faq-title" eyebrow="Questions" title="Frequently asked questions" />
      <div className="grid max-w-3xl gap-3">
        {faqs.map(([q, a]) => (
          <details key={q} className="card group p-5">
            <summary className="cursor-pointer list-none font-semibold marker:hidden">
              <span className="flex items-center justify-between gap-4">
                {q}
                <span aria-hidden="true" className="text-cyan transition-transform group-open:rotate-45">
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="bg-[radial-gradient(60%_80%_at_50%_0%,rgba(34,211,238,0.12),transparent_70%)] py-24 text-center">
      <div className="container-page">
        <h2 id="cta-title" className="text-3xl font-bold md:text-5xl">
          Start with a free taster class.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
          Meet an instructor, try a live session and open your first case file in The Forge Protocol. No experience
          needed.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/book-taster">Book a Free Taster</ButtonLink>
          <ButtonLink href="/academy" variant="ghost">
            Explore the Academy
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
