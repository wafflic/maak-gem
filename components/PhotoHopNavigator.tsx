"use client";

import { useRef, useState } from "react";
import type { HopOverlay, PhotoHopRoute } from "../lib/photoHopRoutes";

interface PhotoHopNavigatorProps {
  route: PhotoHopRoute;
  routeChangeBanner?: string | null;
  onArrive?: () => void;
  t: (en: string, ar: string) => string;
}

/** High-contrast visual directional overlay rendered directly over the eye-level photo */
function DirectionalOverlay({
  overlay,
  t,
}: {
  overlay: HopOverlay;
  t: (en: string, ar: string) => string;
}) {
  const label =
    overlay.labelEn || overlay.labelAr
      ? t(overlay.labelEn ?? "", overlay.labelAr ?? "")
      : null;

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 pointer-events-none select-none z-10"
      style={{ left: `${overlay.xPct}%`, top: `${overlay.yPct}%` }}
    >
      {overlay.type === "highlight-ring" ? (
        <div className="relative flex items-center justify-center">
          <span className="absolute w-20 h-20 rounded-full border-2 border-gold-bright/90 animate-beacon" />
          <span className="w-12 h-12 rounded-full bg-teal/85 border-2 border-white shadow-lg flex items-center justify-center text-white">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
          </span>
        </div>
      ) : overlay.type === "check-badge" ? (
        <div className="w-14 h-14 rounded-full bg-emerald-600/95 border-2 border-white shadow-xl flex items-center justify-center text-white">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
      ) : (
        <div className="relative flex items-center justify-center">
          <span className="absolute w-16 h-16 rounded-full bg-gold-bright/35 animate-beacon" />
          <span className="relative w-12 h-12 rounded-full bg-obsidian/90 border-2 border-gold-bright shadow-xl flex items-center justify-center text-gold-bright">
            {overlay.type === "arrow-left" ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            ) : overlay.type === "arrow-right" ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5" />
                <path d="m5 12 7-7 7 7" />
              </svg>
            )}
          </span>
        </div>
      )}

      {label && (
        <span className="px-2.5 py-1 rounded-full bg-obsidian/90 text-white border border-gold-bright/60 text-[11px] font-bold shadow-md whitespace-nowrap backdrop-blur-sm">
          {label}
        </span>
      )}
    </div>
  );
}

/**
 * PhotoHopNavigator — Eye-level 3-to-4 step visual storyboard ("Orient -> Decision -> Arrival").
 * Match what's on your screen directly with what's in front of your eyes—no GPS, BLE, or map rotation needed.
 */
