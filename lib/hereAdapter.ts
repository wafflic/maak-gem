/**
 * BARDY — HERE Technologies Indoor Routing Adapter Seam & Scenic-Weighted Dijkstra.
 *
 * Production drop-in seam for HERE SDK Venue Routing (`com.here.sdk.venue.routing`):
 * runs 100% deterministically offline over GEM's verified 18-node graph while preserving
 * a clean provider contract (`HERE-Indoor-Venue-Seam-Offline`).
 *
 * Composite Edge Weight:
 *   W(e) = max(0.5, alpha * t_walk + beta * crowdPenalty + gamma * fatiguePenalty - delta * scenicDot)
 *   + (requireStepFree && !edge.step_free ? Infinity : 0)
 */

import { allNavEdges, allNavNodes, type NavEdge, type NavNode, type RouteStep } from "./router";
import { SCENIC_ZONE_META, type ScenicVector4 } from "./scenicProfiles";

export interface ScenicRoutingWeights {
  alphaWalk: number;
  betaCrowd: number;
  gammaFatigue: number;
  deltaScenic: number;
  requireStepFree: boolean;
  scenicPreference: ScenicVector4;
  crowdOverrides?: Record<string, number>;
}

export interface EdgeCostBreakdown {
  from: string;
  to: string;
  walkMinutes: number;
  crowdLevel: number;
  fatiguePenalty: number;
  scenicAffinity: number;
  effectiveWeight: number;
  stepFree: boolean;
  transition: string;
}

export interface HereScenicRouteResult {
  provider: "HERE-Indoor-Venue-Seam-Offline";
  nodes: NavNode[];
  steps: RouteStep[];
  edgeBreakdowns: EdgeCostBreakdown[];
  totalMinutes: number;
  weightedCost: number;
  scenicScore: number;
  stepFreeGuaranteed: boolean;
  heuristic: true;
}

const nodeMap = new Map<string, NavNode>(allNavNodes.map((n) => [n.id, n]));

export function getDefaultCrowdLevel(zoneId: string, surgeScale = 1.0): number {
  const base = SCENIC_ZONE_META[zoneId]?.baseCrowd ?? 0.4;
  return Math.min(1.0, Math.max(0.05, Number((base * surgeScale).toFixed(2))));
}

function scenicDot(pref: ScenicVector4, targetId: string): number {
  const meta = SCENIC_ZONE_META[targetId];
  if (!meta) return 0.5;
  const s = meta.scenic;
  const raw =
    pref.awe * s.awe +
    pref.calm * s.calm +
    pref.intimacy * s.intimacy +
    pref.contrast * s.contrast;
  return raw / 4; // Normalized to [0, 1]
}

function computeEdgeBreakdown(
  edge: NavEdge,
  target: NavNode,
  weights: ScenicRoutingWeights
): EdgeCostBreakdown {
  const crowdLevel =
    weights.crowdOverrides?.[target.id] ?? getDefaultCrowdLevel(target.id, 1.0);
  const crowdPenalty = crowdLevel * 4.0;
  const fatiguePenalty =
    (target.indoor ? 0 : 2.5) +
    (target.seating ? 0 : 1.5) +
    (edge.transition === "stairs" ? 3.0 : 0);
  const scenicAffinity = scenicDot(weights.scenicPreference, target.id);

  const rawCost =
    weights.alphaWalk * edge.est_walk_minutes +
    weights.betaCrowd * crowdPenalty +
    weights.gammaFatigue * fatiguePenalty -
    weights.deltaScenic * (scenicAffinity * 3.0);

  // Strict non-negative floor guarantees Dijkstra optimality & zero cycles
  const effectiveWeight = Math.max(0.5, Number(rawCost.toFixed(3)));

  return {
    from: edge.from,
    to: edge.to,
    walkMinutes: edge.est_walk_minutes,
    crowdLevel,
    fatiguePenalty,
    scenicAffinity: Number(scenicAffinity.toFixed(3)),
    effectiveWeight,
    stepFree: edge.step_free,
    transition: edge.transition,
  };
}

