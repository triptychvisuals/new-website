// -------------------------------------------------------------------------
// EDIT: the animated previews on the project cards — a few seconds of the
// finished video, silent and looping, that play while the card is on
// screen. Files: /public/previews/<slug>.mp4 (1280×720, ~1 MB: four of the
// approved hero shots cut back to back, so the loop point is just another
// cut) plus a .jpg poster frame. Add a project's slug here once its files
// are in.
// Cards without one show their thumbnail with a slow push-in instead.
// -------------------------------------------------------------------------
const SLUGS = [
  "overthinking",
  "hands-up",
  "good-morning-america",
  "feel-the-love",
  "bogus",
  "poetic-street-talk",
  "obsessive-compulsive-imagination",
  "symptom",
  "cohn-wedding",
];

// The same project under another address (the portal's slug vs the
// authored one) → the slug its files are under.
export const SLUG_ALIASES: Record<string, string> = {
  overthink: "overthinking",
};

export type Preview = { src: string; poster: string };

// EDIT: projects that only live on YouTube — the stretch of the video (in
// seconds) that loops on the card until a clip file is cut for it. Change
// start / end to move it to another part of the video.
const YOUTUBE_LOOPS: Record<string, { start: number; end: number }> = {
  "trench-baddie": { start: 4, end: 12 },
  "ridin-wit-it": { start: 44, end: 52 },
  "locked-in": { start: 36, end: 44 },
  "ok-cool": { start: 30, end: 38 },
};

export type YouTubeLoop = { id: string; start: number; end: number };

/** The YouTube stretch a card loops, when it has no clip file. */
export function youtubeLoopFor(slug: string, id?: string): YouTubeLoop | undefined {
  const l = YOUTUBE_LOOPS[slug];
  return l && id ? { id, ...l } : undefined;
}

export function previewFor(slug: string): Preview | undefined {
  const s = SLUG_ALIASES[slug] ?? slug;
  return SLUGS.includes(s) ? { src: `/previews/${s}.mp4`, poster: `/previews/${s}.jpg` } : undefined;
}
