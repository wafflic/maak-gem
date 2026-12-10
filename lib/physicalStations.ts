/**
 * BARDY — 7 Hands-On Material-Impact Physical Stations (S1–S7).
 * Conservation-safe, zero-ink, replica-only physical actions inside GEM.
 */

export type StationEmblemId =
  | "granite_chamois"
  | "sand_vessel"
  | "sun_prism"
  | "flash_cradle"
  | "cedar_joinery"
  | "trail_token"
  | "dry_rub_ostracon";

export interface PhysicalStation {
  code: "S1" | "S2" | "S3" | "S4" | "S5" | "S6" | "S7";
  zoneIds: string[];
  emblemId: StationEmblemId;
  faq006NoCamera: boolean;
  title_en: string;
  title_ar: string;
  shortSeal_en: string;
  shortSeal_ar: string;
  whatYouDo_en: string;
  whatYouDo_ar: string;
  whyItSticks_en: string;
  whyItSticks_ar: string;
  materialImpact_en: string;
  materialImpact_ar: string;
  counterLabel_en: string;
  counterLabel_ar: string;
}

export const PHYSICAL_STATIONS: readonly PhysicalStation[] = [
  {
    code: "S1",
    zoneIds: ["Z01"],
    emblemId: "granite_chamois",
    faq006NoCamera: false,
    title_en: "Granite Station",
    title_ar: "محطة صقل الجرانيت",
    shortSeal_en: "Granite Station",
    shortSeal_ar: "محطة الجرانيت",
    whatYouDo_en:
      "Buff desert dust off a weathered replica granite block with a soft chamois cloth to uncover Ramesses II's hidden upside-down cartouche.",
    whatYouDo_ar:
      "امسح غبار الصحراء عن كتلة جرانيت مقلدة بقطعة شامواه ناعمة لتكشف خرطوش رمسيس الثاني المقلوب.",
    whyItSticks_en:
      "Your own hands clear away the dust to reveal a hidden 3,500-year-old royal signature.",
    whyItSticks_ar:
      "يداك تكشفان بنفسيهما توقيعاً ملكياً مخفياً منذ 3,500 عام.",
    materialImpact_en:
      "You polished granite exactly how the ancient Egyptians would — uncovering Ramesses II's hidden signature with your own hands!",
    materialImpact_ar:
      "صقلت الجرانيت تماماً كما كان يفعل المصريون القدماء — وكشفت توقيع رمسيس الثاني بيديك!",
    counterLabel_en: "Granite Slabs Buffed Today",
    counterLabel_ar: "ألواح جرانيت مصقولة اليوم",
  },
  {
    code: "S2",
    zoneIds: ["Z02"],
    emblemId: "sand_vessel",
    faq006NoCamera: false,
    title_en: "Conservator's Sand Station",
    title_ar: "محطة فرشاة المرمم ووعاء الرمل",
    shortSeal_en: "Conservator's Sand Station",
    shortSeal_ar: "محطة رمل الترميم",
    whatYouDo_en:
      "Sweep loose desert sand off a 1:10 replica of Ramesses II's crown using a real soft camel-hair brush and pour it into GEM's tall glass restoration column.",
    whatYouDo_ar:
      "امسح الرمل الصحراوي عن مجسم مصغر لتاج رمسيس الثاني بفرشاة ترميم ناعمة واسكبه في عمود الترميم الزجاجي.",
    whyItSticks_en:
      "Tactile cleaning that visibly fills the community restoration vessel in the Grand Hall.",
    whyItSticks_ar:
      "تنظيف لمسي ملموس يملأ عمود الترميم الجماعي أمام عينيك في البهو العظيم.",
    materialImpact_en:
      "You brushed desert sand off Ramesses II's crown and added it to GEM's daily restoration column — real conservator's work!",
    materialImpact_ar:
      "نظّفت تاج رمسيس الثاني بالفرشاة وأضفت الرمل إلى عمود الترميم اليومي — عمل مرمم حقيقي!",
    counterLabel_en: "Sand Vessel Contributions Today",
    counterLabel_ar: "مشاركات وعاء الرمل اليوم",
  },
  {
    code: "S3",
    zoneIds: ["Z03"],
    emblemId: "sun_prism",
    faq006NoCamera: false,
    title_en: "Pyramid Sunbeam Station",
    title_ar: "محطة شعاع شمس الأهرامات",
    shortSeal_en: "Pyramid Sunbeam Station",
    shortSeal_ar: "محطة شعاع الشمس",
    whatYouDo_en:
      "Rotate a weighted brass horizon prism until the golden sunbeam aligns directly across the silhouette of all three Giza Pyramids.",
    whatYouDo_ar:
      "أدر المنشور النحاسي الموزون حتى يتطابق شعاع الشمس الذهبي مباشرة فوق أفق أهرامات الجيزة الثلاثة.",
    whyItSticks_en:
      "Pure physical cause-and-effect that mirrors Old Kingdom architectural astronomy.",
    whyItSticks_ar:
      "تجربة فيزيائية خالصة تحاكي عبقرية الفلك المعماري في الدولة القديمة.",
    materialImpact_en:
      "You aligned the golden sunbeam across all three Giza Pyramids, just like Old Kingdom architects!",
    materialImpact_ar:
      "طابقت شعاع الشمس الذهبي فوق أهرامات الجيزة الثلاثة تماماً كمهندسي الدولة القديمة!",
    counterLabel_en: "Horizon Alignments Locked Today",
    counterLabel_ar: "محاذاة أفق مكتملة اليوم",
  },
  {
    code: "S4",
    zoneIds: ["Z08"],
    emblemId: "flash_cradle",
    faq006NoCamera: true,
    title_en: "Flash-Free Sanctuary Station",
    title_ar: "محطة حماية الآثار بدون فلاش",
    shortSeal_en: "Flash-Free Sanctuary",
    shortSeal_ar: "حماية بدون فلاش",
    whatYouDo_en:
      "Rest your phone face-down in a velvet dark-rest cradle for 10 seconds while pressing the silent brass embosser — clicking +1 onto GEM's protectors counter.",
    whatYouDo_ar:
      "ضع هاتفك مقلوباً داخل الحاضنة المخملية لـ 10 ثوانٍ واضغط الختم النحاسي الصامت لتسجيل تعهد الحماية.",
    whyItSticks_en:
      "Turns GEM's strict 'No Photos' rule (FAQ-006) into a proud physical conservation act.",
    whyItSticks_ar:
      "يحوّل قاعدة 'ممنوع التصوير' (FAQ-006) إلى عمل ترميم وحماية تفخر به.",
    materialImpact_en:
      "You protected Tutankhamun's 3,300-year-old pigments by resting your camera — be proud of guarding history!",
    materialImpact_ar:
      "حميت ألوان كنوز توت عنخ آمون البالغ عمرها 3,300 عام بإراحة الكاميرا — افخر بحماية التاريخ!",
    counterLabel_en: "Flash-Free Protectors Today",
    counterLabel_ar: "حماة الآثار بدون فلاش اليوم",
  },
  {
    code: "S5",
    zoneIds: ["Z09"],
    emblemId: "cedar_joinery",
    faq006NoCamera: false,
    title_en: "Cedar Joinery Station",
    title_ar: "محطة تعشيق أرز خوفو",
    shortSeal_en: "Cedar Joinery Station",
    shortSeal_ar: "محطة تعشيق الأرز",
    whatYouDo_en:
      "Fit two real interlocking Lebanese cedar mortise-and-tenon replica planks together and pull the halfa-grass rope snug until the joint locks solid with zero nails.",
    whatYouDo_ar:
      "ركّب لوحين متداخلين من خشب الأرز اللبناني بنظام النقر واللسان واسحب حبل الحلفا حتى يثبت التعشيق تماماً بلا مسمار واحد.",
    whyItSticks_en:
      "Your hands physically feel ancient Old Kingdom shipwright engineering lock solid.",
    whyItSticks_ar:
      "تشعر بيديك بصلابة هندسة بناء السفن الفرعونية بلا مسمار واحد.",
    materialImpact_en:
      "You locked Khufu's cedar boat planks together with rope and zero nails — ancient shipwright mastery!",
    materialImpact_ar:
      "عشّقت ألواح مركب خوفو بالحبال وبلا مسمار واحد — مهارة بناة السفن القدماء!",
    counterLabel_en: "Cedar Joints Locked Today",
    counterLabel_ar: "تعشيقات خشب الأرز اليوم",
  },
  {
    code: "S6",
    zoneIds: ["COMM"],
    emblemId: "trail_token",
    faq006NoCamera: false,
    title_en: "Trail-Token Wall",
    title_ar: "جدار عملات المسارات الهادئة",
    shortSeal_en: "Trail-Token Wall",
    shortSeal_ar: "جدار المسارات",
    whatYouDo_en:
      "Drop a carved wooden hieroglyphic token into the glass column of your favorite quiet or hidden hall to physically steer incoming visitors toward calmer rooms.",
    whatYouDo_ar:
      "أسقط قطعة خشبية هيروغليفية منحوتة في عمود قاعتك الهادئة المفضلة لتوجيه الزوار القادمين نحو قاعات أهدأ.",
    whyItSticks_en:
      "Visible wooden tokens piling up as proof your visit guided tomorrow's crowd flow.",
    whyItSticks_ar:
      "تراكم القطع الخشبية يثبت أن زيارتك ساعدت في توزيع حركة الزوار.",
    materialImpact_en:
      "You dropped a carved wooden token to guide tomorrow's visitors toward calmer halls!",
    materialImpact_ar:
      "أسقطت عملة خشبية منحوتة لتوجيه زوار الغد نحو قاعات أهدأ!",
    counterLabel_en: "Quiet-Trail Tokens Placed Today",
    counterLabel_ar: "عملات المسارات الهادئة اليوم",
  },
  {
    code: "S7",
    zoneIds: ["CAVE_01", "CAVE_02", "CAVE_03", "CAVE_04"],
    emblemId: "dry_rub_ostracon",
    faq006NoCamera: false,
    title_en: "Artisan's Limestone Station",
    title_ar: "محطة نقوش حرفيي دير المدينة",
    shortSeal_en: "Artisan's Limestone Station",
    shortSeal_ar: "محطة نقوش الحرفيين",
    whatYouDo_en:
      "Trace the recessed grooves of a 1:1 replica Deir el-Medina limestone ostracon with a clean wooden stylus—feeling the exact strokes of a 3,300-year-old village artist and unlocking the artisan seal on your BARDY at Gate 2.",
    whatYouDo_ar:
      "تتبع الأخاديد المحفورة على شقفة حجر جيري مقلدة من دير المدينة بقلم خشبي ناعم لتشعر بضربات يد فنان مصري قديم، وتُفتح لك بصمة الحرفيين على برديتك عند الخروج من بوابة 2.",
    whyItSticks_en:
      "Traces the exact stroke of a 3,300-year-old village artisan in a hushed sanctuary.",
    whyItSticks_ar:
      "يتتبع ضربات يد فنان مصري منذ 3,300 عام في قاعة كهف هادئة.",
    materialImpact_en:
      "You traced a 3,300-year-old Deir el-Medina artisan sketch without a drop of ink!",
    materialImpact_ar:
      "نسخت رسم فنان دير المدينة البالغ عمره 3,300 عام بدون قطرة حبر واحدة!",
    counterLabel_en: "Hidden Sanctuary Imprints Today",
    counterLabel_ar: "بصمات قاعات الكهوف اليوم",
  },
];

export function getStationForZone(zoneId: string): PhysicalStation | null {
  return PHYSICAL_STATIONS.find((st) => st.zoneIds.includes(zoneId)) ?? null;
}

export function getStationByCode(code: string): PhysicalStation | null {
  return PHYSICAL_STATIONS.find((st) => st.code === code) ?? null;
}
