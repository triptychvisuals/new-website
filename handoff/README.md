# Handoff: Glizzy Glow card loop

Start a **local** session in the Claude desktop app on the computer that has
the footage. Open this repo, add the footage folder (+ → Add folder), then paste:

> Read handoff/README.md and do it. Don't ask me anything.

## Task (for Claude)
- Branch: `claude/midnight-route-dramatic-q2kqjp`.
- Deploy: push the branch, then `git fetch origin main`, check out main,
  ff-merge origin/main, merge the branch, push main, and return to the branch.
- Don't ask Law questions or ask them to upload anything. Pick the shots yourself.

1. Find the Glizzy Glow "Trench Baddie" trailer in the added folder.
2. Cut the opening shot plus the 3–5 most energetic shots, back to back, so
   the loop point is just another cut.
3. Encode with ffmpeg, matching `public/previews/symptom.mp4`:
   - 1280×720 at 24 fps, H.264
   - crf 26, maxrate 1600k
   - no audio, `+faststart`
   - about 6–9 s
4. Save it as `public/previews/trench-baddie.mp4`, plus a first-frame
   `public/previews/trench-baddie.jpg`.
5. In `src/lib/previews.ts`, add "trench-baddie" to `SLUGS` and remove it
   from `YOUTUBE_LOOPS`.
6. Run `npx tsc --noEmit -p .` and eslint, deploy, then reply in one line that
   it's live.

Optional, same way: Locked In, Ridin Wit It, OK Cool (also in `YOUTUBE_LOOPS`)
if their footage is in the folder.
