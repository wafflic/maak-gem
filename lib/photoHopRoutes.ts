/**
 * Ma'ak GEM — PhotoHopNavigator Route Schema & Eye-Level Storyboard Builder
 *
 * Guides visitors via 3-to-4 eye-level architectural photo hops ("Orient -> Decision Point(s) -> Arrival")
 * requiring ZERO indoor GPS, ZERO Bluetooth beacons, ZERO map rotation, and ZERO compass jargon.
 */

import { allNavNodes } from "./router";
import { getZonePhoto, TRANSITION_PHOTOS, ZONE_PHOTOS, type ZonePhoto } from "./zonePhotos";

/** First candidate photo not already used in this leg, so no route ever repeats an image. */
function pickDistinct(candidates: ZonePhoto[], used: string[]): ZonePhoto {
  return candidates.find((c) => !used.includes(c.src)) ?? candidates[candidates.length - 1];
}

export type HopStage = "orient" | "decision" | "arrival";

export type HopOverlayType =
  | "arrow-left"
  | "arrow-right"
  | "arrow-straight"
  | "highlight-ring"
  | "check-badge";

export interface HopOverlay {
  type: HopOverlayType;
  xPct: number; // 12..88 horizontal anchor over the photo
  yPct: number; // 18..82 vertical anchor over the photo
  labelEn?: string;
  labelAr?: string;
}

export interface PhotoHopStep {
  stepNumber: number;
  stage: HopStage;
  imageUrl: string;
  imageAltEn: string;
  imageAltAr: string;
  overlay: HopOverlay;
  anchorCueEn: string;
  anchorCueAr: string;
  actionInstructionEn: string;
  actionInstructionAr: string;
  confirmationCueEn: string;
  confirmationCueAr: string;
}

export interface PhotoHopRoute {
  fromStop: string;
  toStop: string;
  fromLabelEn: string;
  fromLabelAr: string;
  toLabelEn: string;
  toLabelAr: string;
  estimatedWalkTimeEn: string;
  estimatedWalkTimeAr: string;
  accessibilityTagEn: string;
  accessibilityTagAr: string;
  steps: PhotoHopStep[];
}

const nodeById = new Map(allNavNodes.map((n) => [n.id, n]));

/**
 * Sample realistic 3-step mock route exported directly so PhotoHopNavigator works out of the box
 * (Hanging Obelisk Plaza -> Grand Hall Ramesses II -> Grand Staircase).
 */
