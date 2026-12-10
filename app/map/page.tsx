"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  allNavEdges,
  allNavNodes,
  findRoute,
  type RouteMode,
} from "../../lib/router";
import { findScenicRoute } from "../../lib/hereAdapter";
import { useLang } from "../../lib/i18n";
import { useBardySession } from "../../lib/scrollStore";

type ExtendedMapMode = RouteMode | "scenic_bardy";

const MODES: Array<{ id: ExtendedMapMode; en: string; ar: string }> = [
  { id: "scenic_bardy", en: "Scenic BARDY (HERE)", ar: "مسار بردي المعماري" },
  { id: "step_free", en: "Step-Free (R4)", ar: "ميسّر بدون درجات" },
  { id: "low_crowd", en: "Low Crowd", ar: "أقل ازدحاماً" },
  { id: "low_fatigue", en: "Low Fatigue", ar: "أكثر راحة" },
  { id: "fastest", en: "Fastest", ar: "الأسرع" },
];

const VALID_MODES = new Set<ExtendedMapMode>(MODES.map((m) => m.id));
const SURGE_CROWDED_ZONES = new Set(["Z08", "Z02", "Z03"]);

const TRANSITION_AR: Record<string, string> = {
  walk: "مشي",
  walk_or_buggy: "مشي أو عربة كهربائية",
  elevator: "مصعد",
  elevator_or_escalator: "مصعد أو سلم كهربائي",
  ramp: "منحدر ميسّر",
  stairs: "درج",
  upper_concourse: "الممر العلوي",
};

function parseMode(param: string | null): ExtendedMapMode {
  return param && VALID_MODES.has(param as ExtendedMapMode)
    ? (param as ExtendedMapMode)
    : "scenic_bardy";
}

