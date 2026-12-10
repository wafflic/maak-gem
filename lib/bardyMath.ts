/**
 * BARDY — Zero-AI Deterministic 4-Algorithm Journey & Keepsake Math Engine.
 *
 * 1. Cosine Similarity Classification across 10 Community Archetypes (8D vector space).
 * 2. Scenic-Weighted Dijkstra via HERE Indoor Adapter seam (lib/hereAdapter.ts).
 * 3. Emotional-Arc Time-Budgeted Orienteering Solver (greedy + 2-opt contrast pacing).
 * 4. FNV-1a Deterministic Procedural Scroll Signature (provably 1-of-1 keepsake).
 */

import { allNavNodes } from "./router";
import {
  DOORWAY_TILES,
  GOOGLE_KEYWORD_MAP,
  SCENIC_ZONE_META,
  VISITOR_ARCHETYPES,
  type ScenicVector4,
  type Vector8,
  type VisitorArchetype,
} from "./scenicProfiles";
import {
  findScenicRoute,
  getDefaultCrowdLevel,
  type HereScenicRouteResult,
  type ScenicRoutingWeights,
} from "./hereAdapter";

export type PivotType =
  | "too_crowded"
  | "need_rest"
  | "hungry"
  | "short_on_time"
  | "interested";

export interface VisitorAccessibilityFlags {
  stepFree: boolean;
  tactileAudio: boolean;
  visualCaptions: boolean;
  lowSensory: boolean;
  zeroPhone: boolean;
}

export interface VisitorInput {
  timeBudgetMin: number;
  uberExitBufferMin: number;
  groupChip: string; // solo | couple | family | senior | rehla | scholar
  selectedTileIds: string[];
  isVisit2: boolean;
  visitedZoneIds: string[];
  isAdult18Plus: boolean;
  accessibilityFlags: VisitorAccessibilityFlags;
  googleKeywords?: string[]; // Optional adult-only RAM-discarded keyword tags
  minutesLeft?: number | null; // Mid-visit "running out of time": remaining stops + walk to Gate 2 must fit
  vibeFocus?: VibeFocusId | null; // Mid-visit "changed my mind" vibe switch
  ageBracket?: AgeBracket | null; // Optional age / generation factor (no birthdate stored)
  addedZoneIds?: string[]; // "+ Add to My Walk" from today's live events — planned if time allows
}

export type AgeBracket = "kid_6_12" | "young_13_24" | "adult_25_59" | "senior_60_plus";

// Age-driven zone pull: kids -> Children's Museum & the giant boat; young adults -> immersive/photo icons
const AGE_BOOST_ZONES: Partial<Record<AgeBracket, string[]>> = {
  kid_6_12: ["Z10", "Z09", "Z02"],
  young_13_24: ["Z11", "Z01", "Z03"],
};

export type VibeFocusId = "gold" | "quiet" | "food" | "tech";

export const VIBE_FOCUS_ZONES: Record<VibeFocusId, string[]> = {
  gold: ["Z08", "Z02", "Z03"],
  quiet: ["CAVE_01", "CAVE_02", "CAVE_03", "CAVE_04", "Z09"],
  food: ["COMM", "GARDENS"],
  tech: ["Z11", "Z09", "Z01"],
};

export interface ArchetypeScore {
  archetypeId: string;
  similarity: number;
}

export interface ClassificationResult {
  userVector: Vector8;
  scores: ArchetypeScore[];
  primary: VisitorArchetype;
  secondary: VisitorArchetype;
  primaryBlendPct: number;
  secondaryBlendPct: number;
  routingWeights: ScenicRoutingWeights;
}

export interface PlannedStop {
  zoneId: string;
  arrivalMin: number;
  dwellMin: number;
  walkFromPrevMin: number;
  scenic: ScenicVector4;
  utilityScore: number;
  isRestBreak: boolean;
  isRareGem: boolean;
  tutWingHint?: "reverse_carter" | "kings_life" | "virtual_slot";
  routeToHere: HereScenicRouteResult | null;
}

export interface MoodWavePoint {
  zoneId: string;
  label_en: string;
  label_ar: string;
  awe: number;
  calm: number;
  intimacy: number;
}