export const SAMPLE_PHOTO_HOP_ROUTE: PhotoHopRoute = {
  fromStop: "Z01",
  toStop: "Z03",
  fromLabelEn: "Hanging Obelisk Plaza",
  fromLabelAr: "ساحة المسلة المعلقة",
  toLabelEn: "Grand Staircase",
  toLabelAr: "الدرج العظيم",
  estimatedWalkTimeEn: "~4 min walk",
  estimatedWalkTimeAr: "حوالي 4 دقائق سيراً",
  accessibilityTagEn: "Flat path • Glass Lift • Step-free",
  accessibilityTagAr: "مسار مستوٍ • مصعد زجاجي • بدون درجات",
  steps: [
    {
      stepNumber: 1,
      stage: "orient",
      imageUrl: "/images/obelisk.jpg",
      imageAltEn: "Eye-level view of the Hanging Obelisk courtyard facing the main glass entrance",
      imageAltAr: "منظر بمستوى العين للمسلة المعلقة باتجاه المدخل الزجاجي الرئيسي",
      overlay: {
        type: "arrow-straight",
        xPct: 54,
        yPct: 58,
        labelEn: "Main Glass Doors",
        labelAr: "الأبواب الزجاجية",
      },
      anchorCueEn: "Facing the Hanging Obelisk with the stone facade ahead…",
      anchorCueAr: "أمامك المسلة المعلقة والواجهة الحجرية للمتحف…",
      actionInstructionEn: "…walk straight through the tall shaded glass entrance doors.",
      actionInstructionAr: "…سر مباشرة عبر الأبواب الزجاجية العالية المظللة.",
      confirmationCueEn: "You'll feel cool air and see the 12m Ramesses II statue straight ahead.",
      confirmationCueAr: "ستشعر بالهواء البارد وترى تمثال رمسيس الثاني العملاق أمامك مباشرة.",
    },
    {
      stepNumber: 2,
      stage: "decision",
      imageUrl: "/images/ramesses.jpg",
      imageAltEn: "Eye-level view of Ramesses II in the Grand Hall pointing past his left side",
      imageAltAr: "منظر تمثال رمسيس الثاني بالبهو العظيم نحو المصعد الزجاجي",
      overlay: {
        type: "arrow-right",
        xPct: 68,
        yPct: 54,
        labelEn: "Glass Lift & Escalator",
        labelAr: "المصعد الزجاجي والسلم",
      },
      anchorCueEn: "Standing in front of the colossal Ramesses II statue…",
      anchorCueAr: "عند الوقوف أمام تمثال رمسيس الثاني الضخم…",
      actionInstructionEn: "…curve past his right shoulder to the parallel Glass Elevator.",
      actionInstructionAr: "…اتجه يمين التمثال نحو المصعد الزجاجي الموازي للدرج.",
      confirmationCueEn: "You'll see giant royal statues rising toward a huge bright glass window.",
      confirmationCueAr: "سترى التماثيل الملكية تصعد نحو النافذة الزجاجية المضيئة.",
    },
    {
      stepNumber: 3,
      stage: "arrival",
      imageUrl: "/images/staircase.jpg",
      imageAltEn: "Arrival at the Grand Staircase looking out toward the Giza Pyramids",
      imageAltAr: "الوصول إلى الدرج العظيم وإطلالة الأهرامات",
      overlay: {
        type: "check-badge",
        xPct: 50,
        yPct: 44,
        labelEn: "Arrived · Grand Staircase",
        labelAr: "وصلت · الدرج العظيم",
      },
      anchorCueEn: "Stepping off the glass elevator onto the upper landing…",
      anchorCueAr: "عند الخروج من المصعد الزجاجي إلى السطح العلوي…",
      actionInstructionEn: "…pause right by the stone balustrade facing the glass wall.",
      actionInstructionAr: "…توقف أمام الواجهة الزجاجية العريضة للاستمتاع بالمشهد.",
      confirmationCueEn: "All three Giza Pyramids frame directly across the horizon—you've arrived!",
      confirmationCueAr: "ستظهر أهرامات الجيزة الثلاثة مباشرة في الأفق أمامك—لقد وصلت!",
    },
  ],
};

interface ZoneVisualAnchor {
  orientEn: string;
  orientAr: string;
  doorCueEn: string;
  doorCueAr: string;
  arriveConfirmEn: string;
  arriveConfirmAr: string;
  arriveActionEn: string;
  arriveActionAr: string;
  ringPos: { x: number; y: number };
}

