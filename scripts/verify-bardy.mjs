import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const rootDir = process.cwd();
const outDir = path.join(rootDir, "node_modules", ".cache", "bardy-test");
fs.rmSync(outDir, { recursive: true, force: true });

const filesToCompile = [
  "lib/router.ts",
  "lib/scenicProfiles.ts",
  "lib/hereAdapter.ts",
  "lib/bardyMath.ts",
  "lib/personalBridges.ts",
  "lib/artifactMatchingEngine.ts",
  "lib/zoneChallenges.ts",
  "lib/hieroglyphs.ts",
  "lib/zonePhotos.ts",
  "lib/photoHopRoutes.ts",
  "lib/physicalStations.ts",
  "lib/assignedKings.ts",
].filter((f) => fs.existsSync(path.join(rootDir, f)));

const tscJs = path.join(rootDir, "node_modules", "typescript", "bin", "tsc");
execFileSync(
  process.execPath,
  [
    tscJs,
    ...filesToCompile,
    "--module",
    "commonjs",
    "--target",
    "ES2020",
    "--moduleResolution",
    "node",
    "--resolveJsonModule",
    "true",
    "--esModuleInterop",
    "true",
    "--strict",
    "true",
    "--skipLibCheck",
    "true",
    "--outDir",
    outDir,
  ],
  { stdio: "inherit" }
);

const require = createRequire(import.meta.url);
const hereAdapterPath = path.join(outDir, "lib", "hereAdapter.js");
assert.ok(fs.existsSync(hereAdapterPath), "Expected lib/hereAdapter.ts to exist and compile");
const { findScenicRoute, getDefaultCrowdLevel } = require(hereAdapterPath);

// Task 2 Assertions — HERE Scenic-Weighted Dijkstra
const stepFreeRoute = findScenicRoute("GATE2", "Z08", {
  alphaWalk: 1.0,
  betaCrowd: 1.5,
  gammaFatigue: 1.0,
  deltaScenic: 5.0, // Extreme scenic bonus must STILL never leak stairs!
  requireStepFree: true,
  scenicPreference: { awe: 1, calm: 0.5, intimacy: 0.5, contrast: 1 },
});
assert.ok(stepFreeRoute, "Expected step-free scenic route GATE2 -> Z08");
assert.equal(stepFreeRoute.stepFreeGuaranteed, true, "Step-free guarantee must hold even with high scenic bonus");
assert.ok(
  stepFreeRoute.steps.every((s) => s.step_free),
  "Non-step-free edge leaked into step-free scenic route"
);
assert.ok(
  stepFreeRoute.edgeBreakdowns.every((b) => b.effectiveWeight >= 0.5),
  "All Dijkstra edge weights must stay >= 0.5 (non-negative invariant)"
);
assert.equal(stepFreeRoute.provider, "HERE-Indoor-Venue-Seam-Offline");

const tutNormal = findScenicRoute("Z03", "Z08", {
  alphaWalk: 1,
  betaCrowd: 4,
  gammaFatigue: 0.5,
  deltaScenic: 0.5,
  requireStepFree: true,
  scenicPreference: { awe: 0.5, calm: 1, intimacy: 0.8, contrast: 0.5 },
  crowdOverrides: { Z08: 0.2 },
});
const tutSurge = findScenicRoute("Z03", "Z08", {
  alphaWalk: 1,
  betaCrowd: 4,
  gammaFatigue: 0.5,
  deltaScenic: 0.5,
  requireStepFree: true,
  scenicPreference: { awe: 0.5, calm: 1, intimacy: 0.8, contrast: 0.5 },
  crowdOverrides: { Z08: 0.98 },
});
assert.ok(tutSurge.weightedCost > tutNormal.weightedCost, "Surge crowd override must raise Tutankhamun traversal cost");
assert.ok(getDefaultCrowdLevel("Z08", 1.0) > getDefaultCrowdLevel("CAVE_01", 1.0), "Tutankhamun baseline crowd must exceed Cave 01");

console.log("BARDY TASK 2 CHECKS PASSED: HERE Scenic Dijkstra, R4 step-free barrier & non-negative invariant OK.");

// Task 3 Assertions — Zero-AI 4-Algorithm Math Engine
const bardyMathPath = path.join(outDir, "lib", "bardyMath.js");
assert.ok(fs.existsSync(bardyMathPath), "Expected lib/bardyMath.ts to exist and compile");
const {
  classifyVisitor,
  solveBardyJourney,
  applyLivePivot,
  forgeScrollSignature,
  computeCrewScore,
  simulateSurgeImpact,
} = require(bardyMathPath);

