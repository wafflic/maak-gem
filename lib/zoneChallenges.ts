/**
 * BARDY — 18 Unique, Fact-Verified Bilingual (EN/AR) GEM Zone Challenges.
 *
 * Strictly grounded in:
 * - data/gem/artifacts.json
 * - data/gem/zones_and_galleries.json
 * - data/gem/faqs_and_quizzes.json
 * - data/gem/museum_overview.json
 *
 * Coverage: All 18 GEM zones (`GATE2`, `Z01`–`Z11`, `COMM`, `GARDENS`, `CAVE_01`–`CAVE_04`).
 * Zero duplicate questions. Zero generic fallback repeats.
 */

export interface ChallengeOption {
  labelEn: string;
  labelAr: string;
  accuracy: number;
}

export interface ArtifactChallenge {
  zoneId: string;
  questionEn: string;
  questionAr: string;
  options: readonly [ChallengeOption, ChallengeOption, ChallengeOption];
  revealEn: string;
  revealAr: string;
  sourceRef: string;
}

export const ALL_GEM_ZONE_IDS = [
  "GATE2",
  "Z01",
  "Z02",
  "Z03",
  "Z04",
  "Z05",
  "Z06",
  "Z07",
  "Z08",
  "Z09",
  "Z10",
  "Z11",
  "COMM",
  "GARDENS",
  "CAVE_01",
  "CAVE_02",
  "CAVE_03",
  "CAVE_04",
] as const;

export type GemZoneId = (typeof ALL_GEM_ZONE_IDS)[number];

