export interface EgyptDestination {
  id: string;
  name_en: string;
  name_ar: string;
  region_en: string;
  region_ar: string;
  lat: number;
  lng: number;
  driveMin: string;
  uberEgp: string;
  uberUsd: string;
  bestTime_en: string;
  bestTime_ar: string;
  vibeTags: string[];
  highlight_en: string;
  highlight_ar: string;
  whyMatch_en: (archetypeId: string, career: string, hobby: string) => string;
  whyMatch_ar: (archetypeId: string, career: string, hobby: string) => string;
}

export const EGYPT_NEXT_DESTINATIONS: EgyptDestination[] = [
  {
    id: "giza_pyramids",
    name_en: "Giza Pyramids & Great Sphinx Plateau",
    name_ar: "أهرامات الجيزة وأبو الهول",
    region_en: "Giza Plateau · 2 km from GEM",
    region_ar: "هضبة الجيزة · 2 كم من المتحف",
    lat: 29.9792,
    lng: 31.1342,
    driveMin: "6–10 min",
    uberEgp: "60–90 EGP",
    uberUsd: "~$1.2–$1.8",
    bestTime_en: "Golden hour (4:00 PM) or morning",
    bestTime_ar: "وقت الغروب (4:00 عصراً) أو الصباح",
    vibeTags: ["engineering", "royal_gold", "photography", "architecture", "family"],
    highlight_en:
      "Walk straight from Khufu's Solar Boat inside GEM to the Great Pyramid that held it for 4,600 years.",
    highlight_ar:
      "انتقل مباشرة من مركب خوفو داخل المتحف إلى الهرم الأكبر الذي احتضنه 4600 عام.",
    whyMatch_en: (_a, career) =>
      career === "engineer"
        ? "Pairs your GEM Khufu engineering focus with the actual 2.3-million-block Great Pyramid 6 minutes away."
        : "Just 6 minutes down Pyramids Road from Gate 2 — the natural next chapter after GEM's Pyramids panorama.",
    whyMatch_ar: () =>
      "على بُعد 6 دقائق فقط من بوابة 2 — الامتداد الطبيعي لإطلالة الأهرامات من الدرج العظيم.",
  },
  {
    id: "nmec_mummies",
    name_en: "NMEC · Royal Mummies Hall (Fustat)",
    name_ar: "المتحف القومي للحضارة · قاعة المومياوات الملكية",
    region_en: "Old Cairo / Fustat",
    region_ar: "الفسطاط / القاهرة القديمة",
    lat: 30.0081,
    lng: 31.2484,
    driveMin: "30–40 min",
    uberEgp: "220–300 EGP",
    uberUsd: "~$4.4–$6.0",
    bestTime_en: "Afternoon (2:00–5:00 PM)",
    bestTime_ar: "بعد الظهر (2:00–5:00 مساءً)",
    vibeTags: ["deep_history", "royal_gold", "doctor", "scholar", "history"],
    highlight_en:
      "See the 20 Royal Mummies (Ramesses II, Hatshepsut, Seti I) — they live at NMEC, not at GEM.",
    highlight_ar:
      "شاهد قاعة المومياوات الملكية (رمسيس الثاني، حتشبسوت، سيتي الأول) الموجودة في متحف الحضارة.",
    whyMatch_en: (_a, career) =>
      career === "doctor"
        ? "Essential medical & conservation complement to GEM — home of the 20 Royal Mummies in Fustat."
        : "Completes the story of the kings you just met at GEM (Ramesses II & Hatshepsut rest here).",
    whyMatch_ar: () =>
      "يُكمل قصة الملوك الذين قابلتهم في المتحف المصري الكبير (رمسيس الثاني وحتشبسوت).",
  },
  {
    id: "khan_khalili",
    name_en: "Khan el-Khalili & Historic Al-Muizz Street",
    name_ar: "خان الخليلي وشارع المعز التاريخي",
    region_en: "Islamic Cairo",
    region_ar: "القاهرة التاريخية",
    lat: 30.0477,
    lng: 31.2623,
    driveMin: "32–45 min",
    uberEgp: "210–295 EGP",
    uberUsd: "~$4.2–$5.9",
    bestTime_en: "Sunset & evening (5:00–9:00 PM)",
    bestTime_ar: "الغروب والمساء (5:00–9:00 مساءً)",
    vibeTags: ["photography", "art", "food", "craft", "family", "couple"],
    highlight_en:
      "Lantern-lit brass workshops, spice bazaars, El-Fishawy mint tea, and 1,000 years of Fatimid architecture.",
    highlight_ar:
      "ورش النحاس المضاءة بالفوانيس، شاي النعناع في الفيشاوي، وألف عام من العمارة الفاطمية.",
    whyMatch_en: (_a, _c, hobby) =>
      hobby === "photography"
        ? "Cairo's most photogenic evening light — glowing brass lanterns, carved domes, and living artisan alleys."
        : "Trade museum quiet for living Egyptian craftsmanship, mint tea, and artisan souvenirs.",
    whyMatch_ar: () =>
      "أجمل إضاءة مسائية وحرف مصرية حية مع شاي النعناع في قلب القاهرة التاريخية.",
  },
  {
    id: "saqqara_dahshur",
    name_en: "Saqqara Step Pyramid & Dahshur",
    name_ar: "هرم سقارة المدرج ودهشور",
    region_en: "Memphis Necropolis · South Giza",
    region_ar: "جبانة منف · جنوب الجيزة",
    lat: 29.8713,
    lng: 31.2165,
    driveMin: "35–48 min",
    uberEgp: "240–330 EGP",
    uberUsd: "~$4.8–$6.6",
    bestTime_en: "Quiet afternoon or next morning",
    bestTime_ar: "بعد الظهر الهادئ أو صباح الغد",
    vibeTags: ["hidden_caves", "calm_gardens", "engineering", "deep_history", "lowSensory"],
    highlight_en:
      "Imhotep's 4,700-year-old Step Pyramid, painted noble tombs, and the peaceful Bent & Red Pyramids.",
    highlight_ar:
      "هرم إيمحتب المدرج (4700 عام)، مقابر النبلاء الملونة، والهرمان المائل والأحمر في هدوء الصحراء.",
    whyMatch_en: () =>
      "Quiet, uncrowded desert necropolis where Egyptian stone architecture began — ideal if you loved GEM's hidden gems.",
    whyMatch_ar: () =>
      "هدوء صحراوي بعيد عن الزحام حيث بدأت عمارة الحجر المصرية — مثالي لمحبي القاعات الهادئة.",
  },
  {
    id: "zamalek_nile",
    name_en: "Zamalek Nile Corniche & Rooftop Dining",
    name_ar: "كورنيش الزمالك والمطاعم المطلة على النيل",
    region_en: "Gezira Island · Central Cairo",
    region_ar: "جزيرة الزمالك · وسط القاهرة",
    lat: 30.0609,
    lng: 31.2197,
    driveMin: "22–34 min",
    uberEgp: "170–235 EGP",
    uberUsd: "~$3.5–$4.8",
    bestTime_en: "Late afternoon & sunset dinner",
    bestTime_ar: "آخر النهار وعشاء الغروب",
    vibeTags: ["calm_gardens", "couple", "food", "art", "solo"],
    highlight_en:
      "Leafy Nile-island cafés, independent Egyptian galleries, felucca sunset rides, and relaxed dinner spots.",
    highlight_ar:
      "مقاهي جزيرة الزمالك الهادئة، جاليريهات الفن المصري، وجولة فلوكة عند الغروب.",
    whyMatch_en: () =>
      "Best place to unwind right after walking GEM — cool Nile breeze, great coffee, and Cairo's art galleries.",
    whyMatch_ar: () =>
      "أفضل مكان للاسترخاء بعد المشي في المتحف — نسيم النيل ومقاهي ومعارض الزمالك.",
  },
  {
    id: "saladin_citadel",
    name_en: "Citadel of Saladin & Alabaster Mosque",
    name_ar: "قلعة صلاح الدين ومسجد محمد علي",
    region_en: "Mokattam Hills · Cairo",
    region_ar: "هضبة المقطم · القاهرة",
    lat: 30.0299,
    lng: 31.2611,
    driveMin: "35–48 min",
    uberEgp: "230–315 EGP",
    uberUsd: "~$4.6–$6.3",
    bestTime_en: "Before 4:30 PM (panoramic views)",
    bestTime_ar: "قبل 4:30 عصراً (إطلالة بانورامية)",
    vibeTags: ["photography", "architecture", "deep_history", "royal_gold"],
    highlight_en:
      "Sweeping 360° views across Cairo's minarets all the way back to the Giza Pyramids on the horizon.",
    highlight_ar:
      "إطلالة بانورامية 360° على مآذن القاهرة تمتد حتى أهرامات الجيزة في الأفق.",
    whyMatch_en: () =>
      "Pairs ancient pharaonic scale with Cairo's grandest medieval fortress and Ottoman alabaster domes.",
    whyMatch_ar: () =>
      "يجمع بين عظمة الآثار الفرعونية وأكبر قلعة تاريخية وقباب المرمر المطلة على القاهرة.",
  },
];