// 1. Zero-vector / empty tiles guard (Review Focus #1)
const emptyClass = classifyVisitor({
  timeBudgetMin: 120,
  uberExitBufferMin: 15,
  groupChip: "solo",
  selectedTileIds: [],
  isVisit2: false,
  visitedZoneIds: [],
  isAdult18Plus: true,
  accessibilityFlags: {
    stepFree: false,
    tactileAudio: false,
    visualCaptions: false,
    lowSensory: false,
    zeroPhone: false,
  },
});
assert.equal(emptyClass.scores.length, 10, "Must score all 10 community archetypes");
assert.ok(
  emptyClass.scores.every((s) => Number.isFinite(s.similarity) && s.similarity >= 0 && s.similarity <= 1.0001),
  "All Cosine Similarity scores must be finite in [0,1]"
);
assert.equal(
  emptyClass.primaryBlendPct + emptyClass.secondaryBlendPct,
  100,
  "Primary + secondary blend must sum to 100%"
);

// 2. Step-Free guarantee across entire Orienteering plan (Review Focus #2)
const stepFreeInput = {
  timeBudgetMin: 150,
  uberExitBufferMin: 20,
  groupChip: "senior",
  selectedTileIds: ["royal_gold", "calm_gardens"],
  isVisit2: false,
  visitedZoneIds: [],
  isAdult18Plus: true,
  accessibilityFlags: {
    stepFree: true,
    tactileAudio: false,
    visualCaptions: false,
    lowSensory: false,
    zeroPhone: false,
  },
};
const stepFreePlan = solveBardyJourney(stepFreeInput);
assert.ok(stepFreePlan.stops.length >= 2, "Step-free plan must contain stops");
assert.ok(
  stepFreePlan.stops.every((s) => !s.routeToHere || s.routeToHere.stepFreeGuaranteed),
  "Every leg of a step-free journey must be R4 step-free guaranteed"
);

// 3. Ultra-tight time budget guard (Review Focus #4)
const tightPlan = solveBardyJourney({
  timeBudgetMin: 60,
  uberExitBufferMin: 15,
  groupChip: "solo",
  selectedTileIds: ["royal_gold"],
  isVisit2: false,
  visitedZoneIds: [],
  isAdult18Plus: true,
  accessibilityFlags: {
    stepFree: false,
    tactileAudio: false,
    visualCaptions: false,
    lowSensory: false,
    zeroPhone: false,
  },
});
assert.ok(tightPlan.stops.length >= 1, "Tight 60-min budget must still yield >= 1 highlight");
assert.ok(
  tightPlan.totalWalkMin + tightPlan.totalDwellMin <= 60 - 15 + 5,
  `Tight plan exceeded usable budget: walk=${tightPlan.totalWalkMin}, dwell=${tightPlan.totalDwellMin}`
);

// 4. Visit #2 unseen prioritization & all-visited graceful fallback (Review Focus #5)
const visit2Plan = solveBardyJourney({
  timeBudgetMin: 150,
  uberExitBufferMin: 15,
  groupChip: "couple",
  selectedTileIds: ["hidden_caves", "engineering"],
  isVisit2: true,
  visitedZoneIds: ["Z01", "Z02", "Z03", "Z08"],
  isAdult18Plus: true,
  accessibilityFlags: {
    stepFree: false,
    tactileAudio: false,
    visualCaptions: false,
    lowSensory: false,
    zeroPhone: false,
  },
});
assert.ok(
  visit2Plan.stops.some((s) => s.zoneId.startsWith("CAVE_") || s.zoneId === "Z09"),
  "Visit #2 must surface unseen Cave Galleries or Khufu Boat #2"
);
const allVisitedEncore = solveBardyJourney({
  timeBudgetMin: 120,
  uberExitBufferMin: 15,
  groupChip: "solo",
  selectedTileIds: ["hidden_caves"],
  isVisit2: true,
  visitedZoneIds: [
    "Z01", "Z02", "Z03", "Z04", "Z05", "Z06", "Z07", "Z08", "Z09", "Z10", "Z11",
    "COMM", "GARDENS", "CAVE_01", "CAVE_02", "CAVE_03", "CAVE_04",
  ],
  isAdult18Plus: true,
  accessibilityFlags: {
    stepFree: false,
    tactileAudio: false,
    visualCaptions: false,
    lowSensory: false,
    zeroPhone: false,
  },
});
assert.ok(allVisitedEncore.stops.length >= 2, "All-visited Visit #2 must fall back to Curator Encore instead of empty scroll");

// 5. Live 1-tap Pivots
const crowdedPivot = applyLivePivot(stepFreePlan, stepFreeInput, ["Z02"], "too_crowded");
assert.equal(crowdedPivot.activePivot, "too_crowded");
assert.ok(
  crowdedPivot.stops.some((s) => s.zoneId.startsWith("CAVE_") || s.zoneId === "Z09"),
  "Too Crowded pivot must steer toward Cave Galleries or Khufu Boat #2"
);
const restPivot = applyLivePivot(stepFreePlan, stepFreeInput, ["Z02"], "need_rest");
assert.ok(
  restPivot.stops.some((s) => s.zoneId === "COMM" || s.zoneId === "GARDENS"),
  "Need Rest pivot must include COMM (Zooba/30 North) or GARDENS"
);
const shortPivot = applyLivePivot(stepFreePlan, stepFreeInput, ["Z02"], "short_on_time");
assert.ok(
  shortPivot.totalWalkMin + shortPivot.totalDwellMin <= stepFreePlan.totalWalkMin + stepFreePlan.totalDwellMin,
  "Short on Time pivot must compress or hold total duration"
);

