/**
 * BARDY — Deterministic Gardiner Egyptian Hieroglyphic Transliteration & Kindred Pharaoh Cipher.
 * Zero AI: pure phonetic lookup table + verified GEM R1 Pharaoh/Queen records.
 */

export interface HieroglyphLetter {
  letter: string;
  glyph: string;
  meaning_en: string;
  meaning_ar: string;
}

/**
 * Simplified Gardiner Uniliteral Phonetic Map (standard museum cartouche transliteration).
 */
export const GARDINER_MAP: Record<string, { glyph: string; meaning_en: string; meaning_ar: string }> = {
  A: { glyph: "𓄿", meaning_en: "Egyptian Vulture", meaning_ar: "نسر مصري" },
  B: { glyph: "𓃀", meaning_en: "Foot", meaning_ar: "قدم" },
  C: { glyph: "𓎡", meaning_en: "Basket", meaning_ar: "سلة" },
  D: { glyph: "𓂧", meaning_en: "Hand", meaning_ar: "يد" },
  E: { glyph: "𓇋", meaning_en: "Flowering Reed", meaning_ar: "قصب مزهر" },
  F: { glyph: "𓆑", meaning_en: "Horned Viper", meaning_ar: "أفعى مقرنة" },
  G: { glyph: "𓎼", meaning_en: "Jar Stand", meaning_ar: "حامل إناء" },
  H: { glyph: "𓉔", meaning_en: "Reed Shelter", meaning_ar: "مأوى من القصب" },
  I: { glyph: "𓇋", meaning_en: "Flowering Reed", meaning_ar: "قصب مزهر" },
  J: { glyph: "𓆓", meaning_en: "Cobra", meaning_ar: "كوبرا" },
  K: { glyph: "𓎡", meaning_en: "Basket", meaning_ar: "سلة" },
  L: { glyph: "𓃭", meaning_en: "Lion", meaning_ar: "أسد" },
  M: { glyph: "𓅓", meaning_en: "Owl", meaning_ar: "بومة" },
  N: { glyph: "𓈖", meaning_en: "Water Ripple", meaning_ar: "موجة ماء" },
  O: { glyph: "𓅱", meaning_en: "Quail Chick", meaning_ar: "فرخ سمان" },
  P: { glyph: "𓊪", meaning_en: "Stool / Mat", meaning_ar: "مقعد" },
  Q: { glyph: "𓈎", meaning_en: "Hill Slope", meaning_ar: "تل" },
  R: { glyph: "𓂋", meaning_en: "Mouth", meaning_ar: "فم" },
  S: { glyph: "𓋴", meaning_en: "Folded Cloth", meaning_ar: "قماش مطوي" },
  T: { glyph: "𓏏", meaning_en: "Bread Loaf", meaning_ar: "رغيف خبز" },
  U: { glyph: "𓅱", meaning_en: "Quail Chick", meaning_ar: "فرخ سمان" },
  V: { glyph: "𓆑", meaning_en: "Horned Viper", meaning_ar: "أفعى مقرنة" },
  W: { glyph: "𓅱", meaning_en: "Quail Chick", meaning_ar: "فرخ سمان" },
  X: { glyph: "𓎡𓋴", meaning_en: "Basket + Cloth", meaning_ar: "سلة وقماش" },
  Y: { glyph: "𓇌", meaning_en: "Twin Reeds", meaning_ar: "قصبتان" },
  Z: { glyph: "𓊃", meaning_en: "Door Bolt", meaning_ar: "مزلاج باب" },
};

export function transliterateToCartouche(rawName: string): HieroglyphLetter[] {
  const cleaned = rawName
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, 12);
  const safeName = cleaned.length > 0 ? cleaned : "TRAVELER";
  return Array.from(safeName).map((ch) => {
    const entry = GARDINER_MAP[ch] ?? GARDINER_MAP.A;
    return {
      letter: ch,
      glyph: entry.glyph,
      meaning_en: entry.meaning_en,
      meaning_ar: entry.meaning_ar,
    };
  });
}

