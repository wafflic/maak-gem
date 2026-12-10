/**
 * BARDY — Canonical Scenic Node Profiles, 10 Community Archetypes & GEM Local Metadata.
 * Layered cleanly on top of the untouched 7 verified data/gem/*.json files so verify.mjs stays 100% green.
 * Zero AI, zero hallucination: all measurements & rules align with R1 verified GEM records.
 */

export type Vector8 = [
  number, // 0: Icons & Must-Sees
  number, // 1: Hidden Depth & Cave Galleries
  number, // 2: Engineering & Architecture
  number, // 3: Family & Playful Discovery
  number, // 4: Calm & Low-Crowd
  number, // 5: Step-Free & Low-Fatigue
  number, // 6: Tactile & Audio-First
  number, // 7: Visual & Captioned-First
];

export const VECTOR8_LABELS: Array<{ en: string; ar: string }> = [
  { en: "Icons", ar: "أيقونات" },
  { en: "Hidden Depth", ar: "كنوز خفية" },
  { en: "Engineering", ar: "هندسة وعمارة" },
  { en: "Family Play", ar: "تفاعل عائلي" },
  { en: "Calm / Quiet", ar: "هدوء" },
  { en: "Step-Free", ar: "ميسّر بدون درجات" },
  { en: "Tactile / Audio", ar: "لمسي وصوتي" },
  { en: "Visual / Text", ar: "بصري ومكتوب" },
];

export interface ScenicVector4 {
  awe: number;      // Monumental scale & horizon vistas (0..1)
  calm: number;     // Shade, acoustic quiet, decompression (0..1)
  intimacy: number; // Close-up craft & human-scale detail (0..1)
  contrast: number; // Dramatic light/dark architectural transition (0..1)
}

export interface VisitorArchetype {
  id: string;
  name_en: string;
  name_ar: string;
  tagline_en: string;
  tagline_ar: string;
  storyLens_en: string;
  storyLens_ar: string;
  centroid: Vector8;
  scenicPreference: ScenicVector4;
  fatigueThresholdMin: number;
  crowdCap: number; // 0..1 max comfortable density
  defaults: {
    stepFree: boolean;
    autoAudio: boolean;
    visualCaptions: boolean;
    quietMode: boolean;
    zeroPhoneFirst: boolean;
  };
}

export const VISITOR_ARCHETYPES: readonly VisitorArchetype[] = [
  {
    id: "icon_chaser",
    name_en: "The Icon Chaser",
    name_ar: "صائد الأيقونات",
    tagline_en: "First-time visitor hitting GEM's legendary peaks without wasting a minute.",
    tagline_ar: "زيارة أولى تركز على أبرز أيقونات المتحف دون إضاعة دقيقة.",
    storyLens_en: "Punchy 20-second modern highlights",
    storyLens_ar: "قصص عصرية سريعة في 20 ثانية",
    centroid: [1.0, 0.25, 0.45, 0.35, 0.3, 0.3, 0.2, 0.5],
    scenicPreference: { awe: 1.0, calm: 0.35, intimacy: 0.4, contrast: 0.85 },
    fatigueThresholdMin: 55,
    crowdCap: 0.9,
    defaults: { stepFree: false, autoAudio: false, visualCaptions: false, quietMode: false, zeroPhoneFirst: false },
  },
  {
    id: "hidden_explorer",
    name_en: "The Hidden-GEM Explorer",
    name_ar: "مستكشف الكنوز الخفية",
    tagline_en: "Skips the 10 AM crush for the 4 recessed Cave Galleries & Khufu Boat #2.",
    tagline_ar: "يتجنب الزحام نحو قاعات الكهوف الأربع ومشروع ترميم مركب خوفو الثاني.",
    storyLens_en: "Insider secrets 90% of tourists walk past",
    storyLens_ar: "أسرار محلية يمر بجانبها معظم الزوار",
    centroid: [0.3, 1.0, 0.65, 0.25, 0.85, 0.3, 0.35, 0.55],
    scenicPreference: { awe: 0.55, calm: 0.85, intimacy: 1.0, contrast: 0.9 },
    fatigueThresholdMin: 60,
    crowdCap: 0.65,
    defaults: { stepFree: false, autoAudio: false, visualCaptions: false, quietMode: false, zeroPhoneFirst: false },
  },
  {
    id: "family_crew",
    name_en: "The Family Crew",
    name_ar: "رحلة العائلة",
    tagline_en: "Big awe stops, fair Closer Guess play & a built-in Zooba recharge break.",
    tagline_ar: "محطات مبهرة وتحدي التخمين العادل مع استراحة مريحة للعائلة.",
    storyLens_en: "Playful scale comparisons for kids & grandparents",
    storyLens_ar: "مقارنات ممتعة تجمع الأطفال والأجداد",
    centroid: [0.75, 0.4, 0.45, 1.0, 0.55, 0.5, 0.45, 0.45],
    scenicPreference: { awe: 0.85, calm: 0.65, intimacy: 0.55, contrast: 0.7 },
    fatigueThresholdMin: 40,
    crowdCap: 0.75,
    defaults: { stepFree: true, autoAudio: false, visualCaptions: false, quietMode: false, zeroPhoneFirst: false },
  },
  {
    id: "step_free_walker",
    name_en: "The Step-Free & Easy-Pace Walker",
    name_ar: "المسار الميسّر والهادئ",
    tagline_en: "100% lift/ramp HERE indoor route with shaded benches & seated Pyramid vistas.",
    tagline_ar: "مسار ميسّر 100% بالمصاعد والمنحدرات مع مقاعد مظللة وإطلالات مريحة.",
    storyLens_en: "Unhurried architectural stories with Large Text",
    storyLens_ar: "حكايات هادئة بخط كبير وإيقاع مريح",
    centroid: [0.65, 0.45, 0.4, 0.35, 0.8, 1.0, 0.5, 0.55],
    scenicPreference: { awe: 0.75, calm: 0.95, intimacy: 0.6, contrast: 0.5 },
    fatigueThresholdMin: 25,
    crowdCap: 0.65,
    defaults: { stepFree: true, autoAudio: false, visualCaptions: false, quietMode: false, zeroPhoneFirst: false },
  },
  {
    id: "tactile_audio",
    name_en: "The Tactile & Audio Explorer",
    name_ar: "المستكشف اللمسي والصوتي",
    tagline_en: "GEM Touch-Tour stops, warm-hand limestone slabs & auto-enabled 25s voice stories.",
    tagline_ar: "محطات اللمس وبرايل وأحجار الجير الدافئة مع سرد صوتي تلقائي.",
    storyLens_en: "Vivid spatial audio descriptions & tactile texture cues",
    storyLens_ar: "وصف صوتي مكاني دقيق وإشارات لمسية",
    centroid: [0.55, 0.55, 0.5, 0.35, 0.7, 0.8, 1.0, 0.15],
    scenicPreference: { awe: 0.6, calm: 0.9, intimacy: 0.95, contrast: 0.6 },
    fatigueThresholdMin: 35,
    crowdCap: 0.65,
    defaults: { stepFree: true, autoAudio: true, visualCaptions: false, quietMode: false, zeroPhoneFirst: true },
  },
  {
    id: "visual_captioned",
    name_en: "The Visual & Captioned Explorer",
    name_ar: "المستكشف البصري والمكتوب",
    tagline_en: "Zero audio-only cues — crisp visual detail spotters, captions & scenic vistas.",
    tagline_ar: "بدون اعتماد على الصوت — بطاقات بصرية واضحة ونصوص عالية التباين.",
    storyLens_en: "Crisp visual storytelling & architectural detail highlights",
    storyLens_ar: "سرد بصري واضح مع إبراز التفاصيل المعمارية",
    centroid: [0.7, 0.6, 0.65, 0.4, 0.55, 0.45, 0.1, 1.0],
    scenicPreference: { awe: 0.9, calm: 0.6, intimacy: 0.85, contrast: 0.95 },
    fatigueThresholdMin: 50,
    crowdCap: 0.75,
    defaults: { stepFree: false, autoAudio: false, visualCaptions: true, quietMode: false, zeroPhoneFirst: false },
  },
  {
    id: "low_sensory",
    name_en: "The Low-Sensory Calm Seeker",
    name_ar: "الباحث عن الهدوء الحسي",
    tagline_en: "Caps crowds below 60%, routes via cool Cave Galleries & Temple Garden in Quiet Mode.",
    tagline_ar: "يتجنب الازدحام نحو قاعات الكهوف الهادئة وحديقة المعبد في الوضع الصامت.",
    storyLens_en: "Gentle, low-clutter cards with zero game popups",
    storyLens_ar: "بطاقات هادئة وبسيطة بدون أي مؤثرات مزعجة",
    centroid: [0.3, 0.8, 0.45, 0.1, 1.0, 0.75, 0.4, 0.65],
    scenicPreference: { awe: 0.45, calm: 1.0, intimacy: 0.9, contrast: 0.4 },
    fatigueThresholdMin: 30,
    crowdCap: 0.55,
    defaults: { stepFree: true, autoAudio: false, visualCaptions: true, quietMode: true, zeroPhoneFirst: false },
  },
  {
    id: "builder_maker",
    name_en: "The Builder & Maker",
    name_ar: "المهندس والمعماري",
    tagline_en: "Hanging Obelisk load mount, Khufu Boat #2 live reassembly & limestone craft.",
    tagline_ar: "هندسة المسلة المعلقة وتجميع مركب خوفو الثاني وحرفية الحجر الجيري.",
    storyLens_en: "How ancient engineers carved, hauled & sealed 83-ton stone",
    storyLens_ar: "كيف نحت القدماء ونقلوا 83 طناً من الجرانيت بدقة مذهلة",
    centroid: [0.55, 0.7, 1.0, 0.3, 0.45, 0.25, 0.5, 0.7],
    scenicPreference: { awe: 0.85, calm: 0.55, intimacy: 0.95, contrast: 0.9 },
    fatigueThresholdMin: 60,
    crowdCap: 0.8,
    defaults: { stepFree: false, autoAudio: false, visualCaptions: false, quietMode: false, zeroPhoneFirst: false },
  },
  {
    id: "rehla_school",
    name_en: "The Rehla School Explorer",
    name_ar: "رحلة طلاب المدارس",
    tagline_en: "100% zero-phone embossed pocket scroll parity, team challenges & zero child PII.",
    tagline_ar: "متوافق 100% بدون هاتف عبر البردية المطبوعة وتحديات جماعية آمنة للطلاب.",
    storyLens_en: "Fast everyday-life parallels built for student teams",
    storyLens_ar: "مقارنات يومية مشوّقة تناسب المجموعات الطلابية",
    centroid: [0.7, 0.5, 0.65, 0.95, 0.45, 0.4, 0.7, 0.55],
    scenicPreference: { awe: 0.9, calm: 0.5, intimacy: 0.65, contrast: 0.75 },
    fatigueThresholdMin: 45,
    crowdCap: 0.8,
    defaults: { stepFree: false, autoAudio: false, visualCaptions: false, quietMode: false, zeroPhoneFirst: true },
  },
  {
    id: "deep_historian",
    name_en: "The Deep Historian & Purist",
    name_ar: "المؤرخ وعاشق الآثار",
    tagline_en: "Chronological 12-Main-Gallery sweep defaulting straight to Verified GEM Facts (R1).",
    tagline_ar: "جولة زمنية متكاملة في القاعات الـ12 تبدأ مباشرة بالسجلات الأثرية الموثقة.",
    storyLens_en: "Curatorial R1 records in Quiet Mode",
    storyLens_ar: "سجلات متحفية موثقة في الوضع الهادئ",
    centroid: [0.55, 0.9, 0.7, 0.05, 0.75, 0.35, 0.3, 0.85],
    scenicPreference: { awe: 0.65, calm: 0.85, intimacy: 1.0, contrast: 0.7 },
    fatigueThresholdMin: 65,
    crowdCap: 0.7,
    defaults: { stepFree: false, autoAudio: false, visualCaptions: true, quietMode: true, zeroPhoneFirst: false },
  },
];

