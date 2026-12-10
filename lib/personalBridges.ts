import type { AgeBracket, VibeFocusId } from "./bardyMath";

/**
 * SESH (𓏞) — Deterministic Personal Mirror (Nationality, Career, Hobby) & Hyper-Personal Station Bridges.
 * Zero AI: pure curated lookup tables connecting GEM's verified R1 artifacts directly to who the visitor is.
 */

export type NationalityId =
  | "global"
  | "egyptian"
  | "chinese"
  | "japanese"
  | "european"
  | "american"
  | "arab_gulf";

export type CareerId =
  | "none"
  | "engineer"
  | "doctor"
  | "artist"
  | "educator"
  | "business"
  | "student";

export type HobbyId =
  | "none"
  | "food"
  | "photography"
  | "music"
  | "sailing"
  | "crafts"
  | "sports";

export interface PersonalOption<T extends string> {
  id: T;
  en: string;
  ar: string;
  vectorBoost?: Partial<Record<number, number>>;
}

export const NATIONALITY_OPTIONS: readonly PersonalOption<NationalityId>[] = [
  { id: "global", en: "International", ar: "دولي" },
  { id: "egyptian", en: "Egyptian", ar: "مصري", vectorBoost: { 1: 0.35 } },
  { id: "chinese", en: "Chinese", ar: "صيني", vectorBoost: { 2: 0.25, 1: 0.25 } },
  { id: "japanese", en: "Japanese", ar: "ياباني", vectorBoost: { 2: 0.3, 4: 0.25 } },
  { id: "european", en: "European", ar: "أوروبي", vectorBoost: { 1: 0.25, 7: 0.2 } },
  { id: "american", en: "American", ar: "أمريكي", vectorBoost: { 0: 0.3, 3: 0.2 } },
  { id: "arab_gulf", en: "Arab / Gulf", ar: "عربي / خليجي", vectorBoost: { 0: 0.25, 3: 0.25 } },
];

export const CAREER_OPTIONS: readonly PersonalOption<CareerId>[] = [
  { id: "none", en: "Skip Career", ar: "تخطي المهنة" },
  { id: "engineer", en: "Engineer / Architect", ar: "مهندس / معماري", vectorBoost: { 2: 0.65, 1: 0.2 } },
  { id: "doctor", en: "Doctor / Healer", ar: "طبيب / رعاية صحية", vectorBoost: { 1: 0.4, 4: 0.3 } },
  { id: "artist", en: "Artist / Designer", ar: "فنان / مصمم", vectorBoost: { 7: 0.45, 1: 0.35 } },
  { id: "educator", en: "Educator / Historian", ar: "معلم / مؤرخ", vectorBoost: { 1: 0.55, 7: 0.4 } },
  { id: "business", en: "Business / Leader", ar: "إدارة وأعمال", vectorBoost: { 0: 0.45, 2: 0.25 } },
  { id: "student", en: "Student", ar: "طالب", vectorBoost: { 2: 0.35, 3: 0.35 } },
];

export const HOBBY_OPTIONS: readonly PersonalOption<HobbyId>[] = [
  { id: "none", en: "Skip Hobby", ar: "تخطي الهواية" },
  { id: "food", en: "Food & Cooking", ar: "الطعام والطبخ", vectorBoost: { 4: 0.35, 3: 0.25 } },
  { id: "photography", en: "Photography", ar: "التصوير", vectorBoost: { 0: 0.35, 7: 0.4 } },
  { id: "music", en: "Music", ar: "الموسيقى", vectorBoost: { 1: 0.4, 6: 0.3 } },
  { id: "sailing", en: "Sailing & Travel", ar: "الإبحار والسفر", vectorBoost: { 2: 0.4, 1: 0.35 } },
  { id: "crafts", en: "Crafts & Making", ar: "الحرف اليدوية", vectorBoost: { 2: 0.45, 6: 0.3 } },
  { id: "sports", en: "Sports & Fitness", ar: "الرياضة", vectorBoost: { 0: 0.3, 3: 0.25 } },
];

export interface GoogleSyncProfile {
  id: string;
  name: string;
  label_en: string;
  label_ar: string;
  nationality: NationalityId;
  career: CareerId;
  hobby: HobbyId;
  groupChip: string;
  timeBudgetMin: number;
  isVisit2: boolean;
  stepFree?: boolean;
  keywords: string[];
  discardedSummary_en: string;
  discardedSummary_ar: string;
}

export const GOOGLE_SYNC_PROFILES: readonly GoogleSyncProfile[] = [
  {
    id: "kenji_kyoto",
    name: "KENJI",
    label_en: "Kenji Sato · Kyoto Acoustic Architect · Step-Free w/ Mom (150m)",
    label_ar: "كينجي ساتو · معماري صوتيات من كيوتو · بدون درجات مع والدته (150 د)",
    nationality: "japanese",
    career: "engineer",
    hobby: "music",
    groupChip: "senior",
    timeBudgetMin: 150,
    isVisit2: false,
    stepFree: true,
    keywords: ["architecture", "history"],
    discardedSummary_en:
      "Read Kyoto Kigumi & Acoustic Architecture interests + 150m window + Step-Free lift preference in RAM. Raw Google token immediately discarded (0 bytes stored).",
    discardedSummary_ar:
      "تمت قراءة اهتمامات عمارة الصوتيات وخشب الكيغومي ووقت 150 دقيقة في الذاكرة المؤقتة فقط وحذف رمز جوجل فوراً.",
  },
  {
    id: "wei_shanghai",
    name: "WEI",
    label_en: "Wei · Structural Engineer · Chinese · Photography (165m free)",
    label_ar: "وي · مهندس إنشائي · صيني · تصوير (165 د متاحة)",
    nationality: "chinese",
    career: "engineer",
    hobby: "photography",
    groupChip: "solo",
    timeBudgetMin: 165,
    isVisit2: false,
    keywords: ["architecture", "history"],
    discardedSummary_en:
      "Read 2 YouTube topics (Structural Engineering, Heritage Photography) + Calendar window (165m) in RAM. Raw OAuth token & Google profile immediately discarded (0 bytes stored).",
    discardedSummary_ar:
      "تمت قراءة موضوعين ووقت التقويم (165 د) في الذاكرة المؤقتة فقط وحذف رمز جوجل فوراً دون تخزين أي بيانات.",
  },
  {
    id: "elena_rome",
    name: "ELENA",
    label_en: "Elena · Physician · European · Food & Cooking (180m family)",
    label_ar: "إيلينا · طبيبة · أوروبية · طعام وطبخ (180 د عائلية)",
    nationality: "european",
    career: "doctor",
    hobby: "food",
    groupChip: "family",
    timeBudgetMin: 180,
    isVisit2: false,
    keywords: ["family_travel", "coffee_food"],
    discardedSummary_en:
      "Read 2 YouTube topics (Family Travel, Mediterranean Food) + Calendar window (180m) in RAM. Raw OAuth token & Google profile immediately discarded (0 bytes stored).",
    discardedSummary_ar:
      "تمت قراءة موضوعين ووقت التقويم (180 د) في الذاكرة المؤقتة فقط وحذف رمز جوجل فوراً دون تخزين أي بيانات.",
  },
];

export interface PersonalBridge {
  badge_en: string;
  badge_ar: string;
  text_en: string;
  text_ar: string;
  citations?: string[];
  rarityPct: number; // Simulated % of visitors today who unlocked this personal lens
}

