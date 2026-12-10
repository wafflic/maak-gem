"use client";

import { useMemo, useState } from "react";
import { useLang } from "../lib/i18n";
import { useBardySession } from "../lib/scrollStore";
import {
  buildUberDeepLink,
  computeReturnTimeFromSlot,
} from "../lib/egyptNextDestinations";

interface AreaOption {
  id: string;
  en: string;
  ar: string;
  keywords: string[];
  uberEgp: string;
  uberUsd: string;
  uberMin: string;
  metroStepsEn: string;
  metroStepsAr: string;
  metroTotalEgp: string;
  metroMin: string;
}

const CAIRO_AREAS: AreaOption[] = [
  {
    id: "downtown",
    en: "Downtown / Tahrir",
    ar: "وسط البلد / التحرير",
    keywords: ["downtown", "tahrir", "nile", "ritz", "kempinski", "garden city", "four seasons", "ramses", "وسط البلد", "التحرير"],
    uberEgp: "190–260 EGP",
    uberUsd: "~$4–$5",
    uberMin: "25–38 min",
    metroStepsEn:
      "Metro Line 2 (Sadat → Giza Station, 10 EGP · 14 min) + short Uber/shuttle hop to Gate 2 (~75 EGP · 12 min).",
    metroStepsAr:
      "مترو الخط الثاني (السادات ← محطة الجيزة، 10 ج.م · 14 دقيقة) + أوبر قصير لبوابة 2 (~75 ج.م · 12 دقيقة).",
    metroTotalEgp: "~85 EGP",
    metroMin: "30–35 min",
  },
  {
    id: "zamalek",
    en: "Zamalek / Mohandessin",
    ar: "الزمالك / المهندسين",
    keywords: ["zamalek", "mohandessin", "dokki", "agouza", "marriott", "sofitel", "gezira", "الزمالك", "المهندسين", "الدقي"],
    uberEgp: "170–235 EGP",
    uberUsd: "~$3.5–$4.8",
    uberMin: "22–35 min",
    metroStepsEn:
      "Metro Line 3 (Safaa Hegazy → Cairo Univ.) → Line 2 to Giza Station (15 EGP) + 12 min hop to Gate 2 (~75 EGP).",
    metroStepsAr:
      "مترو الخط الثالث (صفاء حجازي ← جامعة القاهرة) ثم الخط الثاني لمحطة الجيزة (15 ج.م) + أوبر قصير لبوابة 2.",
    metroTotalEgp: "~90 EGP",
    metroMin: "35–42 min",
  },
  {
    id: "giza",
    en: "Giza / Pyramids / Haram",
    ar: "الجيزة / الأهرامات / الهرم",
    keywords: ["giza", "pyramid", "haram", "mena house", "marriott mena", "remaya", "الجيزة", "الأهرامات", "الهرم"],
    uberEgp: "75–115 EGP",
    uberUsd: "~$1.5–$2.3",
    uberMin: "10–16 min",
    metroStepsEn:
      "From Giza Metro Station (Line 2), take the official Giza–Pyramids shuttle or local hop straight to GEM Gate 2.",
    metroStepsAr:
      "من محطة مترو الجيزة (الخط الثاني)، استقل حافلة المتحف أو أوبر قصير مباشرة إلى بوابة 2.",
    metroTotalEgp: "~65 EGP",
    metroMin: "15–20 min",
  },
  {
    id: "zayed",
    en: "Sheikh Zayed / 6th of October",
    ar: "الشيخ زايد / 6 أكتوبر",
    keywords: ["zayed", "sheikh zayed", "october", "6th", "6 of october", "arkan", "mall of arabia", "mall of egypt", "زايد", "أكتوبر"],
    uberEgp: "130–195 EGP",
    uberUsd: "~$2.6–$3.9",
    uberMin: "18–28 min",
    metroStepsEn:
      "Take Mwasalat Misr / Monorail corridor bus toward Remaya Square (~20 EGP), then 5-min hop to Gate 2 (~45 EGP).",
    metroStepsAr:
      "استقل مواصلات مصر نحو ميدان الرماية (~20 ج.م) ثم توصيلة 5 دقائق إلى بوابة 2 (~45 ج.م).",
    metroTotalEgp: "~65 EGP",
    metroMin: "30–38 min",
  },
  {
    id: "maadi",
    en: "Maadi / Degla",
    ar: "المعادي / دجلة",
    keywords: ["maadi", "degla", "zahraa", "mokattam", "المعادي", "دجلة", "المقطم"],
    uberEgp: "230–310 EGP",
    uberUsd: "~$4.6–$6.2",
    uberMin: "30–45 min",
    metroStepsEn:
      "Metro Line 1 (Maadi → Sadat) → Line 2 to Giza Station (15 EGP · 25 min) + 12 min Uber/shuttle to Gate 2 (~75 EGP).",
    metroStepsAr:
      "مترو الخط الأول (المعادي ← السادات) ثم الخط الثاني لمحطة الجيزة (15 ج.م) + أوبر قصير لبوابة 2 (~75 ج.م).",
    metroTotalEgp: "~90 EGP",
    metroMin: "42–50 min",
  },
  {
    id: "heliopolis",
    en: "Heliopolis / Nasr City",
    ar: "مصر الجديدة / مدينة نصر",
    keywords: ["heliopolis", "nasr city", "korba", "masr el gedida", "sheraton", "مصر الجديدة", "مدينة نصر", "الكوربة"],
    uberEgp: "290–395 EGP",
    uberUsd: "~$5.8–$7.9",
    uberMin: "40–58 min",
    metroStepsEn:
      "Metro Line 3 (Heliopolis / Al-Ahram → Cairo Univ.) → Line 2 Giza Station (20 EGP) + 12 min hop to Gate 2 (~75 EGP).",
    metroStepsAr:
      "مترو الخط الثالث (هليوبوليس / الأهرام ← جامعة القاهرة) ثم الخط الثاني لمحطة الجيزة (20 ج.م) + أوبر قصير لبوابة 2.",
    metroTotalEgp: "~95 EGP",
    metroMin: "52–65 min",
  },
  {
    id: "new_cairo",
    en: "New Cairo / 5th Settlement / AUC",
    ar: "القاهرة الجديدة / التجمع الخامس / AUC",
    keywords: ["new cairo", "tagamoa", "settlement", "auc", "rehab", "madinaty", "التجمع", "القاهرة الجديدة", "الرحاب", "مدينتي"],
    uberEgp: "360–490 EGP",
    uberUsd: "~$7.2–$9.8",
    uberMin: "45–65 min",
    metroStepsEn:
      "Take Mwasalat Misr / Uber to Adly Mansour or Rod El-Farag Line 3 → Giza Station (20 EGP) + short hop to Gate 2.",
    metroStepsAr:
      "استقل مواصلات مصر أو مترو الخط الثالث ← محطة الجيزة (20 ج.م) + أوبر قصير لبوابة 2.",
    metroTotalEgp: "~130 EGP",
    metroMin: "65–75 min",
  },
  {
    id: "airport",
    en: "Cairo Airport (CAI)",
    ar: "مطار القاهرة الدولي",
    keywords: ["airport", "cai", "terminal", "مطار"],
    uberEgp: "420–560 EGP",
    uberUsd: "~$8.5–$11.2",
    uberMin: "50–70 min",
    metroStepsEn:
      "Airport Bus 111 to Adly Mansour / Heliopolis Line 3 → transfer to Line 2 Giza Station (20 EGP) + 12 min hop to Gate 2.",
    metroStepsAr:
      "حافلة المطار 111 إلى مترو الخط الثالث ← التحويل للخط الثاني محطة الجيزة (20 ج.م) + أوبر قصير لبوابة 2.",
    metroTotalEgp: "~120 EGP",
    metroMin: "75–85 min",
  },
];

