"use client";

import { useMemo, useState } from "react";
import { useLang } from "../lib/i18n";
import { useBardySession } from "../lib/scrollStore";
import {
  buildUberDeepLink,
  computeReturnTimeFromSlot,
  rankEgyptNextDestinations,
  type EgyptDestination,
} from "../lib/egyptNextDestinations";

export function EgyptNextDestinationsCard() {
  const { t } = useLang();
  const { state, plan, scheduleUberRide } = useBardySession();

  const defaultExitTime = useMemo(
    () =>
      state.scheduledReturnUber?.pickupTime ||
      computeReturnTimeFromSlot(
        state.bookedTicket?.entrySlot ?? "10:30 AM",
        plan.totalWalkMin + plan.totalDwellMin
      ),
    [
      state.scheduledReturnUber?.pickupTime,
      state.bookedTicket?.entrySlot,
      plan.totalWalkMin,
      plan.totalDwellMin,
    ]
  );

  const [selectedTime, setSelectedTime] = useState(defaultExitTime);
  const [selectedDate, setSelectedDate] = useState<"Today" | "Tomorrow">(
    (state.scheduledReturnUber?.dateLabel as "Today" | "Tomorrow") || "Today"
  );

  const recommendations = useMemo(
    () =>
      rankEgyptNextDestinations({
        archetypeId: plan.classification.primary.id,
        career: state.career,
        hobby: state.hobby,
        groupChip: state.input.groupChip,
        lowSensory: state.input.accessibilityFlags.lowSensory,
        limit: 4,
      }),
    [
      plan.classification.primary.id,
      state.career,
      state.hobby,
      state.input.groupChip,
      state.input.accessibilityFlags.lowSensory,
    ]
  );

  const handleBookDestinationUber = (dest: EgyptDestination) => {
    const label = t(dest.name_en, dest.name_ar);
    const url = buildUberDeepLink({
      direction: "from_gem",
      placeLabel: dest.name_en,
      lat: dest.lat,
      lng: dest.lng,
    });
    scheduleUberRide({
      direction: "from_gem",
      placeLabel: label,
      dateLabel: selectedDate,
      pickupTime: selectedTime,
      estimatedFareEgp: dest.uberEgp,
      estimatedFareUsd: dest.uberUsd,
      estimatedDuration: dest.driveMin,
      uberReserveUrl: url,
    });
  };

  return (
    <div className="gallery-sheet rounded-2xl p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-teal">
            ✦ {t("Continue Your Egypt Journey", "أكمل رحلتك في مصر")}
          </p>
          <h3 className="font-editorial font-bold text-lg text-obsidian">
            {t(
              "Where to Go in Egypt Next — Matched to Your GEM Walk",
              "أماكن مقترحة في مصر بعد المتحف — حسب اهتماماتك"
            )}
          </h3>
          <p className="text-xs text-stone">
            {t(
              "Schedule your onward Uber straight from Gate 2 (Remayah Sq) in one tap, or keep your return ride back to your hotel below.",
              "احجز أوبر لوجهتك القادمة مباشرة من بوابة 2 بضغطة واحدة، أو احتفظ برحلة العودة لفندقك بالأسفل."
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <div className="inline-flex rounded-full bg-alabaster p-0.5 border border-black/10">
            {(["Today", "Tomorrow"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDate(d)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                  selectedDate === d ? "bg-obsidian text-white" : "text-stone"
                }`}
              >
                {d === "Today" ? t("Today", "اليوم") : t("Tomorrow", "غداً")}
              </button>
            ))}
          </div>
          <input
            type="text"
            aria-label={t("Onward Uber pickup time", "وقت انطلاق أوبر")}
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="w-24 min-h-[32px] rounded-full bg-alabaster border border-black/15 px-2.5 text-[11px] font-mono font-semibold text-obsidian text-center"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3.5">
        {recommendations.map((dest) => {
          const isBookedHere =
            state.scheduledReturnUber?.placeLabel === t(dest.name_en, dest.name_ar) ||
            state.scheduledReturnUber?.placeLabel === dest.name_en;
          const uberUrl = buildUberDeepLink({
            direction: "from_gem",
            placeLabel: dest.name_en,
            lat: dest.lat,
            lng: dest.lng,
          });

          return (
            <div
              key={dest.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                isBookedHere
                  ? "bg-teal/8 border-teal/45"
                  : "bg-alabaster/75 border-black/10"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-mono text-stone">
                      {t(dest.region_en, dest.region_ar)}
                    </p>
                    <h4 className="font-editorial font-bold text-sm text-obsidian leading-snug">
                      {t(dest.name_en, dest.name_ar)}
                    </h4>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] font-bold text-teal bg-white px-2 py-0.5 rounded-full border border-teal/20 tabular-nums">
                    {dest.driveMin}
                  </span>
                </div>

                <p className="text-xs text-obsidian/85 leading-relaxed">
                  {t(dest.highlight_en, dest.highlight_ar)}
                </p>

                <p className="text-[11px] text-teal font-medium leading-snug">
                  ✦{" "}
                  {t(
                    dest.whyMatch_en(plan.classification.primary.id, state.career, state.hobby),
                    dest.whyMatch_ar(plan.classification.primary.id, state.career, state.hobby)
                  )}
                </p>

                <p className="text-[11px] text-stone tabular-nums">
                  {t("Uber from Gate 2:", "أوبر من بوابة 2:")}{" "}
                  <strong className="text-obsidian">
                    {dest.uberEgp} ({dest.uberUsd})
                  </strong>{" "}
                  · {t(dest.bestTime_en, dest.bestTime_ar)}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleBookDestinationUber(dest)}
                  className={`flex-1 min-h-[38px] px-3 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    isBookedHere
                      ? "bg-teal text-white"
                      : "bg-obsidian text-white hover:bg-teal"
                  }`}
                >
                  {isBookedHere
                    ? t(`✓ Scheduled (${selectedTime})`, `✓ محجوز (${selectedTime})`)
                    : t(`Schedule Uber (${selectedTime})`, `احجز أوبر (${selectedTime})`)}
                </button>
                <a
                  href={uberUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[38px] px-3 rounded-full bg-white text-obsidian border border-black/15 hover:border-obsidian text-xs font-semibold flex items-center"
                >
                  {t("Uber →", "أوبر ←")}
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
