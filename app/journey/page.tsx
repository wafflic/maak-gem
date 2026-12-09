"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { allNavNodes } from "../../lib/router";
import { useLang } from "../../lib/i18n";
import { useBardySession } from "../../lib/scrollStore";
import { SCENIC_ZONE_META, VIBE_STAMPS } from "../../lib/scenicProfiles";
import { getPersonalBridge } from "../../lib/personalBridges";
import { getZonePhoto } from "../../lib/zonePhotos";
import { getZoneChallenge } from "../../lib/zoneChallenges";
import { buildPhotoHopRoute } from "../../lib/photoHopRoutes";
import { PhotoHopNavigator } from "../../components/PhotoHopNavigator";
import { LimestonePolish } from "../../components/LimestonePolish";
import { LiveMathDrawer } from "../../components/LiveMathDrawer";
import { AiVoiceNarrator } from "../../components/AiVoiceNarrator";
import type { PivotType } from "../../lib/bardyMath";

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));
// 80KB canvas renderer only loads when the 3D tab is opened.
const IsometricGemMap3D = dynamic(
  () => import("../../components/IsometricGemMap3D").then((m) => m.IsometricGemMap3D),
  { ssr: false }
);
const MONUMENTAL_PEAKS = new Set(["Z01", "Z02", "Z03", "Z08", "Z09"]);

