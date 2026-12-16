import Link from "next/link";
import TileWall from "@/components/TileWall";
import { features } from "@/lib/press";

// EDIT: the quick links in the strip under the video.
const PILLS = [
  { label: "See the work", href: "/projects" },
  { label: "Who we are", href: "/who-we-are" },
  { label: "Services", href: "/services" },
  { label: "Press", href: "/press" },
];

// EDIT: the press feature linked under the tagline — the first feature in
// lib/press.ts (the Chicago Reader profile).
const PRESS_FEATURE = features[0];

/**
 * The hero: the reel full-bleed across the top of the page, under the
 * see-through header, with nothing on top of it. The footage fades into
 * the page at the bottom, and a quiet strip under it carries the tagline
 * and a few text links.
 */
export default function HeroStudio({
  // EDIT: authored tagline — the portal's tagline replaces it when set.
  tagline = "Imagination in Motion",
  // EDIT: the strip under the video (tagline, line, press link, quick
  // links). Off on the home page, where Global Impact follows the video.
  intro = true,
}: {
  tagline?: string;
  intro?: boolean;
}) {
  return (
    <>
    {/* EDIT: the hero's height — most of the first screen */}
    <section className="relative isolate flex h-[78svh] min-h-[520px] items-center justify-center overflow-hidden bg-black text-white lg:h-[88svh]" aria-label="Showreel">
      {/* EDIT: the curved wall of reel tiles (shape in TileWall) */}
      <TileWall />
      {/* The video carries the hero on its own. Without the strip below,
          the tagline stays as the page's (unseen) h1 for search. */}
      {!intro && <h1 className="sr-only">{tagline}</h1>}

      {/* EDIT: the corner type over the wall (boutique / gallery poster) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between px-5 pb-6 pt-20 text-white mix-blend-difference lg:px-10 lg:pb-10 lg:pt-24">
        <div className="flex items-start justify-between text-[clamp(2.5rem,8.5vw,9rem)] font-semibold uppercase leading-[0.86] tracking-[-0.05em]">
          <span>Triptych<br />Studios</span>
          <span className="text-right">Chi<br />cago</span>
        </div>
        <div className="flex items-end justify-between text-[clamp(2.5rem,8.5vw,9rem)] font-semibold uppercase leading-[0.86] tracking-[-0.05em]">
          <span>&amp;</span>
          <span className="text-right">Music<br />Videos</span>
        </div>
      </div>
    </section>

    {/* Under the video: the tagline small on the left, the ways in as
        plain text links on the right. */}
    {intro && (
    <section aria-label="Introduction" className="bg-background px-5 pb-10 pt-8 text-foreground lg:px-10">
      <div className="mx-auto flex max-w-[1760px] flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          {/* EDIT: the tagline size */}
          <h1 className="text-[clamp(1.5rem,2.4vw,2.25rem)] font-medium leading-tight tracking-[-0.02em]">{tagline}</h1>
          <p className="mt-1.5 text-[15px] text-muted sm:text-[16px]">
            {/* EDIT: the line under the tagline */}
            Music videos, commercials and brand films from Chicago since 2016.
          </p>
          {/* Press feature (EDIT: PRESS_FEATURE above) */}
          {PRESS_FEATURE && (
          <a
            href={PRESS_FEATURE.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-4 inline-flex max-w-full items-center gap-3 rounded-full bg-foreground/[0.06] py-1.5 pl-1.5 pr-4 text-[14px] transition-colors hover:bg-foreground/[0.12]"
          >
            <span className="shrink-0 rounded-full bg-foreground px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-background">
              {PRESS_FEATURE.outlet}
            </span>
            <span className="truncate text-foreground/85 group-hover:text-foreground">{PRESS_FEATURE.series}: {PRESS_FEATURE.title}</span>
            <span aria-hidden className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5">↗</span>
          </a>
          )}
        </div>
        <nav aria-label="Quick links" className="flex flex-wrap gap-x-6 gap-y-2">
          {PILLS.map((p) => (
            <Link key={p.href} href={p.href} className="text-[15px] text-muted transition-colors hover:text-foreground">
              {p.label} <span aria-hidden>→</span>
            </Link>
          ))}
        </nav>
      </div>
    </section>
    )}
    </>
  );
}