const CULTURAL_DEPTH_RESEARCH: Record<
  NationalityId,
  { en: string; ar: string; citations: string[] }
> = {
  japanese: {
    en: "Comparative craft studies note that both Old Kingdom Egyptian workshops and Japan's traditional kigumi and miyadaiku guilds solved monumental timber and stone tolerances through interlocking dry joints, seasonal material seasoning, and intergenerational workshop transmission rather than metal fasteners (Lipke, 1984; Seike, 1977; Coaldrake, 1990).",
    ar: "تشير الدراسات المقارنة للحرف التقليدية إلى أن ورش مصر القديمة ونقابات النجارة اليابانية (كيغومي وميادايكو) عالجت أحمال الخشب والحجر بالتعشيق الدقيق وتجفيف المواد وتوارث الخبرة عبر الأجيال دون مسامير معدنية (Lipke, 1984; Seike, 1977; Coaldrake, 1990).",
    citations: [
      "Lipke, P. (1984). The Royal Ship of Cheops. British Archaeological Reports (BAR S225).",
      "Seike, K. (1977). The Art of Japanese Joinery. Weatherhill.",
      "Coaldrake, W. H. (1990). The Way of the Carpenter. Weatherhill.",
    ],
  },
  chinese: {
    en: "Comparative archaeology highlights how Nile Valley Egypt and Yellow/Yangtze River China independently engineered state-scale hydraulic agriculture, organic writing substrates (papyrus vs. Han bark paper), and sewn-plank riverine vessels to unify vast river corridors (Needham, 1971; Tsien, 1985; Trigger, 2003).",
    ar: "تُظهر دراسات الآثار المقارنة كيف طوّرت حضارة النيل وحضارة النهر الأصفر واليانغتسي بشكل مستقل أنظمة الري الكبرى وأوراق الكتابة (البردي مقابل ورق هان) والسفن النهرية المخيطة لتوحيد ممرات الأنهار (Needham, 1971; Tsien, 1985; Trigger, 2003).",
    citations: [
      "Trigger, B. G. (2003). Understanding Early Civilizations: A Comparative Study. Cambridge University Press.",
      "Needham, J. (1971). Science and Civilisation in China, Vol. 4 Pt. 3: Civil Engineering and Nautics. Cambridge University Press.",
      "Leach, B. & Tait, J. (2000). Papyrus, in Nicholson & Shaw, Ancient Egyptian Materials and Technology. Cambridge University Press.",
    ],
  },
  egyptian: {
    en: "Modern Egyptological scholarship emphasizes living continuity: from Deir el-Medina's documented artisan neighborhoods to the 100% Egyptian conservation teams at the GEM Conservation Center (GEM-CC) reassembling Khufu's Second Solar Boat, material stewardship here remains a continuous local craft tradition (Kemp, 2018; GEM-CC & JICA, 2011–2024).",
    ar: "تؤكد أبحاث المصريات الحديثة الاستمرارية الحية: من أحياء الحرفيين الموثّقة في دير المدينة إلى فرق الترميم المصرية بالكامل في مركز ترميم المتحف المصري الكبير لإعادة تجميع مركب خوفو الثاني (Kemp, 2018; GEM-CC & JICA, 2011–2024).",
    citations: [
      "Kemp, B. J. (2018). Ancient Egypt: Anatomy of a Civilization (3rd ed.). Routledge.",
      "Bierbrier, M. (1982). The Tomb-Builders of the Pharaohs. British Museum Press.",
      "GEM Conservation Center (GEM-CC) & JICA (2011–2024). Khufu Second Solar Boat Conservation Project Reports.",
    ],
  },
  european: {
    en: "Mediterranean scholarship traces how Pharaonic temple geometry, encaustic funerary portraiture, and Ptolemaic-Roman Alexandria fused Egyptian ritual idioms with Greek naturalism and Roman urbanism—shaping the visual vocabulary of European art and architecture for two millennia (Bagnall, 1997; Walker, 2000; Goddio & Fabre, 2008).",
    ar: "تتتبع دراسات حوض المتوسط كيف مزجت هندسة المعابد الفرعونية وبورتريهات الفيوم والإسكندرية البطلمية-الرومانية بين الرمزية المصرية والواقعية اليونانية والعمارة الرومانية لتشكيل الذاكرة البصرية الأوروبية عبر ألفي عام (Bagnall, 1997; Walker, 2000; Goddio & Fabre, 2008).",
    citations: [
      "Bagnall, R. S. (1997). Egypt in Late Antiquity. Princeton University Press.",
      "Walker, S. (2000). Ancient Faces: Mummy Portraits from Roman Egypt. British Museum / Metropolitan Museum of Art.",
      "Goddio, F. & Fabre, D. (2008). Egypt's Sunken Treasures. Prestel.",
    ],
  },
  american: {
    en: "Architectural and museum-studies research links Pharaonic monumental masonry directly to American civic architecture and modern exhibition design—especially after Howard Carter's Tutankhamun archive and the 1976–1979 U.S. blockbuster tour drew over 8 million visitors and transformed how large-scale museums stage light, circulation, and conservation (Arnold, 1991; Reeves, 1990; Lehner, 1997).",
    ar: "تربط أبحاث العمارة ودراسات المتاحف بين البناء الحجري الفرعوني وتطور تصميم المتاحف الحديثة في الولايات المتحدة، خاصة بعد جولة كنوز توت عنخ آمون (1976–1979) التي زارها أكثر من 8 ملايين زائر وغيّرت معايير الإضاءة والعرض المتحفي (Arnold, 1991; Reeves, 1990; Lehner, 1997).",
    citations: [
      "Arnold, D. (1991). Building in Egypt: Pharaonic Stone Masonry. Oxford University Press.",
      "Reeves, N. (1990). The Complete Tutankhamun. Thames & Hudson.",
      "Lehner, M. (1997). The Complete Pyramids. Thames & Hudson.",
    ],
  },
  arab_gulf: {
    en: "Red Sea and Arabian Peninsula archaeology demonstrates deep Bronze Age exchange between Egypt and the Gulf/Punt maritime corridors—trading frankincense, myrrh, copper, and cedar—while GEM's shaded limestone mass and cooling courtyards echo the passive desert climate principles documented in Arab vernacular architecture (Bard & Fattovich, 2007; Fathy, 1986).",
    ar: "توثّق آثار البحر الأحمر والجزيرة العربية التبادل البحري العميق بين مصر وطرق البخور والمر والنحاس في العصر البرونزي، بينما تعكس الكتلة الحجرية المظللة في المتحف مبادئ التبريد المناخي الطبيعي في العمارة العربية التقليدية (Bard & Fattovich, 2007; Fathy, 1986).",
    citations: [
      "Bard, K. A. & Fattovich, R. (2007). Harbor of the Pharaohs to the Land of Punt: Archaeological Investigations at Mersa/Wadi Gawasis. IUO Naples.",
      "Fathy, H. (1986). Natural Energy and Vernacular Architecture. University of Chicago Press.",
    ],
  },
  global: {
    en: "Egyptological and architectural research frames GEM's galleries not as isolated curiosities, but as an interconnected archive of early engineering, state logistics, and material science aligned directly with the Giza plateau (Kemp, 2018; Nicholson & Shaw, 2000).",
    ar: "تقدّم أبحاث المصريات والعمارة قاعات المتحف المصري الكبير كأرشيف مترابط للهندسة المبكرة وإدارة الموارد وعلوم المواد المتصلة مباشرة بهضبة الجيزة (Kemp, 2018; Nicholson & Shaw, 2000).",
    citations: [
      "Kemp, B. J. (2018). Ancient Egypt: Anatomy of a Civilization (3rd ed.). Routledge.",
      "Nicholson, P. T. & Shaw, I. (2000). Ancient Egyptian Materials and Technology. Cambridge University Press.",
    ],
  },
};

