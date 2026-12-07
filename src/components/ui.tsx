import Link from "next/link";
import type { ReactNode } from "react";
import { domains } from "@/content/academy";
import type { DomainId } from "@/domain/schemas";
import { domainColor } from "@/lib/domain-style";

type ButtonProps = { href: string; children: ReactNode; variant?: "primary" | "ghost" | "story" };

export function ButtonLink({ href, children, variant = "primary" }: ButtonProps) {
  const styles = {
    primary: "bg-cyan text-navy hover:bg-cyan-300",
    ghost: "border border-line text-cloud hover:border-cyan",
    story: "bg-purple text-cloud hover:bg-[#7c4ded]",
  }[variant];
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 font-heading text-[0.95rem] font-semibold transition-colors ${styles}`}
    >
      {children}
    </Link>
  );
}

export function Section({
  id,
  children,
  tone = "base",
  labelledBy,
}: {
  id?: string;
  children: ReactNode;
  tone?: "base" | "alt" | "story";
  labelledBy?: string;
}) {
  const bg = {
    base: "",
    alt: "bg-navy-800 border-y border-line",
    story: "border-y border-purple/25 bg-[linear-gradient(160deg,rgba(139,92,246,0.14),var(--color-navy)_55%)]",
  }[tone];
  return (
    <section id={id} aria-labelledby={labelledBy} className={`py-20 ${bg}`}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  eyebrowClass,
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  eyebrowClass?: string;
}) {
  return (
    <div className="mb-10 max-w-3xl">
      <p className={`eyebrow mb-2 ${eyebrowClass ?? ""}`}>{eyebrow}</p>
      <h2 id={id} className="text-3xl font-bold md:text-4xl">
        {title}
      </h2>
      {intro ? <p className="mt-4 text-lg text-muted">{intro}</p> : null}
    </div>
  );
}

export function PageHeader({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-[radial-gradient(60%_80%_at_50%_0%,rgba(34,211,238,0.10),transparent_70%)]">
      <div className="container-page py-16 md:py-20">
        <p className="eyebrow mb-3">{eyebrow}</p>
        <h1 className="max-w-4xl text-4xl font-bold md:text-5xl">{title}</h1>
        {intro ? <p className="mt-5 max-w-3xl text-lg text-muted">{intro}</p> : null}
        {children ? <div className="mt-8 flex flex-wrap gap-3">{children}</div> : null}
      </div>
    </div>
  );
}

export function DomainBadge({ domain }: { domain: DomainId }) {
  const d = domains.find((x) => x.id === domain)!;
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold text-navy"
      style={{ background: domainColor[domain] }}
    >
      {d.shortName}
    </span>
  );
}

export function StatusNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-line px-4 py-3 text-sm text-muted">{children}</p>
  );
}
