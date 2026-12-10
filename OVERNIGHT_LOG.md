# OVERNIGHT LOG — SESH (𓏞) & BARDY, branch `overnight-polish`

## MORNING HANDOFF SUMMARY
**Status: every gate passes at `894250b`**: `verify.mjs`, `verify-bardy.mjs`, `tsc --noEmit`, `lint` (0 warnings), `build`. `main` is untouched; merge `overnight-polish` when ready.

| # | What shipped | Commit |
|---|---|---|
| 1 | "Running out of time" (30/60/90) trim, "Changed my mind" vibes, diff line, return Uber moved | `84b92a2` |
| 2 | Optional age bracket (kids, 13–24, 25–59, 60+) in matcher, planner and kid-tone bridges | `29e4ba9` |
| 3 | Time-aware "What's happening now" plus "+ Add to My Walk" on `/`, `/journey` and `/ask` (HoloLens, Eternal Sun, Khufu #2…) | `b6bf916` |
| 4 | One-tap jury scenarios: the 4 visitors from page 1 of the brief | `6191d94` |
| 5 | `/map` personal route view: numbered stops, leg minutes, lifts, zone actions, honest HERE note | `31fb32a` |
| 6 | Offline PWA works on first visit (all route chunks and images precached), cache renamed | `c1ec6b8` |
| 7 | `/ask` intents with one-tap actions (dining route, trim, must-sees, NMEC Uber, honest restroom answer) | `48a7c7c` |
| 8 | Judge & Architecture Brief dialog: built / simulated / conceptual, plus business case | `eda5e2d` |
| 9 | Arabic leaks fixed, bilingual aria labels, language choice saved, 0 px overflow at 375 px | `073f817` |
| 10 | Bridge copy variety: 50 → 0 repeated openers, with regression tests | `38227fb` |
| D1 | Royal Gold visitors now get Tutankhamun as a must-see (the brief's 2-hour example) | `894250b` |

**Resume from:** Phase 2, Pass B (visual polish). The top of `/journey` now has many chip rows; consider collapsing the time/vibe chips behind one "Adjust my plan" disclosure. After that: Pass A (edge cases), then Pass C (dead code: `LimestonePolish.tsx`, unused store actions).

**Before the pitch:**
- Deploy this branch to Netlify. The live URL may still serve an older build.
- Open the site once online so the service worker precaches everything.
- In the deck, describe the simulated parts honestly (they are listed in the Judge Brief).

---

Gates before every commit: `node scripts/verify.mjs`, `node scripts/verify-bardy.mjs`, `npx tsc --noEmit`, `npm run lint`, `npm run build`. All exit 0.
Note: on Windows, `next build` prints one notice about `experimental.turbopackPluginRuntimeStrategy`. It comes from the existing Windows-only workaround in `next.config.ts` (it is not set on Netlify/Linux), so the gates ignore it.

## Task 1: "Running out of time" and "Changed my mind" mid-visit replanner
- Commit: `84b92a2`
- Requirement: Visitor Question 9, "How can I adapt my journey if I change my mind or run out of time?" Also UX & Personalization.
- Files: `lib/bardyMath.ts` (`minutesLeft` and `vibeFocus` on `VisitorInput`, `VIBE_FOCUS_ZONES`, trim-to-must-sees mode, fixed a duplicate rest stop), `lib/scrollStore.tsx` (`replanRemaining`: locks walked stops and moves a booked return Uber), `app/journey/page.tsx` (30/60/90 min chips, 4 vibe chips, one-line diff), `app/page.tsx` (a new profile clears both overrides), `scripts/verify-bardy.mjs` (45 trims never exceed minutes left; no duplicate stops; quiet vibe pulls in caves).

## Task 2: Explicit age / generation personalization factor
- Commit: `29e4ba9`
- Requirement: Personalization factor "Age" (brief page 4). Also Accessibility & Inclusivity.
- Files: `lib/bardyMath.ts` (`AgeBracket` on `VisitorInput`. Kids: Children's Museum allowed even when solo and strongly pulled, Khufu boat and Grand Hall boosted, dwell ×0.8. Seniors: rest after 60% of the fatigue threshold, extra fatigue weight. 13–24: immersive and photo icons boosted), `lib/artifactMatchingEngine.ts` (age in the 24D demographic vector; seniors get the lower crowd cap), `lib/scrollStore.tsx`, `app/page.tsx` (optional age pills, tap again to clear), `lib/personalBridges.ts` (17 kid look-up challenges in EN/AR, each phrased differently), `app/journey/page.tsx`, `scripts/verify-bardy.mjs`.

## Task 3: Live "What is happening today?" with HoloLens and immersive sessions
- Commit: `b6bf916`
- Requirement: Visitor Question 5, "What is happening today?", plus the HoloLens mention on page 1 and GEM Content Alignment.
- Files:
  - `lib/scenicProfiles.ts`: `TODAY_AT_GEM` is now a time-aware `GemEvent` schedule, with `happeningAt()` and `formatClock()`.
  - `components/HappeningNowStrip.tsx` (new): a strip with a "+ Add to My Walk" button, and a `useNow` hook.
  - `lib/bardyMath.ts`: `addedZoneIds` gets a strong planning pull and may include rest zones and the Children's Museum.
  - `lib/scrollStore.tsx`: `replanRemaining` accepts any `VisitorInput` patch.
  - `app/page.tsx`, `app/journey/page.tsx`: the strip on both pages.
  - `app/ask/page.tsx`: answers "What is happening today?" and "Where is HoloLens?" from the same source.
  - `scripts/verify-bardy.mjs`: new assertions.
- Honesty: these facts come from the research (`AI_CONTEXT` 02/05/06): gallery and evening hours, Children's Museum hours, 8 guests per 15-min mixed-reality session, Eternal Sun's 35 min and its Nov 2026–Apr 2027 run, the Khufu Boat #2 live reassembly, and 10 dining venues. Session clock times are labelled "sample until GEM's live feed is connected." I left out Conservation Centre glass-wall demos: no source shows they are public.

## Task 4: One-tap jury demo personas (the 4 visitors from page 1 of the brief)
- Commit: `6191d94`
- Requirement: the page 1 scenarios and Presentation & Prototype Demonstration.
- Files: `lib/personalBridges.ts` (`JURY_SCENARIOS`: 2-Hour Tutankhamun Focus, Full-Day Family, First-Time History Lover, Architecture/Tech/Food/HoloLens), `lib/scrollStore.tsx` (`applyJuryScenario` resets to a fresh walk), `app/page.tsx` (collapsible strip at the top of `/` that shows a one-line reason plus the live route and minutes), `scripts/verify-bardy.mjs` (each scenario stays in budget and contains its signature hall; all 4 routes differ).
- Found during testing: a visitor who picks only "Royal Gold" with 120 min does not get Tutankhamun (Z08) on their own. Its crowd penalty and long dwell lose to closer stops. The scenario now marks Z08 as an explicit must-see. Revisit this in Phase 2 Pass D.

## Task 5: Interactive floor map, personal route, and HERE routing clarity
- Commit: `31fb32a`
- Requirement: Visitor Question 7, "How do I get from one experience to another?", plus the HERE Technologies partner and Technical Implementation.
- Files: `app/map/page.tsx`.
  - New default "My personalized route" view: draws every leg of the plan plus the exit, with numbered gold stop badges, walking minutes on each leg, and lift markers on elevator edges.
  - Labels dining (COMM) and seating on route nodes.
  - Tapping a zone opens a card with "Navigate here now" (jumps to point-to-point from the last walked stop, step-free if the visitor needs it) and "Swap into my route" (uses `addedZoneIds`).
  - Adds a stop-by-stop list with lift notes and exit minutes.
  - Adds an honest line separating built (offline graph routing behind a HERE-ready adapter) from conceptual (live HERE indoor SDK positioning, UWB anchors).
- Not added: restroom and prayer-room nodes. The navigation graph has no verified locations for them, so I didn't invent any.
- Screenshot checked at 390 px: 0 px horizontal overflow, no runtime errors. The RSC prefetch 404s on a plain static server already happened before this change (Next 16 writes `__next.<route>/__PAGE__.txt` folders).

## Task 6: Offline PWA and service worker completeness
- Commit: `c1ec6b8`
- Requirement: Technical Implementation and Feasibility (the airplane-mode demo).
- Files:
  - `public/sw.js`:
    - Cache renamed to `sesh-bardy-v19`; the old `maak-gem-v18` is deleted on activate.
    - Both jewellery images are now precached.
    - Each precache entry is added on its own, so one 404 can't wipe the pack.
    - **Every `/_next/static` JS/CSS chunk referenced by the 5 route pages is precached at install.** Before this, offline only worked for pages already opened.
    - The offline fallback text now names SESH, in EN and AR.
  - `scripts/verify.mjs`: asserts that all 25/25 files in `public/images` and all 5 routes are precached, and that every literal `/images/...` path in app/components/lib exists on disk.
- Verified with headless Chromium: opened only `/`, went offline, then hard-loaded `/journey/`, `/scroll/`, `/map/` and `/ask/`. All rendered with 0 errors (59 cache entries).
- Known limit: the lazily loaded 3D map chunk is not referenced in the HTML, so it is only cached after the 3D tab has been opened once online.

## Task 7: Conversational `/ask` with grounding and route actions
- Commit: `48a7c7c`
- Requirement: the "conversational interface or chatbot" MVP format on page 3, and Visitor Questions 1–9.
- Files: `app/ask/page.tsx`. Intent cards (EN and AR patterns) sit on top of the existing grounded search, and each acts on the real plan:
  - "Where can I eat?" gives the nearest dining from the visitor's current stop, with a "Route to … now (N min)" button (hungry pivot, then `/journey`).
  - "I only have 1 hour left" (also "30 min", "ساعة", "نصف ساعة") gives "Trim my walk to N min" through Task 1's `minutesLeft`.
  - "What shouldn't I miss?" lists the top 3 stops by utility for this profile, plus "Add <#1 artifact match> to my walk" when it is missing.
  - "Royal Mummies" gives the NMEC answer and an Uber deep link to NMEC (Fustat), using the coordinates already in `lib/egyptNextDestinations.ts`.
  - Restrooms: cites FAQ-007 (accessible restrooms exist) and openly declines to guess locations, because none are in the verified data.
- Weak keyword matches under 50% are hidden when an intent card answers. Out-of-scope questions still abstain.
- Verified in headless Chromium: 10 queries (EN and AR) give the right cards, "Mars rover" abstains, and "Trim my walk" lands on `/journey` with the 60-min chip active. 0 runtime errors.
- Note: the brief mentioned `data/faqs.json`, but that file doesn't exist. The FAQs are in `data/gem/faqs_and_quizzes.json` and weren't changed.

## Task 8: Honest built-vs-conceptual brief and business case for jury Q&A
- Commit: `eda5e2d`
- Requirement: Section 7 ("what has been built versus what is conceptual") and Section 8 (Business & Operational Case).
- Files: `components/JudgeBrief.tsx` (new native `<dialog>`: keyboard accessible, Esc closes, 44 px close button), `components/AppShell.tsx` (a quiet "Judge & Architecture Brief" link in the footer, so the visitor's main screens stay uncluttered).
- Content has three honest tiers:
  - Built & live.
  - **Simulated in this demo**: decorative QR, Uber deep links only, 3 sample Google profiles, no UWB yet, browser speech instead of AI, sample crowd and session data.
  - Conceptual: HERE SDK positioning, UWB anchors, tickets.gem.eg webhook, live crowd feed, Gate 2 print bar, engraving partner.
- Business case: the price list is taken from the `/scroll` code. The revenue figures come live from the existing `simulateSurgeImpact(20000)` and are labelled as pilot hypotheses. A scalability note says new halls and events are data, not code.
- LiveMathDrawer was not changed; it wasn't needed.
- Verified in headless Chromium at 390 px: the dialog opens and scrolls, Esc closes it, 0 errors.

## Task 9: EN/AR bilingual, RTL and 375 px sweep
- Commit: `073f817`
- Requirement: Accessibility & Inclusivity, and UX.
- Audit: grepped for "Ma'ak" and for physical direction classes (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`/`text-right`). There are none; the code already uses logical `ms-`/`me-`/`start`. Then a headless Chromium pass at 375 px over all 5 routes in EN and AR measured horizontal overflow and listed visible Latin-only text in Arabic mode.
- Fixes:
  - `app/page.tsx`: the matrix showed raw zone ids like "GARDENS"; it now shows the bilingual hall name.
  - `components/FamilyCrewGameCard.tsx`: the crew king name was English-only.
  - 3 English-only `aria-label`s now use `t()`, in `app/map/page.tsx`, `components/GlowingBardyPapyrus.tsx` and `components/LiveMathDrawer.tsx`.
  - "Ma'ak GEM" file headers renamed to SESH in 3 lib files.
  - `lib/i18n.tsx`: **the language choice now persists** in localStorage (`sesh-lang`). Arabic visitors no longer drop back to English on reload or when opening a deep link.
- Result: 0 px horizontal overflow on all 5 routes in EN and AR. The only Latin text left in Arabic mode is visitor names (SARAH, Hoda), the crew alias, and an academic citation.
- Left as is: the localStorage key `maak-gem-hack723-v3` is invisible to visitors. Renaming it would wipe every saved session.

## Task 10: Copy variety and narrative quality audit
- Commit: `38227fb`
- Requirement: UX & Personalization and Innovation (the copy must feel personal, not templated).
- Measured first: across 8 profiles and all 17 halls there were **50 adjacent bridge pairs opening with the same 3 words**. The no-career/no-hobby fallback opened all 17 halls with "Stand still for 15 seconds…", and photography opened 8 halls with "Watch how directional…".
- Files: `lib/personalBridges.ts`.
  - New `ZONE_LOOK`: one verified, hall-specific detail per hall, in EN and AR.
  - Any bridge text shared with another hall (career, hobby and multi-hall fallbacks) now opens with that hall's detail.
  - The culture/career wrapper variants that put a fixed phrase first ("Notice the contrast…", "Pause for thirty seconds:", "Look closely—", "Look with an engineer's eye here:") now put it at the end, so every bridge opens with its hall-specific content.
  - Also caught and fixed a precedence bug in my own edit: `"detail " + zoneId === "Z08" ? …` silently dropped the detail.
- `scripts/verify-bardy.mjs`: 8 profiles × (all-hall order plus real 90/180/300-min routes) × EN/AR assert that consecutive stops never share a 3-word opener. A second check: any physical-station copy that mentions the BARDY must place it at Gate 2 or the exit.
- Result: 0 adjacent repeats (was 50), and no opener used more than twice for any profile. The voice narrator reads the same story and bridge text, so it benefits too. Wrapped copy (`buildPersonalizedWrappedCopy`) is already per-profile and was left unchanged.

## Phase 2, Pass D #1: The brief's own example visitor now gets Tutankhamun
- Requirement: the page 1 example, "a visitor with two hours and an interest in Tutankhamun", plus UX & Personalization.
- Problem (found in Task 4): a visitor picking "Royal Gold & Icons" with 120 min got the Grand Hall, a cave and the staircase, but never Tutankhamun (Z08). Its crowd penalty and long dwell lost to closer stops.
- Files: `lib/bardyMath.ts` (the `royal_gold` tile makes Z08 a must-see through the `addedZoneIds` pull; low-sensory and "too crowded" still skip it), `scripts/verify-bardy.mjs` (Royal Gold at 120 min includes Z08 and stays in budget; low-sensory still avoids Z08).