export default function WalkGemPage() {
  const { t } = useLang();
  const {
    state,
    plan,
    crewScore,
    completeStop,
    markPolished,
    setVibeStamp,
    setZoneSentiment,
    recordGuess,
    togglePhotoSnap,
    triggerPivot,
    toggleQuietMode,
  } = useBardySession();

  const [currentIdx, setCurrentIdx] = useState(0);
  const [navMode, setNavMode] = useState<"photo" | "3d">("photo");
  const [storyMode, setStoryMode] = useState<"modern" | "verified">("modern");
  const [routeBanner, setRouteBanner] = useState<string | null>(null);
  const [aweCountdown, setAweCountdown] = useState<number | null>(null);
  const [polishOpenZoneId, setPolishOpenZoneId] = useState<string | null>(null);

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
    state.hobby
  );
  const sentiment = state.sentimentByZone[stop.zoneId];
  const isLast = safeIdx + 1 >= plan.stops.length;
  const challenge = getZoneChallenge(stop.zoneId);
  const recordedAccuracy = state.guessAccuraciesByZone[stop.zoneId];
  const hasAnsweredThis = typeof recordedAccuracy === "number";
  const hasAnsweredAny = Object.keys(state.guessAccuraciesByZone).length > 0;
  const isPolished = state.polishedZoneIds.includes(stop.zoneId);
  const currentVibe = state.vibeStampsByZone[stop.zoneId];
  const photoLogged = state.photoStationIds.includes(stop.zoneId);
  const isPhotoAllowed = meta ? meta.photoPermitted : true;
  const isMonumentalPeak =
    MONUMENTAL_PEAKS.has(stop.zoneId) || (meta?.scenic.awe ?? 0) >= 0.8;

  // Simulated Daily Crew Rank (tagged Pilot Simulation)
  const estimatedRank = Math.max(12, Math.round(1420 * (1 - crewScore.total / 1080)));
  const topPct = Math.max(1, Math.round((estimatedRank / 1420) * 100));

  const goToStop = (nextIdx: number) => {
    setAweCountdown(null);
    setPolishOpenZoneId(null);
    setCurrentIdx(nextIdx);
  };

  const handleReact = (choice: "liked" | "disliked") => {
    setZoneSentiment(stop.zoneId, choice);
    completeStop(stop.zoneId);

    if (choice === "liked") {
      setRouteBanner(
        t(
          "Route adapted live: You loved this hall—we boosted similar hidden gems on your live route ahead!",
          "تم تحديث المسار: أحببت هذه القاعة—أضفنا قاعات مشابهة لها على مسارك المباشر!"
        )
      );
    } else {
      setRouteBanner(
        t(
          "Route adapted live: Swapped your upcoming path to a contrasting hall on your live route ahead!",
          "تم تغيير المسار: استبدلنا المحطة التالية بتجربة مختلفة تماماً على مسارك المباشر!"
        )
      );
    }

    if (!isLast) {
      goToStop(Math.min(plan.stops.length - 1, safeIdx + 1));
    }
  };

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
      </section>

      {/* 2. NAVIGATION GUIDE: EYE-LEVEL PHOTO HOP STORYBOARD (DEFAULT) + OPTIONAL 3D VIEW */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-full bg-white border border-black/10 p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setNavMode("photo")}
              aria-pressed={navMode === "photo"}
              className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${
                navMode === "photo"
                  ? "bg-obsidian text-white"
                  : "text-stone hover:text-obsidian"
              }`}
            >
              📷 {t("Photo Walk Guide", "دليل الصور خطوة بخطوة")}
            </button>
            <button
              type="button"
              onClick={() => setNavMode("3d")}
              aria-pressed={navMode === "3d"}
              className={`min-h-[36px] px-4 rounded-full text-xs font-semibold cursor-pointer ${
                navMode === "3d"
                  ? "bg-obsidian text-white"
                  : "text-stone hover:text-obsidian"
              }`}
            >
              🏛 {t("3D Building View", "خريطة المبنى 3D")}
            </button>
          </div>
          <span className="text-[11px] text-stone">
            {navMode === "photo"
              ? t("Match the photo with what's in front of you — zero GPS needed", "طابق الصورة مع ما أمامك — بدون GPS")
              : t("Drag to orbit GEM's 3 architectural floors", "اسحب لتدوير طوابق المتحف الثلاثة")}
          </span>
        </div>

        {navMode === "photo" ? (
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
            route={nextStop.routeToHere}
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

            {storyMode === "verified" && meta && (
              <p className="text-[11px] font-mono text-teal">
                {t("Verified GEM Source:", "المصدر الموثق:")} {meta.sourceRef}
              </p>
            )}

            {bridge && (
              <div className="rounded-2xl bg-gradient-to-br from-[#FBF4E1] to-[#F5E8C8] border-2 border-gold/55 p-4 sm:p-5 space-y-1.5 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-gold-text">
                    ✦ {t(`Why This Hall Relates to ${state.visitorName}`, `لماذا يرتبط هذا المكان بك (${state.visitorName})`)}
                  </p>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-white/80 text-teal border border-teal/20">
                    {t(bridge.badge_en, bridge.badge_ar)}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-obsidian font-medium leading-relaxed">
                  {t(bridge.text_en, bridge.text_ar)}
                </p>
              </div>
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

          {/* D3: Clean Optional 3-Sec Limestone Thumb-Polish Tactile Reveal (with 1-tap Reveal All) */}
          <div className="space-y-2">
            {isPolished ? (
              <LimestonePolish
                zoneLabel={node ? t(node.label_en, node.label_ar) : stop.zoneId}
                stationCode={meta?.stationCode ?? null}
                polished={true}
                onPolished={() => markPolished(stop.zoneId)}
                t={t}
              />
            ) : polishOpenZoneId === stop.zoneId ? (
              <LimestonePolish
                zoneLabel={node ? t(node.label_en, node.label_ar) : stop.zoneId}
                stationCode={meta?.stationCode ?? null}
                polished={false}
                onPolished={() => markPolished(stop.zoneId)}
                t={t}
              />
            ) : (
              <div className="rounded-xl bg-alabaster border border-black/8 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-obsidian">
                  {meta?.stationCode
                    ? t(
                        `✦ Station ${meta.stationCode} · 3-Sec Limestone Polish Seal`,
                        `✦ المحطة ${meta.stationCode} · صقل الحجر الجيري (3 ثوانٍ)`
                      )
                    : t(
                        "✦ Optional 3-Sec Limestone Thumb-Polish Seal",
                        "✦ ختم صقل الحجر الجيري الاختياري (3 ثوانٍ)"
                      )}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPolishOpenZoneId(stop.zoneId)}
                    className="min-h-[34px] px-3 rounded-full bg-white border border-black/12 hover:border-obsidian text-xs font-semibold text-obsidian cursor-pointer"
                  >
                    {t("Polish Stone", "اصقل الحجر")}
                  </button>
                  <button
                    type="button"
                    onClick={() => markPolished(stop.zoneId)}
                    className="min-h-[34px] px-3 rounded-full bg-teal/12 text-teal hover:bg-teal hover:text-white text-xs font-semibold cursor-pointer"
                  >
                    {t("Reveal All", "إظهار فوري")}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* D8: Optional 1-Tap 2-Word Vibe Stamp */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-stone">
              {t("Stamp this stop's vibe:", "طابع هذه المحطة:")}
            </span>
            {VIBE_STAMPS.map((stamp) => {
              const active = currentVibe === stamp.id;
              return (
                <button
                  key={stamp.id}
                  type="button"
                  onClick={() => setVibeStamp(stop.zoneId, stamp.id)}
                  aria-pressed={active}
                  className={`min-h-[34px] px-3 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                    active
                      ? "bg-gold/25 text-obsidian border-gold"
                      : "bg-white text-stone border-black/10 hover:text-obsidian hover:border-obsidian/40"
                  }`}
                >
                  {active ? "✦ " : ""}
                  {t(stamp.en, stamp.ar)}
                </button>
              );
            })}
          </div>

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
            <div
              key={stop.zoneId}
              className="rounded-2xl bg-alabaster/90 border border-black/10 p-5 space-y-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex-1 min-w-[220px]">
                  <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-teal">
                    ✦ {t("Daily GEM Challenge ·", "تحدي المتحف اليومي ·")} {state.crewAlias}
                  </p>
                  <h2 className="font-editorial text-base sm:text-lg font-bold text-obsidian mt-0.5">
                    {t(challenge.questionEn, challenge.questionAr)}
                  </h2>
                </div>
                <div className="text-end shrink-0">
                  {hasAnsweredAny ? (
                    <>
                      <p className="font-mono text-sm font-bold text-obsidian tabular-nums">
                        {crewScore.total} / 1,000 pts
                      </p>
                      <p className="text-[10px] text-stone tabular-nums">
                        {t(
                          `Top ${topPct}% of 1,420 crews today`,
                          `أفضل ${topPct}% من 1,420 مجموعة اليوم`
                        )}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-mono text-sm font-bold text-stone tabular-nums">
                        0 / 1,000 pts
                      </p>
                      <p className="text-[10px] text-stone">
                        {t("Pick an answer to score", "اختر إجابة لحساب نقاطك")}
                      </p>
                    </>
                  )}
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-2">
                {challenge.options.map((opt) => {
                  const picked = recordedAccuracy === opt.accuracy;
                  return (
                    <button
                      key={`${stop.zoneId}-${opt.labelEn}`}
                      type="button"
                      onClick={() => recordGuess(stop.zoneId, opt.accuracy)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border text-start cursor-pointer ${
                        picked
                          ? opt.accuracy === 100
                            ? "bg-teal text-white border-teal"
                            : "bg-gold/25 text-obsidian border-gold"
                          : "bg-white text-obsidian border-black/12 hover:border-obsidian"
                      }`}
                    >
                      {t(opt.labelEn, opt.labelAr)}
                    </button>
                  );
                })}
              </div>

              {hasAnsweredThis && (
                <p className="animate-fade-soft text-xs text-teal font-medium leading-relaxed">
                  {recordedAccuracy === 100
                    ? t("🎯 Bullseye (+100% accuracy)! ", "🎯 إجابة دقيقة 100%! ")
                    : t(`✓ Scored ${recordedAccuracy}% accuracy! `, `✓ دقة ${recordedAccuracy}%! `)}
                  {t(challenge.revealEn, challenge.revealAr)}{" "}
                  <span className="font-mono text-[10px] text-stone">
                    [{challenge.sourceRef}]
                  </span>
                </p>
              )}
            </div>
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
