"use client";

import { useEffect, useMemo, useRef } from "react";
import type { BardyJourneyPlan, ScrollSignature } from "../lib/bardyMath";
import type { BardySessionState } from "../lib/scrollStore";
import {
  ARCHETYPE_ROYAL_TITLES,
  matchKindredPharaoh,
  transliterateToCartouche,
} from "../lib/hieroglyphs";
import { allNavNodes } from "../lib/router";
import { getZonePhoto } from "../lib/zonePhotos";
import { buildWrappedScrollStats } from "../lib/artifactMatchingEngine";

/**
 * Creative-Coding Tunable Parameters (Tier 2 Canvas 2D — Subtle Sunlit Gold Dust Over Physical Papyrus).
 * Respects dpr <= 2, mobile density cap, IntersectionObserver offscreen pause & prefers-reduced-motion.
 */
const TUNABLE_PARAMS = {
  desktopMoteCount: 16,
  mobileMoteCount: 8,
  maxDpr: 2,
  moteDriftSpeed: 0.14,
  moteAlphaMax: 0.3,
  pointerGlowRadius: 190,
  pointerGlowAlpha: 0.12,
} as const;

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));

interface GlowingBardyPapyrusProps {
  plan: BardyJourneyPlan;
  state: BardySessionState;
  signature: ScrollSignature;
  isUnrolled: boolean;
  onToggleUnroll: () => void;
  t: (en: string, ar: string) => string;
}

/**
 * Museum-Grade Turned Walnut Hardwood & Antique-Brass Scroll Dowel (Zero UI text clutter on the wood!)
 */