export const ARCHETYPE_ROYAL_TITLES: Record<string, { en: string; ar: string }> = {
  icon_chaser: { en: "Bearer of the Golden Horizon", ar: "حامل الأفق الذهبي" },
  hidden_explorer: { en: "Keeper of the Four Hidden Caves", ar: "حارس قاعات الكهوف الأربع" },
  family_crew: { en: "Captain of the Royal Family Caravan", ar: "قائد قافلة العائلة الملكية" },
  step_free_walker: { en: "Walker of the Serene Alabaster Path", ar: "سائر طريق الألباستر الهادئ" },
  tactile_audio: { en: "Listener of the Living Limestone", ar: "مستمع الحجر الجيري الحي" },
  visual_captioned: { en: "Seer of the Sacred Details", ar: "راصد التفاصيل المقدسة" },
  low_sensory: { en: "Guardian of the Temple Garden Calm", ar: "حارس سكينة حديقة المعبد" },
  builder_maker: { en: "Master Architect of the Solar Ship", ar: "كبير مهندسي مركب الشمس" },
  rehla_school: { en: "Young Scribe of the Nile", ar: "كاتب النيل الشاب" },
  deep_historian: { en: "Chronicler of Five Millennia", ar: "مؤرخ الخمسة آلاف عام" },
};

export interface KindredPharaohCipher {
  id: string;
  answer: string; // Uppercase Latin decode target
  displayName_en: string;
  displayName_ar: string;
  dynasty_en: string;
  dynasty_ar: string;
  cipherLetters: string; // Letters encoded via GARDINER_MAP so Rosetta key solves it cleanly!
  clues_en: string[];
  clues_ar: string[];
  connection_en: string;
  connection_ar: string;
  visit2Hint_en: string;
  visit2Hint_ar: string;
  sourceRef: string;
}

