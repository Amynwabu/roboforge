import Link from "next/link";
import { Logo } from "./logo";

const columns = [
  {
    title: "Academy",
    links: [
      { href: "/academy", label: "Academy overview" },
      { href: "/academy/junior", label: "Junior Academy" },
      { href: "/academy/senior", label: "Senior Academy" },
      { href: "/academy/curriculum", label: "Curriculum" },
      { href: "/courses", label: "Course library" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/projects", label: "Engineering projects" },
      { href: "/adventure", label: "The Forge Protocol" },
    ],
  },
  {
    title: "Parents",
    links: [
      { href: "/for-parents", label: "For parents" },
      { href: "/book-taster", label: "Book a Free Taster" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-navy-800">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">
            Learn. Build. Investigate. Innovate. An instructor-led engineering academy for ages 7–18 in robotics,
            artificial intelligence and programming.
          </p>
        </div>
        {columns.map((c) => (
          <nav key={c.title} aria-label={c.title}>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">{c.title}</h2>
            <ul className="space-y-2">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-cloud/85 hover:text-cyan">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container-page flex flex-wrap justify-between gap-2 border-t border-line py-6 text-xs text-muted">
        <span>© 2026 RoboForgeLab. Learn. Build. Investigate. Innovate.</span>
        <span>Pre-launch preview. Policies are being prepared for legal and safeguarding review.</span>
      </div>
    </footer>
  );
}