const ZONE_ANCHORS: Record<string, ZoneVisualAnchor> = {
  GATE2: {
    orientEn: "Passing through Gate 2 security and ticket turnstiles…",
    orientAr: "بعد عبور بوابة 2 وفحص التذاكر…",
    doorCueEn: "Follow the wide limestone walkway toward the towering stone pyramid facade.",
    doorCueAr: "اتبع الممر الحجري الواسع نحو الواجهة الهرمية الشاهقة.",
    arriveActionEn: "Follow the shaded exit lane straight to Official Rideshare Bay B-04.",
    arriveActionAr: "اتبع الممر المظلل مباشرة نحو موقف أوبر الرسمي عند بوابة 2.",
    arriveConfirmEn: "You'll see the official Gate 2 pickup signs straight ahead.",
    arriveConfirmAr: "سترى لوحات موقف التوصيل الرسمي لبوابة 2 أمامك مباشرة.",
    ringPos: { x: 50, y: 55 },
  },
  Z01: {
    orientEn: "Facing the floating granite Hanging Obelisk in the sunlit courtyard…",
    orientAr: "أمامك المسلة الجرانيتية المعلقة في الساحة المشمسة…",
    doorCueEn: "Walk directly toward the tall glass entrance doors under the shaded canopy.",
    doorCueAr: "اتجه مباشرة نحو الأبواب الزجاجية العالية تحت المظلة الحجرية.",
    arriveActionEn: "Step onto the glass viewing ring directly underneath the suspended granite base.",
    arriveActionAr: "قف على الدائرة الزجاجية أسفل قاعدة المسلة المعلقة مباشرة.",
    arriveConfirmEn: "Look straight up—Ramesses II's royal cartouche glows right above you!",
    arriveConfirmAr: "انظر للأعلى مباشرة—سترى خرطوش رمسيس الثاني محفوراً تحت القاعدة!",
    ringPos: { x: 50, y: 42 },
  },
  Z02: {
    orientEn: "Standing beside the 12-meter Ramesses II colossus in the Grand Hall…",
    orientAr: "بجوار تمثال رمسيس الثاني العملاق في قلب البهو العظيم…",
    doorCueEn: "Look toward the soaring concrete spine and glass elevator bays.",
    doorCueAr: "انظر نحو الدرج العظيم ومصاعد الزجاج الموازية له.",
    arriveActionEn: "Step into the shaded center of the Grand Hall facing the towering red granite statue.",
    arriveActionAr: "ادخل قلب البهو المظلل مباشرة أمام التمثال الجرانيتي العملاق.",
    arriveConfirmEn: "The massive 83-ton Ramesses II colossus rises directly in front of you.",
    arriveConfirmAr: "تمثال رمسيس الثاني (83 طناً) يقف شامخاً أمامك مباشرة.",
    ringPos: { x: 50, y: 46 },
  },
  Z03: {
    orientEn: "Looking out from the Grand Staircase landing toward the Pyramids window…",
    orientAr: "على الدرج العظيم باتجاه نافذة الأهرامات البانورامية…",
    doorCueEn: "Follow the smooth gallery concourse right past the top royal statues.",
    doorCueAr: "اتبع الممر العلوي المستوي خلف التماثيل الملكية في القمة.",
    arriveActionEn: "Ride the parallel Glass Elevator up and step toward the panoramic glass wall.",
    arriveActionAr: "اصعد بالمصعد الزجاجي الموازي وتقدم نحو النافذة البانورامية.",
    arriveConfirmEn: "You'll see royal statues on both sides and the Giza Pyramids straight ahead.",
    arriveConfirmAr: "سترى التماثيل الملكية على الجانبين وأهرامات الجيزة أمامك مباشرة.",
    ringPos: { x: 50, y: 45 },
  },
  Z08: {
    orientEn: "Exiting Tutankhamun's darkened twin wings onto the bright upper concourse…",
    orientAr: "عند الخروج من جناحي توت عنخ آمون إلى الممر العلوي المضيء…",
    doorCueEn: "Follow the bright floor markers toward the express atrium elevator.",
    doorCueAr: "اتبع علامات الأرضية الواضحة نحو المصعد السريع للبهو.",
    arriveActionEn: "Enter through the dark bronze portal signed 'Tutankhamun' (no flash/photos).",
    arriveActionAr: "ادخل عبر البوابة البرونزية الداكنة المكتوب عليها «توت عنخ آمون».",
    arriveConfirmEn: "You'll see the glowing ceiling 'Path of the Sun' guiding you forward.",
    arriveConfirmAr: "سترى مسار الشمس المضيء في السقف يرشدك داخل القاعة.",
    ringPos: { x: 52, y: 48 },
  },
  Z09: {
    orientEn: "Leaving the cedar-scented Khufu's Boats Pavilion through the main doors…",
    orientAr: "عند الخروج من جناح مراكب خوفو عبر الأبواب الرئيسية…",
    doorCueEn: "Follow the shaded walkway (or free museum buggy) back to the Grand Hall.",
    doorCueAr: "اتبع الممر المظلل (أو عربة المتحف المجانية) ع عائداً إلى البهو العظيم.",
    arriveActionEn: "Follow the shaded stone walkway out to the dedicated Khufu Boats Pavilion.",
    arriveActionAr: "اتبع الممر الحجري المظلل مباشرة نحو مبنى مراكب خوفو المستقل.",
    arriveConfirmEn: "The dramatic 43-meter cedarwood Solar Boat fills the gallery ahead!",
    arriveConfirmAr: "سيظهر أمامك مركب خوفو الخشبي العملاق بطول 43 متراً!",
    ringPos: { x: 50, y: 50 },
  },
  COMM: {
    orientEn: "Standing in the sunlit Commercial Atrium near Zooba and 30 North…",
    orientAr: "في المنطقة التجارية المضيئة بالقرب من زوبة و30 North…",
    doorCueEn: "Walk past the shaded café tables back toward the towering Ramesses II atrium.",
    doorCueAr: "سر بمحاذاة مقاعد الكافيهات المظللة عائداً نحو بهو رمسيس الثاني.",
    arriveActionEn: "Step out of the ground-floor atrium lift straight toward the cafés & seating.",
    arriveActionAr: "اخرج من مصعد الطابق الأرضي مباشرة نحو منطقة المطاعم والمقاعد.",
    arriveConfirmEn: "You'll spot 30 North specialty coffee, Zooba, and cool shaded benches right here.",
    arriveConfirmAr: "ستجد قهوة 30 North ومطعم زوبة ومقاعد الاستراحة المظللة أمامك مباشرة.",
    ringPos: { x: 54, y: 54 },
  },
  GARDENS: {
    orientEn: "Standing along the quiet palm walkway of the Temple Garden…",
    orientAr: "على ممر النخيل الهادئ في حديقة المعبد…",
    doorCueEn: "Follow the flat stone path straight back toward the Hanging Obelisk plaza.",
    doorCueAr: "اتبع الممر الحجري المستوي عائداً نحو ساحة المسلة المعلقة.",
    arriveActionEn: "Pass through the wide courtyard glass doors into the shaded palm walkway.",
    arriveActionAr: "اعبر الأبواب الزجاجية الواسعة إلى ممر النخيل والحديقة الهادئة.",
    arriveConfirmEn: "Quiet limestone benches, palms, and open Pyramid views welcome you here.",
    arriveConfirmAr: "ستجد مقاعد حجرية هادئة ونخيلاً وإطلالة مفتوحة على الأهرامات.",
    ringPos: { x: 50, y: 52 },
  },
  CAVE_01: {
    orientEn: "Stepping out of the warm low-lit Deir el-Medina alcove…",
    orientAr: "عند الخروج من كهف دير المدينة ذي الإضاءة الدافئة…",
    doorCueEn: "Step back onto the main bright gallery walkway right outside the stone arch.",
    doorCueAr: "ارجع خطوات قليلة إلى الممر الرئيسي المضيء خارج القوس الحجري.",
    arriveActionEn: "Turn into the recessed dark-stone archway signed 'Cave 1: Deir el-Medina'.",
    arriveActionAr: "ادخل عبر القوس الحجري المنحوت المكتوب عليه «دير المدينة».",
    arriveConfirmEn: "The sound hushes immediately as warm golden spotlights reveal the artisans' tools.",
    arriveConfirmAr: "سيهدأ الصوت فوراً وتظهر أدوات ورسومات عمال المقابر في إضاءة دافئة.",
    ringPos: { x: 50, y: 48 },
  },
  CAVE_02: {
    orientEn: "Stepping out of the hushed Valley of the Kings rock-cut chamber…",
    orientAr: "عند الخروج من كهف وادي الملوك الهادئ…",
    doorCueEn: "Follow the level gallery floor back toward the main stone corridor.",
    doorCueAr: "اتبع أرضية القاعة المستوية عائداً نحو الممر الرئيسي.",
    arriveActionEn: "Enter the carved stone portal signed 'Cave 2: Valley of the Kings'.",
    arriveActionAr: "ادخل عبر البوابة الصخرية المنحوتة المكتوب عليها «وادي الملوك».",
    arriveConfirmEn: "Dramatic tomb lighting and quiet seating greet you inside.",
    arriveConfirmAr: "تستقبلك أجواء المقابر الملكية الهادئة ومقاعد الاستراحة بالداخل.",
    ringPos: { x: 50, y: 48 },
  },
  CAVE_03: {
    orientEn: "Leaving the quiet acoustic alcove of the Priestesses of Hathor…",
    orientAr: "عند مغادرة الملاذ الصوتي الهادئ لكاهنات حتحور…",
    doorCueEn: "Walk straight out onto the bright Middle Kingdom gallery concourse.",
    doorCueAr: "اخرج مباشرة إلى ممر قاعات الدولة الوسطى المضيء.",
    arriveActionEn: "Step through the recessed alcove off Main Galleries 4–6 signed 'Hathor'.",
    arriveActionAr: "ادخل الكهف الهادئ المتفرع من القاعات 4–6 والمشار إليه باسم «حتحور».",
    arriveConfirmEn: "Notice the immediate acoustic calm and warm lighting around Hathor's emblems.",
    arriveConfirmAr: "ستشعر فوراً بالهدوء الصوتي الفريد والإضاءة الدافئة حول آثار حتحور.",
    ringPos: { x: 50, y: 48 },
  },
  CAVE_04: {
    orientEn: "Stepping out of the deep-blue Underwater Alexandria gallery…",
    orientAr: "عند الخروج من قاعة الإسكندرية الغارقة ذات الإضاءة الزرقاء…",
    doorCueEn: "Follow the smooth gallery corridor back toward the central upper concourse.",
    doorCueAr: "اتبع الممر المستوي عائداً نحو الممر العلوي الرئيسي.",
    arriveActionEn: "Continue past Main Galleries 10–12 into the deep-blue sunken harbor chamber.",
    arriveActionAr: "واصل بعد القاعات 10–12 إلى القاعة البحرية الزرقاء للإسكندرية الغارقة.",
    arriveConfirmEn: "Cool oceanic lighting and monumental submerged sculptures surround you.",
    arriveConfirmAr: "تحيط بك الإضاءة البحرية الهادئة والتماثيل الغارقة الضخمة.",
    ringPos: { x: 50, y: 48 },
  },
};

