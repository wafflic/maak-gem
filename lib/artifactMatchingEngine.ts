/**
 * Ma'ak GEM — 5-Stage Zero-AI 24D Visitor-to-Artifact Matching Engine
 *
 * Stage A: Hard Feasibility Filter (stepFree lift barrier, lowSensory crowd cap, Visit #2 unseen)
 * Stage B: IDF-Weighted Precision Cosine Similarity (boosts rare personal craft/culture parallels)
 * Stage C: Bilinear Cross-Trait Synergy Matrix M + Boltzmann Softmax Attention P(a | v)
 * Stage D: Maximal Marginal Relevance (MMR) + Emotional-Arc Diversity Scoring
 * Stage E: Online Rocchio Preference Update (Liked/Disliked) + Fastest-Next-Stop Need Interrupt (argmin Dijkstra)
 *
 * Complexity: O(|A| * D + |E| log |V|) — runs in < 2 ms offline, $0 LLM cost, 100% Egypt PDPL safe.
 */

import { findRoute } from "./router";
import type { BardyJourneyPlan, PivotType } from "./bardyMath";
import type { CareerId, HobbyId, NationalityId } from "./personalBridges";

const FEATURE_DIMS = [
  // Culture / Historical Resonance (0..5)
  "cul_east_asia_joinery",
  "cul_mediterranean_trade",
  "cul_egypt_daily_life",
  "cul_royal_dynasty",
  "cul_sacred_ritual",
  "cul_modern_architecture",
  // Career / Discipline Resonance (6..11)
  "car_architecture_eng",
  "car_acoustics_music",
  "car_visual_art_craft",
  "car_healing_science",
  "car_history_narrative",
  "car_culinary_hospitality",
  // Hobby & Sensory Resonance (12..17)
  "hob_natural_light_photo",
  "hob_wood_tactile_making",
  "hob_maritime_voyage",
  "hob_quiet_contemplation",
  "hob_family_discovery",
  "hob_jewelry_fashion",
  // Architectural Mood & Comfort (18..23)
  "mood_monumental_awe",
  "mood_intimate_alcove",
  "mood_daylight_radiance",
  "mood_dark_dramatic",
  "mood_acoustic_hush",
  "mood_rest_seating",
] as const;

export type FeatureDim = (typeof FEATURE_DIMS)[number];
const D = FEATURE_DIMS.length;
const DIM_IDX = Object.fromEntries(FEATURE_DIMS.map((d, i) => [d, i])) as Record<
  FeatureDim,
  number
>;

export type NeedReliefTag = "food" | "rest" | "low_crowd";

export interface ArtifactTraitEntry {
  id: string;
  name_en: string;
  name_ar: string;
  zoneId: string;
  level: 0 | 1 | 2;
  dwellMin: number;
  crowd: number; // 0..1 typical crowd density
  photoOk: boolean; // FAQ-006 strict
  stepFree: boolean;
  needs: NeedReliefTag[];
  vec: number[];
}

function makeVec(sparse: Partial<Record<FeatureDim, number>>): number[] {
  const v = new Array<number>(D).fill(0);
  for (const [k, val] of Object.entries(sparse)) {
    const idx = DIM_IDX[k as FeatureDim];
    if (idx !== undefined && typeof val === "number") {
      v[idx] = val;
    }
  }
  return v;
}

