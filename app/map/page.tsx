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
  const { plan, state, updateInput } = useBardySession();
  const searchParams = useSearchParams();
  const [view, setView] = useState<"my_route" | "point">("my_route");
  const [selectedId, setSelectedId] = useState<string | null>(null);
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

  // "My Route": every leg of the personalized plan, plus the walk back to Gate 2
  const routeLegs = [...plan.stops.map((s) => s.routeToHere), plan.exitRouteToGate2];
  const myRouteSteps = routeLegs.flatMap((leg) => leg?.steps ?? []);
  const stopNumber = new Map(plan.stops.map((s, i) => [s.zoneId, i + 1]));
  const lastWalkedId =
    [...plan.stops].reverse().find((s) => state.completedZoneIds.includes(s.zoneId))?.zoneId ?? "GATE2";

  const isMyRoute = view === "my_route";
  const activeNodes = isMyRoute ? [] : scenicResult?.nodes ?? classicResult?.nodes ?? [];
  const activeSteps = isMyRoute ? myRouteSteps : scenicResult?.steps ?? classicResult?.steps ?? [];
  const totalMinutes = scenicResult?.totalMinutes ?? classicResult?.total_minutes ?? 0;
  const stepFreeOk =
    scenicResult?.stepFreeGuaranteed ?? classicResult?.step_free_guaranteed ?? true;

  const activeNodeIds = new Set(
    isMyRoute ? activeSteps.flatMap((s) => [s.from, s.to]) : activeNodes.map((n) => n.id)
  );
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
          hidden={isMyRoute}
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

      <div className="flex flex-wrap items-center gap-2">
        {([
          ["my_route", "My personalized route", "مساري الشخصي"],
          ["point", "Point-to-point", "من نقطة إلى نقطة"],
        ] as const).map(([id, en, ar]) => (
          <button
            key={id}
            type="button"
            onClick={() => setView(id)}
            aria-pressed={view === id}
            className={`min-h-[44px] px-4 rounded-full text-xs font-semibold border cursor-pointer ${
              view === id ? "bg-obsidian text-white border-obsidian" : "bg-white text-obsidian border-black/12 hover:border-obsidian"
            }`}
          >
            {t(en, ar)}
          </button>
        ))}
        <p className="text-[11px] text-stone basis-full sm:basis-auto sm:ms-2">
          {t(
            "Routing: scenic Dijkstra over GEM's indoor graph, behind a HERE Indoor Routing–ready adapter. Built: offline graph routing. Conceptual: live HERE indoor SDK positioning and UWB anchors.",
            "التوجيه: خوارزمية ديكسترا على رسم المتحف الداخلي عبر واجهة جاهزة لـ HERE. المنفّذ: توجيه دون إنترنت. المفاهيمي: تحديد الموقع المباشر عبر HERE ومراسي UWB."
          )}
        </p>
      </div>

      {/* Controls */}
      <div className={`gallery-sheet rounded-2xl p-5 grid sm:grid-cols-3 gap-4 ${isMyRoute ? "hidden" : ""}`}>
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
            aria-label={t("GEM schematic zone navigation graph", "مخطط مناطق المتحف ومسارات التنقل")}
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

            {/* Lift markers on step-free elevator edges */}
            {allNavEdges
              .filter((e) => e.transition.startsWith("elevator"))
              .map((edge, idx) => {
                const a = nodeById.get(edge.from);
                const b = nodeById.get(edge.to);
                if (!a || !b) return null;
                const mx = (a.x + b.x) / 2;
                const my = (a.y + b.y) / 2;
                return (
                  <g key={`lift-${idx}`} aria-hidden="true">
                    <rect x={mx - 7} y={my - 7} width={14} height={14} rx={3} fill="#0F5C61" />
                    <path d={`M${mx - 3} ${my - 1} L${mx} ${my - 4} L${mx + 3} ${my - 1} M${mx - 3} ${my + 1} L${mx} ${my + 4} L${mx + 3} ${my + 1}`} stroke="#FAF8F4" strokeWidth={1.4} fill="none" />
                  </g>
                );
              })}

            {/* Walking minutes on each leg of my route */}
            {isMyRoute &&
              plan.stops.map((s, i) => {
                const from = nodeById.get(i === 0 ? "GATE2" : plan.stops[i - 1].zoneId);
                const to = nodeById.get(s.zoneId);
                if (!from || !to) return null;
                return (
                  <text
                    key={`leg-${s.zoneId}`}
                    x={(from.x + to.x) / 2}
                    y={(from.y + to.y) / 2 + 14}
                    textAnchor="middle"
                    direction="ltr"
                    fill="#E7CA79"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {s.walkFromPrevMin}m
                  </text>
                );
              })}

            {allNavNodes.map((node) => {
              const isEndpoint = node.id === startId || node.id === goalId;
              const isInPath = activeNodeIds.has(node.id);
              const isSurgeHot = tutSurgeActive && node.id === "Z08";
              return (
                <g
                  key={node.id}
                  onClick={() => {
                    setSelectedId(node.id);
                    if (!isMyRoute) setGoalId(node.id);
                  }}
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
                  {isMyRoute && stopNumber.has(node.id) && (
                    <>
                      <circle cx={node.x + 12} cy={node.y + 10} r={8} fill="#C89D3C" stroke="#171717" strokeWidth={1.5} />
                      <text x={node.x + 12} y={node.y + 13.5} textAnchor="middle" direction="ltr" fill="#171717" fontSize="10" fontWeight="700">
                        {stopNumber.get(node.id)}
                      </text>
                    </>
                  )}
                  {(node.id === "COMM" || (node.seating && isInPath)) && (
                    <text x={node.x - 13} y={node.y + 14} textAnchor="middle" direction="ltr" fill="#7FB8BB" fontSize="9" fontWeight="700">
                      {node.id === "COMM" ? t("Food", "طعام") : t("Seats", "مقاعد")}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          {selectedId && nodeById.get(selectedId) && (() => {
            const sel = nodeById.get(selectedId)!;
            const num = stopNumber.get(selectedId);
            const added = state.input.addedZoneIds ?? [];
            const canSwap = selectedId !== "GATE2" && !num;
            return (
              <div className="mt-3 rounded-xl bg-alabaster p-3.5 space-y-2.5">
                <p className="text-sm font-bold text-obsidian">
                  {t(sel.label_en, sel.label_ar)}
                  {num && (
                    <span className="ms-2 text-xs font-semibold text-teal">
                      {t(`Stop ${num} in your walk`, `المحطة ${num} في جولتك`)}
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStartId(lastWalkedId === selectedId ? "GATE2" : lastWalkedId);
                      setGoalId(selectedId);
                      setMode(state.input.accessibilityFlags.stepFree ? "step_free" : "scenic_bardy");
                      setView("point");
                    }}
                    className="min-h-[44px] px-3.5 rounded-full text-xs font-semibold bg-obsidian text-white cursor-pointer"
                  >
                    {t("Navigate here now", "اذهب إلى هنا الآن")}
                  </button>
                  {canSwap && (
                    <button
                      type="button"
                      disabled={added.includes(selectedId)}
                      onClick={() => updateInput({ addedZoneIds: [...added, selectedId] })}
                      className="min-h-[44px] px-3.5 rounded-full text-xs font-semibold border border-black/15 bg-white text-obsidian cursor-pointer disabled:cursor-default disabled:opacity-60"
                    >
                      {added.includes(selectedId)
                        ? t("Doesn't fit your time", "لا يتسع له وقتك")
                        : t("Swap into my route", "أضفها إلى مساري")}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>

        <div className="gallery-sheet rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-black/8 pb-3">
            <h2 className="font-editorial font-bold text-base text-obsidian">
              {isMyRoute ? t("My Walk, Stop by Stop", "جولتي محطة بمحطة") : t("Turn-by-Turn Route", "خطوات المسار")}
            </h2>
            {(isMyRoute || activeNodes.length > 0) && (
              <span className="font-mono text-xs font-semibold px-3 py-1 rounded-full bg-teal/12 text-teal tabular-nums">
                ~{isMyRoute ? plan.totalWalkMin + plan.totalDwellMin + (plan.exitRouteToGate2?.totalMinutes ?? 0) : totalMinutes} {t("min", "د")}
              </span>
            )}
          </div>

          {isMyRoute && (
            <ol className="divide-y divide-black/6 text-xs">
              {plan.stops.map((s, i) => {
                const n = nodeById.get(s.zoneId);
                const lift = s.routeToHere?.steps.some((st) => st.transition.startsWith("elevator"));
                return (
                  <li key={s.zoneId} className="py-2.5">
                    <button type="button" onClick={() => setSelectedId(s.zoneId)} className="text-start w-full min-h-[44px] cursor-pointer">
                      <p className="font-semibold text-obsidian">
                        {i + 1}. {n ? t(n.label_en, n.label_ar) : s.zoneId}
                      </p>
                      <p className="text-stone mt-0.5 tabular-nums">
                        {t(`${s.walkFromPrevMin} min walk · ${s.dwellMin} min here`, `${s.walkFromPrevMin} د مشي · ${s.dwellMin} د هنا`)}
                        {lift && t(" · via lift", " · عبر المصعد")}
                      </p>
                    </button>
                  </li>
                );
              })}
              <li className="py-2.5 text-stone tabular-nums">
                {t(
                  `Exit: ${plan.exitRouteToGate2?.totalMinutes ?? 0} min back to Gate 2`,
                  `الخروج: ${plan.exitRouteToGate2?.totalMinutes ?? 0} د إلى بوابة 2`
                )}
              </li>
            </ol>
          )}

          {!isMyRoute && scenicResult && (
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

          {isMyRoute ? null : activeNodes.length === 0 ? (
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