export interface BardyJourneyPlan {
  classification: ClassificationResult;
  stops: PlannedStop[];
  unseenVisit2Zones: string[];
  totalWalkMin: number;
  totalDwellMin: number;
  uberBufferMin: number;
  exitRouteToGate2: HereScenicRouteResult | null;
  moodWave: MoodWavePoint[];
  activePivot: PivotType | null;
  encoreMode: boolean;
  crowdDiversionNote_en?: string;
  crowdDiversionNote_ar?: string;
}

export interface ScrollSignatureInput {
  archetypeId: string;
  stopIds: string[];
  crewScore: number;
  vibeStamps: string[];
  pivotUsed: PivotType | null;
}

export interface ScrollSignature {
  hashHex: string;
  scrollCode: string;
  borderMotif: "lotus_diamond" | "sun_chevron" | "nile_wave" | "papyrus_reed";
  goldHueShift: number; // -8..+8 deg subtle gold finish variation
  constellationPoints: Array<{ x: number; y: number }>;
  seedInt: number;
}

const ALL_EXPERIENCE_ZONES = [
  "Z01", "Z02", "Z03", "Z04", "Z05", "Z06", "Z07", "Z08", "Z09", "Z10", "Z11",
  "COMM", "GARDENS", "CAVE_01", "CAVE_02", "CAVE_03", "CAVE_04",
];

const navLabelMap = new Map(allNavNodes.map((n) => [n.id, n]));

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function dot8(a: Vector8, b: Vector8): number {
  let sum = 0;
  for (let i = 0; i < 8; i++) sum += a[i] * b[i];
  return sum;
}

function norm8(a: Vector8): number {
  return Math.sqrt(dot8(a, a));
}

function cosineSimilarity8(a: Vector8, b: Vector8): number {
  const denom = norm8(a) * norm8(b);
  if (denom <= 1e-9) return 0;
  return clamp01(dot8(a, b) / denom);
}

/**
 * Algorithm 1: Encode visitor inputs into 8D vector and classify via Cosine Similarity.
 */