const PICKUP_TIME_PRESETS_TO_GEM = ["09:00 AM", "10:00 AM", "01:00 PM", "04:45 PM"];
const PICKUP_TIME_PRESETS_FROM_GEM = ["12:30 PM", "02:00 PM", "04:30 PM", "07:30 PM"];

export function matchCairoArea(rawQuery: string): { area: AreaOption; isCustomEstimate: boolean } {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return { area: CAIRO_AREAS[0], isCustomEstimate: false };

  for (const area of CAIRO_AREAS) {
    if (
      area.en.toLowerCase().includes(q) ||
      area.ar.toLowerCase().includes(q) ||
      area.keywords.some((kw) => q.includes(kw) || kw.includes(q))
    ) {
      return { area, isCustomEstimate: false };
    }
  }

  return {
    area: {
      id: "custom",
      en: rawQuery.trim(),
      ar: rawQuery.trim(),
      keywords: [],
      uberEgp: "200–320 EGP",
      uberUsd: "~$4–$6.5",
      uberMin: "28–45 min",
      metroStepsEn:
        "Connect via nearest Cairo Metro station to Line 2 Giza Station (10–20 EGP) + 12-min local Uber/shuttle (~75 EGP) to GEM Gate 2.",
      metroStepsAr:
        "استقل أقرب محطة مترو إلى محطة الجيزة (الخط الثاني، 10–20 ج.م) + أوبر قصير (~75 ج.م) إلى بوابة 2.",
      metroTotalEgp: "~95 EGP",
      metroMin: "38–50 min",
    },
    isCustomEstimate: true,
  };
}