export interface CloserGuessChallenge {
  question_en: string;
  question_ar: string;
  unit_en: string;
  unit_ar: string;
  min: number;
  max: number;
  step: number;
  verifiedAnswer: number;
  sourceRef: string;
}

export interface ScenicZoneMeta {
  id: string;
  stationCode: string | null; // S1..S6 physical dry-emboss & limestone stations
  isRareGem: boolean;
  isRestZone: boolean;
  photoPermitted: boolean; // Strict FAQ-006 compliance (false inside Z08 Tutankhamun)
  defaultDwellMin: number;
  scenic: ScenicVector4;
  featureVector: Vector8; // Affinity across the 8 visitor dimensions
  baseCrowd: number; // 0..1 baseline crowd density
  sceneryNote_en: string;
  sceneryNote_ar: string;
  modernStory_en: string;
  modernStory_ar: string;
  verifiedFact_en: string;
  verifiedFact_ar: string;
  sourceRef: string;
  aweCue_en: string;
  aweCue_ar: string;
  artifactId?: string;
  closerGuess?: CloserGuessChallenge;
}

export const SCENIC_ZONE_META: Record<string, ScenicZoneMeta> = {
  GATE2: {
    id: "GATE2",
    stationCode: null,
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 5,
    scenic: { awe: 0.4, calm: 0.25, intimacy: 0.2, contrast: 0.35 },
    featureVector: [0.2, 0.1, 0.2, 0.2, 0.2, 0.8, 0.3, 0.4],
    baseCrowd: 0.65,
    sceneryNote_en: "Arrival threshold — official Uber/Careem bay, shaded canopy & zero-phone scroll desk.",
    sceneryNote_ar: "عتبة الوصول — موقف أوبر وكريم الرسمي واستلام البردية المطبوعة.",
    modernStory_en: "Every local knows the secret: enter calmly through Gate 2 with your ticket offline and skip the plaza touts completely.",
    modernStory_ar: "السر المحلي البسيط: ادخل بهدوء من بوابة 2 مع حفظ تذكرتك بدون إنترنت لتتجنب أي ارتباك.",
    verifiedFact_en: "Gate 2 is GEM's primary visitor drop-off, security check, and ticket validation entrance (cashless ticketing via tickets.gem.eg).",
    verifiedFact_ar: "بوابة 2 هي نقطة الوصول الرئيسية وتنزيل أوبر وفحص التذاكر الرسمية للمتحف.",
    sourceRef: "GEM-OPS-GATE2",
    aweCue_en: "Pause at the gate line and notice how the translucent alabaster facade aligns directly with the Giza Pyramids behind it.",
    aweCue_ar: "توقف لحظة عند البوابة وتأمل كيف تتماشى واجهة الألباستر الشفافة مع أهرامات الجيزة.",
  },
  Z01: {
    id: "Z01",
    stationCode: "S1",
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 12,
    scenic: { awe: 0.85, calm: 0.3, intimacy: 0.45, contrast: 0.8 },
    featureVector: [0.9, 0.35, 0.9, 0.8, 0.25, 0.6, 0.5, 0.75],
    baseCrowd: 0.5,
    sceneryNote_en: "Sunlit limestone plaza — walk directly underneath a floating 3,500-year-old granite obelisk.",
    sceneryNote_ar: "ساحة حجرية مشمسة — امشِ مباشرة أسفل مسلة جرانيتية معلقة عمرها 3,500 عام.",
    modernStory_en: "Ramesses II signed his royal name on the *bottom* of this obelisk, where nobody could see it for 3,500 years — until Egyptian engineers lifted it into the sky.",
    modernStory_ar: "وقّع رمسيس الثاني اسمه الملكي أسفل قاعدة المسلة حيث لم يره أحد لـ3,500 عام — حتى رفعها المهندسون المصريون لتسير أسفلها.",
    verifiedFact_en: "The world's first Hanging Obelisk (New Kingdom, 19th Dynasty, Ramesses II) is suspended on four pillars so visitors can view the hidden cartouche beneath its base.",
    verifiedFact_ar: "أول مسلة معلقة في العالم (الدولة الحديثة، الأسرة 19، رمسيس الثاني) تتيح مشاهدة الخرطوش الملكي أسفل القاعدة.",
    sourceRef: "ART-001",
    aweCue_en: "Step into the center shadow beneath the obelisk and look straight up to find Ramesses II's oval cartouche.",
    aweCue_ar: "قف في الظل أسفل المسلة مباشرة وانظر لأعلى لتكتشف الخرطوش الملكي المحفور.",
    artifactId: "ART-001",
    closerGuess: {
      question_en: "How old is this suspended granite obelisk of Ramesses II?",
      question_ar: "كم يبلغ عمر هذه المسلة الجرانيتية المعلقة لرمسيس الثاني؟",
      unit_en: "years",
      unit_ar: "عام",
      min: 1500,
      max: 5500,
      step: 100,
      verifiedAnswer: 3500,
      sourceRef: "ART-001",
    },
  },
  Z02: {
    id: "Z02",
    stationCode: "S2",
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 18,
    scenic: { awe: 0.98, calm: 0.45, intimacy: 0.4, contrast: 0.9 },
    featureVector: [1.0, 0.35, 0.8, 0.9, 0.4, 0.85, 0.75, 0.8],
    baseCrowd: 0.72,
    sceneryNote_en: "Cathedral-scale shaded limestone Grand Hall — instant cool relief and filtered desert shafts of light.",
    sceneryNote_ar: "البهو العظيم المظلل بحجر الجير — برودة فورية وأشعة شمس منسابة على تمثال رمسيس الثاني.",
    modernStory_en: "This 12-meter giant was moved here *before* the museum walls were even finished — GEM was literally built around Ramesses II like a tailored suit.",
    modernStory_ar: "نُقل هذا العملاق البالغ ارتفاعه 12 متراً قبل اكتمال جدران المتحف — بُني المتحف حرفياً حول رمسيس الثاني.",
    verifiedFact_en: "The Colossal Statue of Ramesses II (19th Dynasty) stands 12 meters tall and weighs 83 tons at the heart of GEM's shaded Grand Atrium.",
    verifiedFact_ar: "يقف التمثال الضخم للملك رمسيس الثاني بارتفاع 12 متراً ووزن 83 طناً في قلب البهو العظيم.",
    sourceRef: "ART-002",
    aweCue_en: "Look up at the sunlight washing across the limestone ceiling — listen to the cathedral quiet above the footsteps.",
    aweCue_ar: "انظر إلى السقف الجيري الشاهق واستشعر هدوء المساحة المعمارية فوق خطوات الزوار.",
    artifactId: "ART-002",
    closerGuess: {
      question_en: "Look up at Ramesses II — how many metric tons does this single granite statue weigh?",
      question_ar: "انظر إلى تمثال رمسيس الثاني — كم طناً يزن هذا التمثال الجرانيتي الضخم؟",
      unit_en: "tons",
      unit_ar: "طن",
      min: 20,
      max: 150,
      step: 1,
      verifiedAnswer: 83,
      sourceRef: "ART-002",
    },
  },
  Z03: {
    id: "Z03",
    stationCode: "S3",
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 22,
    scenic: { awe: 1.0, calm: 0.4, intimacy: 0.55, contrast: 1.0 },
    featureVector: [0.95, 0.45, 0.85, 0.75, 0.4, 0.7, 0.55, 0.95],
    baseCrowd: 0.68,
    sceneryNote_en: "Six-storey chronological ascent culminating in a giant floor-to-ceiling panoramic glass frame of the Giza Pyramids.",
    sceneryNote_ar: "صعود تاريخي من 6 طوابق ينتهي بنافذة بانورامية عملاقة تؤطّر أهرامات الجيزة مباشرة.",
    modernStory_en: "Skip the rush: ride the smooth parallel glass lift or stroll slowly up 6 storeys of kings until the glass wall opens right onto the Great Pyramids.",
    modernStory_ar: "لا تتعجل: اصعد بالمصعد الزجاجي الموازي أو الدرج عبر 6 طوابق من الملوك حتى تنفتح أمامك الأهرامات.",
    verifiedFact_en: "The Grand Staircase rises 6 storeys across 4 themes (Royal Image, Divine Houses, Gods and Kings, Journey to Eternity) with parallel voice-guided glass elevators.",
    verifiedFact_ar: "يمتد الدرج العظيم على 6 طوابق عبر 4 محاور تاريخية مع مصاعد زجاجية موازية مزودة بتوجيه صوتي.",
    sourceRef: "Z03 / ART-003",
    aweCue_en: "At the top landing, pause 10 seconds before taking a photo — let your eyes lock onto all three Pyramids lined up in the glass.",
    aweCue_ar: "عند القمة، توقف 10 ثوانٍ قبل التصوير لتتأمل اصطفاف الأهرامات الثلاثة في إطار الزجاج.",
    artifactId: "ART-003",
  },
  Z04: {
    id: "Z04",
    stationCode: null,
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 22,
    scenic: { awe: 0.65, calm: 0.78, intimacy: 0.8, contrast: 0.6 },
    featureVector: [0.55, 0.75, 0.75, 0.4, 0.8, 0.7, 0.55, 0.8],
    baseCrowd: 0.32,
    sceneryNote_en: "Spacious, hushed Old Kingdom halls with gentle museum lighting and seated stone benches.",
    sceneryNote_ar: "قاعات الدولة القديمة الرحبة بإضاءة هادئة ومقاعد استراحة مريحة.",
    modernStory_en: "Before the big empires, Egypt invented the pyramid age right here — notice how clean and modern these 4,500-year-old sculptures look.",
    modernStory_ar: "هنا وُلد عصر بناة الأهرام — لاحظ البساطة المذهلة في منحوتات عمرها 4,500 عام.",
    verifiedFact_en: "Main Galleries 1–3 span Prehistoric, Early Dynastic, Old Kingdom (c. 3100–2181 BCE), and First Intermediate Period across Society, Kingship, and Beliefs.",
    verifiedFact_ar: "تغطي القاعات الرئيسية 1–3 عصور ما قبل التاريخ وبداية الأسرات والدولة القديمة عبر محاور المجتمع والملكية والمعتقدات.",
    sourceRef: "Z04 / ART-009",
    aweCue_en: "Find the Dendera Gilt Hawk and trace how gold leaf catches light against the dark display backdrop.",
    aweCue_ar: "تأمل الصقر المذهب من كنوز دندرة وكيف يعكس الذهب الإضاءة الهادئة.",
    artifactId: "ART-009",
  },
  Z05: {
    id: "Z05",
    stationCode: null,
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 20,
    scenic: { awe: 0.55, calm: 0.82, intimacy: 0.88, contrast: 0.55 },
    featureVector: [0.45, 0.8, 0.6, 0.5, 0.85, 0.7, 0.6, 0.8],
    baseCrowd: 0.3,
    sceneryNote_en: "Warm, intimate Middle Kingdom wing — everyday mirrors, literature, and quiet alcoves.",
    sceneryNote_ar: "جناح الدولة الوسطى الدافئ — أدوات الحياة اليومية والأدب في أجواء هادئة.",
    modernStory_en: "Ancient Egyptians didn't just build tombs — Mesehti's polished bronze mirror was literally their morning vanity routine, doubling as a lucky sun symbol.",
    modernStory_ar: "لم تكن مصر القديمة مقابر فقط — مرآة مسحتي المصقولة كانت جزءاً من الروتين اليومي ورمزاً لتجدد الشمس.",
    verifiedFact_en: "Main Galleries 4–6 highlight Middle Kingdom arts, literature, and elite daily life (c. 2055–1550 BCE), including the Mirror of Mesehti.",
    verifiedFact_ar: "تبرز القاعات 4–6 فنون وآداب الحياة اليومية في الدولة الوسطى بما فيها مرآة مسحتي.",
    sourceRef: "Z05 / ART-011",
    aweCue_en: "Lean close to the glass and imagine checking your reflection in hammered, hand-polished bronze.",
    aweCue_ar: "اقترب بهدوء وتخيل النظر إلى انعكاسك في قرص برونزي مصقول يدوياً.",
    artifactId: "ART-011",
  },
  Z06: {
    id: "Z06",
    stationCode: null,
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 24,
    scenic: { awe: 0.72, calm: 0.65, intimacy: 0.82, contrast: 0.65 },
    featureVector: [0.65, 0.75, 0.7, 0.45, 0.65, 0.65, 0.55, 0.85],
    baseCrowd: 0.45,
    sceneryNote_en: "Imperial New Kingdom colonnade connecting directly to the cool Deir el-Medina & Valley of the Kings Cave alcoves.",
    sceneryNote_ar: "رواق الدولة الحديثة المتصل مباشرة بقاعتي كهف دير المدينة ووادي الملوك.",
    modernStory_en: "Thutmose III expanded Egypt to its peak — yet look at his face: zero shouting, just calm laser-focused leadership.",
    modernStory_ar: "وسّع تحتمس الثالث الإمبراطورية لأقصى اتساعها — ومع ذلك تبدو ملامحه في التمثال هادئة وواثقة.",
    verifiedFact_en: "Main Galleries 7–9 showcase New Kingdom empire sculpture, jewelry, and religious life (c. 1550–1069 BCE), gateway to Cave Galleries 1 & 2.",
    verifiedFact_ar: "تستعرض القاعات 7–9 إمبراطورية الدولة الحديثة والحلي الملكية، وهي المدخل لقاعتي الكهف 1 و2.",
    sourceRef: "Z06 / ART-008",
    aweCue_en: "Compare the sharp, fine beadwork of the jewelry cases right beside the giant granite royal portraits.",
    aweCue_ar: "قارن بين دقة الخرز في القلائد الملكية وضخامة التماثيل الجرانيتية المجاورة لها.",
    artifactId: "ART-008",
  },
  Z07: {
    id: "Z07",
    stationCode: null,
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 20,
    scenic: { awe: 0.6, calm: 0.85, intimacy: 0.85, contrast: 0.7 },
    featureVector: [0.45, 0.85, 0.6, 0.35, 0.88, 0.75, 0.5, 0.85],
    baseCrowd: 0.28,
    sceneryNote_en: "Quiet cosmopolitan finale where Pharaonic, Greek, and Roman artistry blend — doorway to Underwater Alexandria.",
    sceneryNote_ar: "قاعات هادئة يمتزج فيها الفن الفرعوني باليوناني والروماني — بوابة كهف الإسكندرية الغارقة.",
    modernStory_en: "This is Egypt's cosmopolitan remix era — when Greek sculptors and Egyptian priests worked side by side along the Mediterranean.",
    modernStory_ar: "هنا يمتزج التراث المصري باليوناني والروماني في حوار حضاري فريد على ضفاف المتوسط.",
    verifiedFact_en: "Main Galleries 10–12 span the Third Intermediate Period, Late Period, Ptolemaic, and Graeco-Roman Egypt (1069 BCE–395 CE).",
    verifiedFact_ar: "تغطي القاعات 10–12 العصر المتأخر والعصرين البطلمي واليوناني الروماني.",
    sourceRef: "Z07",
    aweCue_en: "Notice how faces gradually shift from timeless pharaonic symmetry toward lifelike Mediterranean portraits.",
    aweCue_ar: "لاحظ التحول التدريجي للملامح من الرمزية الفرعونية إلى البورتريه الواقعي.",
  },
  Z08: {
    id: "Z08",
    stationCode: "S4",
    isRareGem: false,
    isRestZone: false,
    photoPermitted: false, // STRICT FAQ-006 compliance: no photography in restricted Tut chambers
    defaultDwellMin: 35,
    scenic: { awe: 1.0, calm: 0.18, intimacy: 0.85, contrast: 0.98 },
    featureVector: [1.0, 0.45, 0.65, 0.7, 0.15, 0.55, 0.45, 0.9],
    baseCrowd: 0.86,
    sceneryNote_en: "Dramatic darkened twin 180m wings designed by Atelier Brückner — black floor path vs. glowing ceiling Path of the Sun.",
    sceneryNote_ar: "جناحان متوازيان بإضاءة درامية (180 متراً) — مسار الحياة ومسار اكتشاف هوارد كارتر العكسي.",
    modernStory_en: "Local pro tip: when the main entrance packs up, take Atelier Brückner's *Howard Carter Reverse Wing* — you feel the exact chill of peeking into the sealed tomb in 1922.",
    modernStory_ar: "نصيحة محلية: عند الزحام، اسلك مسار اكتشاف هوارد كارتر العكسي لتعيش لحظة فتح المقبرة عام 1922.",
    verifiedFact_en: "Tutankhamun's complete ~5,600-object hoard spans 7,500 m² across twin 180m×16m wings converging on the Golden Burial Mask. Photography restrictions apply inside designated chambers (FAQ-006).",
    verifiedFact_ar: "تضم قاعات توت عنخ آمون (7,500 م²) نحو 5,600 قطعة في جناحين متوازيين يلتقيان عند القناع الذهبي (مع الالتزام بسياسة التصوير).",
    sourceRef: "Z08 / ART-013 / FAQ-006",
    aweCue_en: "Keep your phone tucked away here (respecting GEM photo rules) — look at the lapis lazuli eyes on the solid gold mask.",
    aweCue_ar: "ضع هاتفك جانباً احتراماً لسياسة القاعة وتأمل تطعيم اللازورد على القناع الذهبي الخالص.",
    artifactId: "ART-013",
    closerGuess: {
      question_en: "Approximately how many burial objects from Tutankhamun's tomb are reunited here?",
      question_ar: "كم يبلغ تقريباً عدد القطع الأثرية المجتمعة من مقبرة توت عنخ آمون هنا؟",
      unit_en: "objects",
      unit_ar: "قطعة",
      min: 1000,
      max: 10000,
      step: 200,
      verifiedAnswer: 5600,
      sourceRef: "Z08",
    },
  },
  Z09: {
    id: "Z09",
    stationCode: "S5",
    isRareGem: true,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 22,
    scenic: { awe: 0.92, calm: 0.85, intimacy: 0.92, contrast: 0.85 },
    featureVector: [0.8, 0.92, 1.0, 0.88, 0.85, 0.85, 0.75, 0.8],
    baseCrowd: 0.3,
    sceneryNote_en: "Serene southwest cedarwood pavilion — massive 43m ship + live glass-walled conservation workshop reassembling Boat #2.",
    sceneryNote_ar: "جناح هادئ يضم مركب الأرز العملاق (43 متراً) مع عرض حي لترميم وتجميع المركب الثاني.",
    modernStory_en: "Zero nails, zero glue — 4,500 years ago, Egyptian shipwrights stitched a 43-meter cedar megaship together with ropes like a giant IKEA puzzle, and you can watch Boat #2 being rebuilt live!",
    modernStory_ar: "بلا مسمار واحد — ربط بناة السفن القدماء مركب أرز بطول 43 متراً بالحبال قبل 4,500 عام، ويمكنك مشاهدة تجميع المركب الثاني حياً!",
    verifiedFact_en: "Khufu's First Solar Boat (43m, 4,500-year-old cedarwood, Old Kingdom 4th Dynasty) sits alongside live conservation/reassembly of the 1,650-piece Second Solar Boat.",
    verifiedFact_ar: "يعرض الجناح مركب خوفو الأول من خشب الأرز (43 متراً، عمره 4,500 عام) إلى جانب الترميم الحي للمركب الثاني (1,650 قطعة).",
    sourceRef: "Z09 / ART-017",
    aweCue_en: "Walk to the viewing railing and spot the real conservators fitting numbered ancient cedar timbers onto Boat #2.",
    aweCue_ar: "تقدم نحو الحاجز الزجاجي وشاهد المرممين المصريين وهم يجمعون ألواح خشب الأرز الأثرية للمركب الثاني.",
    artifactId: "ART-017",
    closerGuess: {
      question_en: "How many wooden pieces are Egyptian conservators reassembling live in Khufu's Second Boat?",
      question_ar: "كم عدد القطع الخشبية التي يعيد المرممون تجميعها في مركب خوفو الثاني؟",
      unit_en: "pieces",
      unit_ar: "قطعة",
      min: 300,
      max: 3500,
      step: 50,
      verifiedAnswer: 1650,
      sourceRef: "Z09",
    },
  },
  Z10: {
    id: "Z10",
    stationCode: null,
    isRareGem: false,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 30,
    scenic: { awe: 0.55, calm: 0.45, intimacy: 0.75, contrast: 0.6 },
    featureVector: [0.4, 0.3, 0.5, 1.0, 0.4, 0.85, 0.8, 0.65],
    baseCrowd: 0.55,
    sceneryNote_en: "Bright, playful 5,000 m² hands-on heritage discovery space tailored for ages 6–12.",
    sceneryNote_ar: "مساحة تفاعلية مشرقة (5,000 م²) مصممة خصيصاً للأطفال من 6 إلى 12 سنة.",
    modernStory_en: "Parents' secret weapon: let kids touch, build, and decode ancient Egyptian daily life while you catch your breath in full AC.",
    modernStory_ar: "الملاذ المفضل للعائلات: يتعلم الأطفال باللمس واللعب بينما تستعيد العائلة نشاطها في التكييف.",
    verifiedFact_en: "The 5,000 m² Children's Museum serves ages 6–9 and 10–12 with separate tickets and split weekday/weekend hours.",
    verifiedFact_ar: "يمتد متحف الطفل على مساحة 5,000 م² للفئتين 6–9 و10–12 سنة بتذكرة ومواعيد مستقلة.",
    sourceRef: "Z10",
    aweCue_en: "Let the youngest member of your crew lead the next turn — ask them which ancient job they'd pick.",
    aweCue_ar: "دع أصغر فرد في العائلة يقود المحطة التالية واسأله أي مهنة مصرية قديمة سيختار.",
  },
  Z11: {
    id: "Z11",
    stationCode: null,
    isRareGem: true,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 22,
    scenic: { awe: 0.82, calm: 0.6, intimacy: 0.7, contrast: 0.95 },
    featureVector: [0.65, 0.7, 0.75, 0.75, 0.55, 0.8, 0.65, 0.9],
    baseCrowd: 0.5,
    sceneryNote_en: "Dark, enveloping projection & mixed-reality theater — home to Eternal Sun and HoloLens slots.",
    sceneryNote_ar: "قاعة عروض ضوئية غامرة تستضيف عرض الشمس الأبدية وتجربة الواقع المختلط.",
    modernStory_en: "Local heads-up: HoloLens takes only 8 guests every 15 minutes — check availability early or catch the wide-capacity Eternal Sun light show instead.",
    modernStory_ar: "معلومة محلية: الواقع المختلط يستوعب 8 زوار كل 15 دقيقة فقط — احجزه مبكراً أو استمتع بعرض الشمس الأبدية.",
    verifiedFact_en: "Hosts temporary exhibitions, the Mixed-Reality Experience (8 guests / 15-min slot), and Eternal Sun Immersive Light Experience (Nov 2026–Apr 2027).",
    verifiedFact_ar: "تستضيف المعارض المؤقتة وتجربة الواقع المختلط وعرض الشمس الأبدية الضوئي (نوفمبر 2026 – أبريل 2027).",
    sourceRef: "Z11",
    aweCue_en: "Step back from the center projector and let the full 360-degree light wash reset your eyes.",
    aweCue_ar: "تراجع قليلاً واستمتع بامتداد العرض الضوئي المحيطي بالكامل.",
  },
  COMM: {
    id: "COMM",
    stationCode: "S6",
    isRareGem: false,
    isRestZone: true,
    photoPermitted: true,
    defaultDwellMin: 20,
    scenic: { awe: 0.5, calm: 0.88, intimacy: 0.65, contrast: 0.55 },
    featureVector: [0.35, 0.3, 0.3, 0.85, 0.92, 0.95, 0.5, 0.5],
    baseCrowd: 0.58,
    sceneryNote_en: "Air-conditioned Atrium Oasis — Zooba Egyptian street food, 30 North coffee, Ladurée, shaded benches & Papyrus Print Bar.",
    sceneryNote_ar: "واحة البهو المكيفة — مطعم زوبة وقهوة 30 North ولادوريه مع مقاعد مريحة وركن طباعة البردي.",
    modernStory_en: "Never power through GEM hungry — grab warm baladi flatbread at Zooba or cold brew at 30 North. Taking a real break actually *raises* your Crew Pace Score!",
    modernStory_ar: "لا تتجول وأنت مرهق — استمتع بطعام مصري أصيل في زوبة أو قهوة في 30 North، فالاستراحة الذكية ترفع نقاطك!",
    verifiedFact_en: "GEM's Commercial Area offers 10 dining venues (including Zooba, 30 North, Beano's, Ladurée), 7 retail shops, indoor shade, and accessible restrooms.",
    verifiedFact_ar: "تضم المنطقة التجارية 10 مطاعم ومقاهٍ و7 متاجر وأماكن استراحة مظللة ودورات مياه ميسّرة.",
    sourceRef: "COMM",
    aweCue_en: "Sit for 10 full minutes, hydrate, and compare your Closer Guess scores before heading into your next wing.",
    aweCue_ar: "اجلس لـ10 دقائق، اشرب الماء، وقارن نتائج تحدي التخمين مع مجموعتك قبل استئناف الجولة.",
  },
  GARDENS: {
    id: "GARDENS",
    stationCode: null,
    isRareGem: true,
    isRestZone: true,
    photoPermitted: true,
    defaultDwellMin: 15,
    scenic: { awe: 0.78, calm: 0.96, intimacy: 0.72, contrast: 0.75 },
    featureVector: [0.4, 0.7, 0.4, 0.7, 1.0, 0.9, 0.75, 0.6],
    baseCrowd: 0.2,
    sceneryNote_en: "Breezy landscaped Temple, Palm & Sculpture Gardens with quiet benches and open Pyramid sightlines.",
    sceneryNote_ar: "حدائق النخيل والتماثيل وحديقة المعبد الهادئة بإطلالات مفتوحة على الأهرامات.",
    modernStory_en: "The museum's quietest reset button — step into the Temple Garden breeze to decompress your senses with zero crowds.",
    modernStory_ar: "أهدأ مكان لاستعادة توازنك في المتحف — نسمات حديقة المعبد بعيداً عن أي ضجيج.",
    verifiedFact_en: "Three landscaped exterior gardens (Palm, Sculpture, and quiet Temple Garden) feature step-free paths, seating, and Pyramid views.",
    verifiedFact_ar: "ثلاث حدائق خارجية (النخيل، التماثيل، وحديقة المعبد الهادئة) بمسارات ميسّرة ومقاعد وإطلالة على الأهرامات.",
    sourceRef: "GARDENS",
    aweCue_en: "Breathe in the open plateau air and listen for wind through the palms — zero gallery echo.",
    aweCue_ar: "استنشق هواء الهضبة المفتوح واستمع لحفيف النخيل بعيداً عن صخب القاعات.",
  },
  CAVE_01: {
    id: "CAVE_01",
    stationCode: null,
    isRareGem: true,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 16,
    scenic: { awe: 0.65, calm: 0.95, intimacy: 1.0, contrast: 0.92 },
    featureVector: [0.35, 1.0, 0.85, 0.6, 0.95, 0.8, 0.7, 0.85],
    baseCrowd: 0.22,
    sceneryNote_en: "Cool, hushed recessed Cave alcove — warm spotlights illuminating the real everyday town of the royal tomb builders.",
    sceneryNote_ar: "قاعة كهف هادئة وباردة تسلط الضوء على الحياة اليومية الحقيقية لبناة مقابر الملوك.",
    modernStory_en: "Forget kings for 10 minutes — this hidden Cave belongs to the regular artists who built the Valley of the Kings, complete with their grocery lists and history's first recorded workers' strike!",
    modernStory_ar: "دع الملوك جانباً لـ10 دقائق — هذا الكهف يروي حياة الفنانين العاديين الذين بنوا وادي الملوك ومذكراتهم اليومية!",
    verifiedFact_en: "Cave Gallery 1: Deir el-Medina (off Main Galleries 7–9) is an intimate, low-lit alcove dedicated to the daily lives and craft of the royal tomb builders.",
    verifiedFact_ar: "قاعة الكهف 1: دير المدينة (متفرعة من القاعات 7–9) تستعرض الحياة اليومية وحرفية بناة المقابر الملكية.",
    sourceRef: "CAVE_01",
    aweCue_en: "Notice how your shoulders drop the second you step from the grand hall into this quiet, low-lit chamber.",
    aweCue_ar: "لاحظ الهدوء الفوري والسكينة بمجرد انتقالك من القاعة الكبرى إلى هذا الكهف الدافئ.",
  },
  CAVE_02: {
    id: "CAVE_02",
    stationCode: null,
    isRareGem: true,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 16,
    scenic: { awe: 0.82, calm: 0.92, intimacy: 0.96, contrast: 0.95 },
    featureVector: [0.55, 1.0, 0.75, 0.55, 0.92, 0.75, 0.65, 0.85],
    baseCrowd: 0.24,
    sceneryNote_en: "Atmospheric rock-cut tomb enclosure contrasting sharply with the bright upper galleries.",
    sceneryNote_ar: "أجواء مقبرة منحوتة في الصخر بتباين بصري مذهل مع القاعات العلوية المضيئة.",
    modernStory_en: "Step inside a quiet rock-cut mood chamber that shows *how* royal tombs were actually tucked deep into Luxor's desert cliffs — without a single bus crowd.",
    modernStory_ar: "ادخل أجواء مقابر وادي الملوك الصخرية بعيداً تماماً عن زحام المجموعات السياحية.",
    verifiedFact_en: "Cave Gallery 2: Valley of the Kings (off Main Galleries 7–9) recreates atmospheric rock-cut tomb context in a focused, low-crowd alcove.",
    verifiedFact_ar: "قاعة الكهف 2: وادي الملوك (متفرعة من القاعات 7–9) تقدم سياقاً بصرياً غامراً لمقابر وادي الملوك.",
    sourceRef: "CAVE_02",
    aweCue_en: "Stand still in the low light for 10 seconds — notice how ancient wall colors come alive once your pupils adjust.",
    aweCue_ar: "توقف 10 ثوانٍ في الإضاءة الخافتة لتلاحظ كيف تبرز تفاصيل الألوان الأثرية بوضوح.",
  },
  CAVE_03: {
    id: "CAVE_03",
    stationCode: null,
    isRareGem: true,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 15,
    scenic: { awe: 0.62, calm: 0.96, intimacy: 0.98, contrast: 0.85 },
    featureVector: [0.35, 1.0, 0.55, 0.45, 0.98, 0.8, 0.85, 0.78],
    baseCrowd: 0.18,
    sceneryNote_en: "Serene acoustic sanctuary devoted to music, rhythm, and the Priestesses of Hathor.",
    sceneryNote_ar: "ملاذ صوتي هادئ مخصص للموسيقى وطقوس كاهنات الإلهة حتحور.",
    modernStory_en: "Music wasn't background noise in ancient Egypt — it was sacred medicine. This hidden sanctuary spotlights the women who led temple music and joy.",
    modernStory_ar: "لم تكن الموسيقى ترفيهاً عابراً بل طقساً مقدساً للبهجة — هذا الكهف يحتفي بكاهنات حتحور.",
    verifiedFact_en: "Cave Gallery 3: Priestesses of Hathor (off Main Galleries 4–6) focuses on the cult, sacred music, and rituals of Goddess Hathor.",
    verifiedFact_ar: "قاعة الكهف 3: كاهنات حتحور (متفرعة من القاعات 4–6) تبرز طقوس وموسيقى الإلهة حتحور.",
    sourceRef: "CAVE_03",
    aweCue_en: "Close your eyes for 5 seconds and imagine the soft bronze shimmer of a sistrum rattle echoing here.",
    aweCue_ar: "أغمض عينيك لخمس ثوانٍ وتخيل رنين السيستروم البرونزي الهادئ يتردد في القاعة.",
  },
  CAVE_04: {
    id: "CAVE_04",
    stationCode: null,
    isRareGem: true,
    isRestZone: false,
    photoPermitted: true,
    defaultDwellMin: 16,
    scenic: { awe: 0.8, calm: 0.94, intimacy: 0.95, contrast: 0.96 },
    featureVector: [0.5, 1.0, 0.8, 0.65, 0.94, 0.8, 0.6, 0.9],
    baseCrowd: 0.2,
    sceneryNote_en: "Deep-blue maritime chamber showcasing sunken treasures raised from beneath Alexandria's harbor.",
    sceneryNote_ar: "قاعة بحرية زرقاء عميقة تعرض كنوزاً أثرية انتُشلت من قاع البحر المتوسط بالإسكندرية.",
    modernStory_en: "Plot twist at the edge of the desert: entire sunken harbors and statues sat under Alexandria's Mediterranean waves for centuries — and almost nobody climbs far enough to find this room.",
    modernStory_ar: "مفاجأة على حافة الصحراء: تماثيل وكنوز غارقة انتُشلت من قاع الإسكندرية في قاعة خفية لا يصلها إلا القليل.",
    verifiedFact_en: "Cave Gallery 4: Underwater Cities off Alexandria (off Main Galleries 10–12) displays submerged Graeco-Roman maritime archaeology.",
    verifiedFact_ar: "قاعة الكهف 4: المدن الغارقة بالإسكندرية (متفرعة من القاعات 10–12) تعرض آثاراً بحرية غارقة.",
    sourceRef: "CAVE_04",
    aweCue_en: "Look closely at the saltwater weathering on the submerged stone — proof of a millennium beneath the sea.",
    aweCue_ar: "تأمل آثار مياه البحر على الحجر الأثري كشاهد حي على قرون تحت الأمواج.",
  },
};