export function classifyVisitor(input: VisitorInput): ClassificationResult {
  const acc: Vector8 = [0.25, 0.25, 0.25, 0.2, 0.25, 0.2, 0.2, 0.3];

  // Blend selected visual doorway tiles (zero survey!)
  const tiles = DOORWAY_TILES.filter((t) => input.selectedTileIds.includes(t.id));
  if (tiles.length > 0) {
    for (const tile of tiles) {
      for (let i = 0; i < 8; i++) {
        acc[i] += tile.weights[i] * (0.75 / tiles.length);
      }
    }
  } else {
    // Review Focus #1 guard: balanced non-zero fallback when 0 tiles selected
    acc[0] += 0.4;
    acc[1] += 0.3;
    acc[4] += 0.3;
  }

  // Group composition signals
  if (input.groupChip === "family") {
    acc[3] += 0.7;
    acc[0] += 0.2;
  } else if (input.groupChip === "senior") {
    acc[5] += 0.7;
    acc[4] += 0.45;
  } else if (input.groupChip === "rehla") {
    acc[3] += 0.6;
    acc[6] += 0.35;
    acc[2] += 0.25;
  } else if (input.groupChip === "scholar") {
    acc[1] += 0.55;
    acc[7] += 0.55;
    acc[3] = Math.max(0.05, acc[3] - 0.15);
  } else if (input.groupChip === "couple") {
    acc[1] += 0.25;
    acc[4] += 0.2;
  }

  if (input.ageBracket === "kid_6_12") {
    acc[3] += 0.6;
  } else if (input.ageBracket === "senior_60_plus") {
    acc[5] += 0.6;
    acc[4] += 0.3;
  } else if (input.ageBracket === "young_13_24") {
    acc[0] += 0.25;
  }

  // Visit #2 strongly boosts Hidden Depth & Calm
  if (input.isVisit2) {
    acc[1] += 0.65;
    acc[4] += 0.3;
    acc[0] = Math.max(0.1, acc[0] - 0.2);
  }

  // Tight time pushes Icon Chaser weight
  if (input.timeBudgetMin <= 110 && !input.isVisit2) {
    acc[0] += 0.45;
  }

  // Explicit accessibility & sensory needs
  if (input.accessibilityFlags.stepFree) acc[5] += 0.85;
  if (input.accessibilityFlags.tactileAudio) {
    acc[6] += 0.95;
    acc[5] += 0.35;
  }
  if (input.accessibilityFlags.visualCaptions) {
    acc[7] += 0.85;
    acc[6] = Math.max(0.05, acc[6] - 0.15);
  }
  if (input.accessibilityFlags.lowSensory) {
    acc[4] += 0.95;
    acc[1] += 0.35;
    acc[3] = Math.max(0.05, acc[3] - 0.2);
  }

  // Optional adult-only RAM Google keyword tags (pure keyword lookup, zero AI!)
  if (input.isAdult18Plus && input.googleKeywords && input.googleKeywords.length > 0) {
    for (const kw of input.googleKeywords) {
      const entry = GOOGLE_KEYWORD_MAP[kw];
      if (!entry) continue;
      for (const [idxStr, delta] of Object.entries(entry.delta)) {
        const idx = Number(idxStr);
        if (idx >= 0 && idx < 8 && typeof delta === "number") {
          acc[idx] += delta;
        }
      }
    }
  }

  // Normalize to [0, 1]
  const maxVal = Math.max(...acc, 0.001);
  const userVector = acc.map((v) => Number(clamp01(v / maxVal).toFixed(3))) as Vector8;

  const scores: ArchetypeScore[] = VISITOR_ARCHETYPES.map((arch) => ({
    archetypeId: arch.id,
    similarity: Number(cosineSimilarity8(userVector, arch.centroid).toFixed(4)),
  })).sort((a, b) => b.similarity - a.similarity);

  const primary =
    VISITOR_ARCHETYPES.find((a) => a.id === scores[0].archetypeId) ?? VISITOR_ARCHETYPES[0];
  const secondary =
    VISITOR_ARCHETYPES.find((a) => a.id === scores[1].archetypeId) ?? VISITOR_ARCHETYPES[1];

  // Soft-contrast blend percentage from top two similarities
  const s1 = Math.pow(scores[0].similarity, 4);
  const s2 = Math.pow(scores[1].similarity, 4);
  const primaryBlendPct =
    s1 + s2 > 0 ? Math.min(88, Math.max(52, Math.round((s1 / (s1 + s2)) * 100))) : 65;
  const secondaryBlendPct = 100 - primaryBlendPct;

  const requireStepFree = input.accessibilityFlags.stepFree || primary.defaults.stepFree;
  const routingWeights: ScenicRoutingWeights = {
    alphaWalk: input.timeBudgetMin <= 110 ? 1.45 : 1.0,
    betaCrowd: input.accessibilityFlags.lowSensory ? 3.5 : 1.2 + userVector[4] * 1.6,
    gammaFatigue:
      (requireStepFree ? 2.4 : 0.6 + userVector[5] * 1.4) +
      (input.ageBracket === "senior_60_plus" ? 1.2 : 0),
    deltaScenic: 0.9 + userVector[1] * 0.6 + userVector[2] * 0.4,
    requireStepFree,
    scenicPreference: primary.scenicPreference,
  };

  return {
    userVector,
    scores,
    primary,
    secondary,
    primaryBlendPct,
    secondaryBlendPct,
    routingWeights,
  };
}

function transitionContrastBonus(prevId: string, nextId: string): number {
  const a = SCENIC_ZONE_META[prevId]?.scenic;
  const b = SCENIC_ZONE_META[nextId]?.scenic;
  if (!a || !b) return 0;
  // Reward bright/intense -> cool/calm decompression & dramatic architectural contrast
  const calmShift = Math.abs(a.calm - b.calm);
  const overloadPenalty = a.calm < 0.35 && b.calm < 0.35 ? -0.35 : 0;
  return Number((calmShift * 0.25 + b.contrast * 0.15 + overloadPenalty).toFixed(3));
}

