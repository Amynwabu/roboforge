import {
  AdventurePreview,
  Domains,
  Faq,
  FeaturedProjects,
  FinalCta,
  Hero,
  ParentConfidence,
  Progression,
  Tracks,
  ValueProposition,
  WeeklyCycle,
} from "@/components/home-sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ValueProposition />
      <Domains />
      <Tracks />
      <WeeklyCycle />
      <AdventurePreview />
      <FeaturedProjects />
      <Progression />
      <ParentConfidence />
      <Faq />
      <FinalCta />
    </>
  );
}
