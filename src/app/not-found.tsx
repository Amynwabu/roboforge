import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="container-page py-32 text-center">
      <p className="eyebrow mb-3">Error 404</p>
      <h1 className="text-4xl font-bold md:text-5xl">This page is missing from the records.</h1>
      <p className="mx-auto mt-4 max-w-xl text-muted">
        Even FORGE-01 lost a few files. The page you were looking for doesn&apos;t exist or has moved.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/courses" variant="ghost">
          Browse modules
        </ButtonLink>
      </div>
    </div>
  );
}
