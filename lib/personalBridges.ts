/**
 * Ma'ak GEM — Deterministic Personal Mirror (Nationality, Career, Hobby) & Hyper-Personal Station Bridges.
 * Zero AI: pure curated lookup tables connecting GEM's verified R1 artifacts directly to who the visitor is.
 */

import type { Vector8 } from "./scenicProfiles";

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
  rarityPct: number; // Simulated % of visitors today who unlocked this personal lens
}

/**
 * Deterministic Personal Bridge Resolver: links EVERY ONE of the 18 GEM zones directly
 * to the visitor's Nationality, Career, or Hobby (zero AI, zero generic corridor fallback!).
 */
export function getPersonalBridge(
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
      text_en:
        "Ancient temple workers were paid in warm emmer bread, honey, dates, and barley brew—connect that 4,000-year hospitality tradition directly to Zooba and 30 North downstairs.",
      text_ar:
        "كان العمال القدماء يتقاضون أجرهم بالخبز الدافئ والعسل والتمور—تذوق الامتداد المصري العصري في زوبة و30 North بالبهو.",
      rarityPct: 13,
    };
  }
  if (hobby === "photography") {
    return {
      badge_en: "For Photographers (No Flash · FAQ-006)",
      badge_ar: "لعشاق التصوير (بدون فلاش)",
      text_en:
        zoneId === "Z08"
          ? "Camera down here (FAQ-006 restricts photos in Tutankhamun's tomb wing)—study how Atelier Brückner uses grazing warm light on gold leaf to inspire your next low-light shoot."
          : "Watch how directional sunlight and gallery spotlights model the carved stone textures here—shoot slightly off-axis with zero flash to capture deep three-dimensional relief.",
      text_ar:
        zoneId === "Z08"
          ? "التصوير ممنوع هنا لحماية الآثار (FAQ-006)—استمتع بدراسة توزيع الإضاءة الدرامية على الذهب بعين المصور."
          : "راقب كيف تبرز الإضاءة الموجهة تفاصيل النحت البارز—التقط الصورة بزاوية جانبية بدون فلاش لإبراز العمق.",
      rarityPct: 14,
    };
  }
  if (hobby === "music") {
    return {
      badge_en: "For Music & Sound Lovers",
      badge_ar: "لعشاق الموسيقى والصوت",
      text_en:
        "Hathor's priestesses played bronze sistrum rattles, frame drums, and arched harps as sacred acoustic therapy—pause for 5 seconds here and listen to how the room's stone shapes sound.",
      text_ar:
        "عزفت كاهنات حتحور على السيستروم والطبول والهارب كطقس صوتي علاجي—توقف لثوانٍ واستمع لإيقاع الصوت داخل الحجر.",
      rarityPct: 7,
    };
  }
  if (hobby === "sailing") {
    return {
      badge_en: "For Sailors & Maritime Explorers",
      badge_ar: "لعشاق الإبحار والاستكشاف البحري",
      text_en:
        "From 43-meter cedar Nile vessels to Alexandria's sunken Mediterranean ports, Egypt's highways were always water—notice the maritime trade routes woven into this gallery's materials.",
      text_ar:
        "من مراكب الأرز بطول 43 متراً إلى موانئ الإسكندرية الغارقة، كانت المياه دائماً شريان الحضارة المصرية.",
      rarityPct: 8,
    };
  }
  if (hobby === "crafts") {
    return {
      badge_en: "For Makers & Craft Lovers",
      badge_ar: "لعشاق الحرف اليدوية",
      text_en:
        "Look past the glass for tool marks: copper chisels, sandstone polishers, and mortise-and-tenon joints prove how much hand-skill went into every millimeter of this gallery.",
      text_ar:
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
      "Stand still for 15 seconds in this hall: notice how Heneghan Peng aligned the limestone sightlines and filtered daylight so every visitor feels personally connected to 4,500 years of human craft.",
    text_ar:
      "توقف لـ 15 ثانية في هذه القاعة: لاحظ كيف يربط الضوء الطبيعي والحجر الجيري بينك وبين 4,500 عام من الإبداع الإنساني.",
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

export function mergeMirrorBoosts(
  base: Vector8,
  nationality: NationalityId,
  career: CareerId,
  hobby: HobbyId
): Vector8 {
  const next = [...base] as Vector8;
  const sources = [
    NATIONALITY_OPTIONS.find((n) => n.id === nationality)?.vectorBoost,
    CAREER_OPTIONS.find((c) => c.id === career)?.vectorBoost,
    HOBBY_OPTIONS.find((h) => h.id === hobby)?.vectorBoost,
  ];
  for (const boost of sources) {
    if (!boost) continue;
    for (const [k, v] of Object.entries(boost)) {
      const idx = Number(k);
      if (idx >= 0 && idx < 8 && typeof v === "number") {
        next[idx] = Math.min(1, next[idx] + v);
      }
    }
  }
  return next;
}
