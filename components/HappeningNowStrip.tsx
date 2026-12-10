"use client";

import { useEffect, useState } from "react";
import { useLang } from "../lib/i18n";
import { useBardySession } from "../lib/scrollStore";
import { formatClock, happeningAt } from "../lib/scenicProfiles";

/** Current time, set after mount (static export: no server clock) and refreshed every minute. */
export function useNow(): Date | null {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 60000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);
  return now;
}

export function HappeningNowStrip({ onAdd }: { onAdd: (zoneId: string) => void }) {
  const { t } = useLang();
  const { plan, state } = useBardySession();
  const now = useNow();
  if (!now) return null;

  const items = happeningAt(now);
  const planned = new Set(plan.stops.map((s) => s.zoneId));
  const added = state.input.addedZoneIds ?? [];
  const walkMin = plan.totalWalkMin + plan.totalDwellMin;

  return (
    <section className="rounded-2xl bg-white border border-black/10 p-3.5 sm:p-4 space-y-2.5 shadow-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-bold text-obsidian">
          {t("What's happening at GEM right now", "ماذا يحدث في المتحف الآن")}
        </h2>
        <span className="font-mono text-xs text-stone tabular-nums">
          {t(`Your walk: ${walkMin} min`, `جولتك: ${walkMin} دقيقة`)}
        </span>
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-stone">
          {t("Galleries are closed for today. See you tomorrow from 09:00.", "القاعات مغلقة اليوم. نراك غداً من 09:00.")}
        </p>
      ) : (
        <ul className="divide-y divide-black/6">
          {items.map(({ event, nextStartMin, liveNow }) => {
            const inWalk = event.zoneId !== null && planned.has(event.zoneId);
            const noFit = !inWalk && event.zoneId !== null && added.includes(event.zoneId);
            return (
              <li key={event.id} className="py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-obsidian">
                    <span className={`font-mono tabular-nums me-2 ${liveNow ? "text-teal" : "text-stone"}`}>
                      {liveNow ? t("Now", "الآن") : formatClock(nextStartMin)}
                    </span>
                    {t(event.title_en, event.title_ar)}
                  </p>
                  <p className="text-[11px] text-stone leading-snug mt-0.5">
                    {t(event.note_en, event.note_ar)}
                    {event.sampleTimes && t(" · Times are a sample until GEM's live feed is connected.", " · المواعيد تقريبية حتى ربط البث المباشر للمتحف.")}
                  </p>
                </div>
                {event.zoneId && (
                  <button
                    type="button"
                    disabled={inWalk || noFit}
                    onClick={() => event.zoneId && onAdd(event.zoneId)}
                    className={`min-h-[44px] px-3.5 rounded-full text-xs font-semibold border shrink-0 ${
                      inWalk || noFit
                        ? "bg-teal/10 text-teal border-teal/30"
                        : "bg-alabaster text-obsidian border-black/12 hover:border-obsidian cursor-pointer"
                    }`}
                  >
                    {inWalk
                      ? t("✓ In your walk", "✓ ضمن جولتك")
                      : noFit
                      ? t("Doesn't fit your time", "لا يتسع له وقتك")
                      : t("+ Add to My Walk", "+ أضف إلى جولتي")}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