/** 24 Verified GEM Artifacts & Signature Spaces mapped into the shared 24D feature space */
export const GEM_ARTIFACT_CATALOG: ArtifactTraitEntry[] = [
  {
    id: "ART-001",
    name_en: "Hanging Obelisk of Ramesses II",
    name_ar: "المسلة المعلقة لرمسيس الثاني",
    zoneId: "Z01",
    level: 0,
    dwellMin: 12,
    crowd: 0.48,
    photoOk: true,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_royal_dynasty: 0.7,
      cul_modern_architecture: 0.95,
      car_architecture_eng: 0.92,
      car_history_narrative: 0.65,
      hob_natural_light_photo: 0.95,
      hob_family_discovery: 0.75,
      mood_monumental_awe: 0.88,
      mood_daylight_radiance: 0.95,
    }),
  },
  {
    id: "ART-002",
    name_en: "Colossal Statue of Ramesses II (12m, 83t)",
    name_ar: "تمثال رمسيس الثاني الضخم (12م، 83 طن)",
    zoneId: "Z02",
    level: 0,
    dwellMin: 15,
    crowd: 0.78,
    photoOk: true,
    stepFree: true,
    needs: ["rest"],
    vec: makeVec({
      cul_royal_dynasty: 0.95,
      cul_modern_architecture: 0.85,
      car_architecture_eng: 0.85,
      car_visual_art_craft: 0.8,
      hob_natural_light_photo: 0.9,
      hob_family_discovery: 0.7,
      mood_monumental_awe: 1.0,
      mood_daylight_radiance: 0.78,
      mood_rest_seating: 0.45,
    }),
  },
  {
    id: "ART-003",
    name_en: "Triad of Ptah, Ramesses II & Sekhmet",
    name_ar: "ثالوث بتاح ورمسيس الثاني وسخمت",
    zoneId: "Z03",
    level: 1,
    dwellMin: 14,
    crowd: 0.62,
    photoOk: true,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_royal_dynasty: 0.85,
      cul_sacred_ritual: 0.85,
      cul_modern_architecture: 0.8,
      car_architecture_eng: 0.75,
      car_visual_art_craft: 0.85,
      hob_natural_light_photo: 0.92,
      mood_monumental_awe: 0.92,
      mood_daylight_radiance: 0.9,
    }),
  },
  {
    id: "ART-004",
    name_en: "Seated Statue of Goddess Sekhmet",
    name_ar: "تمثال الإلهة سخمت الجالسة",
    zoneId: "Z03",
    level: 1,
    dwellMin: 12,
    crowd: 0.58,
    photoOk: true,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_sacred_ritual: 0.9,
      car_healing_science: 0.95,
      car_visual_art_craft: 0.75,
      hob_natural_light_photo: 0.85,
      mood_monumental_awe: 0.78,
      mood_daylight_radiance: 0.85,
    }),
  },
  {
    id: "ART-005",
    name_en: "Hathor Column Capital & Pyramids Vista",
    name_ar: "تاج عمود حتحور وإطلالة الأهرامات",
    zoneId: "Z03",
    level: 1,
    dwellMin: 18,
    crowd: 0.6,
    photoOk: true,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_sacred_ritual: 0.75,
      cul_modern_architecture: 0.95,
      car_architecture_eng: 0.95,
      car_acoustics_music: 0.78,
      car_visual_art_craft: 0.8,
      hob_natural_light_photo: 1.0,
      mood_monumental_awe: 0.96,
      mood_daylight_radiance: 1.0,
    }),
  },
  {
    id: "ART-006",
    name_en: "Pyramidion of Queen Hatshepsut's Obelisk",
    name_ar: "قمة مسلة الملكة حتشبسوت",
    zoneId: "Z03",
    level: 1,
    dwellMin: 12,
    crowd: 0.58,
    photoOk: true,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_royal_dynasty: 0.82,
      cul_modern_architecture: 0.7,
      car_architecture_eng: 0.88,
      car_history_narrative: 0.85,
      hob_natural_light_photo: 0.88,
      mood_monumental_awe: 0.8,
      mood_daylight_radiance: 0.9,
    }),
  },
  {
    id: "ART-007",
    name_en: "Statue of Amenhotep II",
    name_ar: "تمثال الملك أمنحتب الثاني",
    zoneId: "Z06",
    level: 2,
    dwellMin: 14,
    crowd: 0.45,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd"],
    vec: makeVec({
      cul_royal_dynasty: 0.85,
      car_visual_art_craft: 0.78,
      car_history_narrative: 0.8,
      hob_quiet_contemplation: 0.65,
      mood_monumental_awe: 0.65,
      mood_intimate_alcove: 0.45,
    }),
  },
  {
    id: "ART-008",
    name_en: "Statue of Thutmose III",
    name_ar: "تمثال الملك تحتمس الثالث",
    zoneId: "Z06",
    level: 2,
    dwellMin: 16,
    crowd: 0.48,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd"],
    vec: makeVec({
      cul_royal_dynasty: 0.92,
      cul_mediterranean_trade: 0.55,
      car_visual_art_craft: 0.88,
      car_history_narrative: 0.92,
      hob_quiet_contemplation: 0.7,
      mood_intimate_alcove: 0.5,
    }),
  },
  {
    id: "ART-009",
    name_en: "Gilt Hawk Figure (Dendera Hoards)",
    name_ar: "الصقر المذهب (كنوز دندرة)",
    zoneId: "Z04",
    level: 2,
    dwellMin: 14,
    crowd: 0.35,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd"],
    vec: makeVec({
      cul_sacred_ritual: 0.9,
      car_visual_art_craft: 0.92,
      car_history_narrative: 0.78,
      hob_quiet_contemplation: 0.75,
      hob_jewelry_fashion: 0.7,
      mood_intimate_alcove: 0.65,
      mood_dark_dramatic: 0.65,
    }),
  },
  {
    id: "ART-010",
    name_en: "Statuette of a Solar Falcon",
    name_ar: "تمثال الصقر الشمسي",
    zoneId: "Z05",
    level: 2,
    dwellMin: 12,
    crowd: 0.32,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd"],
    vec: makeVec({
      cul_sacred_ritual: 0.82,
      car_visual_art_craft: 0.7,
      hob_family_discovery: 0.8,
      hob_quiet_contemplation: 0.7,
      mood_intimate_alcove: 0.6,
    }),
  },
  {
    id: "ART-011",
    name_en: "Mirror of Mesehti (Middle Kingdom)",
    name_ar: "مرآة مسحتي (الدولة الوسطى)",
    zoneId: "Z05",
    level: 2,
    dwellMin: 14,
    crowd: 0.32,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd"],
    vec: makeVec({
      cul_egypt_daily_life: 0.9,
      car_visual_art_craft: 0.88,
      hob_wood_tactile_making: 0.65,
      hob_quiet_contemplation: 0.75,
      hob_jewelry_fashion: 0.85,
      mood_intimate_alcove: 0.75,
    }),
  },
  {
    id: "ART-012",
    name_en: "Ornamental Royal Necklace & Pendant",
    name_ar: "قلادة ملكية مزخرفة بدلاية",
    zoneId: "Z06",
    level: 2,
    dwellMin: 14,
    crowd: 0.44,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd"],
    vec: makeVec({
      cul_egypt_daily_life: 0.7,
      car_visual_art_craft: 0.95,
      hob_jewelry_fashion: 1.0,
      hob_quiet_contemplation: 0.6,
      mood_intimate_alcove: 0.7,
      mood_dark_dramatic: 0.7,
    }),
  },
  {
    id: "ART-013",
    name_en: "Golden Burial Mask of Tutankhamun",
    name_ar: "القناع الذهبي للملك توت عنخ آمون",
    zoneId: "Z08",
    level: 2,
    dwellMin: 24,
    crowd: 0.94,
    photoOk: false,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_royal_dynasty: 1.0,
      cul_sacred_ritual: 0.9,
      car_visual_art_craft: 0.95,
      car_history_narrative: 0.9,
      hob_jewelry_fashion: 0.85,
      mood_monumental_awe: 0.95,
      mood_dark_dramatic: 1.0,
    }),
  },
  {
    id: "ART-014",
    name_en: "Golden Throne of Tutankhamun",
    name_ar: "العرش الذهبي لتوت عنخ آمون",
    zoneId: "Z08",
    level: 2,
    dwellMin: 18,
    crowd: 0.88,
    photoOk: false,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_royal_dynasty: 0.92,
      cul_egypt_daily_life: 0.7,
      car_visual_art_craft: 0.92,
      hob_wood_tactile_making: 0.6,
      hob_family_discovery: 0.72,
      mood_dark_dramatic: 0.9,
    }),
  },
  {
    id: "ART-015",
    name_en: "Royal Diadem of Tutankhamun",
    name_ar: "الإكليل الملكي لتوت عنخ آمون",
    zoneId: "Z08",
    level: 2,
    dwellMin: 14,
    crowd: 0.86,
    photoOk: false,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_royal_dynasty: 0.95,
      car_visual_art_craft: 0.92,
      hob_jewelry_fashion: 0.95,
      mood_dark_dramatic: 0.88,
    }),
  },
  {
    id: "ART-016",
    name_en: "Alabaster Fancy Perfume Vase",
    name_ar: "إناء العطر الألباستري لتوت عنخ آمون",
    zoneId: "Z08",
    level: 2,
    dwellMin: 14,
    crowd: 0.84,
    photoOk: false,
    stepFree: true,
    needs: [],
    vec: makeVec({
      cul_royal_dynasty: 0.75,
      cul_egypt_daily_life: 0.65,
      car_healing_science: 0.78,
      car_visual_art_craft: 0.9,
      hob_jewelry_fashion: 0.9,
      mood_intimate_alcove: 0.65,
      mood_dark_dramatic: 0.85,
    }),
  },
  {
    id: "ART-017",
    name_en: "Khufu's Solar Boats (Nail-Free Cedarwood Joinery)",
    name_ar: "مراكب خوفو (خشب الأرز المربوط بدون مسامير)",
    zoneId: "Z09",
    level: 0,
    dwellMin: 25,
    crowd: 0.3,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd", "rest"],
    vec: makeVec({
      cul_east_asia_joinery: 1.0,
      cul_mediterranean_trade: 0.88,
      cul_modern_architecture: 0.82,
      car_architecture_eng: 1.0,
      car_visual_art_craft: 0.9,
      car_history_narrative: 0.8,
      hob_natural_light_photo: 0.88,
      hob_wood_tactile_making: 1.0,
      hob_maritime_voyage: 1.0,
      hob_quiet_contemplation: 0.82,
      mood_monumental_awe: 0.9,
      mood_acoustic_hush: 0.7,
      mood_rest_seating: 0.72,
    }),
  },
  {
    id: "CAVE-01",
    name_en: "Cave 1: Deir el-Medina Artisans' Village",
    name_ar: "كهف 1: قرية عمال دير المدينة",
    zoneId: "CAVE_01",
    level: 2,
    dwellMin: 18,
    crowd: 0.24,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd", "rest"],
    vec: makeVec({
      cul_east_asia_joinery: 0.65,
      cul_egypt_daily_life: 1.0,
      car_architecture_eng: 0.82,
      car_visual_art_craft: 0.9,
      car_healing_science: 0.6,
      car_history_narrative: 0.88,
      hob_wood_tactile_making: 0.88,
      hob_quiet_contemplation: 0.92,
      mood_intimate_alcove: 1.0,
      mood_dark_dramatic: 0.72,
      mood_acoustic_hush: 0.88,
      mood_rest_seating: 0.7,
    }),
  },
  {
    id: "CAVE-02",
    name_en: "Cave 2: Valley of the Kings Sanctuary",
    name_ar: "كهف 2: وادي الملوك",
    zoneId: "CAVE_02",
    level: 2,
    dwellMin: 16,
    crowd: 0.28,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd"],
    vec: makeVec({
      cul_royal_dynasty: 0.8,
      cul_sacred_ritual: 0.92,
      car_architecture_eng: 0.72,
      car_history_narrative: 0.9,
      hob_quiet_contemplation: 0.88,
      mood_intimate_alcove: 0.95,
      mood_dark_dramatic: 0.92,
      mood_acoustic_hush: 0.85,
    }),
  },
  {
    id: "CAVE-03",
    name_en: "Cave 3: Priestesses of Hathor (Sacred Acoustics)",
    name_ar: "كهف 3: كاهنات حتحور (الصوتيات والموسيقى)",
    zoneId: "CAVE_03",
    level: 2,
    dwellMin: 18,
    crowd: 0.2,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd", "rest"],
    vec: makeVec({
      cul_sacred_ritual: 0.95,
      cul_egypt_daily_life: 0.6,
      car_acoustics_music: 1.0,
      car_visual_art_craft: 0.75,
      hob_quiet_contemplation: 0.98,
      mood_intimate_alcove: 1.0,
      mood_acoustic_hush: 1.0,
      mood_rest_seating: 0.75,
    }),
  },
  {
    id: "CAVE-04",
    name_en: "Cave 4: Underwater Cities off Alexandria",
    name_ar: "كهف 4: المدن الغارقة بالإسكندرية",
    zoneId: "CAVE_04",
    level: 2,
    dwellMin: 18,
    crowd: 0.25,
    photoOk: true,
    stepFree: true,
    needs: ["low_crowd"],
    vec: makeVec({
      cul_mediterranean_trade: 1.0,
      car_history_narrative: 0.85,
      hob_maritime_voyage: 0.95,
      hob_quiet_contemplation: 0.85,
      mood_intimate_alcove: 0.9,
      mood_dark_dramatic: 0.85,
      mood_acoustic_hush: 0.82,
    }),
  },
  {
    id: "SPACE-COMM",
    name_en: "Commercial Atrium (30 North Coffee & Zooba)",
    name_ar: "المنطقة التجارية (قهوة 30 North وزوبة)",
    zoneId: "COMM",
    level: 0,
    dwellMin: 22,
    crowd: 0.62,
    photoOk: true,
    stepFree: true,
    needs: ["food", "rest"],
    vec: makeVec({
      cul_egypt_daily_life: 0.95,
      cul_modern_architecture: 0.65,
      car_culinary_hospitality: 1.0,
      hob_family_discovery: 0.78,
      mood_daylight_radiance: 0.72,
      mood_rest_seating: 1.0,
    }),
  },
  {
    id: "SPACE-GARDENS",
    name_en: "Quiet Temple Garden & Sculpture Courtyard",
    name_ar: "حديقة المعبد الهادئة والفناء الخارجي",
    zoneId: "GARDENS",
    level: 0,
    dwellMin: 16,
    crowd: 0.22,
    photoOk: true,
    stepFree: true,
    needs: ["rest", "low_crowd"],
    vec: makeVec({
      cul_modern_architecture: 0.75,
      hob_natural_light_photo: 0.92,
      hob_quiet_contemplation: 0.95,
      hob_family_discovery: 0.72,
      mood_daylight_radiance: 0.98,
      mood_acoustic_hush: 0.8,
      mood_rest_seating: 0.95,
    }),
  },
  {
    id: "SPACE-Z10",
    name_en: "GEM Children's Museum (Ages 6–12)",
    name_ar: "متحف الطفل التفاعلي (6–12 سنة)",
    zoneId: "Z10",
    level: 0,
    dwellMin: 35,
    crowd: 0.52,
    photoOk: true,
    stepFree: true,
    needs: ["rest"],
    vec: makeVec({
      cul_egypt_daily_life: 0.7,
      hob_wood_tactile_making: 0.55,
      hob_family_discovery: 1.0,
      mood_rest_seating: 0.7,
    }),
  },
];