function getAnchor(zoneId: string): ZoneVisualAnchor {
  if (ZONE_ANCHORS[zoneId]) return ZONE_ANCHORS[zoneId];
  const n = nodeById.get(zoneId);
  const en = n?.label_en ?? zoneId;
  const ar = n?.label_ar ?? zoneId;
  return {
    orientEn: `Standing inside ${en}…`,
    orientAr: `أنت الآن داخل ${ar}…`,
    doorCueEn: "Follow the wide, flat museum corridor toward the central glass atrium signs.",
    doorCueAr: "اتبع الممر الواسع المستوي نحو اللوحات الإرشادية للبهو الرئيسي.",
    arriveActionEn: `Follow the illuminated doorway sign directly into ${en}.`,
    arriveActionAr: `اتبع اللوحة المضيئة مباشرة إلى داخل ${ar}.`,
    arriveConfirmEn: `You'll see the ${en} title wall directly ahead—you've arrived!`,
    arriveConfirmAr: `سترى لوحة ${ar} أمامك مباشرة—لقد وصلت!`,
    ringPos: { x: 50, y: 48 },
  };
}

/**
 * Dynamically builds a crisp 3-step (same floor) or 4-step (multi-floor elevator/ramp)
 * eye-level PhotoHopRoute between ANY two GEM stops—zero compass words, 100% landmark-anchored.
 */
