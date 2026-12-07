import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="font-heading text-lg font-bold tracking-wide text-cloud" aria-label="RoboForgeLab home">
      ROBOFORGE<span className="text-cyan">LAB</span>
    </Link>
  );
}