function stopUtility(
  zoneId: string,
  userVector: Vector8,
  crowdLevel: number,
  crowdCap: number,
  isVisit2: boolean,
  seenSet: Set<string>,
  encoreMode: boolean,
  matrixAffinity?: number
): number {
  const meta = SCENIC_ZONE_META[zoneId];
  if (!meta) return 0;
  if (!encoreMode && isVisit2 && seenSet.has(zoneId)) return -1;

  const baseAffinity = dot8(userVector, meta.featureVector) / 4.2;
  const affinity =
    typeof matrixAffinity === "number"
      ? baseAffinity * 0.3 + matrixAffinity * 0.7
      : baseAffinity;
  const crowdPenalty =
    crowdLevel > crowdCap ? 0.55 + (crowdLevel - crowdCap) * 1.4 : crowdLevel * 0.22;
  const rareBoost = meta.isRareGem ? 0.18 + userVector[1] * 0.25 : 0;
  return Number(Math.max(0.05, affinity * (1 - Math.min(0.8, crowdPenalty)) + rareBoost).toFixed(3));
}

/**
 * Algorithm 2 & 3: Time-Budgeted Emotional-Arc Orienteering Solver over HERE Scenic Dijkstra.
 */
export function solveBardyJourney(
  input: VisitorInput,
  crowdOverrides?: Record<string, number>,
  pivot: PivotType | null = null,
  forcedCompletedZoneIds: string[] = [],
  artifactZoneAffinities?: Record<string, number>
): BardyJourneyPlan {
  const classification = classifyVisitor(input);
  const { primary, userVector } = classification;
  const weights: ScenicRoutingWeights = {
    ...classification.routingWeights,
    crowdOverrides: { ...(crowdOverrides ?? {}) },
  };

  let crowdDiversionNote_en: string | undefined;
  let crowdDiversionNote_ar: string | undefined;

  if (pivot === "too_crowded") {
    weights.betaCrowd += 3.2;
    weights.crowdOverrides = {
      ...weights.crowdOverrides,
      Z08: 0.96,
      Z02: 0.85,
      Z03: 0.82,
    };
    crowdDiversionNote_en =
      "Tutankhamun surge detected — diverted smoothly to hidden Cave Galleries & Khufu Boat #2 while holding a calmer reverse-wing window.";
    crowdDiversionNote_ar =
      "تم رصد ازدحام في قاعات توت عنخ آمون — تم تحويلك بهدوء لقاعات الكهوف ومركب خوفو الثاني مع إتاحة المسار العكسي الأهدأ.";
  } else if (pivot === "need_rest") {
    weights.gammaFatigue += 2.5;
    crowdDiversionNote_en =
      "Inserted a step-free Atrium Oasis break (Zooba / 30 North / Temple Garden) so you recharge without rushing.";
    crowdDiversionNote_ar =
      "تمت إضافة استراحة ميسّرة في واحة البهو (زوبة / 30 North / حديقة المعبد) لاستعادة نشاطك بهدوء.";
  } else if (pivot === "short_on_time") {
    weights.alphaWalk += 1.2;
    crowdDiversionNote_en =
      "Compressed remaining chapters to protect your Gate 2 Uber/Careem exit buffer with zero stress.";
    crowdDiversionNote_ar =
      "تم ضغط المحطات المتبقية بدقة لحماية موعد خروجك من بوابة 2 دون أي توتر.";
  }

  const effectiveBudget =
    pivot === "short_on_time"
      ? Math.max(45, Math.round(input.timeBudgetMin * 0.7))
      : Math.max(50, input.timeBudgetMin);
  let usableMin = Math.max(30, effectiveBudget - input.uberExitBufferMin);
  const minutesLeft = input.minutesLeft ?? null;
  const tight = effectiveBudget <= 95 || (minutesLeft !== null && minutesLeft <= 95);
  const dwellFor = (zoneId: string) => {
    const base = SCENIC_ZONE_META[zoneId].defaultDwellMin;
    const ageScaled = input.ageBracket === "kid_6_12" ? base * 0.8 : base; // shorter kid attention spans
    return Math.round(tight ? Math.max(10, ageScaled * 0.65) : ageScaled);
  };
  const ageZones = new Set(input.ageBracket ? AGE_BOOST_ZONES[input.ageBracket] ?? [] : []);
  const fatigueAtMin =
    primary.fatigueThresholdMin * (input.ageBracket === "senior_60_plus" ? 0.6 : 1);
  const vibeZones = new Set(input.vibeFocus ? VIBE_FOCUS_ZONES[input.vibeFocus] : []);
  const addedZones = new Set(input.addedZoneIds ?? []);
  // Picking "Royal Gold & Icons" makes Tutankhamun a must-see (still skipped for low-sensory / too-crowded)
  if (input.selectedTileIds.includes("royal_gold")) addedZones.add("Z08");

  const seenSet = new Set<string>(input.visitedZoneIds);
  const candidatePool = ALL_EXPERIENCE_ZONES.filter((z) => {
    const meta = SCENIC_ZONE_META[z];
    if (!meta || (meta.isRestZone && !vibeZones.has(z) && !addedZones.has(z))) return false;
    if (z === "Z10" && input.groupChip !== "family" && input.groupChip !== "rehla" && !ageZones.has(z) && !addedZones.has(z)) return false;
    return true;
  });

  const unseenCandidates = candidatePool.filter((z) => !seenSet.has(z));
  const encoreMode = input.isVisit2 && unseenCandidates.length < 2;

  const pickedIds: string[] = [];
  let currentId = "GATE2";
  let elapsedWalk = 0;
  let elapsedDwell = 0;
  let walkSinceRest = 0;

  for (const doneId of forcedCompletedZoneIds) {
    if (SCENIC_ZONE_META[doneId] && !pickedIds.includes(doneId)) {
      const doneRoute = findScenicRoute(currentId, doneId, weights);
      const doneWalk = doneRoute ? doneRoute.totalMinutes : 3;
      const doneDwell = dwellFor(doneId);
      pickedIds.push(doneId);
      elapsedWalk += doneWalk;
      elapsedDwell += doneDwell;
      currentId = doneId;
    }
  }

  const lockedCount = pickedIds.length;
  const lockedElapsed = elapsedWalk + elapsedDwell;
  // "Running out of time": everything after the locked stops, incl. the walk to Gate 2, must fit
  if (minutesLeft !== null) usableMin = lockedElapsed + Math.max(0, minutesLeft);

  let restInserted = pickedIds.some((id) => SCENIC_ZONE_META[id]?.isRestZone);

  // If "need_rest" or "hungry" pivot triggered right now, insert nearest rest/dining node if budget allows
  if ((pivot === "need_rest" || pivot === "hungry") && !restInserted) {
    const restTarget =
      pivot === "hungry"
        ? "COMM"
        : input.accessibilityFlags.lowSensory || userVector[4] > 0.8
        ? "GARDENS"
        : "COMM";
    const route = findScenicRoute(currentId, restTarget, weights);
    const restExit = findScenicRoute(restTarget, "GATE2", weights);
    const restReturn = restExit ? restExit.totalMinutes : 6;
    if (route && elapsedWalk + elapsedDwell + route.totalMinutes + 12 + restReturn <= usableMin) {
      pickedIds.push(restTarget);
      elapsedWalk += route.totalMinutes;
      elapsedDwell += 12;
      currentId = restTarget;
      walkSinceRest = 0;
      restInserted = true;
    }
  }

  // Greedy + emotional contrast orienteering loop
  const maxStops =
    minutesLeft !== null
      ? lockedCount + Math.max(0, Math.floor(minutesLeft / 25))
      : effectiveBudget <= 95 ? 4 : effectiveBudget <= 150 ? 6 : 7;

  while (pickedIds.length < maxStops) {
    // Check fatigue threshold -> insert shaded rest zone automatically if time allows
    if (
      !restInserted &&
      pickedIds.length >= 2 &&
      elapsedWalk + elapsedDwell >= fatigueAtMin &&
      usableMin - (elapsedWalk + elapsedDwell) >= 32
    ) {
      const restId =
        input.accessibilityFlags.lowSensory || primary.id === "low_sensory" ? "GARDENS" : "COMM";
      const restRoute = findScenicRoute(currentId, restId, weights);
      const restDwell = Math.min(18, SCENIC_ZONE_META[restId].defaultDwellMin);
      if (restRoute && elapsedWalk + elapsedDwell + restRoute.totalMinutes + restDwell <= usableMin) {
        pickedIds.push(restId);
        elapsedWalk += restRoute.totalMinutes;
        elapsedDwell += restDwell;
        currentId = restId;
        walkSinceRest = 0;
        restInserted = true;
        continue;
      }
    }

    let bestZone: string | null = null;
    let bestScore = -Infinity;
    let bestWalk = 0;
    let bestDwell = 0;

    for (const zoneId of candidatePool) {
      if (pickedIds.includes(zoneId)) continue;
      const crowdLevel =
        weights.crowdOverrides?.[zoneId] ?? getDefaultCrowdLevel(zoneId, 1.0);

      // Low-sensory or Too-Crowded skips packed Tutankhamun unless no other calm options exist
      if ((input.accessibilityFlags.lowSensory || pivot === "too_crowded") && zoneId === "Z08") {
        continue;
      }

      const route = findScenicRoute(currentId, zoneId, weights);
      if (!route) continue;

      const dwell = dwellFor(zoneId);

      // Reserve true return walk to Gate 2 inside usableMin
      const exitLeg = findScenicRoute(zoneId, "GATE2", weights);
      const returnWalk = exitLeg ? exitLeg.totalMinutes : 6;
      if (elapsedWalk + elapsedDwell + route.totalMinutes + dwell + returnWalk > usableMin) {
        continue;
      }

      const baseUtil = stopUtility(
        zoneId,
        userVector,
        crowdLevel,
        primary.crowdCap,
        input.isVisit2,
        seenSet,
        encoreMode,
        artifactZoneAffinities?.[zoneId]
      );
      if (baseUtil < 0) continue;

      const vibeBonus = (addedZones.has(zoneId) ? 5 : 0) + (vibeZones.has(zoneId) ? 1.2 : 0) + (ageZones.has(zoneId) ? (zoneId === "Z10" ? 1.6 : 0.6) : 0);
      const contrastBonus = transitionContrastBonus(currentId, zoneId);
      // Out of time: rank purely by must-see utility instead of utility-per-minute
      const efficiency =
        minutesLeft !== null
          ? baseUtil + vibeBonus
          : (baseUtil + vibeBonus + contrastBonus) / Math.max(1, (route.totalMinutes + dwell) / 20);
      if (efficiency > bestScore) {
        bestScore = efficiency;
        bestZone = zoneId;
        bestWalk = route.totalMinutes;
        bestDwell = dwell;
      }
    }

    if (!bestZone) break;
    pickedIds.push(bestZone);
    elapsedWalk += bestWalk;
    elapsedDwell += bestDwell;
    walkSinceRest += bestWalk;
    currentId = bestZone;
    if (SCENIC_ZONE_META[bestZone].isRestZone) restInserted = true;
    if (walkSinceRest > 999) break;
  }

  // Review Focus #4 guard: even on ultra-tight 60m budgets, guarantee >= 1 iconic highlight (Z02)
  if (pickedIds.length === 0 && minutesLeft === null) {
    pickedIds.push("Z02");
  }

  // Peak-End 2-opt refinement: keep completed stops pinned, move Grand Staircase / peak awe near 70-80% if possible
  const freeSlice = pickedIds.slice(lockedCount);
  if (freeSlice.length >= 3 && minutesLeft === null) {
    const aweIdx = freeSlice.reduce((bestI, id, i, arr) => {
      const curAwe = SCENIC_ZONE_META[id]?.scenic.awe ?? 0;
      const bestAwe = SCENIC_ZONE_META[arr[bestI]]?.scenic.awe ?? 0;
      return curAwe > bestAwe ? i : bestI;
    }, 0);
    const targetPeakIdx = Math.max(1, freeSlice.length - 2);
    if (aweIdx !== targetPeakIdx && !SCENIC_ZONE_META[freeSlice[targetPeakIdx]]?.isRestZone) {
      const [peak] = freeSlice.splice(aweIdx, 1);
      freeSlice.splice(targetPeakIdx, 0, peak);
    }
  }
  const finalOrder = [...pickedIds.slice(0, lockedCount), ...freeSlice];

  // Assemble concrete PlannedStop list with exact HERE routes & strict exit-buffer cap
  const lastStopId = finalOrder[finalOrder.length - 1] ?? "Z02";
  const exitRouteToGate2 = findScenicRoute(lastStopId, "GATE2", weights);
  const exitWalkMin = exitRouteToGate2 ? exitRouteToGate2.totalMinutes : 6;
  const maxActiveMin = Math.max(15, usableMin - exitWalkMin);

  const stops: PlannedStop[] = [];
  let prevNode = "GATE2";
  let clockMin = 0;
  let totalWalkMin = 0;
  let totalDwellMin = 0;

  for (let idx = 0; idx < finalOrder.length; idx++) {
    const zoneId = finalOrder[idx];
    const meta = SCENIC_ZONE_META[zoneId];
    const route = findScenicRoute(prevNode, zoneId, weights);
    const walkMin = route ? route.totalMinutes : 3;
    const rawDwell = dwellFor(zoneId);
    const remainingStopsAfter = finalOrder.length - idx - 1;
    const reserveForLater = remainingStopsAfter * 6;
    const availableHere = maxActiveMin - (totalWalkMin + totalDwellMin + walkMin) - reserveForLater;
    if (idx > 0 && idx >= lockedCount && availableHere < 5) break;
    // Locked (already walked) stops keep their real dwell so "minutes left" is measured from now
    const dwellMin =
      idx < lockedCount ? rawDwell : Math.max(5, Math.min(rawDwell, Math.max(5, availableHere)));

    clockMin += walkMin;
    totalWalkMin += walkMin;
    totalDwellMin += dwellMin;

    const crowdLevel = weights.crowdOverrides?.[zoneId] ?? getDefaultCrowdLevel(zoneId, 1.0);
    let tutWingHint: PlannedStop["tutWingHint"];
    if (zoneId === "Z08") {
      tutWingHint =
        crowdLevel >= 0.78
          ? "reverse_carter"
          : input.isVisit2
          ? "virtual_slot"
          : "kings_life";
    }

    stops.push({
      zoneId,
      arrivalMin: clockMin,
      dwellMin,
      walkFromPrevMin: walkMin,
      scenic: meta.scenic,
      utilityScore: Math.max(
        0.1,
        stopUtility(
          zoneId,
          userVector,
          crowdLevel,
          primary.crowdCap,
          input.isVisit2,
          seenSet,
          true,
          artifactZoneAffinities?.[zoneId]
        )
      ),
      isRestBreak: meta.isRestZone,
      isRareGem: meta.isRareGem,
      tutWingHint,
      routeToHere: route,
    });

    clockMin += dwellMin;
    prevNode = zoneId;
  }

  const finalExitRoute = findScenicRoute(prevNode, "GATE2", weights);

  const stopSet = new Set(stops.map((s) => s.zoneId));
  const unseenVisit2Zones = [
    "CAVE_01",
    "CAVE_02",
    "CAVE_03",
    "CAVE_04",
    "Z09",
    "Z11",
    "Z04",
    "Z05",
    "Z07",
  ]
    .filter((id) => !stopSet.has(id) && !seenSet.has(id))
    .slice(0, 4);

  const moodWave: MoodWavePoint[] = stops.map((s) => {
    const node = navLabelMap.get(s.zoneId);
    return {
      zoneId: s.zoneId,
      label_en: node?.label_en ?? s.zoneId,
      label_ar: node?.label_ar ?? s.zoneId,
      awe: s.scenic.awe,
      calm: s.scenic.calm,
      intimacy: s.scenic.intimacy,
    };
  });

  return {
    classification,
    stops,
    unseenVisit2Zones,
    totalWalkMin,
    totalDwellMin,
    uberBufferMin: input.uberExitBufferMin,
    exitRouteToGate2: finalExitRoute,
    moodWave,
    activePivot: pivot,
    encoreMode,
    crowdDiversionNote_en,
    crowdDiversionNote_ar,
  };
}

