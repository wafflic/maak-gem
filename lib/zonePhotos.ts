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
  GATE2: p("gate2", "Gate 2 stone plaza and the museum's monumental entrance facade", "ساحة البوابة 2 والواجهة الحجرية الضخمة لمدخل المتحف"),
  GARDENS: p("obelisk", "Sunlit exterior courtyard and plaza at the Grand Egyptian Museum", "الساحة الخارجية المشمسة بالمتحف المصري الكبير"),
  Z01: p("obelisk", "Hanging Obelisk of Ramesses II suspended in the sunlit plaza", "المسلة المعلقة للملك رمسيس الثاني في الساحة المشمسة"),
  Z02: p("ramesses", "Colossal 12-meter statue of Ramesses II inside the Grand Hall", "التمثال الضخم للملك رمسيس الثاني في البهو العظيم"),
  COMM: p("ramesses", "Sunlit Grand Atrium concourse leading to cafés and dining", "البهو المشمس المؤدي إلى المطاعم والمقاهي"),
  Z10: p("gallery_1_3", "Bright museum gallery hall with hands-on Egyptian antiquities", "قاعة عرض مضيئة بالآثار المصرية"),
  Z11: p("special_immersive", "Dark immersive projection gallery filled with ancient Egyptian imagery", "قاعة العرض الغامرة بالإسقاطات المصرية القديمة"),
  Z09: p("khufu_boat", "King Khufu's 43-meter cedarwood Solar Boat in its pavilion", "مركب الشمس الخشبي للملك خوفو بطول 43 متراً"),
  Z03: p("staircase", "Grand Staircase rising toward the Giza Pyramids window", "الدرج العظيم وإطلالة الأهرامات البانورامية"),
  Z04: p("gallery_1_3", "Main Galleries 1–3: pale alabaster and limestone Old Kingdom statues", "القاعات 1–3: تماثيل الدولة القديمة من المرمر والحجر الجيري"),
  Z05: p("staircase", "Monumental royal stone sculptures along the upper galleries", "التماثيل الملكية الحجرية في القاعات العلوية"),
  Z06: p("ramesses", "Monumental New Kingdom royal colossi", "تماثيل الدولة الحديثة الملكية الضخمة"),
  Z07: p("gallery_1_3", "Sunlit classical sculptures and portraits gallery", "قاعة المنحوتات والبورتريهات المضيئة"),
  Z08: p("tutankhamun", "Gold and lapis burial mask of King Tutankhamun", "القناع الذهبي للملك توت عنخ آمون المطعّم باللازورد"),
  CAVE_01: p("cave_gallery", "Low-lit Deir el-Medina cave alcove of artisans' daily-life objects", "كهف دير المدينة لأدوات الحياة اليومية للحرفيين"),
  CAVE_02: p("cave_02_valley", "Rock-cut royal tomb chamber of the Valley of the Kings", "حجرة مقبرة ملكية منحوتة من وادي الملوك"),
  CAVE_03: p("cave_03_hathor", "Hushed amber-lit alcove of the Priestesses of Hathor", "ركن كاهنات حتحور الهادئ بالإضاءة الكهرمانية"),
  CAVE_04: p("special_immersive", "Deep-lit Underwater Alexandria gallery", "قاعة الإسكندرية الغارقة بالإضاءة العميقة"),
};

export const TRANSITION_PHOTOS = {
  glassLift: p("glass_lift", "Panoramic glass elevator bay", "منطقة المصاعد الزجاجية البانورامية"),
  upperConcourse: p("staircase", "Upper gallery concourse overlooking the Grand Staircase", "الممر العلوي المطل على الدرج العظيم"),
  khufuWalkway: p("gate2", "Limestone plaza walkway toward the Khufu Boats Pavilion", "الممر الحجري المؤدي إلى جناح مراكب خوفو"),
  tutPortal: p("cave_02_valley", "Dramatic entrance portal toward the royal tomb galleries", "البوابة المؤدية إلى قاعات المقابر الملكية"),
} as const;

export function getZonePhoto(zoneId: string): ZonePhoto {
  return ZONE_PHOTOS[zoneId] ?? ZONE_PHOTOS.Z02;
}