function TurnedWoodBrassRoller({ onClick, ariaLabel }: { onClick: () => void; ariaLabel: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="w-full flex items-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-teal relative z-20"
    >
      {/* Left Turned Brass Finial Knob */}
      <span
        aria-hidden="true"
        className="w-4 h-5 rounded-s-full shrink-0 border-y border-s border-[#4E350B]"
        style={{
          background:
            "linear-gradient(180deg, #7A5616 0%, #F0D88C 32%, #B88A2C 68%, #4F3609 100%)",
          boxShadow: "0 4px 10px -2px rgba(28, 17, 6, 0.45)",
        }}
      />
      {/* Left Brass Collar Ring */}
      <span
        aria-hidden="true"
        className="w-3.5 h-8 rounded-[3px] shrink-0 border border-[#4E350B]"
        style={{
          background:
            "linear-gradient(180deg, #6E4C10 0%, #F5E19E 28%, #C39535 65%, #4A3108 100%)",
          boxShadow: "0 6px 14px -3px rgba(28, 17, 6, 0.5)",
        }}
      />

      {/* Turned Dark Walnut Hardwood Dowel Cylinder */}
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
        {/* Subtle engraved center antique-brass inlay band */}
        <span
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-16 opacity-90 border-x border-[#3B240C]"
          style={{
            background:
              "linear-gradient(180deg, #6A4910 0%, #ECD17E 30%, #B7882B 68%, #472E08 100%)",
          }}
        />
      </span>

      {/* Right Brass Collar Ring */}
      <span
        aria-hidden="true"
        className="w-3.5 h-8 rounded-[3px] shrink-0 border border-[#4E350B]"
        style={{
          background:
            "linear-gradient(180deg, #6E4C10 0%, #F5E19E 28%, #C39535 65%, #4A3108 100%)",
          boxShadow: "0 6px 14px -3px rgba(28, 17, 6, 0.5)",
        }}
      />
      {/* Right Turned Brass Finial Knob */}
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
 * Physical Museum-Grade El-Qaramous Egyptian Papyrus Scroll ("BARDY"):
 * - Turned dark walnut hardwood & antique-brass museum scroll dowels (zero UI text on the wood)
 * - Raw woven El-Qaramous papyrus outer margin + sunlit ivory-parchment inner reading field (>10:1 AAA contrast!)
 * - Crisp, full-color gallery-matted museum photographs along the illustrated winding Nile route map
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

  const royalTitle =
    ARCHETYPE_ROYAL_TITLES[plan.classification.primary.id] ??
    ARCHETYPE_ROYAL_TITLES.icon_chaser;

  const wrapped = useMemo(
    () => buildWrappedScrollStats(plan, state.sentimentByZone, state.activePivot),
    [plan, state.sentimentByZone, state.activePivot]
  );
  const curatedStops = wrapped.curatedStops;

  const walkedIds = useMemo(
    () => curatedStops.map((s) => s.zoneId),
    [curatedStops]
  );
  const kindred = useMemo(
    () => matchKindredPharaoh(plan.classification.primary.id, walkedIds),
    [plan.classification.primary.id, walkedIds]
  );
  const kindredGlyphs = useMemo(
    () => transliterateToCartouche(kindred.cipherLetters),
    [kindred.cipherLetters]
  );

  // Subtle sunlit gold dust over the physical scroll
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
      vx: (rand() - 0.5) * 0.06,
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

  const unvisitedCount = Math.max(2, plan.unseenVisit2Zones.length || 4);

  // Clean alternating S-curve route map coordinates
  const mapRowH = 140;
  const mapHeight = Math.max(280, curatedStops.length * mapRowH + 24);
  const pins = curatedStops.map((_, idx) => {
    const isLeftCard = idx % 2 === 0;
    return { x: isLeftCard ? 198 : 222, y: 58 + idx * mapRowH, isLeftCard };
  });

  const pathD = useMemo(() => {
    if (pins.length === 0) return "";
    let d = `M ${pins[0].x} ${pins[0].y}`;
    for (let i = 1; i < pins.length; i++) {
      const p0 = pins[i - 1];
      const p1 = pins[i];
      const midY = (p0.y + p1.y) / 2;
      const swingX = i % 2 === 1 ? 262 : 158;
      d += ` C ${swingX} ${midY - 24}, ${swingX} ${midY + 24}, ${p1.x} ${p1.y}`;
    }
    return d;
  }, [pins]);

  return (
    <div className="max-w-[500px] mx-auto w-full space-y-2.5">
      {/* Quiet Control Pill Above the Scroll (Keeps the Wooden Dowel 100% Pure & Physical!) */}
      <div className="flex items-center justify-between px-4 text-xs">
        <span className="font-mono text-[11px] text-stone">
          {t("Handmade El-Qaramous Papyrus", "ورق بردي مصري أصلي")} · {signature.scrollCode}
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
        {/* Top Sculpted Walnut Hardwood & Antique-Brass Scroll Dowel */}
        <TurnedWoodBrassRoller
          onClick={onToggleUnroll}
          ariaLabel={isUnrolled ? t("Roll scroll shut", "لف البردية") : t("Unroll scroll", "فتح البردية")}
        />

        {/* Physical El-Qaramous Woven Papyrus Sheet */}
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
            className="relative mx-5 sm:mx-6 -my-1 overflow-hidden text-[#1E1409]"
            style={{
              backgroundImage: "url('/images/papyrus_texture.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "center",
              boxShadow:
                "0 34px 66px -18px rgba(48, 30, 8, 0.52), inset 14px 0 20px -12px rgba(72, 44, 10, 0.42), inset -14px 0 20px -12px rgba(72, 44, 10, 0.42)",
            }}
          >
            {/* Cylindrical Roll Shadows where Papyrus Curls Around the Wooden Dowels */}
            <div aria-hidden="true" className="pointer-events-none absolute top-0 inset-x-0 h-8 papyrus-curl-top z-20" />
            <div aria-hidden="true" className="pointer-events-none absolute bottom-0 inset-x-0 h-8 papyrus-curl-bottom z-20" />

            {/* Subtle Sunlit Gold Dust Layer */}
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full z-20"
            />

            {/* Sunlit Ivory-Parchment Inner Writing Field (Leaves Real Raw Papyrus Margin Visible + >10:1 AAA Readability!) */}
            <div
              className="relative z-10 m-4 sm:m-5 px-4 sm:px-6 py-6 space-y-5 border border-[#966E28]/65"
              style={{
                background:
                  "linear-gradient(180deg, rgba(253,249,239,0.88) 0%, rgba(251,245,230,0.85) 50%, rgba(248,240,220,0.88) 100%)",
                boxShadow: "inset 0 0 28px rgba(138, 96, 26, 0.14)",
              }}
            >
              {/* 1. ROYAL HEADER & WINGED SUN-DISK CARTOUCHE */}
              <div className="text-center space-y-2">
                <p className="font-editorial text-[11px] font-bold uppercase tracking-[0.22em] text-[#7A5412]">
                  ❖ {t("Grand Egyptian Museum · Giza", "المتحف المصري الكبير · الجيزة")} ❖
                </p>

                <h2 className="font-editorial text-3xl sm:text-4xl font-bold tracking-wider text-[#142C40]">
                  {(state.visitorName.trim() || t("Royal Traveler", "الزائر الملكي")).toUpperCase()}
                </h2>

                {/* Clean Gold-Inked Winged Cartouche */}
                <div className="flex items-center justify-center gap-2 py-0.5" dir="ltr">
                  <svg width="58" height="20" viewBox="0 0 68 24" aria-hidden="true" className="shrink-0">
                    <path d="M66 12 C46 3 22 4 3 9 C18 13 42 15 66 14 Z" fill="#C29230" stroke="#6E4B0C" strokeWidth="1" />
                    <path d="M62 15 C45 14 28 16 14 19 C32 19 48 18 62 17 Z" fill="#17445E" />
                  </svg>
                  <div className="px-4 py-1 rounded-full border-2 border-[#8A6118] bg-[#FFFDF6]">
                    <span className="text-xl tracking-[0.2em] text-[#1E1409]">
                      {userGlyphs.map((g) => g.glyph).join(" ")}
                    </span>
                  </div>
                  <svg width="58" height="20" viewBox="0 0 68 24" aria-hidden="true" className="shrink-0 scale-x-[-1]">
                    <path d="M66 12 C46 3 22 4 3 9 C18 13 42 15 66 14 Z" fill="#C29230" stroke="#6E4B0C" strokeWidth="1" />
                    <path d="M62 15 C45 14 28 16 14 19 C32 19 48 18 62 17 Z" fill="#17445E" />
                  </svg>
                </div>

                <p className="font-editorial font-bold text-lg text-[#13425B]">
                  {t(royalTitle.en, royalTitle.ar)}
                </p>
                <p className="text-xs text-[#543A12] font-medium">
                  {t(
                    `Only ${wrapped.titleRarityPct}% of 18,420 GEM visitors today earned this title`,
                    `${wrapped.titleRarityPct}% فقط من 18,420 زائراً اليوم نالوا هذا اللقب`
                  )}
                </p>
              </div>

              {/* 2. HIGH-CONTRAST ROYAL CHRONICLE LEDGER (Crisp & Effortless to Read!) */}
              <div className="border-y-2 border-double border-[#9A7126]/70 bg-[#F4EAD2]/75 py-3 px-1 grid grid-cols-4 divide-x divide-[#9A7126]/30 text-center">
                <div className="px-1">
                  <p className="font-editorial font-bold text-sm sm:text-base text-[#142C40] tabular-nums">
                    {t(`Top ${wrapped.walkTopPct}%`, `أفضل ${wrapped.walkTopPct}%`)}
                  </p>
                  <p className="text-[10px] text-[#4E350F] font-semibold tabular-nums">
                    {wrapped.estKm} km {t("Walked", "مسافة")}
                  </p>
                </div>
                <div className="px-1">
                  <p className="font-editorial font-bold text-sm sm:text-base text-[#8B3219] tabular-nums">
                    -{wrapped.queueSavedMin}m
                  </p>
                  <p className="text-[10px] text-[#4E350F] font-semibold">
                    {t("Queues Saved", "توفير انتظار")}
                  </p>
                </div>
                <div className="px-1">
                  <p className="font-editorial font-bold text-sm sm:text-base text-[#142C40]">
                    {t(wrapped.discoveryHeadlineEn, wrapped.discoveryHeadlineAr)}
                  </p>
                  <p className="text-[10px] text-[#4E350F] font-semibold">
                    {t(wrapped.discoverySubEn, wrapped.discoverySubAr)}
                  </p>
                </div>
                <div className="px-1">
                  <p className="font-editorial font-bold text-sm sm:text-base text-[#13425B] tabular-nums">
                    +{wrapped.calmerPct}%
                  </p>
                  <p className="text-[10px] text-[#4E350F] font-semibold">
                    {t("Calmer Pace", "هدوء المسار")}
                  </p>
                </div>
              </div>

              {/* 3. ILLUSTRATED VISIT MAP WITH CRISP GALLERY-MATTED PHOTOS */}
              <div className="space-y-2">
                <div className="relative text-center px-6">
                  <p className="font-editorial font-bold text-sm uppercase tracking-[0.14em] text-[#3B260A]">
                    ✦ {t("Your Visit Map", "خريطة رحلتك")} ✦
                  </p>
                  <p className="text-[11px] text-[#6B4A14] font-medium">
                    {t("Places You Walked Across GEM Today", "الأماكن التي زرتها اليوم في المتحف")}
                  </p>

                  {/* Delicate Compass Rose */}
                  <svg
                    width="38"
                    height="38"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                    className="absolute -top-0.5 end-0"
                  >
                    <circle cx="24" cy="24" r="15" fill="none" stroke="#8A6118" strokeWidth="1.4" />
                    <polygon points="24,5 27,20 24,24 21,20" fill="#8B3219" />
                    <polygon points="24,43 27,28 24,24 21,28" fill="#17445E" />
                    <polygon points="5,24 20,21 24,24 20,27" fill="#C29230" />
                    <polygon points="43,24 28,21 24,24 28,27" fill="#C29230" />
                    <circle cx="24" cy="24" r="4" fill="#17445E" />
                  </svg>
                </div>

                {/* Seamless Winding Nile Trail + Crisp Framed Destination Photographs */}
                <div className="relative w-full" style={{ height: `${mapHeight}px` }}>
                  <svg
                    viewBox={`0 0 420 ${mapHeight}`}
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-label="Route map connecting visited GEM halls"
                  >
                    {/* Subtle Turquoise Nile Watercolor Ribbon */}
                    <path
                      d={`M 236 4 C 278 ${mapHeight * 0.2}, 162 ${mapHeight * 0.35}, 212 ${mapHeight * 0.55} C 262 ${mapHeight * 0.72}, 174 ${mapHeight * 0.86}, 230 ${mapHeight - 4}`}
                      fill="none"
                      stroke="rgba(40, 132, 148, 0.22)"
                      strokeWidth="20"
                      strokeLinecap="round"
                    />

                    {/* Winding Dashed Gold-Ochre Footpath */}
                    {pathD && (
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#7D5413"
                        strokeWidth="2.4"
                        strokeDasharray="6 6"
                        strokeLinecap="round"
                      />
                    )}

                    {/* Numbered Map Pins */}
                    {pins.map((p, idx) => (
                      <g key={idx} transform={`translate(${p.x}, ${p.y})`}>
                        <path
                          d="M 0 -15 C -7 -15 -11 -9 -11 -3 C -11 4 0 13 0 13 C 0 13 11 4 11 -3 C 11 -9 7 -15 0 -15 Z"
                          fill="#D6A845"
                          stroke="#5A3C09"
                          strokeWidth="1.6"
                        />
                        <circle cx="0" cy="-4" r="5" fill="#142C40" />
                        <text
                          x="0"
                          y="-1.5"
                          textAnchor="middle"
                          fontSize="7"
                          fontWeight="bold"
                          fill="#FFFDF6"
                        >
                          {idx + 1}
                        </text>
                      </g>
                    ))}
                  </svg>

                  {/* Crisp Full-Color Gallery-Matted Destination Prints (NO muddy multiply!) */}
                  {curatedStops.map((stop, idx) => {
                    const node = nodeMap.get(stop.zoneId);
                    const photo = getZonePhoto(stop.zoneId);
                    const liked = state.sentimentByZone[stop.zoneId] === "liked";
                    const isLeft = idx % 2 === 0;
                    const topPx = 10 + idx * mapRowH;

                    return (
                      <div
                        key={stop.zoneId}
                        className={`absolute w-[44%] ${isLeft ? "start-0" : "end-0"}`}
                        style={{ top: `${topPx}px` }}
                      >
                        <div className="bg-[#FFFDF7] p-1.5 rounded-lg border border-[#B0883C]/65 shadow-[0_6px_16px_-6px_rgba(48,30,8,0.28)]">
                          <div className="h-[74px] w-full rounded-sm overflow-hidden bg-obsidian">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.src}
                              alt={t(photo.alt_en, photo.alt_ar)}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <p className="font-editorial font-bold text-[10.5px] leading-snug text-[#1C130A] text-center pt-1.5 pb-0.5 px-0.5 line-clamp-2">
                            {idx + 1}. {node ? t(node.label_en, node.label_ar) : stop.zoneId}
                            {liked ? " ★" : ""}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. CRISP MYSTERY PHARAOH CIPHER FOOTER */}
              <div className="border-y-2 border-double border-[#9A7126]/75 bg-[#F4EAD2]/80 px-3 py-3.5 text-center space-y-1.5">
                <p className="font-editorial text-[11px] uppercase tracking-[0.16em] text-[#8B3219] font-bold">
                  {t(
                    "Mystery Cipher · Decode Your Kindred Pharaoh",
                    "شفرة الملك المرتبط برحلتك"
                  )}
                </p>
                <p className="text-2xl sm:text-3xl tracking-[0.26em] text-[#142C40]" dir="ltr">
                  {kindredGlyphs.map((g) => g.glyph).join(" ")}
                </p>
                <p className="text-[11px] text-[#543A12] font-medium">
                  {t(
                    `Ma'ak GEM · ${unvisitedCount} Visit #2 panels await · [Simulated Daily Benchmark]`,
                    `معاك · ${unvisitedCount} قاعات تنتظر زيارتك الثانية · [محاكاة تجريبية]`
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Bottom Sculpted Walnut Hardwood & Antique-Brass Scroll Dowel */}
        <TurnedWoodBrassRoller
          onClick={onToggleUnroll}
          ariaLabel={isUnrolled ? t("Roll scroll shut", "لف البردية") : t("Unroll scroll", "فتح البردية")}
        />
      </div>
    </div>
  );
}