const CAREER_RESEARCH_CITATIONS: Record<CareerId, string[]> = {
  none: [],
  engineer: [
    "Arnold, D. (1991). Building in Egypt: Pharaonic Stone Masonry. Oxford University Press.",
    "Rossi, C. (2004). Architecture and Mathematics in Ancient Egypt. Cambridge University Press.",
  ],
  doctor: [
    "Breasted, J. H. (1930). The Edwin Smith Surgical Papyrus. University of Chicago Press.",
    "Nunn, J. F. (1996). Ancient Egyptian Medicine. British Museum Press.",
  ],
  artist: [
    "Robins, G. (1994). Proportion and Style in Ancient Egyptian Art. University of Texas Press.",
    "Nicholson, P. T. & Shaw, I. (2000). Ancient Egyptian Materials and Technology. Cambridge University Press.",
  ],
  educator: [
    "Assmann, J. (2002). The Mind of Egypt: History and Meaning in the Time of the Pharaohs. Harvard University Press.",
  ],
  business: [
    "Eyre, C. (2013). The Use of Documents in Pharaonic Egypt. Oxford University Press.",
  ],
  student: [
    "Bard, K. A. (2015). An Introduction to the Archaeology of Ancient Egypt (2nd ed.). Wiley-Blackwell.",
  ],
};

const CULTURE_LABEL: Record<NationalityId, { en: string; ar: string }> = {
  global: { en: "international", ar: "دولية" },
  egyptian: { en: "Egyptian", ar: "مصرية" },
  chinese: { en: "Chinese", ar: "صينية" },
  japanese: { en: "Japanese", ar: "يابانية" },
  european: { en: "European", ar: "أوروبية" },
  american: { en: "American", ar: "أمريكية" },
  arab_gulf: { en: "Arab and Gulf", ar: "عربية وخليجية" },
};

const CAREER_LABEL: Record<
  CareerId,
  { roleEn: string; fieldEn: string; roleAr: string; fieldAr: string } | null
> = {
  none: null,
  engineer: {
    roleEn: "an engineer",
    fieldEn: "engineering and architecture",
    roleAr: "مهندس",
    fieldAr: "الهندسة والعمارة",
  },
  doctor: {
    roleEn: "a doctor",
    fieldEn: "medicine and healthcare",
    roleAr: "طبيب",
    fieldAr: "الطب والرعاية الصحية",
  },
  artist: {
    roleEn: "an artist",
    fieldEn: "art and design",
    roleAr: "فنان",
    fieldAr: "الفن والتصميم",
  },
  educator: {
    roleEn: "an educator",
    fieldEn: "history and teaching",
    roleAr: "معلّم",
    fieldAr: "التاريخ والتعليم",
  },
  business: {
    roleEn: "a business leader",
    fieldEn: "strategy and leadership",
    roleAr: "قائد أعمال",
    fieldAr: "الأعمال والإدارة",
  },
  student: {
    roleEn: "a student",
    fieldEn: "study and discovery",
    roleAr: "طالب",
    fieldAr: "الدراسة والاستكشاف",
  },
};

function hashZoneIndex(zoneId: string, mod: number): number {
  let h = 0;
  for (let i = 0; i < zoneId.length; i++) {
    h = (h * 31 + zoneId.charCodeAt(i)) >>> 0;
  }
  return h % mod;
}

function ensureExplicitCultureAndCareer(
  zoneId: string,
  bridge: PersonalBridge,
  nationality: NationalityId,
  career: CareerId
): PersonalBridge {
  const culture = CULTURE_LABEL[nationality];
  const careerInfo = CAREER_LABEL[career];

  const mentionsCultureEn =
    nationality === "global" ||
    new RegExp(nationality === "arab_gulf" ? "arab|gulf" : nationality, "i").test(bridge.text_en) ||
    (nationality === "japanese" && /japan|kyoto/i.test(bridge.text_en)) ||
    (nationality === "chinese" && /china|han-era/i.test(bridge.text_en)) ||
    (nationality === "egyptian" && /egyptian/i.test(bridge.text_en));

  const mentionsCareerEn =
    career === "none" ||
    (career === "engineer" && /engineer|architect/i.test(bridge.text_en)) ||
    (career === "doctor" && /doctor|physician|medical|clinical|surgical/i.test(bridge.text_en)) ||
    (career === "artist" && /artist|design|pigment/i.test(bridge.text_en)) ||
    (career === "educator" && /educator|historian|student|teach/i.test(bridge.text_en)) ||
    (career === "business" && /business|leader|logistics|project|contract/i.test(bridge.text_en)) ||
    (career === "student" && /student|study|learn/i.test(bridge.text_en));

  let combinedEn = bridge.text_en;
  let combinedAr = bridge.text_ar;

  const needCulture = !mentionsCultureEn;
  const needCareer = !mentionsCareerEn && careerInfo !== null;

  if (needCulture || needCareer) {
    const variant = hashZoneIndex(zoneId, 5);
    const cEn = culture.en;
    const cAr = culture.ar;

    if (needCulture && needCareer && careerInfo) {
      if (variant === 0) {
        combinedEn = `${bridge.text_en} Seen through ${cEn} heritage and ${careerInfo.fieldEn}, every detail here lands differently.`;
        combinedAr = `${bridge.text_ar} من زاوية ${cAr} وعين ${careerInfo.fieldAr}، ستلتقط هنا تفاصيل يفوّتها معظم الزوار.`;
      } else if (variant === 1) {
        combinedEn = `${bridge.text_en} Pause for thirty seconds: bringing ${cEn} roots and ${careerInfo.roleEn}'s instincts makes the craftsmanship jump off the floor.`;
        combinedAr = `${bridge.text_ar} توقّف لثلاثين ثانية: الجمع بين خلفية ${cAr} ونظرة ${careerInfo.roleAr} يكشف القصة المخفية.`;
      } else if (variant === 2) {
        combinedEn = `${bridge.text_en} That is why ${cEn} travelers in ${careerInfo.fieldEn} linger longest in this gallery.`;
        combinedAr = `${bridge.text_ar} لهذا السبب يطيل الزوار ذوو الخلفية الـ${cAr} في مجال ${careerInfo.fieldAr} الوقوف في هذه القاعة.`;
      } else if (variant === 3) {
        combinedEn = `${bridge.text_en} Look closely: with a ${cEn} frame of reference and a background in ${careerInfo.fieldEn}, the hidden tolerances stand right out.`;
        combinedAr = `${bridge.text_ar} تأمّل عن قرب: بمرجعية ${cAr} وخبرة في ${careerInfo.fieldAr}، تبرز الدقة المدهشة فوراً.`;
      } else {
        combinedEn = `${bridge.text_en} Few stops reward ${cEn} curiosity and ${careerInfo.roleEn}'s eye quite like this one.`;
        combinedAr = `${bridge.text_ar} قليل من القاعات تكافئ الفضول الـ${cAr} وعين ${careerInfo.roleAr} مثل هذا المكان.`;
      }
    } else if (needCulture) {
      if (variant % 2 === 0) {
        combinedEn = `${bridge.text_en} It carries a striking echo for visitors with ${cEn} heritage.`;
        combinedAr = `${bridge.text_ar} تحمل هذه القاعة صدى لافتاً للزوار ذوي الجذور الـ${cAr}.`;
      } else {
        combinedEn = `${bridge.text_en} Through a ${cEn} cultural lens, the contrast is even sharper.`;
        combinedAr = `${bridge.text_ar} ومن منظور ثقافي ${cAr} تبدو المفارقة أوضح.`;
      }
    } else if (needCareer && careerInfo) {
      if (variant % 2 === 0) {
        combinedEn = `${bridge.text_en} Anyone drawn to ${careerInfo.fieldEn} will spot the quiet mastery right away.`;
        combinedAr = `${bridge.text_ar} أي مهتم بمجال ${careerInfo.fieldAr} سيلاحظ البراعة الخفية هنا فوراً.`;
      } else {
        combinedEn = `${bridge.text_en} Look at it with ${careerInfo.roleEn}'s eye.`;
        combinedAr = `${bridge.text_ar} انظر إليه بعين ${careerInfo.roleAr}.`;
      }
    }
  }

  const depth = CULTURAL_DEPTH_RESEARCH[nationality];
  const citations = Array.from(
    new Set([
      ...(bridge.citations ?? []),
      ...depth.citations,
      ...(CAREER_RESEARCH_CITATIONS[career] ?? []),
    ])
  ).slice(0, 4);

  return {
    ...bridge,
    text_en: `${combinedEn} ${depth.en}`,
    text_ar: `${combinedAr} ${depth.ar}`,
    citations,
  };
}