export function PhotoHopNavigator({
  route,
  routeChangeBanner,
  onArrive,
  t,
}: PhotoHopNavigatorProps) {
  const routeKey = `${route.fromStop}->${route.toStop}`;
  const [stepState, setStepState] = useState<{ key: string; idx: number; arrived: boolean }>({
    key: routeKey,
    idx: 0,
    arrived: false,
  });
  const [overviewOpen, setOverviewOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const currentIdx = stepState.key === routeKey ? stepState.idx : 0;
  const arrived = stepState.key === routeKey ? stepState.arrived : false;
  const totalSteps = route.steps.length;
  const safeIdx = Math.min(currentIdx, Math.max(0, totalSteps - 1));
  const step = route.steps[safeIdx];
  if (!step) return null;

  const isFirst = safeIdx === 0;
  const isLast = safeIdx === totalSteps - 1;

  const goTo = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(totalSteps - 1, nextIdx));
    setStepState({ key: routeKey, idx: clamped, arrived: false });
  };

  const handleArrived = () => {
    setStepState({ key: routeKey, idx: safeIdx, arrived: true });
    onArrive?.();
  };

  const stageLabel =
    step.stage === "orient"
      ? t("1 · Orient Yourself", "1 · حدد اتجاهك")
      : step.stage === "arrival"
      ? t("Arrival", "الوصول")
      : t("Decision Point", "نقطة التحرك");

  return (
    <div className="rounded-3xl bg-white border border-black/10 overflow-hidden shadow-xs">
      {/* 1. TOP PROGRESS BAR + WALK TIME + ACCESSIBILITY BADGE */}
      <div className="px-4 sm:px-6 pt-4 pb-3.5 border-b border-black/8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-teal">
              {t("Eye-Level Visual Walk Guide", "دليل المشي المصوّر بمستوى العين")}
            </p>
            <p className="text-sm sm:text-base font-bold text-obsidian truncate">
              {t(route.fromLabelEn, route.fromLabelAr)} →{" "}
              <span className="text-gold-text">{t(route.toLabelEn, route.toLabelAr)}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOverviewOpen((v) => !v)}
            aria-expanded={overviewOpen}
            className="min-h-[34px] px-3 rounded-full bg-alabaster border border-black/12 hover:border-obsidian text-[11px] font-semibold text-obsidian cursor-pointer shrink-0"
          >
            {overviewOpen
              ? t("Hide Full List", "إخفاء القائمة")
              : t(`All ${totalSteps} Steps`, `كل الخطوات (${totalSteps})`)}
          </button>
        </div>

        {/* Live Dynamic Reroute Banner (from Liked / Disliked / Need Buttons) */}
        {routeChangeBanner && (
          <div className="animate-fade-soft rounded-xl bg-teal/10 border border-teal/25 px-3.5 py-2 text-xs font-semibold text-teal flex items-center gap-2">
            <span aria-hidden="true">✦</span>
            <span>{routeChangeBanner}</span>
          </div>
        )}

        {/* Segmented Progress Bar + Metadata Pills */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5" role="progressbar" aria-valuenow={safeIdx + 1} aria-valuemin={1} aria-valuemax={totalSteps}>
            {route.steps.map((s, idx) => (
              <button
                key={s.stepNumber}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={t(`Step ${idx + 1} of ${totalSteps}`, `خطوة ${idx + 1} من ${totalSteps}`)}
                className={`h-2 flex-1 rounded-full cursor-pointer transition-colors ${
                  idx < safeIdx
                    ? "bg-teal"
                    : idx === safeIdx
                    ? "bg-obsidian"
                    : "bg-black/12 hover:bg-black/25"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone">
            <span className="font-mono font-bold text-obsidian tabular-nums">
              {t(`Step ${safeIdx + 1} of ${totalSteps}`, `الخطوة ${safeIdx + 1} من ${totalSteps}`)} ·{" "}
              {t(route.estimatedWalkTimeEn, route.estimatedWalkTimeAr)}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-teal/10 text-teal font-semibold">
              ♿ {t(route.accessibilityTagEn, route.accessibilityTagAr)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. FULL-BLEED EYE-LEVEL HERO PHOTO CARD WITH DIRECTIONAL OVERLAY (Touch Swipe Enabled!) */}
      <div
        className="relative h-60 sm:h-80 w-full bg-obsidian overflow-hidden touch-pan-y select-none"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const dx = endX - touchStartX.current;
          touchStartX.current = null;
          if (Math.abs(dx) > 42) {
            if (dx < 0 && !isLast) goTo(safeIdx + 1);
            if (dx > 0 && !isFirst) goTo(safeIdx - 1);
          }
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={step.imageUrl}
          alt={t(step.imageAltEn, step.imageAltAr)}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-obsidian/15 to-obsidian/30" />

        {/* Stage Pill Top-Left */}
        <span
          className={`absolute top-3.5 start-3.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider backdrop-blur-md border ${
            step.stage === "arrival"
              ? "bg-emerald-700/90 text-white border-emerald-300/40"
              : "bg-obsidian/80 text-gold-bright border-white/20"
          }`}
        >
          {stageLabel}
        </span>

        {/* Swipe Hint Top-Right */}
        <span className="absolute top-3.5 end-3.5 px-2.5 py-1 rounded-full bg-obsidian/65 text-white/85 text-[10px] font-medium backdrop-blur-sm">
          {t("Swipe photo ↔", "اسحب الصورة ↔")}
        </span>

        {/* Crisp Directional Arrow / Highlight Ring / Check Badge Overlay */}
        <DirectionalOverlay overlay={step.overlay} t={t} />
      </div>

      {/* 3. 3-SECOND SCANNABLE TEXT BLOCK (Anchor -> Action -> Confirmation) */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="space-y-2">
          <p className="text-xs sm:text-sm font-semibold text-stone">
            {t(step.anchorCueEn, step.anchorCueAr)}
          </p>
          <p className="font-editorial text-lg sm:text-xl font-bold text-obsidian leading-snug">
            {t(step.actionInstructionEn, step.actionInstructionAr)}
          </p>
          <p className="text-xs sm:text-sm text-teal font-medium flex items-start gap-2 pt-0.5">
            <span aria-hidden="true" className="shrink-0 font-bold">✓</span>
            <span>{t(step.confirmationCueEn, step.confirmationCueAr)}</span>
          </p>
        </div>

        {/* 4. THUMB-FRIENDLY BOTTOM NAVIGATION CONTROLS */}
        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => goTo(safeIdx - 1)}
            className="min-h-[48px] px-5 rounded-full bg-alabaster border border-black/12 text-xs sm:text-sm font-semibold text-obsidian hover:border-obsidian disabled:opacity-35 cursor-pointer"
          >
            {t("← Previous", "السابق →")}
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={() => goTo(safeIdx + 1)}
              className="flex-1 min-h-[48px] px-6 rounded-full bg-obsidian text-white hover:bg-teal text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {t("Next Step →", "الخطوة التالية ←")}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleArrived}
              className={`flex-1 min-h-[48px] px-6 rounded-full text-xs sm:text-sm font-semibold cursor-pointer ${
                arrived
                  ? "bg-emerald-700 text-white"
                  : "bg-teal text-white hover:bg-obsidian"
              }`}
            >
              {arrived
                ? t("✓ Arrived — Unlocked Next Stop", "✓ وصلت — تم فتح المحطة التالية")
                : t("✓ I've Arrived", "✓ لقد وصلت")}
            </button>
          )}
        </div>

        {/* 5. FALLBACK / FULL WALK OVERVIEW VERTICAL LIST */}
        {overviewOpen && (
          <ol className="animate-fade-soft pt-3 mt-2 border-t border-black/8 space-y-2.5">
            {route.steps.map((s, idx) => (
              <li key={s.stepNumber}>
                <button
                  type="button"
                  onClick={() => goTo(idx)}
                  className={`w-full text-start rounded-2xl p-3 border flex items-start gap-3 cursor-pointer ${
                    idx === safeIdx
                      ? "bg-alabaster border-obsidian"
                      : "bg-white border-black/8 hover:border-black/25"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      idx === safeIdx
                        ? "bg-obsidian text-gold-bright"
                        : "bg-alabaster text-stone border border-black/10"
                    }`}
                  >
                    {s.stepNumber}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-bold text-obsidian leading-snug">
                      {t(s.actionInstructionEn, s.actionInstructionAr)}
                    </p>
                    <p className="text-[11px] text-stone">
                      {t(s.confirmationCueEn, s.confirmationCueAr)}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