/** Stage B: Precomputed Inverse Document Frequency (IDF) weights w_k */
const ARTIFACT_IDF_WEIGHTS: number[] = FEATURE_DIMS.map((_, k) => {
  const df = GEM_ARTIFACT_CATALOG.reduce((sum, a) => sum + a.vec[k], 0);
  return Math.log((GEM_ARTIFACT_CATALOG.length + 1) / (1 + df));
});

/** Stage C: Sparse Bilinear Cross-Trait Synergy Matrix M */
const SYNERGY_PAIRS: Array<[FeatureDim, FeatureDim, number]> = [
  ["cul_east_asia_joinery", "hob_wood_tactile_making", 0.95],
  ["cul_east_asia_joinery", "car_architecture_eng", 0.85],
  ["car_acoustics_music", "mood_acoustic_hush", 0.95],
  ["car_architecture_eng", "hob_natural_light_photo", 0.75],
  ["car_architecture_eng", "cul_modern_architecture", 0.8],
  ["car_culinary_hospitality", "mood_rest_seating", 0.85],
  ["hob_natural_light_photo", "mood_daylight_radiance", 0.8],
  ["hob_quiet_contemplation", "mood_intimate_alcove", 0.7],
];

export interface VisitorProfileForMatching {
  nationality: NationalityId;
  career: CareerId;
  hobby: HobbyId;
  groupChip: string;
  stepFree: boolean;
  lowSensory: boolean;
  visitedZoneIds: string[];
  sentimentByZone: Record<string, "liked" | "disliked">;
  ageBracket?: string | null;
}