/**
 * Deterministic Personal Bridge Resolver: links EVERY ONE of the 18 GEM zones directly
 * to the visitor's Nationality, Career, or Hobby (zero AI, zero generic corridor fallback!).
 */
// One concrete, hall-specific detail so zone-agnostic hobby tips never repeat the same opener stop after stop
const ZONE_LOOK: Record<string, { en: string; ar: string }> = {
  Z01: { en: "Walk beneath the suspended obelisk of Ramesses II and look up at the cartouche carved on its underside.", ar: "امشِ أسفل مسلة رمسيس الثاني المعلقة وانظر إلى الخرطوش المنقوش على قاعدتها." },
  Z02: { en: "The 83-ton colossus of Ramesses II anchors the Grand Hall.", ar: "يتصدر تمثال رمسيس الثاني (83 طناً) البهو العظيم." },
  Z03: { en: "Six storeys of royal statues climb toward a window framing the Giza Pyramids.", ar: "ستة طوابق من التماثيل الملكية تصعد نحو نافذة تطل على أهرامات الجيزة." },
  Z04: { en: "The first chronological galleries set daily life, kingship and belief side by side.", ar: "تعرض القاعات الأولى الحياة اليومية والملكية والمعتقدات جنباً إلى جنب." },
  Z05: { en: "This next era repeats the same three themes, so you can compare how they changed.", ar: "تكرر هذه الحقبة التالية الموضوعات الثلاثة نفسها لتقارن كيف تغيرت." },
  Z06: { en: "Deeper into the timeline, spot which new materials and styles appear.", ar: "في عمق الخط الزمني، لاحظ المواد والأساليب الجديدة التي تظهر." },
  Z07: { en: "The final galleries reach the Greco-Roman age, where Egyptian and Mediterranean styles blend.", ar: "تصل القاعات الأخيرة إلى العصر اليوناني الروماني حيث تمتزج الأساليب المصرية والمتوسطية." },
  Z08: { en: "Tutankhamun's two long wings show the boy king's tomb treasures together.", ar: "يعرض جناحا توت عنخ آمون كنوز مقبرة الملك الشاب معاً." },
  Z09: { en: "Khufu's 4,500-year-old cedar boat, over 40 metres long, was held together with rope and joinery.", ar: "مركب خوفو المصنوع من الأرز منذ 4,500 عام وبطول يتجاوز 40 متراً مثبت بالحبال والتعشيق." },
  Z10: { en: "The Children's Museum is built for ages 6–12, with its own hours.", ar: "متحف الطفل مصمم للأعمار 6–12 وله مواعيد خاصة." },
  Z11: { en: "The Special & Immersive spaces host the mixed-reality and light experiences.", ar: "تستضيف قاعات العروض الخاصة تجارب الواقع المختلط والضوء." },
  COMM: { en: "Ten cafés and restaurants make this the place to recharge.", ar: "عشرة مقاهٍ ومطاعم تجعل هذا المكان مثالياً لاستعادة النشاط." },
  GARDENS: { en: "The palm, sculpture and temple gardens give shade and a long view of the facade.", ar: "تمنح حدائق النخيل والمنحوتات والمعبد ظلاً وإطلالة طويلة على الواجهة." },
  CAVE_01: { en: "Deir el-Medina was the village of the artisans who carved the royal tombs.", ar: "دير المدينة هي قرية الحرفيين الذين نحتوا المقابر الملكية." },
  CAVE_02: { en: "The Valley of the Kings cave shows how pharaohs prepared for eternity underground.", ar: "يكشف كهف وادي الملوك كيف استعد الفراعنة للخلود تحت الأرض." },
  CAVE_03: { en: "The Priestesses of Hathor cave is about music, ritual and the women who served the goddess.", ar: "كهف كاهنات حتحور عن الموسيقى والطقوس والنساء اللواتي خدمن الإلهة." },
  CAVE_04: { en: "Underwater Alexandria holds objects recovered from the sunken harbour.", ar: "تضم الإسكندرية الغارقة قطعاً انتُشلت من الميناء الغارق." },
};
const zoneLook = (zoneId: string) => ZONE_LOOK[zoneId] ?? { en: "", ar: "" };

// 1-tap jury demo scenarios: the visitors named on page 1 of the GEM Hackathon problem statement
export interface JuryScenario {
  id: string;
  name: string;
  label_en: string;
  label_ar: string;
  why_en: string;
  why_ar: string;
  nationality: NationalityId;
  career: CareerId;
  hobby: HobbyId;
  groupChip: string;
  timeBudgetMin: number;
  selectedTileIds: string[];
  ageBracket: AgeBracket | null;
  vibeFocus: VibeFocusId | null;
  addedZoneIds: string[];
}

