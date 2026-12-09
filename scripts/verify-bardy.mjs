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

console.log("BARDY TASK 4 CHECKS PASSED: 24D IDF Matching (Kenji #1=Khufu), Rocchio, Fastest-Next-Stop (Z08->COMM 4m) & 18/18 Unique Challenges OK.");
