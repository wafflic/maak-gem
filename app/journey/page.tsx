"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { allNavNodes } from "../../lib/router";
import { useLang } from "../../lib/i18n";
import { useBardySession } from "../../lib/scrollStore";
import { SCENIC_ZONE_META } from "../../lib/scenicProfiles";
import { getPersonalBridge } from "../../lib/personalBridges";
import { getZonePhoto } from "../../lib/zonePhotos";
import { getStationForZone } from "../../lib/physicalStations";
import { buildPhotoHopRoute } from "../../lib/photoHopRoutes";
import { PrecisionUwbFinder } from "../../components/PrecisionUwbFinder";
import { PhotoHopNavigator } from "../../components/PhotoHopNavigator";
import { PhysicalStationCard } from "../../components/PhysicalStationCard";
import { FamilyCrewGameCard } from "../../components/FamilyCrewGameCard";
import { LiveMathDrawer } from "../../components/LiveMathDrawer";
import { AiVoiceNarrator } from "../../components/AiVoiceNarrator";
import { HappeningNowStrip } from "../../components/HappeningNowStrip";
import type { BardyJourneyPlan, PivotType, VibeFocusId, VisitorInput } from "../../lib/bardyMath";

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));
// 80KB canvas renderer only loads when the 3D tab is opened.
const IsometricGemMap3D = dynamic(
  () => import("../../components/IsometricGemMap3D").then((m) => m.IsometricGemMap3D),
  { ssr: false }
);
const MONUMENTAL_PEAKS = new Set(["Z01", "Z02", "Z03", "Z08", "Z09"]);
const TIME_LEFT_OPTIONS = [30, 60, 90];
const VIBE_OPTIONS: Array<{ id: VibeFocusId; en: string; ar: string }> = [
  { id: "gold", en: "More Tutankhamun & Gold", ar: "المزيد من توت عنخ آمون والذهب" },
  { id: "quiet", en: "Quiet Hidden Gems", ar: "كنوز هادئة مخفية" },
  { id: "food", en: "Food & Gardens", ar: "طعام وحدائق" },
  { id: "tech", en: "HoloLens & Tech", ar: "هولولنز والتقنية" },
];

// Remaining (not yet walked) stops and their minutes incl. the walk out to Gate 2
function remainingOf(plan: BardyJourneyPlan, walked: string[]) {
  const rest = plan.stops.filter((s) => !walked.includes(s.zoneId));
  const min =
    rest.reduce((sum, s) => sum + s.walkFromPrevMin + s.dwellMin, 0) +
    (plan.exitRouteToGate2?.totalMinutes ?? 0);
  return { ids: rest.map((s) => s.zoneId), min };
}