export const JURY_SCENARIOS: readonly JuryScenario[] = [
  {
    id: "tut_2h",
    name: "MAYA",
    label_en: "2-Hour Tutankhamun Focus",
    label_ar: "ساعتان مع توت عنخ آمون",
    why_en: "120 min, solo, royal gold: the planner goes straight to Tutankhamun's galleries and trims everything else to fit 2 hours.",
    why_ar: "120 دقيقة، فردي، ذهب ملكي: يتجه المخطط مباشرة إلى قاعات توت عنخ آمون ويختصر الباقي ليناسب ساعتين.",
    nationality: "american",
    career: "business",
    hobby: "photography",
    groupChip: "solo",
    timeBudgetMin: 120,
    selectedTileIds: ["royal_gold"],
    ageBracket: "adult_25_59",
    vibeFocus: "gold",
    addedZoneIds: ["Z08"],
  },
  {
    id: "family_day",
    name: "OMAR",
    label_en: "Full-Day Family at GEM",
    label_ar: "يوم كامل للعائلة",
    why_en: "360 min, family with kids 6–12: adds the Children's Museum, shorter kid-sized stops, and real food and garden breaks.",
    why_ar: "360 دقيقة، عائلة مع أطفال 6–12: يضيف متحف الطفل ومحطات أقصر واستراحات طعام وحدائق.",
    nationality: "egyptian",
    career: "educator",
    hobby: "food",
    groupChip: "family",
    timeBudgetMin: 360,
    selectedTileIds: ["family_quest", "calm_gardens"],
    ageBracket: "kid_6_12",
    vibeFocus: null,
    addedZoneIds: ["Z10", "COMM"],
  },
  {
    id: "history_first",
    name: "CLAIRE",
    label_en: "First-Time Ancient History Lover",
    label_ar: "زائرة لأول مرة تعشق التاريخ",
    why_en: "210 min, first visit, deep history: walks the chronological Main Galleries and quiet caves instead of only the famous icons.",
    why_ar: "210 دقيقة، زيارة أولى، تاريخ عميق: تمشي في القاعات الرئيسية بالترتيب الزمني والكهوف الهادئة لا الأيقونات فقط.",
    nationality: "european",
    career: "educator",
    hobby: "none",
    groupChip: "scholar",
    timeBudgetMin: 210,
    selectedTileIds: ["deep_history", "hidden_caves"],
    ageBracket: "adult_25_59",
    vibeFocus: null,
    addedZoneIds: ["Z04"],
  },
  {
    id: "arch_tech",
    name: "KARIM",
    label_en: "Architecture, Tech, Food & HoloLens",
    label_ar: "عمارة وتقنية وطعام وهولولنز",
    why_en: "180 min, engineer and foodie: books the HoloLens mixed-reality session, the Khufu boat engineering, and a proper lunch stop.",
    why_ar: "180 دقيقة، مهندس محب للطعام: يحجز جلسة هولولنز ويرى هندسة مركب خوفو ويتوقف لغداء حقيقي.",
    nationality: "global",
    career: "engineer",
    hobby: "food",
    groupChip: "solo",
    timeBudgetMin: 180,
    selectedTileIds: ["engineering"],
    ageBracket: "young_13_24",
    vibeFocus: null,
    addedZoneIds: ["Z11", "COMM"],
  },
];

// Kid-tone add-on: one playful look-up challenge per hall, each phrased differently (no shared opener)
const KID_SPOT_LINES: Record<string, { en: string; ar: string }> = {
  Z01: { en: "Kid challenge: stand under the obelisk and look for Ramesses II's name hidden on its base.", ar: "تحدي الصغار: قف تحت المسلة وابحث عن اسم رمسيس الثاني المخفي على قاعدتها." },
  Z02: { en: "Can you guess how many elephants weigh as much as this king? About 15 — he weighs 83 tons!", ar: "هل تخمّن كم فيلاً يساوي وزن هذا الملك؟ حوالي 15 — وزنه 83 طناً!" },
  Z03: { en: "Count the giant statues as you climb, then race to the window and spot the Pyramids.", ar: "عُدّ التماثيل العملاقة وأنت تصعد، ثم انظر من النافذة لترى الأهرامات." },
  Z04: { en: "Find the oldest tool in the room: people made it before anyone could write.", ar: "ابحث عن أقدم أداة في القاعة: صنعها الناس قبل اختراع الكتابة." },
  Z05: { en: "Pharaoh detective: find a crown and decide if it belongs to Upper or Lower Egypt.", ar: "محقق الفراعنة: ابحث عن تاج وقرّر هل هو لمصر العليا أم السفلى." },
  Z06: { en: "Spot an animal-headed god and invent a superhero name for it.", ar: "ابحث عن إله برأس حيوان واخترع له اسم بطل خارق." },
  Z07: { en: "Look for Greek-style faces mixed with Egyptian clothes — two worlds in one statue!", ar: "ابحث عن وجوه يونانية بملابس مصرية — عالمان في تمثال واحد!" },
  Z08: { en: "Treasure hunt: Tutankhamun was about your big brother's age when he became king. Find his tiny chair!", ar: "صيد الكنز: كان توت عنخ آمون في عمر أخيك الكبير عندما صار ملكاً. ابحث عن كرسيه الصغير!" },
  Z09: { en: "This boat is nearly as long as four school buses and has no nails. Can you see the ropes that hold it?", ar: "هذا المركب بطول أربع حافلات مدرسية تقريباً وبلا مسامير. هل ترى الحبال التي تربطه؟" },
  Z10: { en: "This whole museum is made for curious kids — find the hands-on corner you like best.", ar: "هذا المتحف كله مصنوع للأطفال الفضوليين — ابحث عن الركن التفاعلي الذي يعجبك أكثر." },
  Z11: { en: "Step inside the story: point at the moment you'd most like to time-travel to.", ar: "ادخل داخل القصة: أشر إلى اللحظة التي تتمنى السفر إليها عبر الزمن." },
  COMM: { en: "Snack break! Guess which food ancient Egyptians also loved: bread, honey, or pizza?", ar: "استراحة طعام! خمّن أي طعام أحبه المصريون القدماء: الخبز أم العسل أم البيتزا؟" },
  GARDENS: { en: "Garden quest: find a plant the ancient Egyptians used to make paper.", ar: "مهمة الحديقة: ابحث عن نبات استخدمه المصريون القدماء لصنع الورق." },
  CAVE_01: { en: "These were the real tomb builders. Find a tool and act out how they used it.", ar: "هؤلاء هم بناة المقابر الحقيقيون. ابحث عن أداة ومثّل كيف استخدموها." },
  CAVE_02: { en: "Whisper mission: walk like an explorer opening a secret royal tomb.", ar: "مهمة الهمس: امشِ كمستكشف يفتح مقبرة ملكية سرية." },
  CAVE_03: { en: "Listen closely and imagine the jingling sistrum music the priestesses played.", ar: "استمع جيداً وتخيّل صوت السيستروم الذي عزفته الكاهنات." },
  CAVE_04: { en: "Dive in! These treasures sat under the sea for 1,000+ years. Which one looks the most surprised?", ar: "اغطس! بقيت هذه الكنوز تحت البحر أكثر من 1000 عام. أيها يبدو الأكثر دهشة؟" },
};

export function getPersonalBridge(
  zoneId: string,
  nationality: NationalityId,
  career: CareerId,
  hobby: HobbyId,
  ageBracket?: string | null
): PersonalBridge {
  let raw = resolveRawPersonalBridge(zoneId, nationality, career, hobby);
  // Copy shared with any other hall (career/hobby/multi-hall fallbacks) gets this hall's concrete detail first
  const isZoneAgnostic = Object.keys(ZONE_LOOK)
    .filter((z) => z !== zoneId)
    .some((z) => resolveRawPersonalBridge(z, nationality, career, hobby).text_en === raw.text_en);
  if (isZoneAgnostic) {
    const look = zoneLook(zoneId);
    raw = { ...raw, text_en: `${look.en} ${raw.text_en}`.trim(), text_ar: `${look.ar} ${raw.text_ar}`.trim() };
  }
  const bridge = ensureExplicitCultureAndCareer(zoneId, raw, nationality, career);
  const kid = ageBracket === "kid_6_12" ? KID_SPOT_LINES[zoneId] : undefined;
  return kid
    ? { ...bridge, text_en: `${kid.en} ${bridge.text_en}`, text_ar: `${kid.ar} ${bridge.text_ar}` }
    : bridge;
}