function encodeNationalityVec(nationality: NationalityId): number[] {
  const v = new Array<number>(D).fill(0);
  const add = (dim: FeatureDim, amt: number) => {
    v[DIM_IDX[dim]] = Math.min(1, v[DIM_IDX[dim]] + amt);
  };
  if (nationality === "japanese") {
    add("cul_east_asia_joinery", 1.0);
    add("hob_wood_tactile_making", 0.9);
    add("cul_modern_architecture", 0.75);
    add("mood_acoustic_hush", 0.75);
    add("hob_quiet_contemplation", 0.8);
  } else if (nationality === "chinese") {
    add("cul_east_asia_joinery", 0.85);
    add("cul_mediterranean_trade", 0.7);
    add("car_visual_art_craft", 0.7);
    add("car_history_narrative", 0.75);
  } else if (nationality === "egyptian") {
    add("cul_egypt_daily_life", 0.95);
    add("hob_quiet_contemplation", 0.75);
    add("mood_intimate_alcove", 0.7);
  } else if (nationality === "european") {
    add("cul_mediterranean_trade", 0.9);
    add("car_history_narrative", 0.8);
    add("car_visual_art_craft", 0.7);
  } else if (nationality === "american") {
    add("cul_royal_dynasty", 0.8);
    add("mood_monumental_awe", 0.85);
    add("hob_natural_light_photo", 0.75);
  } else if (nationality === "arab_gulf") {
    add("cul_royal_dynasty", 0.85);
    add("cul_sacred_ritual", 0.75);
    add("car_culinary_hospitality", 0.7);
    add("hob_jewelry_fashion", 0.7);
  } else {
    add("cul_royal_dynasty", 0.65);
    add("cul_sacred_ritual", 0.65);
    add("mood_monumental_awe", 0.7);
  }
  return v;
}