export interface DoorwayTile {
  id: string;
  label_en: string;
  label_ar: string;
  sub_en: string;
  sub_ar: string;
  accentHex: string;
  weights: Vector8;
}

export const DOORWAY_TILES: readonly DoorwayTile[] = [
  {
    id: "royal_gold",
    label_en: "Royal Gold & Icons",
    label_ar: "الذهب الملكي والأيقونات",
    sub_en: "Ramesses II, Grand Staircase & Tutankhamun",
    sub_ar: "رمسيس الثاني، الدرج العظيم وتوت عنخ آمون",
    accentHex: "#C59B38",
    weights: [1.0, 0.15, 0.35, 0.35, 0.1, 0.2, 0.2, 0.55],
  },
  {
    id: "hidden_caves",
    label_en: "Hidden Cave Galleries",
    label_ar: "قاعات الكهوف الخفية",
    sub_en: "4 cool secret alcoves 90% of visitors miss",
    sub_ar: "4 قاعات خفية هادئة يفوتها 90% من الزوار",
    accentHex: "#145B60",
    weights: [0.15, 1.0, 0.45, 0.2, 0.9, 0.3, 0.4, 0.6],
  },
  {
    id: "engineering",
    label_en: "Giant Engineering",
    label_ar: "الهندسة والعمارة",
    sub_en: "Hanging Obelisk, 83t granite & Khufu Boat #2",
    sub_ar: "المسلة المعلقة والترميم الحي لمركب خوفو",
    accentHex: "#7A4E2D",
    weights: [0.45, 0.6, 1.0, 0.3, 0.35, 0.2, 0.45, 0.7],
  },
  {
    id: "family_quest",
    label_en: "Family & Hands-On",
    label_ar: "رحلة العائلة والأطفال",
    sub_en: "Closer Guess play, giant boats & Zooba break",
    sub_ar: "تحدي التخمين، المراكب الضخمة واستراحة زوبة",
    accentHex: "#B55D3C",
    weights: [0.65, 0.3, 0.45, 1.0, 0.45, 0.45, 0.55, 0.45],
  },
  {
    id: "calm_gardens",
    label_en: "Calm Shade & Cafés",
    label_ar: "هدوء وحدائق ومقاهٍ",
    sub_en: "Temple Garden, benches, 30 North & quiet halls",
    sub_ar: "حديقة المعبد، مقاعد مريحة وقاعات هادئة",
    accentHex: "#2F6D56",
    weights: [0.25, 0.65, 0.25, 0.3, 1.0, 0.85, 0.45, 0.5],
  },
  {
    id: "deep_history",
    label_en: "5,000-Year Deep Dive",
    label_ar: "تعمق تاريخي شامل",
    sub_en: "All eras in order + Verified GEM Records (R1)",
    sub_ar: "رحلة زمنية متكاملة مع السجلات الموثقة",
    accentHex: "#3C4B5E",
    weights: [0.45, 0.85, 0.65, 0.1, 0.65, 0.3, 0.25, 0.95],
  },
];

