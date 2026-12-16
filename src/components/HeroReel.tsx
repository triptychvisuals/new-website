"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HERO_CLIPS, HERO_FEATURED, HERO_OPENING, type HeroClip } from "@/lib/heroClips";
import { projects } from "@/lib/projects";
import { SLUG_ALIASES } from "@/lib/previews";

// EDIT: how long the crossfade between shots takes (ms).
const FADE_MS = 700;

// EDIT: videos left out of the 16:9 hero because their shots here are only
// 4:3 1440×1080 (cropping them to 16:9 would blow them up and soften them).
// Re-cut them from 16:9-capable masters, then take them off this list.
const SOFT = new Set(["good-morning-america", "symptom"]);
const sharp = (c: HeroClip) => !c.project || !SOFT.has(c.project);

/**
 * The hero reel: approved shots from the studio's work (lib/heroClips.ts),
 * played one after another in a new random order on every visit.
 *
 * Two video elements take turns: one plays while the other quietly loads
 * the next shot, then they crossfade — so only two shots are ever in
 * memory, however long the list. Every screen gets the full 1080p files, so it stays sharp. Nothing
 * plays while the hero is off screen.
 *
 * Bottom-left, a label names the video the shot on screen is from (and
 * links to it); it changes as the reel moves on to another video.
 */
export default function HeroReel() {
  const first = HERO_OPENING.filter(sharp)[0] ?? HERO_CLIPS.filter(sharp)[0];
  const [playing, setPlaying] = useState<string | undefined>(first?.project);
  const box = useRef<HTMLDivElement>(null);
  const one = useRef<HTMLVideoElement>(null);
  const two = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const a = one.current;
    const b = two.current;
    const root = box.current;
    if (!a || !b || !root) return;
    const els = [a, b];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The opening plays first, in order (its first shot is in the page's
    // HTML so it starts at once); then the rest, shuffled for this visit,
    // with the featured shots dropped in at their places.
    const rest: HeroClip[] = HERO_CLIPS.filter(sharp);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    HERO_FEATURED.filter((f) => sharp(f.clip)).sort((x, y) => x.at - y.at).forEach((f) => rest.splice(Math.min(f.at, rest.length), 0, f.clip));
    const order = [...HERO_OPENING.filter(sharp), ...rest];
    if (order.length < 2) return;
    const srcAt = (k: number) => {
      const c = order[k % order.length];
      return c.src; // the full 1080p file on every screen, so it stays sharp
    };

    let front = 0; // which element is showing
    let pos = 0; // where we are in `order`
    let onScreen = true;
    let alive = true;
    const timers: number[] = [];

    const prime = (el: HTMLVideoElement, k: number) => {
      el.src = srcAt(k);
      el.load();
    };
    prime(b, 1);

    const advance = () => {
      if (!alive) return;
      const cur = els[front];
      const next = els[1 - front];
      next.currentTime = 0;
      if (onScreen) next.play().catch(() => {});
      next.style.opacity = "1";
      cur.style.opacity = "0";
      front = 1 - front;
      pos += 1;
      setPlaying(order[pos % order.length].project);
      // once it has faded out, the old one loads the shot after next
      timers.push(window.setTimeout(() => {
        cur.pause();
        prime(cur, pos + 1);
      }, reduced ? 0 : FADE_MS + 50));
    };

    const onEnded = (e: Event) => {
      if (e.target === els[front]) advance();
    };
    // a shot that won't load is skipped
    const onError = (e: Event) => {
      const el = e.target as HTMLVideoElement;
      if (el !== els[front]) {
        pos += 1;
        prime(el, pos + 1);
      } else advance();
    };
    for (const el of els) {
      el.addEventListener("ended", onEnded);
      el.addEventListener("error", onError);
    }

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      const v = els[front];
      if (onScreen) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(root);

    return () => {
      alive = false;
      io.disconnect();
      timers.forEach(clearTimeout);
      for (const el of els) {
        el.removeEventListener("ended", onEnded);
        el.removeEventListener("error", onError);
      }
    };
  }, []);

  const now = playing ? projects.find((p) => p.slug === playing) : undefined;
  const layer = "absolute inset-0 h-full w-full object-cover transition-opacity ease-out motion-reduce:transition-none";

  return (
    <>
    <div ref={box} className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-black">
      <video
        ref={one}
        className={layer}
        style={{ opacity: 1, transitionDuration: `${FADE_MS}ms` }}
        autoPlay
        muted
        playsInline
        preload="auto"
        aria-hidden
      >
        <source src={first.src} type="video/mp4" />
      </video>
      <video
        ref={two}
        className={layer}
        style={{ opacity: 0, transitionDuration: `${FADE_MS}ms` }}
        muted
        playsInline
        preload="auto"
        aria-hidden
      />
    </div>

    {/* What's playing — sits on the fade at the bottom, so it takes the
        page's text colour. EDIT: position and sizes. */}
    <div aria-live="polite" className="pointer-events-none absolute bottom-3 left-4 z-10 sm:bottom-6 sm:left-5 lg:bottom-10 lg:left-10">
      {now && (
        <Link
          key={now.slug}
          href={`/work/${SLUG_ALIASES[now.slug] ?? now.slug}`}
          className="hero-label group pointer-events-auto flex flex-col text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]"
        >
          <span className="font-mono text-[11px] text-white/60">Now playing</span>
          <span className="mt-0.5 text-[15px] font-medium leading-tight tracking-[-0.01em] sm:mt-1 sm:text-[22px]">
            {now.title} <span aria-hidden className="inline-block text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
          </span>
          {now.artist && <span className="hidden text-[14px] text-white/75 sm:inline sm:text-[15px]">{now.artist}</span>}
        </Link>
      )}
    </div>
    </>
  );
}