// 6. Deterministic FNV-1a 1-of-1 Scroll Signature
const sigA1 = forgeScrollSignature({
  archetypeId: "family_crew",
  stopIds: ["Z01", "Z02", "Z09", "COMM"],
  crewScore: 840,
  vibeStamps: ["pure_awe", "master_craft"],
  pivotUsed: "too_crowded",
});
const sigA2 = forgeScrollSignature({
  archetypeId: "family_crew",
  stopIds: ["Z01", "Z02", "Z09", "COMM"],
  crewScore: 840,
  vibeStamps: ["pure_awe", "master_craft"],
  pivotUsed: "too_crowded",
});
const sigB = forgeScrollSignature({
  archetypeId: "family_crew",
  stopIds: ["Z01", "Z02", "CAVE_01", "COMM"],
  crewScore: 840,
  vibeStamps: ["pure_awe", "master_craft"],
  pivotUsed: "too_crowded",
});
assert.equal(sigA1.scrollCode, sigA2.scrollCode, "Identical walk must yield deterministic scrollCode");
assert.notEqual(sigA1.scrollCode, sigB.scrollCode, "Even 1 different stop must yield a distinct 1-of-1 scrollCode");

// 7. Crew Score & Surge Impact sanity
const crew = computeCrewScore([95, 88], ["Z02", "CAVE_01", "COMM"], true);
assert.ok(crew.total > 800 && crew.total <= 1000, "Crew score must combine Eye + Hidden + Pace <= 1000");
const surge = simulateSurgeImpact(35000);
assert.ok(surge.tutOverflowDiverted > 0 && surge.netProfitPerVisitorEgp > 0, "Surge impact must show diversion & positive margin");

// 8. Regression: Pivots with completed stops must STILL respect T_max - T_exit strictly (Critical #2)
const pivotTightInput = {
  timeBudgetMin: 140,
  uberExitBufferMin: 20,
  groupChip: "family",
  selectedTileIds: ["royal_gold", "hidden_caves"],
  isVisit2: false,
  visitedZoneIds: [],
  isAdult18Plus: true,
  accessibilityFlags: {
    stepFree: true,
    tactileAudio: false,
    visualCaptions: false,
    lowSensory: false,
    zeroPhone: false,
  },
};
const base140 = solveBardyJourney(pivotTightInput);
const pivotWithDone = applyLivePivot(base140, pivotTightInput, ["Z01", "Z02", "Z03", "Z04"], "too_crowded");
const exitWalk = pivotWithDone.exitRouteToGate2 ? pivotWithDone.exitRouteToGate2.totalMinutes : 0;
assert.ok(
  pivotWithDone.totalWalkMin + pivotWithDone.totalDwellMin + exitWalk <= 140 - 20,
  `Pivot with completed stops overran usable budget: walk=${pivotWithDone.totalWalkMin}, dwell=${pivotWithDone.totalDwellMin}, exit=${exitWalk}, max=${140 - 20}`
);

// 9. "Running out of time": remaining stops + walk to Gate 2 never exceed the minutes left
for (const done of [["Z01"], ["Z01", "Z02"], ["Z02", "Z03", "Z08"]]) {
  for (const minutesLeft of [30, 60, 90]) {
    for (const vibeFocus of [null, "gold", "quiet", "food", "tech"]) {
      const trimmed = solveBardyJourney({ ...pivotTightInput, timeBudgetMin: 300, minutesLeft, vibeFocus }, {}, null, done);
      const ids = trimmed.stops.map((s) => s.zoneId);
      assert.equal(new Set(ids).size, ids.length, `Duplicate stop in trimmed route: ${ids}`);
      assert.deepEqual(trimmed.stops.slice(0, done.length).map((s) => s.zoneId), done, "Completed stops must stay pinned");
      const rest = trimmed.stops.slice(done.length);
      const restMin =
        rest.reduce((sum, s) => sum + s.walkFromPrevMin + s.dwellMin, 0) +
        (trimmed.exitRouteToGate2 ? trimmed.exitRouteToGate2.totalMinutes : 0);
      assert.ok(
        restMin <= minutesLeft,
        `Trim to ${minutesLeft}m (done=${done}, vibe=${vibeFocus}) overran: ${restMin}m`
      );
    }
  }
}
const quietVibe = solveBardyJourney({ ...pivotTightInput, timeBudgetMin: 300, vibeFocus: "quiet" }, {}, null, ["Z01"]);
assert.ok(
  quietVibe.stops.slice(1).some((s) => s.zoneId.startsWith("CAVE_") || s.zoneId === "Z09"),
  "Quiet vibe must pull a hidden cave or Khufu boat into the remaining route"
);

