import navGraph from "../data/gem/navigation_graph.json";

export type RouteMode = "fastest" | "step_free" | "low_crowd" | "low_fatigue";

export interface NavNode {
  id: string;
  label_en: string;
  label_ar: string;
  x: number;
  y: number;
  level: number;
  indoor: boolean;
  seating: boolean;
  crowd_sensitivity: string;
}

export interface NavEdge {
  from: string;
  to: string;
  est_walk_minutes: number;
  step_free: boolean;
  transition: string;
  heuristic: boolean;
}

export interface RouteStep {
  from: string;
  to: string;
  est_walk_minutes: number;
  step_free: boolean;
  transition: string;
}

export interface RouteResult {
  mode: RouteMode;
  nodes: NavNode[];
  steps: RouteStep[];
  total_minutes: number;
  step_free_guaranteed: boolean;
  heuristic: true;
}

const nodeMap = new Map<string, NavNode>(
  (navGraph.nodes as NavNode[]).map((n) => [n.id, n])
);

function edgeWeight(
  edge: NavEdge,
  target: NavNode,
  mode: RouteMode,
  crowdedZoneIds?: ReadonlySet<string>
): number {
  let cost = edge.est_walk_minutes;
  if (mode === "low_crowd") {
    if (target.crowd_sensitivity === "high") cost += 4;
    if (crowdedZoneIds?.has(target.id)) cost += 12;
  }
  if (mode === "low_fatigue") {
    if (!target.indoor) cost += 3;
    if (!target.seating) cost += 2;
  }
  return cost;
}

export function findRoute(
  startId: string,
  goalId: string,
  mode: RouteMode = "step_free",
  crowdedZoneIds?: ReadonlySet<string>
): RouteResult | null {
  if (!nodeMap.has(startId) || !nodeMap.has(goalId)) return null;
  if (startId === goalId) {
    return {
      mode,
      nodes: [nodeMap.get(startId)!],
      steps: [],
      total_minutes: 0,
      step_free_guaranteed: true,
      heuristic: true,
    };
  }

  const requireStepFree = mode === "step_free" || mode === "low_fatigue";
  const adj = new Map<string, Array<{ to: string; edge: NavEdge }>>();
  for (const node of navGraph.nodes) adj.set(node.id, []);

  for (const edge of navGraph.edges as NavEdge[]) {
    if (requireStepFree && !edge.step_free) continue;
    adj.get(edge.from)?.push({ to: edge.to, edge });
    adj.get(edge.to)?.push({
      to: edge.from,
      edge: { ...edge, from: edge.to, to: edge.from },
    });
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, { id: string; edge: NavEdge }>();
  const unvisited = new Set<string>(nodeMap.keys());
  dist.set(startId, 0);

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
    if (!current || best === Infinity) break;
    if (current === goalId) break;
    unvisited.delete(current);

    for (const neighbor of adj.get(current) ?? []) {
      if (!unvisited.has(neighbor.to)) continue;
      const targetNode = nodeMap.get(neighbor.to)!;
      const alt = best + edgeWeight(neighbor.edge, targetNode, mode, crowdedZoneIds);
      if (alt < (dist.get(neighbor.to) ?? Infinity)) {
        dist.set(neighbor.to, alt);
        prev.set(neighbor.to, { id: current, edge: neighbor.edge });
      }
    }
  }

  if (!prev.has(goalId)) return null;

  const pathIds: string[] = [];
  const steps: RouteStep[] = [];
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
    cursor = p.id;
  }

  return {
    mode,
    nodes: pathIds.map((id) => nodeMap.get(id)!),
    steps,
    total_minutes: steps.reduce((sum, s) => sum + s.est_walk_minutes, 0),
    step_free_guaranteed: steps.every((s) => s.step_free),
    heuristic: true,
  };
}

export const allNavNodes = navGraph.nodes as NavNode[];
export const allNavEdges = navGraph.edges as NavEdge[];
