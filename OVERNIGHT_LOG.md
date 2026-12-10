# OVERNIGHT LOG — SESH (𓏞) & BARDY, branch `overnight-polish`

Gates before every commit: `node scripts/verify.mjs`, `node scripts/verify-bardy.mjs`, `npx tsc --noEmit`, `npm run lint`, `npm run build`. All exit 0.
Note: on Windows, `next build` prints one notice about `experimental.turbopackPluginRuntimeStrategy`. It comes from the existing Windows-only workaround in `next.config.ts` (it is not set on Netlify/Linux), so the gates ignore it.

## Task 1: "Running out of time" and "Changed my mind" mid-visit replanner
- Commit: `84b92a2`
- Requirement: Visitor Question 9, "How can I adapt my journey if I change my mind or run out of time?" Also UX & Personalization.
- Files: `lib/bardyMath.ts` (`minutesLeft` and `vibeFocus` on `VisitorInput`, `VIBE_FOCUS_ZONES`, trim-to-must-sees mode, fixed a duplicate rest stop), `lib/scrollStore.tsx` (`replanRemaining`: locks walked stops and moves a booked return Uber), `app/journey/page.tsx` (30/60/90 min chips, 4 vibe chips, one-line diff), `app/page.tsx` (a new profile clears both overrides), `scripts/verify-bardy.mjs` (45 trims never exceed minutes left; no duplicate stops; quiet vibe pulls in caves).

## Task 2: Explicit age / generation personalization factor
- Requirement: Personalization factor "Age" (brief page 4). Also Accessibility & Inclusivity.
- Files: `lib/bardyMath.ts` (`AgeBracket` on `VisitorInput`. Kids: Children's Museum allowed even when solo and strongly pulled, Khufu boat and Grand Hall boosted, dwell ×0.8. Seniors: rest after 60% of the fatigue threshold, extra fatigue weight. 13–24: immersive and photo icons boosted), `lib/artifactMatchingEngine.ts` (age in the 24D demographic vector; seniors get the lower crowd cap), `lib/scrollStore.tsx`, `app/page.tsx` (optional age pills, tap again to clear), `lib/personalBridges.ts` (17 kid look-up challenges in EN/AR, each phrased differently), `app/journey/page.tsx`, `scripts/verify-bardy.mjs`.
