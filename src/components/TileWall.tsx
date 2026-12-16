"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { HERO_CLIPS, HERO_FEATURED, HERO_OPENING, type HeroClip } from "@/lib/heroClips";
import { SLUG_ALIASES } from "@/lib/previews";

// EDIT: the wall's shape: rows, tiles per row, and how hard it curves.
const ROWS = 5;
const PER_ROW = 7;
const BEND_Y = 11; // degrees each column turns toward the middle
const PUSH_Z = 46; // px each column steps toward you (squared), so the edges wrap
const TILT_X = 7; // degrees the top and bottom rows lean in

// The shots on the wall: the opening and featured shots first, then an even
// spread of the rest, so every project gets a few tiles.
function pickClips(n: number): HeroClip[] {
  const head = [...HERO_OPENING, ...HERO_FEATURED.map((f) => f.clip)];
  const need = Math.max(0, n - head.length);
  const step = HERO_CLIPS.length / Math.max(1, need);
  const rest = Array.from({ length: need }, (_, i) => HERO_CLIPS[Math.floor(i * step) % HERO_CLIPS.length]);
  // interleave so the featured shots land near the middle rows, not all on top
  const all = [...rest];
  head.forEach((c, i) => all.splice(Math.min(all.length, PER_ROW + 2 + i * 3), 0, c));
  return all.slice(0, n);
}

/** One tile: a muted loop that plays only while the wall is on screen. */
function Tile({ clip, style }: { clip: HeroClip; style: React.CSSProperties }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const slug = clip.project ? SLUG_ALIASES[clip.project] ?? clip.project : undefined;
  const body = (
    <video
      ref={ref}
      src={clip.phone}
      muted
      loop
      playsInline
      preload="metadata"
      className="h-full w-full object-cover opacity-80 transition-opacity duration-300 group-hover:opacity-100"
    />
  );
  const cls =
    "group relative block aspect-video w-[clamp(220px,24vw,460px)] shrink-0 overflow-hidden rounded-[18px] bg-[#111] ring-1 ring-white/[0.06] transition-transform duration-300 will-change-transform";
  return slug ? (
    <Link href={`/work/${slug}`} aria-label={slug.replace(/-/g, " ")} className={cls} style={style}>
      {body}
    </Link>
  ) : (
    <div className={cls} style={style}>
      {body}
    </div>
  );
}

/**
 * The hero: a curved wall of rounded tiles, each a muted loop from the
 * reel, bending toward you at the edges and fading to black all round.
 */
export default function TileWall() {
  const clips = pickClips(ROWS * PER_ROW);
  const mid = (PER_ROW - 1) / 2;
  const midRow = (ROWS - 1) / 2;
  return (
    <div className="pointer-events-auto absolute inset-0 -z-10 overflow-hidden bg-black" style={{ perspective: "1100px" }}>
      <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col gap-4 [transform-style:preserve-3d]">
        {Array.from({ length: ROWS }, (_, r) => {
          const rowOff = r % 2 ? "translate-x-[6vw]" : "-translate-x-[6vw]"; // EDIT: row stagger
          return (
            <div key={r} className={`flex gap-4 [transform-style:preserve-3d] ${rowOff}`}>
              {Array.from({ length: PER_ROW }, (_, c) => {
                const dc = c - mid;
                const dr = r - midRow;
                const style: React.CSSProperties = {
                  transform: `rotateY(${-dc * BEND_Y}deg) rotateX(${-dr * TILT_X}deg) translateZ(${dc * dc * PUSH_Z}px)`,
                };
                return <Tile key={c} clip={clips[r * PER_ROW + c]} style={style} />;
              })}
            </div>
          );
        })}
      </div>
      {/* EDIT: the fade to black round the edges, and into the page below */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 50% 45%, rgba(0,0,0,0) 35%, rgba(0,0,0,0.75) 80%, #000 100%), linear-gradient(to bottom, rgba(0,0,0,0) 70%, var(--background) 100%)",
        }}
      />
    </div>
  );
}