function MapContent() {
  const { lang, t } = useLang();
  const { plan } = useBardySession();
  const searchParams = useSearchParams();
  const [startId, setStartId] = useState("GATE2");
  const [goalId, setGoalId] = useState("CAVE_01");
  const [mode, setMode] = useState<ExtendedMapMode>(() =>
    parseMode(searchParams.get("mode"))
  );
  const [tutSurgeActive, setTutSurgeActive] = useState(false);

  const scenicResult = useMemo(() => {
    if (mode !== "scenic_bardy") return null;
    const w = plan.classification.routingWeights;
    return findScenicRoute(startId, goalId, {
      ...w,
      crowdOverrides: tutSurgeActive ? { Z08: 0.98, Z02: 0.85, Z03: 0.82 } : undefined,
    });
  }, [mode, startId, goalId, plan.classification.routingWeights, tutSurgeActive]);

  const surgeSupported = mode === "scenic_bardy" || mode === "low_crowd";

  const classicResult = useMemo(() => {
    if (mode === "scenic_bardy") return null;
    return findRoute(
      startId,
      goalId,
      mode,
      tutSurgeActive && mode === "low_crowd" ? SURGE_CROWDED_ZONES : undefined
    );
  }, [startId, goalId, mode, tutSurgeActive]);

  const activeNodes = scenicResult?.nodes ?? classicResult?.nodes ?? [];
  const activeSteps = scenicResult?.steps ?? classicResult?.steps ?? [];
  const totalMinutes = scenicResult?.totalMinutes ?? classicResult?.total_minutes ?? 0;
  const stepFreeOk =
    scenicResult?.stepFreeGuaranteed ?? classicResult?.step_free_guaranteed ?? true;

  const activeNodeIds = new Set(activeNodes.map((n) => n.id));
  const activeEdgeKeys = new Set(
    activeSteps.flatMap((s) => [`${s.from}->${s.to}`, `${s.to}->${s.from}`])
  );
  const nodeById = new Map(allNavNodes.map((n) => [n.id, n]));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-black/8">
        <div className="space-y-1.5">
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-obsidian">
            {t("HERE Indoor Schematic & Scenic Router", "خريطة المتحف والمسار المعماري الذكي")}
          </h1>
          <p className="text-sm text-stone max-w-2xl">
            {t(
              "18 verified GEM zones including the 4 Recessed Cave Galleries. Walking minutes are prototyping heuristics, not surveyed floor measurements.",
              "18 منطقة موثقة تشمل قاعات الكهوف الأربع. أوقات المشي تقديرية للعرض الأولي."
            )}
          </p>
        </div>

        <button
          type="button"
          disabled={!surgeSupported}
          onClick={() => setTutSurgeActive((v) => !v)}
          aria-pressed={surgeSupported && tutSurgeActive}
          title={
            surgeSupported
              ? undefined
              : t(
                  "Switch to Scenic BARDY or Low Crowd mode to simulate crowd diversion",
                  "اختر المسار المعماري أو الأقل ازدحاماً لمحاكاة تجنّب الذروة"
                )
          }
          className={`min-h-[44px] px-4 rounded-full text-xs font-semibold border transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed ${
            surgeSupported && tutSurgeActive
              ? "bg-terracotta text-white border-terracotta cursor-pointer"
              : "bg-white text-obsidian border-black/15 hover:border-terracotta hover:text-terracotta cursor-pointer"
          }`}
        >
          {!surgeSupported
            ? t("Surge Sim (Scenic / Low Crowd only)", "محاكاة الذروة (للمسار المعماري/الأقل ازدحاماً)")
            : tutSurgeActive
            ? t("35k Surge Active (Tut Packed)", "ذروة 35 ألف مفعلة")
            : t("Simulate 35k Tut Surge", "محاكاة ذروة 35 ألف زائر")}
        </button>
      </div>

      {/* Controls */}
      <div className="gallery-sheet rounded-2xl p-5 grid sm:grid-cols-3 gap-4">
        <label className="text-xs font-semibold text-stone space-y-1.5 block">
          <span>{t("Start Zone", "نقطة البداية")}</span>
          <select
            value={startId}
            onChange={(e) => setStartId(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-black/12 bg-alabaster px-3 py-2 text-sm text-obsidian"
          >
            {allNavNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id} — {t(n.label_en, n.label_ar)}
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs font-semibold text-stone space-y-1.5 block">
          <span>{t("Destination", "الوجهة")}</span>
          <select
            value={goalId}
            onChange={(e) => setGoalId(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-black/12 bg-alabaster px-3 py-2 text-sm text-obsidian"
          >
            {allNavNodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id} — {t(n.label_en, n.label_ar)}
              </option>
            ))}
          </select>
        </label>

        <div className="text-xs font-semibold text-stone space-y-1.5">
          <span>{t("Routing Mode", "نمط المسار")}</span>
          <div className="flex flex-wrap gap-1.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`min-h-[38px] px-3 rounded-full text-xs border cursor-pointer transition-colors ${
                  mode === m.id
                    ? "bg-obsidian text-white border-obsidian font-semibold"
                    : "bg-alabaster text-obsidian border-black/10 hover:border-gold-text"
                }`}
              >
                {t(m.en, m.ar)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Schematic SVG + Turn-by-Turn */}
      <div className="grid lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 rounded-2xl bg-obsidian p-4 border border-black/15">
          <svg
            viewBox="0 0 760 520"
            className="w-full h-auto"
            role="img"
            aria-label="GEM schematic zone navigation graph"
          >
            {allNavEdges.map((edge, idx) => {
              const a = nodeById.get(edge.from);
              const b = nodeById.get(edge.to);
              if (!a || !b) return null;
              const isActive = activeEdgeKeys.has(`${edge.from}->${edge.to}`);
              return (
                <line
                  key={`${edge.from}-${edge.to}-${idx}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={isActive ? "#E7CA79" : "#D6C3A3"}
                  strokeOpacity={isActive ? 1 : 0.25}
                  strokeWidth={isActive ? 4 : 1.5}
                  strokeDasharray={edge.step_free ? undefined : "4 4"}
                />
              );
            })}

            {allNavNodes.map((node) => {
              const isEndpoint = node.id === startId || node.id === goalId;
              const isInPath = activeNodeIds.has(node.id);
              const isSurgeHot = tutSurgeActive && node.id === "Z08";
              return (
                <g
                  key={node.id}
                  onClick={() => setGoalId(node.id)}
                  className="cursor-pointer"
                >
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isEndpoint ? 11 : isInPath ? 8 : 6}
                    fill={
                      isSurgeHot
                        ? "#9A3412"
                        : isEndpoint
                        ? "#E7CA79"
                        : isInPath
                        ? "#0F5C61"
                        : "#FAF8F4"
                    }
                    stroke="#171717"
                    strokeWidth={2}
                  />
                  <text
                    x={node.x}
                    y={node.y - 14}
                    textAnchor="middle"
                    direction="ltr"
                    fill={isInPath ? "#E7CA79" : "#FAF8F4"}
                    fontSize="10"
                    fontWeight={isEndpoint ? "700" : "500"}
                  >
                    {node.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="gallery-sheet rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-black/8 pb-3">
            <h2 className="font-editorial font-bold text-base text-obsidian">
              {t("Turn-by-Turn Route", "خطوات المسار")}
            </h2>
            {activeNodes.length > 0 && (
              <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-teal/12 text-teal tabular-nums">
                ~{totalMinutes} {t("min", "د")}
              </span>
            )}
          </div>

          {scenicResult && (
            <div className="rounded-xl bg-papyrus/80 border border-gold/30 p-3 text-xs space-y-0.5 tabular-nums">
              <p className="font-semibold text-obsidian">
                {t("Scenic Resonance:", "التناغم المعماري:")}{" "}
                <span className="font-mono text-gold-text">
                  {Math.round(scenicResult.scenicScore * 100)}%
                </span>
              </p>
              <p className="font-mono text-[11px] text-stone">{scenicResult.provider}</p>
            </div>
          )}

          {activeNodes.length === 0 ? (
            <p className="text-xs text-terracotta">
              {t("No route found.", "لم يتم العثور على مسار.")}
            </p>
          ) : (
            <>
              <p className="text-xs text-teal font-semibold">
                {stepFreeOk
                  ? t("✓ 100% Step-Free Verified (R4)", "✓ مسار ميسّر 100% بدون درجات")
                  : t("Includes stairs — switch to Step-Free mode", "يتضمن درجات — اختر الوضع الميسّر")}
              </p>
              <ol className="divide-y divide-black/6 text-xs">
                {activeNodes.map((node, idx) => {
                  const step = activeSteps[idx];
                  return (
                    <li key={node.id} className="py-2.5">
                      <p className="font-semibold text-obsidian">
                        {idx + 1}. {node.id} — {t(node.label_en, node.label_ar)}
                      </p>
                      {step && (
                        <p className="text-stone mt-0.5">
                          {lang === "ar" ? "←" : "→"} {step.est_walk_minutes}{" "}
                          {t("min via", "د عبر")}{" "}
                          {lang === "ar"
                            ? TRANSITION_AR[step.transition] ?? step.transition.replaceAll("_", " ")
                            : step.transition.replaceAll("_", " ")}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-stone">Loading schematic map…</div>}>
      <MapContent />
    </Suspense>
  );
}
