"use client";

import { useState } from "react";
import { simulateSurgeImpact, type BardyJourneyPlan } from "../lib/bardyMath";
import { VECTOR8_LABELS, VISITOR_ARCHETYPES } from "../lib/scenicProfiles";
import { useBardySession, type ZoneSentiment } from "../lib/scrollStore";
import { allNavNodes } from "../lib/router";

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));

interface LiveMathDrawerProps {
  plan: BardyJourneyPlan;
  sentimentByZone: Record<string, ZoneSentiment>;
  forcedOpen?: boolean;
  t: (en: string, ar: string) => string;
}

/**
 * Editorial Obsidian Judge Inspector — exposes live 8D Cosine Similarity,
 * Scenic Dijkstra weights, Orienteering proof, 35k Surge Simulator, AND
 * Anonymous Zone Sentiment Telemetry (Areas Visitors Liked vs. Disliked) for GEMA/LEGACY.
 */
export function LiveMathDrawer({
  plan,
  sentimentByZone,
  forcedOpen,
  t,
}: LiveMathDrawerProps) {
  const [localOpen, setLocalOpen] = useState(false);
  const [dailySurge, setDailySurge] = useState(32000);
  const isOpen = forcedOpen ?? localOpen;

  const { artifactMatch } = useBardySession();
  const { classification } = plan;
  const w = classification.routingWeights;
  const surge = simulateSurgeImpact(dailySurge);

  // Simulated daily aggregate + live visitor's own anonymous taps (Egypt PDPL zero-PII!)
  const baseRows = [
    { id: "CAVE_01", baseLikes: 318, baseDislikes: 11 },
    { id: "Z09", baseLikes: 412, baseDislikes: 18 },
    { id: "Z02", baseLikes: 620, baseDislikes: 44 },
    { id: "Z08", baseLikes: 540, baseDislikes: 186 },
  ];
  const baseIds = new Set(baseRows.map((r) => r.id));
  for (const votedId of Object.keys(sentimentByZone)) {
    if (!baseIds.has(votedId)) {
      baseRows.unshift({ id: votedId, baseLikes: 245, baseDislikes: 12 });
    }
  }
  const sentimentRows = baseRows.map((row) => {
    const userVote = sentimentByZone[row.id];
    const likes = row.baseLikes + (userVote === "liked" ? 1 : 0);
    const dislikes = row.baseDislikes + (userVote === "disliked" ? 1 : 0);
    const pct = Math.round((likes / (likes + dislikes)) * 100);
    return { ...row, likes, dislikes, pct, userVote };
  });

  return (
    <section className="rounded-2xl bg-obsidian text-white overflow-hidden border border-black/15">
      <button
        type="button"
        onClick={() => setLocalOpen((o) => !o)}
        aria-expanded={isOpen}
        className="w-full min-h-[60px] px-5 sm:px-6 py-4 flex items-center justify-between gap-4 text-start cursor-pointer hover:bg-white/5 transition-colors"
      >
        <div>
          <h2 className="font-editorial text-base sm:text-lg font-bold text-white">
            {t(
              "Live Math, 35k Surge & Anonymous Zone Sentiment Ops",
              "مختبر المعادلات، محاكاة الذروة وتقييم القاعات المجهول"
            )}
          </h2>
          <p className="text-xs text-white/70 mt-0.5">
            {t(
              "Zero AI · Inspect Cosine Similarity, Scenic Dijkstra, LEGACY revenue & areas visitors loved vs. disliked.",
              "بدون ذكاء اصطناعي · استعرض المعادلات والعائد المالي ومؤشر رضا الزوار لكل قاعة."
            )}
          </p>
        </div>
        <span className="min-h-[38px] px-4 rounded-full text-xs font-semibold border border-gold-bright/60 text-gold-bright flex items-center shrink-0">
          {isOpen ? t("Hide Ops", "إخفاء") : t("Inspect Math & Ops", "عرض المختبر")}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-white/12 p-5 sm:p-6 space-y-6 text-xs">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-gold-bright">
                {t("Cosine Similarity across 10 Community Archetypes", "تشابه جيب التمام عبر 10 فئات")}
              </h3>
              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 tabular-nums pb-3 border-b border-white/10">
                {classification.userVector.map((val, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px]">
                    <span className="text-white/75">
                      {t(VECTOR8_LABELS[idx].en, VECTOR8_LABELS[idx].ar)}
                    </span>
                    <span className="font-mono text-white">{val.toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                {classification.scores.slice(0, 5).map((sc) => {
                  const arch = VISITOR_ARCHETYPES.find((a) => a.id === sc.archetypeId);
                  return (
                    <div key={sc.archetypeId} className="space-y-1">
                      <div className="flex justify-between text-[11px] tabular-nums">
                        <span className="text-white/90">
                          {arch ? t(arch.name_en, arch.name_ar) : sc.archetypeId}
                        </span>
                        <span className="font-mono text-gold-bright">{sc.similarity.toFixed(3)}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/12 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gold-bright"
                          style={{ width: `${Math.round(sc.similarity * 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3 tabular-nums">
              <h3 className="font-semibold text-sm text-gold-bright">
                {t("Scenic-Weighted Dijkstra & Anonymous Zone Sentiment", "ديكسترا المعماري ومؤشر رضا القاعات")}
              </h3>
              <div className="rounded-xl bg-white/6 border border-white/10 p-3 font-mono text-[11px] text-white/90 leading-relaxed" dir="ltr">
                W(e) = max(0.5, {w.alphaWalk.toFixed(2)}·walk + {w.betaCrowd.toFixed(2)}·crowd +{" "}
                {w.gammaFatigue.toFixed(2)}·fatigue − {w.deltaScenic.toFixed(2)}·scenic) +{" "}
                {w.requireStepFree ? "∞·stairs" : "0"}
              </div>

              {/* Anonymous GEMA / LEGACY Zone Sentiment Heatmap */}
              <div className="rounded-xl bg-white/6 border border-white/10 p-3.5 space-y-2">
                <p className="text-[11px] font-semibold text-gold-bright">
                  {t(
                    "GEMA / LEGACY Live Zone Sentiment (Zero-PII Aggregate [Pilot Simulation]):",
                    "مؤشر رضا الزوار لكل قاعة (بيانات مجهولة الهوية [محاكاة]):"
                  )}
                </p>
                {sentimentRows.map((row) => {
                  const n = nodeMap.get(row.id);
                  return (
                    <div key={row.id} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-white/90">
                          {n ? t(n.label_en, n.label_ar) : row.id}
                          {row.userVote && (
                            <span className="ms-1.5 text-gold-bright">
                              ({row.userVote === "liked" ? "+1 Loved" : "+1 Friction"})
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-emerald-300">
                          {row.pct}% ♥ · {row.dislikes} ⚠
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            row.pct >= 85 ? "bg-emerald-400" : "bg-amber-400"
                          }`}
                          style={{ width: `${row.pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 24D IDF Artifact Matching + Bilinear Synergy + Online Rocchio Proof */}
          <div className="pt-5 border-t border-white/12 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-sm text-gold-bright">
                {t(
                  "24D IDF Artifact Matcher · Bilinear Synergy & Online Rocchio",
                  "مطابقة الآثار بـ 24 بُعداً · معامل IDF والتحديث الفوري"
                )}
              </h3>
              <span className="font-mono text-[11px] text-emerald-300 tabular-nums">
                {t(
                  `Crowd cap ρ ≤ ${artifactMatch.crowdCap.toFixed(2)} · Rocchio updates: ${artifactMatch.rocchioAppliedCount}`,
                  `سقف الزحام ${artifactMatch.crowdCap.toFixed(2)} · تحديثات فورية: ${artifactMatch.rocchioAppliedCount}`
                )}
              </span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {artifactMatch.ranked.slice(0, 6).map((row, idx) => (
                <div
                  key={row.artifact.id}
                  className="rounded-xl bg-white/6 border border-white/10 p-2.5 space-y-1 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono font-bold text-gold-bright">
                      #{idx + 1} · {row.artifact.zoneId}
                    </span>
                    <span className="font-mono text-emerald-300 tabular-nums">
                      R={row.scoreR.toFixed(2)} · P={(row.boltzmannProb * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-white/95 font-semibold truncate">
                    {t(row.artifact.name_en, row.artifact.name_ar)}
                  </p>
                  <p className="font-mono text-[10px] text-white/65 tabular-nums">
                    IDF={row.idfCosine.toFixed(2)} · Syn={row.synergy.toFixed(2)} · Pen=
                    {row.crowdPenalty.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Surge & Revenue Simulator */}
          <div className="pt-5 border-t border-white/12 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-semibold text-sm text-gold-bright">
                {t("Daily Surge & Self-Funding Revenue [Pilot Simulation]", "محاكاة ذروة الزوار والعائد المالي [تجريبي]")}
              </h3>
              <span className="font-mono text-sm font-semibold tabular-nums">
                {dailySurge.toLocaleString()} {t("visitors / day", "زائر / يوم")}
              </span>
            </div>
            <input
              type="range"
              min={7000}
              max={38000}
              step={1000}
              value={dailySurge}
              onChange={(e) => setDailySurge(Number(e.target.value))}
              className="w-full accent-gold-bright cursor-pointer"
              aria-label={t("Simulated daily visitors", "عدد الزوار اليومي (محاكاة)")}
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 tabular-nums">
              <div className="rounded-xl bg-white/6 p-3">
                <p className="font-mono text-base font-semibold text-gold-bright">
                  {surge.tutOverflowDiverted.toLocaleString()}
                </p>
                <p className="text-[11px] text-white/75 mt-0.5">
                  {t("Tut Overflow Diverted/Day", "تخفيف زحام توت/يوم")}
                </p>
              </div>
              <div className="rounded-xl bg-white/6 p-3">
                <p className="font-mono text-base font-semibold text-emerald-300">+{surge.caveLiftPct}%</p>
                <p className="text-[11px] text-white/75 mt-0.5">{t("4 Cave Galleries Lift", "زيادة زوار الكهوف الـ4")}</p>
              </div>
              <div className="rounded-xl bg-white/6 p-3">
                <p className="font-mono text-base font-semibold text-gold-bright">
                  {surge.uberAnnualEgpM}M EGP
                </p>
                <p className="text-[11px] text-white/75 mt-0.5">{t("Annual Uber Curb Fee", "عائد موقف أوبر سنوياً")}</p>
              </div>
              <div className="rounded-xl bg-white/6 p-3">
                <p className="font-mono text-base font-semibold text-emerald-300">
                  +{surge.netProfitPerVisitorEgp} EGP
                </p>
                <p className="text-[11px] text-white/75 mt-0.5">{t("Net Profit / Visitor", "صافي ربح / زائر")}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