function resolveRawPersonalBridge(
  zoneId: string,
  nationality: NationalityId,
  career: CareerId,
  hobby: HobbyId
): PersonalBridge {
  // 1. Hyper-Specific Zone × Japanese (Kyoto / Kigumi / Acoustics / Shakkei) Bridges
  if (nationality === "japanese") {
    const jpZoneMap: Record<string, PersonalBridge> = {
      Z09: {
        badge_en: "For Japan & Architecture · Ancient Kigumi Twin",
        badge_ar: "لليابان والعمارة · شبيه فن الكيغومي",
        text_en:
          "This hall connects directly to Japan: Khufu's 43.4m cedar hull was built 4,500 years ago with interlocking mortise-and-tenon joinery and zero metal nails—an uncanny ancient twin to traditional Kyoto Kigumi temple carpentry.",
        text_ar:
          "يرتبط هذا المكان مباشرة باليابان: بُني مركب خوفو (43.4م) قبل 4,500 عام بتعشيق خشبي بلا مسمار واحد—شبيه مذهل بفن النجارة الياباني كيغومي.",
        rarityPct: 6,
      },
      CAVE_03: {
        badge_en: "For Japan & Acoustics · Sacred Sound Sanctuary",
        badge_ar: "لليابان والصوتيات · ملاذ الموسيقى المقدسة",
        text_en:
          "This recessed chamber relates to both Japan and acoustic engineering: Hathor's bronze sistrum percussion echoed in hushed stone sanctuaries much like sacred Shinto kagura bells and Kyoto's resonant wooden shrines.",
        text_ar:
          "يرتبط هذا الكهف بعمارة الصوت والموسيقى اليابانية: إيقاعات السيستروم البرونزي لكاهنات حتحور تذكرنا بأجراس الكاجورا المقدسة في معابد كيوتو.",
        rarityPct: 5,
      },
      CAVE_01: {
        badge_en: "For Japan & Heritage Craft · Miyadaiku Builders' Guild",
        badge_ar: "لليابان والحرف التراثية · نقابة البناة",
        text_en:
          "Deir el-Medina was a hereditary village of royal tomb artisans passing down stone, plaster, and timber mastery across generations—the Egyptian counterpart to Japan's famed Miyadaiku shrine-builder guilds.",
        text_ar:
          "كانت دير المدينة قرية متوارثة لكبار الحرفيين والبناة—النظير المصري لنقابات بناة المعابد اليابانية التاريخية.",
        rarityPct: 6,
      },
      Z03: {
        badge_en: "For Japan & Architecture · Shakkei Borrowed Scenery",
        badge_ar: "لليابان والعمارة · فن استعارة المشهد الطبيعي",
        text_en:
          "Notice how Heneghan Peng frames the distant Giza Pyramids inside the Grand Staircase's glass wall—the exact architectural principle Japanese garden masters call Shakkei ('borrowed scenery').",
        text_ar:
          "لاحظ كيف تؤطر النافذة الزجاجية أهرامات الجيزة في الخلفية—نفس المبدأ المعماري الياباني الشهير (شاكّي: استعارة المشهد).",
        rarityPct: 7,
      },
      Z01: {
        badge_en: "For Japan & Structural Engineering · Cantilevered Granite",
        badge_ar: "لليابان والهندسة الإنشائية · الجرانيت المعلق",
        text_en:
          "Engineers from Japan immediately recognize the precision here: suspending a 3,500-year-old granite obelisk on four isolated support piers mirrors modern Japanese seismic base-isolation mounts.",
        text_ar:
          "سيلفت نظرك كمهندس كيف عُلّقت المسلة الجرانيتية على أربع ركائز معزولة بدقة تشبه أنظمة العزل الزلزالي اليابانية.",
        rarityPct: 8,
      },
      COMM: {
        badge_en: "For Japan & Culinary Craft · Cairo's Kissaten & Street Food",
        badge_ar: "لليابان وفن الطعام · قهوة مختصة وطعام محلي أصيل",
        text_en:
          "Just like Kyoto's specialty kissaten pour-over coffee bars and neighborhood craft kitchens, 30 North roasts single-origin Egyptian-style blends right next to Zooba's modern artisan street food.",
        text_ar:
          "مثل مقاهي القهوة المختصة في كيوتو، يجمع هذا البهو بين قهوة 30 North المختصة ومطبخ زوبة المصري الأصيل مع مقاعد مريحة.",
        rarityPct: 9,
      },
      CAVE_02: {
        badge_en: "For Japan & Spatial Design · Compressed Threshold",
        badge_ar: "لليابان وتصميم الفراغ · عتبة الصمت الصخرية",
        text_en:
          "Stepping from bright towering galleries into this low-lit rock-cut alcove uses spatial compression and acoustic dampening—the same sensory rhythm used at the thresholds of Kyoto's Zen rock sanctuaries.",
        text_ar:
          "الانتقال من القاعات الساطعة إلى هذا الكهف الصخري الهادئ يعتمد على ضغط الفراغ والصوت تماماً مثل عتبات المعابد اليابانية.",
        rarityPct: 6,
      },
      CAVE_04: {
        badge_en: "For Japan & Coastal Heritage · Sunken Harbors",
        badge_ar: "لليابان والتراث البحري · الموانئ الغارقة",
        text_en:
          "As an island-nation visitor, notice how Alexandria's submerged Graeco-Roman port mirrors Japan's own coastal archaeology—proving ancient masonry can survive two millennia underwater.",
        text_ar:
          "كزائر من دولة بحرية، تبرز الإسكندرية الغارقة كيف تحفظ البحار آثار الموانئ القديمة عبر ألفي عام.",
        rarityPct: 7,
      },
      GARDENS: {
        badge_en: "For Japan & Landscape Craft · Quiet Stone & Shade",
        badge_ar: "لليابان وتنسيق الحدائق · الحجر والظل الهادئ",
        text_en:
          "GEM's quiet Temple Garden balances warm desert limestone, palms, and negative space with calm seating—an outdoor pause echoing the restraint of traditional Japanese temple gardens.",
        text_ar:
          "توازن حديقة المعبد بين الحجر الجيري والنخيل والهدوء، لتمنحك استراحة تأملية تشبه الحدائق اليابانية الهادئة.",
        rarityPct: 8,
      },
      Z02: {
        badge_en: "For Japan & Structural Acoustics · 83-Ton Atrium Core",
        badge_ar: "لليابان وهندسة الصوت · قلب البهو العملاق",
        text_en:
          "Look up at the folded concrete ceiling above this 83-ton Ramesses II colossus: textured stone and baffles tame the echo of thousands of footsteps inside a cathedral-sized sunlit atrium.",
        text_ar:
          "تأمل السقف الخرساني المطوي فوق تمثال رمسيس الثاني (83 طناً): تصميم صوتي ومعماري يمتص صدى آلاف الزوار بذكاء.",
        rarityPct: 9,
      },
      Z08: {
        badge_en: "For Japan & Fine Craft · Gold, Inlay & Light Choreography",
        badge_ar: "لليابان والحرف الدقيقة · الذهب والضوء",
        text_en:
          "Inside Tutankhamun's twin wings, Bartenbach LEDs and airtight microclimate glass protect delicate gilded wood and lacquer-like resin—a masterclass in museum conservation engineering.",
        text_ar:
          "في جناحي توت عنخ آمون تحمي الفاترينات ذات المناخ الدقيق والإضاءة المدروسة الأخشاب المذهبة بدقة هندسية فائقة.",
        rarityPct: 7,
      },
    };
    if (jpZoneMap[zoneId]) return jpZoneMap[zoneId];
  }

  // 2. High-impact Nationality bridges (Chinese, Egyptian, European, American, Arab Gulf)
  if (nationality === "chinese" && (zoneId === "Z09" || zoneId === "Z07" || zoneId === "Z05" || zoneId === "CAVE_01")) {
    return {
      badge_en: "Chinese Cultural Bridge · Ancient River Civilizations",
      badge_ar: "جسر ثقافي صيني · حضارتان نهريتان",
      text_en:
        "Just as Han-era China pioneered papermaking, silk craftsmanship, and maritime vessels, Egypt mastered papyrus scrolls and stitched cedar ships here—two great river civilizations solving craft independently.",
      text_ar:
        "كما أبدعت الصين القديمة في صناعة الورق والسفن البحرية، أتقنت مصر هنا البردي ومراكب الأرز—حضارتان نهريتان عظيمتان.",
      rarityPct: 8,
    };
  }
  if (nationality === "egyptian" && (zoneId === "Z02" || zoneId === "CAVE_01" || zoneId === "COMM" || zoneId === "Z09")) {
    return {
      badge_en: "Egyptian Local Pride · Living Mastery",
      badge_ar: "فخر محلي مصري · إبداع حي",
      text_en:
        "From Ramesses II's historic move from Ramses Square to the 100% Egyptian conservation team reassembling Khufu Boat #2—this hall showcases living modern Egyptian heritage and craftsmanship.",
      text_ar:
        "من نقل رمسيس الثاني من ميدان رمسيس إلى فريق الترميم المصري الذي يعيد تجميع مركب خوفو الثاني—هذا المكان فخر مصري حي.",
      rarityPct: 14,
    };
  }
  if (nationality === "european" && (zoneId === "Z07" || zoneId === "CAVE_04" || zoneId === "Z06")) {
    return {
      badge_en: "European & Mediterranean Bridge",
      badge_ar: "جسر أوروبي ومتوسطي",
      text_en:
        "Here Egyptian temple geometry meets Greek and Roman portraiture along Alexandria's ancient harbor—the exact cultural crossroads that shaped European and Mediterranean art.",
      text_ar:
        "هنا يلتقي الفن المصري القديم بالنحت اليوناني والروماني على شواطئ الإسكندرية—نقطة التقاء شكلت فنون المتوسط وأوروبا.",
      rarityPct: 11,
    };
  }

  // 3. Career bridges (Ancient equivalent of their profession across ALL zones!)
  if (career === "engineer") {
    const engByZone: Record<string, { en: string; ar: string }> = {
      Z01: {
        en: "Built for your engineering eye: GEM's 4-pillar cantilevered support suspends a 3,500-year-old granite obelisk so visitors can inspect Ramesses II's hidden base cartouche safely.",
        ar: "لنظرتك الهندسية: أربع ركائز دقيقة تُعلّق مسلة جرانيتية عمرها 3,500 عام بأمان لتكشف خرطوش قاعدتها لأول مرة.",
      },
      Z02: {
        en: "Structural marvel: the 83-ton red granite Ramesses II colossus was rigged into place BEFORE the atrium roof closed—mirroring how ancient chief engineer Hemiunu sequenced mega-loads.",
        ar: "إعجاز إنشائي: وُضع تمثال رمسيس الثاني (83 طناً) في موقعه قبل إغلاق سقف البهو تماماً كأسلوب المهندس القديم حم إيونو.",
      },
      Z03: {
        en: "Heneghan Peng nested this 6-storey staircase into a 50m geological cliff using heavy thermal concrete mass and glass elevators to bridge the Nile Valley to the Giza Plateau.",
        ar: "استغل التصميم الهندسي فرق ارتفاع 50 متراً بين وادي النيل وهضبة الجيزة باستخدام خرسانة عازلة ومصاعد زجاجية موازية.",
      },
      Z09: {
        en: "Meet ancient Egypt's master naval engineers: 1,224 cedar planks tensioned solely by swelling halfa-grass ropes and mortise joints—flexible enough to ride Nile waves without one nail.",
        ar: "تعرّف على مهندسي السفن القدماء: 1,224 لوح أرز مشدودة بحبال الحلفا دون مسمار واحد لمقاومة الأمواج بمرونة مذهلة.",
      },
      CAVE_03: {
        en: "From an acoustic engineering view, notice how this recessed cave chamber isolates ambient hall noise so ancient bronze sistrum percussion and temple song come alive.",
        ar: "من منظور هندسة الصوت، يعزل هذا الكهف ضوضاء القاعات الكبرى ليبرز النقاء الصوتي لموسيقى معابد حتحور.",
      },
      COMM: {
        en: "Even the commercial oasis is smart passive engineering: high shaded roof louvers cut Giza's desert glare while creating a cool gathering microclimate around 30 North and Zooba.",
        ar: "حتى منطقة المطاعم تعتمد على هندسة مناخية ذكية تقلل حرارة الشمس وتوفر مساحة استراحة باردة حول 30 North وزوبة.",
      },
    };
    const customEng = engByZone[zoneId];
    return {
      badge_en: "For Engineers & Architects · Ancient Counterpart: Hemiunu",
      badge_ar: "للمهندسين والمعماريين · نظيرك القديم: حم إيونو",
      text_en:
        customEng?.en ??
        "Through an engineer's lens, look at the stone tolerances, humidity-controlled microclimate glass, and structural load paths that preserve 4,500 years of Egyptian material science in this hall.",
      text_ar:
        customEng?.ar ??
        "بعدسة المهندس، تأمل دقة نحت الحجر والفاترينات المتحكمة في الرطوبة التي تحفظ علوم المواد المصرية عبر 4,500 عام.",
      rarityPct: 9,
    };
  }

  if (career === "doctor") {
    return {
      badge_en: "For Physicians · Ancient Counterpart: Priests of Sekhmet",
      badge_ar: "للأطباء · نظيرك القديم: كهنة سخمت",
      text_en:
        zoneId === "Z03" || zoneId === "CAVE_01"
          ? "Sekhmet's priests were ancient Egypt's trauma physicians—authors of the Edwin Smith Surgical Papyrus, the world's oldest clinical casebook using diagnosis before treatment."
          : "Notice the hygiene, botanical oils, anatomical proportions, and restorative care preserved in this gallery—evidence of Egypt's 4,000-year medical and pharmacological tradition.",
      text_ar:
        zoneId === "Z03" || zoneId === "CAVE_01"
          ? "كان كهنة سخمت أطباء الجراحة والطوارئ في مصر القديمة ومؤلفي بردية إدوين سميث، أقدم سجل سريري في التاريخ."
          : "تأمل دقة التشريح والزيوت العطرية وأدوات العناية الصحية المحفوظة هنا—شاهد على تقاليد الطب المصري العريق.",
      rarityPct: 7,
    };
  }

  if (career === "artist") {
    return {
      badge_en: "For Designers & Artists · Ancient Counterpart: Deir el-Medina Masters",
      badge_ar: "للمصممين والفنانين · نظيرك القديم: فنانو دير المدينة",
      text_en:
        "Look closely at the proportions and pigment balance in this hall: royal Egyptian workshops invented an exact 18-square proportional design grid—literally history's first visual design system.",
      text_ar:
        "تأمل النسب وتوازن الألوان في هذه القاعة: ابتكر فنانو مصر القديمة شبكة نسب دقيقة من 18 مربعاً—أول نظام تصميم بصري في التاريخ!",
      rarityPct: 10,
    };
  }

  if (career === "business") {
    return {
      badge_en: "For Leaders · Ancient Counterpart: Royal Viziers",
      badge_ar: "للقادة · نظيرك القديم: الوزير الملكي",
      text_en:
        "Every monument in this gallery depended on history's first mega-project logistics: copper supply chains, state granaries, shift rotations, and written contracts tracked by royal scribes.",
      text_ar:
        "كل أثر في هذه القاعة اعتمد على أول إدارة مشروعات كبرى في التاريخ: سلاسل إمداد وورديات عمل وعقود موثقة بالكتابة.",
      rarityPct: 12,
    };
  }

  if (career === "educator") {
    return {
      badge_en: "For Educators & Historians · Living Primary Source",
      badge_ar: "للمعلمين والمؤرخين · مصدر تاريخي حي",
      text_en:
        "Notice how GEM sequences this gallery by Society, Kingship, and Beliefs rather than dry dates—turning each artifact into a human story you can share with students back home.",
      text_ar:
        "لاحظ كيف يرتب المتحف هذه القاعة حسب المجتمع والملكية والمعتقدات ليحول كل قطعة إلى قصة إنسانية حيّة.",
      rarityPct: 11,
    };
  }

  // 4. Hobby-specific bridges (always personal, zero generic filler!)
  if (hobby === "food") {
    return {
      badge_en: "For Food & Coffee Lovers",
      badge_ar: "لعشاق الطعام والقهوة",
      text_en: `${zoneLook(zoneId).en} ` +
        "Ancient temple workers were paid in warm emmer bread, honey, dates, and barley brew—connect that 4,000-year hospitality tradition directly to Zooba and 30 North downstairs.",
      text_ar: `${zoneLook(zoneId).ar} ` +
        "كان العمال القدماء يتقاضون أجرهم بالخبز الدافئ والعسل والتمور—تذوق الامتداد المصري العصري في زوبة و30 North بالبهو.",
      rarityPct: 13,
    };
  }
  if (hobby === "photography") {
    return {
      badge_en: "For Photographers (No Flash · FAQ-006)",
      badge_ar: "لعشاق التصوير (بدون فلاش)",
      text_en: `${zoneLook(zoneId).en} ` + (zoneId === "Z08"
          ? "Camera down here (FAQ-006 restricts photos in Tutankhamun's tomb wing)—study how Atelier Brückner uses grazing warm light on gold leaf to inspire your next low-light shoot."
          : "Watch how directional sunlight and gallery spotlights model the carved stone textures here—shoot slightly off-axis with zero flash to capture deep three-dimensional relief."),
      text_ar: `${zoneLook(zoneId).ar} ` + (zoneId === "Z08"
          ? "التصوير ممنوع هنا لحماية الآثار (FAQ-006)—استمتع بدراسة توزيع الإضاءة الدرامية على الذهب بعين المصور."
          : "راقب كيف تبرز الإضاءة الموجهة تفاصيل النحت البارز—التقط الصورة بزاوية جانبية بدون فلاش لإبراز العمق."),
      rarityPct: 14,
    };
  }
  if (hobby === "music") {
    return {
      badge_en: "For Music & Sound Lovers",
      badge_ar: "لعشاق الموسيقى والصوت",
      text_en: `${zoneLook(zoneId).en} ` +
        "Hathor's priestesses played bronze sistrum rattles, frame drums, and arched harps as sacred acoustic therapy—pause for 5 seconds here and listen to how the room's stone shapes sound.",
      text_ar: `${zoneLook(zoneId).ar} ` +
        "عزفت كاهنات حتحور على السيستروم والطبول والهارب كطقس صوتي علاجي—توقف لثوانٍ واستمع لإيقاع الصوت داخل الحجر.",
      rarityPct: 7,
    };
  }
  if (hobby === "sailing") {
    return {
      badge_en: "For Sailors & Maritime Explorers",
      badge_ar: "لعشاق الإبحار والاستكشاف البحري",
      text_en: `${zoneLook(zoneId).en} ` +
        "From 43-meter cedar Nile vessels to Alexandria's sunken Mediterranean ports, Egypt's highways were always water—notice the maritime trade routes woven into this gallery's materials.",
      text_ar: `${zoneLook(zoneId).ar} ` +
        "من مراكب الأرز بطول 43 متراً إلى موانئ الإسكندرية الغارقة، كانت المياه دائماً شريان الحضارة المصرية.",
      rarityPct: 8,
    };
  }
  if (hobby === "crafts") {
    return {
      badge_en: "For Makers & Craft Lovers",
      badge_ar: "لعشاق الحرف اليدوية",
      text_en: `${zoneLook(zoneId).en} ` +
        "Look past the glass for tool marks: copper chisels, sandstone polishers, and mortise-and-tenon joints prove how much hand-skill went into every millimeter of this gallery.",
      text_ar: `${zoneLook(zoneId).ar} ` +
        "دقّق النظر خلف الزجاج لترى آثار الأزاميل النحاسية وصقل الحجر—شاهد حي على عبقرية الحرفة اليدوية القديمة.",
      rarityPct: 9,
    };
  }

  // 5. Specific Cultural Fallback (still tied to nationality/zone, never generic corridor filler)
  const natLabel = NATIONALITY_OPTIONS.find((n) => n.id === nationality);
  return {
    badge_en: `Personal Lens · ${natLabel?.en ?? "Global Explorer"}`,
    badge_ar: `عدسة شخصية · ${natLabel?.ar ?? "مستكشف عالمي"}`,
    text_en:
      `${zoneLook(zoneId).en} Give it 15 quiet seconds before you move on.`,
    text_ar:
      `${zoneLook(zoneId).ar} امنحه 15 ثانية هادئة قبل أن تكمل.`,
    rarityPct: 12,
  };
}

/**
 * Maps Personal Mirror selections cleanly into our existing 6 doorway tile IDs + vector boosts
 * so the proven 10-Archetype Cosine Similarity engine stays 100% deterministic & verified.
 */
export function deriveTileIdsFromMirror(
  nationality: NationalityId,
  career: CareerId,
  hobby: HobbyId,
  isVisit2: boolean
): string[] {
  const picks = new Set<string>();
  if (isVisit2 || nationality === "egyptian") picks.add("hidden_caves");
  if (career === "engineer" || hobby === "sailing" || hobby === "crafts") picks.add("engineering");
  if (career === "doctor" || hobby === "food") picks.add("calm_gardens");
  if (career === "artist" || career === "educator") picks.add("deep_history");
  if (hobby === "music") picks.add("hidden_caves");
  if (hobby === "photography" || career === "business" || nationality === "american") {
    picks.add("royal_gold");
  }
  if (picks.size === 0) {
    picks.add("royal_gold");
    picks.add("hidden_caves");
  }
  return Array.from(picks).slice(0, 3);
}
