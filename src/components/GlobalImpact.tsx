"use client";

import { useEffect, useRef, useState } from "react";
import Globe from "@/components/Globe";
import LiveViews from "@/components/LiveViews";
import { IMPACT_STATS } from "@/lib/stats";

// EDIT: the map-style caption under each number, in the same order as
// IMPACT_STATS (lib/stats.ts).
const COORDS = ["41.88° N  87.63° W", "Worldwide", "LA · NY · ATL · LDN", "Chicago, IL"];

/** A number that counts up the first time it comes on screen. */
function Count({ value }: { value: string }) {
  const m = value.match(/^(\d+)(.*)$/);
  const target = m ? Number(m[1]) : 0;
  const suffix = m ? m[2] : "";
  const ok = !!m;
  const from = target > 1900 ? target - 40 : 0; // years count up from a little earlier
  const [n, setN] = useState(from);
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!ok || !node) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / 1600);
        const eased = 1 - Math.pow(1 - p, 3);
        setN(Math.round(from + (target - from) * eased));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
    io.observe(node);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ok, from, target]);
  if (!m) return <span>{value}</span>;
  return (
    <span ref={el} className="tabular-nums">
      {n}
      {suffix}
    </span>
  );
}

function Stat({ i, align }: { i: number; align: "left" | "right" }) {
  const st = IMPACT_STATS[i];
  if (!st) return null;
  return (
    <div className={`flex flex-col ${align === "right" ? "lg:items-end lg:text-right" : ""}`}>
      <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
        ({String(i + 1).padStart(2, "0")}) {COORDS[i]}
      </span>
      <span className="mt-2 text-[clamp(3rem,7vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.05em]">
        <Count value={st.value} />
      </span>
      <span className="mt-2 text-[15px] text-muted">{st.label}</span>
    </div>
  );
}

/**
 * Global Impact: the dotted globe in the middle with arcs from Chicago out
 * to the world, the headline numbers around it like map callouts (counting
 * up as they come on screen), and the live view counter under it.
 */
export default function GlobalImpact() {
  return (
    <section aria-label="Global impact" className="overflow-hidden bg-background px-5 py-24 text-foreground sm:py-32 lg:px-10">
      <div className="mx-auto max-w-[1760px]">
        <div className="flex items-baseline justify-between text-[14px] text-muted">
          <span>Global Impact</span>
          <span>(Reach, since 2016)</span>
        </div>
        <h2 className="mt-6 max-w-[14ch] text-[clamp(2.5rem,7vw,7rem)] font-semibold uppercase leading-[0.9] tracking-[-0.05em]">
          From Chicago to everywhere
        </h2>

        <div className="mt-12 grid items-center gap-10 lg:mt-4 lg:grid-cols-[1fr_minmax(0,620px)_1fr]">
          <div className="order-2 grid grid-cols-2 gap-10 lg:order-1 lg:grid-cols-1 lg:gap-24">
            <Stat i={0} align="left" />
            <Stat i={1} align="left" />
          </div>
          <Globe className="order-1 mx-auto aspect-square w-full max-w-[620px] cursor-grab active:cursor-grabbing lg:order-2" />
          <div className="order-3 grid grid-cols-2 gap-10 lg:grid-cols-1 lg:gap-24">
            <Stat i={2} align="right" />
            <Stat i={3} align="right" />
          </div>
        </div>

        {/* The live counter, centred under the globe */}
        <div className="mx-auto mt-10 max-w-[900px] text-center">
          <LiveViews />
        </div>
      </div>
    </section>
  );
}
