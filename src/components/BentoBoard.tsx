"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { HERO_CLIPS, HERO_FEATURED, HERO_OPENING, type HeroClip } from "@/lib/heroClips";
import { SLUG_ALIASES } from "@/lib/previews";

// EDIT: the board: columns × rows on desktop and phones, the gap between
// boxes (px), how often it moves on its own (ms), and the slide time (ms).
const GRID = { desktop: { cols: 5, rows: 3, big: 3 }, phone: { cols: 2, rows: 4, big: 1 } }; // big = most boxes larger than one cell
const GAP = 10;
const EVERY = 2600;
const SLIDE = 480;
const MERGE_CHANCE = 0.35; // how often two boxes that meet merge into one twice the size, 2048-style
const EMPTY = 1; // free cells left after each move (room to slide into)

type Dir = "left" | "right" | "up" | "down";
type Tile = { id: number; clip: HeroClip; r: number; c: number; w: number; h: number; born?: boolean; dying?: boolean; pulse?: number };

const ALL: HeroClip[] = [...HERO_OPENING, ...HERO_FEATURED.map((f) => f.clip), ...HERO_CLIPS];
/** The shots dealt round-robin by project, so neighbours are different videos. */
function deal(): HeroClip[] {
  const by = new Map<string, HeroClip[]>();
  for (const c of [...ALL].sort(() => Math.random() - 0.5)) {
    const k = c.project ?? "other";
    by.set(k, [...(by.get(k) ?? []), c]);
  }
  const lists = [...by.values()];
  const out: HeroClip[] = [];
  for (let i = 0; out.length < ALL.length; i++) for (const l of lists) if (l[i]) out.push(l[i]);
  return out;
}

/** Phones only autoplay a video that is muted as an attribute, which React
 * doesn't set, so set it and start it here. */
function startMuted(v: HTMLVideoElement | null) {
  if (!v) return;
  v.muted = true;
  v.setAttribute("muted", "");
  v.play().catch(() => {});
}

const STEP: Record<Dir, [number, number]> = { left: [0, -1], right: [0, 1], up: [-1, 0], down: [1, 0] };

/**
 * One 2048 move on a board of boxes of different sizes: every box slides as
 * far as it can toward `dir`, leading edge first. A box that bumps into
 * another of the same width (or height) can merge with it into one box
 * twice the size (never more than 2 × 2). Returns the new boxes, with the
 * merged-away ones marked dying (they slide into their partner and fade).
 */
function slide(prev: Tile[], dir: Dir, rows: number, cols: number): Tile[] {
  const [dr, dc] = STEP[dir];
  const tiles = prev.filter((t) => !t.dying).map((t) => ({ ...t, born: false }));
  const lead = (t: Tile) => (dir === "left" ? t.c : dir === "right" ? -(t.c + t.w) : dir === "up" ? t.r : -(t.r + t.h));
  tiles.sort((a, b) => lead(a) - lead(b));
  const grid: (Tile | null)[][] = Array.from({ length: rows }, () => Array(cols).fill(null));
  const fits = (t: Tile, r: number, c: number) => {
    if (r < 0 || c < 0 || r + t.h > rows || c + t.w > cols) return false;
    for (let y = r; y < r + t.h; y++) for (let x = c; x < c + t.w; x++) if (grid[y][x] && grid[y][x] !== t) return false;
    return true;
  };
  const put = (t: Tile, v: Tile | null) => {
    for (let y = t.r; y < t.r + t.h; y++) for (let x = t.c; x < t.c + t.w; x++) grid[y][x] = v;
  };
  const out: Tile[] = [];
  for (const t of tiles) {
    while (fits(t, t.r + dr, t.c + dc)) {
      t.r += dr;
      t.c += dc;
    }
    // what it bumped into
    const ar = dr > 0 ? t.r + t.h : dr < 0 ? t.r - 1 : t.r;
    const ac = dc > 0 ? t.c + t.w : dc < 0 ? t.c - 1 : t.c;
    const b = ar >= 0 && ar < rows && ac >= 0 && ac < cols ? grid[ar][ac] : null;
    const horizontal = dc !== 0;
    const lines = b && (horizontal ? b.r === t.r && b.h === t.h && b.w + t.w <= 2 : b.c === t.c && b.w === t.w && b.h + t.h <= 2);
    if (b && lines && !b.pulse && Math.random() < MERGE_CHANCE) {
      // merge: b grows over both cells; t slides into b and fades
      put(b, null);
      const r = Math.min(b.r, t.r);
      const c = Math.min(b.c, t.c);
      b.w = horizontal ? b.w + t.w : b.w;
      b.h = horizontal ? b.h : b.h + t.h;
      b.r = r;
      b.c = c;
      b.pulse = 1;
      put(b, b);
      out.push({ ...t, r: b.r, c: b.c, dying: true });
      continue;
    }
    put(t, t);
    out.push(t);
  }
  return out;
}