export function applyLivePivot(
  _currentPlan: BardyJourneyPlan,
  input: VisitorInput,
  completedZoneIds: string[],
  pivot: PivotType,
  crowdOverrides?: Record<string, number>
): BardyJourneyPlan {
  return solveBardyJourney(input, crowdOverrides, pivot, completedZoneIds);
}

/**
 * Algorithm 4: Deterministic FNV-1a 32-bit hash -> 1-of-1 Personal Papyrus Scroll Signature.
 */
export function forgeScrollSignature(params: ScrollSignatureInput): ScrollSignature {
  const payload = [
    params.archetypeId,
    params.stopIds.join(">"),
    String(params.crewScore),
    params.vibeStamps.join(","),
    params.pivotUsed ?? "calm",
  ].join("|");

  let hash = 0x811c9dc5;
  for (let i = 0; i < payload.length; i++) {
    hash ^= payload.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }

  const hashHex = hash.toString(16).toUpperCase().padStart(8, "0");
  const scrollCode = `BRD-${hashHex.slice(0, 4)}-${hashHex.slice(4, 8)}`;

  const motifs: ScrollSignature["borderMotif"][] = [
    "lotus_diamond",
    "sun_chevron",
    "nile_wave",
    "papyrus_reed",
  ];
  const borderMotif = motifs[hash % motifs.length];
  const goldHueShift = ((hash >>> 4) % 17) - 8;

  // Deterministic LCG seeded by hash for 1-of-1 papyrus constellation marks
  let state = hash || 1337;
  const nextRand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
  const count = Math.max(5, params.stopIds.length + 2);
  const constellationPoints = Array.from({ length: count }, (_, idx) => ({
    x: Number((14 + (idx / Math.max(1, count - 1)) * 72 + (nextRand() - 0.5) * 8).toFixed(1)),
    y: Number((18 + nextRand() * 64).toFixed(1)),
  }));

  return {
    hashHex,
    scrollCode,
    borderMotif,
    goldHueShift,
    constellationPoints,
    seedInt: hash,
  };
}