const KINDRED_PHARAOHS: readonly KindredPharaohCipher[] = [
  {
    id: "khufu",
    answer: "KHUFU",
    displayName_en: "King Khufu",
    displayName_ar: "الملك خوفو",
    dynasty_en: "Old Kingdom · 4th Dynasty",
    dynasty_ar: "الدولة القديمة · الأسرة الرابعة",
    cipherLetters: "KHUFU",
    clues_en: [
      "Commissioned a 43-meter cedarwood Solar Boat stitched with ropes and zero nails.",
      "His 1,650-piece Second Solar Boat is being reassembled live inside GEM's southwest pavilion.",
      "His Great Pyramid aligns directly with GEM's translucent alabaster facade.",
    ],
    clues_ar: [
      "أمر ببناء مركب شمس من خشب الأرز بطول 43 متراً مربوطاً بالحبال بلا مسمار واحد.",
      "يجري حالياً تجميع مركبه الثاني (1,650 قطعة) حياً في الجناح الجنوبي الغربي للمتحف.",
      "يتماشى هرمه الأكبر مباشرة مع واجهة المتحف المصري الكبير.",
    ],
    connection_en:
      "Like Khufu's master builders, your journey favored precision engineering, calm craftsmanship, and seeing how history was actually constructed.",
    connection_ar:
      "مثل مهندسي الملك خوفو، فضّلت رحلتك الهندسة الدقيقة والحرفية وفهم كيفية بناء التاريخ.",
    visit2Hint_en:
      "Visit #2 Quest: Return to Khufu's Boats Pavilion (Z09) to check how many new cedar planks conservators added since today!",
    visit2Hint_ar:
      "مهمة الزيارة الثانية: عُد إلى متحف مراكب خوفو (Z09) لتتابع تقدم ترميم ألواح الأرز الجديدة!",
    sourceRef: "Z09 / ART-017",
  },
  {
    id: "ramesses",
    answer: "RAMESSES",
    displayName_en: "King Ramesses II",
    displayName_ar: "الملك رمسيس الثاني",
    dynasty_en: "New Kingdom · 19th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة التاسعة عشرة",
    cipherLetters: "RAMESSES",
    clues_en: [
      "His 12-meter, 83-ton granite colossus was moved in before GEM's walls were even built.",
      "Signed his royal cartouche underneath a 3,500-year-old Hanging Obelisk.",
      "Stands shoulder-to-shoulder with Ptah and Sekhmet along the Grand Staircase.",
    ],
    clues_ar: [
      "نُقل تمثاله الجرانيتي (12 متراً، 83 طناً) قبل اكتمال جدران البهو العظيم.",
      "حُفر خرطوشه الملكي أسفل أول مسلة معلقة في العالم عمرها 3,500 عام.",
      "يقف جنباً إلى جنب مع بتاح وسخمت على الدرج العظيم.",
    ],
    connection_en:
      "Just like Ramesses II, you walked GEM for unmistakable scale, bold iconic vistas, and moments you'll remember for decades.",
    connection_ar:
      "مثل رمسيس الثاني، بحثت رحلتك عن العظمة المعمارية والمشاهد الأيقونية الخالدة.",
    visit2Hint_en:
      "Visit #2 Quest: Explore Main Galleries 7–9 (Z06) to see the New Kingdom empire his dynasty inherited.",
    visit2Hint_ar:
      "مهمة الزيارة الثانية: استكشف القاعات 7–9 (Z06) للتعمق في إمبراطورية الدولة الحديثة.",
    sourceRef: "ART-001 / ART-002",
  },
  {
    id: "hatshepsut",
    answer: "HATSHEPSUT",
    displayName_en: "Queen Hatshepsut",
    displayName_ar: "الملكة حتشبسوت",
    dynasty_en: "New Kingdom · 18th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة الثامنة عشرة",
    cipherLetters: "HATSHEPSUT",
    clues_en: [
      "Commissioned a gleaming granite obelisk pyramidion displayed on GEM's Grand Staircase.",
      "One of ancient Egypt's boldest female pharaohs and visionary temple patrons.",
      "Celebrated trade, serenity, and timeless architectural symmetry.",
    ],
    clues_ar: [
      "أقامت مسلة توجتها قمة هريمية معروضة اليوم على الدرج العظيم بالمتحف.",
      "من أعظم ملكات مصر القديمة وراعية العمارة والفنون الرفيعة.",
      "اشتهرت بالتجارة السلمية والجمال المعماري المتوازن.",
    ],
    connection_en:
      "Your calm, thoughtful pace echoes Hatshepsut's own taste for serene architecture, sunlit vistas, and enduring beauty.",
    connection_ar:
      "يعكس إيقاعك الهادئ والمتأمل ذائقة الملكة حتشبسوت في العمارة المشرقة والجمال الخالد.",
    visit2Hint_en:
      "Visit #2 Quest: Seek out Cave Gallery 3 — Priestesses of Hathor (CAVE_03) for a serene acoustic sanctuary.",
    visit2Hint_ar:
      "مهمة الزيارة الثانية: زر قاعة الكهف 3 — كاهنات حتحور (CAVE_03) لملاذ هادئ فريد.",
    sourceRef: "ART-006 / Z03",
  },
  {
    id: "thutmose",
    answer: "THUTMOSE",
    displayName_en: "King Thutmose III",
    displayName_ar: "الملك تحتمس الثالث",
    dynasty_en: "New Kingdom · 18th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة الثامنة عشرة",
    cipherLetters: "THUTMOSE",
    clues_en: [
      "Expanded Egypt to its greatest borders yet wore a remarkably calm, focused portrait in Galleries 7–9.",
      "Patron of the skilled royal artisans who lived in Deir el-Medina (Cave Gallery 1).",
      "Master strategist who rewarded curiosity and off-the-beaten-path thinking.",
    ],
    clues_ar: [
      "وسّع حدود مصر لأقصى اتساعها ومع ذلك يظهر تمثاله في القاعات 7–9 بملامح هادئة واثقة.",
      "رعى الفنانين والحرفيين الذين سكنوا قرية دير المدينة (قاعة الكهف 1).",
      "قائد استراتيجي فضّل المسارات الذكية البعيدة عن التوقعات التقليدية.",
    ],
    connection_en:
      "Like Thutmose III, you bypassed the obvious tourist bottlenecks to uncover the hidden Cave Galleries 90% of visitors miss.",
    connection_ar:
      "مثل تحتمس الثالث، تجاوزت الزحام التقليدي لتكتشف قاعات الكهوف الخفية التي تفوت 90% من الزوار.",
    visit2Hint_en:
      "Visit #2 Quest: Unlock Cave Gallery 4 — Underwater Alexandria (CAVE_04) at the far end of Galleries 10–12.",
    visit2Hint_ar:
      "مهمة الزيارة الثانية: اكتشف قاعة الكهف 4 — الإسكندرية الغارقة (CAVE_04) في نهاية القاعات 10–12.",
    sourceRef: "ART-008 / CAVE_01",
  },
  {
    id: "tutankhamun",
    answer: "TUT",
    displayName_en: "King Tutankhamun",
    displayName_ar: "الملك توت عنخ آمون",
    dynasty_en: "New Kingdom · 18th Dynasty",
    dynasty_ar: "الدولة الحديثة · الأسرة الثامنة عشرة",
    cipherLetters: "TUT",
    clues_en: [
      "His complete ~5,600-object burial hoard is reunited for the first time across twin 180m wings.",
      "His Golden Throne shows a warm, human moment with Queen Ankhesenamun beneath the sun.",
      "His solid gold burial mask inlaid with lapis lazuli anchors GEM's upper plateau.",
    ],
    clues_ar: [
      "اجتمعت مجموعته الكاملة (~5,600 قطعة) لأول مرة في جناحين متوازيين بطول 180 متراً.",
      "يصور عرشه الذهبي لحظة إنسانية دافئة مع الملكة عنخ إس إن آمون.",
      "يتوسط قناعه الذهبي الخالص المطعّم باللازورد قاعاته المخصصة بالمتحف.",
    ],
    connection_en:
      "Your vibrant, story-filled walk mirrors Tutankhamun's treasury—packed with human warmth, wonder, and shared family discovery.",
    connection_ar:
      "تعكس جولتك المليئة بالدهشة والدفء الإنساني روح كنوز الملك الشاب توت عنخ آمون.",
    visit2Hint_en:
      "Visit #2 Quest: Walk Atelier Brückner's opposite Tutankhamun wing (Howard Carter 1922 Reverse Path) next time!",
    visit2Hint_ar:
      "مهمة الزيارة الثانية: جرّب الجناح المعاكس لقاعات توت عنخ آمون (مسار اكتشاف هوارد كارتر)!",
    sourceRef: "Z08 / ART-013 / ART-014",
  },
];