export function findScenicRoute(
  startId: string,
  goalId: string,
  weights: ScenicRoutingWeights
): HereScenicRouteResult | null {
  if (!nodeMap.has(startId) || !nodeMap.has(goalId)) return null;

  if (startId === goalId) {
    return {
      provider: "HERE-Indoor-Venue-Seam-Offline",
      nodes: [nodeMap.get(startId)!],
      steps: [],
      edgeBreakdowns: [],
      totalMinutes: 0,
      weightedCost: 0,
      scenicScore: Number(scenicDot(weights.scenicPreference, startId).toFixed(3)),
      stepFreeGuaranteed: true,
      heuristic: true,
    };
  }

  const adj = new Map<string, Array<{ to: string; edge: NavEdge }>>();
  for (const node of allNavNodes) adj.set(node.id, []);

  for (const edge of allNavEdges) {
    // Hard R4 step-free barrier (M = Infinity): never enter graph when step-free is required
    if (weights.requireStepFree && !edge.step_free) continue;
    adj.get(edge.from)?.push({ to: edge.to, edge });
    adj.get(edge.to)?.push({
      to: edge.from,
      edge: { ...edge, from: edge.to, to: edge.from },
    });
  }

  const dist = new Map<string, number>([[startId, 0]]);
  const prev = new Map<string, { id: string; edge: NavEdge; breakdown: EdgeCostBreakdown }>();
  const unvisited = new Set<string>(nodeMap.keys());

  while (unvisited.size > 0) {
    let current: string | null = null;
    let best = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id) ?? Infinity;
      if (d < best) {
        best = d;
        current = id;
      }
    }
    if (!current || best === Infinity || current === goalId) break;
    unvisited.delete(current);

    for (const nb of adj.get(current) ?? []) {
      if (!unvisited.has(nb.to)) continue;
      const targetNode = nodeMap.get(nb.to)!;
      const breakdown = computeEdgeBreakdown(nb.edge, targetNode, weights);
      const alt = best + breakdown.effectiveWeight;
      if (alt < (dist.get(nb.to) ?? Infinity)) {
        dist.set(nb.to, alt);
        prev.set(nb.to, { id: current, edge: nb.edge, breakdown });
      }
    }
  }

  if (!prev.has(goalId)) return null;

  const pathIds: string[] = [];
  const steps: RouteStep[] = [];
  const edgeBreakdowns: EdgeCostBreakdown[] = [];
  let cursor: string | undefined = goalId;

  while (cursor) {
    pathIds.unshift(cursor);
    const p = prev.get(cursor);
    if (!p) break;
    steps.unshift({
      from: p.edge.from,
      to: p.edge.to,
      est_walk_minutes: p.edge.est_walk_minutes,
      step_free: p.edge.step_free,
      transition: p.edge.transition,
    });
    edgeBreakdowns.unshift(p.breakdown);
    cursor = p.id;
  }

  const totalMinutes = steps.reduce((sum, s) => sum + s.est_walk_minutes, 0);
  const weightedCost = Number((dist.get(goalId) ?? 0).toFixed(3));
  const avgScenic =
    edgeBreakdowns.length > 0
      ? edgeBreakdowns.reduce((sum, b) => sum + b.scenicAffinity, 0) / edgeBreakdowns.length
      : scenicDot(weights.scenicPreference, goalId);

  return {
    provider: "HERE-Indoor-Venue-Seam-Offline",
    nodes: pathIds.map((id) => nodeMap.get(id)!),
    steps,
    edgeBreakdowns,
    totalMinutes,
    weightedCost,
    scenicScore: Number(avgScenic.toFixed(3)),
    stepFreeGuaranteed: steps.every((s) => s.step_free),
    heuristic: true,
  };
}