export function rankEgyptNextDestinations(params: {
  archetypeId: string;
  career: string;
  hobby: string;
  groupChip: string;
  lowSensory: boolean;
  limit?: number;
}): EgyptDestination[] {
  const { archetypeId, career, hobby, groupChip, lowSensory, limit = 4 } = params;
  const tokens = new Set<string>([
    archetypeId.toLowerCase(),
    career.toLowerCase(),
    hobby.toLowerCase(),
    groupChip.toLowerCase(),
    ...(lowSensory ? ["lowSensory", "calm_gardens"] : []),
  ]);

  const scored = EGYPT_NEXT_DESTINATIONS.map((dest, idx) => {
    let score = 0;
    for (const tag of dest.vibeTags) {
      if (tokens.has(tag.toLowerCase())) score += 2;
    }
    // Slight preference for Giza Pyramids & NMEC as classic post-GEM anchors
    if (dest.id === "giza_pyramids") score += 1.5;
    if (dest.id === "nmec_mummies") score += 0.8;
    return { dest, score, idx };
  });

  scored.sort((a, b) => b.score - a.score || a.idx - b.idx);
  return scored.slice(0, limit).map((s) => s.dest);
}

/** Build a real Uber Reserve / pickup deep link from GEM Gate 2 to any GPS or text destination */
export function buildUberDeepLink(params: {
  direction: "to_gem" | "from_gem";
  placeLabel: string;
  lat?: number;
  lng?: number;
}): string {
  const { direction, placeLabel, lat, lng } = params;
  const gemLat = 29.9943;
  const gemLng = 31.1187;
  const encodedLabel = encodeURIComponent(placeLabel.trim() || "Cairo");

  if (direction === "to_gem") {
    return `https://m.uber.com/ul/?action=setPickup&dropoff[latitude]=${gemLat}&dropoff[longitude]=${gemLng}&dropoff[nickname]=Grand%20Egyptian%20Museum%20Gate%202`;
  }

  if (typeof lat === "number" && typeof lng === "number") {
    return `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${gemLat}&pickup[longitude]=${gemLng}&pickup[nickname]=GEM%20Gate%202%20Official%20Pickup&dropoff[latitude]=${lat}&dropoff[longitude]=${lng}&dropoff[nickname]=${encodedLabel}`;
  }

  return `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=${gemLat}&pickup[longitude]=${gemLng}&pickup[nickname]=GEM%20Gate%202%20Official%20Pickup&dropoff[formatted_address]=${encodedLabel}%2C%20Cairo%2C%20Egypt`;
}

/** Compute an automatic return pickup time string (e.g. "10:30 AM" + 150 min -> "01:00 PM") */
export function computeReturnTimeFromSlot(entrySlot: string, visitMinutes: number): string {
  const match = entrySlot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  let totalMin = 10 * 60 + 30; // fallback 10:30 AM
  if (match) {
    let hours = parseInt(match[1], 10);
    const mins = parseInt(match[2], 10);
    const meridiem = match[3].toUpperCase();
    if (meridiem === "PM" && hours !== 12) hours += 12;
    if (meridiem === "AM" && hours === 12) hours = 0;
    totalMin = hours * 60 + mins;
  }
  const returnMin = (totalMin + Math.max(60, visitMinutes)) % (24 * 60);
  const h24 = Math.floor(returnMin / 60);
  const m = returnMin % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${suffix}`;
}