console.log("BARDY TASK 3 CHECKS PASSED: 10-Archetype Cosine, Scenic Orienteering, Pivots, Visit #2, FNV-1a 1-of-1 & Crew Math OK.");

// 9. 24D Artifact Matching Engine (Kenji Sato, Online Rocchio, Fastest-Next-Stop Need Interrupt & 18 Unique Challenges)
const {
  rankArtifactsForVisitor,
  findFastestNeedRelief,
  GEM_ARTIFACT_CATALOG,
} = require(path.join(outDir, "lib", "artifactMatchingEngine.js"));
const { ALL_GEM_ZONE_IDS, getZoneChallenge } = require(path.join(outDir, "lib", "zoneChallenges.js"));

assert.equal(GEM_ARTIFACT_CATALOG.length, 24, "Expected 24 verified GEM artifacts & spaces");

const kenjiBase = rankArtifactsForVisitor({
  nationality: "japanese",
  career: "engineer",
  hobby: "music",
  groupChip: "senior",
  stepFree: true,
  lowSensory: false,
  visitedZoneIds: [],
  sentimentByZone: {},
});
assert.equal(
  kenjiBase.ranked[0].artifact.id,
  "ART-017",
  `Kenji Sato #1 artifact match must be ART-017 Khufu Solar Boats, got ${kenjiBase.ranked[0].artifact.id}`
);
const kenjiTut = kenjiBase.ranked.find((r) => r.artifact.id === "ART-013");
const kenjiHathor = kenjiBase.ranked.find((r) => r.artifact.id === "CAVE-03");
assert.ok(
  kenjiHathor.scoreR > kenjiTut.scoreR,
  "Kenji must rank acoustic Cave 3 Hathor higher than crowded Tutankhamun Mask"
);

// Online Rocchio preference update: Liking Z09 & Disliking Z08 boosts quiet craft/caves
const kenjiRocchio = rankArtifactsForVisitor({
  nationality: "japanese",
  career: "engineer",
  hobby: "music",
  groupChip: "senior",
  stepFree: true,
  lowSensory: false,
  visitedZoneIds: [],
  sentimentByZone: { Z09: "liked", Z08: "disliked" },
});
assert.equal(kenjiRocchio.rocchioAppliedCount, 2, "Rocchio must apply 2 live hall reactions");
const khufuAfter = kenjiRocchio.ranked.find((r) => r.artifact.id === "ART-017");
const tutAfter = kenjiRocchio.ranked.find((r) => r.artifact.id === "ART-013");
assert.ok(
  khufuAfter.scoreR > kenjiBase.ranked[0].scoreR,
  "Rocchio update after liking Z09 must strictly boost Khufu Boat affinity"
);
assert.ok(
  tutAfter.scoreR < kenjiTut.scoreR,
  "Rocchio update after disliking Z08 must strictly lower Tutankhamun affinity"
);

// Fastest-Next-Stop Need Interrupt (Hard Rule: shortest step-free path from Z08 when Hungry -> COMM in 4m)
const hungryFromTut = findFastestNeedRelief("Z08", "hungry", true);
assert.ok(hungryFromTut, "Fastest hungry relief from Z08 must exist");
assert.equal(hungryFromTut.zoneId, "COMM", "Fastest food relief from Z08 must be COMM");
assert.equal(hungryFromTut.walkMin, 4, "Step-free Z08->COMM express lift must take 4m");

// 18/18 unique bilingual zone challenges
const enQs = new Set(ALL_GEM_ZONE_IDS.map((id) => getZoneChallenge(id).questionEn));
const arQs = new Set(ALL_GEM_ZONE_IDS.map((id) => getZoneChallenge(id).questionAr));
assert.equal(enQs.size, 18, "All 18 GEM zones must have unique English challenge questions");
assert.equal(arQs.size, 18, "All 18 GEM zones must have unique Arabic challenge questions");

