"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Logo } from "./logo";

const academyLinks = [
  { href: "/academy", label: "Academy overview", note: "How RoboForgeLab teaches" },
  { href: "/academy/junior", label: "Junior Academy", note: "Ages 7–12" },
  { href: "/academy/senior", label: "Senior Academy", note: "Ages 13–18" },
  { href: "/academy/curriculum", label: "Curriculum", note: "Six academic domains" },
  { href: "/courses", label: "Course library", note: "16 core modules" },
] as const;

const mainLinks = [
  { href: "/projects", label: "Projects" },
  { href: "/adventure", label: "Adventure" },
  { href: "/for-parents", label: "For parents" },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [academyOpen, setAcademyOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuId = useId();
  const mobileId = useId();
  const academyRef = useRef<HTMLLIElement>(null);

  // Close menus after navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setAcademyOpen(false);
    setMobileOpen(false);
  }

  useEffect(() => {
    if (!academyOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setAcademyOpen(false);
    }
    function onClick(e: MouseEvent) {
      if (!academyRef.current?.contains(e.target as Node)) setAcademyOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [academyOpen]);

  const academyActive = academyLinks.some((l) => isActive(pathname, l.href));

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-navy/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            <li ref={academyRef} className="relative">
              <button
                type="button"
                aria-expanded={academyOpen}
                aria-controls={menuId}
                onClick={() => setAcademyOpen((o) => !o)}
                className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium hover:text-cloud ${academyActive ? "text-cloud" : "text-muted"}`}
              >
                Academy
                <span aria-hidden="true" className={`text-xs transition-transform ${academyOpen ? "rotate-180" : ""}`}>
                  ▾
                </span>
              </button>
              <ul
                id={menuId}
                hidden={!academyOpen}
                className="absolute left-0 top-full mt-2 w-72 rounded-xl border border-line bg-navy-800 p-2 shadow-2xl shadow-black/40"
              >
                {academyLinks.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      aria-current={pathname === l.href ? "page" : undefined}
                      className="block rounded-lg px-3 py-2 hover:bg-navy-700"
                    >
                      <span className="block text-sm font-semibold text-cloud">{l.label}</span>
                      <span className="block text-xs text-muted">{l.note}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            {mainLinks.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(pathname, l.href) ? "page" : undefined}
                  className={`rounded-md px-3 py-2 text-sm font-medium hover:text-cloud ${isActive(pathname, l.href) ? "text-cloud" : "text-muted"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/book-taster"
            className="whitespace-nowrap rounded-lg bg-cyan px-4 py-2 text-sm font-semibold text-navy hover:bg-cyan-300"
          >
            <span className="sm:hidden">Free taster</span>
            <span className="hidden sm:inline">Book a Free Taster</span>
          </Link>
          <button
            type="button"
            className="rounded-md border border-line px-3 py-2 text-sm lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls={mobileId}
            onClick={() => setMobileOpen((o) => !o)}
          >
            Menu
          </button>
        </div>
      </div>

      <nav id={mobileId} aria-label="Mobile" hidden={!mobileOpen} className="border-t border-line bg-navy-800 lg:hidden">
        <ul className="container-page grid gap-1 py-4">
          {[...academyLinks, ...mainLinks].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className="block rounded-lg px-3 py-2 text-cloud hover:bg-navy-700"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