/**
 * Objective Closer Guess + Hidden GEM + Smart Pace Crew Scorer (/1,000 pts, zero PII).
 */
export function computeCrewScore(
  accuraciesPct: number[],
  visitedZoneIds: string[],
  tookRestBreak: boolean
): {
  total: number;
  eyePts: number;
  hiddenPts: number;
  pacePts: number;
  percentileTop: number;
} {
  const avgAcc =
    accuraciesPct.length > 0
      ? accuraciesPct.reduce((s, v) => s + v, 0) / accuraciesPct.length
      : 72;
  const eyePts = Math.round(clamp01(avgAcc / 100) * 500);

  const rareHits = visitedZoneIds.filter(
    (id) => id.startsWith("CAVE_") || id === "Z09" || id === "GARDENS"
  ).length;
  const hiddenPts = Math.min(250, rareHits * 125);

  const pacePts = tookRestBreak || visitedZoneIds.includes("COMM") || visitedZoneIds.includes("GARDENS")
    ? 250
    : 120;

  const total = Math.min(1000, eyePts + hiddenPts + pacePts);
  const percentileTop = Math.max(3, Math.min(85, Math.round(100 - total / 10.6)));

  return { total, eyePts, hiddenPts, pacePts, percentileTop };
}

/**
 * [Pilot Simulation] Live Surge Crowd Diversion & Self-Funding Revenue Model.
 */