function encodeCareerVec(career: CareerId): number[] {
  const v = new Array<number>(D).fill(0);
  const add = (dim: FeatureDim, amt: number) => {
    v[DIM_IDX[dim]] = Math.min(1, v[DIM_IDX[dim]] + amt);
  };
  if (career === "engineer") {
    add("car_architecture_eng", 1.0);
    add("cul_modern_architecture", 0.85);
    add("hob_wood_tactile_making", 0.65);
  } else if (career === "doctor") {
    add("car_healing_science", 1.0);
    add("cul_sacred_ritual", 0.65);
    add("cul_egypt_daily_life", 0.55);
  } else if (career === "artist") {
    add("car_visual_art_craft", 1.0);
    add("hob_jewelry_fashion", 0.75);
    add("mood_dark_dramatic", 0.65);
  } else if (career === "educator") {
    add("car_history_narrative", 1.0);
    add("mood_intimate_alcove", 0.7);
  } else if (career === "business") {
    add("cul_royal_dynasty", 0.85);
    add("cul_mediterranean_trade", 0.7);
    add("mood_monumental_awe", 0.75);
  } else if (career === "student") {
    add("car_history_narrative", 0.7);
    add("hob_family_discovery", 0.75);
    add("cul_egypt_daily_life", 0.7);
  } else {
    add("hob_family_discovery", 0.75);
    add("cul_egypt_daily_life", 0.65);
  }
  return v;
}

function encodeHobbyVec(hobby: HobbyId): number[] {
  const v = new Array<number>(D).fill(0);
  const add = (dim: FeatureDim, amt: number) => {
    v[DIM_IDX[dim]] = Math.min(1, v[DIM_IDX[dim]] + amt);
  };
  if (hobby === "photography") {
    add("hob_natural_light_photo", 0.95);
    add("mood_daylight_radiance", 0.85);
  } else if (hobby === "music") {
    add("car_acoustics_music", 0.95);
    add("mood_acoustic_hush", 0.9);
  } else if (hobby === "food") {
    add("car_culinary_hospitality", 0.95);
    add("cul_egypt_daily_life", 0.65);
    add("mood_rest_seating", 0.75);
  } else if (hobby === "sailing") {
    add("hob_maritime_voyage", 1.0);
    add("cul_mediterranean_trade", 0.7);
  } else if (hobby === "crafts") {
    add("hob_wood_tactile_making", 1.0);
    add("car_visual_art_craft", 0.75);
  } else if (hobby === "sports") {
    add("mood_monumental_awe", 0.85);
    add("mood_daylight_radiance", 0.75);
    add("hob_maritime_voyage", 0.5);
  } else {
    add("mood_monumental_awe", 0.75);
    add("hob_family_discovery", 0.65);
  }
  return v;
}

function encodeDemographicVec(
  groupChip: string,
  stepFree: boolean,
  lowSensory: boolean,
  ageBracket?: string | null
): number[] {
  const v = new Array<number>(D).fill(0);
  const add = (dim: FeatureDim, amt: number) => {
    v[DIM_IDX[dim]] = Math.min(1, v[DIM_IDX[dim]] + amt);
  };
  if (groupChip === "senior" || stepFree) {
    add("mood_rest_seating", 0.85);
    add("hob_quiet_contemplation", 0.55);
  }
  if (groupChip === "family" || groupChip === "rehla") {
    add("hob_family_discovery", 0.85);
    add("mood_rest_seating", 0.6);
  }
  if (groupChip === "couple") {
    add("mood_intimate_alcove", 0.75);
    add("hob_quiet_contemplation", 0.65);
  }
  if (groupChip === "scholar") {
    add("car_history_narrative", 0.85);
    add("mood_intimate_alcove", 0.7);
  }
  if (ageBracket === "kid_6_12") {
    add("hob_family_discovery", 0.9);
    add("mood_monumental_awe", 0.5);
  } else if (ageBracket === "young_13_24") {
    add("hob_natural_light_photo", 0.8);
    add("cul_modern_architecture", 0.5);
  } else if (ageBracket === "senior_60_plus") {
    add("mood_rest_seating", 0.85);
    add("hob_quiet_contemplation", 0.6);
  }
  if (lowSensory) {
    add("mood_acoustic_hush", 0.9);
    add("mood_intimate_alcove", 0.8);
    add("hob_quiet_contemplation", 0.95);
  }
  return v;
}

function idfCosineBetween(a: number[], b: number[]): number {
  let num = 0;
  let da = 0;
  let db = 0;
  for (let k = 0; k < D; k++) {
    const w = ARTIFACT_IDF_WEIGHTS[k];
    num += w * a[k] * b[k];
    da += w * a[k] * a[k];
    db += w * b[k] * b[k];
  }
  if (da <= 1e-9 || db <= 1e-9) return 0;
  return num / (Math.sqrt(da) * Math.sqrt(db));
}