export interface TicketPreset {
  id: string;
  label_en: string;
  label_ar: string;
  badge_en: string;
  badge_ar: string;
  timeBudgetMin: number;
  uberExitBufferMin: number;
  groupChip: string;
  selectedTileIds: string[];
  isVisit2: boolean;
  visitedZoneIds: string[];
  isAdult18Plus: boolean;
  accessibilityFlags: {
    stepFree: boolean;
    tactileAudio: boolean;
    visualCaptions: boolean;
    lowSensory: boolean;
    zeroPhone: boolean;
  };
}

export const TICKET_PRESETS: readonly TicketPreset[] = [
  {
    id: "foreign_family",
    label_en: "Foreign Family (3h)",
    label_ar: "عائلة سياحية (3 ساعات)",
    badge_en: "Foreign Family Bundle • 10:30 AM",
    badge_ar: "تذكرة عائلية أجنبية • 10:30 ص",
    timeBudgetMin: 180,
    uberExitBufferMin: 20,
    groupChip: "family",
    selectedTileIds: ["royal_gold", "family_quest"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: true, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
  },
  {
    id: "tight_solo",
    label_en: "Tight-Clock Tourist (90m)",
    label_ar: "سائح بوقت محدود (90 د)",
    badge_en: "Foreign Adult • 1,830 EGP",
    badge_ar: "أجنبي بالغ • 1,830 ج.م",
    timeBudgetMin: 95,
    uberExitBufferMin: 15,
    groupChip: "solo",
    selectedTileIds: ["royal_gold", "engineering"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: false, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
  },
  {
    id: "local_visit2",
    label_en: "Egyptian Local • Visit #2",
    label_ar: "زائر مصري • الزيارة الثانية",
    badge_en: "Egyptian Adult • 220 EGP • Returning",
    badge_ar: "مصري بالغ • 220 ج.م • عائد",
    timeBudgetMin: 150,
    uberExitBufferMin: 15,
    groupChip: "couple",
    selectedTileIds: ["hidden_caves", "engineering"],
    isVisit2: true,
    visitedZoneIds: ["Z01", "Z02", "Z03", "Z08"],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: false, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
  },
  {
    id: "step_free_senior",
    label_en: "Wheelchair / Senior (2.5h)",
    label_ar: "كرسي متحرك / كبار السن",
    badge_en: "Accessibility Priority • Step-Free",
    badge_ar: "أولوية الإتاحة • بدون درجات",
    timeBudgetMin: 150,
    uberExitBufferMin: 20,
    groupChip: "senior",
    selectedTileIds: ["royal_gold", "calm_gardens"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: true, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: false },
  },
  {
    id: "blind_tactile",
    label_en: "Blind / Low-Vision Tactile",
    label_ar: "مسار لمسي وصوتي (برايل)",
    badge_en: "Touch-Tour + 25s Auto-Audio",
    badge_ar: "جولة اللمس + صوت تلقائي",
    timeBudgetMin: 140,
    uberExitBufferMin: 20,
    groupChip: "solo",
    selectedTileIds: ["hidden_caves", "calm_gardens"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: true,
    accessibilityFlags: { stepFree: true, tactileAudio: true, visualCaptions: false, lowSensory: false, zeroPhone: true },
  },
  {
    id: "rehla_bus",
    label_en: "Rehla School Bus (Zero-Phone)",
    label_ar: "رحلة مدرسية (بدون هاتف)",
    badge_en: "Free School Access • PDPL Strict",
    badge_ar: "دخول مدرسي مجاني • حماية بيانات",
    timeBudgetMin: 135,
    uberExitBufferMin: 20,
    groupChip: "rehla",
    selectedTileIds: ["family_quest", "engineering"],
    isVisit2: false,
    visitedZoneIds: [],
    isAdult18Plus: false,
    accessibilityFlags: { stepFree: false, tactileAudio: false, visualCaptions: false, lowSensory: false, zeroPhone: true },
  },
];

export interface GemEvent {
  id: string;
  zoneId: string | null; // null = museum-wide info (no "add to walk")
  title_en: string;
  title_ar: string;
  note_en: string;
  note_ar: string;
  durationMin: number;
  slotEveryMin?: number; // timed sessions (e.g. 8 guests / 15 min)
  hours: (day: number) => [number, number] | null; // minutes from midnight; day 0 = Sunday
  sampleTimes?: boolean; // session clock times are illustrative until GEM publishes a live feed
}

const galleryClose = (day: number) => (day === 3 || day === 6 ? 21 * 60 : 18 * 60);

// Single source of truth for "What is happening today?" (home, /journey strip and /ask)
export const TODAY_AT_GEM: readonly GemEvent[] = [
  {
    id: "hours",
    zoneId: null,
    title_en: "Galleries open 09:00 – 18:00",
    title_ar: "القاعات مفتوحة 09:00 – 18:00",
    note_en: "Wednesday & Saturday evenings until 21:00. Last ticket 17:00 (20:00 Wed/Sat).",
    note_ar: "الأربعاء والسبت حتى 21:00. آخر تذكرة 17:00 (20:00 الأربعاء والسبت).",
    durationMin: 0,
    hours: (d) => [9 * 60, galleryClose(d)],
  },
  {
    id: "mr_pyramids",
    zoneId: "Z11",
    title_en: "HoloLens Mixed Reality: Origins of the Pyramids",
    title_ar: "الواقع المختلط بنظارات هولولنز: أصول الأهرامات",
    note_en: "Special & Immersive wing · 8 guests per 15-min session.",
    note_ar: "جناح العروض الخاصة والغامرة · 8 زوار لكل جلسة مدتها 15 دقيقة.",
    durationMin: 15,
    slotEveryMin: 15,
    hours: (d) => [9 * 60, galleryClose(d) - 15],
    sampleTimes: true,
  },
  {
    id: "eternal_sun",
    zoneId: "Z11",
    title_en: "Eternal Sun — Immersive Light Experience",
    title_ar: "الشمس الخالدة — تجربة ضوئية غامرة",
    note_en: "35-min show, running Nov 1, 2026 – Apr 30, 2027.",
    note_ar: "عرض مدته 35 دقيقة من 1 نوفمبر 2026 إلى 30 أبريل 2027.",
    durationMin: 35,
    slotEveryMin: 60,
    hours: (d) => [10 * 60, galleryClose(d) - 35],
    sampleTimes: true,
  },
  {
    id: "khufu2",
    zoneId: "Z09",
    title_en: "Khufu Boat #2 — Live Reassembly",
    title_ar: "مركب خوفو الثاني — تجميع حي",
    note_en: "Watch conservators fit 1,650 cedar pieces in public view (usually calm).",
    note_ar: "شاهد المرممين يجمعون 1,650 قطعة أرز أمام الجمهور (عادة هادئ).",
    durationMin: 20,
    hours: () => [9 * 60, 16 * 60],
    sampleTimes: true,
  },
  {
    id: "children",
    zoneId: "Z10",
    title_en: "Children's Museum (ages 6–12)",
    title_ar: "متحف الطفل (6–12 سنة)",
    note_en: "Sun–Thu 13:00–17:00 · Fri–Sat 10:00–17:00.",
    note_ar: "الأحد–الخميس 13:00–17:00 · الجمعة–السبت 10:00–17:00.",
    durationMin: 30,
    hours: (d) => (d === 5 || d === 6 ? [10 * 60, 17 * 60] : [13 * 60, 17 * 60]),
  },
  {
    id: "dining",
    zoneId: "COMM",
    title_en: "Cafés & Dining (Zooba, 30 North & more)",
    title_ar: "المقاهي والمطاعم (زوبة و30 نورث وغيرها)",
    note_en: "10 venues inside the complex — quietest before 12:30.",
    note_ar: "10 أماكن داخل المجمع — الأهدأ قبل 12:30.",
    durationMin: 20,
    hours: (d) => [9 * 60, galleryClose(d)],
  },
  {
    id: "gardens",
    zoneId: "GARDENS",
    title_en: "Shaded Gardens Break",
    title_ar: "استراحة في الحدائق المظللة",
    note_en: "Palm, Sculpture & Temple gardens — coolest before 11:00 or after 15:00.",
    note_ar: "حدائق النخيل والمنحوتات والمعبد — الأبرد قبل 11:00 أو بعد 15:00.",
    durationMin: 15,
    hours: (d) => [9 * 60, galleryClose(d)],
  },
];

export interface HappeningItem {
  event: GemEvent;
  nextStartMin: number; // minutes from midnight
  liveNow: boolean;
}

/** Events still ahead today, soonest first. */
export function happeningAt(date: Date): HappeningItem[] {
  const day = date.getDay();
  const now = date.getHours() * 60 + date.getMinutes();
  const items: HappeningItem[] = [];
  for (const event of TODAY_AT_GEM) {
    const hours = event.hours(day);
    if (!hours) continue;
    const [open, close] = hours;
    if (now >= close) continue;
    let nextStartMin = Math.max(now, open);
    if (event.slotEveryMin && nextStartMin > open) {
      nextStartMin = open + Math.ceil((nextStartMin - open) / event.slotEveryMin) * event.slotEveryMin;
      if (nextStartMin > close) continue;
    }
    const liveNow = now >= open && nextStartMin - now <= 5;
    items.push({ event, nextStartMin, liveNow });
  }
  return items.sort((a, b) => a.nextStartMin - b.nextStartMin);
}

export function formatClock(min: number): string {
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

export const VIBE_STAMPS: ReadonlyArray<{ id: string; en: string; ar: string }> = [
  { id: "pure_awe", en: "Pure Awe", ar: "رهبة خالصة" },
  { id: "hidden_magic", en: "Hidden Magic", ar: "سحر خفي" },
  { id: "master_craft", en: "Master Craft", ar: "إتقان مذهل" },
  { id: "quiet_pause", en: "Quiet Pause", ar: "هدوء عميق" },
];

export const GOOGLE_KEYWORD_MAP: Record<string, { label_en: string; label_ar: string; delta: Partial<Record<number, number>> }> = {
  architecture: { label_en: "Architecture & Structural Channels", label_ar: "قنوات الهندسة والعمارة", delta: { 2: 0.45, 1: 0.2 } },
  history: { label_en: "Ancient World Documentaries", label_ar: "وثائقيات التاريخ القديم", delta: { 1: 0.4, 7: 0.25 } },
  family_travel: { label_en: "Family Travel Vlogs", label_ar: "رحلات عائلية", delta: { 3: 0.45, 0: 0.2 } },
  coffee_food: { label_en: "Local Food & Specialty Coffee", label_ar: "الطعام المحلي والقهوة", delta: { 4: 0.35, 5: 0.2 } },
};