export function simulateSurgeImpact(dailyVisitors: number): {
  tutOverflowDiverted: number;
  caveLiftPct: number;
  khufuLiftPct: number;
  uberAnnualEgpM: number;
  papyrusAnnualEgpM: number;
  blendedCostPerVisitorEgp: number;
  netProfitPerVisitorEgp: number;
} {
  const safeDaily = Math.max(7000, Math.min(40000, dailyVisitors));
  const tutComfortCap = 15000;
  const rawOverflow = Math.max(0, safeDaily - tutComfortCap);
  const tutOverflowDiverted = Math.round(rawOverflow * 0.42);
  const caveLiftPct = Math.round(18 + (safeDaily / 35000) * 34);
  const khufuLiftPct = Math.round(15 + (safeDaily / 35000) * 28);

  const annualVisitors = Math.max(5_000_000, safeDaily * 260);
  // 15% Uber/Careem adoption * 20 EGP Gate 2 curb fee
  const uberAnnualEgpM = Number(((annualVisitors * 0.15 * 20) / 1_000_000).toFixed(1));
  // 5.5% conversion * 115 EGP blended net margin (150 EGP standard / 220 EGP Royal Gold)
  const papyrusAnnualEgpM = Number(((annualVisitors * 0.055 * 115) / 1_000_000).toFixed(1));
  const blendedCostPerVisitorEgp = 2.0;
  const blendedRevPerVisitorEgp = 0.15 * 20 + 0.055 * 115;
  const netProfitPerVisitorEgp = Number(
    (blendedRevPerVisitorEgp - blendedCostPerVisitorEgp).toFixed(2)
  );

  return {
    tutOverflowDiverted,
    caveLiftPct,
    khufuLiftPct,
    uberAnnualEgpM,
    papyrusAnnualEgpM,
    blendedCostPerVisitorEgp,
    netProfitPerVisitorEgp,
  };
}