export default function WalkGemPage() {
  const { t } = useLang();
  const {
    state,
    plan,
    crewScore,
    completeStop,
    toggleStationStamp,
    setCrewMembers,
    recordCrewRound,
    recordKingSelfie,
    setZoneSentiment,
    togglePhotoSnap,
    triggerPivot,
    toggleQuietMode,
    replanRemaining,
  } = useBardySession();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [navMode, setNavMode] = useState<"uwb" | "photo" | "3d">("uwb");
  const [storyMode, setStoryMode] = useState<"modern" | "verified">("modern");
  const [routeBanner, setRouteBanner] = useState<string | null>(null);
  const [aweCountdown, setAweCountdown] = useState<number | null>(null);
  const [replanBase, setReplanBase] = useState<{ ids: string[]; min: number } | null>(null);

  // Calm 10-second Eyes-Up Awe Cue countdown timer
  useEffect(() => {
    if (aweCountdown === null || aweCountdown <= 0) return;
    const timer = window.setTimeout(() => {
      setAweCountdown((prev) => (prev !== null && prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [aweCountdown]);

  const safeIdx = Math.min(currentIdx, Math.max(0, plan.stops.length - 1));
  const stop = plan.stops[safeIdx];

  if (!stop) return null;

  const nextStop = plan.stops[safeIdx + 1] ?? stop;
  const fromZoneId = stop.zoneId;
  const toZoneId = safeIdx + 1 < plan.stops.length ? nextStop.zoneId : "GATE2";
  const hopWalkMin =
    safeIdx + 1 < plan.stops.length
      ? nextStop.walkFromPrevMin
      : plan.exitRouteToGate2?.totalMinutes ?? 5;
  const photoHopRoute = buildPhotoHopRoute(
    fromZoneId,
    toZoneId,
    hopWalkMin,
    state.input.accessibilityFlags.stepFree
  );
  const node = nodeMap.get(stop.zoneId);
  const meta = SCENIC_ZONE_META[stop.zoneId];
  const photo = getZonePhoto(stop.zoneId);
  const bridge = getPersonalBridge(
    stop.zoneId,
    state.nationality,
    state.career,
    state.hobby,
    state.input.ageBracket
  );
  const sentiment = state.sentimentByZone[stop.zoneId];
  const isLast = safeIdx + 1 >= plan.stops.length;
  const station = getStationForZone(stop.zoneId);
  const hasAnsweredAny =
    Object.keys(state.guessAccuraciesByZone).length > 0 ||
    state.crewMembers.some((m) => m.selfieZoneId !== null);
  const photoLogged = state.photoStationIds.includes(stop.zoneId);
  const isPhotoAllowed = meta ? meta.photoPermitted : true;
  const isMonumentalPeak =
    MONUMENTAL_PEAKS.has(stop.zoneId) || (meta?.scenic.awe ?? 0) >= 0.8;

  const goToStop = (nextIdx: number) => {
    setAweCountdown(null);
    setCurrentIdx(nextIdx);
  };

  const handleReact = (choice: "liked" | "disliked") => {
    // Lock all stops walked up to this point so only upcoming stops re-optimize dynamically
    for (let i = 0; i <= safeIdx; i++) {
      const z = plan.stops[i]?.zoneId;
      if (z) completeStop(z);
    }
    setZoneSentiment(stop.zoneId, choice);

    if (choice === "liked") {
      setRouteBanner(
        t(
          "Route adapted live: You loved this hall—your remaining stops just shifted toward similar artifacts!",
          "تم تحديث المسار: أحببت هذه القاعة—أعدنا ترتيب المحطات القادمة نحو آثار مشابهة!"
        )
      );
    } else {
      setRouteBanner(
        t(
          "Route adapted live: Deprioritized similar halls—your remaining route shifted to a contrasting experience!",
          "تم تغيير المسار: استبعدنا القاعات المشابهة وأعدنا توجيه المحطات القادمة لتجربة مختلفة!"
        )
      );
    }

    if (!isLast) {
      goToStop(Math.min(plan.stops.length - 1, safeIdx + 1));
    }
  };

  const handleReplan = (patch: Partial<VisitorInput>) => {
    const walked = plan.stops.slice(0, safeIdx + 1).map((s) => s.zoneId);
    setReplanBase(remainingOf(plan, walked));
    setRouteBanner(null);
    replanRemaining(walked, patch);
  };

  let replanDiff: string | null = null;
  if (replanBase) {
    const now = remainingOf(plan, state.completedZoneIds);
    const swapped = now.ids.filter((id) => !replanBase.ids.includes(id)).length;
    const dropped = replanBase.ids.filter((id) => !now.ids.includes(id)).length;
    const saved = replanBase.min - now.min;
    const swapEn = swapped > 0 ? `Swapped ${swapped} stop${swapped === 1 ? "" : "s"}` : dropped > 0 ? `Dropped ${dropped} stop${dropped === 1 ? "" : "s"}` : "Same stops";
    const swapAr = swapped > 0 ? `تم تبديل ${swapped} محطة` : dropped > 0 ? `تم حذف ${dropped} محطة` : "نفس المحطات";
    const timeEn = saved > 0 ? `saves ${saved} min` : saved < 0 ? `adds ${-saved} min` : "same time";
    const timeAr = saved > 0 ? `توفير ${saved} دقيقة` : saved < 0 ? `إضافة ${-saved} دقيقة` : "نفس الوقت";
    replanDiff = t(`${swapEn} · ${timeEn} · ${now.min} min left incl. walk to Gate 2`, `${swapAr} · ${timeAr} · متبقي ${now.min} دقيقة شاملة المشي لبوابة 2`);
  }

  const handleNeedPivot = (pivot: PivotType, bannerEn: string, bannerAr: string) => {
    const nextPivot = state.activePivot === pivot ? null : pivot;
    const relief = triggerPivot(nextPivot, stop.zoneId, safeIdx);
    if (nextPivot && relief) {
      const targetNode = nodeMap.get(relief.zoneId);
      const targetName = targetNode ? t(targetNode.label_en, targetNode.label_ar) : relief.zoneId;
      setRouteBanner(
        t(
          `Fastest Next Stop (${relief.walkMin}m): ${targetName} — ${relief.reasonEn}`,
          `أسرع محطة تالية (${relief.walkMin} د): ${targetName} — ${relief.reasonAr}`
        )
      );
    } else if (nextPivot) {
      setRouteBanner(t(bannerEn, bannerAr));
    } else {
      setRouteBanner(
        t("Restored your original personalized path.", "تمت استعادة مسارك الأصلي.")
      );
    }
  };

  return (
    <div className="space-y-6 animate-fade-soft">
      {/* 1. LIVE NEED BUTTONS + QUIET / CURATORIAL MODE TOGGLE */}
      <section className="rounded-2xl bg-white border border-black/10 p-3.5 sm:p-4 space-y-2.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-stone">
            {t("Need to change plans mid-visit? Tap one:", "تحتاج لتغيير خطتك الآن؟ اختر حالة:")}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleQuietMode}
              aria-pressed={state.quietMode}
              className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors ${
                state.quietMode
                  ? "bg-obsidian text-gold-bright border-obsidian"
                  : "bg-alabaster text-stone border-black/12 hover:text-obsidian"
              }`}
            >
              {state.quietMode
                ? t("Quiet Mode: ON", "الوضع الهادئ: مفعل")
                : t("Quiet / Curatorial Mode", "الوضع الهادئ / المتحفي")}
            </button>
            <span className="font-mono text-xs text-stone tabular-nums">
              {t("Stop", "محطة")} {safeIdx + 1} / {plan.stops.length}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              handleNeedPivot(
                "interested",
                "Found the closest thematically similar hall and added it as your next stop!",
                "وجدنا أقرب قاعة مشابهة لاهتمامك وأضفناها كمحطتك التالية!"
              )
            }
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer ${
              state.activePivot === "interested"
                ? "bg-obsidian text-gold-bright border-obsidian"
                : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
            }`}
          >
            ✦ {t("I'm Interested (Similar Nearby)", "مهتم (مشابه بالقرب)")}
          </button>

          <button
            type="button"
            onClick={() =>
              handleNeedPivot(
                "hungry",
                "Added Zooba & 30 North Cafés (Level 0) right into your 3D route!",
                "أضفنا منطقة المطاعم والكافيهات (الطابق 0) مباشرة إلى مسارك ثلاثي الأبعاد!"
              )
            }
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer ${
              state.activePivot === "hungry"
                ? "bg-terracotta text-white border-terracotta"
                : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
            }`}
          >
            ☕ {t("I'm Hungry", "أنا جائع")}
          </button>

          <button
            type="button"
            onClick={() =>
              handleNeedPivot(
                "need_rest",
                "Routed you to shaded benches & the quiet Temple Gardens on Level 0.",
                "وجّهناك إلى المقاعد المظللة وحديقة المعبد الهادئة في الطابق 0."
              )
            }
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer ${
              state.activePivot === "need_rest"
                ? "bg-teal text-white border-teal"
                : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
            }`}
          >
            🪑 {t("I'm Tired / Need Rest", "متعب / أحتاج راحة")}
          </button>

          <button
            type="button"
            onClick={() =>
              handleNeedPivot(
                "too_crowded",
                "Skipping peak crowds—rerouted your 3D map to cool, quiet Cave Galleries.",
                "تجنّبنا الزحام—أعدنا توجيه خريطتك ثلاثية الأبعاد نحو قاعات الكهوف الهادئة."
              )
            }
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer ${
              state.activePivot === "too_crowded"
                ? "bg-obsidian text-white border-obsidian"
                : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
            }`}
          >
            🌊 {t("Too Crowded", "المكان مزدحم")}
          </button>

          <button
            type="button"
            onClick={() =>
              handleNeedPivot(
                "short_on_time",
                "Compressed remaining stops so you still hit highlights and reach Gate 2 on time.",
                "ضغطنا المحطات المتبقية لتلحق بأهم الآثار وبوابة 2 في وقتك."
              )
            }
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer ${
              state.activePivot === "short_on_time"
                ? "bg-gold-text text-white border-gold-text"
                : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
            }`}
          >
            ⏱ {t("Short on Time", "الوقت ضيق")}
          </button>
        </div>

        <div className="border-t border-black/8 pt-2.5 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-stone">
              {t("Running out of time?", "الوقت ينفد؟")}
            </span>
            {TIME_LEFT_OPTIONS.map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => handleReplan({ minutesLeft: state.input.minutesLeft === min ? null : min })}
                aria-pressed={state.input.minutesLeft === min}
                className={`min-h-[44px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer tabular-nums ${
                  state.input.minutesLeft === min
                    ? "bg-gold-text text-white border-gold-text"
                    : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
                }`}
              >
                {t(`${min} min left`, `متبقي ${min} دقيقة`)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-stone">
              {t("Changed my mind:", "غيّرت رأيي:")}
            </span>
            {VIBE_OPTIONS.map((vibe) => (
              <button
                key={vibe.id}
                type="button"
                onClick={() => handleReplan({ vibeFocus: state.input.vibeFocus === vibe.id ? null : vibe.id })}
                aria-pressed={state.input.vibeFocus === vibe.id}
                className={`min-h-[44px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer ${
                  state.input.vibeFocus === vibe.id
                    ? "bg-teal text-white border-teal"
                    : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian"
                }`}
              >
                {t(vibe.en, vibe.ar)}
              </button>
            ))}
          </div>
          {replanDiff && (
            <p role="status" className="text-xs font-semibold text-teal tabular-nums">
              {replanDiff}
              {state.scheduledReturnUber && typeof state.input.minutesLeft === "number" &&
                t(
                  ` · Return Uber moved to ${state.scheduledReturnUber.pickupTime}`,
                  ` · تم نقل موعد أوبر العودة إلى ${state.scheduledReturnUber.pickupTime}`
                )}
            </p>
          )}
        </div>
      </section>

      <HappeningNowStrip
        onAdd={(zoneId) =>
          handleReplan({ addedZoneIds: [...(state.input.addedZoneIds ?? []), zoneId] })
        }
      />

      {/* 1.5 CONTINUOUS BEGINNING-TO-END ROUTE TIMELINE */}
      <section className="rounded-2xl bg-white border border-black/10 px-4 py-3 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="font-mono uppercase tracking-wider font-bold text-teal">
            ✦ {t("Your Beginning-to-End GEM Route", "مسارك الكامل من البداية للنهاية")}
          </span>
          <span className="font-mono text-stone tabular-nums">
            {plan.stops.length} {t("in-path stops", "محطات على المسار")} · {plan.totalWalkMin + plan.totalDwellMin}m
          </span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {plan.stops.map((s, idx) => {
            const sn = nodeMap.get(s.zoneId);
            const active = idx === safeIdx;
            const done = idx < safeIdx || state.completedZoneIds.includes(s.zoneId);
            return (
              <button
                key={s.zoneId}
                type="button"
                onClick={() => goToStop(idx)}
                className={`shrink-0 min-h-[36px] px-3 rounded-full text-xs font-semibold border cursor-pointer transition-colors flex items-center gap-1.5 ${
                  active
                    ? "bg-obsidian text-gold-bright border-obsidian"
                    : done
                    ? "bg-teal/12 text-teal border-teal/30"
                    : "bg-alabaster text-obsidian border-black/10 hover:border-obsidian"
                }`}
              >
                <span className="font-mono text-[10px]">{done && !active ? "✓" : idx + 1}</span>
                <span>{sn ? t(sn.label_en, sn.label_ar).replace(/\s*\([^)]*\)/g, "") : s.zoneId}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. NAVIGATION GUIDE: UWB PRECISION ARROW (DEFAULT) | PHOTO STEPS (NON-UWB) | 3D BUILDING */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap rounded-2xl sm:rounded-full bg-white border border-black/10 p-1 shadow-2xs gap-1">
            <button
              type="button"
              onClick={() => setNavMode("uwb")}
              aria-pressed={navMode === "uwb"}
              className={`min-h-[44px] px-3.5 sm:px-4 rounded-full text-xs font-semibold cursor-pointer ${
                navMode === "uwb"
                  ? "bg-obsidian text-white"
                  : "text-stone hover:text-obsidian"
              }`}
            >
              ◎ {t("Precision Arrow", "سهم الدقة UWB")}
            </button>
            <button
              type="button"
              onClick={() => setNavMode("photo")}
              aria-pressed={navMode === "photo"}
              className={`min-h-[44px] px-3.5 sm:px-4 rounded-full text-xs font-semibold cursor-pointer ${
                navMode === "photo"
                  ? "bg-obsidian text-white"
                  : "text-stone hover:text-obsidian"
              }`}
            >
              📷 {t("Photo Steps (Non-UWB)", "خطوات بالصور (بدون UWB)")}
            </button>
            <button
              type="button"
              onClick={() => setNavMode("3d")}
              aria-pressed={navMode === "3d"}
              className={`min-h-[44px] px-3.5 sm:px-4 rounded-full text-xs font-semibold cursor-pointer ${
                navMode === "3d"
                  ? "bg-obsidian text-white"
                  : "text-stone hover:text-obsidian"
              }`}
            >
              🏛 {t("3D Building", "المبنى 3D")}
            </button>
          </div>
          <span className="text-[11px] text-stone">
            {navMode === "uwb"
              ? t("AirTag-style indoor direction & live meters to your next hall", "توجيه داخلي دقيق بالأمتار نحو القاعة التالية")
              : navMode === "photo"
              ? t("Match the photo with what's in front of you — zero UWB or GPS needed", "طابق الصورة مع ما أمامك — بدون UWB أو GPS")
              : t("Drag to orbit GEM's 3 architectural floors", "اسحب لتدوير طوابق المتحف الثلاثة")}
          </span>
        </div>

        {navMode === "uwb" ? (
          <PrecisionUwbFinder
            fromZoneId={fromZoneId}
            toZoneId={toZoneId}
            walkMin={hopWalkMin}
            stepFree={state.input.accessibilityFlags.stepFree}
            routeChangeBanner={routeBanner}
            onArrive={() => {
              completeStop(stop.zoneId);
              if (!isLast) {
                goToStop(safeIdx + 1);
              }
            }}
            t={t}
          />
        ) : navMode === "photo" ? (
          <PhotoHopNavigator
            route={photoHopRoute}
            routeChangeBanner={routeBanner}
            onArrive={() => {
              completeStop(stop.zoneId);
              if (!isLast) {
                goToStop(safeIdx + 1);
              }
            }}
            t={t}
          />
        ) : (
          <IsometricGemMap3D
            fromId={fromZoneId}
            toId={toZoneId}
            upcomingIds={plan.stops.slice(safeIdx + 1).map((s) => s.zoneId)}
            route={isLast ? plan.exitRouteToGate2 : nextStop.routeToHere}
            walkMin={hopWalkMin}
            routeChangeBanner={routeBanner}
            t={t}
          />
        )}
      </section>

      {/* 3. CURRENT STOP PHOTO CARD + CURATORIAL STORY + TACTILE & CHALLENGE LAYER */}
      <article className="gallery-sheet rounded-3xl overflow-hidden">
        <div className="relative h-64 sm:h-96 w-full bg-obsidian overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.src}
            alt={t(photo.alt_en, photo.alt_ar)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/35" />

          {/* Stop progress dots + FAQ-006 Policy-Compliant Photo Badge */}
          <div className="absolute top-4 inset-x-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {plan.stops.map((s, idx) => (
                <button
                  key={s.zoneId}
                  type="button"
                  onClick={() => goToStop(idx)}
                  aria-label={`Stop ${idx + 1}`}
                  className={`h-2.5 rounded-full cursor-pointer ${
                    idx === safeIdx
                      ? "w-8 bg-gold-bright"
                      : state.sentimentByZone[s.zoneId] === "liked"
                      ? "w-3 bg-teal"
                      : "w-2.5 bg-white/45 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>

            {/* D9: Policy-Compliant Photo Station Badge (FAQ-006) */}
            {!isPhotoAllowed ? (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-terracotta text-white text-[11px] font-bold shadow-xs"
              >
                <span aria-hidden="true">🚫</span>
                {t(
                  "No Photos · Restricted Tomb Gallery (FAQ-006)",
                  "ممنوع التصوير · قاعة محمية (FAQ-006)"
                )}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => togglePhotoSnap(stop.zoneId)}
                aria-pressed={photoLogged}
                className={`inline-flex items-center gap-1.5 min-h-[32px] px-3 rounded-full text-[11px] font-semibold backdrop-blur-md border cursor-pointer transition-colors ${
                  photoLogged
                    ? "bg-teal text-white border-teal"
                    : "bg-obsidian/70 text-white border-white/25 hover:bg-obsidian/90"
                }`}
              >
                <span aria-hidden="true">📷</span>
                {photoLogged
                  ? t("Photo Logged · No Flash", "تم حفظ نقطة التصوير · بدون فلاش")
                  : t("Photo OK · No Flash (FAQ-006)", "التصوير مسموح · بدون فلاش (FAQ-006)")}
              </button>
            )}
          </div>

          <div className="absolute bottom-5 inset-x-6 text-white">
            <h1 className="font-editorial text-2xl sm:text-4xl font-bold tracking-tight">
              {node ? t(node.label_en, node.label_ar) : stop.zoneId}
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1">
              {meta ? t(meta.sceneryNote_en, meta.sceneryNote_ar) : ""}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* D5: 10-Second "Eyes-Up Awe Cue" calm banner on monumental peaks */}
          {meta && isMonumentalPeak && (
            <div className="rounded-2xl bg-papyrus/85 border border-gold/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 flex-1 min-w-[200px]">
                <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-gold-text">
                  ✦ {t("10-Second Eyes-Up Awe Cue", "توقف 10 ثوانٍ — ارفع نظرك")}
                </p>
                <p className="text-xs sm:text-sm text-obsidian/90 leading-relaxed">
                  {t(meta.aweCue_en, meta.aweCue_ar)}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setAweCountdown((prev) =>
                    prev !== null && prev > 0 ? null : 10
                  )
                }
                className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer tabular-nums shrink-0 ${
                  aweCountdown === 0
                    ? "bg-teal text-white border-teal"
                    : aweCountdown !== null
                    ? "bg-obsidian text-gold-bright border-obsidian"
                    : "bg-white text-obsidian border-gold/45 hover:border-obsidian"
                }`}
              >
                {aweCountdown === null
                  ? t("Eyes Up · 10s", "ارفع نظرك · 10ث")
                  : aweCountdown > 0
                  ? t(`Breathe… ${aweCountdown}s`, `تأمل… ${aweCountdown}ث`)
                  : t("✓ Moment Taken", "✓ لحظة مكتملة")}
              </button>
            </div>
          )}

          {/* Z08 Dual-Wing local crowd hint (D6) */}
          {stop.zoneId === "Z08" && stop.tutWingHint && (
            <div className="rounded-xl bg-teal/8 border border-teal/25 px-4 py-2.5 text-xs text-obsidian">
              <strong className="text-teal">
                {t("Tutankhamun Twin-Wing Tip:", "نصيحة جناحي توت عنخ آمون:")}
              </strong>{" "}
              {stop.tutWingHint === "reverse_carter"
                ? t(
                    "Take Atelier Brückner's Howard Carter Reverse Wing (Discovery Route) to sidestep peak entrance queues.",
                    "اسلك مسار اكتشاف هوارد كارتر العكسي لتجنب ازدحام المدخل الرئيسي."
                  )
                : t(
                    "Follow the black floor Curatorial Path for the chronological King's Life narrative.",
                    "اتبع المسار الأرضي الأسود لتسلسل حياة الملك الزمني."
                  )}
            </div>
          )}

          {/* D4: Modern Story ↔ Verified GEM Fact (R1) toggle + 25s Offline Bilingual Voice Playback */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="tablist"
                aria-label={t("Story detail mode", "نمط السرد")}
                className="inline-flex rounded-full bg-alabaster p-0.5 border border-black/10"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={storyMode === "modern"}
                  onClick={() => setStoryMode("modern")}
                  className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                    storyMode === "modern"
                      ? "bg-obsidian text-white"
                      : "text-stone hover:text-obsidian"
                  }`}
                >
                  {t("Modern Story", "قصة عصرية")}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={storyMode === "verified"}
                  onClick={() => setStoryMode("verified")}
                  className={`min-h-[34px] px-3.5 rounded-full text-xs font-semibold cursor-pointer ${
                    storyMode === "verified"
                      ? "bg-teal text-white"
                      : "text-stone hover:text-obsidian"
                  }`}
                >
                  {t("Verified GEM Fact (R1)", "حقيقة موثقة (R1)")}
                </button>
              </div>
            </div>

            <p className="text-base sm:text-lg text-obsidian leading-relaxed">
              {storyMode === "verified"
                ? meta
                  ? t(meta.verifiedFact_en, meta.verifiedFact_ar)
                  : ""
                : meta
                ? t(meta.modernStory_en, meta.modernStory_ar)
                : ""}
            </p>

            {bridge && (
              <div className="space-y-2">
                <p className="text-base sm:text-lg text-obsidian leading-relaxed">
                  {t(bridge.text_en, bridge.text_ar)}
                </p>
                {bridge.citations && bridge.citations.length > 0 && (
                  <p className="text-[11px] text-stone leading-relaxed">
                    <span className="font-semibold text-obsidian/70">
                      {t("Research references:", "المراجع البحثية:")}
                    </span>{" "}
                    {bridge.citations.join(" · ")}
                  </p>
                )}
              </div>
            )}

            {storyMode === "verified" && meta && (
              <p className="text-[11px] font-mono text-teal">
                {t("Verified GEM Source:", "المصدر الموثق:")} {meta.sourceRef}
              </p>
            )}

            {/* Studio AI Voice Narrator (Reads this hall's story + personal connection!) */}
            <AiVoiceNarrator
              compact
              title={node ? t(node.label_en, node.label_ar) : stop.zoneId}
              scriptEn={`${meta?.modernStory_en ?? ""} ${bridge?.text_en ?? ""}`.trim()}
              scriptAr={`${meta?.modernStory_ar ?? ""} ${bridge?.text_ar ?? ""}`.trim()}
              badgeEn={`AI Voice Guide for ${state.visitorName}`}
              badgeAr={`المرشد الصوتي الذكي لـ ${state.visitorName}`}
            />
          </div>

          {/* Material-Impact Physical Station (only when this hall has a hands-on station) */}
          {station && (
            <PhysicalStationCard
              station={station}
              isStamped={state.stampedStationCodes.includes(station.code)}
              totalStampedCount={state.stampedStationCodes.length}
              onToggleStamp={() => toggleStationStamp(station.code)}
              t={t}
            />
          )}

          {/* 4. CONCRETE & RANKABLE GAMIFICATION: 18 UNIQUE ZONE CHALLENGES (Hidden in Quiet Mode) */}
          {state.quietMode ? (
            <div className="rounded-2xl bg-alabaster/70 border border-black/8 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-stone">
                {t(
                  "Quiet / Curatorial Mode is on — gamification hidden for a calm solo walk.",
                  "الوضع الهادئ مفعّل — تم إخفاء التحديات لجولة هادئة."
                )}
              </p>
              <button
                type="button"
                onClick={toggleQuietMode}
                className="min-h-[34px] px-3 rounded-full bg-white border border-black/12 text-xs font-semibold text-obsidian hover:border-obsidian cursor-pointer"
              >
                {t("Show Challenge", "إظهار التحدي")}
              </button>
            </div>
          ) : (
            <FamilyCrewGameCard
              key={stop.zoneId}
              currentZoneId={stop.zoneId}
              routeZoneIds={plan.stops.map((s) => s.zoneId)}
              crewAlias={state.crewAlias}
              crewMembers={state.crewMembers}
              crewScoreTotal={crewScore.total}
              roundResult={state.crewGameResultsByZone[stop.zoneId]}
              hasAnyScore={hasAnsweredAny}
              onSetCrewMembers={setCrewMembers}
              onRecordKingSelfie={recordKingSelfie}
              onRecordCrewRound={recordCrewRound}
              t={t}
            />
          )}

          {/* 5. TWO BIG REACTION BUTTONS — DYNAMICALLY ADAPTS YOUR NEXT STOP! */}
          <div className="space-y-2.5 pt-2 border-t border-black/8">
            <p className="text-xs font-semibold text-stone text-center">
              {t(
                "How did you feel about this place? Your answer updates your 3D route & builds your BARDY scroll.",
                "ما رأيك في هذا المكان؟ إجابتك تُعدّل مسارك ثلاثي الأبعاد وتبني بردية BARDY الخاصة بك."
              )}
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleReact("liked")}
                className={`min-h-[56px] rounded-2xl text-sm sm:text-base font-semibold border flex items-center justify-center gap-2 cursor-pointer ${
                  sentiment === "liked"
                    ? "bg-obsidian text-gold-bright border-obsidian shadow-sm"
                    : "bg-white text-obsidian border-black/15 hover:border-obsidian"
                }`}
              >
                <span aria-hidden="true">♥</span>
                <span>{t("Liked This Stop", "أعجبني هذا المكان")}</span>
              </button>

              <button
                type="button"
                onClick={() => handleReact("disliked")}
                className={`min-h-[56px] rounded-2xl text-sm sm:text-base font-semibold border flex items-center justify-center gap-2 cursor-pointer ${
                  sentiment === "disliked"
                    ? "bg-stone text-white border-stone"
                    : "bg-white text-stone border-black/15 hover:border-stone hover:text-obsidian"
                }`}
              >
                <span aria-hidden="true">✕</span>
                <span>{t("Didn't Like It", "لم يعجبني")}</span>
              </button>
            </div>
          </div>

          {/* Clean Prev / Next / Finish Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              disabled={safeIdx === 0}
              onClick={() => goToStop(Math.max(0, safeIdx - 1))}
              className="min-h-[42px] px-4 rounded-full text-xs font-semibold text-stone hover:text-obsidian disabled:opacity-35 cursor-pointer"
            >
              {t("← Previous", "السابق →")}
            </button>

            <div className="flex items-center gap-2.5">
              {!isLast ? (
                <button
                  type="button"
                  onClick={() => goToStop(Math.min(plan.stops.length - 1, safeIdx + 1))}
                  className="min-h-[42px] px-5 rounded-full bg-alabaster border border-black/12 text-xs font-semibold text-obsidian hover:border-obsidian cursor-pointer"
                >
                  {t("Skip to Next Stop →", "تخطي للمحطة التالية ←")}
                </button>
              ) : (
                <Link
                  href="/scroll"
                  className="min-h-[46px] px-6 rounded-full bg-obsidian text-gold-bright hover:bg-teal hover:text-white text-sm font-semibold flex items-center justify-center"
                >
                  {t("Finish & Unroll My BARDY →", "إنهاء وفتح بردية BARDY ←")}
                </Link>
              )}
            </div>
          </div>
        </div>
      </article>

      {/* Builder / Judge View ONLY: Live Math & Sentiment Telemetry */}
      {state.viewMode === "builder" && (
        <LiveMathDrawer plan={plan} sentimentByZone={state.sentimentByZone} t={t} />
      )}
    </div>
  );
}
