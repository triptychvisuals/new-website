"use client";

import { useEffect, useRef, useState } from "react";
import type { YouTubeLoop as Loop } from "@/lib/previews";

/**
 * A card preview straight from YouTube, for projects with no clip file yet
 * (lib/previews, YOUTUBE_LOOPS): a muted, chrome-less player that plays one
 * stretch of the video (start → end seconds) over and over while the card is
 * on screen. The thumbnail shows until the player is actually playing, so
 * YouTube's loading screen never shows. With reduced motion, just the
 * thumbnail. A clip file in /public/previews always beats this.
 */
export default function YouTubeLoop({ loop, poster, className = "" }: { loop: Loop; poster?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [mount, setMount] = useState(false);
  const [playing, setPlaying] = useState(false);
  const visible = useRef(false);

  const send = (func: string, args: unknown[] = []) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");

  // Load the player once the card nears the screen; play / pause with it.
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.isIntersecting;
        if (e.isIntersecting) {
          setMount(true);
          send("playVideo");
        } else send("pauseVideo");
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Listen to the player: show it once it plays, and jump back to the
  // start of the stretch just before it reaches the end.
  useEffect(() => {
    if (!mount) return;
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      let d: { event?: string; info?: { playerState?: number; currentTime?: number } | number };
      try {
        d = JSON.parse(e.data);
      } catch {
        return;
      }
      const info = typeof d.info === "object" && d.info ? d.info : undefined;
      const state = d.event === "onStateChange" ? (d.info as number) : info?.playerState;
      if (state === 1) setPlaying(true);
      if (state === 0) {
        send("seekTo", [loop.start, true]);
        send("playVideo");
      }
      if (info?.currentTime !== undefined && info.currentTime >= loop.end - 0.3) send("seekTo", [loop.start, true]);
      if (!visible.current && state === 1) send("pauseVideo");
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [mount, loop.start, loop.end]);

  const src =
    `https://www.youtube-nocookie.com/embed/${loop.id}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0` +
    `&iv_load_policy=3&disablekb=1&fs=0&modestbranding=1&enablejsapi=1` +
    `&start=${Math.floor(loop.start)}&end=${Math.ceil(loop.end)}`;

  return (
    <div ref={box} className={`absolute inset-0 overflow-hidden ${className}`}>
      {poster && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full scale-[1.34] object-cover" />
      )}
      {mount && (
        <iframe
          ref={frame}
          src={src}
          title=""
          aria-hidden
          tabIndex={-1}
          allow="autoplay; encrypted-media"
          onLoad={() => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: loop.id }), "*")}
          // Scaled up so YouTube's title bar and logo fall outside the card.
          className={`pointer-events-none absolute left-1/2 top-1/2 h-[135%] w-[135%] -translate-x-1/2 -translate-y-1/2 border-0 transition-opacity duration-500 ${playing ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}
