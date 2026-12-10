"use client";

import type { PhysicalStation, StationEmblemId } from "../lib/physicalStations";

function StationEmblemSvg({ emblemId }: { emblemId: StationEmblemId }) {
  const props = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (emblemId) {
    case "granite_chamois":
      return (
        <svg {...props}>
          <path d="M12 2L15 7L16 21H8L9 7L12 2Z" />
          <path d="M5 12H19M6 21H18" />
        </svg>
      );
    case "sand_vessel":
      return (
        <svg {...props}>
          <path d="M7 4H17M8 4L9 19C9 20.1 10.3 21 12 21C13.7 21 15 20.1 15 19L16 4" />
          <path d="M9.5 14H14.5M10 17H14" />
        </svg>
      );
    case "sun_prism":
      return (
        <svg {...props}>
          <path d="M3 19L9 10L15 19H3Z" />
          <path d="M12 19L16.5 12.5L21 19H12Z" />
          <circle cx="15" cy="6" r="2.5" />
        </svg>
      );
    case "flash_cradle":
      return (
        <svg {...props}>
          <rect x="6" y="4" width="12" height="16" rx="2" />
          <path d="M3 3L21 21" />
          <path d="M11 8H13" />
        </svg>
      );
    case "cedar_joinery":
      return (
        <svg {...props}>
          <path d="M2 15C5 19 19 19 22 15" />
          <path d="M5 15C8 12.5 16 12.5 19 15" />
          <path d="M12 13V6M9 9H15" />
        </svg>
      );
    case "trail_token":
      return (
        <svg {...props}>
          <circle cx="12" cy="8" r="4" />
          <path d="M6 16H18V20H6V16Z" />
          <path d="M12 12V16" />
        </svg>
      );
    case "dry_rub_ostracon":
    default:
      return (
        <svg {...props}>
          <path d="M5 6L12 3L19 6V16L12 21L5 16V6Z" />
          <path d="M9 10H15M9 14H13" />
        </svg>
      );
  }
}

export interface PhysicalStationCardProps {
  station: PhysicalStation;
  isStamped: boolean;
  totalStampedCount: number;
  onToggleStamp: () => void;
  t: (en: string, ar: string) => string;
}

export function PhysicalStationCard({
  station,
  isStamped,
  totalStampedCount,
  onToggleStamp,
  t,
}: PhysicalStationCardProps) {
  return (
    <div
      className={`rounded-2xl border p-4 sm:p-5 space-y-3.5 transition-colors ${
        isStamped
          ? "bg-papyrus/90 border-gold shadow-xs"
          : "bg-alabaster/80 border-black/10"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${
              isStamped
                ? "bg-obsidian text-gold-bright border-obsidian"
                : "bg-white text-teal border-black/12"
            }`}
          >
            <StationEmblemSvg emblemId={station.emblemId} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono uppercase tracking-wider font-bold text-teal">
                ✦ {t("Hands-On Station", "محطة تفاعلية")}
              </span>
              {station.faq006NoCamera && (
                <span className="px-2 py-0.5 rounded-full bg-terracotta/15 text-terracotta text-[10px] font-bold">
                  {t("Flash-Free Sanctuary", "قاعة بدون فلاش")}
                </span>
              )}
            </div>
            <h3 className="font-editorial text-base sm:text-lg font-bold text-obsidian mt-0.5">
              {t(station.title_en, station.title_ar)}
            </h3>
          </div>
        </div>

        {totalStampedCount > 0 && (
          <span className="font-mono text-[11px] font-semibold text-teal tabular-nums shrink-0">
            {totalStampedCount} {t("completed", "مكتملة")}
          </span>
        )}
      </div>

      <div className="grid sm:grid-cols-3 gap-2.5 text-xs">
        <div className="rounded-xl bg-white/90 border border-black/8 p-3 space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-obsidian/70">
            {t("What You Do", "ماذا تفعل")}
          </p>
          <p className="text-obsidian leading-relaxed">
            {t(station.whatYouDo_en, station.whatYouDo_ar)}
          </p>
        </div>

        <div className="rounded-xl bg-white/90 border border-black/8 p-3 space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-teal">
            {t("Why It Sticks", "لماذا لا يُنسى")}
          </p>
          <p className="text-obsidian leading-relaxed">
            {t(station.whyItSticks_en, station.whyItSticks_ar)}
          </p>
        </div>

        <div className="rounded-xl bg-white/90 border border-gold/40 p-3 space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-gold-text">
            {t("Your Material Impact", "أثرك الملموس في المتحف")}
          </p>
          <p className="text-obsidian font-medium leading-relaxed">
            {t(station.materialImpact_en, station.materialImpact_ar)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
        <p className="text-[11px] font-mono text-stone">
          {t("Zero ink · Replica / conservation-safe", "بدون حبر · آمن ترميمياً على نماذج مقلدة")}
        </p>
        <button
          type="button"
          onClick={onToggleStamp}
          aria-pressed={isStamped}
          className={`min-h-[44px] px-5 rounded-full text-xs font-bold cursor-pointer transition-colors ${
            isStamped
              ? "bg-teal text-white hover:bg-obsidian"
              : "bg-obsidian text-gold-bright hover:bg-teal hover:text-white"
          }`}
        >
          {isStamped
            ? t(`✓ Done — Saved for Your BARDY at Exit!`, `✓ تم — محفوظة لبرديتك عند الخروج!`)
            : t(`✦ I Did ${station.title_en}!`, `✦ أنجزت ${station.title_ar}!`)}
        </button>
      </div>
    </div>
  );
}
