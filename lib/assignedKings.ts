/**
 * BARDY — Assigned Real GEM Monarchs (100% FAQ-006 Photo-Permitted Halls Only)
 * + Deterministic Zero-AI Personalized "My GEM Wrapped" Copy Generator.
 *
 * Includes both iconic GEM kings and authentic niche monarchs physically exhibited inside GEM
 * (strictly excluding Z08 Tutankhamun to enforce FAQ-006 no-photo compliance).
 */

import { CAREER_OPTIONS, HOBBY_OPTIONS, NATIONALITY_OPTIONS } from "./personalBridges";
import type { CareerId, HobbyId, NationalityId } from "./personalBridges";
import type { VisitorInput } from "./bardyMath";

export interface AssignedGemKing {
  id: string;
  name_en: string;
  name_ar: string;
  shortTitle_en: string;
  shortTitle_ar: string;
  dynasty_en: string;
  dynasty_ar: string;
  cartoucheLetters: string;
  validZoneIds: string[];
  photoPermitted: true;
  isNiche: boolean;
  monument_en: string;
  monument_ar: string;
  clue_en: string;
  clue_ar: string;
  sourceRef: string;
}

export const ASSIGNED_GEM_KINGS: readonly AssignedGemKing[] = [
  {
    id: "ramesses_ii",
    name_en: "King Ramesses II",
    name_ar: "الملك رمسيس الثاني",
    shortTitle_en: "Ramesses the Great",
    shortTitle_ar: "رمسيس الأعظم",
    dynasty_en: "New Kingdom · 19th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة 19",
    cartoucheLetters: "RAMESSES",
    validZoneIds: ["Z01", "Z02", "Z03"],
    photoPermitted: true,
    isNiche: false,
    monument_en: "12m 83-Ton Granite Colossus & Hanging Obelisk",
    monument_ar: "التمثال الجرانيتي الضخم (12م، 83 طناً) والمسلة المعلقة",
    clue_en:
      "Look for the towering 12-meter granite colossus welcoming everyone in the Grand Hall (Z02) or his Hanging Obelisk outside (Z01).",
    clue_ar:
      "ابحث عن التمثال الجرانيتي العملاق (12 متراً) في البهو العظيم (Z02) أو المسلة المعلقة في الساحة (Z01).",
    sourceRef: "ART-001 / ART-002 / ART-003",
  },
  {
    id: "khufu",
    name_en: "King Khufu",
    name_ar: "الملك خوفو",
    shortTitle_en: "Khufu of the Solar Ship",
    shortTitle_ar: "خوفو صاحب مركب الشمس",
    dynasty_en: "Old Kingdom · 4th Dynasty",
    dynasty_ar: "الدولة القديمة · الأسرة 4",
    cartoucheLetters: "KHUFU",
    validZoneIds: ["Z09"],
    photoPermitted: true,
    isNiche: false,
    monument_en: "43.4m Nail-Free Cedar Solar Boat",
    monument_ar: "مركب الشمس الخشبي (43.4 متراً بلا مسامير)",
    clue_en:
      "Head to the sunlit pavilion housing a 43-meter cedarwood ship stitched with rope and zero nails (Khufu's Boats Museum, Z09).",
    clue_ar:
      "توجّه إلى الجناح المضيء الذي يضم مركب الأرز بطول 43 متراً المربوط بالحبال بلا مسامير (متحف مراكب خوفو Z09).",
    sourceRef: "ART-017",
  },
  {
    id: "hatshepsut",
    name_en: "Queen Hatshepsut",
    name_ar: "الملكة حتشبسوت",
    shortTitle_en: "Queen Hatshepsut",
    shortTitle_ar: "الملكة حتشبسوت",
    dynasty_en: "New Kingdom · 18th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة 18",
    cartoucheLetters: "HATSHEPSUT",
    validZoneIds: ["Z03"],
    photoPermitted: true,
    isNiche: false,
    monument_en: "Granite Obelisk Pyramidion on the Grand Staircase",
    monument_ar: "قمة مسلة (هريم) الملكة حتشبسوت على الدرج العظيم",
    clue_en:
      "Ascend the Grand Staircase (Z03) to spot the gleaming carved granite obelisk capstone commissioned by Egypt's visionary female pharaoh.",
    clue_ar:
      "اصعد الدرج العظيم (Z03) لتجد قمة المسلة الجرانيتية المنحوتة التي أقامتها الملكة حتشبسوت.",
    sourceRef: "ART-006",
  },
  {
    id: "thutmose_iii",
    name_en: "King Thutmose III",
    name_ar: "الملك تحتمس الثالث",
    shortTitle_en: "Thutmose the Strategist",
    shortTitle_ar: "تحتمس القائد",
    dynasty_en: "New Kingdom · 18th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة 18",
    cartoucheLetters: "THUTMOSE",
    validZoneIds: ["Z06"],
    photoPermitted: true,
    isNiche: false,
    monument_en: "Calm Imperial Royal Statue in Main Galleries 7–9",
    monument_ar: "التمثال الملكي الهادئ في القاعات الرئيسية 7–9",
    clue_en:
      "Explore Main Galleries 7–9 (Z06, New Kingdom) to find the remarkably calm, focused portrait statue of Egypt's master strategist.",
    clue_ar:
      "استكشف القاعات الرئيسية 7–9 (Z06، الدولة الحديثة) لتجد التمثال الهادئ الواثق للقائد تحتمس الثالث.",
    sourceRef: "ART-008",
  },
  {
    id: "amenhotep_ii",
    name_en: "King Amenhotep II",
    name_ar: "الملك أمنحتب الثاني",
    shortTitle_en: "Amenhotep the Archer",
    shortTitle_ar: "أمنحتب الثاني",
    dynasty_en: "New Kingdom · 18th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة 18",
    cartoucheLetters: "AMENHOTEP",
    validZoneIds: ["Z06"],
    photoPermitted: true,
    isNiche: true,
    monument_en: "Royal Granite Statue in Main Galleries 7–9",
    monument_ar: "التمثال الملكي الجرانيتي في القاعات 7–9",
    clue_en:
      "Look inside Main Galleries 7–9 (Z06) for the athletic 18th-Dynasty pharaoh famed for drawing a bow no soldier could bend.",
    clue_ar:
      "ابحث داخل القاعات الرئيسية 7–9 (Z06) عن فرعون الأسرة 18 المشهور بقوته الرياضية ومهارته في الرماية.",
    sourceRef: "ART-007",
  },
  {
    id: "senusret_i",
    name_en: "King Senusret I",
    name_ar: "الملك سنوسرت الأول",
    shortTitle_en: "Senusret of the Ten Statues",
    shortTitle_ar: "سنوسرت الأول",
    dynasty_en: "Middle Kingdom · 12th Dynasty",
    dynasty_ar: "الدولة الوسطى · الأسرة 12",
    cartoucheLetters: "SENUSRET",
    validZoneIds: ["Z03", "Z05"],
    photoPermitted: true,
    isNiche: true,
    monument_en: "Ten Seated Limestone Statues from Lisht (Grand Staircase & Galleries 4–6)",
    monument_ar: "تماثيل سنوسرت الأول الجالسة من اللشت (الدرج العظيم والقاعات 4–6)",
    clue_en:
      "Spot the iconic row of crisp white limestone seated royal statues from Lisht along the Grand Staircase (Z03) and Middle Kingdom Galleries 4–6 (Z05).",
    clue_ar:
      "ابحث عن صف التماثيل الجيرية البيضاء الجالسة من اللشت على الدرج العظيم (Z03) وقاعات الدولة الوسطى 4–6 (Z05).",
    sourceRef: "GEM-Z03 / Z05",
  },
  {
    id: "merenptah",
    name_en: "King Merenptah",
    name_ar: "الملك مرنبتاح",
    shortTitle_en: "Merenptah of the Victory Column",
    shortTitle_ar: "مرنبتاح صاحب عمود النصر",
    dynasty_en: "New Kingdom · 19th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة 19",
    cartoucheLetters: "MERENPTAH",
    validZoneIds: ["Z02", "Z03"],
    photoPermitted: true,
    isNiche: true,
    monument_en: "Granite Victory Column in the Grand Hall & Staircase",
    monument_ar: "عمود النصر الجرانيتي في البهو العظيم والدرج العظيم",
    clue_en:
      "Look beside Ramesses II in the Grand Hall (Z02) and lower Grand Staircase (Z03) for the towering pink-granite Victory Column of his son, King Merenptah.",
    clue_ar:
      "انظر بجوار رمسيس الثاني في البهو العظيم (Z02) وبداية الدرج العظيم (Z03) لتجد عمود النصر الجرانيتي لابنه الملك مرنبتاح.",
    sourceRef: "GEM-Z02 / Z03",
  },
  {
    id: "khafre",
    name_en: "King Khafre",
    name_ar: "الملك خفرع",
    shortTitle_en: "Khafre of Giza",
    shortTitle_ar: "خفرع باني الهرم الثاني",
    dynasty_en: "Old Kingdom · 4th Dynasty",
    dynasty_ar: "الدولة القديمة · الأسرة 4",
    cartoucheLetters: "KHAFRE",
    validZoneIds: ["Z04"],
    photoPermitted: true,
    isNiche: true,
    monument_en: "Old Kingdom Royal Sculpture & Pyramid Court in Galleries 1–3",
    monument_ar: "منحوتات الدولة القديمة الملكية في القاعات 1–3",
    clue_en:
      "Step into Main Galleries 1–3 (Z04, Prehistory & Old Kingdom) to discover sculptures from the court of Khafre, builder of Giza's Second Pyramid.",
    clue_ar:
      "ادخل القاعات الرئيسية 1–3 (Z04، الدولة القديمة) لتكتشف منحوتات عصر الملك خفرع باني الهرم الثاني.",
    sourceRef: "GEM-Z04",
  },
  {
    id: "amenemhat_iii",
    name_en: "King Amenemhat III",
    name_ar: "الملك أمنمحات الثالث",
    shortTitle_en: "Amenemhat the Engineer",
    shortTitle_ar: "أمنمحات الثالث",
    dynasty_en: "Middle Kingdom · 12th Dynasty",
    dynasty_ar: "الدولة الوسطى · الأسرة 12",
    cartoucheLetters: "AMENEMHAT",
    validZoneIds: ["Z05"],
    photoPermitted: true,
    isNiche: true,
    monument_en: "Middle Kingdom Royal Statuary in Main Galleries 4–6",
    monument_ar: "التماثيل الملكية في قاعات الدولة الوسطى 4–6",
    clue_en:
      "Walk into Main Galleries 4–6 (Z05, Middle Kingdom) to find the intense, realistic portraits of King Amenemhat III, master of Fayoum's waterworks.",
    clue_ar:
      "ادخل قاعات الدولة الوسطى 4–6 (Z05) لتجد التماثيل الواقعية المعبرة للملك أمنمحات الثالث مهندس مشاريع الفيوم.",
    sourceRef: "GEM-Z05",
  },
  {
    id: "seti_i",
    name_en: "King Seti I",
    name_ar: "الملك سيتي الأول",
    shortTitle_en: "Seti the Master Carver",
    shortTitle_ar: "سيتي الأول",
    dynasty_en: "New Kingdom · 19th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة 19",
    cartoucheLetters: "SETI",
    validZoneIds: ["Z03", "Z06"],
    photoPermitted: true,
    isNiche: true,
    monument_en: "Fine New Kingdom Royal Reliefs & Statuary (Staircase & Galleries 7–9)",
    monument_ar: "النقوش والتماثيل الملكية الدقيقة (الدرج العظيم والقاعات 7–9)",
    clue_en:
      "Look along the Grand Staircase (Z03) and New Kingdom Galleries 7–9 (Z06) for the crisp, razor-sharp royal reliefs of Ramesses II's father, King Seti I.",
    clue_ar:
      "ابحث على الدرج العظيم (Z03) وقاعات الدولة الحديثة 7–9 (Z06) عن النقوش الملكية فائقة الدقة للملك سيتي الأول.",
    sourceRef: "GEM-Z03 / Z06",
  },
];

