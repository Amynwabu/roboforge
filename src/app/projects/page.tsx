import type { Metadata } from "next";
import { FeaturedProjects } from "@/components/home-sections";
import { PageHeader, Section, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Engineering projects",
  description: "Scout Rover, Forge Arm, Vision Rover and FORGE-01: progressive robotics and AI builds with simulation alternatives.",
};

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Engineering Project Studio"
        title="Build real, intelligent machines."
        intro="Four progressive projects take learners from a first sensing rover to an integrated intelligent prototype. Each project has a brief, milestones, testing criteria, safety guidance and a simulation alternative."
      />
      <FeaturedProjects />
      <Section tone="alt" labelledBy="every-title">
        <SectionHeading id="every-title" eyebrow="Every project includes" title="Built like real engineering work." />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Project brief and learning objectives",
            "Track-specific instructions",
            "Equipment list or simulation alternative",
            "Safety requirements",
            "Design milestones",
            "Testing criteria and rubric",
            "Portfolio evidence",
            "An investigation outcome",
          ].map((x) => (
            <li key={x} className="card p-4 text-sm">
              {x}
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
