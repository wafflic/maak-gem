/**
 * Ma'ak GEM — Offline-bundled eye-level museum photography mapping for all 18 GEM zones
 * (every path strictly points to an existing compressed JPEG in public/images/).
 */

export interface ZonePhoto {
  src: string;
  alt_en: string;
  alt_ar: string;
}

const p = (file: string, alt_en: string, alt_ar: string): ZonePhoto => ({
  src: `/images/${file}.jpg`,
  alt_en,
  alt_ar,
});

export const ZONE_PHOTOS: Record<string, ZonePhoto> = {
  GATE2: p("gate2", "Gate 2 security plaza and the museum's monumental stone entrance", "ساحة بوابة 2 والواجهة الحجرية الضخمة لمدخل المتحف"),
  GARDENS: p("gardens", "Temple Garden palm walkway with the Giza Pyramids on the horizon", "ممر النخيل بحديقة المعبد مع إطلالة أهرامات الجيزة في الأفق"),
  Z01: p("obelisk", "Hanging Obelisk of Ramesses II suspended in the sunlit plaza", "المسلة المعلقة للملك رمسيس الثاني في الساحة المشمسة"),
  Z02: p("ramesses", "Colossal 12-meter statue of Ramesses II inside the Grand Hall", "التمثال الضخم للملك رمسيس الثاني في البهو العظيم"),
  COMM: p("commercial", "Sunlit GEM Commercial Atrium cafés and shaded dining seating", "البهو التجاري المشمس ومقاهي ومطاعم المتحف المصري الكبير"),
  Z10: p("childrens_museum", "Bright interactive Children's Museum discovery hall", "قاعة متحف الطفل التفاعلية المضيئة"),
  Z11: p("special_immersive", "Dark dramatic immersive projection gallery", "قاعة العرض الغامرة بالإسقاطات المصرية القديمة"),
  Z09: p("khufu_boat", "King Khufu's 43-meter cedarwood Solar Boat in its pavilion", "مركب الشمس الخشبي للملك خوفو بطول 43 متراً"),
  Z03: p("staircase", "Grand Staircase rising toward the Giza Pyramids window", "الدرج العظيم وإطلالة الأهرامات البانورامية"),
  Z04: p("gallery_1_3", "Main Galleries 1–3: Prehistoric & Old Kingdom alabaster statues", "القاعات 1–3: تماثيل الدولة القديمة من المرمر والحجر الجيري"),
  Z05: p("gallery_4_6", "Main Galleries 4–6: Middle Kingdom royal granite sculptures", "القاعات 4–6: منحوتات الجرانيت الملكية من الدولة الوسطى"),
  Z06: p("gallery_7_9", "Main Galleries 7–9: New Kingdom sunlit colonnade and reliefs", "القاعات 7–9: رواق الدولة الحديثة المشمس والنقوش الملكية"),
  Z07: p("gallery_10_12", "Main Galleries 10–12: Greco-Roman marble and limestone gallery", "القاعات 10–12: قاعة العصر اليوناني والروماني والمنحوتات الرخامية"),
  Z08: p("tutankhamun", "Gold and lapis burial mask of King Tutankhamun", "القناع الذهبي للملك توت عنخ آمون المطعّم باللازورد"),
  CAVE_01: p("cave_gallery", "Low-lit Deir el-Medina cave alcove of artisans' daily-life objects", "كهف دير المدينة لأدوات الحياة اليومية للحرفيين"),
  CAVE_02: p("cave_02_valley", "Rock-cut royal tomb chamber of the Valley of the Kings", "حجرة مقبرة ملكية منحوتة من وادي الملوك"),
  CAVE_03: p("cave_03_hathor", "Hushed amber-lit alcove of the Priestesses of Hathor", "ركن كاهنات حتحور الهادئ بالإضاءة الكهرمانية"),
  CAVE_04: p("cave_04_alexandria", "Deep-blue Underwater Alexandria gallery of submerged colossi", "قاعة الإسكندرية الغارقة بالإضاءة الزرقاء والتماثيل الغارقة"),
};

export const TRANSITION_PHOTOS = {
  glassLift: p("glass_lift", "Panoramic glass elevator bay beside the Grand Staircase", "منطقة المصاعد الزجاجية البانورامية بجانب الدرج العظيم"),
  upperConcourse: p("upper_concourse", "Wide Level 2 upper gallery concourse walkway", "الممر العلوي الواسع لقاعات الطابق الثاني"),
  khufuWalkway: p("khufu_walkway", "Shaded limestone walkway toward Khufu's Boats Pavilion", "الممر الحجري المظلل المؤدي إلى جناح مراكب خوفو"),
  tutPortal: p("tut_portal", "Dark bronze entrance threshold of the Tutankhamun Galleries", "البوابة البرونزية الداكنة لمدخل قاعات توت عنخ آمون"),
} as const;

export function getZonePhoto(zoneId: string): ZonePhoto {
  return ZONE_PHOTOS[zoneId] ?? ZONE_PHOTOS.Z02;
}