/**
 * The hero: bento boxes of the work, each a muted loop, on a grid that
 * plays like 2048. Every few seconds the whole board slides one way, some
 * boxes that meet merge, and a new box pops into a free cell. Swipe it
 * (thumb or mouse) or use the arrow keys to slide it yourself.
 */
export default function BentoBoard() {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const phone = size.w > 0 && size.w < 768;
  const { cols, rows } = phone ? GRID.phone : GRID.desktop;
  const [tiles, setTiles] = useState<Tile[]>([]);
  const next = useRef({ id: 1, clip: 0 });
  const pool = useRef<HeroClip[]>([]);
  const lastMove = useRef(0);
  const swipe = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const newTile = useCallback((r: number, c: number, born = true, w = 1, h = 1): Tile => {
    if (!pool.current.length) pool.current = deal();
    const clip = pool.current[next.current.clip++ % pool.current.length];
    return { id: next.current.id++, clip, r, c, w, h, born };
  }, []);
  const { big } = phone ? GRID.phone : GRID.desktop;

  /** Fills free cells with new one-cell boxes until only EMPTY are left. */
  const fill = useCallback(
    (list: Tile[], born: boolean) => {
      const taken = new Set<number>();
      for (const t of list) if (!t.dying) for (let y = t.r; y < t.r + t.h; y++) for (let x = t.c; x < t.c + t.w; x++) taken.add(y * cols + x);
      const free = Array.from({ length: rows * cols }, (_, i) => i).filter((i) => !taken.has(i));
      while (free.length > EMPTY) {
        const i = free.splice(Math.floor(Math.random() * free.length), 1)[0];
        list.push(newTile(Math.floor(i / cols), i % cols, born));
      }
      return list;
    },
    [rows, cols, newTile]
  );

  // measure the hero
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // a fresh board whenever its shape changes: a few big boxes, then small
  useEffect(() => {
    if (!size.w) return;
    const list: Tile[] = [];
    const grid = Array.from({ length: rows }, () => Array(cols).fill(false));
    const sizes: [number, number][] = phone ? [[2, 1]] : [[2, 2], [2, 1], [1, 2]]; // EDIT: the big boxes to start with (w, h)
    for (const [w, h] of sizes) {
      for (let tries = 0; tries < 40; tries++) {
        const r = Math.floor(Math.random() * (rows - h + 1));
        const c = Math.floor(Math.random() * (cols - w + 1));
        let ok = true;
        for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) if (grid[y][x]) ok = false;
        if (!ok) continue;
        for (let y = r; y < r + h; y++) for (let x = c; x < c + w; x++) grid[y][x] = true;
        list.push(newTile(r, c, false, w, h));
        break;
      }
    }
    const id = requestAnimationFrame(() => setTiles(fill(list, false)));
    return () => cancelAnimationFrame(id);
  }, [rows, cols, size.w > 0, newTile, fill]); // eslint-disable-line react-hooks/exhaustive-deps

  const move = useCallback(
    (dir: Dir) => {
      lastMove.current = performance.now();
      setTiles((prev) => {
        const out = slide(prev, dir, rows, cols);
        // too many big boxes: the oldest breaks back down to one cell
        const bigs = out.filter((t) => !t.dying && t.w * t.h > 1).sort((a, b) => a.id - b.id);
        for (const t of bigs.slice(0, Math.max(0, bigs.length - big))) {
          t.w = 1;
          t.h = 1;
          t.pulse = (t.pulse ?? 0) + 1;
        }
        return fill(out, true).map((t) => ({ ...t }));
      });
      // clear the merge marks so those boxes can merge again next move
      setTimeout(() => setTiles((p) => p.map((t) => (t.pulse ? { ...t, pulse: 0 } : t))), SLIDE + 60);
      // merged boxes leave once they've slid in
      setTimeout(() => setTiles((p) => p.filter((t) => !t.dying)), SLIDE + 40);
    },
    [rows, cols, big, fill]
  );

  // moves on its own, a random way, while nobody is playing
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dirs: Dir[] = ["left", "right", "up", "down"];
    const id = setInterval(() => {
      if (performance.now() - lastMove.current < EVERY * 1.5 || document.hidden) return;
      move(dirs[Math.floor(Math.random() * 4)]);
    }, EVERY);
    return () => clearInterval(id);
  }, [move]);

  // arrow keys while the hero is on screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" };
      const d = map[e.key];
      const el = box.current;
      if (!d || !el) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight * 0.5) return;
      if (d === "up" || d === "down") e.preventDefault();
      move(d);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [move]);

  const cellW = (size.w - GAP * (cols + 1)) / cols;
  const cellH = (size.h - GAP * (rows + 1)) / rows;

  return (
    <div
      ref={box}
      className="absolute inset-0 -z-10 touch-pan-y select-none overflow-hidden bg-black"
      onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY, moved: false })}
      onPointerUp={(e) => {
        const s = swipe.current;
        if (!s) return;
        const dx = e.clientX - s.x;
        const dy = e.clientY - s.y;
        const touch = e.pointerType === "touch";
        if (Math.max(Math.abs(dx), Math.abs(dy)) > 36) {
          s.moved = true;
          if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? "right" : "left");
          else if (!touch) move(dy > 0 ? "down" : "up"); // on phones up/down scrolls the page
        }
      }}
      onClickCapture={(e) => {
        if (swipe.current?.moved) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onDragStart={(e) => e.preventDefault()}
    >
      {size.w > 0 &&
        tiles.map((t) => {
          const slug = t.clip.project ? SLUG_ALIASES[t.clip.project] ?? t.clip.project : undefined;
          const inner = (
            <div
              className={`h-full w-full overflow-hidden rounded-[20px] bg-[#111] ${t.born ? "animate-[bento-pop_.45s_cubic-bezier(.2,.9,.3,1.3)_both]" : t.pulse ? "animate-[bento-pulse_.45s_ease-out]" : ""}`}
            >
              <video ref={startMuted} src={t.clip.phone} autoPlay muted loop playsInline preload="auto" className="h-full w-full object-cover" />
            </div>
          );
          const style: React.CSSProperties = {
            width: t.w * cellW + (t.w - 1) * GAP,
            height: t.h * cellH + (t.h - 1) * GAP,
            transform: `translate(${GAP + t.c * (cellW + GAP)}px, ${GAP + t.r * (cellH + GAP)}px)`,
            transition: `transform ${SLIDE}ms cubic-bezier(.2,.8,.2,1), width ${SLIDE}ms cubic-bezier(.2,.8,.2,1), height ${SLIDE}ms cubic-bezier(.2,.8,.2,1), opacity ${SLIDE}ms`,
            opacity: t.dying ? 0 : 1,
            zIndex: t.dying ? 0 : 1,
          };
          const cls = "absolute left-0 top-0 block";
          return slug ? (
            <Link key={t.id} href={`/work/${slug}`} aria-label={slug.replace(/-/g, " ")} className={cls} style={style} draggable={false}>
              {inner}
            </Link>
          ) : (
            <div key={t.id} className={cls} style={style}>
              {inner}
            </div>
          );
        })}
    </div>
  );
}
