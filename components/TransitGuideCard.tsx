"use client";

import { useMemo, useState } from "react";
import { useLang } from "../lib/i18n";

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

function matchCairoArea(rawQuery: string): { area: AreaOption; isCustomEstimate: boolean } {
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

  // Deterministic sensible Greater Cairo fallback for any custom typed hotel/street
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
  const [typedArea, setTypedArea] = useState("Downtown / Tahrir");
  const isToGem = direction === "to_gem";
  const listId = `cairo-areas-${direction}`;

  const { area, isCustomEstimate } = useMemo(
    () => matchCairoArea(typedArea),
    [typedArea]
  );

  const encodedPlace = encodeURIComponent(typedArea.trim() || "Cairo");
  const uberUrl = isToGem
    ? `https://m.uber.com/ul/?action=setPickup&dropoff[latitude]=29.9943&dropoff[longitude]=31.1187&dropoff[nickname]=Grand%20Egyptian%20Museum%20Gate%202`
    : `https://m.uber.com/ul/?action=setPickup&pickup[latitude]=29.9943&pickup[longitude]=31.1187&pickup[nickname]=GEM%20Gate%202%20Official%20Pickup&dropoff[formatted_address]=${encodedPlace}%2C%20Cairo%2C%20Egypt`;

  return (
    <div className="rounded-2xl bg-alabaster/90 border border-black/10 p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-editorial text-lg font-bold text-obsidian">
            {isToGem
              ? t("Getting to GEM Gate 2 (Uber & Cairo Metro)", "الوصول إلى بوابة 2 (أوبر ومترو القاهرة)")
              : t("Leaving GEM Gate 2 (Uber & Cairo Metro)", "المغادرة من بوابة 2 (أوبر ومترو القاهرة)")}
          </h3>
          <p className="text-xs text-stone">
            {isToGem
              ? t("Type your hotel, street, or Cairo area for instant fare estimates:", "اكتب اسم فندقك أو منطقتك في القاهرة لحساب التكلفة فوراً:")
              : t("Type your hotel, street, or destination area to estimate your ride back:", "اكتب فندقك أو وجهتك للعودة من بوابة 2:")}
          </p>
        </div>

        {/* Freely Typeable Area / Hotel Input with Autocomplete Datalist */}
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

      <div className="grid md:grid-cols-2 gap-3.5">
        {/* Option 1: Uber / Careem with Live Estimated Fare */}
        <div className="rounded-xl bg-white border border-black/10 p-4 flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-obsidian uppercase tracking-wide">
                {t("Uber / Careem Direct", "أوبر / كريم مباشر")}
              </span>
              <span className="font-mono text-xs font-bold text-teal bg-teal/10 px-2.5 py-0.5 rounded-full tabular-nums">
                {area.uberEgp} ({area.uberUsd})
              </span>
            </div>
            <p className="text-xs text-stone tabular-nums">
              {isCustomEstimate
                ? t(
                    `Greater Cairo estimate for "${typedArea.trim()}" · ${area.uberMin} · Official Gate 2 bay.`,
                    `تقدير القاهرة الكبرى لـ «${typedArea.trim()}» · ${area.uberMin} · بوابة 2 الرسمية.`
                  )
                : t(
                    `Estimated drive: ${area.uberMin} · Official Gate 2 drop-off lane.`,
                    `الوقت المتوقع: ${area.uberMin} · حارة بوابة 2 الرسمية.`
                  )}
            </p>
          </div>
          <a
            href={uberUrl}
            target="_blank"
            rel="noreferrer"
            className="min-h-[42px] px-4 rounded-full bg-obsidian text-white hover:bg-teal text-xs font-semibold flex items-center justify-center"
          >
            {isToGem
              ? t("Open Uber to Gate 2 →", "افتح أوبر إلى بوابة 2 ←")
              : t(`Open Uber to ${typedArea.trim() || "Hotel"} →`, `افتح أوبر إلى ${typedArea.trim() || "الفندق"} ←`)}
          </a>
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