export function buildPhotoHopRoute(
  fromId: string,
  toId: string,
  walkMin: number,
  stepFree: boolean
): PhotoHopRoute {
  if (fromId === "Z01" && toId === "Z03") {
    return SAMPLE_PHOTO_HOP_ROUTE;
  }

  const fromNode = nodeById.get(fromId);
  const toNode = nodeById.get(toId);
  const fromLevel = fromNode?.level ?? 0;
  const toLevel = toNode?.level ?? 0;
  const fromLabelEn = fromNode?.label_en ?? fromId;
  const fromLabelAr = fromNode?.label_ar ?? fromId;
  const toLabelEn = toNode?.label_en ?? toId;
  const toLabelAr = toNode?.label_ar ?? toId;

  const fromAnchor = getAnchor(fromId);
  const toAnchor = getAnchor(toId);
  const fromPhoto = getZonePhoto(fromId);
  const toPhoto = getZonePhoto(toId);
  const levelDiff = toLevel - fromLevel;

  const accessEn =
    levelDiff !== 0
      ? stepFree
        ? `Glass Lift (L${fromLevel} → L${toLevel}) • Step-free`
        : `Escalator or Glass Lift (L${fromLevel} → L${toLevel})`
      : "Flat corridor • Step-free";

  const accessAr =
    levelDiff !== 0
      ? stepFree
        ? `مصعد زجاجي (ط${fromLevel} ← ط${toLevel}) • بدون درجات`
        : `سلم كهربائي أو مصعد زجاجي (ط${fromLevel} ← ط${toLevel})`
      : "ممر مستوٍ • بدون درجات";

  const safeMin = Math.max(2, walkMin || 3);
  const steps: PhotoHopStep[] = [];

  // STEP 1: ORIENT (What the visitor literally sees right now!)
  steps.push({
    stepNumber: 1,
    stage: "orient",
    imageUrl: fromPhoto.src,
    imageAltEn: fromPhoto.alt_en,
    imageAltAr: fromPhoto.alt_ar,
    overlay: {
      type: levelDiff > 0 ? "arrow-right" : levelDiff < 0 ? "arrow-left" : "arrow-straight",
      xPct: levelDiff > 0 ? 64 : levelDiff < 0 ? 36 : 52,
      yPct: 56,
      labelEn: `Leave ${fromLabelEn}`,
      labelAr: `غادر ${fromLabelAr}`,
    },
    anchorCueEn: fromAnchor.orientEn,
    anchorCueAr: fromAnchor.orientAr,
    actionInstructionEn: fromAnchor.doorCueEn,
    actionInstructionAr: fromAnchor.doorCueAr,
    confirmationCueEn:
      levelDiff !== 0
        ? `Look for the glowing Glass Elevator sign marked Level ${toLevel}.`
        : `You'll see clear overhead signs pointing toward ${toLabelEn}.`,
    confirmationCueAr:
      levelDiff !== 0
        ? `ابحث عن لوحة المصعد الزجاجي المضيئة المتجهة إلى الطابق ${toLevel}.`
        : `سترى لوحات إرشادية واضحة تشير نحو ${toLabelAr}.`,
  });

  // STEP 2: DECISION POINT (Elevator / Grand Staircase if changing floor, OR landmark turn if same floor)
  if (levelDiff !== 0) {
    const goingUp = levelDiff > 0;
    const midPhoto = TRANSITION_PHOTOS.glassLift.src;
    steps.push({
      stepNumber: 2,
      stage: "decision",
      imageUrl: midPhoto,
      imageAltEn: goingUp
        ? "Parallel glass elevator ascending beside the Grand Staircase"
        : "Atrium glass elevator descending to the Grand Hall",
      imageAltAr: goingUp
        ? "المصعد الزجاجي الموازي الصاعد بجانب الدرج العظيم"
        : "المصعد الزجاجي النازل إلى البهو العظيم",
      overlay: {
        type: "highlight-ring",
        xPct: goingUp ? 56 : 44,
        yPct: goingUp ? 42 : 58,
        labelEn: goingUp ? `Lift Up → Level ${toLevel}` : `Lift Down → Level ${toLevel}`,
        labelAr: goingUp ? `مصعد صعوداً ← ط${toLevel}` : `مصعد نزولاً ← ط${toLevel}`,
      },
      anchorCueEn: goingUp
        ? "At the tall glass elevator bay beside the stone staircase…"
        : "At the upper concourse glass elevator doors…",
      anchorCueAr: goingUp
        ? "أمام بوابة المصعد الزجاجي بجانب الدرج الحجري…"
        : "أمام أبواب المصعد الزجاجي في الممر العلوي…",
      actionInstructionEn: goingUp
        ? `…ride the Glass Lift UP to Level ${toLevel} (no stairs needed).`
        : `…ride the Glass Lift DOWN to Level ${toLevel} (step-free).`,
      actionInstructionAr: goingUp
        ? `…اصعد بالمصعد الزجاجي إلى الطابق ${toLevel} (بدون أي درجات).`
        : `…انزل بالمصعد الزجاجي إلى الطابق ${toLevel} (بدون درجات).`,
      confirmationCueEn:
        toLevel === 2
          ? "Doors open onto the wide upper gallery concourse facing the main halls."
          : toLevel === 1
          ? "Doors open beside the colossal statues with the Pyramids window ahead."
          : "Doors open onto the cool shaded Ground Atrium level.",
      confirmationCueAr:
        toLevel === 2
          ? "تفتح الأبواب مباشرة على ممر القاعات الرئيسية الواسع."
          : toLevel === 1
          ? "تفتح الأبواب بجانب التماثيل الملكية وإطلالة الأهرامات أمامك."
          : "تفتح الأبواب على الطابق الأرضي المظلل والبهو العظيم.",
    });

    // Optional Step 3 Decision Point when entering a Recessed Cave Gallery or Boats Pavilion
    if (toId.startsWith("CAVE_") || toId === "Z09" || toId === "COMM") {
      const approach = pickDistinct(
        [
          toId === "Z09" ? TRANSITION_PHOTOS.khufuWalkway : TRANSITION_PHOTOS.upperConcourse,
          ZONE_PHOTOS.Z02,
          ZONE_PHOTOS.Z01,
        ],
        [fromPhoto.src, toPhoto.src, midPhoto]
      );
      steps.push({
        stepNumber: 3,
        stage: "decision",
        imageUrl: approach.src,
        imageAltEn: approach.alt_en,
        imageAltAr: approach.alt_ar,
        overlay: {
          type: toId.startsWith("CAVE_") ? "arrow-left" : "arrow-straight",
          xPct: toId.startsWith("CAVE_") ? 44 : 52,
          yPct: 52,
          labelEn: toLabelEn,
          labelAr: toLabelAr,
        },
        anchorCueEn: `Stepping out of the Level ${toLevel} elevator doors…`,
        anchorCueAr: `عند الخروج من أبواب مصعد الطابق ${toLevel}…`,
        actionInstructionEn: toAnchor.arriveActionEn,
        actionInstructionAr: toAnchor.arriveActionAr,
        confirmationCueEn: `You'll see the dedicated entrance threshold for ${toLabelEn} just ahead.`,
        confirmationCueAr: `سترى المدخل الخاص بـ ${toLabelAr} أمامك مباشرة.`,
      });
    }
  } else {
    // Same floor 3-step storyboard: Step 2 is the clear visual archway/turn decision point
    const decision = pickDistinct(
      [
        ...(toId === "Z08" ? [TRANSITION_PHOTOS.tutPortal] : []),
        ...(toId === "Z09" ? [TRANSITION_PHOTOS.khufuWalkway] : []),
        ...(toLevel === 2 ? [TRANSITION_PHOTOS.upperConcourse] : []),
        ZONE_PHOTOS.Z02,
        ZONE_PHOTOS.Z01,
        ZONE_PHOTOS.GATE2,
      ],
      [fromPhoto.src, toPhoto.src]
    );
    steps.push({
      stepNumber: 2,
      stage: "decision",
      imageUrl: decision.src,
      imageAltEn: decision.alt_en,
      imageAltAr: decision.alt_ar,
      overlay: {
        type: "arrow-straight",
        xPct: 50,
        yPct: 50,
        labelEn: `Toward ${toLabelEn}`,
        labelAr: `نحو ${toLabelAr}`,
      },
      anchorCueEn: `Staying on Level ${toLevel} along the flat gallery floor…`,
      anchorCueAr: `مع البقاء في نفس الطابق ${toLevel} على الممر المستوي…`,
      actionInstructionEn: toAnchor.arriveActionEn,
      actionInstructionAr: toAnchor.arriveActionAr,
      confirmationCueEn: `Watch for the illuminated ${toLabelEn} wall sign directly ahead.`,
      confirmationCueAr: `راقب اللوحة المضيئة باسم ${toLabelAr} أمامك مباشرة.`,
    });
  }

  // FINAL STEP: ARRIVAL
  steps.push({
    stepNumber: steps.length + 1,
    stage: "arrival",
    imageUrl: toPhoto.src,
    imageAltEn: toPhoto.alt_en,
    imageAltAr: toPhoto.alt_ar,
    overlay: {
      type: "check-badge",
      xPct: toAnchor.ringPos.x,
      yPct: toAnchor.ringPos.y,
      labelEn: `Arrived · ${toLabelEn}`,
      labelAr: `وصلت · ${toLabelAr}`,
    },
    anchorCueEn: `You are now standing at ${toLabelEn} (Level ${toLevel})…`,
    anchorCueAr: `أنت الآن في قلب ${toLabelAr} (الطابق ${toLevel})…`,
    actionInstructionEn: "Look up from your phone and take in the space around you.",
    actionInstructionAr: "ارفع نظرك عن الهاتف واستمتع بالتفاصيل الحقيقية حولك.",
    confirmationCueEn: toAnchor.arriveConfirmEn,
    confirmationCueAr: toAnchor.arriveConfirmAr,
  });

  return {
    fromStop: fromId,
    toStop: toId,
    fromLabelEn,
    fromLabelAr,
    toLabelEn,
    toLabelAr,
    estimatedWalkTimeEn: `~${safeMin} min walk`,
    estimatedWalkTimeAr: `حوالي ${safeMin} دقائق سيراً`,
    accessibilityTagEn: accessEn,
    accessibilityTagAr: accessAr,
    steps,
  };
}