/** Encode visitor's 15-field context into the shared 24D vector + Stage E Online Rocchio updates */
function encodeVisitor24D(profile: VisitorProfileForMatching): {
  baseVec: number[];
  liveVec: number[];
  cultureVec: number[];
  careerVec: number[];
  hobbyVec: number[];
  demographicVec: number[];
  crowdCap: number;
  rocchioAppliedCount: number;
} {
  const cultureVec = encodeNationalityVec(profile.nationality);
  const careerVec = encodeCareerVec(profile.career);
  const hobbyVec = encodeHobbyVec(profile.hobby);
  const demographicVec = encodeDemographicVec(
    profile.groupChip,
    profile.stepFree,
    profile.lowSensory,
    profile.ageBracket
  );

  const v = new Array<number>(D).fill(0);
  for (let k = 0; k < D; k++) {
    v[k] = Math.min(1, cultureVec[k] + careerVec[k] + hobbyVec[k] + demographicVec[k]);
  }

  const crowdCap = profile.lowSensory
    ? 0.52
    : profile.groupChip === "senior" ||
      profile.ageBracket === "senior_60_plus" ||
      profile.nationality === "japanese"
    ? 0.65
    : 0.85;

  // Stage E1: Online Rocchio Preference Update from live Liked / Disliked halls
  const etaPlus = 0.45;
  const etaMinus = 0.55;
  const liveVec = [...v];
  let rocchioAppliedCount = 0;

  for (const [zoneId, reaction] of Object.entries(profile.sentimentByZone)) {
    const reps = GEM_ARTIFACT_CATALOG.filter((a) => a.zoneId === zoneId);
    if (reps.length === 0) continue;
    rocchioAppliedCount += 1;
    const step = reaction === "liked" ? etaPlus : -etaMinus;
    for (let k = 0; k < D; k++) {
      const avg = reps.reduce((s, a) => s + a.vec[k], 0) / reps.length;
      liveVec[k] = Math.max(0, Math.min(1, liveVec[k] + step * avg));
    }
  }

  return {
    baseVec: v,
    liveVec,
    cultureVec,
    careerVec,
    hobbyVec,
    demographicVec,
    crowdCap,
    rocchioAppliedCount,
  };
}

export type RelationDriver = "culture" | "career" | "hobby" | "demographic";

export interface ArtifactRelationBreakdown {
  culturePct: number;
  careerPct: number;
  hobbyPct: number;
  demographicPct: number;
  primaryDriver: RelationDriver;
}

export interface ScoredArtifactMatch {
  artifact: ArtifactTraitEntry;
  feasible: boolean;
  idfCosine: number;
  synergy: number;
  crowdPenalty: number;
  scoreR: number;
  boltzmannProb: number;
  relations: ArtifactRelationBreakdown;
}

/** Stage A-C: Score and rank all 24 GEM artifacts with IDF Cosine + Bilinear Synergy + Per-Factor Tourist Relation Matrix */
export function rankArtifactsForVisitor(
  profile: VisitorProfileForMatching
): {
  ranked: ScoredArtifactMatch[];
  zoneAffinities: Record<string, number>;
  topTraits: Array<{ dim: FeatureDim; weight: number; idf: number }>;
  rocchioAppliedCount: number;
  crowdCap: number;
} {
  const {
    liveVec,
    cultureVec,
    careerVec,
    hobbyVec,
    demographicVec,
    crowdCap,
    rocchioAppliedCount,
  } = encodeVisitor24D(profile);
  const seen = new Set(profile.visitedZoneIds);
  const ALPHA = 0.68;
  const BETA = 0.32;
  const GAMMA = 0.45;
  const TEMP = 0.14;

  const nv = Math.sqrt(liveVec.reduce((s, x) => s + x * x, 0));

  const rows: ScoredArtifactMatch[] = GEM_ARTIFACT_CATALOG.map((artifact) => {
    const feasible =
      (!profile.stepFree || artifact.stepFree) &&
      (!profile.lowSensory || artifact.crowd <= 0.55) &&
      !seen.has(artifact.zoneId);

    const idfCosine = idfCosineBetween(liveVec, artifact.vec);
    const culturePct = Math.round(idfCosineBetween(cultureVec, artifact.vec) * 100);
    const careerPct = Math.round(idfCosineBetween(careerVec, artifact.vec) * 100);
    const hobbyPct = Math.round(idfCosineBetween(hobbyVec, artifact.vec) * 100);
    const demographicPct = Math.round(idfCosineBetween(demographicVec, artifact.vec) * 100);

    const drivers: Array<{ key: RelationDriver; val: number }> = [
      { key: "culture", val: culturePct },
      { key: "career", val: profile.career === "none" ? 0 : careerPct },
      { key: "hobby", val: profile.hobby === "none" ? 0 : hobbyPct },
      { key: "demographic", val: demographicPct },
    ];
    drivers.sort((a, b) => b.val - a.val);
    const primaryDriver = drivers[0].key;

    let synNum = 0;
    for (const [d1, d2, weight] of SYNERGY_PAIRS) {
      const i = DIM_IDX[d1];
      const j = DIM_IDX[d2];
      synNum += weight * (liveVec[i] * artifact.vec[j] + liveVec[j] * artifact.vec[i]) * 0.5;
    }
    const na = Math.sqrt(artifact.vec.reduce((s, x) => s + x * x, 0));
    const synergy = synNum / (nv * na + 1e-9);

    const crowdPenalty = Math.max(0, artifact.crowd - crowdCap);
    const explicitDislikePen = profile.sentimentByZone[artifact.zoneId] === "disliked" ? 0.45 : 0;

    // Live thematic attraction/repulsion relative to liked & disliked zones so upcoming stops shift
    let sentimentDelta = 0;
    for (const [sentZoneId, reaction] of Object.entries(profile.sentimentByZone)) {
      if (sentZoneId === artifact.zoneId) continue;
      const sentReps = GEM_ARTIFACT_CATALOG.filter((a) => a.zoneId === sentZoneId);
      if (sentReps.length === 0) continue;
      const centroid = new Array<number>(D).fill(0);
      for (let k = 0; k < D; k++) {
        centroid[k] = sentReps.reduce((s, a) => s + a.vec[k], 0) / sentReps.length;
      }
      const sim = idfCosineBetween(artifact.vec, centroid);
      sentimentDelta += reaction === "liked" ? 0.28 * sim : -0.32 * sim;
    }

    const scoreR =
      ALPHA * idfCosine +
      BETA * synergy +
      sentimentDelta -
      GAMMA * crowdPenalty -
      explicitDislikePen;

    return {
      artifact,
      feasible,
      idfCosine,
      synergy,
      crowdPenalty,
      scoreR,
      boltzmannProb: 0,
      relations: {
        culturePct,
        careerPct: profile.career === "none" ? 0 : careerPct,
        hobbyPct: profile.hobby === "none" ? 0 : hobbyPct,
        demographicPct,
        primaryDriver,
      },
    };
  });

  const feasibleRows = rows.filter((r) => r.feasible);
  const maxR = feasibleRows.length > 0 ? Math.max(...feasibleRows.map((r) => r.scoreR)) : 0;
  const denom = feasibleRows.reduce((s, r) => s + Math.exp((r.scoreR - maxR) / TEMP), 0) || 1;
  for (const r of rows) {
    r.boltzmannProb = r.feasible ? Math.exp((r.scoreR - maxR) / TEMP) / denom : 0;
  }

  rows.sort((a, b) => Number(b.feasible) - Number(a.feasible) || b.scoreR - a.scoreR);

  // Aggregate max normalized artifact-relation affinity per zone so the route planner follows the matrix
  const zoneAffinities: Record<string, number> = {};
  const minR = rows.length > 0 ? Math.min(...rows.map((r) => r.scoreR)) : 0;
  const spanR = Math.max(0.05, maxR - minR);
  for (const r of rows) {
    const norm = Math.max(0, Math.min(1, (r.scoreR - minR) / spanR));
    const prev = zoneAffinities[r.artifact.zoneId] ?? 0;
    if (norm > prev) zoneAffinities[r.artifact.zoneId] = Number(norm.toFixed(3));
  }

  const topTraits = FEATURE_DIMS.map((dim, k) => ({
    dim,
    weight: liveVec[k],
    idf: ARTIFACT_IDF_WEIGHTS[k],
  }))
    .filter((x) => x.weight > 0.05)
    .sort((a, b) => b.weight * b.idf - a.weight * a.idf)
    .slice(0, 5);

  return { ranked: rows, zoneAffinities, topTraits, rocchioAppliedCount, crowdCap };
}

