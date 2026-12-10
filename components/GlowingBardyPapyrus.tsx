"use client";

import { useEffect, useMemo, useRef } from "react";
import type { BardyJourneyPlan, ScrollSignature } from "../lib/bardyMath";
import type { BardySessionState } from "../lib/scrollStore";
import {
  matchKindredPharaoh,
  transliterateToCartouche,
} from "../lib/hieroglyphs";
import { allNavNodes } from "../lib/router";
import { getZonePhoto } from "../lib/zonePhotos";
import { buildWrappedScrollStats } from "../lib/artifactMatchingEngine";
import { PHYSICAL_STATIONS } from "../lib/physicalStations";
import {
  buildPersonalizedWrappedCopy,
  getAssignedKingById,
} from "../lib/assignedKings";

const TUNABLE_PARAMS = {
  desktopMoteCount: 14,
  mobileMoteCount: 7,
  maxDpr: 2,
  moteDriftSpeed: 0.12,
  moteAlphaMax: 0.24,
  pointerGlowRadius: 180,
  pointerGlowAlpha: 0.1,
} as const;

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));

interface GlowingBardyPapyrusProps {
  plan: BardyJourneyPlan;
  state: BardySessionState;
  signature: ScrollSignature;
  crewScoreTotal?: number;
  isUnrolled: boolean;
  onToggleUnroll: () => void;
  t: (en: string, ar: string) => string;
}