export const ZONE_CHALLENGES: Record<GemZoneId, ArtifactChallenge> = {
  GATE2: {
    zoneId: "GATE2",
    questionEn:
      "Gate 2 is GEM's main visitor arrival & Uber drop-off. How are standard tickets paid at the ticket office?",
    questionAr:
      "بوابة 2 هي المدخل الرئيسي للزوار وتنزيل أوبر. كيف يتم سداد ثمن التذاكر في شباك المتحف؟",
    options: [
      {
        labelEn: "Cashless only (card or tickets.gem.eg)",
        labelAr: "بدون نقد (بطاقة بنكية أو tickets.gem.eg)",
        accuracy: 100,
      },
      {
        labelEn: "Combined Giza Pyramids paper pass",
        labelAr: "بتذكرة ورقية مجمعة مع الأهرامات",
        accuracy: 40,
      },
      {
        labelEn: "Cash in Egyptian pounds only",
        labelAr: "نقداً بالجنيه المصري فقط",
        accuracy: 25,
      },
    ],
    revealEn:
      "GEM's ticket office is 100% cashless (card or online at tickets.gem.eg), tickets are single-entry, and the Giza Pyramids require a separate ticket.",
    revealAr:
      "شباك تذاكر المتحف لا يقبل النقد (الدفع بالبطاقة أو عبر tickets.gem.eg)، التذكرة لدخول واحد، والأهرامات لها تذكرة منفصلة.",
    sourceRef: "FAQ-005 / FAQ-002 / GATE2",
  },

  Z01: {
    zoneId: "Z01",
    questionEn:
      "Step underneath the 3,500-year-old Hanging Obelisk of Ramesses II: what hidden detail is carved on its base?",
    questionAr:
      "قف أسفل المسلة المعلقة لرمسيس الثاني (عمرها 3,500 عام): ما التفصيلة المخفية المنحوتة على قاعدتها؟",
    options: [
      {
        labelEn: "A golden solar boat relief",
        labelAr: "نقش لمركب شمس ذهبي",
        accuracy: 35,
      },
      {
        labelEn: "Ramesses II's royal cartouche",
        labelAr: "الخرطوش الملكي لرمسيس الثاني",
        accuracy: 100,
      },
      {
        labelEn: "A Greek dedication inscription",
        labelAr: "نقش إهداء يوناني",
        accuracy: 20,
      },
    ],
    revealEn:
      "King Ramesses II's royal cartouche sat hidden underneath this granite obelisk for over three millennia until GEM engineered the world's first hanging obelisk.",
    revealAr:
      "الخرطوش الملكي للملك رمسيس الثاني ظل مخفياً أسفل قاعدة المسلة لأكثر من ثلاثة آلاف عام حتى عُلّقت هندسياً في المتحف المصري الكبير.",
    sourceRef: "ART-001 / QZ-01",
  },

  Z02: {
    zoneId: "Z02",
    questionEn:
      "Welcoming every visitor inside the shaded Grand Hall, how tall and heavy is the Colossal Statue of Ramesses II?",
    questionAr:
      "في قلب البهو العظيم، كم يبلغ ارتفاع ووزن التمثال الضخم للملك رمسيس الثاني؟",
    options: [
      {
        labelEn: "8 meters tall, 40 tons",
        labelAr: "ارتفاع 8 أمتار ووزن 40 طناً",
        accuracy: 45,
      },
      {
        labelEn: "25 meters tall, 200 tons",
        labelAr: "ارتفاع 25 متراً ووزن 200 طن",
        accuracy: 30,
      },
      {
        labelEn: "12 meters tall, 83 tons",
        labelAr: "ارتفاع 12 متراً ووزن 83 طناً",
        accuracy: 100,
      },
    ],
    revealEn:
      "Standing 12 meters tall and weighing 83 tons of solid red granite, the colossus of Ramesses II anchors GEM's shaded Grand Atrium.",
    revealAr:
      "يرتفع التمثال 12 متراً ويزن 83 طناً من الجرانيت الأحمر، ويستقبل جميع الزوار في قلب البهو العظيم.",
    sourceRef: "ART-002 / QZ-02",
  },

  Z03: {
    zoneId: "Z03",
    questionEn:
      "Rising 6 storeys toward the panoramic Giza Pyramids window, how many themes organize the Grand Staircase?",
    questionAr:
      "يمتد الدرج العظيم على 6 طوابق نحو إطلالة الأهرامات؛ كم محوراً موضوعياً ينظم معروضاته؟",
    options: [
      {
        labelEn: "4 themes (Royal Image to Eternity)",
        labelAr: "4 محاور (من الصورة الملكية للأبدية)",
        accuracy: 100,
      },
      {
        labelEn: "2 themes (Old & New Kingdom)",
        labelAr: "محوران (الدولة القديمة والحديثة)",
        accuracy: 40,
      },
      {
        labelEn: "12 themes (one per dynasty)",
        labelAr: "12 محوراً (محور لكل أسرة)",
        accuracy: 25,
      },
    ],
    revealEn:
      "4 themes—Royal Image, Divine Houses, Gods and Kings, and Journey to Eternity—with parallel voice-guided glass lifts and axes aligned to Khufu and Menkaure.",
    revealAr:
      "4 محاور: الصورة الملكية، دور الآلهة، الملوك والآلهة، والرحلة إلى الأبدية—مع مصاعد زجاجية موازية ومحاور تتماشى مع خوفو ومنكاورع.",
    sourceRef: "Z03 / QZ-03 / QZ-07",
  },

  Z04: {
    zoneId: "Z04",
    questionEn:
      "Main Galleries 1–3 open Egypt's story through the Old Kingdom. Which 3 themes structure all 12 Main Galleries?",
    questionAr:
      "تبدأ القاعات الرئيسية 1–3 من ما قبل التاريخ حتى الدولة القديمة. ما المحاور الثلاثة التي تنظم القاعات الـ12 كلها؟",
    options: [
      {
        labelEn: "War, Trade, and Astronomy",
        labelAr: "الحرب والتجارة والفلك",
        accuracy: 30,
      },
      {
        labelEn: "Society, Kingship, and Beliefs",
        labelAr: "المجتمع والملكية والمعتقدات",
        accuracy: 100,
      },
      {
        labelEn: "Pyramids, Temples, and Tombs",
        labelAr: "الأهرامات والمعابد والمقابر",
        accuracy: 45,
      },
    ],
    revealEn:
      "Every historical period across GEM's 12 Main Galleries is structured around Society, Kingship, and Beliefs—including the Dendera Gilt Hawk of Horus here.",
    revealAr:
      "تنتظم كل العصور في القاعات الرئيسية الـ12 عبر محاور المجتمع والملكية والمعتقدات، ومن أبرز قطعها هنا الصقر المذهب من كنوز دندرة.",
    sourceRef: "Z04 / QZ-06 / ART-009",
  },

  Z05: {
    zoneId: "Z05",
    questionEn:
      "In Main Galleries 4–6 (Middle Kingdom), the polished metal Mirror of Mesehti doubled as a grooming tool and a symbol of what?",
    questionAr:
      "في القاعات الرئيسية 4–6 (الدولة الوسطى)، لم تكن مرآة مسحتي المصقولة للزينة فقط، بل رمزت أيضاً إلى ماذا؟",
    options: [
      {
        labelEn: "The Nile flood calendar",
        labelAr: "تقويم فيضان النيل",
        accuracy: 35,
      },
      {
        labelEn: "Military victory shields",
        labelAr: "دروع النصر العسكري",
        accuracy: 20,
      },
      {
        labelEn: "The solar disk and rebirth",
        labelAr: "قرص الشمس والتجدد",
        accuracy: 100,
      },
    ],
    revealEn:
      "Polished Middle Kingdom metal disks like the Mirror of Mesehti (c. 2055–1550 BCE) served as elite grooming tools and solar symbols of rebirth.",
    revealAr:
      "جمعت مرايا الدولة الوسطى المصقولة مثل مرآة مسحتي بين تفاصيل الحياة اليومية والدلالات الرمزية المرتبطة بقرص الشمس والتجدد.",
    sourceRef: "Z05 / ART-011 / QZ-10",
  },

  Z06: {
    zoneId: "Z06",
    questionEn:
      "In Main Galleries 7–9 (New Kingdom), which 18th-Dynasty pharaoh portrayed here expanded Egypt's borders to their greatest extent?",
    questionAr:
      "في قاعات الدولة الحديثة (7–9)، أي ملك من الأسرة الثامنة عشرة هنا وسّع حدود الإمبراطورية المصرية لأقصى اتساعها؟",
    options: [
      {
        labelEn: "King Thutmose III",
        labelAr: "الملك تحتمس الثالث",
        accuracy: 100,
      },
      {
        labelEn: "King Khufu",
        labelAr: "الملك خوفو",
        accuracy: 35,
      },
      {
        labelEn: "King Narmer",
        labelAr: "الملك نعرمر",
        accuracy: 25,
      },
    ],
    revealEn:
      "Thutmose III expanded Egypt's empire to its widest borders—captured here with his calm, confident expression alongside Amenhotep II and intricate New Kingdom jewelry.",
    revealAr:
      "وسّع تحتمس الثالث حدود الإمبراطورية المصرية لأقصى اتساعها، ويظهر تمثاله هنا بملامح هادئة واثقة بجوار تمثال أمنحتب الثاني والحلي الملكية.",
    sourceRef: "Z06 / ART-008 / ART-012",
  },

  Z07: {
    zoneId: "Z07",
    questionEn:
      "Main Galleries 10–12 close the chronological sweep through 395 CE. Which two Mediterranean eras blend with Pharaonic Egypt here?",
    questionAr:
      "تختتم القاعات 10–12 الرحلة التاريخية حتى عام 395م. أي عصرين متوسطيين يمتزجان بالتراث الفرعوني هنا؟",
    options: [
      {
        labelEn: "Bronze Age & Minoan Crete",
        labelAr: "العصر البرونزي وكريت المينوية",
        accuracy: 35,
      },
      {
        labelEn: "Ptolemaic & Graeco-Roman",
        labelAr: "العصران البطلمي واليوناني الروماني",
        accuracy: 100,
      },
      {
        labelEn: "Ottoman & Renaissance",
        labelAr: "العثماني وعصر النهضة",
        accuracy: 20,
      },
    ],
    revealEn:
      "Galleries 10–12 cover the Third Intermediate, Late, Ptolemaic, and Graeco-Roman eras (1069 BCE–395 CE) and lead straight into Cave Gallery 4 (Underwater Alexandria).",
    revealAr:
      "تغطي القاعات 10–12 العصر المتأخر والعصرين البطلمي واليوناني الروماني (1069 ق.م – 395م) وتقود مباشرة إلى كهف الإسكندرية الغارقة.",
    sourceRef: "Z07 / ERA-06 / ERA-07",
  },

  Z08: {
    zoneId: "Z08",
    questionEn:
      "On Tutankhamun's Royal Diadem inside these twin 180m wings, which two protective creatures guard Upper and Lower Egypt?",
    questionAr:
      "على الإكليل الملكي لتوت عنخ آمون داخل هذين الجناحين (180 متراً)، ما الرمزان الحاميان لمصر العليا والسفلى؟",
    options: [
      {
        labelEn: "Lion and Falcon",
        labelAr: "الأسد والصقر",
        accuracy: 40,
      },
      {
        labelEn: "Jackal and Scarab",
        labelAr: "ابن آوى والجعران",
        accuracy: 25,
      },
      {
        labelEn: "Vulture (Nekhbet) & Cobra (Wadjet)",
        labelAr: "الرخمة (نخبت) والكوبرا (واجيت)",
        accuracy: 100,
      },
    ],
    revealEn:
      "Nekhbet the vulture and Wadjet the cobra sit at the brow of the Royal Diadem—part of ~5,600 tomb objects discovered by Howard Carter in 1922 and reunited across 7,500 m².",
    revealAr:
      "نخبت (الرخمة) وواجيت (الكوبرا) تتصدران الإكليل الذهبي—ضمن نحو 5,600 قطعة اكتشفها هوارد كارتر عام 1922 وتجتمع هنا على مساحة 7,500 م².",
    sourceRef: "Z08 / ART-015 / QZ-08",
  },

  Z09: {
    zoneId: "Z09",
    questionEn:
      "How was Khufu's 43-meter, 4,500-year-old cedarwood First Solar Boat held together for his afterlife voyage with sun god Re?",
    questionAr:
      "كيف جُمعت أخشاب مركب خوفو الأول (بطول 43 متراً وعمر 4,500 عام) لرحلته الأبدية مع إله الشمس رع؟",
    options: [
      {
        labelEn: "Bound with ropes—zero metal nails",
        labelAr: "مربوطة بالحبال دون مسمار معدني واحد",
        accuracy: 100,
      },
      {
        labelEn: "Riveted with bronze iron bolts",
        labelAr: "بمسامير برونزية وحديدية",
        accuracy: 35,
      },
      {
        labelEn: "Carved from a single hollow trunk",
        labelAr: "منحوتة من جذع شجرة واحد",
        accuracy: 20,
      },
    ],
    revealEn:
      "Ancient shipwrights bound cedarwood timbers with ropes instead of nails—and right beside it, conservators are live-reassembling the 1,650-piece Second Solar Boat!",
    revealAr:
      "بُني المركب من خشب الأرز المربوط بالحبال دون مسامير—ويمكنك هنا أيضاً مشاهدة الترميم والتجميع الحي لـ 1,650 قطعة من المركب الثاني!",
    sourceRef: "Z09 / ART-017 / QZ-05",
  },

  Z10: {
    zoneId: "Z10",
    questionEn:
      "GEM's 5,000 m² Children's Museum runs interactive heritage programs for which two age groups (separate ticket & hours)?",
    questionAr:
      "يمتد متحف الطفل على 5,000 م² ببرامج تفاعلية مستقلة؛ لأي فئتين عمريتين صُممت هذه البرامج؟",
    options: [
      {
        labelEn: "Ages 2–5 and 13–17",
        labelAr: "الأعمار 2–5 و13–17 سنة",
        accuracy: 35,
      },
      {
        labelEn: "Ages 6–9 and 10–12",
        labelAr: "الأعمار 6–9 و10–12 سنة",
        accuracy: 100,
      },
      {
        labelEn: "University students only",
        labelAr: "طلاب الجامعات فقط",
        accuracy: 15,
      },
    ],
    revealEn:
      "Programs serve ages 6–9 and 10–12 (open 1:00–5:00 PM Sun–Thu and 10:00 AM–5:00 PM Fri–Sat; last entry 4:00 PM; children under 6 enter standard GEM galleries free).",
    revealAr:
      "تستهدف البرامج الفئتين 6–9 و10–12 سنة (1:00–5:00 مساءً الأحد–الخميس و10:00 صباحاً–5:00 مساءً الجمعة–السبت؛ آخر دخول 4:00 مساءً).",
    sourceRef: "Z10 / FAQ-013 / HRS-KIDS",
  },

  Z11: {
    zoneId: "Z11",
    questionEn:
      "Alongside the Eternal Sun Immersive Light Experience (Nov 2026–Apr 2027), how many guests fit per HoloLens Mixed-Reality slot?",
    questionAr:
      "إلى جانب عرض الشمس الأبدية الضوئي، كم زائراً يُسمح به في كل جولة لتجربة الواقع المختلط (HoloLens)؟",
    options: [
      {
        labelEn: "60 guests every hour",
        labelAr: "60 زائراً كل ساعة",
        accuracy: 35,
      },
      {
        labelEn: "200 guests open walk-in",
        labelAr: "200 زائر دخول مفتوح",
        accuracy: 20,
      },
      {
        labelEn: "8 guests every 15 minutes",
        labelAr: "8 زوار كل 15 دقيقة",
        accuracy: 100,
      },
    ],
    revealEn:
      "HoloLens Mixed-Reality runs in intimate 8-guest / 15-minute slots—check availability early or enjoy the high-capacity Eternal Sun light show right next door.",
    revealAr:
      "تعمل تجربة الواقع المختلط بمعدل 8 زوار فقط كل 15 دقيقة—يُنصح بحجزها مبكراً أو الاستمتاع بعرض الشمس الأبدية الضوئي.",
    sourceRef: "Z11 / TODAY_AT_GEM",
  },

  COMM: {
    zoneId: "COMM",
    questionEn:
      "Outside food and drinks aren't permitted inside GEM—how many dining venues and retail shops operate in this Commercial Area?",
    questionAr:
      "يُمنع إدخال الطعام والمشروبات من الخارج—كم عدد المطاعم والمتاجر المتاحة هنا داخل المنطقة التجارية؟",
    options: [
      {
        labelEn: "10 dining venues & 7 retail shops",
        labelAr: "10 مطاعم ومقاهٍ و7 متاجر",
        accuracy: 100,
      },
      {
        labelEn: "2 cafés & 1 souvenir counter",
        labelAr: "مقهيان ومتجر هدايا واحد",
        accuracy: 30,
      },
      {
        labelEn: "40 outdoor food trucks",
        labelAr: "40 عربة طعام خارجية",
        accuracy: 20,
      },
    ],
    revealEn:
      "10 dining venues (Zooba, 30 North, Beano's, Ladurée, Pyramids Restaurant & more) plus 7 retail stores (GEM Shop, Okhtein, Kahhal Looms & more) with shaded indoor seating.",
    revealAr:
      "تضم المنطقة التجارية 10 مطاعم ومقاهٍ (مثل زوبة و30 North ولادوريه) و7 متاجر مصرية ومقاعد استراحة مظللة ومكيفة.",
    sourceRef: "COMM / FAQ-012",
  },

  GARDENS: {
    zoneId: "GARDENS",
    questionEn:
      "GEM's landscaped grounds feature three themed gardens—the Palm Garden, Sculpture Garden, and which quiet retreat garden?",
    questionAr:
      "تضم الحدائق الخارجية ثلاث حدائق رئيسية: النخيل، والتماثيل، وما اسم الحديقة الثالثة المخصصة للهدوء؟",
    options: [
      {
        labelEn: "The Desert Cactus Garden",
        labelAr: "حديقة الصبار الصحراوية",
        accuracy: 30,
      },
      {
        labelEn: "The Temple Garden",
        labelAr: "حديقة المعبد",
        accuracy: 100,
      },
      {
        labelEn: "The Royal Orchard Garden",
        labelAr: "حديقة البستان الملكي",
        accuracy: 45,
      },
    ],
    revealEn:
      "The Temple Garden is GEM's quietest outdoor sanctuary—part of a green campus achieving 62% energy savings with smart irrigation alongside the Palm and Sculpture Gardens.",
    revealAr:
      "حديقة المعبد هي أهدأ ملاذ خارجي في المتحف، وتجاور حديقة النخيل وحديقة التماثيل ذات الإطلالة على الأهرامات ضمن منظومة ري ذكية ومستدامة.",
    sourceRef: "GARDENS / G01-G03 / FAQ-017",
  },

  CAVE_01: {
    zoneId: "CAVE_01",
    questionEn:
      "Tucked off Main Galleries 7–9, Cave Gallery 1 brings Deir el-Medina to life. Who lived in this famous ancient village?",
    questionAr:
      "في قاعة الكهف 1 المتفرعة من القاعات 7–9 (دير المدينة)، من هم سكان هذه القرية الأثرية الشهيرة؟",
    options: [
      {
        labelEn: "Foreign Mediterranean merchants",
        labelAr: "تجار أجانب من البحر المتوسط",
        accuracy: 25,
      },
      {
        labelEn: "The royal tomb builders & artisans",
        labelAr: "بناة وحرفيو المقابر الملكية",
        accuracy: 100,
      },
      {
        labelEn: "Pharaoh's chariot cavalry",
        labelAr: "فرسان العربات الحربية الملكية",
        accuracy: 40,
      },
    ],
    revealEn:
      "Deir el-Medina was the specialized workers' village of the master artisans and craftsmen who carved and painted the royal tombs in the Valley of the Kings.",
    revealAr:
      "دير المدينة كانت قرية العمال والفنانين المهرة الذين نحتوا وزخرفوا المقابر الملكية في وادي الملوك.",
    sourceRef: "CAVE_01",
  },

  CAVE_02: {
    zoneId: "CAVE_02",
    questionEn:
      "Stepping from bright New Kingdom halls into hushed, low-lit Cave Gallery 2 recreates which royal burial landscape?",
    questionAr:
      "الانتقال من قاعات الدولة الحديثة المضيئة إلى قاعة الكهف 2 الخافتة ينقلك إلى أجواء أي موقع ملكي؟",
    options: [
      {
        labelEn: "Step Pyramid shafts at Saqqara",
        labelAr: "آبار الهرم المدرج بسقارة",
        accuracy: 45,
      },
      {
        labelEn: "Mudbrick mastabas of Abydos",
        labelAr: "مصاطب أبيدوس من الطوب اللبن",
        accuracy: 30,
      },
      {
        labelEn: "Rock-cut tombs of the Valley of the Kings",
        labelAr: "مقابر وادي الملوك المنحوتة في الصخر",
        accuracy: 100,
      },
    ],
    revealEn:
      "Cave Gallery 2 immerses visitors in the atmospheric rock-cut tomb context of the Valley of the Kings—contrasting calmly with the expansive main halls outside.",
    revealAr:
      "تقدم قاعة الكهف 2 تجربة بصرية غامرة لسياق مقابر وادي الملوك المنحوتة في الصخر بعيداً عن صخب القاعات الكبرى.",
    sourceRef: "CAVE_02",
  },

  CAVE_03: {
    zoneId: "CAVE_03",
    questionEn:
      "Hidden off Middle Kingdom Galleries 4–6, Cave Gallery 3 honors the Priestesses of Hathor—goddess of what?",
    questionAr:
      "متفرعة من قاعات الدولة الوسطى 4–6، تحتفي قاعة الكهف 3 بكاهنات الإلهة حتحور—ربة ماذا؟",
    options: [
      {
        labelEn: "Joy, sacred music & motherhood",
        labelAr: "الفرح والموسيقى المقدسة والأمومة",
        accuracy: 100,
      },
      {
        labelEn: "Mummification & desert storms",
        labelAr: "التحنيط وعواصف الصحراء",
        accuracy: 25,
      },
      {
        labelEn: "Scribing & royal taxation",
        labelAr: "الكتابة والضرائب الملكية",
        accuracy: 35,
      },
    ],
    revealEn:
      "Goddess Hathor embodied joy, sacred music, and motherhood—and this focused acoustic chamber spotlights the rituals and music led by her priestesses.",
    revealAr:
      "الإلهة حتحور هي ربة الفرح والموسيقى والأمومة، وتبرز هذه القاعة الهادئة طقوس وموسيقى كاهناتها.",
    sourceRef: "CAVE_03 / ART-005",
  },

  CAVE_04: {
    zoneId: "CAVE_04",
    questionEn:
      "Off Main Galleries 10–12, Cave Gallery 4 showcases sunken Graeco-Roman maritime treasures recovered off which Egyptian city?",
    questionAr:
      "متفرعة من القاعات 10–12، تعرض قاعة الكهف 4 آثاراً بحرية غارقة من العصر اليوناني الروماني انتُشلت قبالة أي مدينة مصرية؟",
    options: [
      {
        labelEn: "Hurghada (Red Sea)",
        labelAr: "الغردقة (البحر الأحمر)",
        accuracy: 25,
      },
      {
        labelEn: "Alexandria (Mediterranean)",
        labelAr: "الإسكندرية (البحر المتوسط)",
        accuracy: 100,
      },
      {
        labelEn: "Port Said (Suez Canal)",
        labelAr: "بورسعيد (قناة السويس)",
        accuracy: 35,
      },
    ],
    revealEn:
      "Cave Gallery 4 spotlights the Underwater Cities off Alexandria—submerged Graeco-Roman maritime archaeology recovered from beneath the Mediterranean.",
    revealAr:
      "تسلط قاعة الكهف 4 الضوء على المدن الغارقة قبالة الإسكندرية وآثارها البحرية الفريدة من العصر اليوناني الروماني.",
    sourceRef: "CAVE_04",
  },
};

/**
 * Returns the unique, fact-verified bilingual challenge for any of the 18 GEM zones.
 * Every known GEM zone has its own distinct challenge—zero generic fallback repeats.
 */
export function getZoneChallenge(zoneId: string): ArtifactChallenge {
  const key = zoneId as GemZoneId;
  if (key in ZONE_CHALLENGES) {
    return ZONE_CHALLENGES[key];
  }
  return ZONE_CHALLENGES.GATE2;
}