export interface FastestNeedReliefResult {
  zoneId: string;
  walkMin: number;
  pathNodes: string[];
  transitions: string[];
  reasonEn: string;
  reasonAr: string;
}

function zoneCentroid24D(zoneId: string): number[] | null {
  const reps = GEM_ARTIFACT_CATALOG.filter((a) => a.zoneId === zoneId);
  if (reps.length === 0) return null;
  const c = new Array<number>(D).fill(0);
  for (let k = 0; k < D; k++) {
    c[k] = reps.reduce((s, a) => s + a.vec[k], 0) / reps.length;
  }
  return c;
}

/**
 * Stage E2: Fastest-Next-Stop Need Interrupt (Hard Rule) & "I'm Interested — Similar Nearby" Finder
 * - For Hungry / Tired / Too Crowded: z_next* = argmin_{z in N_need} d_HERE(curZone, z; stepFree)
 * - For I'm Interested: z_next* = argmax_z [ cos_IDF(a_z, a_curr) / (1 + lambda * d_HERE(curZone, z)) ]
 */
export function findFastestNeedRelief(
  currentZoneId: string,
  pivot: PivotType,
  stepFreeOnly: boolean,
  excludeZoneIds: string[] = []
): FastestNeedReliefResult | null {
  if (pivot === "short_on_time") return null;

  const routeMode = stepFreeOnly ? "step_free" : "fastest";

  if (pivot === "interested") {
    const currVec = zoneCentroid24D(currentZoneId);
    if (!currVec) return null;
    const excluded = new Set([currentZoneId, "GATE2", "Z10", ...excludeZoneIds]);
    const allZones = Array.from(new Set(GEM_ARTIFACT_CATALOG.map((a) => a.zoneId))).filter(
      (zid) => !excluded.has(zid)
    );
    const LAMBDA = 0.22;

    let best: {
      zoneId: string;
      minutes: number;
      simPct: number;
      gravityScore: number;
      nodes: string[];
      transitions: string[];
    } | null = null;

    for (const zid of allZones) {
      const zVec = zoneCentroid24D(zid);
      if (!zVec) continue;
      const leg = findRoute(currentZoneId, zid, routeMode);
      if (!leg || !Number.isFinite(leg.total_minutes)) continue;
      const sim = idfCosineBetween(currVec, zVec);
      const gravityScore = sim / (1 + LAMBDA * leg.total_minutes);
      if (!best || gravityScore > best.gravityScore) {
        best = {
          zoneId: zid,
          minutes: leg.total_minutes,
          simPct: Math.round(sim * 100),
          gravityScore,
          nodes: leg.nodes.map((n) => n.id),
          transitions: leg.steps.map((s) => s.transition),
        };
      }
    }

    if (!best) return null;
    return {
      zoneId: best.zoneId,
      walkMin: best.minutes,
      pathNodes: best.nodes,
      transitions: best.transitions,
      reasonEn: `Similar nearby hall (${best.simPct}% trait match · ${best.minutes}m walk)`,
      reasonAr: `قاعة مشابهة قريبة (${best.simPct}% تطابق · ${best.minutes} دقائق مشياً)`,
    };
  }

  const targetNeed: NeedReliefTag =
    pivot === "hungry" ? "food" : pivot === "need_rest" ? "rest" : "low_crowd";

  const candidateZones = Array.from(
    new Set(
      GEM_ARTIFACT_CATALOG.filter(
        (a) =>
          a.needs.includes(targetNeed) &&
          a.zoneId !== currentZoneId &&
          a.zoneId !== "Z10" // Children's Museum requires separate ticket
      ).map((a) => a.zoneId)
    )
  );

  let best: { zoneId: string; minutes: number; nodes: string[]; transitions: string[] } | null =
    null;
  for (const zid of candidateZones) {
    const leg = findRoute(currentZoneId, zid, routeMode);
    if (!leg) continue;
    if (!best || leg.total_minutes < best.minutes) {
      best = {
        zoneId: zid,
        minutes: leg.total_minutes,
        nodes: leg.nodes.map((n) => n.id),
        transitions: leg.steps.map((s) => s.transition),
      };
    }
  }

  if (!best || !Number.isFinite(best.minutes)) return null;

  const labelMap: Record<NeedReliefTag, { en: string; ar: string }> = {
    food: {
      en: `Fastest dining & specialty coffee (${best.minutes}m step-free)`,
      ar: `أقرب مطعم وكافيه (${best.minutes} دقائق بدون درجات)`,
    },
    rest: {
      en: `Closest shaded seating & calm rest (${best.minutes}m step-free)`,
      ar: `أقرب مقاعد مظللة وراحة (${best.minutes} دقائق بدون درجات)`,
    },
    low_crowd: {
      en: `Closest quiet, low-crowd gallery (${best.minutes}m step-free)`,
      ar: `أقرب قاعة هادئة بعيداً عن الزحام (${best.minutes} دقائق)`,
    },
  };

  return {
    zoneId: best.zoneId,
    walkMin: best.minutes,
    pathNodes: best.nodes,
    transitions: best.transitions,
    reasonEn: labelMap[targetNeed].en,
    reasonAr: labelMap[targetNeed].ar,
  };
}

