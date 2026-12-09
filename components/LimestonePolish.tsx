"use client";

import { useEffect, useRef, useState } from "react";

interface LimestonePolishProps {
  zoneLabel: string;
  stationCode: string | null;
  polished: boolean;
  onPolished: () => void;
  t: (en: string, ar: string) => string;
}

/**
 * Tactile 3-second Tura Limestone Thumb-Polish (HTML5 Canvas 2D — 100% iOS Safari safe,
 * zero navigator.vibrate). Auto-completes at >= 55% rubbed, plus a 44px 1-tap Reveal All bypass.
 */
export function LimestonePolish({
  zoneLabel,
  stationCode,
  polished,
  onPolished,
  t,
}: LimestonePolishProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef(0);
  const [progressPct, setProgressPct] = useState(polished ? 100 : 0);

  useEffect(() => {
    if (polished) {
      strokesRef.current = 0;
      return;
    }
    if (strokesRef.current > 0) return;
    setProgressPct(0);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Warm sunlit Tura limestone surface
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#E5DDD0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle fossilized stone speckles
    ctx.fillStyle = "rgba(87, 83, 78, 0.14)";
    for (let i = 0; i < 180; i++) {
      const x = (i * 53) % canvas.width;
      const y = (i * 31) % canvas.height;
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = "#3E3A35";
    ctx.font = "500 13px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      t("Gently polish the Tura limestone to reveal gold", "امسح الحجر الجيري برفق لإظهار الذهب"),
      canvas.width / 2,
      canvas.height / 2 + 5
    );
  }, [polished, t]);

  const rubAt = (clientX: number, clientY: number) => {
    if (polished) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    strokesRef.current += 1;
    const estPct = Math.min(100, Math.round((strokesRef.current / 20) * 100));
    setProgressPct(estPct);
    if (estPct >= 55) {
      setProgressPct(100);
      onPolished();
    }
  };

  if (polished) {
    return (
      <div className="rounded-xl bg-obsidian text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-2 font-medium">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path
              d="M3 8.5L6.5 12L13 4.5"
              stroke="#E7CA79"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {stationCode
            ? t(
                `Station ${stationCode} Dry-Emboss Seal & Limestone Revealed — ${zoneLabel}`,
                `تم ختم المحطة ${stationCode} وكشف الحجر — ${zoneLabel}`
              )
            : t(`Tura Limestone Revealed — ${zoneLabel}`, `تم كشف الحجر الجيري — ${zoneLabel}`)}
        </span>
        <span className="text-[11px] text-white/70">
          {t("Zero dust · Zero wall drilling", "بدون غبار · بدون حفر")}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white/90 border border-black/10 p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-obsidian">
          {stationCode
            ? t(
                `Station ${stationCode} Warm-Hand Tura Limestone Slab`,
                `المحطة ${stationCode} · لوح الحجر الجيري التفاعلي`
              )
            : t("3-Second Tura Limestone Polish", "صقل الحجر الجيري خلال 3 ثوانٍ")}
        </span>
        <button
          type="button"
          onClick={() => {
            setProgressPct(100);
            onPolished();
          }}
          className="min-h-[44px] px-3.5 rounded-full text-xs font-semibold bg-teal text-white hover:bg-obsidian transition-colors cursor-pointer"
        >
          {t("Reveal All (1-Tap)", "إظهار فوري")}
        </button>
      </div>

      <div className="relative h-20 w-full rounded-lg overflow-hidden border border-gold/40 bg-gradient-to-r from-[#B88B2E] via-[#F2DC96] to-[#C89D3C] flex items-center justify-center select-none touch-none">
        <span className="font-editorial font-bold text-sm text-obsidian px-4 text-center">
          {t("Gold Seal Revealed — Story Unlocked", "انكشف الختم الذهبي — القصة مفتوحة")}
        </span>
        <canvas
          ref={canvasRef}
          width={480}
          height={80}
          onPointerDown={(e) => {
            drawingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            rubAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current) return;
            rubAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            drawingRef.current = false;
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
          }}
          className="absolute inset-0 w-full h-full cursor-pointer"
          aria-label={t("Polish limestone slab to reveal story", "امسح الحجر الجيري لإظهار القصة")}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone tabular-nums">
        <span>
          {t("Polished", "نسبة الصقل")}: {progressPct}% ({t("auto-completes at 55%", "يكتمل عند 55%")})
        </span>
        <span>{t("Physical twin: dry-emboss brass seal", "البديل المادي: ختم نحاسي جاف")}</span>
      </div>
    </div>
  );
}