function TurnedWoodBrassRoller({ onClick, ariaLabel }: { onClick: () => void; ariaLabel: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="w-full flex items-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-teal relative z-20"
    >
      <span
        aria-hidden="true"
        className="w-4 h-5 rounded-s-full shrink-0 border-y border-s border-[#4E350B]"
        style={{
          background:
            "linear-gradient(180deg, #7A5616 0%, #F0D88C 32%, #B88A2C 68%, #4F3609 100%)",
          boxShadow: "0 4px 10px -2px rgba(28, 17, 6, 0.45)",
        }}
      />
      <span
        aria-hidden="true"
        className="w-3.5 h-8 rounded-[3px] shrink-0 border border-[#4E350B]"
        style={{
          background:
            "linear-gradient(180deg, #6E4C10 0%, #F5E19E 28%, #C39535 65%, #4A3108 100%)",
          boxShadow: "0 6px 14px -3px rgba(28, 17, 6, 0.5)",
        }}
      />
      <span
        aria-hidden="true"
        className="flex-1 h-7 border-y border-[#231409] relative overflow-hidden transition-transform group-hover:brightness-105"
        style={{
          background:
            "linear-gradient(180deg, #2D1B0E 0%, #6E4728 24%, #8B5C36 36%, #56351C 64%, #2B180B 88%, #1A0E06 100%)",
          boxShadow:
            "inset 0 1px 0 rgba(255, 232, 192, 0.28), 0 8px 18px -4px rgba(24, 14, 5, 0.52)",
        }}
      >
        <span
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-16 opacity-90 border-x border-[#3B240C]"
          style={{
            background:
              "linear-gradient(180deg, #6A4910 0%, #ECD17E 30%, #B7882B 68%, #472E08 100%)",
          }}
        />
      </span>
      <span
        aria-hidden="true"
        className="w-3.5 h-8 rounded-[3px] shrink-0 border border-[#4E350B]"
        style={{
          background:
            "linear-gradient(180deg, #6E4C10 0%, #F5E19E 28%, #C39535 65%, #4A3108 100%)",
          boxShadow: "0 6px 14px -3px rgba(28, 17, 6, 0.5)",
        }}
      />
      <span
        aria-hidden="true"
        className="w-4 h-5 rounded-e-full shrink-0 border-y border-e border-[#4E350B]"
        style={{
          background:
            "linear-gradient(180deg, #7A5616 0%, #F0D88C 32%, #B88A2C 68%, #4F3609 100%)",
          boxShadow: "0 4px 10px -2px rgba(28, 17, 6, 0.45)",
        }}
      />
    </button>
  );
}

/**
 * Hand-Painted Ancient Egyptian Mineral-Pigment Papyrus Scroll ("BARDY"):
 * Zero white UI boxes, zero digital borders, zero printed cards.
 * Every pigment, cartouche stroke, lotus flourish, Nile brush trail, and painted vignette
 * soaks directly into the woven El-Qaramous papyrus reeds via multiply blend & organic SVG brushwork.
 */
export function GlowingBardyPapyrus({
  plan,
  state,
  signature,
  isUnrolled,
  onToggleUnroll,
  t,
}: GlowingBardyPapyrusProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  const userGlyphs = useMemo(
    () => transliterateToCartouche(state.visitorName || "TRAVELER"),
    [state.visitorName]
  );

  const wrapped = useMemo(
    () => buildWrappedScrollStats(plan, state.sentimentByZone, state.activePivot),
    [plan, state.sentimentByZone, state.activePivot]
  );
  const curatedStops = wrapped.curatedStops;

  const primaryMember = state.crewMembers[0];
  const primaryKing = getAssignedKingById(primaryMember?.assignedKingId ?? "khufu");
  const topStopNode = curatedStops[0] ? nodeMap.get(curatedStops[0].zoneId) : undefined;
  const selfiesCount = state.crewMembers.filter((m) => m.selfieZoneId !== null).length;

  const wrappedCopy = useMemo(
    () =>
      buildPersonalizedWrappedCopy({
        visitorName: state.visitorName,
        nationality: state.nationality,
        career: state.career,
        hobby: state.hobby,
        groupChip: state.input.groupChip,
        stepFree: state.input.accessibilityFlags.stepFree,
        crewNames: state.crewMembers.map((m) => m.name),
        primaryKing,
        topHallLabelEn: topStopNode?.label_en ?? "Khufu's Solar Boat",
        topHallLabelAr: topStopNode?.label_ar ?? "مركب خوفو",
        stampedCount: state.stampedStationCodes.length,
        estKm: String(wrapped.estKm),
        selfiesCount,
      }),
    [
      state.visitorName,
      state.nationality,
      state.career,
      state.hobby,
      state.input.groupChip,
      state.input.accessibilityFlags.stepFree,
      state.crewMembers,
      primaryKing,
      topStopNode,
      state.stampedStationCodes.length,
      wrapped.estKm,
      selfiesCount,
    ]
  );

  const completedStations = useMemo(
    () =>
      PHYSICAL_STATIONS.filter((st) => state.stampedStationCodes.includes(st.code)),
    [state.stampedStationCodes]
  );

  const walkedIds = useMemo(
    () => curatedStops.map((s) => s.zoneId),
    [curatedStops]
  );
  const kindred = useMemo(
    () =>
      matchKindredPharaoh(plan.classification.primary.id, walkedIds, {
        nationality: state.nationality,
        career: state.career,
        hobby: state.hobby,
        groupChip: state.input.groupChip,
        stepFree: state.input.accessibilityFlags.stepFree,
        lowSensory: state.input.accessibilityFlags.lowSensory,
        isVisit2: state.input.isVisit2,
      }),
    [
      plan.classification.primary.id,
      walkedIds,
      state.nationality,
      state.career,
      state.hobby,
      state.input.groupChip,
      state.input.accessibilityFlags.stepFree,
      state.input.accessibilityFlags.lowSensory,
      state.input.isVisit2,
    ]
  );
  const kindredGlyphs = useMemo(
    () => transliterateToCartouche(kindred.cipherLetters),
    [kindred.cipherLetters]
  );

  // Subtle sunlit gold dust motes over the physical papyrus
  useEffect(() => {
    if (!isUnrolled) return;
    const canvas = canvasRef.current;
    const host = scrollRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, TUNABLE_PARAMS.maxDpr);
    const isMobile = window.innerWidth < 640;
    const moteCount = isMobile
      ? TUNABLE_PARAMS.mobileMoteCount
      : TUNABLE_PARAMS.desktopMoteCount;

    let seed = signature.seedInt || 918273;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 0xffffffff;
    };

    const motes = Array.from({ length: moteCount }, () => ({
      x: rand(),
      y: rand(),
      r: 0.8 + rand() * 1.4,
      vx: (rand() - 0.5) * 0.05,
      vy: -(TUNABLE_PARAMS.moteDriftSpeed * (0.4 + rand() * 0.8)),
      phase: rand() * Math.PI * 2,
    }));

    let w = 0;
    let h = 0;
    const resize = () => {
      const rect = host.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    let visible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(host);

    if (reducedMotion) {
      ctx.clearRect(0, 0, w, h);
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", resize);
      };
    }

    let rafId = 0;
    let tick = 0;
    const render = () => {
      if (visible && w > 0 && h > 0) {
        tick += 0.014;
        ctx.clearRect(0, 0, w, h);

        if (pointerRef.current.active) {
          const glow = ctx.createRadialGradient(
            pointerRef.current.x,
            pointerRef.current.y,
            0,
            pointerRef.current.x,
            pointerRef.current.y,
            TUNABLE_PARAMS.pointerGlowRadius
          );
          glow.addColorStop(0, `rgba(255, 236, 175, ${TUNABLE_PARAMS.pointerGlowAlpha})`);
          glow.addColorStop(1, "rgba(255, 236, 175, 0)");
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, w, h);
        }

        for (const m of motes) {
          let px = m.x * w + m.vx * 2.5;
          let py = m.y * h + m.vy * 2.5;
          if (py < -6) py = h + 6;
          if (px < -6) px = w + 6;
          if (px > w + 6) px = -6;
          m.x = px / Math.max(1, w);
          m.y = py / Math.max(1, h);

          const alpha =
            TUNABLE_PARAMS.moteAlphaMax * (0.35 + 0.65 * Math.sin(tick + m.phase));
          ctx.fillStyle = `rgba(196, 146, 40, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [isUnrolled, signature.seedInt]);

  // Painted winding Nile route positions
  const mapRowH = 128;
  const mapHeight = Math.max(250, curatedStops.length * mapRowH + 20);
  const pins = curatedStops.map((_, idx) => {
    const isLeft = idx % 2 === 0;
    return { x: isLeft ? 196 : 224, y: 54 + idx * mapRowH, isLeft };
  });

  const pathD = useMemo(() => {
    if (pins.length === 0) return "";
    let d = `M ${pins[0].x} ${pins[0].y}`;
    for (let i = 1; i < pins.length; i++) {
      const p0 = pins[i - 1];
      const p1 = pins[i];
      const midY = (p0.y + p1.y) / 2;
      const swingX = i % 2 === 1 ? 268 : 152;
      d += ` C ${swingX} ${midY - 24}, ${swingX} ${midY + 24}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [pins]);

  return (
    <div className="max-w-[500px] mx-auto w-full space-y-2.5">
      <div className="flex items-center justify-between px-4 text-xs">
        <span className="font-mono text-[11px] text-stone">
          {t("Hand-Painted El-Qaramous Papyrus", "بردية القراموص المرسومة يدوياً")} · {signature.scrollCode}
        </span>
        <button
          type="button"
          onClick={onToggleUnroll}
          aria-expanded={isUnrolled}
          className="min-h-[30px] px-3 rounded-full bg-white border border-black/12 hover:border-obsidian text-[11px] font-semibold text-obsidian cursor-pointer"
        >
          {isUnrolled ? t("Roll Scroll Shut", "لفّ البردية") : t("Unroll BARDY Scroll", "افتح البردية")}
        </button>
      </div>

      <div>
        <TurnedWoodBrassRoller
          onClick={onToggleUnroll}
          ariaLabel={isUnrolled ? t("Roll scroll shut", "لف البردية") : t("Unroll scroll", "فتح البردية")}
        />

        {isUnrolled && (
          <div
            ref={scrollRef}
            onPointerMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerRef.current = {
                x: e.clientX - rect.left,
                y: e.clientY - rect.top,
                active: true,
              };
            }}
            onPointerLeave={() => {
              pointerRef.current.active = false;
            }}
            className="relative mx-5 sm:mx-6 -my-1 overflow-hidden text-[#23150A]"
            style={{
              backgroundImage: "url('/images/papyrus_texture.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              boxShadow:
                "0 34px 66px -18px rgba(48, 30, 8, 0.55), inset 16px 0 24px -12px rgba(72, 44, 10, 0.52), inset -16px 0 24px -12px rgba(72, 44, 10, 0.52)",
            }}
          >
            {/* Organic Hand-Painted Brushstroke SVG Filter Definition */}
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <defs>
                <filter id="papyrus-brush">
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.045"
                    numOctaves="3"
                    result="noise"
                  />
                  <feDisplacementMap
                    in="SourceGraphic"
                    in2="noise"
                    scale="2.2"
                    xChannelSelector="R"
                    yChannelSelector="G"
                  />
                </filter>
              </defs>
            </svg>

            {/* Warm sunlit gesso watercolor wash down the painting spine (NO hard box/border — softly lifts dark reed striations for crisp >8:1 readability!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0"
              style={{
                background:
                  "radial-gradient(ellipse 82% 88% at 50% 48%, rgba(251,241,214,0.78) 0%, rgba(244,226,184,0.56) 54%, rgba(164,116,48,0.22) 86%, rgba(92,58,16,0.42) 100%)",
              }}
            />

            {/* Cylindrical Roll Shadows */}
            <div aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 h-8 papyrus-curl-top z-20" />
            <div aria-hidden="true" className="pointer-events-none absolute bottom-0 inset-x-0 h-8 papyrus-curl-bottom z-20" />

            {/* Subtle Sunlit Gold Dust */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
            />

            {/* DIRECTLY PAINTED ONTO THE RAW REEDS (Zero boxes, zero borders, zero UI cards) */}
            <div className="relative z-10 px-7 sm:px-9 py-9 space-y-7">
              {/* 1. HAND-PAINTED WINGED SUN DISK + ORGANIC ROPE CARTOUCHE */}
              <div className="text-center space-y-3" style={{ mixBlendMode: "multiply" }}>
                {/* Painted Winged Sun Disk & Lotus Flourish */}
                <svg
                  viewBox="0 0 360 56"
                  className="w-full max-w-[320px] mx-auto"
                  style={{ filter: "url(#papyrus-brush)" }}
                  aria-hidden="true"
                >
                  {/* Left & Right Mineral-Pigment Wings */}
                  <path
                    d="M162 28 C122 10, 62 10, 12 22 C54 27, 108 32, 162 31 Z"
                    fill="#B68022"
                    fillOpacity="0.88"
                    stroke="#6B420D"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M158 34 C118 33, 76 38, 34 45 C78 44, 120 40, 158 38 Z"
                    fill="#16435E"
                    fillOpacity="0.85"
                  />
                  <path
                    d="M198 28 C238 10, 298 10, 348 22 C306 27, 252 32, 198 31 Z"
                    fill="#B68022"
                    fillOpacity="0.88"
                    stroke="#6B420D"
                    strokeWidth="1.4"
                  />
                  <path
                    d="M202 34 C242 33, 284 38, 326 45 C282 44, 240 40, 202 38 Z"
                    fill="#16435E"
                    fillOpacity="0.85"
                  />
                  {/* Red-Ochre Sun Disk */}
                  <circle cx="180" cy="28" r="15" fill="#96381D" fillOpacity="0.9" stroke="#5C280E" strokeWidth="1.6" />
                  <circle cx="180" cy="28" r="9" fill="#D49E32" fillOpacity="0.55" />
                </svg>

                {/* Hand-Painted Organic Shen-Rope Cartouche directly on the papyrus */}
                <div className="relative flex flex-col items-center justify-center py-1" dir="ltr">
                  <svg
                    viewBox="0 0 320 76"
                    className="w-full max-w-[290px] h-[72px]"
                    style={{ filter: "url(#papyrus-brush)" }}
                    aria-hidden="true"
                  >
                    {/* Soft ochre pigment wash inside cartouche */}
                    <rect
                      x="26"
                      y="10"
                      width="260"
                      height="56"
                      rx="28"
                      fill="#DFBA68"
                      fillOpacity="0.28"
                    />
                    {/* Hand-painted double rope outline */}
                    <rect
                      x="26"
                      y="10"
                      width="260"
                      height="56"
                      rx="28"
                      fill="none"
                      stroke="#7A4C10"
                      strokeWidth="3.4"
                    />
                    <rect
                      x="32"
                      y="16"
                      width="248"
                      height="44"
                      rx="22"
                      fill="none"
                      stroke="#96381D"
                      strokeWidth="1.4"
                      strokeDasharray="6 3"
                    />
                    {/* Shen-knot binding bar at right end of cartouche */}
                    <line x1="292" y1="8" x2="292" y2="68" stroke="#6B420D" strokeWidth="4.5" strokeLinecap="round" />
                  </svg>
                  <span
                    className="absolute text-2xl sm:text-[28px] tracking-[0.22em] text-[#170D04] font-bold"
                    style={{
                      textShadow:
                        "0 0 10px rgba(252,242,212,0.95), 0 0 4px rgba(252,242,212,0.9)",
                    }}
                  >
                    {userGlyphs.map((g) => g.glyph).join(" ")}
                  </span>
                </div>

                {/* Hand-painted Bold Name & Bespoke Painted Title (feathered chalk halo + deep carbon/lapis ink) */}
                <h2
                  className="font-editorial text-3xl sm:text-4xl font-bold tracking-[0.12em] text-[#160C04] italic"
                  style={{
                    filter: "url(#papyrus-brush)",
                    textShadow:
                      "0 0 14px rgba(252,242,214,0.95), 0 0 6px rgba(252,242,214,0.95)",
                  }}
                >
                  {(state.visitorName.trim() || t("Royal Traveler", "الزائر الملكي")).toUpperCase()}
                </h2>
                <p
                  className="font-editorial text-base sm:text-lg font-bold tracking-wide text-[#0F334A]"
                  style={{
                    textShadow:
                      "0 0 12px rgba(252,242,214,0.96), 0 0 5px rgba(252,242,214,0.95)",
                  }}
                >
                  {t(wrappedCopy.royalHeadlineEn, wrappedCopy.royalHeadlineAr)}
                </p>

                {/* Hand-Painted GEM Wrapped Statistics Strip (Zero boxes — pure calligraphy on reeds) */}
                <div className="grid grid-cols-3 gap-2 pt-2 max-w-[340px] mx-auto">
                  <div className="text-center">
                    <p
                      className="font-editorial text-xl font-bold text-[#7A2410] tabular-nums"
                      style={{
                        textShadow:
                          "0 0 10px rgba(252,242,214,0.98), 0 0 4px rgba(252,242,214,0.96)",
                      }}
                    >
                      {wrapped.estKm} km
                    </p>
                    <p
                      className="font-editorial text-[11px] font-bold uppercase tracking-wider text-[#3B2107]"
                      style={{
                        textShadow: "0 0 8px rgba(252,242,214,0.98)",
                      }}
                    >
                      {t("Walked", "مسافة المشي")}
                    </p>
                  </div>
                  <div className="text-center">
                    <p
                      className="font-editorial text-xl font-bold text-[#0F334A] tabular-nums"
                      style={{
                        textShadow:
                          "0 0 10px rgba(252,242,214,0.98), 0 0 4px rgba(252,242,214,0.96)",
                      }}
                    >
                      {curatedStops.length}
                    </p>
                    <p
                      className="font-editorial text-[11px] font-bold uppercase tracking-wider text-[#3B2107]"
                      style={{
                        textShadow: "0 0 8px rgba(252,242,214,0.98)",
                      }}
                    >
                      {t("Halls", "قاعات")}
                    </p>
                  </div>
                  <div className="text-center">
                    <p
                      className="font-editorial text-xl font-bold text-[#160C04] tabular-nums"
                      style={{
                        textShadow:
                          "0 0 10px rgba(252,242,214,0.98), 0 0 4px rgba(252,242,214,0.96)",
                      }}
                    >
                      {plan.totalWalkMin + plan.totalDwellMin}m
                    </p>
                    <p
                      className="font-editorial text-[11px] font-bold uppercase tracking-wider text-[#3B2107]"
                      style={{
                        textShadow: "0 0 8px rgba(252,242,214,0.98)",
                      }}
                    >
                      {t("In GEM", "داخل المتحف")}
                    </p>
                  </div>
                </div>
                <p
                  className="font-editorial italic font-bold text-xs text-[#7A2410] pt-0.5"
                  style={{
                    textShadow:
                      "0 0 10px rgba(252,242,214,0.98), 0 0 4px rgba(252,242,214,0.96)",
                  }}
                >
                  {t(
                    `You walked further than ${Math.min(97, Math.max(54, Math.round(48 + (Number(wrapped.estKm) || 1.6) * 19)))}% of GEM visitors · Top ${Math.max(4, Math.min(35, 38 - curatedStops.length * 5))}% explorers`,
                    `مشيت أكثر من ${Math.min(97, Math.max(54, Math.round(48 + (Number(wrapped.estKm) || 1.6) * 19)))}% من زوار المتحف · ضمن أفضل ${Math.max(4, Math.min(35, 38 - curatedStops.length * 5))}% مستكشفين`
                  )}
                </p>
              </div>

              {/* Painted Red-Ochre & Egyptian-Blue Brush Divider */}
              <svg
                viewBox="0 0 360 18"
                className="w-full h-4"
                style={{ mixBlendMode: "multiply", filter: "url(#papyrus-brush)" }}
                aria-hidden="true"
              >
                <path d="M12 9 Q 90 4, 180 9 T 348 9" fill="none" stroke="#8C5916" strokeWidth="2.2" />
                <circle cx="180" cy="9" r="4" fill="#96381D" />
                <circle cx="164" cy="9" r="2.2" fill="#17445E" />
                <circle cx="196" cy="9" r="2.2" fill="#17445E" />
              </svg>

              {/* 2. HAND-PAINTED NILE JOURNEY VIGNETTES (Feathered directly into papyrus fibers!) */}
              <div className="space-y-2">
                <p
                  className="font-editorial font-bold text-sm uppercase tracking-[0.14em] text-[#4A2B06] text-center"
                  style={{
                    textShadow:
                      "0 0 12px rgba(252,242,214,0.96), 0 0 5px rgba(252,242,214,0.95)",
                  }}
                >
                  {t(wrappedCopy.trailSectionTitleEn, wrappedCopy.trailSectionTitleAr)}
                </p>

                <div className="relative w-full" style={{ height: `${mapHeight}px` }}>
                  <svg
                    viewBox={`0 0 420 ${mapHeight}`}
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    style={{ mixBlendMode: "multiply", filter: "url(#papyrus-brush)" }}
                    aria-label={t("Hand-painted Nile trail connecting visited GEM halls", "مسار النيل المرسوم يدوياً بين القاعات التي زرتها")}
                  >
                    <path
                      d={`M 234 6 C 280 ${mapHeight * 0.22}, 158 ${mapHeight * 0.36}, 212 ${mapHeight * 0.56} C 266 ${mapHeight * 0.74}, 172 ${mapHeight * 0.88}, 228 ${mapHeight - 6}`}
                      fill="none"
                      stroke="#237382"
                      strokeOpacity="0.32"
                      strokeWidth="24"
                      strokeLinecap="round"
                    />
                    {pathD && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#8B3219"
                        strokeOpacity="0.72"
                        strokeWidth="2.4"
                        strokeDasharray="7 7"
                        strokeLinecap="round"
                      />
                    )}
                    {pins.map((p, idx) => (
                      <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
                        <circle cx="0" cy="0" r="8" fill="#B68022" fillOpacity="0.9" stroke="#5A360A" strokeWidth="1.4" />
                        <text
                          x="0"
                          y="3"
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="bold"
                          fill="#23150A"
                        >
                          {idx + 1}
                        </text>
                      </g>
                    ))}
                  </svg>

                  {/* Softly Feathered Watercolor-Blended Vignettes (ZERO white boxes or borders!) */}
                  {curatedStops.map((stop, idx) => {
                    const node = nodeMap.get(stop.zoneId);
                    const photo = getZonePhoto(stop.zoneId);
                    const isLeft = idx % 2 === 0;
                    const topPx = 6 + idx * mapRowH;

                    return (
                      <div
                        key={stop.zoneId}
                        className={`absolute w-[44%] ${isLeft ? "start-0" : "end-0"} text-center`}
                        style={{ top: `${topPx}px` }}
                      >
                        <div
                          className="h-[84px] w-full overflow-hidden"
                          style={{
                            mixBlendMode: "multiply",
                            WebkitMaskImage:
                              "radial-gradient(ellipse 84% 80% at 50% 50%, black 58%, transparent 100%)",
                            maskImage:
                              "radial-gradient(ellipse 84% 80% at 50% 50%, black 58%, transparent 100%)",
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo.src}
                            alt={t(photo.alt_en, photo.alt_ar)}
                            className="w-full h-full object-cover"
                            style={{
                              filter: "sepia(0.55) contrast(1.08) saturate(0.82) brightness(1.02)",
                            }}
                          />
                        </div>
                        <p
                          className="font-editorial italic font-bold text-xs leading-snug text-[#170D04] -mt-0.5 px-1 line-clamp-2"
                          style={{
                            textShadow:
                              "0 0 10px rgba(252,242,214,0.98), 0 0 4px rgba(252,242,214,0.98)",
                          }}
                        >
                          {node ? t(node.label_en, node.label_ar).replace(/\s*\([^)]*\)/g, "") : stop.zoneId}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. PERSONAL KING SELFIE VIGNETTE (Painted directly onto the reeds when captured) */}
              {primaryMember?.selfieDataUrl && (
                <div className="flex flex-col items-center text-center space-y-1.5">
                  <div
                    className="w-36 h-36 overflow-hidden"
                    style={{
                      mixBlendMode: "multiply",
                      WebkitMaskImage:
                        "radial-gradient(circle at 50% 50%, black 60%, transparent 100%)",
                      maskImage:
                        "radial-gradient(circle at 50% 50%, black 60%, transparent 100%)",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={primaryMember.selfieDataUrl}
                      alt={`${primaryMember.name} with ${primaryKing.name_en}`}
                      className="w-full h-full object-cover"
                      style={{ filter: "sepia(0.35) contrast(1.06)" }}
                    />
                  </div>
                  <p
                    className="font-editorial italic font-bold text-sm text-[#0F334A]"
                    style={{
                      textShadow:
                        "0 0 10px rgba(252,242,214,0.96), 0 0 4px rgba(252,242,214,0.95)",
                    }}
                  >
                    {t(
                      `${primaryMember.name} & ${primaryKing.name_en}`,
                      `${primaryMember.name} و${primaryKing.name_ar}`
                    )}
                  </p>
                </div>
              )}

              {/* 4. ONLY WHAT YOU ACTUALLY DID — PROUD HANDS-ON MARKS (Never shows missed stations!) */}
              {completedStations.length > 0 && (
                <div className="text-center space-y-2 pt-1">
                  <p
                    className="font-editorial font-bold text-sm uppercase tracking-[0.14em] text-[#7A2410]"
                    style={{
                      textShadow:
                        "0 0 12px rgba(252,242,214,0.98), 0 0 4px rgba(252,242,214,0.96)",
                    }}
                  >
                    ✦ {t("Be Proud of the Mark You Left on GEM", "افخر بالبصمة التي تركتها في المتحف")} ✦
                  </p>
                  <div className="space-y-2">
                    {completedStations.map((st) => (
                      <p
                        key={st.code}
                        className="font-editorial italic font-semibold text-sm text-[#1A0E05] leading-relaxed"
                        style={{
                          textShadow:
                            "0 0 12px rgba(252,242,214,0.98), 0 0 5px rgba(252,242,214,0.98)",
                        }}
                      >
                        <strong className="not-italic text-[#0F334A]">
                          {t(st.title_en, st.title_ar)}
                        </strong>{" "}
                        — {t(st.materialImpact_en, st.materialImpact_ar)}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* 5. PAINTED KINDRED CIPHER AT THE FOOT OF THE SCROLL */}
              <div className="text-center space-y-1.5 pt-2">
                <p
                  className="text-3xl tracking-[0.28em] text-[#0F334A] font-bold"
                  dir="ltr"
                  style={{
                    textShadow:
                      "0 0 12px rgba(252,242,214,0.96), 0 0 4px rgba(252,242,214,0.96)",
                  }}
                >
                  {kindredGlyphs.map((g) => g.glyph).join(" ")}
                </p>
                <p
                  className="font-editorial italic font-bold text-xs text-[#3B2107]"
                  style={{
                    textShadow:
                      "0 0 10px rgba(252,242,214,0.98), 0 0 4px rgba(252,242,214,0.96)",
                  }}
                >
                  {t(
                    `${wrapped.estKm} km walked · ${primaryKing.name_en} · Grand Egyptian Museum`,
                    `${wrapped.estKm} كم مشياً · ${primaryKing.name_ar} · المتحف المصري الكبير`
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        <TurnedWoodBrassRoller
          onClick={onToggleUnroll}
          ariaLabel={isUnrolled ? t("Roll scroll shut", "لف البردية") : t("Unroll scroll", "فتح البردية")}
        />
      </div>
    </div>
  );
}