export const CREW_COLORS = ["#0F766E", "#B45309", "#1D4ED8", "#9D174D"] as const;

export function getAssignedKingById(id: string): AssignedGemKing {
  return ASSIGNED_GEM_KINGS.find((k) => k.id === id) ?? ASSIGNED_GEM_KINGS[0];
}

/**
 * Picks distinct, real GEM monarchs for up to 4 crew members, prioritizing kings whose halls
 * actually appear on the visitor's route (plus profile affinity so engineers get Khufu/Amenemhat III, etc.).
 */
export function pickAssignedKingsForRoute(
  routeZoneIds: string[],
  count: number,
  profile?: { career?: CareerId; nationality?: NationalityId; hobby?: HobbyId }
): AssignedGemKing[] {
  const routeSet = new Set(routeZoneIds);
  const scored = ASSIGNED_GEM_KINGS.map((king, idx) => {
    let score = 0;
    const onRoute = king.validZoneIds.some((z) => routeSet.has(z));
    if (onRoute) score += 20;
    // Slight deterministic preference by career/hobby
    if (profile?.career === "engineer" && (king.id === "khufu" || king.id === "amenemhat_iii")) {
      score += 8;
    }
    if (profile?.career === "artist" && (king.id === "seti_i" || king.id === "hatshepsut")) {
      score += 8;
    }
    if (profile?.career === "doctor" && (king.id === "hatshepsut" || king.id === "senusret_i")) {
      score += 8;
    }
    if (profile?.career === "business" && (king.id === "ramesses_ii" || king.id === "merenptah")) {
      score += 8;
    }
    if (profile?.career === "educator" && (king.id === "thutmose_iii" || king.id === "khafre")) {
      score += 8;
    }
    if (profile?.hobby === "sailing" && king.id === "khufu") score += 6;
    if (profile?.hobby === "sports" && king.id === "amenhotep_ii") score += 6;
    // Small tie-breaker preserving variety (mixes iconic + niche monarchs across crew)
    return { king, score: score - idx * 0.1 };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, Math.max(1, Math.min(4, count))).map((s) => s.king);
}

export interface PersonalizedWrappedCopy {
  royalHeadlineEn: string;
  royalHeadlineAr: string;
  contributionSubtitleEn: string;
  contributionSubtitleAr: string;
  contributionBadgeEn: string;
  contributionBadgeAr: string;
  trailSectionTitleEn: string;
  trailSectionTitleAr: string;
  selfieSectionTitleEn: string;
  selfieSectionTitleAr: string;
  stationsSectionTitleEn: string;
  stationsSectionTitleAr: string;
  statWalkLabelEn: string;
  statWalkLabelAr: string;
  statMatchLabelEn: string;
  statMatchLabelAr: string;
  statStationsLabelEn: string;
  statStationsLabelAr: string;
  statKingLabelEn: string;
  statKingLabelAr: string;
}

const NAT_ORIGIN_EN: Record<NationalityId, string> = {
  japanese: "KYOTO",
  chinese: "SILK ROAD",
  egyptian: "CAIRO",
  european: "EUROPEAN",
  american: "TRANSATLANTIC",
  arab_gulf: "ARABIAN",
  global: "GLOBAL",
};

const NAT_ORIGIN_AR: Record<NationalityId, string> = {
  japanese: "الياباني",
  chinese: "الآسيوي",
  egyptian: "القاهري",
  european: "الأوروبي",
  american: "الأمريكي",
  arab_gulf: "الخليجي",
  global: "العالمي",
};

const CAREER_ROLE_EN: Record<CareerId, string> = {
  engineer: "ARCHITECT",
  doctor: "HEALER",
  artist: "ARTISAN",
  educator: "CHRONICLER",
  business: "STRATEGIST",
  student: "SCHOLAR",
  none: "EXPLORER",
};

const CAREER_ROLE_AR: Record<CareerId, string> = {
  engineer: "مهندس",
  doctor: "حكيم",
  artist: "فنان",
  educator: "مؤرخ",
  business: "قائد",
  student: "باحث",
  none: "مستكشف",
};

/**
 * Deterministic Zero-AI personalized titles, subtitles & stat labels for "My GEM Wrapped".
 */
export function buildPersonalizedWrappedCopy(params: {
  visitorName: string;
  nationality: NationalityId;
  career: CareerId;
  hobby: HobbyId;
  groupChip: VisitorInput["groupChip"];
  stepFree: boolean;
  crewNames: string[];
  primaryKing: AssignedGemKing;
  topHallLabelEn: string;
  topHallLabelAr: string;
  stampedCount: number;
  estKm: string;
  selfiesCount: number;
}): PersonalizedWrappedCopy {
  const cleanName = (params.visitorName.trim() || "TRAVELER").toUpperCase();
  const originEn = NAT_ORIGIN_EN[params.nationality] ?? "GLOBAL";
  const originAr = NAT_ORIGIN_AR[params.nationality] ?? "العالمي";
  const roleEn =
    params.groupChip === "family"
      ? "CARAVAN"
      : params.groupChip === "rehla"
      ? "YOUNG SCRIBES"
      : CAREER_ROLE_EN[params.career] ?? "EXPLORER";
  const roleAr =
    params.groupChip === "family"
      ? "قافلة"
      : params.groupChip === "rehla"
      ? "كُتّاب النيل"
      : CAREER_ROLE_AR[params.career] ?? "مستكشف";

  const kingShortEn = params.primaryKing.shortTitle_en.toUpperCase();
  const kingShortAr = params.primaryKing.shortTitle_ar;

  const royalHeadlineEn = `THE ${originEn} ${roleEn} OF ${kingShortEn}`;
  const royalHeadlineAr = `${roleAr} ${originAr} · رفيق ${kingShortAr}`;

  const n = params.stampedCount;
  const contributionSubtitleEn =
    n > 0
      ? `You contributed to the GEM experience — your ${n} hands-on museum station${n === 1 ? "" : "s"} & live insights helped care for today's galleries and guide calmer paths for future visitors.`
      : "You contributed to the GEM experience — your live route insights helped guide calmer paths across today's galleries, and 7 hands-on restoration stations await your seal.";
  const contributionSubtitleAr =
    n > 0
      ? `لقد ساهمت في صنع تجربة المتحف المصري الكبير — مشاركتك في ${n} محطات تفاعلية ساعدت في إثراء المتحف ورسم مسارات أهدأ لزوار اليوم.`
      : "لقد ساهمت في صنع تجربة المتحف المصري الكبير — اختياراتك ساعدت في رسم مسارات أهدأ، وتنتظرك 7 محطات تفاعلية لوضع بصمتك.";

  const contributionBadgeEn = `GEM Contributor · ${n} Hands-On Station${n === 1 ? "" : "s"} Completed`;
  const contributionBadgeAr = `مساهم في المتحف · ${n} محطات تفاعلية مكتملة`;

  const trailFlavorEn =
    params.career === "engineer"
      ? "ARCHITECTURAL TRAIL"
      : params.career === "artist"
      ? "GALLERY ATELIER TRAIL"
      : params.career === "doctor"
      ? "SERENE RESTORATION TRAIL"
      : params.groupChip === "family"
      ? "FAMILY EXPEDITION TRAIL"
      : "ROYAL DISCOVERY TRAIL";

  const trailSectionTitleEn = `${cleanName}'S ${trailFlavorEn} THROUGH GEM`;
  const trailSectionTitleAr = `مسار ${cleanName} الشخصي عبر المتحف المصري الكبير`;

  const crewTitleNames =
    params.crewNames.length >= 2
      ? `${params.crewNames[0].toUpperCase()} & ${params.crewNames[1].toUpperCase()}`
      : cleanName;

  const selfieSectionTitleEn = `${crewTitleNames}'S ROYAL SELFIE HUNT`;
  const selfieSectionTitleAr = `مطاردة سيلفي الملوك لـ ${crewTitleNames}`;

  const stationsSectionTitleEn = `${cleanName}'S HANDS-ON MARK ON GEM`;
  const stationsSectionTitleAr = `بصمة ${cleanName} الملموسة في المتحف`;

  const natLabel = NATIONALITY_OPTIONS.find((x) => x.id === params.nationality)?.en;
  const carLabel = CAREER_OPTIONS.find((x) => x.id === params.career)?.en;
  const hobLabel = HOBBY_OPTIONS.find((x) => x.id === params.hobby)?.en;
  const craftTagEn =
    carLabel && params.career !== "none"
      ? carLabel.split("/")[0].trim()
      : hobLabel && params.hobby !== "none"
      ? hobLabel.split("/")[0].trim()
      : natLabel ?? "GEM";

  const statWalkLabelEn = params.stepFree
    ? `${params.estKm} km · Step-Free Stroll`
    : `${params.estKm} km · Gallery Stride`;
  const statWalkLabelAr = params.stepFree
    ? `${params.estKm} كم · مسار بدون درجات`
    : `${params.estKm} كم · جولة القاعات`;

  const shortTopHall = params.topHallLabelEn.replace(/\s*\([^)]*\)/g, "").slice(0, 22);
  const statMatchLabelEn = `#1 ${craftTagEn} Match: ${shortTopHall}`;
  const statMatchLabelAr = `أقرب محطة لك: ${params.topHallLabelAr.slice(0, 20)}`;

  const statStationsLabelEn = `${n} Hands-On Restoration Deed${n === 1 ? "" : "s"}`;
  const statStationsLabelAr = `${n} محطات ترميم تفاعلية`;

  const statKingLabelEn =
    params.selfiesCount > 0
      ? `Royal Selfie w/ ${params.primaryKing.name_en}`
      : `Assigned: ${params.primaryKing.name_en}`;
  const statKingLabelAr =
    params.selfiesCount > 0
      ? `سيلفي ملكي مع ${params.primaryKing.name_ar}`
      : `الملك المعيّن: ${params.primaryKing.name_ar}`;

  return {
    royalHeadlineEn,
    royalHeadlineAr,
    contributionSubtitleEn,
    contributionSubtitleAr,
    contributionBadgeEn,
    contributionBadgeAr,
    trailSectionTitleEn,
    trailSectionTitleAr,
    selfieSectionTitleEn,
    selfieSectionTitleAr,
    stationsSectionTitleEn,
    stationsSectionTitleAr,
    statWalkLabelEn,
    statWalkLabelAr,
    statMatchLabelEn,
    statMatchLabelAr,
    statStationsLabelEn,
    statStationsLabelAr,
    statKingLabelEn,
    statKingLabelAr,
  };
}