// 10. Tourist-to-Artifact Relation Matrix drives distinct suggested paths & explicit culture/career prose
const { getPersonalBridge } = require(path.join(outDir, "lib", "personalBridges.js"));
assert.ok(
  kenjiBase.ranked[0].relations.culturePct > 0 && kenjiBase.ranked[0].relations.careerPct > 0,
  "Matrix must expose per-dimension culture and career relation scores"
);
const euroDocMatch = rankArtifactsForVisitor({
  nationality: "european",
  career: "doctor",
  hobby: "food",
  groupChip: "family",
  stepFree: false,
  lowSensory: false,
  visitedZoneIds: [],
  sentimentByZone: {},
});
const kenjiPath = solveBardyJourney(
  {
    timeBudgetMin: 150,
    uberExitBufferMin: 15,
    groupChip: "senior",
    selectedTileIds: ["engineering", "hidden_caves"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: true, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
  },
  undefined,
  null,
  [],
  kenjiBase.zoneAffinities
);
const euroDocPath = solveBardyJourney(
  {
    timeBudgetMin: 150,
    uberExitBufferMin: 15,
    groupChip: "family",
    selectedTileIds: ["calm_gardens"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: false, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
  },
  undefined,
  null,
  [],
  euroDocMatch.zoneAffinities
);
assert.notDeepEqual(
  kenjiPath.stops.map((s) => s.zoneId),
  euroDocPath.stops.map((s) => s.zoneId),
  "Different tourist profiles must yield distinct suggested paths from the relation matrix"
);
const sarahBridge = getPersonalBridge("Z02", "european", "engineer", "photography");
assert.ok(
  /european/i.test(sarahBridge.text_en) && /engineer/i.test(sarahBridge.text_en),
  `Personal bridge must explicitly mention both culture and career, got: ${sarahBridge.text_en}`
);

// 11. Kindred King/Pharaoh matches visitor data packet
const { matchKindredPharaoh } = require(path.join(outDir, "lib", "hieroglyphs.js"));
const pharaohJpEng = matchKindredPharaoh("icon_chaser", ["Z01", "Z02"], {
  nationality: "japanese",
  career: "engineer",
  hobby: "crafts",
  groupChip: "solo",
});
const pharaohEuroDoc = matchKindredPharaoh("icon_chaser", ["Z01", "Z02"], {
  nationality: "european",
  career: "doctor",
  hobby: "food",
  groupChip: "senior",
  stepFree: true,
});
const pharaohUsBiz = matchKindredPharaoh("icon_chaser", ["Z01", "Z02"], {
  nationality: "american",
  career: "business",
  hobby: "photography",
  groupChip: "solo",
});
const pharaohFamily = matchKindredPharaoh("icon_chaser", ["Z01", "Z02"], {
  nationality: "global",
  career: "student",
  hobby: "photography",
  groupChip: "family",
});
assert.equal(pharaohJpEng.id, "khufu", "Japanese Engineer should match King Khufu");
assert.equal(pharaohEuroDoc.id, "hatshepsut", "European Doctor should match Queen Hatshepsut");
assert.equal(pharaohUsBiz.id, "ramesses", "American Business Leader should match King Ramesses II");
assert.equal(pharaohFamily.id, "tutankhamun", "Family Student should match King Tutankhamun");
assert.ok(
  /Japanese/i.test(pharaohJpEng.connection_en) && /Engineer/i.test(pharaohJpEng.connection_en),
  "Pharaoh connection text must reference the visitor's data packet"
);

// 12. Approach A: 18/18 unique zone image files on disk + 4 distinct transition images + 0 duplicate imageUrls per PhotoHopRoute
const { ZONE_PHOTOS, TRANSITION_PHOTOS } = require(path.join(outDir, "lib", "zonePhotos.js"));
const { buildPhotoHopRoute } = require(path.join(outDir, "lib", "photoHopRoutes.js"));

const zoneIds = Object.keys(ZONE_PHOTOS);
assert.equal(zoneIds.length, 18, "ZONE_PHOTOS must map all 18 canonical GEM zones");
const uniqueZoneSrcs = new Set(zoneIds.map((id) => ZONE_PHOTOS[id].src));
assert.equal(
  uniqueZoneSrcs.size,
  18,
  `All 18 zones must have unique image paths (found ${uniqueZoneSrcs.size})`
);
for (const photo of [...Object.values(ZONE_PHOTOS), ...Object.values(TRANSITION_PHOTOS)]) {
  const rel = photo.src.replace(/^\//, "");
  const fullPath = path.join(rootDir, "public", rel);
  assert.ok(fs.existsSync(fullPath), `Missing image on disk: public/${rel}`);
  const sizeKb = fs.statSync(fullPath).size / 1024;
  assert.ok(sizeKb <= 250, `Image exceeds 250KB budget: public/${rel} (${Math.round(sizeKb)}KB)`);
}
for (const tPhoto of Object.values(TRANSITION_PHOTOS)) {
  assert.ok(
    !uniqueZoneSrcs.has(tPhoto.src),
    `Transition image ${tPhoto.src} must not duplicate any zone photo`
  );
}
for (const fromId of zoneIds) {
  for (const toId of zoneIds) {
    if (fromId === toId) continue;
    const hop = buildPhotoHopRoute(fromId, toId, 4, true);
    const urls = hop.steps.map((s) => s.imageUrl);
    const uniqueUrls = new Set(urls);
    assert.equal(
      uniqueUrls.size,
      urls.length,
      `Duplicate imageUrl found in PhotoHopRoute ${fromId}->${toId}: ${urls.join(", ")}`
    );
  }
}

// 13. "I'm Interested — Similar Nearby" gravity-decayed similarity + live Like/Dislike route adaptation
const interestedFromCave1 = findFastestNeedRelief("CAVE_01", "interested", true, []);
assert.ok(interestedFromCave1, "I'm Interested pivot must find a similar nearby zone from CAVE_01");
assert.ok(
  interestedFromCave1.zoneId !== "CAVE_01" && /trait match/.test(interestedFromCave1.reasonEn),
  `Expected similar nearby hall with trait match %, got ${JSON.stringify(interestedFromCave1)}`
);

const likeBoosted = rankArtifactsForVisitor({
  nationality: "global",
  career: "none",
  hobby: "none",
  groupChip: "solo",
  stepFree: false,
  lowSensory: false,
  visitedZoneIds: [],
  sentimentByZone: { CAVE_01: "liked" },
});
const dislikeShifted = rankArtifactsForVisitor({
  nationality: "global",
  career: "none",
  hobby: "none",
  groupChip: "solo",
  stepFree: false,
  lowSensory: false,
  visitedZoneIds: [],
  sentimentByZone: { CAVE_01: "disliked" },
});
const routeAfterLike = solveBardyJourney(
  {
    timeBudgetMin: 150,
    uberExitBufferMin: 15,
    groupChip: "solo",
    selectedTileIds: ["royal_gold", "hidden_caves"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: false, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
  },
  undefined,
  null,
  ["Z01"],
  likeBoosted.zoneAffinities
);
const routeAfterDislike = solveBardyJourney(
  {
    timeBudgetMin: 150,
    uberExitBufferMin: 15,
    groupChip: "solo",
    selectedTileIds: ["royal_gold", "hidden_caves"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: false, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
  },
  { CAVE_01: 0.96 },
  null,
  ["Z01"],
  dislikeShifted.zoneAffinities
);
assert.notDeepEqual(
  routeAfterLike.stops.map((s) => s.zoneId),
  routeAfterDislike.stops.map((s) => s.zoneId),
  "Liking vs. disliking a hall must dynamically change the remaining route"
);

// Age factor: kids pull in the Children's Museum even solo; seniors rest; bridges switch to kid tone
const ageBase = { ...pivotTightInput, groupChip: "solo", timeBudgetMin: 240, accessibilityFlags: { ...pivotTightInput.accessibilityFlags, stepFree: false } };
const kidPlan = solveBardyJourney({ ...ageBase, ageBracket: "kid_6_12" });
const adultPlan = solveBardyJourney({ ...ageBase, ageBracket: "adult_25_59" });
assert.ok(kidPlan.stops.some((s) => s.zoneId === "Z10"), "Kid age bracket must include the Children's Museum");
assert.ok(!adultPlan.stops.some((s) => s.zoneId === "Z10"), "Solo adult must not be routed to the Children's Museum");
const seniorPlan = solveBardyJourney({ ...ageBase, ageBracket: "senior_60_plus" });
assert.ok(seniorPlan.stops.some((s) => s.isRestBreak), "Senior age bracket must get a rest break");
const kidBridge = getPersonalBridge("Z09", "european", "engineer", "photography", "kid_6_12");
const adultBridge = getPersonalBridge("Z09", "european", "engineer", "photography");
assert.ok(kidBridge.text_en !== adultBridge.text_en && kidBridge.text_ar !== adultBridge.text_ar, "Kid bridge must change tone in EN and AR");

// "What is happening today?" — one time-aware source; "+ Add to My Walk" splices the event zone in
const { happeningAt } = require(path.join(outDir, "lib", "scenicProfiles.js"));
const sundayNoon = happeningAt(new Date(2026, 11, 13, 12, 0)); // Sun 13 Dec 2026
assert.equal(sundayNoon.find((h) => h.event.id === "children").nextStartMin, 13 * 60, "Children's Museum opens 13:00 Sun–Thu");
const mrSlot = sundayNoon.find((h) => h.event.id === "mr_pyramids");
assert.ok(mrSlot && mrSlot.nextStartMin % 15 === 0 && mrSlot.nextStartMin >= 12 * 60, "HoloLens slots are on the 15-min grid");
assert.equal(happeningAt(new Date(2026, 11, 13, 19, 0)).length, 0, "Nothing listed after Sunday closing");
assert.ok(happeningAt(new Date(2026, 11, 9, 20, 0)).some((h) => h.event.id === "hours"), "Wednesday evening hours run to 21:00");
const addedPlan = solveBardyJourney({ ...ageBase, addedZoneIds: ["Z11"] });
assert.ok(addedPlan.stops.some((s) => s.zoneId === "Z11"), "+ Add to My Walk must splice the event zone into the route");

// The brief's own example: 2 hours + interest in Tutankhamun must actually include Tutankhamun
const royal120 = solveBardyJourney({ ...ageBase, timeBudgetMin: 120, selectedTileIds: ["royal_gold"] });
assert.ok(royal120.stops.some((s) => s.zoneId === "Z08"), `Royal Gold 120m must include Z08: ${royal120.stops.map((s) => s.zoneId)}`);
assert.ok(royal120.totalWalkMin + royal120.totalDwellMin <= 120, "Royal Gold 120m must stay in budget");
const royalLowSensory = solveBardyJourney({ ...ageBase, timeBudgetMin: 120, selectedTileIds: ["royal_gold"], accessibilityFlags: { ...ageBase.accessibilityFlags, lowSensory: true } });
assert.ok(!royalLowSensory.stops.some((s) => s.zoneId === "Z08"), "Low-sensory visitors still avoid packed Tutankhamun");

// 4 jury scenarios from the problem statement produce 4 genuinely different, on-brief routes
const { JURY_SCENARIOS } = require(path.join(outDir, "lib", "personalBridges.js"));
const juryRoutes = {};
for (const sc of JURY_SCENARIOS) {
  const scInput = {
    ...ageBase,
    groupChip: sc.groupChip,
    timeBudgetMin: sc.timeBudgetMin,
    selectedTileIds: sc.selectedTileIds,
    ageBracket: sc.ageBracket,
    vibeFocus: sc.vibeFocus,
    addedZoneIds: sc.addedZoneIds,
  };
  const match = rankArtifactsForVisitor({
    nationality: sc.nationality, career: sc.career, hobby: sc.hobby, groupChip: sc.groupChip,
    stepFree: false, lowSensory: false, visitedZoneIds: [], sentimentByZone: {}, ageBracket: sc.ageBracket,
  });
  const p = solveBardyJourney(scInput, {}, null, [], match.zoneAffinities);
  juryRoutes[sc.id] = p.stops.map((s) => s.zoneId);
  assert.ok(p.totalWalkMin + p.totalDwellMin <= sc.timeBudgetMin, `${sc.id} overran its ${sc.timeBudgetMin}m budget`);
}
assert.ok(juryRoutes.tut_2h.includes("Z08"), `2-hour Tutankhamun focus must include Z08: ${juryRoutes.tut_2h}`);
assert.ok(juryRoutes.family_day.includes("Z10"), `Family day must include the Children's Museum: ${juryRoutes.family_day}`);
assert.ok(juryRoutes.arch_tech.includes("Z11"), `Tech/HoloLens visitor must include Z11: ${juryRoutes.arch_tech}`);
assert.ok(juryRoutes.history_first.some((z) => /^Z0[4-7]$/.test(z)), `History lover must walk the Main Galleries: ${juryRoutes.history_first}`);
assert.equal(new Set(Object.values(juryRoutes).map((r) => r.join(","))).size, 4, "All 4 jury scenarios must get different routes");

console.log("BARDY TASK 4 CHECKS PASSED: 24D IDF Matching (Kenji #1=Khufu), Matrix-Driven Paths, Explicit Culture/Career Bridges, 18/18 Unique Zone Images & 0 Duplicate Route Photos (306 pairs), Interested Nearby Pivot & Live Like/Dislike Rerouting, Rocchio, Fastest-Next-Stop (Z08->COMM 4m) & 18/18 Unique Challenges OK.");

// 14. Stage 5 Checks: 7 Material-Impact Stations (S1–S7), 10 Real Photo-Permitted GEM Monarchs (incl. Niche Kings) & Personalized Wrapped Copy
const { PHYSICAL_STATIONS, getStationForZone } = require(path.join(outDir, "lib", "physicalStations.js"));
const {
  ASSIGNED_GEM_KINGS,
  pickAssignedKingsForRoute,
  buildPersonalizedWrappedCopy,
} = require(path.join(outDir, "lib", "assignedKings.js"));
const { SCENIC_ZONE_META } = require(path.join(outDir, "lib", "scenicProfiles.js"));

assert.equal(PHYSICAL_STATIONS.length, 7, "Must define exactly 7 Material-Impact Physical Stations (S1–S7)");
const s4 = getStationForZone("Z08");
assert.ok(s4 && s4.code === "S4" && s4.faq006NoCamera === true, "S4 at Z08 must enforce FAQ-006 no-camera conservation");
assert.ok(getStationForZone("CAVE_01")?.code === "S7", "Hidden Caves must map to S7 Dry-Rub Relief");

assert.ok(ASSIGNED_GEM_KINGS.length >= 10, "Must include iconic + authentic niche GEM monarchs");
const nicheCount = ASSIGNED_GEM_KINGS.filter((k) => k.isNiche).length;
assert.ok(nicheCount >= 5, `Expected >= 5 niche GEM monarchs inside the museum, got ${nicheCount}`);
for (const king of ASSIGNED_GEM_KINGS) {
  assert.equal(king.photoPermitted, true, `Assigned King ${king.id} must be photo-permitted`);
  assert.ok(!king.validZoneIds.includes("Z08"), `Assigned King ${king.id} must NEVER include no-photo Z08`);
  for (const zid of king.validZoneIds) {
    assert.equal(
      SCENIC_ZONE_META[zid]?.photoPermitted,
      true,
      `Zone ${zid} for King ${king.id} must be photoPermitted in SCENIC_ZONE_META`
    );
  }
}

const kenjiKings = pickAssignedKingsForRoute(["Z01", "Z02", "Z03", "Z09"], 2, {
  career: "engineer",
  nationality: "japanese",
});
assert.equal(kenjiKings[0].id, "khufu", "Engineer on Z09 route should receive King Khufu");

const kenjiWrapped = buildPersonalizedWrappedCopy({
  visitorName: "KENJI",
  nationality: "japanese",
  career: "engineer",
  hobby: "crafts",
  groupChip: "senior",
  stepFree: true,
  crewNames: ["KENJI", "Mom Fumiko"],
  primaryKing: kenjiKings[0],
  topHallLabelEn: "Khufu's Boats Museum",
  topHallLabelAr: "متحف مراكب خوفو",
  stampedCount: 3,
  estKm: "2.1",
  selfiesCount: 1,
});
const familyWrapped = buildPersonalizedWrappedCopy({
  visitorName: "AMINA",
  nationality: "egyptian",
  career: "business",
  hobby: "photography",
  groupChip: "family",
  stepFree: false,
  crewNames: ["AMINA", "OMAR"],
  primaryKing: ASSIGNED_GEM_KINGS[0],
  topHallLabelEn: "Grand Hall — Ramesses II",
  topHallLabelAr: "البهو العظيم — رمسيس الثاني",
  stampedCount: 2,
  estKm: "1.8",
  selfiesCount: 0,
});
assert.notEqual(
  kenjiWrapped.royalHeadlineEn,
  familyWrapped.royalHeadlineEn,
  "Personalized Wrapped headlines must differ cleanly between Kenji and Cairo Family"
);
assert.ok(
  /You contributed to the GEM experience/i.test(kenjiWrapped.contributionSubtitleEn),
  "Wrapped must include the GEM contributor subtitle"
);

// Task 10: copy variety — consecutive stops never open with the same 3 words (EN & AR), across 8 profiles
const prefix3 = (txt) => txt.trim().split(/\s+/).slice(0, 3).join(" ");
const varietyProfiles = [
  ["european", "engineer", "photography"], ["japanese", "engineer", "music"], ["egyptian", "doctor", "food"],
  ["american", "business", "sports"], ["chinese", "artist", "crafts"], ["arab_gulf", "educator", "sailing"],
  ["global", "none", "none"], ["european", "student", "photography"],
];
const allBridgeZones = ["Z01","Z02","Z03","Z04","Z05","Z06","Z07","Z08","Z09","Z10","Z11","COMM","GARDENS","CAVE_01","CAVE_02","CAVE_03","CAVE_04"];
for (const [nat, car, hob] of varietyProfiles) {
  const routes = [allBridgeZones];
  for (const budget of [90, 180, 300]) {
    routes.push(solveBardyJourney({ ...ageBase, timeBudgetMin: budget }, {}, null, [], rankArtifactsForVisitor({
      nationality: nat, career: car, hobby: hob, groupChip: "solo", stepFree: false, lowSensory: false, visitedZoneIds: [], sentimentByZone: {},
    }).zoneAffinities).stops.map((s) => s.zoneId));
  }
  for (const route of routes) {
    for (const key of ["text_en", "text_ar"]) {
      for (let i = 1; i < route.length; i++) {
        const a = prefix3(getPersonalBridge(route[i - 1], nat, car, hob)[key]);
        const b = prefix3(getPersonalBridge(route[i], nat, car, hob)[key]);
        assert.notEqual(a, b, `${nat}/${car}/${hob} ${key}: ${route[i - 1]} -> ${route[i]} both open with "${a}"`);
      }
    }
  }
}

// Exit-only BARDY rule: any station copy that mentions the BARDY must place it at Gate 2 / exit
for (const st of PHYSICAL_STATIONS) {
  const en = JSON.stringify(st), mentions = /BARDY|بردي/.test(en);
  if (mentions) assert.ok(/Gate 2|exit|بوابة 2|الخروج/i.test(en), `Station ${st.code} implies holding a BARDY mid-visit`);
}

console.log("BARDY TASK 5 CHECKS PASSED: S1-S7 Material-Impact Stations (S4 FAQ-006 OK), 10 Real Photo-Permitted GEM Monarchs (5 Iconic + 5 Niche), & Personalized Wrapped Copy OK.");