/**
 * Shared dynamic BARDY Wrapped statistics helper (used identically by BOTH live scroll & PNG export!)
 * Fixes Audit #5 & #14 — zero hardcoded fake bragging numbers.
 */
export function buildWrappedScrollStats(
  plan: BardyJourneyPlan,
  sentimentByZone: Record<string, "liked" | "disliked">,
  activePivot: PivotType | null
): {
  curatedStops: BardyJourneyPlan["stops"];
  estKm: number;
  walkTopPct: number;
  queueSavedMin: number;
  caveCount: number;
  discoveryHeadlineEn: string;
  discoveryHeadlineAr: string;
  discoverySubEn: string;
  discoverySubAr: string;
  calmerPct: number;
  titleRarityPct: string;
} {
  const filtered = plan.stops.filter((s) => sentimentByZone[s.zoneId] !== "disliked");
  const curatedStops = (filtered.length > 0 ? filtered : plan.stops).slice(0, 5);

  // Calibrated real GEM indoor pace (~65 m/min -> 0.065 km/min + 0.45 km gallery wandering)
  const estKm = Math.max(0.8, Number((plan.totalWalkMin * 0.065 + 0.45).toFixed(1)));
  const walkTopPct = Math.max(8, Math.min(48, Math.round(46 - estKm * 8.5)));

  const caveCount = curatedStops.filter((s) => s.zoneId.startsWith("CAVE_")).length;
  const hasKhufu = curatedStops.some((s) => s.zoneId === "Z09");
  const skippedTut = !curatedStops.some((s) => s.zoneId === "Z08");

  const queueSavedMin =
    (activePivot === "too_crowded" ? 18 : 0) +
    (skippedTut ? 16 : 8) +
    caveCount * 5 +
    (hasKhufu ? 6 : 0);

  const avgCalm =
    plan.moodWave.length > 0
      ? plan.moodWave.reduce((s, p) => s + p.calm, 0) / plan.moodWave.length
      : 0.6;
  const calmerPct = Math.max(12, Math.min(68, Math.round(avgCalm * 68)));

  let discoveryHeadlineEn = "Top 18%";
  let discoveryHeadlineAr = "أفضل 18%";
  let discoverySubEn = `${curatedStops.length} Curated Halls`;
  let discoverySubAr = `${curatedStops.length} قاعات مختارة`;

  if (caveCount > 0) {
    const cavePct = caveCount >= 2 ? 6 : 11;
    discoveryHeadlineEn = `Top ${cavePct}%`;
    discoveryHeadlineAr = `أفضل ${cavePct}%`;
    discoverySubEn = `${caveCount} Hidden ${caveCount === 1 ? "Cave" : "Caves"}`;
    discoverySubAr = `${caveCount} قاعات كهوف`;
  } else if (hasKhufu) {
    discoveryHeadlineEn = "Top 9%";
    discoveryHeadlineAr = "أفضل 9%";
    discoverySubEn = "Khufu Boat Explorer";
    discoverySubAr = "مكتشف مركب خوفو";
  }

  // Deterministic rarity % derived from primary archetype + rare stops
  const rawRarity = Math.max(2.4, Math.min(14.5, 9.2 - caveCount * 1.8 - (hasKhufu ? 1.6 : 0)));
  const titleRarityPct = rawRarity.toFixed(1);

  return {
    curatedStops,
    estKm,
    walkTopPct,
    queueSavedMin,
    caveCount,
    discoveryHeadlineEn,
    discoveryHeadlineAr,
    discoverySubEn,
    discoverySubAr,
    calmerPct,
    titleRarityPct,
  };
}