import type { CareerId, HobbyId, NationalityId } from "./personalBridges";
import { CAREER_OPTIONS, HOBBY_OPTIONS, NATIONALITY_OPTIONS } from "./personalBridges";

export interface PharaohDataPacket {
  nationality?: NationalityId;
  career?: CareerId;
  hobby?: HobbyId;
  groupChip?: string;
  stepFree?: boolean;
  lowSensory?: boolean;
  isVisit2?: boolean;
  topArtifactZoneId?: string;
}

export function matchKindredPharaoh(
  archetypeId: string,
  stopIds: string[],
  packet?: PharaohDataPacket
): KindredPharaohCipher {
  const scores: Record<string, number> = {
    khufu: 0,
    ramesses: 0,
    hatshepsut: 0,
    thutmose: 0,
    tutankhamun: 0,
  };

  // 1. Career signals (strongest personal-packet driver)
  switch (packet?.career) {
    case "engineer":
      scores.khufu += 6;
      scores.ramesses += 2;
      break;
    case "doctor":
      scores.hatshepsut += 6;
      scores.thutmose += 2;
      break;
    case "artist":
      scores.thutmose += 5;
      scores.tutankhamun += 4;
      break;
    case "educator":
      scores.hatshepsut += 5;
      scores.thutmose += 3;
      break;
    case "business":
      scores.ramesses += 6;
      scores.hatshepsut += 2;
      break;
    case "student":
      scores.tutankhamun += 6;
      scores.khufu += 2;
      break;
    default:
      break;
  }

  // 2. Nationality / cultural heritage signals
  switch (packet?.nationality) {
    case "japanese":
      scores.khufu += 4;
      scores.hatshepsut += 2;
      break;
    case "chinese":
      scores.khufu += 3;
      scores.hatshepsut += 3;
      break;
    case "egyptian":
      scores.ramesses += 3;
      scores.thutmose += 3;
      break;
    case "european":
      scores.hatshepsut += 4;
      scores.tutankhamun += 2;
      break;
    case "american":
      scores.ramesses += 4;
      scores.tutankhamun += 3;
      break;
    case "arab_gulf":
      scores.ramesses += 3;
      scores.hatshepsut += 3;
      break;
    default:
      break;
  }

  // 3. Hobby / interest signals
  switch (packet?.hobby) {
    case "sailing":
    case "crafts":
      scores.khufu += 4;
      scores.thutmose += 2;
      break;
    case "music":
      scores.hatshepsut += 3;
      scores.thutmose += 3;
      break;
    case "food":
      scores.hatshepsut += 4;
      scores.tutankhamun += 2;
      break;
    case "photography":
      scores.ramesses += 4;
      scores.tutankhamun += 3;
      break;
    case "sports":
      scores.ramesses += 4;
      scores.tutankhamun += 2;
      break;
    default:
      break;
  }

  // 4. Tourist group, accessibility & Visit #2 signals
  if (packet?.groupChip === "family" || packet?.groupChip === "rehla") {
    scores.tutankhamun += 5;
  } else if (packet?.groupChip === "senior") {
    scores.hatshepsut += 4;
  } else if (packet?.groupChip === "scholar") {
    scores.thutmose += 4;
    scores.hatshepsut += 3;
  } else if (packet?.groupChip === "couple") {
    scores.hatshepsut += 2;
    scores.tutankhamun += 2;
  }
  if (packet?.stepFree || packet?.lowSensory) scores.hatshepsut += 3;
  if (packet?.isVisit2) scores.thutmose += 4;

  // 5. Top matched artifact & walked path tie-breakers
  if (packet?.topArtifactZoneId === "Z09") scores.khufu += 3;
  if (packet?.topArtifactZoneId === "Z08" || packet?.topArtifactZoneId === "Z10") scores.tutankhamun += 3;
  if (packet?.topArtifactZoneId === "Z01" || packet?.topArtifactZoneId === "Z02") scores.ramesses += 3;
  if (packet?.topArtifactZoneId?.startsWith("CAVE_")) scores.thutmose += 3;
  if (packet?.topArtifactZoneId === "Z03" || packet?.topArtifactZoneId === "GARDENS") scores.hatshepsut += 2;

  if (archetypeId === "builder_maker") scores.khufu += 2;
  if (archetypeId === "hidden_explorer") scores.thutmose += 2;
  if (archetypeId === "step_free_walker" || archetypeId === "low_sensory" || archetypeId === "deep_historian") {
    scores.hatshepsut += 2;
  }
  if (archetypeId === "family_crew" || archetypeId === "rehla_school") scores.tutankhamun += 2;
  if (archetypeId === "icon_chaser" || archetypeId === "express_sprint") scores.ramesses += 2;

  if (stopIds.includes("Z09")) scores.khufu += 1;
  if (stopIds.includes("Z08")) scores.tutankhamun += 1;
  if (stopIds.some((id) => id.startsWith("CAVE_"))) scores.thutmose += 1;

  const ranked = [...KINDRED_PHARAOHS].sort((a, b) => scores[b.id] - scores[a.id]);
  const chosen = ranked[0];

  if (!packet) return chosen;

  const natObj = NATIONALITY_OPTIONS.find((n) => n.id === packet.nationality);
  const carObj = CAREER_OPTIONS.find((c) => c.id === packet.career);
  const hobObj = HOBBY_OPTIONS.find((h) => h.id === packet.hobby);

  const traitsEn: string[] = [];
  const traitsAr: string[] = [];
  if (packet.nationality && packet.nationality !== "global" && natObj) {
    traitsEn.push(`${natObj.en} perspective`);
    traitsAr.push(`خلفيتك (${natObj.ar})`);
  }
  if (packet.career && packet.career !== "none" && carObj) {
    traitsEn.push(`${carObj.en} background`);
    traitsAr.push(`مهنتك (${carObj.ar})`);
  }
  if (packet.hobby && packet.hobby !== "none" && hobObj) {
    traitsEn.push(`interest in ${hobObj.en}`);
    traitsAr.push(`شغفك بـ ${hobObj.ar}`);
  }

  if (traitsEn.length === 0) return chosen;

  return {
    ...chosen,
    connection_en: `Matched to your profile (${traitsEn.join(" · ")}): ${chosen.connection_en}`,
    connection_ar: `مرتبط بملفك (${traitsAr.join(" · ")}): ${chosen.connection_ar}`,
  };
}
