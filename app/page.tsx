"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { allNavNodes } from "../lib/router";
import { useLang } from "../lib/i18n";
import {
  useBardySession,
  type PaymentMethodId,
  type TicketTierId,
} from "../lib/scrollStore";
import {
  CAREER_OPTIONS,
  HOBBY_OPTIONS,
  JURY_SCENARIOS,
  NATIONALITY_OPTIONS,
} from "../lib/personalBridges";
import { getZonePhoto } from "../lib/zonePhotos";
import type { AgeBracket } from "../lib/bardyMath";
import { SCENIC_ZONE_META } from "../lib/scenicProfiles";
import { HappeningNowStrip } from "../components/HappeningNowStrip";
import { matchKindredPharaoh } from "../lib/hieroglyphs";
import { GoogleSignInButton } from "../components/GoogleSignInButton";
import { TransitGuideCard, matchCairoArea } from "../components/TransitGuideCard";
import {
  buildUberDeepLink,
  computeReturnTimeFromSlot,
} from "../lib/egyptNextDestinations";

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));

const TICKET_TIERS: Array<{
  id: TicketTierId;
  en: string;
  ar: string;
  priceEgp: number;
}> = [
  { id: "foreign_adult", en: "International Adult", ar: "أجنبي (بالغ)", priceEgp: 1830 },
  { id: "foreign_student", en: "International Student", ar: "أجنبي (طالب)", priceEgp: 915 },
  { id: "egyptian_adult", en: "Egyptian Adult", ar: "مصري (بالغ)", priceEgp: 220 },
  { id: "egyptian_student", en: "Egyptian Student", ar: "مصري (طالب)", priceEgp: 110 },
];

const ENTRY_SLOTS = ["09:30 AM", "10:30 AM", "01:30 PM", "05:30 PM (Wed/Sat)"];

const GROUP_CHIPS: ReadonlyArray<{ id: string; en: string; ar: string }> = [
  { id: "solo", en: "Solo", ar: "فردي" },
  { id: "couple", en: "Couple", ar: "ثنائي" },
  { id: "family", en: "Family", ar: "عائلة" },
  { id: "senior", en: "Senior", ar: "كبار السن" },
  { id: "rehla", en: "Rehla School", ar: "رحلة مدرسية" },
  { id: "scholar", en: "Scholar", ar: "باحث" },
];

const AGE_CHIPS: ReadonlyArray<{ id: AgeBracket; en: string; ar: string }> = [
  { id: "kid_6_12", en: "Kids 6–12", ar: "أطفال 6–12" },
  { id: "young_13_24", en: "13–24", ar: "13–24" },
  { id: "adult_25_59", en: "25–59", ar: "25–59" },
  { id: "senior_60_plus", en: "60+", ar: "+60" },
];

const ACCESSIBILITY_CHIPS: ReadonlyArray<{
  key: "stepFree" | "tactileAudio" | "visualCaptions" | "lowSensory";
  en: string;
  ar: string;
}> = [
  { key: "stepFree", en: "Step-Free", ar: "بدون درجات" },
  { key: "tactileAudio", en: "Audio", ar: "صوتي ولمسي" },
  { key: "visualCaptions", en: "Captions", ar: "نصي وبصري" },
  { key: "lowSensory", en: "Low-Sensory", ar: "هدوء حسي" },
];

const GATE2_MYTH_BUSTERS: ReadonlyArray<{ en: string; ar: string }> = [
  {
    en: "Official portal is tickets.gem.eg only — avoid look-alike ad sites (50+ fake clones shut down).",
    ar: "الحجز الرسمي عبر tickets.gem.eg فقط — احذر المواقع الوهمية والمقلدة.",
  },
  {
    en: "Gate 2 (Remayah Sq) is Uber/Careem & visitor drop-off. Car parking is at Gates 3–6 (EGOTH).",
    ar: "بوابة 2 (ميدان الرماية) لأوبر وتنزيل الزوار، ومواقف السيارات عبر بوابات 3–6 (إيجوث).",
  },
  {
    en: "Cashless ticket office (card/online only) · Single entry (no re-entry) · No outside food/drinks.",
    ar: "شباك التذاكر بدون نقد (بطاقة/أونلاين فقط) · دخول لمرة واحدة فقط · يُمنع إدخال الطعام.",
  },
  {
    en: "Royal Mummies are at NMEC (Old Cairo) — not GEM. Giza Pyramids require a separate ticket.",
    ar: "المومياوات الملكية في متحف الحضارة (NMEC) وليست هنا، وأهرامات الجيزة لها تذكرة منفصلة.",
  },
];

/** Deterministic crisp SVG Gate 2 QR code based on booking code */
function Gate2QrSvg({ code }: { code: string }) {
  let seed = 2166136261;
  for (let i = 0; i < code.length; i++) {
    seed ^= code.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const cells: Array<{ x: number; y: number }> = [];
  const size = 15;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inFinder =
        (x < 4 && y < 4) || (x >= size - 4 && y < 4) || (x < 4 && y >= size - 4);
      if (inFinder) continue;
      seed = Math.imul(seed ^ (x * 31 + y * 17), 16777619);
      if ((seed >>> 0) % 2 === 0) {
        cells.push({ x, y });
      }
    }
  }
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-24 h-24 shrink-0 bg-white p-1.5 rounded-xl border border-black/15"
      aria-label={`GEM Gate 2 QR code ${code}`}
    >
      {/* 3 Corner Finder Squares */}
      {[
        [0, 0],
        [size - 4, 0],
        [0, size - 4],
      ].map(([fx, fy]) => (
        <g key={`${fx}-${fy}`}>
          <rect x={fx} y={fy} width={4} height={4} fill="#161411" />
          <rect x={fx + 0.7} y={fy + 0.7} width={2.6} height={2.6} fill="#FFFFFF" />
          <rect x={fx + 1.3} y={fy + 1.3} width={1.4} height={1.4} fill="#161411" />
        </g>
      ))}
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={0.95} height={0.95} fill="#161411" />
      ))}
    </svg>
  );
}

