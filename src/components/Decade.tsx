"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { decade } from "@/lib/about";
import { haptic } from "@/lib/haptics";

// EDIT: the section's heading copy
const LABEL = "Our story";
const HEADING = "Ten years of imagination in motion";

// EDIT: how a link in a year's story looks
const LINK = "text-foreground underline decoration-foreground/30 underline-offset-[3px] transition-colors hover:decoration-foreground";

/** A story's text with its [words](href) turned into links: site pages open in place, the rest in a new tab. */
function rich(body: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (let m = re.exec(body); m; m = re.exec(body)) {
    if (m.index > last) out.push(body.slice(last, m.index));
    const [, text, href] = m;
    out.push(
      href.startsWith("/") ? (
        <Link key={m.index} href={href} className={LINK}>{text}</Link>
      ) : (
        <a key={m.index} href={href} target="_blank" rel="noopener noreferrer" className={LINK}>{text}</a>
      )
    );
    last = m.index + m[0].length;
  }
  if (last < body.length) out.push(body.slice(last));
  return out;
}

/** Same golden-angle hues as the rest of the site — one colour per year. */
const hueFor = (i: number) => Math.round((i * 137.508) % 360);

/**
 * The 2016 → 2026 timeline. Desktop: the current year huge in a sticky
 * column on the left, with a segmented progress bar and the chapter's
 * title under it; the years' stories run down the right, the one at the
 * middle of the screen lit and the rest dimmed. Phones: the same idea —
 * the year, the progress bar and the chapter title stay pinned under the
 * header while the stories scroll up beneath them. Every new year taps
 * on phones that allow it (lib/haptics). No 3D, no pinning — the page
 * scrolls normally and only opacity changes.
 */
export default function Decade() {
  const [active, setActive] = useState(0);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const last = useRef(0);

  useEffect(() => {
    // A story is "now" while it crosses a thin band at the middle of the screen.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.i);
          if (i !== last.current) {
            haptic(i === decade.length - 1 ? "bump" : "tick");
            last.current = i;
            setActive(i);
          }
        }
      },
      { rootMargin: "-48% 0px -48% 0px" }
    );
    rows.current.forEach((r) => r && io.observe(r));
    return () => io.disconnect();
  }, []);

  const d = decade[active];
  const first = decade[0].year;
  const final = decade[decade.length - 1].year;

  return (
    <section aria-label={`Ten years, ${first} to ${final}`} className="bg-background px-5 py-24 text-foreground sm:py-32 lg:px-10">
      <div className="mx-auto max-w-[1760px]">
        {/* Heading row */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[15px] text-muted">{LABEL}</p>
            <h2 className="mt-4 max-w-[820px] text-[clamp(2.25rem,5vw,4rem)] font-medium leading-[1.04] tracking-[-0.03em]">{HEADING}</h2>
          </div>
          <p className="text-[15px] text-muted tabular-nums">
            {first} — {final}
          </p>
        </div>

        <div className="mt-14 grid gap-16 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
          {/* Desktop: the sticky year */}
          <div className="hidden lg:block">
            <div className="sticky top-28">
              <p
                key={d.year}
                aria-hidden
                className="tl-year text-[clamp(8rem,15vw,16rem)] font-medium leading-[0.85] tracking-[-0.05em] tabular-nums"
              >
                {d.year}
              </p>
              {/* One segment per year, filled up to now */}
              <div aria-hidden className="mt-10 flex max-w-[520px] gap-1.5">
                {decade.map((y, i) => (
                  <span
                    key={y.year}
                    className="h-1 flex-1 rounded-full transition-colors duration-500"
                    style={{ background: i <= active ? `hsl(${hueFor(i)} 80% 58%)` : "var(--hairline)" }}
                  />
                ))}
              </div>
              <p className="mt-5 text-[15px] text-muted">
                Chapter {String(active + 1).padStart(2, "0")} of {decade.length}
              </p>
              <p key={`t-${d.year}`} className="tl-year mt-1 text-[22px] font-medium tracking-[-0.01em]">
                {d.title}
              </p>
            </div>
          </div>

          <div>
          {/* Phones: the year stays pinned under the header (EDIT: top = header height) */}
          <div aria-hidden className="sticky top-14 z-10 -mx-5 bg-background/95 px-5 pb-5 pt-4 backdrop-blur-md lg:hidden">
            <div className="flex items-end justify-between gap-4">
              <p key={d.year} className="tl-year text-[clamp(4.5rem,22vw,7rem)] font-medium leading-[0.85] tracking-[-0.05em] tabular-nums">
                {d.year}
              </p>
              <p className="pb-1 text-right text-[13px] text-muted tabular-nums">
                {String(active + 1).padStart(2, "0")} / {decade.length}
              </p>
            </div>
            <div className="mt-4 flex gap-1">
              {decade.map((y, i) => (
                <span
                  key={y.year}
                  className="h-1 flex-1 rounded-full transition-colors duration-500"
                  style={{ background: i <= active ? `hsl(${hueFor(i)} 80% 58%)` : "var(--hairline)" }}
                />
              ))}
            </div>
            <p key={`m-${d.year}`} className="tl-year mt-3 truncate text-[17px] font-medium tracking-[-0.01em]">
              {d.title}
            </p>
          </div>

          {/* The stories */}
          <ol className="border-b border-hairline">
            {decade.map((y, i) => {
              const on = i === active;
              return (
                <li
                  key={y.year}
                  data-i={i}
                  ref={(el) => {
                    rows.current[i] = el;
                  }}
                  className={`border-t border-hairline py-10 transition-opacity duration-500 sm:py-14 ${on ? "opacity-100" : "opacity-35"}`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden
                      className="h-2.5 w-2.5 rounded-full transition-transform duration-500"
                      style={{ background: `hsl(${hueFor(i)} 80% 58%)`, transform: on ? "scale(1)" : "scale(0.6)" }}
                    />
                    {/* the year, small (the pinned year above is the big one) */}
                    <span className="text-[15px] tabular-nums text-muted">
                      {y.year}
                    </span>
                  </div>
                  <h3 className="mt-5 text-[clamp(1.5rem,2.4vw,2.25rem)] font-medium leading-[1.15] tracking-[-0.02em]">{y.title}</h3>
                  <p className="mt-3 max-w-[560px] text-[17px] leading-relaxed text-muted">{rich(y.body)}</p>
                </li>
              );
            })}
          </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
