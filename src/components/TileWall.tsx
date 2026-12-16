"use client";

import Link from "next/link";
import { forwardRef, useEffect, useRef } from "react";
import { HERO_CLIPS, HERO_FEATURED, HERO_OPENING, type HeroClip } from "@/lib/heroClips";
import { SLUG_ALIASES } from "@/lib/previews";

// EDIT: the wall's shape: rows, tiles per row, and how hard it curves.
const ROWS = 5;
const PER_ROW = 9; // enough to cover the screen while the rows move
const BEND_Y = 11; // degrees each column turns toward the middle
const PUSH_Z = 46; // px each column steps toward you (squared), so the edges wrap
const TILT_X = 7; // degrees the top and bottom rows lean in
const SPEED = 22; // px per second each row drifts (rows alternate direction)
const GAP = 16; // px between tiles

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
const Tile = forwardRef<HTMLElement, { clip: HeroClip }>(function Tile({ clip }, outer) {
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
    "group absolute left-1/2 top-0 block aspect-video w-[var(--tw)] overflow-hidden rounded-[18px] bg-[#111] ring-1 ring-white/[0.06] will-change-transform";
  return slug ? (
    <Link ref={outer as React.Ref<HTMLAnchorElement>} href={`/work/${slug}`} aria-label={slug.replace(/-/g, " ")} className={cls}>
      {body}
    </Link>
  ) : (
    <div ref={outer as React.Ref<HTMLDivElement>} className={cls}>
      {body}
    </div>
  );
});

/**
 * The hero: a curved wall of rounded tiles, each a muted loop from the
 * reel, bending toward you at the edges and fading to black all round.
 */
export default function TileWall() {
  const clips = pickClips(ROWS * PER_ROW);
  const midRow = (ROWS - 1) / 2;
  const tiles = useRef<(HTMLElement | null)[]>([]);
  const wall = useRef<HTMLDivElement>(null);
  // Dragging (thumb or mouse): moves every row along with the finger.
  const drag = useRef({ down: false, x: 0, t: 0, v: 0, offset: 0, moved: 0 });
  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { ...drag.current, down: true, x: e.clientX, t: performance.now(), v: 0, moved: 0 };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.down) return;
    const now = performance.now();
    const dx = e.clientX - d.x;
    d.offset += dx;
    d.moved += Math.abs(dx);
    d.v = (dx / Math.max(1, now - d.t)) * 1000;
    d.x = e.clientX;
    d.t = now;
  };
  const onUp = () => {
    drag.current.down = false;
  };
  // a drag isn't a tap: don't open the tile it ended on
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved > 8) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // Every frame: slide each row along, wrap tiles round, and bend each tile
  // by where it is on screen, so the wall keeps its curve while it moves.
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let drift = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // the drag's throw carries on and eases out
      if (!drag.current.down) {
        drag.current.offset += drag.current.v * dt;
        drag.current.v *= Math.pow(0.04, dt);
      }
      const el = wall.current;
      if (el) {
        // tiles sized so the rows fill the whole hero top to bottom (with a
        // little spare above and below), and never narrower than 24vw
        const h = el.clientHeight + 60;
        const fill = ((h - GAP * (ROWS - 1)) / ROWS) * (16 / 9);
        const w = Math.max(fill, Math.min(460, window.innerWidth * 0.24));
        el.style.setProperty("--tw", `${w}px`);
        const step = w + GAP;
        const total = step * PER_ROW;
        if (!still) drift += dt * SPEED;
        for (let r = 0; r < ROWS; r++) {
          const dir = r % 2 ? 1 : -1;
          const dr = r - midRow;
          for (let c = 0; c < PER_ROW; c++) {
            const tile = tiles.current[r * PER_ROW + c];
            if (!tile) continue;
            const raw = c * step + (r % 2 ? step / 2 : 0) + dir * drift + drag.current.offset;
            const x = ((((raw + total / 2) % total) + total) % total) - total / 2;
            const n = x / step;
            tile.style.transform = `translateX(${x - w / 2}px) rotateY(${-n * BEND_Y}deg) rotateX(${-dr * TILT_X}deg) translateZ(${n * n * PUSH_Z}px)`;
          }
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [midRow]);

  return (
    <div
      ref={wall}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onClickCapture={onClickCapture}
      onDragStart={(e) => e.preventDefault()}
      className="pointer-events-auto absolute inset-0 -z-10 cursor-grab touch-pan-y select-none overflow-hidden bg-black active:cursor-grabbing"
      style={{ perspective: "1100px" }}
    >
      <div className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col [transform-style:preserve-3d]" style={{ gap: GAP }}>
        {Array.from({ length: ROWS }, (_, r) => (
          <div key={r} className="relative aspect-video w-[var(--tw)] self-center [transform-style:preserve-3d]">
            {Array.from({ length: PER_ROW }, (_, c) => (
              <Tile key={c} ref={(el) => { tiles.current[r * PER_ROW + c] = el; }} clip={clips[r * PER_ROW + c]} />
            ))}
          </div>
        ))}
      </div>
      {/* EDIT: the fade to black round the edges, and into the page below */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 85% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%), linear-gradient(to bottom, rgba(0,0,0,0) 88%, var(--background) 100%)",
        }}
      />
    </div>
  );
}