export default function TicketAndPathPage() {
  const { t } = useLang();
  const {
    state,
    plan,
    artifactMatch,
    signOutGoogle,
    confirmTicketBooking,
    clearTicketBooking,
    scheduleUberRide,
    setVisitorName,
    setPersonalMirror,
    updateInput,
    applyJuryScenario,
  } = useBardySession();
  const [juryScenarioId, setJuryScenarioId] = useState<string | null>(null);
  const juryScenario = JURY_SCENARIOS.find((s) => s.id === juryScenarioId);

  const [ticketTierId, setTicketTierId] = useState<TicketTierId>("foreign_adult");
  const [visitDate, setVisitDate] = useState<"Today" | "Tomorrow">("Today");
  const [ticketSlot, setTicketSlot] = useState("10:30 AM");
  const [quantity, setQuantity] = useState(1);
  const [includePrintedScroll, setIncludePrintedScroll] = useState(false);
  const [autoScheduleReturnUber, setAutoScheduleReturnUber] = useState(true);
  const [returnPickupArea, setReturnPickupArea] = useState("Downtown / Tahrir");
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>("apple_pay");
  const [paying, setPaying] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [offlinePacked, setOfflinePacked] = useState<"idle" | "packing" | "ready">("idle");
  const paymentTimerRef = useRef<number | null>(null);
  const matrixSectionRef = useRef<HTMLElement | null>(null);

  const sessionSyncKey = `${state.authMode}:${state.googleEmail ?? ""}`;
  const [draftState, setDraftState] = useState<{
    syncKey: string;
    name: string;
    nationality: typeof state.nationality;
    career: typeof state.career;
    hobby: typeof state.hobby;
    groupChip: string;
    timeBudget: number;
    isVisit2: boolean;
    ageBracket: AgeBracket | null;
    accessibility: typeof state.input.accessibilityFlags;
  } | null>(null);
  const [profileSubmitted, setProfileSubmitted] = useState(false);

  const activeDraft =
    draftState && draftState.syncKey === sessionSyncKey
      ? draftState
      : {
          syncKey: sessionSyncKey,
          name: state.visitorName,
          nationality: state.nationality,
          career: state.career,
          hobby: state.hobby,
          groupChip: state.input.groupChip,
          timeBudget: state.input.timeBudgetMin,
          isVisit2: state.input.isVisit2,
          ageBracket: state.input.ageBracket ?? null,
          accessibility: state.input.accessibilityFlags,
        };

  function patchDraft(
    patch: Partial<Omit<typeof activeDraft, "syncKey">>
  ) {
    setDraftState({ ...activeDraft, ...patch, syncKey: sessionSyncKey });
    setProfileSubmitted(false);
  }

  useEffect(() => {
    if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.ready
        .then(() => setOfflinePacked("ready"))
        .catch(() => undefined);
    }
    return () => {
      if (paymentTimerRef.current !== null) {
        window.clearTimeout(paymentTimerRef.current);
      }
    };
  }, []);

  async function handleOfflinePrePack() {
    setOfflinePacked("packing");
    try {
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.register("/sw.js");
        await reg.update().catch(() => undefined);
        await navigator.serviceWorker.ready;
      }
    } catch {
      // Graceful offline/private-mode fallback
    }
    setOfflinePacked("ready");
  }

  const isGoogleLoggedIn = state.authMode === "google";
  const totalMin = plan.totalWalkMin + plan.totalDwellMin;
  const plannedZoneIds = new Set(plan.stops.map((s) => s.zoneId));
  const topArtifactByZone = new Map<string, (typeof artifactMatch.ranked)[number]>();
  for (const row of artifactMatch.ranked) {
    if (!topArtifactByZone.has(row.artifact.zoneId)) {
      topArtifactByZone.set(row.artifact.zoneId, row);
    }
  }
  const kindred = matchKindredPharaoh(
    plan.classification.primary.id,
    plan.stops.map((s) => s.zoneId),
    {
      nationality: state.nationality,
      career: state.career,
      hobby: state.hobby,
      groupChip: state.input.groupChip,
      stepFree: state.input.accessibilityFlags.stepFree,
      lowSensory: state.input.accessibilityFlags.lowSensory,
      isVisit2: state.input.isVisit2,
      topArtifactZoneId: artifactMatch.ranked[0]?.artifact.zoneId,
    }
  );

  const hasUnsavedDraft =
    activeDraft.name !== state.visitorName ||
    activeDraft.nationality !== state.nationality ||
    activeDraft.career !== state.career ||
    activeDraft.hobby !== state.hobby ||
    activeDraft.groupChip !== state.input.groupChip ||
    activeDraft.timeBudget !== state.input.timeBudgetMin ||
    activeDraft.isVisit2 !== state.input.isVisit2 ||
    activeDraft.ageBracket !== (state.input.ageBracket ?? null) ||
    activeDraft.accessibility.stepFree !== state.input.accessibilityFlags.stepFree ||
    activeDraft.accessibility.lowSensory !== state.input.accessibilityFlags.lowSensory ||
    activeDraft.accessibility.tactileAudio !== state.input.accessibilityFlags.tactileAudio ||
    activeDraft.accessibility.visualCaptions !== state.input.accessibilityFlags.visualCaptions;

  function handleSubmitProfile(e: React.FormEvent) {
    e.preventDefault();
    setVisitorName(activeDraft.name);
    setPersonalMirror({
      nationality: activeDraft.nationality,
      career: activeDraft.career,
      hobby: activeDraft.hobby,
    });
    updateInput({
      groupChip: activeDraft.groupChip,
      isAdult18Plus: activeDraft.groupChip !== "rehla",
      timeBudgetMin: activeDraft.timeBudget,
      isVisit2: activeDraft.isVisit2,
      ageBracket: activeDraft.ageBracket,
      accessibilityFlags: activeDraft.accessibility,
      addedZoneIds: [],
      minutesLeft: null,
      vibeFocus: null,
    });
    setDraftState(null);
    setProfileSubmitted(true);
    // Schedule return Uber in advance from the moment they sign up if enabled
    if (autoScheduleReturnUber && !state.scheduledReturnUber) {
      const place = returnPickupArea.trim() || "Downtown / Tahrir";
      const { area } = matchCairoArea(place);
      const returnTime = computeReturnTimeFromSlot(ticketSlot, activeDraft.timeBudget);
      scheduleUberRide({
        direction: "from_gem",
        placeLabel: place,
        dateLabel: visitDate,
        pickupTime: returnTime,
        estimatedFareEgp: area.uberEgp,
        estimatedFareUsd: area.uberUsd,
        estimatedDuration: area.uberMin,
        uberReserveUrl: buildUberDeepLink({
          direction: "from_gem",
          placeLabel: place,
        }),
      });
    }
    matrixSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const selectedTier = TICKET_TIERS.find((x) => x.id === ticketTierId) ?? TICKET_TIERS[0];
  const scrollAddonEgp = includePrintedScroll ? 220 : 0;
  const totalEgp = selectedTier.priceEgp * quantity + scrollAddonEgp;
  const booked = state.bookedTicket;

  function handleCancelCheckout() {
    if (paymentTimerRef.current !== null) {
      window.clearTimeout(paymentTimerRef.current);
      paymentTimerRef.current = null;
    }
    setPaying(false);
    setCheckoutOpen(false);
  }

  function handleConfirmPayment() {
    setPaying(true);
    paymentTimerRef.current = window.setTimeout(() => {
      paymentTimerRef.current = null;
      confirmTicketBooking({
        tier: selectedTier.id,
        tierLabelEn: selectedTier.en,
        tierLabelAr: selectedTier.ar,
        visitDate,
        entrySlot: ticketSlot,
        quantity,
        includePrintedScroll,
        paymentMethod,
        totalEgp,
      });
      if (autoScheduleReturnUber) {
        const place = returnPickupArea.trim() || "Downtown / Tahrir";
        const { area } = matchCairoArea(place);
        const returnTime = computeReturnTimeFromSlot(
          ticketSlot,
          state.input.timeBudgetMin
        );
        scheduleUberRide({
          direction: "from_gem",
          placeLabel: place,
          dateLabel: visitDate,
          pickupTime: returnTime,
          estimatedFareEgp: area.uberEgp,
          estimatedFareUsd: area.uberUsd,
          estimatedDuration: area.uberMin,
          uberReserveUrl: buildUberDeepLink({
            direction: "from_gem",
            placeLabel: place,
          }),
        });
      }
      setPaying(false);
      setCheckoutOpen(false);
    }, 450);
  }

  return (
    <div className="space-y-10">
      {/* 0. Jury demo: the 4 visitors from page 1 of the problem statement, 1 tap each */}
      <details className="rounded-2xl bg-white border border-black/10 px-4 py-3 shadow-xs group">
        <summary className="min-h-[44px] flex items-center cursor-pointer text-sm font-semibold text-obsidian">
          {t("Jury demo scenarios (1 tap)", "سيناريوهات عرض لجنة التحكيم (نقرة واحدة)")}
        </summary>
        <div className="pt-2 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {JURY_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  applyJuryScenario(sc.id);
                  setJuryScenarioId(sc.id);
                  setDraftState(null);
                }}
                aria-pressed={juryScenarioId === sc.id}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-start text-xs font-semibold border cursor-pointer ${
                  juryScenarioId === sc.id
                    ? "bg-obsidian text-white border-obsidian"
                    : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
                }`}
              >
                {t(sc.label_en, sc.label_ar)}
              </button>
            ))}
          </div>
          {juryScenario && (
            <p role="status" className="text-xs text-stone leading-relaxed">
              <strong className="text-obsidian">{t(juryScenario.why_en, juryScenario.why_ar)}</strong>{" "}
              {t("Route:", "المسار:")}{" "}
              {plan.stops
                .map((s) => {
                  const n = nodeMap.get(s.zoneId);
                  return n ? t(n.label_en, n.label_ar) : s.zoneId;
                })
                .join(" → ")}{" "}
              <span className="font-mono tabular-nums">
                ({t(`${totalMin} min`, `${totalMin} دقيقة`)})
              </span>
            </p>
          )}
        </div>
      </details>

      {/* 1. Official GEM Ticket Booking & Pass Hero Card */}
      <section className="gallery-sheet rounded-3xl overflow-hidden">
        {/* Top Atmospheric GEM Banner Photo */}
        <div className="relative h-52 sm:h-64 w-full overflow-hidden bg-obsidian">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/staircase.jpg"
            alt={t("Grand Egyptian Museum Pyramids Panorama", "إطلالة الأهرامات من الدرج العظيم")}
            className="w-full h-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/35 to-transparent" />
          <div className="absolute bottom-5 inset-x-5 sm:inset-x-8 flex flex-wrap items-end justify-between gap-3 text-white">
            <div>
              <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight">
                {booked
                  ? t("Your GEM Ticket Is Confirmed", "تم تأكيد تذكرتك في المتحف المصري الكبير")
                  : t("Book Your Grand Egyptian Museum Ticket", "احجز تذكرتك في المتحف المصري الكبير")}
              </h1>
              <p className="text-xs sm:text-sm text-white/85 mt-1">
                {t(
                  "Gate 2 · Official Timed Entry · Works 100% Offline",
                  "بوابة 2 · دخول رسمي محدد الوقت · يعمل بدون إنترنت"
                )}
              </p>
            </div>
            <span className="font-mono text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 tabular-nums">
              {booked
                ? `${booked.bookingCode} · ${booked.entrySlot}`
                : `${totalEgp.toLocaleString()} EGP · ${ticketSlot}`}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* A. CONFIRMED OFFICIAL TICKET PASS (After Clicking Confirm & Pay) */}
          {booked ? (
            <div className="rounded-2xl bg-alabaster border-2 border-teal/35 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal/15 text-teal">
                    ✓ {t("Confirmed · Gate 2 Fast-Track", "مؤكدة · بوابة 2 السريعة")}
                  </span>
                  <h2 className="font-editorial text-2xl font-bold text-obsidian">
                    {state.visitorName} · {t(booked.tierLabelEn, booked.tierLabelAr)} ×{" "}
                    {booked.quantity}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone tabular-nums">
                    {booked.visitDate} · {booked.entrySlot} ·{" "}
                    <strong className="text-obsidian">
                      {booked.totalEgp.toLocaleString()} EGP
                    </strong>{" "}
                    {t("Paid", "مدفوعة")}
                    {booked.includePrintedScroll
                      ? t(" (includes Gate 2 BARDY Papyrus)", " (تشمل بردية BARDY عند بوابة 2)")
                      : ""}
                  </p>
                  <p className="font-mono text-xs text-stone">
                    {t("Ref:", "رقم الحجز:")} <strong className="text-obsidian">{booked.bookingCode}</strong>
                  </p>
                  {state.scheduledReturnUber && (
                    <p className="text-xs font-semibold text-teal bg-teal/10 border border-teal/25 rounded-lg px-2.5 py-1.5 inline-block tabular-nums">
                      🚗{" "}
                      {t(
                        `Return Uber Reserved (${state.scheduledReturnUber.bookingRef}): Gate 2 → ${state.scheduledReturnUber.placeLabel} at ${state.scheduledReturnUber.pickupTime}`,
                        `أوبر العودة محجوز (${state.scheduledReturnUber.bookingRef}): بوابة 2 ← ${state.scheduledReturnUber.placeLabel} الساعة ${state.scheduledReturnUber.pickupTime}`
                      )}
                    </p>
                  )}
                </div>

                <Gate2QrSvg code={booked.bookingCode} />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-black/8">
                <Link
                  href="/journey"
                  className="flex-1 min-w-[200px] min-h-[50px] rounded-full bg-obsidian text-white hover:bg-teal font-semibold text-sm flex items-center justify-center transition-colors"
                >
                  {t("I'm at GEM — Start My Walk →", "أنا في المتحف — ابدأ الجولة ←")}
                </Link>
                <a
                  href="https://m.uber.com/ul/?action=setPickup&dropoff[latitude]=29.9943&dropoff[longitude]=31.1187&dropoff[nickname]=Grand%20Egyptian%20Museum%20Gate%202"
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[50px] px-5 rounded-full bg-white text-obsidian border border-black/20 hover:border-obsidian font-semibold text-sm flex items-center justify-center transition-colors"
                >
                  {t("Get an Uber to Gate 2", "اطلب أوبر إلى بوابة 2")}
                </a>
                <button
                  type="button"
                  onClick={clearTicketBooking}
                  className="min-h-[42px] px-3.5 text-xs font-medium text-stone hover:text-obsidian underline cursor-pointer"
                >
                  {t("Modify Ticket", "تعديل التذكرة")}
                </button>
              </div>
            </div>
          ) : (
            /* B. TICKET BOOKING FORM + CONFIRM & PAY */
            <div className="space-y-5 pb-6 border-b border-black/8">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-stone">
                    {t("1. Ticket Type", "1. نوع التذكرة")}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {TICKET_TIERS.map((tier) => (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setTicketTierId(tier.id)}
                        className={`min-h-[44px] px-3 py-2 rounded-xl text-start border cursor-pointer transition-colors ${
                          ticketTierId === tier.id
                            ? "bg-obsidian text-white border-obsidian"
                            : "bg-alabaster text-obsidian border-black/10 hover:border-obsidian/40"
                        }`}
                      >
                        <p className="text-xs font-semibold leading-tight">{t(tier.en, tier.ar)}</p>
                        <p
                          className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                            ticketTierId === tier.id ? "text-gold-bright" : "text-stone"
                          }`}
                        >
                          {tier.priceEgp.toLocaleString()} EGP
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-stone">
                      {t("2. Visit Date & Entry Window", "2. اليوم وموعد الدخول")}
                    </p>
                    <div className="inline-flex rounded-full bg-alabaster p-0.5 border border-black/10">
                      {(["Today", "Tomorrow"] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setVisitDate(d)}
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                            visitDate === d ? "bg-obsidian text-white" : "text-stone"
                          }`}
                        >
                          {d === "Today" ? t("Today", "اليوم") : t("Tomorrow", "غداً")}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ENTRY_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setTicketSlot(slot)}
                        className={`min-h-[38px] px-3 rounded-full text-xs font-medium border cursor-pointer ${
                          ticketSlot === slot
                            ? "bg-obsidian text-white border-obsidian"
                            : "bg-alabaster text-obsidian border-black/10"
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>

                  {/* Quantity + Optional BARDY Papyrus Add-On */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="inline-flex items-center gap-2 rounded-full bg-alabaster border border-black/10 px-2 py-1">
                      <button
                        type="button"
                        aria-label={t("Decrease tickets", "تقليل العدد")}
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-7 h-7 rounded-full bg-white border border-black/10 text-sm font-bold text-obsidian cursor-pointer"
                      >
                        −
                      </button>
                      <span className="text-xs font-mono font-bold px-2 tabular-nums">
                        {quantity} {quantity === 1 ? t("ticket", "تذكرة") : t("tickets", "تذاكر")}
                      </span>
                      <button
                        type="button"
                        aria-label={t("Increase tickets", "زيادة العدد")}
                        onClick={() => setQuantity((q) => Math.min(6, q + 1))}
                        className="w-7 h-7 rounded-full bg-white border border-black/10 text-sm font-bold text-obsidian cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs text-obsidian cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includePrintedScroll}
                        onChange={(e) => setIncludePrintedScroll(e.target.checked)}
                        className="w-4 h-4 accent-obsidian cursor-pointer"
                      />
                      <span>
                        {t("Pre-reserve Printed BARDY (+220 EGP)", "حجز بردية BARDY المطبوعة (+220 ج.م)")}
                      </span>
                    </label>
                  </div>

                  {/* Advance Return Uber Lock-In Right From Signup */}
                  <div className="rounded-xl bg-teal/8 border border-teal/25 p-3 space-y-2">
                    <label className="flex items-start gap-2 text-xs text-obsidian cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoScheduleReturnUber}
                        onChange={(e) => setAutoScheduleReturnUber(e.target.checked)}
                        className="w-4 h-4 mt-0.5 accent-teal cursor-pointer shrink-0"
                      />
                      <span>
                        <strong className="text-teal">
                          {t("Schedule my Return Uber in advance", "جدولة أوبر العودة مقدماً")}
                        </strong>{" "}
                        {t(
                          `(Gate 2 pickup at ${computeReturnTimeFromSlot(ticketSlot, activeDraft.timeBudget)})`,
                          `(من بوابة 2 الساعة ${computeReturnTimeFromSlot(ticketSlot, activeDraft.timeBudget)})`
                        )}
                      </span>
                    </label>
                    {autoScheduleReturnUber && (
                      <input
                        type="text"
                        value={returnPickupArea}
                        onChange={(e) => setReturnPickupArea(e.target.value)}
                        placeholder={t(
                          "Return hotel or Cairo area (e.g. Downtown / Zamalek)",
                          "فندقك أو منطقتك للعودة (مثلاً: وسط البلد / الزمالك)"
                        )}
                        className="w-full min-h-[36px] rounded-lg bg-white border border-black/12 px-3 text-xs font-medium text-obsidian"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Confirm & Pay CTA + Checkout Sheet */}
              {!checkoutOpen ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setCheckoutOpen(true)}
                    className="flex-1 min-w-[220px] min-h-[52px] px-6 rounded-full bg-obsidian text-white hover:bg-teal font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors tabular-nums"
                  >
                    <span>
                      {t(
                        `Confirm & Pay — ${totalEgp.toLocaleString()} EGP`,
                        `تأكيد والدفع — ${totalEgp.toLocaleString()} ج.م`
                      )}
                    </span>
                  </button>
                  <a
                    href="https://m.uber.com/ul/?action=setPickup&dropoff[latitude]=29.9943&dropoff[longitude]=31.1187&dropoff[nickname]=Grand%20Egyptian%20Museum%20Gate%202"
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[52px] px-5 rounded-full bg-white text-obsidian border border-black/20 hover:border-obsidian font-semibold text-sm flex items-center justify-center transition-colors"
                  >
                    {t("Get an Uber to Gate 2", "اطلب أوبر إلى بوابة 2")}
                  </a>
                </div>
              ) : (
                <div className="rounded-2xl bg-alabaster border border-black/15 p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="font-editorial text-lg font-bold text-obsidian">
                        {t("Official GEM Checkout", "الدفع الرسمي للمتحف المصري الكبير")}
                      </h3>
                      <p className="text-xs text-stone">
                        {t(
                          `${quantity}× ${selectedTier.en} · ${visitDate} ${ticketSlot}${
                            includePrintedScroll ? " + Gate 2 BARDY Scroll" : ""
                          }`,
                          `${quantity}× ${selectedTier.ar} · ${visitDate} ${ticketSlot}`
                        )}
                      </p>
                    </div>
                    <span className="font-mono text-base font-bold text-obsidian tabular-nums">
                      {totalEgp.toLocaleString()} EGP
                    </span>
                  </div>

                  {/* Payment Method Selector */}
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: "apple_pay", label: "Apple Pay" },
                        { id: "card", label: "Visa / Mastercard" },
                        { id: "meeza", label: "Meeza / InstaPay" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold border cursor-pointer ${
                          paymentMethod === m.id
                            ? "bg-obsidian text-white border-obsidian"
                            : "bg-white text-obsidian border-black/12"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <p className="text-[11px] text-stone">
                    {t(
                      "Hackathon demo checkout — no real card is charged. Instant Gate 2 QR ticket is issued immediately.",
                      "دفع تجريبي للهاكاثون — لن يتم خصم أي مبلغ حقيقي وتصدر تذكرة QR فوراً."
                    )}
                  </p>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={paying}
                      onClick={handleConfirmPayment}
                      className="flex-1 min-w-[200px] min-h-[48px] px-6 rounded-full bg-teal text-white hover:bg-obsidian font-semibold text-sm cursor-pointer transition-colors disabled:opacity-60 tabular-nums"
                    >
                      {paying
                        ? t("Issuing Gate 2 Pass…", "جاري إصدار التذكرة…")
                        : t(
                            `Pay ${totalEgp.toLocaleString()} EGP & Issue Ticket`,
                            `ادفع ${totalEgp.toLocaleString()} ج.م وأصدر التذكرة`
                          )}
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelCheckout}
                      className="min-h-[48px] px-5 rounded-full bg-white text-stone border border-black/12 text-xs font-semibold cursor-pointer"
                    >
                      {t("Cancel", "إلغاء")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* C. Tourist Demographic & Interest Customization (Always Accessible + 1-Tap Google Profiles) */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-editorial text-xl font-bold text-obsidian">
                  {t("Tailor Your Visit by Culture, Career & Interests", "خصّص زيارتك حسب الثقافة والمهنة والاهتمامات")}
                </h2>
                <p className="text-xs sm:text-sm text-stone mt-0.5">
                  {t(
                    "Every change updates the Artifact Relation Matrix and builds a custom suggested path below.",
                    "كل اختيار يُحدّث مصفوفة ارتباط الآثار ويبني مساراً مقترحاً مخصصاً لك بالأسفل."
                  )}
                </p>
              </div>
              {!isGoogleLoggedIn ? (
                <GoogleSignInButton />
              ) : (
                <button
                  type="button"
                  onClick={signOutGoogle}
                  className="min-h-[38px] px-3.5 rounded-full text-xs font-medium bg-white border border-black/12 text-stone hover:text-obsidian cursor-pointer"
                >
                  {t(`Signed in as ${state.visitorName} · Switch`, `مسجّل باسم ${state.visitorName} · تغيير`)}
                </button>
              )}
            </div>

            <form
              onSubmit={handleSubmitProfile}
              className="rounded-2xl bg-alabaster/80 border border-black/8 p-5 space-y-5"
            >
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <label className="space-y-1.5 block text-xs">
                  <span className="font-semibold text-stone">
                    {t("Your Name", "اسمك")}
                  </span>
                  <input
                    type="text"
                    maxLength={14}
                    value={activeDraft.name}
                    onChange={(e) => patchDraft({ name: e.target.value })}
                    placeholder="SARAH"
                    className="w-full min-h-[42px] rounded-xl border border-black/12 bg-white px-3 text-sm text-obsidian font-medium"
                  />
                </label>

                <label className="space-y-1.5 block text-xs">
                  <span className="font-semibold text-stone">
                    {t("Culture / Nationality", "الثقافة / الجنسية")}
                  </span>
                  <select
                    value={activeDraft.nationality}
                    onChange={(e) =>
                      patchDraft({
                        nationality: e.target.value as typeof state.nationality,
                      })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-black/12 bg-white px-3 text-sm text-obsidian"
                  >
                    {NATIONALITY_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {t(opt.en, opt.ar)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 block text-xs">
                  <span className="font-semibold text-stone">
                    {t("Career / Field", "المهنة / التخصص")}
                  </span>
                  <select
                    value={activeDraft.career}
                    onChange={(e) =>
                      patchDraft({ career: e.target.value as typeof state.career })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-black/12 bg-white px-3 text-sm text-obsidian"
                  >
                    {CAREER_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {t(opt.en, opt.ar)}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="space-y-1.5 block text-xs">
                  <span className="font-semibold text-stone">
                    {t("Interest / Hobby", "الاهتمام / الهواية")}
                  </span>
                  <select
                    value={activeDraft.hobby}
                    onChange={(e) =>
                      patchDraft({ hobby: e.target.value as typeof state.hobby })
                    }
                    className="w-full min-h-[42px] rounded-xl border border-black/12 bg-white px-3 text-sm text-obsidian"
                  >
                    {HOBBY_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {t(opt.en, opt.ar)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="space-y-3 pt-2 border-t border-black/6">
                {/* Tourist Type / Group + Visit #2 */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-stone me-1">
                      {t("Tourist Type:", "نوع الزيارة:")}
                    </span>
                    {GROUP_CHIPS.map((chip) => {
                      const active = activeDraft.groupChip === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => patchDraft({ groupChip: chip.id })}
                          aria-pressed={active}
                          className={`min-h-[34px] px-3 rounded-full text-xs font-semibold border cursor-pointer ${
                            active
                              ? "bg-obsidian text-white border-obsidian"
                              : "bg-white text-obsidian border-black/12 hover:border-obsidian"
                          }`}
                        >
                          {t(chip.en, chip.ar)}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => patchDraft({ isVisit2: !activeDraft.isVisit2 })}
                    aria-pressed={activeDraft.isVisit2}
                    className={`min-h-[34px] px-3 rounded-full text-xs font-semibold border cursor-pointer ${
                      activeDraft.isVisit2
                        ? "bg-gold-text text-white border-gold-text"
                        : "bg-white text-obsidian border-black/12 hover:border-obsidian"
                    }`}
                  >
                    {activeDraft.isVisit2
                      ? t("✓ Visit #2 (Hidden Halls)", "✓ الزيارة الثانية (قاعات جديدة)")
                      : t("Visit #2?", "الزيارة الثانية؟")}
                  </button>
                </div>

                {/* Optional age / generation (tap again to clear) */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-stone me-1">
                    {t("Age (optional):", "العمر (اختياري):")}
                  </span>
                  {AGE_CHIPS.map((chip) => {
                    const active = activeDraft.ageBracket === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => patchDraft({ ageBracket: active ? null : chip.id })}
                        aria-pressed={active}
                        className={`min-h-[34px] px-3 rounded-full text-xs font-semibold border cursor-pointer tabular-nums ${
                          active
                            ? "bg-obsidian text-white border-obsidian"
                            : "bg-white text-obsidian border-black/12 hover:border-obsidian"
                        }`}
                      >
                        {t(chip.en, chip.ar)}
                      </button>
                    );
                  })}
                </div>

                {/* Time Slider + 4 Accessibility Quick Chips */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1 min-w-[180px]">
                    <span className="text-xs font-semibold text-stone whitespace-nowrap tabular-nums">
                      {t("Time:", "الوقت:")} {activeDraft.timeBudget}m
                    </span>
                    <input
                      type="range"
                      min={60}
                      max={240}
                      step={30}
                      value={activeDraft.timeBudget}
                      onChange={(e) =>
                        patchDraft({ timeBudget: Number(e.target.value) })
                      }
                      className="w-full accent-obsidian cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {ACCESSIBILITY_CHIPS.map((chip) => {
                      const active = activeDraft.accessibility[chip.key];
                      return (
                        <button
                          key={chip.key}
                          type="button"
                          onClick={() =>
                            patchDraft({
                              accessibility: {
                                ...activeDraft.accessibility,
                                [chip.key]: !activeDraft.accessibility[chip.key],
                              },
                            })
                          }
                          aria-pressed={active}
                          className={`min-h-[36px] px-3 rounded-full text-xs font-semibold border cursor-pointer ${
                            active
                              ? "bg-teal text-white border-teal"
                              : "bg-white text-obsidian border-black/12 hover:border-obsidian"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {t(chip.en, chip.ar)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Explicit Submit Action for Tourist Questions */}
              <div className="pt-3 border-t border-black/8 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="submit"
                  className="min-h-[46px] px-6 rounded-full bg-obsidian text-white hover:bg-teal font-semibold text-sm cursor-pointer transition-colors shadow-sm"
                >
                  {t("Submit Answers & Build My Path", "إرسال الإجابات وبناء مساري المقترح")}
                </button>
                {profileSubmitted && !hasUnsavedDraft ? (
                  <p className="text-xs font-medium text-teal">
                    ✓ {t(
                      `Updated for ${state.visitorName} · Attached Royal Match: ${kindred.displayName_en}`,
                      `تم التحديث لـ ${state.visitorName} · الملك المرتبط بملفك: ${kindred.displayName_ar}`
                    )}
                  </p>
                ) : hasUnsavedDraft ? (
                  <p className="text-xs text-gold-text font-medium">
                    {t("Click Submit to apply your selections.", "اضغط إرسال لتطبيق اختياراتك.")}
                  </p>
                ) : (
                  <p className="text-xs text-stone">
                    {t(
                      `Attached Royal Match: ${kindred.displayName_en} (${kindred.dynasty_en})`,
                      `الملك المرتبط بملفك: ${kindred.displayName_ar} (${kindred.dynasty_ar})`
                    )}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Direct Walk CTA if not yet booked (so guests who already bought a ticket can jump right in) */}
          {!booked && (
            <div className="pt-1">
              <Link
                href="/journey"
                className="text-xs font-semibold text-stone hover:text-obsidian underline"
              >
                {t(
                  "Already have a GEM ticket? Skip booking and start walking →",
                  "لديك تذكرة بالفعل؟ تخطَّ الحجز وابدأ الجولة ←"
                )}
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 1.25. Collapsible Local Gate 2 Brief & Happening Today + 1-Tap Offline Ready Strip */}
      <section className="gallery-sheet rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => setBriefOpen((v) => !v)}
            aria-expanded={briefOpen}
            className="flex items-center gap-2 text-start min-h-[40px] cursor-pointer group"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gold/20 text-gold-text text-xs font-bold">
              {briefOpen ? "−" : "+"}
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-obsidian group-hover:text-teal transition-colors">
                {t(
                  "Local Gate 2 Brief & Happening Today",
                  "دليل بوابة 2 المحلي وما يحدث اليوم في المتحف"
                )}
              </p>
              <p className="text-[11px] text-stone">
                {t(
                  "Gate 2 vs. parking, Royal Mummies myth-buster, today's hours & Khufu Boat #2",
                  "بوابة 2 مقابل المواقف، حقائق التذاكر، ساعات اليوم ومركب خوفو الثاني"
                )}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={handleOfflinePrePack}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
              offlinePacked === "ready"
                ? "bg-teal/10 text-teal border-teal/30"
                : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
            }`}
          >
            {offlinePacked === "packing"
              ? t("Packing Offline…", "جاري الحفظ بدون إنترنت…")
              : offlinePacked === "ready"
              ? t("✓ Offline Ready (18 Zones)", "✓ جاهز بدون إنترنت (18 قاعة)")
              : t("↓ Pre-Pack for Offline", "↓ تجهيز للعمل بدون إنترنت")}
          </button>
        </div>

        {briefOpen && (
          <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-black/8 grid md:grid-cols-2 gap-5 animate-fade-soft">
            {/* B5: Gate 2 & Local Myth-Busters */}
            <div className="space-y-2.5">
              <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-terracotta">
                {t("Gate 2 Local Brief & Myth-Busters", "إرشادات بوابة 2 وحقائق مهمة")}
              </p>
              <ul className="space-y-2 text-xs text-obsidian/90 leading-relaxed">
                {GATE2_MYTH_BUSTERS.map((item) => (
                  <li key={item.en} className="flex items-start gap-2">
                    <span className="text-gold-text font-bold mt-0.5" aria-hidden="true">
                      •
                    </span>
                    <span>{t(item.en, item.ar)}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-1">
                <Link
                  href="/ask"
                  className="text-xs font-semibold text-teal hover:text-obsidian underline"
                >
                  {t(
                    "Have a specific GEM question? Open Offline Fact Finder →",
                    "لديك سؤال محدد؟ افتح باحث الحقائق الموثقة بدون إنترنت ←"
                  )}
                </Link>
              </div>
            </div>

            {/* B6: Happening Today at GEM (live, time-aware) */}
            <HappeningNowStrip
              onAdd={(zoneId) =>
                updateInput({ addedZoneIds: [...(state.input.addedZoneIds ?? []), zoneId] })
              }
            />
          </div>
        )}
      </section>

      {/* 1.5. Getting to GEM Gate 2: Uber Fare Estimator + Cairo Metro Alternative */}
      <TransitGuideCard direction="to_gem" />

      {/* 1.75. LIVE ARTIFACT × TOURIST RELATION MATRIX */}
      <section
        ref={matrixSectionRef}
        id="artifact-matrix-section"
        className="gallery-sheet rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-editorial text-xl sm:text-2xl font-bold text-obsidian">
              {t("Artifact × Tourist Relation Matrix", "مصفوفة ارتباط الآثار بملفك الشخصي")}
            </h2>
            <p className="text-xs sm:text-sm text-stone mt-0.5">
              {t(
                "How each GEM artifact scores against your culture, career, hobby, and tourist profile to generate your suggested path.",
                "كيف يرتبط كل أثر بثقافتك ومهنتك وهوايتك ونوع زيارتك لبناء مسارك المقترح."
              )}
            </p>
          </div>
          <span className="font-mono text-xs text-teal font-semibold tabular-nums">
            {t("Top 6 of 24 artifacts", "أعلى 6 من 24 أثراً")}
          </span>
        </div>

        <div className="rounded-xl bg-alabaster/80 border border-black/8 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <span className="font-semibold text-obsidian">
              {t("Royal Match:", "الملك المرتبط بملفك:")}{" "}
              {t(kindred.displayName_en, kindred.displayName_ar)}
            </span>{" "}
            <span className="text-stone">
              ({t(kindred.dynasty_en, kindred.dynasty_ar)})
            </span>
            <p className="text-stone mt-0.5 leading-relaxed">
              {t(kindred.connection_en, kindred.connection_ar)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs tabular-nums">
            <thead>
              <tr className="border-b border-black/10 text-stone">
                <th className="py-2 pe-3 font-semibold text-start">{t("Artifact & Hall", "الأثر والقاعة")}</th>
                <th className="py-2 px-2 font-semibold text-end">{t("Culture", "الثقافة")}</th>
                <th className="py-2 px-2 font-semibold text-end">{t("Career", "المهنة")}</th>
                <th className="py-2 px-2 font-semibold text-end">{t("Hobby", "الهواية")}</th>
                <th className="py-2 px-2 font-semibold text-end">{t("Group", "الزيارة")}</th>
                <th className="py-2 ps-2 font-semibold text-end">{t("Path", "المسار")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/6">
              {artifactMatch.ranked.slice(0, 6).map((row) => {
                const inPath = plannedZoneIds.has(row.artifact.zoneId);
                return (
                  <tr key={row.artifact.id} className="hover:bg-alabaster/70">
                    <td className="py-2.5 pe-3">
                      <p className="font-semibold text-obsidian leading-tight">
                        {t(row.artifact.name_en, row.artifact.name_ar)}
                      </p>
                      <p className="text-[11px] text-stone">
                        {nodeMap.get(row.artifact.zoneId)
                          ? t(nodeMap.get(row.artifact.zoneId)!.label_en, nodeMap.get(row.artifact.zoneId)!.label_ar)
                          : row.artifact.zoneId}
                      </p>
                    </td>
                    <td className="py-2.5 px-2 text-end font-mono text-obsidian">
                      {row.relations.culturePct}%
                    </td>
                    <td className="py-2.5 px-2 text-end font-mono text-obsidian">
                      {row.relations.careerPct}%
                    </td>
                    <td className="py-2.5 px-2 text-end font-mono text-obsidian">
                      {row.relations.hobbyPct}%
                    </td>
                    <td className="py-2.5 px-2 text-end font-mono text-obsidian">
                      {row.relations.demographicPct}%
                    </td>
                    <td className="py-2.5 ps-2 text-end">
                      {inPath ? (
                        <span className="inline-block px-2 py-0.5 rounded-full bg-teal/12 text-teal font-semibold text-[11px]">
                          {t("In Path", "في المسار")}
                        </span>
                      ) : (
                        <span className="text-[11px] text-stone">{t("Optional", "اختياري")}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. SEE YOUR FULL PATH BEFORE YOU ARRIVE (Clean Visual Photo Preview!) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-obsidian">
              {t("Your Suggested Path Inside GEM", "مسارك المقترح داخل المتحف المصري الكبير")}
            </h2>
            <p className="text-sm text-stone mt-1 tabular-nums">
              {plan.stops.length} {t("stops", "محطات")} · {totalMin} {t("min total", "دقيقة")} ·{" "}
              {t(plan.classification.primary.name_en, plan.classification.primary.name_ar)} (
              {plan.classification.primaryBlendPct}%)
            </p>
          </div>
          {state.viewMode === "builder" && (
            <Link href="/map" className="text-xs font-semibold text-teal underline">
              {t("Inspect Indoor Graph →", "فحص الخريطة الهندسية ←")}
            </Link>
          )}
        </div>

        {/* Clean Visual Winding Route List with Real Photos */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {plan.stops.map((stop, idx) => {
            const node = nodeMap.get(stop.zoneId);
            const meta = SCENIC_ZONE_META[stop.zoneId];
            const photo = getZonePhoto(stop.zoneId);
            const matchedArt = topArtifactByZone.get(stop.zoneId);
            return (
              <Link
                key={stop.zoneId}
                href="/journey"
                className="group gallery-sheet rounded-2xl overflow-hidden hover:border-gold transition-all block"
              >
                <div className="relative h-40 w-full overflow-hidden bg-obsidian">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={t(photo.alt_en, photo.alt_ar)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 start-3 w-7 h-7 rounded-full bg-obsidian/85 text-gold-bright font-mono text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="absolute bottom-3 end-3 text-[11px] font-mono font-semibold px-2.5 py-1 rounded-full bg-obsidian/80 text-white backdrop-blur-sm tabular-nums">
                    {stop.dwellMin}m
                  </span>
                </div>
                <div className="p-4 space-y-1.5">
                  <h3 className="font-editorial font-bold text-base text-obsidian">
                    {node ? t(node.label_en, node.label_ar) : stop.zoneId}
                  </h3>
                  {matchedArt && (
                    <p className="text-[11px] font-medium text-teal line-clamp-1">
                      {t("Matched:", "مطابق:")} {t(matchedArt.artifact.name_en, matchedArt.artifact.name_ar)}
                    </p>
                  )}
                  <p className="text-xs text-stone line-clamp-2">
                    {meta ? t(meta.sceneryNote_en, meta.sceneryNote_ar) : ""}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
