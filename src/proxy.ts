import { NextResponse, type NextRequest } from "next/server";
import { tracks } from "@/content/academy";
import { modules } from "@/content/curriculum";
import { builds } from "@/content/progression";

/**
 * With Cache Components, unknown dynamic params stream the not-found UI
 * after the static shell, which yields HTTP 200. Content slugs are known at
 * build time, so unknown ones are sent to the router's 404 here instead.
 */
const known: Record<string, ReadonlySet<string>> = {
  courses: new Set(modules.map((m) => m.slug)),
  projects: new Set(builds.map((b) => b.slug)),
  academy: new Set([...tracks.map((t) => t.slug), "curriculum"]),
};

export function proxy(request: NextRequest) {
  const [, section, slug, ...rest] = request.nextUrl.pathname.split("/");
  const allowed = known[section];
  if (allowed && slug && (rest.length > 0 || !allowed.has(slug))) {
    return NextResponse.rewrite(new URL("/__not-found", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/courses/:path+", "/projects/:path+", "/academy/:path+"],
};
