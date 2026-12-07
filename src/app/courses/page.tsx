import type { Metadata } from "next";
import { CourseExplorer } from "@/components/course-explorer";
import { PageHeader, Section, StatusNote } from "@/components/ui";
import { domains } from "@/content/academy";
import { modules } from "@/content/curriculum";

export const metadata: Metadata = {
  title: "Course library",
  description: "Sixteen core modules across robotics, AI, machine learning, computer vision, programming and research.",
};

export default function CoursesPage() {
  return (
    <>
      <PageHeader
        eyebrow="Course library"
        title="16 core modules. 16 unique clues."
        intro="Each module has a Junior and a Senior version and carries one supporting clue for The Forge Protocol. Clues are released only after the learning has been demonstrated."
      />
      <Section>
        <div className="mb-8 max-w-3xl">
          <StatusNote>Module titles are provisional while the curriculum is finalised and reviewed.</StatusNote>
        </div>
        <CourseExplorer modules={modules} domains={domains} />
      </Section>
    </>
  );
}
