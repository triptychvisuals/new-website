# Session handoff (whole chat)

For the next Claude session. Read this, then `handoff/README.md` for the
Glizzy Glow job.

## Who and what
- Law runs Triptych Studios and works on two repos, deploying every change
  live.
  - **triptychvisuals/new-website**: Next.js 16, Vercel, triptychstudios.co.
    Read `CLAUDE.md` and `AGENTS.md`.
  - **triptychvisuals/triptych-portal**: portal.triptychstudios.co.
- Law wants short answers, no questions they don't need, and no upload
  requests: files are too big. Pick things yourself and ship.

## Deploy flow (both repos)
1. Commit on `claude/midnight-route-dramatic-q2kqjp` and push the branch.
2. `git fetch origin main`, check out main, ff-merge origin/main, merge the
   branch, push main.
3. Return to the branch.
- The portal pushes with `git -c push.negotiate=true push`.
- Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`

## Rules
- Mark customizable values with `// EDIT:`.
- No new dependencies without asking.
- Never ask for secrets or have them pasted in chat; use the environment's
  secret settings.
- Store checkout: Stripe sandbox only (`SANDBOX_ONLY`).
- Portal:
  - Only the Triptych Stripe account; never touch Laws of Trade.
  - No em dashes in UI copy.
  - Never the owner's personal name in UI.
- Some old chat screenshots contain credentials. Never upload or publish
  screenshots.

## Cloud sandbox limits
The cloud sandbox can't reach YouTube, i.ytimg, portal.triptychstudios.co or
chicagoreader.com. Use WebSearch to look things up. For footage, use a
**local** session with the folder added.

## Website: done recently (all live)
- **Projects page** (`src/components/ProjectsGrid.tsx`): three across from
  `lg` up.
- **Card previews** (`public/previews/*.mp4`):
  - 720p loops cut from the approved hero shots in `public/hero/reel`.
  - Symptom = opening shot (r114), the intro, then a little of the dancing.
  - Bogus still has its old 360p preview (no source footage here).
- **YouTube card loops** (`src/components/YouTubeLoop.tsx`,
  `src/lib/previews.ts` `YOUTUBE_LOOPS`):
  - Muted segment loops for Trench Baddie, Ridin Wit It, Locked In and
    OK Cool.
  - **The start/end times are guesses.** Replace them with real clips (see
    README.md) or with Law's timestamps.
- **Added projects:** Locked In and Ridin Wit It (G Herbo), and OK Cool
  (CEO Trayle, youtube gTlSvYgIiv8). All are `standalone` in
  `src/lib/projects.ts`.
- **Chicago Reader:** every mention links to the article through
  `READER_URL` in `src/lib/press.ts`.
- **Earlier work:**
  - SEO: per-page canonicals, project titles, and a sitemap that includes the
    portal's projects.
  - Store removed from the nav (the `/store` page still works).
  - About timeline rewritten (`src/lib/about.ts`).
  - Link-card video `public/og/site-grid-mix.mp4`. Law approved it.

## Open to-dos
1. **Glizzy Glow card loop.** See `handoff/README.md`. Needs a local session
   with the footage folder.
2. **Portal Money menu.** Law asked: "Add snapshot back to money tab, and add
   banking, and reports." Not started.
   - In the portal's `lib/nav-config.tsx`, Snapshot (/snapshot), Banking
     (/transactions, covers /plaid-oauth) and Reports (/reports) are tabs
     under the Books row, which has `module: 'books'`. They vanish when
     Books is off.
   - Plan:
     - Make them direct Money rows with no module.
     - Keep Books (module 'books', href /profitability) for KPIs, Chart of
       accounts, Tax, W-9s and 1099s.
     - Adjust `BooksTabs` in `components/nav/SectionTabs.tsx` on those three
       pages.
     - Update `tests/client-flow/top-nav.test.ts` and `phone-nav.test.ts`.
     - Run `npm run -s test:client-flow`, then deploy.
3. **Waiting on Law:**
   - Search Console verification code (`site.googleVerify`).
   - Google Business Profile URL (`site.googleBusinessUrl`).
   - Whether to add "Chicago Music Videos & Commercials" to the home title.
   - YouTube links for SBA and "We'll All Be Straight".
   - Ridin Wit It footage for the hero.
   - Columbia logo file.
   - Stripe test key in Vercel.
   - PMB number, shirt price and drop, Pinterest URL.
4. **Vertical placeholders.** Swap different Drive verticals into
   `src/lib/reels.ts`. Drive access failed last time.