interface TransitGuideCardProps {
  direction: "to_gem" | "from_gem";
}

export function TransitGuideCard({ direction }: TransitGuideCardProps) {
  const { t } = useLang();
  const { state, plan, scheduleUberRide, cancelScheduledUber } = useBardySession();
  const isToGem = direction === "to_gem";
  const scheduledRide = isToGem ? state.scheduledArrivalUber : state.scheduledReturnUber;

  const [typedArea, setTypedArea] = useState(
    scheduledRide?.placeLabel ||
      state.scheduledArrivalUber?.placeLabel ||
      "Downtown / Tahrir"
  );
  const [dateChoice, setDateChoice] = useState<"Today" | "Tomorrow">(
    (scheduledRide?.dateLabel as "Today" | "Tomorrow") ||
      (state.bookedTicket?.visitDate as "Today" | "Tomorrow") ||
      "Today"
  );
  const [pickupTime, setPickupTime] = useState(
    scheduledRide?.pickupTime ||
      (isToGem
        ? "09:45 AM"
        : computeReturnTimeFromSlot(
            state.bookedTicket?.entrySlot ?? "10:30 AM",
            plan.totalWalkMin + plan.totalDwellMin
          ))
  );
  const [autoScheduleReturn, setAutoScheduleReturn] = useState(true);

  const listId = `cairo-areas-${direction}`;
  const { area, isCustomEstimate } = useMemo(
    () => matchCairoArea(typedArea),
    [typedArea]
  );

  const placeClean = typedArea.trim() || "Downtown / Tahrir";
  const uberUrl = buildUberDeepLink({
    direction,
    placeLabel: placeClean,
  });

  const autoReturnTime = computeReturnTimeFromSlot(
    pickupTime,
    plan.totalWalkMin + plan.totalDwellMin + 30
  );

  const handleScheduleAdvance = () => {
    scheduleUberRide({
      direction,
      placeLabel: placeClean,
      dateLabel: dateChoice,
      pickupTime,
      estimatedFareEgp: area.uberEgp,
      estimatedFareUsd: area.uberUsd,
      estimatedDuration: area.uberMin,
      uberReserveUrl: uberUrl,
    });

    // When booking arrival to GEM, optionally lock in their return Uber in advance at the exact same tap!
    if (isToGem && autoScheduleReturn) {
      scheduleUberRide({
        direction: "from_gem",
        placeLabel: placeClean,
        dateLabel: dateChoice,
        pickupTime: autoReturnTime,
        estimatedFareEgp: area.uberEgp,
        estimatedFareUsd: area.uberUsd,
        estimatedDuration: area.uberMin,
        uberReserveUrl: buildUberDeepLink({
          direction: "from_gem",
          placeLabel: placeClean,
        }),
      });
    }
  };

  const presets = isToGem ? PICKUP_TIME_PRESETS_TO_GEM : PICKUP_TIME_PRESETS_FROM_GEM;

  return (
    <div className="rounded-2xl bg-alabaster/90 border border-black/10 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-editorial text-lg font-bold text-obsidian">
            {isToGem
              ? t("Book Your Uber to GEM in Advance (+ Return Ride)", "احجز أوبر للمتحف مقدماً (+ رحلة العودة)")
              : t("Your Advance Return Uber from GEM Gate 2", "رحلة أوبر العودة المحجوزة مقدماً من بوابة 2")}
          </h3>
          <p className="text-xs text-stone">
            {isToGem
              ? t(
                  "Schedule your pickup to Gate 2 in advance—and automatically lock in your return Uber for when your walk finishes.",
                  "احجز توصيلتك لبوابة 2 مقدماً — وثبّت رحلة العودة تلقائياً بمجرد انتهاء جولتك."
                )
              : t(
                  "Scheduled at Gate 2 (Remayah Sq) pickup bay. Edit your destination or time anytime.",
                  "مجدولة عند موقف أوبر بوابة 2 (ميدان الرماية). يمكنك تعديل الوجهة أو الوقت في أي لحظة."
                )}
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs w-full sm:w-auto">
          <span className="font-semibold text-stone shrink-0">
            {isToGem ? t("From:", "من:") : t("To:", "إلى:")}
          </span>
          <input
            type="text"
            list={listId}
            value={typedArea}
            onChange={(e) => setTypedArea(e.target.value)}
            placeholder={t(
              "Type hotel or area (e.g. Zamalek, Zayed…)",
              "اكتب المنطقة أو الفندق (مثلاً: الزمالك، زايد…)"
            )}
            className="w-full sm:w-60 min-h-[40px] rounded-xl bg-white border border-black/15 px-3 text-xs font-semibold text-obsidian focus:border-teal"
          />
          <datalist id={listId}>
            {CAIRO_AREAS.map((a) => (
              <option key={a.id} value={t(a.en, a.ar)} />
            ))}
          </datalist>
        </label>
      </div>

      {/* Confirmed Advance Uber Reservation Banner (Persisted Across /, /journey, /scroll) */}
      {scheduledRide && (
        <div className="rounded-xl bg-teal/10 border border-teal/35 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-teal flex items-center gap-1.5">
              <span>✓</span>
              <span>
                {isToGem
                  ? t("Arrival Uber Scheduled in Advance", "تم جدولة أوبر الوصول مقدماً")
                  : t("Return Uber Scheduled in Advance", "تم جدولة أوبر العودة مقدماً")}
              </span>
              <span className="font-mono text-[11px] bg-white/80 px-2 py-0.5 rounded-full text-obsidian">
                {scheduledRide.bookingRef}
              </span>
            </p>
            <p className="text-xs text-obsidian font-medium tabular-nums">
              {isToGem
                ? t(
                    `${scheduledRide.placeLabel} → GEM Gate 2 · ${scheduledRide.dateLabel} at ${scheduledRide.pickupTime} · ${scheduledRide.estimatedFareEgp}`,
                    `${scheduledRide.placeLabel} ← بوابة 2 · ${scheduledRide.dateLabel} الساعة ${scheduledRide.pickupTime} · ${scheduledRide.estimatedFareEgp}`
                  )
                : t(
                    `GEM Gate 2 → ${scheduledRide.placeLabel} · ${scheduledRide.dateLabel} at ${scheduledRide.pickupTime} · ${scheduledRide.estimatedFareEgp}`,
                    `بوابة 2 ← ${scheduledRide.placeLabel} · ${scheduledRide.dateLabel} الساعة ${scheduledRide.pickupTime} · ${scheduledRide.estimatedFareEgp}`
                  )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={scheduledRide.uberReserveUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-[34px] px-3.5 rounded-full bg-obsidian text-white hover:bg-teal text-xs font-semibold flex items-center"
            >
              {t("Open in Uber Reserve →", "افتح في أوبر ←")}
            </a>
            <button
              type="button"
              onClick={() => cancelScheduledUber(direction)}
              className="min-h-[34px] px-2.5 text-[11px] font-semibold text-stone hover:text-terracotta underline cursor-pointer"
            >
              {t("Cancel", "إلغاء")}
            </button>
          </div>
        </div>
      )}

      {/* Quick 1-Tap Popular Cairo Area Chips */}
      <div className="flex flex-wrap gap-1.5">
        {CAIRO_AREAS.slice(0, 6).map((a) => {
          const label = t(a.en, a.ar);
          const active = area.id === a.id && !isCustomEstimate;
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => setTypedArea(label)}
              className={`min-h-[30px] px-2.5 rounded-full text-[11px] font-medium border cursor-pointer ${
                active
                  ? "bg-obsidian text-white border-obsidian"
                  : "bg-white text-stone border-black/10 hover:text-obsidian"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Advance Pickup Date & Time Picker */}
      <div className="rounded-xl bg-white border border-black/10 p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-obsidian">
            {t("Schedule Pickup Date & Time", "اختر يوم ووقت الرحلة مقدماً")}
          </span>
          <div className="inline-flex rounded-full bg-alabaster p-0.5 border border-black/10">
            {(["Today", "Tomorrow"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDateChoice(d)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                  dateChoice === d ? "bg-obsidian text-white" : "text-stone"
                }`}
              >
                {d === "Today" ? t("Today", "اليوم") : t("Tomorrow", "غداً")}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {presets.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setPickupTime(slot)}
              className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold border cursor-pointer tabular-nums ${
                pickupTime === slot
                  ? "bg-teal text-white border-teal"
                  : "bg-alabaster text-obsidian border-black/10 hover:border-obsidian/40"
              }`}
            >
              {slot}
            </button>
          ))}
          <input
            type="text"
            aria-label={t("Custom pickup time", "وقت مخصص")}
            value={pickupTime}
            onChange={(e) => setPickupTime(e.target.value)}
            className="w-24 min-h-[32px] rounded-full bg-alabaster border border-black/15 px-3 text-[11px] font-mono font-semibold text-obsidian text-center"
          />
        </div>

        {isToGem && (
          <label className="flex items-center gap-2 text-xs text-obsidian pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={autoScheduleReturn}
              onChange={(e) => setAutoScheduleReturn(e.target.checked)}
              className="w-4 h-4 accent-teal cursor-pointer"
            />
            <span>
              {t(
                `Also schedule my Return Uber from Gate 2 in advance (${autoReturnTime})`,
                `جدولة أوبر العودة من بوابة 2 مقدماً أيضاً (${autoReturnTime})`
              )}
            </span>
          </label>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-3.5">
        {/* Option 1: Advance Uber Reserve with Live Estimated Fare */}
        <div className="rounded-xl bg-white border border-black/10 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-obsidian uppercase tracking-wide">
                {t("Uber Reserve · Book in Advance", "أوبر ريزيرف · حجز مسبق")}
              </span>
              <span className="font-mono text-xs font-bold text-teal bg-teal/10 px-2.5 py-0.5 rounded-full tabular-nums">
                {area.uberEgp} ({area.uberUsd})
              </span>
            </div>
            <p className="text-xs text-stone tabular-nums">
              {isCustomEstimate
                ? t(
                    `Greater Cairo estimate for "${placeClean}" · ${area.uberMin} · Official Gate 2 bay.`,
                    `تقدير القاهرة الكبرى لـ «${placeClean}» · ${area.uberMin} · بوابة 2 الرسمية.`
                  )
                : t(
                    `Estimated drive: ${area.uberMin} · Official Gate 2 drop-off & pickup lane.`,
                    `الوقت المتوقع: ${area.uberMin} · حارة بوابة 2 الرسمية.`
                  )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleScheduleAdvance}
              className="flex-1 min-h-[42px] px-4 rounded-full bg-teal text-white hover:bg-obsidian text-xs font-semibold cursor-pointer transition-colors"
            >
              {scheduledRide
                ? t("Update Advance Booking ✓", "تحديث الحجز المسبق ✓")
                : isToGem && autoScheduleReturn
                ? t("Schedule Both Ubers in Advance", "حجز الذهاب والعودة مقدماً")
                : t(`Schedule Uber (${pickupTime})`, `احجز أوبر (${pickupTime})`)}
            </button>
            <a
              href={uberUrl}
              target="_blank"
              rel="noreferrer"
              className="min-h-[42px] px-4 rounded-full bg-obsidian text-white hover:bg-teal text-xs font-semibold flex items-center justify-center"
            >
              {t("Uber App →", "تطبيق أوبر ←")}
            </a>
          </div>
        </div>

        {/* Option 2: Cairo Metro Alternative */}
        <div className="rounded-xl bg-white border border-black/10 p-4 flex flex-col justify-between gap-2.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-obsidian uppercase tracking-wide">
                {t("Cairo Metro + Local Hop", "مترو القاهرة + توصيلة قصيرة")}
              </span>
              <span className="font-mono text-xs font-bold text-gold-text bg-gold/15 px-2.5 py-0.5 rounded-full tabular-nums">
                {area.metroTotalEgp} · {area.metroMin}
              </span>
            </div>
            <p className="text-xs text-stone leading-relaxed">
              {t(area.metroStepsEn, area.metroStepsAr)}
            </p>
          </div>
          <p className="text-[11px] text-teal font-medium">
            {t(
              "Coming soon: Cairo Metro Line 4 will open a dedicated GEM Station right outside Gate 2.",
              "قريباً: سيفتح الخط الرابع لمترو القاهرة محطة خاصة بالمتحف المصري الكبير أمام بوابة 2 مباشرة."
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
