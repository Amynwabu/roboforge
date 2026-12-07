import type { DomainId } from "@/domain/schemas";

/** Accent colour per academic domain, used for badges and card edges. */
export const domainColor: Record<DomainId, string> = {
  robotics: "var(--color-domain-robotics)",
  ai: "var(--color-domain-ai)",
  ml: "var(--color-domain-ml)",
  cv: "var(--color-domain-cv)",
  programming: "var(--color-domain-programming)",
  research: "var(--color-domain-research)",
};

export const domainIcon: Record<DomainId, string> = {
  robotics: "⚙",
  ai: "◈",
  ml: "▦",
  cv: "◉",
  programming: "⌘",
  research: "✦",
};
