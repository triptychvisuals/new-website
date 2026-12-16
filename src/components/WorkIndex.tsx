"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { projects, POST_PRODUCTION } from "@/lib/projects";
import { previewFor } from "@/lib/previews";

// EDIT: how many projects the index lists (newest first, own work only)
const COUNT = 8;

const LIST = projects.filter((p) => p.category !== POST_PRODUCTION).slice(0, COUNT);

/**
 * The work index: the projects as one tall stack of huge uppercase titles
 * between hairlines, gallery-catalogue style. Hovering a title floats its
 * preview loop beside the cursor (desktop); on phones it's a plain list.
 */
export default function WorkIndex() {
  const [hover, setHover] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const preview = hover ? previewFor(hover) : undefined;

  const onMove = (e: React.MouseEvent) => {
    const b = box.current?.getBoundingClientRect();
    if (!b || !float.current) return;
    float.current.style.transform = `translate(${e.clientX - b.left + 24}px, ${e.clientY - b.top - 90}px)`;
  };

  return (
    <section aria-label="Index" className="relative isolate overflow-hidden bg-background px-5 py-20 text-foreground sm:py-28 lg:px-10">
      {/* The hovered project also plays faintly behind the whole index.
          EDIT: opacity-[0.14] sets how faint. */}
      <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500 ${preview ? "opacity-[0.14]" : "opacity-0"}`}>
        {preview && <video key={preview.src} src={preview.src} autoPlay muted loop playsInline className="h-full w-full object-cover" />}
      </div>
      <div className="mx-auto max-w-[1760px]">
        <div className="mb-8 flex items-baseline justify-between text-[14px] text-muted">
          {/* EDIT: the index's labels */}
          <span>Index</span>
          <span>(Selected work, {LIST.length})</span>
        </div>
        <div ref={box} onMouseMove={onMove} onMouseLeave={() => setHover(null)} className="relative">
          {LIST.map((p) => (
            <Link
              key={p.slug}
              href={`/work/${p.slug}`}
              onMouseEnter={() => setHover(p.slug)}
              className={`group flex items-end justify-between gap-6 border-t border-foreground py-2 transition-opacity duration-300 last:border-b ${
                hover && hover !== p.slug ? "opacity-25" : "opacity-100"
              }`}
            >
              {/* EDIT: title size */}
              <span className="min-w-0 truncate text-[clamp(2.25rem,7.2vw,7.5rem)] font-semibold uppercase leading-[0.92] tracking-[-0.045em]">
                {p.title}
              </span>
              <span className="hidden shrink-0 pb-2 text-right text-[14px] leading-tight text-muted sm:block">
                {p.artist ?? p.category}
                <br />
                {p.year}
              </span>
            </Link>
          ))}
          {/* The floating preview */}
          <div
            ref={float}
            aria-hidden
            className={`pointer-events-none absolute left-0 top-0 z-10 hidden aspect-video w-[320px] overflow-hidden bg-black transition-opacity duration-200 lg:block ${
              preview ? "opacity-100" : "opacity-0"
            }`}
          >
            {preview && <video key={preview.src} src={preview.src} poster={preview.poster} autoPlay muted loop playsInline className="h-full w-full object-cover" />}
          </div>
        </div>
        <div className="mt-8 flex justify-end">
          <Link href="/projects" className="text-[15px] font-medium underline-offset-4 hover:underline">
            All projects <span aria-hidden>↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
