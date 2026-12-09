"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { allNavNodes, findRoute } from "../lib/router";
import type { HereScenicRouteResult } from "../lib/hereAdapter";

// ============================================================================
// TUNABLE_PARAMS — Adjust 3D camera, GEM architecture, and motion feel here
// ============================================================================
const TUNABLE_PARAMS = {
  // Camera defaults & bounds
  defaultYaw: -0.56, // radians (~ -32 deg) — crisp 3/4 architectural angle
  defaultPitch: 0.46, // radians (~ 26 deg) — looking gently down across all 3 levels
  isolatedPitch: 0.68, // slightly steeper pitch when isolating a single floor
  defaultZoom: 1.04,
  minPitch: 0.18,
  maxPitch: 1.24,
  minZoom: 0.68,
  maxZoom: 1.72,
  camDistance: 4.5, // virtual perspective camera distance
  fovScale: 1.62, // perspective field-of-view multiplier relative to canvas min dimension
  cameraLerp: 0.14, // smooth orbit/zoom damping per frame

  // 3D floor elevations & extruded slab thickness (world units, Y+ is up)
  levelY: {
    0: -0.54,
    1: 0.0,
    2: 0.54,
  } as Record<0 | 1 | 2, number>,
  slabThickness: 0.072,
  roofBaseY: 0.61,
  roofApexY: 0.94,

  // Motion & animation rhythm
  walkerLoopSeconds: 3.8, // time for golden walker dot to glide along active 3D path
  pulseSpeed: 2.3, // beacon pulse radians/sec
  diamondBobSpeed: 3.1, // NEXT STOP 3D diamond bobbing frequency
  diamondBobAmp: 0.032, // vertical bobbing amplitude in world units
  routeFlashSeconds: 1.15, // subtle golden highlight surge on dynamic reroute

  // Rendering guardrails
  maxDpr: 2, // cap devicePixelRatio at 2 for crisp 60fps on mobile
  hitRadiusPx: 26, // generous pointer/touch hit radius around 3D room nodes
} as const;

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Projected {
  sx: number;
  sy: number;
  camZ: number;
  scale: number;
}

interface MapPoint3D {
  id: string;
  level: 0 | 1 | 2;
  x: number; // world X: -0.9..+0.9 (West -> East)
  z: number; // world Z: -0.58..+0.58 (North/Pyramids -> South/Entrance)
  shortEn: string;
  shortAr: string;
}

interface SlabBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  labelEn: string;
  labelAr: string;
  topColor: [number, number, number];
  sideLight: [number, number, number];
  sideDark: [number, number, number];
}

// All 18 verified GEM navigation graph zones positioned on their exact true floor
const GEM_3D_POINTS: MapPoint3D[] = [
  // Level 0 — Ground Entrance, Hanging Obelisk, Ramesses II Atrium, Boats, Dining, Gardens
  { id: "GATE2", level: 0, x: -0.82, z: 0.48, shortEn: "Gate 2", shortAr: "بوابة 2" },
  { id: "Z01", level: 0, x: -0.44, z: 0.42, shortEn: "Obelisk Plaza", shortAr: "ساحة المسلة" },
  { id: "GARDENS", level: 0, x: -0.74, z: 0.08, shortEn: "Temple Gardens", shortAr: "الحدائق" },
  { id: "Z09", level: 0, x: -0.62, z: -0.42, shortEn: "Khufu Boat", shortAr: "مركب خوفو" },
  { id: "Z02", level: 0, x: 0.0, z: 0.16, shortEn: "Ramesses II", shortAr: "رمسيس الثاني" },
  { id: "Z11", level: 0, x: 0.24, z: 0.48, shortEn: "Immersive Hall", shortAr: "العروض التفاعلية" },
  { id: "COMM", level: 0, x: 0.72, z: 0.38, shortEn: "Zooba & Cafés", shortAr: "المطاعم والكافيهات" },
  { id: "Z10", level: 0, x: 0.68, z: -0.18, shortEn: "Kids Museum", shortAr: "متحف الطفل" },

  // Level 1 — Monumental Grand Staircase & Pyramids Panorama Terrace
  { id: "Z03", level: 1, x: 0.0, z: -0.05, shortEn: "Grand Staircase", shortAr: "الدرج العظيم" },

  // Level 2 — Tutankhamun Wing, Main Galleries 1–12 & 4 Hidden Cave Galleries
  { id: "Z04", level: 2, x: -0.68, z: 0.08, shortEn: "Main 1–3", shortAr: "قاعات 1–3" },
  { id: "Z05", level: 2, x: -0.28, z: 0.18, shortEn: "Main 4–6", shortAr: "قاعات 4–6" },
  { id: "Z06", level: 2, x: 0.16, z: 0.18, shortEn: "Main 7–9", shortAr: "قاعات 7–9" },
  { id: "Z07", level: 2, x: 0.62, z: 0.08, shortEn: "Main 10–12", shortAr: "قاعات 10–12" },
  { id: "Z08", level: 2, x: 0.48, z: 0.44, shortEn: "Tutankhamun", shortAr: "توت عنخ آمون" },
  { id: "CAVE_03", level: 2, x: -0.58, z: -0.42, shortEn: "Cave: Hathor", shortAr: "كهف حتحور" },
  { id: "CAVE_01", level: 2, x: -0.16, z: -0.46, shortEn: "Cave: Medina", shortAr: "دير المدينة" },
  { id: "CAVE_02", level: 2, x: 0.24, z: -0.46, shortEn: "Cave: Kings", shortAr: "وادي الملوك" },
  { id: "CAVE_04", level: 2, x: 0.68, z: -0.4, shortEn: "Cave: Alex", shortAr: "الإسكندرية الغارقة" },
];

const SLAB_CONFIG: Record<0 | 1 | 2, SlabBounds> = {
  0: {
    minX: -0.96,
    maxX: 0.94,
    minZ: -0.6,
    maxZ: 0.62,
    labelEn: "L0 · GROUND ATRIUM",
    labelAr: "ط0 · البهو الأرضي",
    topColor: [247, 239, 222],
    sideLight: [222, 206, 174],
    sideDark: [188, 169, 134],
  },
  1: {
    minX: -0.58,
    maxX: 0.58,
    minZ: -0.44,
    maxZ: 0.36,
    labelEn: "L1 · GRAND STAIRCASE",
    labelAr: "ط1 · الدرج العظيم",
    topColor: [251, 246, 234],
    sideLight: [228, 214, 184],
    sideDark: [194, 177, 142],
  },
  2: {
    minX: -0.9,
    maxX: 0.9,
    minZ: -0.58,
    maxZ: 0.58,
    labelEn: "L2 · GALLERIES & CAVES",
    labelAr: "ط2 · القاعات والكهوف",
    topColor: [255, 252, 245],
    sideLight: [235, 222, 194],
    sideDark: [200, 184, 149],
  },
};

// Architectural vertical shaft anchors (Glass Lift + Express Tutankhamun/Dining Lift)
const GLASS_LIFT_ANCHOR = { x: -0.28, z: -0.04 };
const EXPRESS_LIFT_ANCHOR = { x: 0.58, z: 0.32 };

const pointById = new Map(GEM_3D_POINTS.map((p) => [p.id, p]));
const nodeById = new Map(allNavNodes.map((n) => [n.id, n]));

export interface IsometricGemMap3DProps {
  fromId: string;
  toId: string;
  upcomingIds: string[];
  route: HereScenicRouteResult | null;
  walkMin: number;
  routeChangeBanner: string | null;
  t: (en: string, ar: string) => string;
}

interface CameraState {
  yaw: number;
  pitch: number;
  zoom: number;
  focusY: number;
}

interface ScreenNodeHit {
  point: MapPoint3D;
  sx: number;
  sy: number;
  camZ: number;
}

interface Rect2D {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PathBuildResult {
  points: Vec3[];
  cumLengths: number[];
  totalLength: number;
  usesGlassLift: boolean;
  usesExpressLift: boolean;
  usesStaircase: boolean;
  verticalMidpoint: Vec3 | null;
  verticalDirection: "up" | "down" | null;
}

function rgba(rgb: [number, number, number], a: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a.toFixed(3)})`;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeInOutCubic(u: number): number {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function project3D(
  p: Vec3,
  cam: CameraState,
  cx: number,
  cy: number,
  baseScale: number
): Projected {
  const cyaw = Math.cos(cam.yaw);
  const syaw = Math.sin(cam.yaw);
  const cpitch = Math.cos(cam.pitch);
  const spitch = Math.sin(cam.pitch);

  const dy = p.y - cam.focusY;
  // Rotate around vertical Y axis (yaw)
  const rx = p.x * cyaw + p.z * syaw;
  const rz = -p.x * syaw + p.z * cyaw;
  // Rotate around horizontal X axis (pitch — positive tilts camera above looking down)
  const ry = dy * cpitch - rz * spitch;
  const depth = dy * spitch + rz * cpitch;

  const camZ = Math.max(0.9, TUNABLE_PARAMS.camDistance - depth);
  const scale = (baseScale * cam.zoom) / camZ;
  return {
    sx: cx + rx * scale,
    sy: cy - ry * scale,
    camZ,
    scale,
  };
}

function dist3D(a: Vec3, b: Vec3): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function appendDenseSegment(out: Vec3[], a: Vec3, b: Vec3, steps: number, archLift = 0): void {
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const lift = archLift > 0 ? Math.sin(Math.PI * u) * archLift : 0;
    out.push({
      x: lerp(a.x, b.x, u),
      y: lerp(a.y, b.y, u) + lift,
      z: lerp(a.z, b.z, u),
    });
  }
}

function buildActive3DPath(
  fromPt: MapPoint3D,
  toPt: MapPoint3D,
  route: HereScenicRouteResult | null
): PathBuildResult {
  const empty: PathBuildResult = {
    points: [],
    cumLengths: [],
    totalLength: 0,
    usesGlassLift: false,
    usesExpressLift: false,
    usesStaircase: false,
    verticalMidpoint: null,
    verticalDirection: null,
  };

  if (fromPt.id === toPt.id) return empty;

  // Resolve ordered node chain from actual HERE/Dijkstra route if matching endpoints
  let chain: MapPoint3D[] = [];
  if (
    route &&
    route.nodes.length >= 2 &&
    route.nodes[0].id === fromPt.id &&
    route.nodes[route.nodes.length - 1].id === toPt.id
  ) {
    chain = route.nodes
      .map((n) => pointById.get(n.id))
      .filter((p): p is MapPoint3D => p !== undefined);
  }
  if (chain.length < 2) {
    chain = [fromPt, toPt];
  }

  const ELEV = 0.024;
  const firstY = TUNABLE_PARAMS.levelY[chain[0].level] + ELEV;
  const pts: Vec3[] = [{ x: chain[0].x, y: firstY, z: chain[0].z }];

  let usesGlassLift = false;
  let usesExpressLift = false;
  let usesStaircase = false;
  let verticalMidpoint: Vec3 | null = null;
  let verticalDirection: "up" | "down" | null = null;

  for (let i = 0; i < chain.length - 1; i++) {
    const u = chain[i];
    const v = chain[i + 1];
    const uY = TUNABLE_PARAMS.levelY[u.level] + ELEV;
    const vY = TUNABLE_PARAMS.levelY[v.level] + ELEV;
    const uVec: Vec3 = { x: u.x, y: uY, z: u.z };
    const vVec: Vec3 = { x: v.x, y: vY, z: v.z };

    if (u.level === v.level) {
      // Smooth same-floor corridor ribbon
      appendDenseSegment(pts, uVec, vVec, 10, 0.014);
      continue;
    }

    const dir: "up" | "down" = v.level > u.level ? "up" : "down";
    if (!verticalDirection) verticalDirection = dir;

    const pair = new Set([u.id, v.id]);
    if (pair.has("Z08") && pair.has("COMM")) {
      // Direct Express Lift between Tutankhamun (L2) and Dining/Commercial (L0)
      usesExpressLift = true;
      const shaftStart: Vec3 = { x: EXPRESS_LIFT_ANCHOR.x, y: uY, z: EXPRESS_LIFT_ANCHOR.z };
      const shaftEnd: Vec3 = { x: EXPRESS_LIFT_ANCHOR.x, y: vY, z: EXPRESS_LIFT_ANCHOR.z };
      appendDenseSegment(pts, uVec, shaftStart, 6, 0.008);
      appendDenseSegment(pts, shaftStart, shaftEnd, 14, 0);
      appendDenseSegment(pts, shaftEnd, vVec, 6, 0.008);
      if (!verticalMidpoint) {
        verticalMidpoint = {
          x: EXPRESS_LIFT_ANCHOR.x,
          y: (uY + vY) * 0.5,
          z: EXPRESS_LIFT_ANCHOR.z,
        };
      }
    } else if (u.id === "Z03" || v.id === "Z03") {
      // Climb or descend directly along the 3D Grand Staircase ramp
      usesStaircase = true;
      appendDenseSegment(pts, uVec, vVec, 14, 0.012);
      if (!verticalMidpoint) {
        verticalMidpoint = {
          x: (u.x + v.x) * 0.5,
          y: (uY + vY) * 0.5,
          z: (u.z + v.z) * 0.5,
        };
      }
    } else {
      // Climb or descend via the glowing panoramic Glass Lift shaft
      usesGlassLift = true;
      const shaftStart: Vec3 = { x: GLASS_LIFT_ANCHOR.x, y: uY, z: GLASS_LIFT_ANCHOR.z };
      const shaftEnd: Vec3 = { x: GLASS_LIFT_ANCHOR.x, y: vY, z: GLASS_LIFT_ANCHOR.z };
      appendDenseSegment(pts, uVec, shaftStart, 7, 0.01);
      appendDenseSegment(pts, shaftStart, shaftEnd, 14, 0);
      appendDenseSegment(pts, shaftEnd, vVec, 7, 0.01);
      if (!verticalMidpoint) {
        verticalMidpoint = {
          x: GLASS_LIFT_ANCHOR.x,
          y: (uY + vY) * 0.5,
          z: GLASS_LIFT_ANCHOR.z,
        };
      }
    }
  }

  const cumLengths: number[] = [0];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += dist3D(pts[i - 1], pts[i]);
    cumLengths.push(total);
  }

  return {
    points: pts,
    cumLengths,
    totalLength: total,
    usesGlassLift,
    usesExpressLift,
    usesStaircase,
    verticalMidpoint,
    verticalDirection,
  };
}

function samplePathAtFraction(path: PathBuildResult, u: number): Vec3 | null {
  if (path.points.length === 0) return null;
  if (path.totalLength <= 0.0001) return path.points[0];
  const targetDist = clamp(u, 0, 1) * path.totalLength;
  for (let i = 1; i < path.cumLengths.length; i++) {
    if (path.cumLengths[i] >= targetDist) {
      const segStart = path.cumLengths[i - 1];
      const segLen = Math.max(0.00001, path.cumLengths[i] - segStart);
      const localT = (targetDist - segStart) / segLen;
      const a = path.points[i - 1];
      const b = path.points[i];
      return {
        x: lerp(a.x, b.x, localT),
        y: lerp(a.y, b.y, localT),
        z: lerp(a.z, b.z, localT),
      };
    }
  }
  return path.points[path.points.length - 1];
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, h * 0.5, w * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function rectsOverlap(a: Rect2D, b: Rect2D): boolean {
  return !(
    a.x + a.w + 4 < b.x ||
    b.x + b.w + 4 < a.x ||
    a.y + a.h + 3 < b.y ||
    b.y + b.h + 3 < a.y
  );
}

export function IsometricGemMap3D({
  fromId,
  toId,
  upcomingIds,
  route,
  walkMin,
  routeChangeBanner,
  t,
}: IsometricGemMap3DProps) {
  const [focusFloor, setFocusFloor] = useState<"all" | 0 | 1 | 2>("all");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Camera target & damped current values live in refs for buttery 60fps animation
  const targetCamRef = useRef<CameraState>({
    yaw: TUNABLE_PARAMS.defaultYaw,
    pitch: TUNABLE_PARAMS.defaultPitch,
    zoom: TUNABLE_PARAMS.defaultZoom,
    focusY: 0,
  });
  const currentCamRef = useRef<CameraState>({
    yaw: TUNABLE_PARAMS.defaultYaw,
    pitch: TUNABLE_PARAMS.defaultPitch,
    zoom: TUNABLE_PARAMS.defaultZoom,
    focusY: 0,
  });

  // Pointer drag state & projected node hitboxes for clicking/hovering
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: false,
  });
  const screenNodesRef = useRef<ScreenNodeHit[]>([]);
  const isVisibleRef = useRef<boolean>(true);
  const reducedMotionRef = useRef<boolean>(false);
  const animClockRef = useRef<number>(0);
  const routeFlashRef = useRef<number>(0);
  const drawOnceRef = useRef<() => void>(() => {});

  const fromPt = pointById.get(fromId) ?? pointById.get("Z02")!;
  const toPt = pointById.get(toId) ?? pointById.get("Z08")!;
  const upcomingSet = useMemo(() => new Set(upcomingIds), [upcomingIds]);
  const levelChanges = fromPt.level !== toPt.level;

  const activePath = useMemo(
    () => buildActive3DPath(fromPt, toPt, route),
    [fromPt, toPt, route]
  );

  // Build upcoming preview 3D hops beyond toId
  const upcomingChain = useMemo(() => {
    const pts: MapPoint3D[] = [];
    const seen = new Set<string>([fromPt.id]);
    if (toPt.id !== fromPt.id) {
      pts.push(toPt);
      seen.add(toPt.id);
    }
    for (const id of upcomingIds) {
      if (seen.has(id)) continue;
      const p = pointById.get(id);
      if (p) {
        pts.push(p);
        seen.add(id);
      }
    }
    return pts;
  }, [fromPt.id, toPt, upcomingIds]);

  // Keep latest render inputs accessible inside the RAF loop without restarting it
  const renderDataRef = useRef({
    fromPt,
    toPt,
    upcomingSet,
    upcomingChain,
    activePath,
    focusFloor,
    hoveredNodeId,
    selectedNodeId,
    t,
  });

  useEffect(() => {
    renderDataRef.current = {
      fromPt,
      toPt,
      upcomingSet,
      upcomingChain,
      activePath,
      focusFloor,
      hoveredNodeId,
      selectedNodeId,
      t,
    };
    drawOnceRef.current();
  }, [
    fromPt,
    toPt,
    upcomingSet,
    upcomingChain,
    activePath,
    focusFloor,
    hoveredNodeId,
    selectedNodeId,
    t,
  ]);

  // Pulse golden highlight & restart walker smoothly whenever route endpoints change
  useEffect(() => {
    routeFlashRef.current = TUNABLE_PARAMS.routeFlashSeconds;
    animClockRef.current = 0;
    drawOnceRef.current();
  }, [fromId, toId, route]);

  // Smoothly shift camera vertical focus & pitch when switching floor isolation pills
  useEffect(() => {
    if (focusFloor === "all") {
      targetCamRef.current.focusY = 0;
      targetCamRef.current.pitch = TUNABLE_PARAMS.defaultPitch;
    } else {
      targetCamRef.current.focusY = TUNABLE_PARAMS.levelY[focusFloor];
      targetCamRef.current.pitch = TUNABLE_PARAMS.isolatedPitch;
    }
    drawOnceRef.current();
  }, [focusFloor]);

  // Inspected room details (for floating accessible card on hover/tap)
  const activeInspectId = selectedNodeId ?? hoveredNodeId;
  const inspectedInfo = useMemo(() => {
    if (!activeInspectId) return null;
    const pt = pointById.get(activeInspectId);
    const navNode = nodeById.get(activeInspectId);
    if (!pt) return null;

    let estMin = 0;
    if (pt.id === toPt.id && pt.id !== fromPt.id) {
      estMin = walkMin;
    } else if (pt.id !== fromPt.id) {
      const quickRoute = findRoute(fromPt.id, pt.id, "step_free");
      estMin = quickRoute ? quickRoute.total_minutes : Math.max(2, Math.abs(pt.level - fromPt.level) * 3 + 2);
    }

    return {
      pt,
      navNode,
      estMin,
      isCurrent: pt.id === fromPt.id,
      isNext: pt.id === toPt.id && fromPt.id !== toPt.id,
      isUpcoming: upcomingSet.has(pt.id),
    };
  }, [activeInspectId, fromPt.id, fromPt.level, toPt.id, walkMin, upcomingSet]);

  // Build rich, human-readable numbered walking directions
  const humanSteps = useMemo(() => {
    const steps: string[] = [];
    const fromNode = nodeById.get(fromPt.id);
    const toNode = nodeById.get(toPt.id);
    const fromLabel = fromNode ? t(fromNode.label_en, fromNode.label_ar) : t(fromPt.shortEn, fromPt.shortAr);
    const toLabel = toNode ? t(toNode.label_en, toNode.label_ar) : t(toPt.shortEn, toPt.shortAr);

    if (fromPt.id === toPt.id) {
      steps.push(
        t(
          `You are right inside ${toLabel} (Level ${toPt.level}). Enjoy the gallery—tap Liked or Didn't Like below when ready to move on.`,
          `أنت الآن داخل ${toLabel} (الطابق ${toPt.level}). استمتع بالقاعة واضغط «أعجبني» أو «لم يعجبني» بالأسفل عند الانتهاء.`
        )
      );
      return steps;
    }

    steps.push(
      t(
        `Start at ${fromLabel} (Level ${fromPt.level}) and follow the glowing golden 3D ribbon.`,
        `ابدأ من ${fromLabel} (الطابق ${fromPt.level}) واتبع المسار الذهبي المضيء ثلاثي الأبعاد.`
      )
    );

    if (levelChanges) {
      const dirEn = toPt.level > fromPt.level ? "up" : "down";
      const dirAr = toPt.level > fromPt.level ? "صعوداً" : "نزولاً";
      const connectorEn = activePath.usesExpressLift
        ? "the direct Express Glass Lift"
        : activePath.usesStaircase
        ? "the Grand Staircase escalator or parallel Glass Lift"
        : "the panoramic Glass Lift";
      const connectorAr = activePath.usesExpressLift
        ? "المصعد الزجاجي السريع المباشر"
        : activePath.usesStaircase
        ? "السلم الكهربائي للدرج العظيم أو المصعد الزجاجي"
        : "المصعد الزجاجي البانورامي";
      steps.push(
        t(
          `Ride ${connectorEn} ${dirEn} from Level ${fromPt.level} → Level ${toPt.level}.`,
          `استخدم ${connectorAr} ${dirAr} من الطابق ${fromPt.level} إلى الطابق ${toPt.level}.`
        )
      );
    } else if (route && route.nodes.length > 2) {
      const midNode = route.nodes[Math.floor(route.nodes.length / 2)];
      if (midNode && midNode.id !== fromPt.id && midNode.id !== toPt.id) {
        steps.push(
          t(
            `Continue straight across Level ${fromPt.level} past ${t(midNode.label_en, midNode.label_ar)}.`,
            `واصل السير في الطابق ${fromPt.level} مروراً بـ ${t(midNode.label_en, midNode.label_ar)}.`
          )
        );
      }
    }

    steps.push(
      t(
        `Arrive at ${toLabel} on Level ${toPt.level} (~${walkMin} min easy walk).`,
        `ستصل إلى ${toLabel} في الطابق ${toPt.level} (حوالي ${walkMin} دقائق سيراً مريحاً).`
      )
    );

    return steps;
  }, [
    fromPt.id,
    fromPt.level,
    fromPt.shortEn,
    fromPt.shortAr,
    toPt.id,
    toPt.level,
    toPt.shortEn,
    toPt.shortAr,
    levelChanges,
    activePath.usesExpressLift,
    activePath.usesStaircase,
    route,
    walkMin,
    t,
  ]);

  // Main 3D Canvas rendering engine + IntersectionObserver + ResizeObserver + reduced-motion
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cssW = Math.max(300, container.clientWidth);
    let cssH = Math.max(300, container.clientHeight);

    const resizeCanvas = () => {
      cssW = Math.max(280, container.clientWidth);
      cssH = Math.max(280, container.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, TUNABLE_PARAMS.maxDpr);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;

    let rafId: number | null = null;
    let lastTime = performance.now();

    const renderScene = (timeSec: number) => {
      const data = renderDataRef.current;
      const cam = currentCamRef.current;
      const cx = cssW * 0.5;
      const cy = cssH * 0.53;
      const baseScale = Math.min(cssW, cssH) * TUNABLE_PARAMS.fovScale;
      const isReduced = reducedMotionRef.current;

      const proj = (p: Vec3) => project3D(p, cam, cx, cy, baseScale);

      // 1. Warm architectural sandstone-alabaster studio backdrop
      const bgGrad = ctx.createRadialGradient(
        cx,
        cy * 0.88,
        Math.min(cssW, cssH) * 0.08,
        cx,
        cy,
        Math.max(cssW, cssH) * 0.8
      );
      bgGrad.addColorStop(0, "#FAF6EC");
      bgGrad.addColorStop(0.55, "#F0E8D6");
      bgGrad.addColorStop(1, "#E2D6BD");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      // Subtle architectural blueprint horizon lines
      ctx.save();
      ctx.strokeStyle = "rgba(161, 98, 7, 0.055)";
      ctx.lineWidth = 1;
      for (let gx = -1.2; gx <= 1.21; gx += 0.4) {
        const a = proj({ x: gx, y: TUNABLE_PARAMS.levelY[0] - 0.14, z: -0.9 });
        const b = proj({ x: gx, y: TUNABLE_PARAMS.levelY[0] - 0.14, z: 0.9 });
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Soft ambient shadow cast onto ground beneath Level 0
      const shadowCenter = proj({ x: 0, y: TUNABLE_PARAMS.levelY[0] - 0.12, z: 0.02 });
      const shadowRx = 1.04 * shadowCenter.scale;
      const shadowRy = 0.46 * shadowCenter.scale * Math.max(0.45, Math.sin(cam.pitch));
      const shadowGrad = ctx.createRadialGradient(
        shadowCenter.sx,
        shadowCenter.sy,
        shadowRx * 0.12,
        shadowCenter.sx,
        shadowCenter.sy,
        shadowRx
      );
      shadowGrad.addColorStop(0, "rgba(42, 30, 14, 0.18)");
      shadowGrad.addColorStop(0.65, "rgba(42, 30, 14, 0.08)");
      shadowGrad.addColorStop(1, "rgba(42, 30, 14, 0)");
      ctx.save();
      ctx.translate(shadowCenter.sx, shadowCenter.sy);
      ctx.scale(1, Math.max(0.25, shadowRy / Math.max(1, shadowRx)));
      ctx.beginPath();
      ctx.arc(0, 0, shadowRx, 0, Math.PI * 2);
      ctx.fillStyle = shadowGrad;
      ctx.fill();
      ctx.restore();

      // Helper to draw a translucent glowing 3D vertical Glass Lift shaft segment
      const drawLiftShaftSegment = (
        anchorX: number,
        anchorZ: number,
        yBot: number,
        yTop: number,
        halfW: number,
        active: boolean,
        alphaScale: number
      ) => {
        if (alphaScale <= 0.05) return;
        const corners = [
          { x: anchorX - halfW, z: anchorZ - halfW },
          { x: anchorX + halfW, z: anchorZ - halfW },
          { x: anchorX + halfW, z: anchorZ + halfW },
          { x: anchorX - halfW, z: anchorZ + halfW },
        ];
        const botP = corners.map((c) => proj({ x: c.x, y: yBot, z: c.z }));
        const topP = corners.map((c) => proj({ x: c.x, y: yTop, z: c.z }));

        const faces = [0, 1, 2, 3].map((idx) => {
          const next = (idx + 1) % 4;
          const avgZ = (botP[idx].camZ + botP[next].camZ + topP[idx].camZ + topP[next].camZ) * 0.25;
          return { idx, next, avgZ };
        });
        faces.sort((a, b) => b.avgZ - a.avgZ);

        const pulse = active && !isReduced ? 0.5 + 0.5 * Math.sin(timeSec * 3.4) : 0.6;
        for (const f of faces) {
          ctx.beginPath();
          ctx.moveTo(botP[f.idx].sx, botP[f.idx].sy);
          ctx.lineTo(botP[f.next].sx, botP[f.next].sy);
          ctx.lineTo(topP[f.next].sx, topP[f.next].sy);
          ctx.lineTo(topP[f.idx].sx, topP[f.idx].sy);
          ctx.closePath();
          ctx.fillStyle = active
            ? `rgba(15, 132, 138, ${(0.18 + pulse * 0.14) * alphaScale})`
            : `rgba(15, 92, 97, ${0.11 * alphaScale})`;
          ctx.fill();
          ctx.strokeStyle = active
            ? `rgba(20, 152, 158, ${(0.62 + pulse * 0.25) * alphaScale})`
            : `rgba(15, 92, 97, ${0.32 * alphaScale})`;
          ctx.lineWidth = active ? 1.4 : 0.9;
          ctx.stroke();
        }

        // Animated elevator cabin glowing ring inside shaft when active
        if (active) {
          const cabinU = isReduced ? 0.5 : (Math.sin(timeSec * 1.9) + 1) * 0.5;
          const cabinY = lerp(yBot + 0.06, yTop - 0.06, cabinU);
          const cabP = corners.map((c) => proj({ x: c.x, y: cabinY, z: c.z }));
          ctx.beginPath();
          ctx.moveTo(cabP[0].sx, cabP[0].sy);
          for (let k = 1; k < 4; k++) ctx.lineTo(cabP[k].sx, cabP[k].sy);
          ctx.closePath();
          ctx.fillStyle = `rgba(231, 202, 121, ${0.65 * alphaScale})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(255, 252, 235, ${0.9 * alphaScale})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      };

      // Helper to draw 3D stepped Grand Staircase ramp connecting floors
      const drawGrandStaircaseSegment = (
        yBot: number,
        yTop: number,
        zStart: number,
        zEnd: number,
        active: boolean,
        alphaScale: number
      ) => {
        if (alphaScale <= 0.05) return;
        const stepsCount = 6;
        const halfW = 0.088;
        for (let s = 0; s < stepsCount; s++) {
          const u0 = s / stepsCount;
          const u1 = (s + 1) / stepsCount;
          const sy0 = lerp(yBot, yTop, u0);
          const sy1 = lerp(yBot, yTop, u1);
          const sz0 = lerp(zStart, zEnd, u0);
          const sz1 = lerp(zStart, zEnd, u1);

          const p0 = proj({ x: -halfW, y: sy1, z: sz0 });
          const p1 = proj({ x: halfW, y: sy1, z: sz0 });
          const p2 = proj({ x: halfW, y: sy1, z: sz1 });
          const p3 = proj({ x: -halfW, y: sy1, z: sz1 });

          // Tread top
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.lineTo(p3.sx, p3.sy);
          ctx.closePath();
          ctx.fillStyle = active
            ? `rgba(235, 212, 152, ${0.88 * alphaScale})`
            : `rgba(235, 224, 198, ${0.72 * alphaScale})`;
          ctx.fill();
          ctx.strokeStyle = active
            ? `rgba(161, 98, 7, ${0.55 * alphaScale})`
            : `rgba(87, 83, 78, ${0.26 * alphaScale})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();

          // Front riser
          const r0 = proj({ x: -halfW, y: sy0, z: sz0 });
          const r1 = proj({ x: halfW, y: sy0, z: sz0 });
          ctx.beginPath();
          ctx.moveTo(r0.sx, r0.sy);
          ctx.lineTo(r1.sx, r1.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.lineTo(p0.sx, p0.sy);
          ctx.closePath();
          ctx.fillStyle = active
            ? `rgba(196, 157, 74, ${0.72 * alphaScale})`
            : `rgba(194, 178, 146, ${0.65 * alphaScale})`;
          ctx.fill();
        }

        // Sleek glowing handrail lines along left & right edges of Grand Staircase
        for (const side of [-halfW, halfW]) {
          const railA = proj({ x: side, y: yBot + 0.055, z: zStart });
          const railB = proj({ x: side, y: yTop + 0.055, z: zEnd });
          ctx.beginPath();
          ctx.moveTo(railA.sx, railA.sy);
          ctx.lineTo(railB.sx, railB.sy);
          ctx.strokeStyle = active
            ? `rgba(200, 157, 60, ${0.95 * alphaScale})`
            : `rgba(15, 92, 97, ${0.42 * alphaScale})`;
          ctx.lineWidth = active ? 2.1 : 1.2;
          ctx.stroke();
        }
      };

      // Helper to draw a real 3D extruded floor slab (painter-sorted walls + translucent sandstone deck + architectural grid)
      const drawExtrudedFloorSlab = (lvl: 0 | 1 | 2) => {
        const cfg = SLAB_CONFIG[lvl];
        const yTop = TUNABLE_PARAMS.levelY[lvl];
        const yBot = yTop - TUNABLE_PARAMS.slabThickness;
        const isIsolated = data.focusFloor !== "all";
        const isFocused = data.focusFloor === "all" || data.focusFloor === lvl;
        const alpha = isFocused ? 1 : 0.16;
        const isActiveFloor =
          data.fromPt.level === lvl || data.toPt.level === lvl;

        const cornersXZ = [
          { x: cfg.minX, z: cfg.minZ }, // 0: NW
          { x: cfg.maxX, z: cfg.minZ }, // 1: NE
          { x: cfg.maxX, z: cfg.maxZ }, // 2: SE
          { x: cfg.minX, z: cfg.maxZ }, // 3: SW
        ];

        const topP = cornersXZ.map((c) => proj({ x: c.x, y: yTop, z: c.z }));
        const botP = cornersXZ.map((c) => proj({ x: c.x, y: yBot, z: c.z }));

        // Outward side-wall normals for directional sunlight shading
        const wallDefs = [
          { i: 0, j: 1, shade: 0.35 }, // North edge (shaded)
          { i: 1, j: 2, shade: 0.72 }, // East edge (mid-warm)
          { i: 2, j: 3, shade: 0.95 }, // South edge (sunlit)
          { i: 3, j: 0, shade: 0.58 }, // West edge (soft)
        ].map((w) => ({
          ...w,
          avgZ: (topP[w.i].camZ + topP[w.j].camZ + botP[w.i].camZ + botP[w.j].camZ) * 0.25,
        }));

        // Sort walls back-to-front (painter's algorithm) so 360° orbit is always exact
        wallDefs.sort((a, b) => b.avgZ - a.avgZ);

        for (const w of wallDefs) {
          const r = Math.round(lerp(cfg.sideDark[0], cfg.sideLight[0], w.shade));
          const g = Math.round(lerp(cfg.sideDark[1], cfg.sideLight[1], w.shade));
          const b = Math.round(lerp(cfg.sideDark[2], cfg.sideLight[2], w.shade));
          ctx.beginPath();
          ctx.moveTo(topP[w.i].sx, topP[w.i].sy);
          ctx.lineTo(topP[w.j].sx, topP[w.j].sy);
          ctx.lineTo(botP[w.j].sx, botP[w.j].sy);
          ctx.lineTo(botP[w.i].sx, botP[w.i].sy);
          ctx.closePath();
          ctx.fillStyle = rgba([r, g, b], 0.92 * alpha);
          ctx.fill();
          ctx.strokeStyle = isActiveFloor
            ? `rgba(161, 98, 7, ${0.42 * alpha})`
            : `rgba(87, 83, 78, ${0.22 * alpha})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }

        // Top translucent sandstone floor surface (translucent in All 3D mode so lower floors peek through!)
        const topFillAlpha = isIsolated ? (isFocused ? 0.95 : 0.14) : lvl === 0 ? 0.92 : lvl === 1 ? 0.78 : 0.74;
        ctx.beginPath();
        ctx.moveTo(topP[0].sx, topP[0].sy);
        for (let k = 1; k < 4; k++) ctx.lineTo(topP[k].sx, topP[k].sy);
        ctx.closePath();

        const topGrad = ctx.createLinearGradient(topP[0].sx, topP[0].sy, topP[2].sx, topP[2].sy);
        topGrad.addColorStop(0, rgba(cfg.topColor, topFillAlpha));
        topGrad.addColorStop(
          1,
          rgba(
            [cfg.topColor[0] - 10, cfg.topColor[1] - 11, cfg.topColor[2] - 14],
            topFillAlpha
          )
        );
        ctx.fillStyle = topGrad;
        ctx.fill();

        // Architectural surface grid lines projected in true 3D
        if (isFocused) {
          ctx.save();
          ctx.strokeStyle = `rgba(161, 98, 7, ${isActiveFloor ? 0.13 : 0.085})`;
          ctx.lineWidth = 0.85;
          const cols = lvl === 1 ? 4 : 6;
          const rows = lvl === 1 ? 3 : 4;
          for (let c = 1; c < cols; c++) {
            const gx = lerp(cfg.minX, cfg.maxX, c / cols);
            const a = proj({ x: gx, y: yTop + 0.002, z: cfg.minZ });
            const b = proj({ x: gx, y: yTop + 0.002, z: cfg.maxZ });
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
          for (let r = 1; r < rows; r++) {
            const gz = lerp(cfg.minZ, cfg.maxZ, r / rows);
            const a = proj({ x: cfg.minX, y: yTop + 0.002, z: gz });
            const b = proj({ x: cfg.maxX, y: yTop + 0.002, z: gz });
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }

          // Subtle recessed architectural wing footprints (gives authentic GEM floor plan feel)
          const drawFootprint = (
            x0: number,
            z0: number,
            x1: number,
            z1: number,
            fill: string,
            stroke: string
          ) => {
            const fp = [
              proj({ x: x0, y: yTop + 0.003, z: z0 }),
              proj({ x: x1, y: yTop + 0.003, z: z0 }),
              proj({ x: x1, y: yTop + 0.003, z: z1 }),
              proj({ x: x0, y: yTop + 0.003, z: z1 }),
            ];
            ctx.beginPath();
            ctx.moveTo(fp[0].sx, fp[0].sy);
            for (let k = 1; k < 4; k++) ctx.lineTo(fp[k].sx, fp[k].sy);
            ctx.closePath();
            ctx.fillStyle = fill;
            ctx.fill();
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          };

          if (lvl === 0) {
            // Grand Atrium central courtyard around Ramesses II
            drawFootprint(-0.24, -0.1, 0.26, 0.36, "rgba(200, 157, 60, 0.08)", "rgba(161, 98, 7, 0.22)");
            // Khufu Boat pavilion wing
            drawFootprint(-0.84, -0.54, -0.4, -0.26, "rgba(15, 92, 97, 0.07)", "rgba(15, 92, 97, 0.2)");
            // Dining & Commercial promenade
            drawFootprint(0.46, 0.18, 0.88, 0.54, "rgba(154, 52, 18, 0.06)", "rgba(154, 52, 18, 0.2)");
          } else if (lvl === 2) {
            // Iconic Tutankhamun Golden Wing
            drawFootprint(0.28, 0.28, 0.78, 0.54, "rgba(200, 157, 60, 0.14)", "rgba(200, 157, 60, 0.42)");
            // 4 Quiet Cave Gallery alcoves along the North edge
            drawFootprint(-0.78, -0.54, 0.82, -0.32, "rgba(15, 92, 97, 0.07)", "rgba(15, 92, 97, 0.22)");
          }
          ctx.restore();
        }

        // Crisp slab top rim highlight
        ctx.beginPath();
        ctx.moveTo(topP[0].sx, topP[0].sy);
        for (let k = 1; k < 4; k++) ctx.lineTo(topP[k].sx, topP[k].sy);
        ctx.closePath();
        ctx.strokeStyle = isActiveFloor
          ? `rgba(200, 157, 60, ${0.88 * alpha})`
          : `rgba(87, 83, 78, ${0.3 * alpha})`;
        ctx.lineWidth = isActiveFloor ? 1.8 : 1.1;
        ctx.stroke();

        // Floor corner badge (L0 / L1 / L2) anchored cleanly to the slab edge
        if (isFocused) {
          // Pick whichever corner is left-most in screen space so the tag always sits nicely outside the building
          let anchorCorner = topP[3];
          for (const p of topP) {
            if (p.sx < anchorCorner.sx) anchorCorner = p;
          }
          const badgeText = data.t(cfg.labelEn, cfg.labelAr);
          ctx.save();
          ctx.font = "700 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
          const tw = ctx.measureText(badgeText).width;
          const bw = tw + 12;
          const bh = 17;
          const bx = clamp(anchorCorner.sx - 6, 8, cssW - bw - 8);
          const by = clamp(anchorCorner.sy - 8, 8, cssH - bh - 8);
          drawRoundedPill(ctx, bx, by, bw, bh, 5);
          ctx.fillStyle = isActiveFloor ? "rgba(23, 23, 23, 0.86)" : "rgba(255, 252, 245, 0.86)";
          ctx.fill();
          ctx.strokeStyle = isActiveFloor ? "rgba(231, 202, 121, 0.75)" : "rgba(23, 23, 23, 0.18)";
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = isActiveFloor ? "#F3DF9E" : "#57534E";
          ctx.textBaseline = "middle";
          ctx.fillText(badgeText, bx + 6, by + bh * 0.5 + 0.5);
          ctx.restore();
        }
      };

      // 3. Draw stacked 3D architecture bottom-to-top with vertical shafts between floors
      const shaftAlpha = data.focusFloor === "all" ? 1 : 0.32;

      // Level 0 slab
      drawExtrudedFloorSlab(0);

      // Vertical shafts between Level 0 and Level 1
      drawLiftShaftSegment(
        GLASS_LIFT_ANCHOR.x,
        GLASS_LIFT_ANCHOR.z,
        TUNABLE_PARAMS.levelY[0],
        TUNABLE_PARAMS.levelY[1] - TUNABLE_PARAMS.slabThickness,
        0.056,
        data.activePath.usesGlassLift,
        shaftAlpha
      );
      drawGrandStaircaseSegment(
        TUNABLE_PARAMS.levelY[0] + 0.01,
        TUNABLE_PARAMS.levelY[1] - 0.01,
        0.16,
        -0.05,
        data.activePath.usesStaircase,
        shaftAlpha
      );
      drawLiftShaftSegment(
        EXPRESS_LIFT_ANCHOR.x,
        EXPRESS_LIFT_ANCHOR.z,
        TUNABLE_PARAMS.levelY[0],
        TUNABLE_PARAMS.levelY[1],
        0.042,
        data.activePath.usesExpressLift,
        data.activePath.usesExpressLift ? shaftAlpha : shaftAlpha * 0.55
      );

      // Level 1 slab (Grand Staircase terrace)
      drawExtrudedFloorSlab(1);

      // Vertical shafts between Level 1 and Level 2
      drawLiftShaftSegment(
        GLASS_LIFT_ANCHOR.x,
        GLASS_LIFT_ANCHOR.z,
        TUNABLE_PARAMS.levelY[1],
        TUNABLE_PARAMS.levelY[2] - TUNABLE_PARAMS.slabThickness,
        0.056,
        data.activePath.usesGlassLift,
        shaftAlpha
      );
      drawGrandStaircaseSegment(
        TUNABLE_PARAMS.levelY[1] + 0.01,
        TUNABLE_PARAMS.levelY[2] - 0.01,
        -0.05,
        -0.28,
        data.activePath.usesStaircase,
        shaftAlpha
      );
      drawLiftShaftSegment(
        EXPRESS_LIFT_ANCHOR.x,
        EXPRESS_LIFT_ANCHOR.z,
        TUNABLE_PARAMS.levelY[1],
        TUNABLE_PARAMS.levelY[2] - TUNABLE_PARAMS.slabThickness,
        0.042,
        data.activePath.usesExpressLift,
        data.activePath.usesExpressLift ? shaftAlpha : shaftAlpha * 0.55
      );

      // Level 2 slab (Tutankhamun, Main & Cave Galleries)
      drawExtrudedFloorSlab(2);

      // 4. GEM's Iconic Angled Translucent Triangular-Pyramid Glass Skylight Roof above Level 2
      const roofAlpha =
        data.focusFloor === "all" ? 1 : data.focusFloor === 2 ? 0.65 : 0.14;
      if (roofAlpha > 0.05) {
        const yBase = TUNABLE_PARAMS.roofBaseY;
        const yApex = TUNABLE_PARAMS.roofApexY;
        const cfg2 = SLAB_CONFIG[2];
        const baseCorners = [
          proj({ x: cfg2.minX, y: yBase, z: cfg2.minZ }), // NW
          proj({ x: cfg2.maxX, y: yBase, z: cfg2.minZ }), // NE
          proj({ x: cfg2.maxX, y: yBase, z: cfg2.maxZ }), // SE
          proj({ x: cfg2.minX, y: yBase, z: cfg2.maxZ }), // SW
        ];
        // Iconic asymmetric pyramid skylight apex angled toward the Giza Pyramids (North)
        const apex = proj({ x: 0.02, y: yApex, z: -0.14 });
        const midN = proj({ x: 0.0, y: yBase + 0.12, z: cfg2.minZ });
        const midS = proj({ x: 0.0, y: yBase + 0.05, z: cfg2.maxZ });
        const midW = proj({ x: cfg2.minX, y: yBase + 0.08, z: 0.0 });
        const midE = proj({ x: cfg2.maxX, y: yBase + 0.08, z: 0.0 });

        const facets = [
          [baseCorners[0], baseCorners[1], apex],
          [baseCorners[1], baseCorners[2], apex],
          [baseCorners[2], baseCorners[3], apex],
          [baseCorners[3], baseCorners[0], apex],
        ].map((tri, idx) => ({
          tri,
          idx,
          avgZ: (tri[0].camZ + tri[1].camZ + tri[2].camZ) / 3,
        }));
        facets.sort((a, b) => b.avgZ - a.avgZ);

        ctx.save();
        for (const f of facets) {
          ctx.beginPath();
          ctx.moveTo(f.tri[0].sx, f.tri[0].sy);
          ctx.lineTo(f.tri[1].sx, f.tri[1].sy);
          ctx.lineTo(f.tri[2].sx, f.tri[2].sy);
          ctx.closePath();
          const facetGlow = f.idx === 0 || f.idx === 3 ? 0.12 : 0.07;
          ctx.fillStyle = `rgba(255, 250, 236, ${facetGlow * roofAlpha})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(200, 157, 60, ${0.34 * roofAlpha})`;
          ctx.lineWidth = 1.1;
          ctx.stroke();
        }

        // Signature GEM triangular-truss skylight mullions
        ctx.strokeStyle = `rgba(200, 157, 60, ${0.24 * roofAlpha})`;
        ctx.lineWidth = 0.85;
        const trussPairs: Array<[Projected, Projected]> = [
          [midN, apex],
          [midS, apex],
          [midW, apex],
          [midE, apex],
          [midN, midW],
          [midN, midE],
          [midS, midW],
          [midS, midE],
        ];
        for (const [a, b] of trussPairs) {
          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 5. Upcoming stops subtle 3D preview thread (shows live dynamic itinerary shifts)
      if (data.upcomingChain.length >= 2) {
        ctx.save();
        ctx.setLineDash([4, 5]);
        ctx.strokeStyle = "rgba(161, 98, 7, 0.34)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i < data.upcomingChain.length; i++) {
          const up = data.upcomingChain[i];
          const p = proj({ x: up.x, y: TUNABLE_PARAMS.levelY[up.level] + 0.022, z: up.z });
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 6. Active Live 3D Navigation Ribbon + Moving Walker Dot
      if (data.activePath.points.length >= 2) {
        const projectedPath = data.activePath.points.map(proj);
        const flashBoost =
          routeFlashRef.current > 0
            ? clamp(routeFlashRef.current / TUNABLE_PARAMS.routeFlashSeconds, 0, 1)
            : 0;

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Pass A: Soft golden outer glow halo
        ctx.beginPath();
        ctx.moveTo(projectedPath[0].sx, projectedPath[0].sy);
        for (let i = 1; i < projectedPath.length; i++) {
          ctx.lineTo(projectedPath[i].sx, projectedPath[i].sy);
        }
        ctx.strokeStyle = `rgba(231, 202, 121, ${0.42 + flashBoost * 0.34})`;
        ctx.lineWidth = 9.5 + flashBoost * 4;
        ctx.stroke();

        // Pass B: Rich solid gold 3D ribbon core
        ctx.strokeStyle = "#C89D3C";
        ctx.lineWidth = 4.2;
        ctx.stroke();

        // Pass C: Luminous animated flowing energy dash along the ribbon
        ctx.strokeStyle = "#FFF8DF";
        ctx.lineWidth = 2.0;
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = isReduced ? 0 : -(timeSec * 38);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // Vertical lift/staircase directional badge ("↑ L2" / "↓ L0") right on the shaft!
        if (data.activePath.verticalMidpoint && data.activePath.verticalDirection) {
          const midP = proj(data.activePath.verticalMidpoint);
          const arrow = data.activePath.verticalDirection === "up" ? "▲" : "▼";
          const txt = `${arrow} L${data.toPt.level}`;
          ctx.save();
          ctx.font = "700 10px ui-monospace, SFMono-Regular, Menlo, monospace";
          const tw = ctx.measureText(txt).width;
          const bw = tw + 12;
          const bh = 18;
          drawRoundedPill(ctx, midP.sx - bw * 0.5, midP.sy - bh * 0.5, bw, bh, 9);
          ctx.fillStyle = "#0F5C61";
          ctx.fill();
          ctx.strokeStyle = "#F3DF9E";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.fillStyle = "#FFFFFF";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(txt, midP.sx, midP.sy + 0.5);
          ctx.restore();
        }

        // Animated glowing 3D walker dot with comet trail
        const rawCycle = isReduced
          ? 0.54
          : (timeSec % TUNABLE_PARAMS.walkerLoopSeconds) / TUNABLE_PARAMS.walkerLoopSeconds;
        // Brief gentle pause at destination (last 12% of loop) so the arrival feels intentional
        const walkerU = rawCycle < 0.88 ? easeInOutCubic(rawCycle / 0.88) : 1;
        const walkerPos = samplePathAtFraction(data.activePath, walkerU);

        if (walkerPos) {
          // Luminous comet trail behind walker
          if (!isReduced) {
            for (let tIdx = 5; tIdx >= 1; tIdx--) {
              const trailU = Math.max(0, walkerU - tIdx * 0.025);
              const tp = samplePathAtFraction(data.activePath, trailU);
              if (!tp) continue;
              const tProj = proj(tp);
              ctx.beginPath();
              ctx.arc(tProj.sx, tProj.sy, Math.max(2, 5.2 - tIdx * 0.7), 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255, 244, 200, ${0.62 - tIdx * 0.1})`;
              ctx.fill();
            }
          }

          const wp = proj(walkerPos);
          // Outer golden pulse glow
          const glowGrad = ctx.createRadialGradient(wp.sx, wp.sy, 1, wp.sx, wp.sy, 15);
          glowGrad.addColorStop(0, "rgba(255, 250, 224, 0.98)");
          glowGrad.addColorStop(0.42, "rgba(231, 202, 121, 0.72)");
          glowGrad.addColorStop(1, "rgba(200, 157, 60, 0)");
          ctx.beginPath();
          ctx.arc(wp.sx, wp.sy, 15, 0, Math.PI * 2);
          ctx.fillStyle = glowGrad;
          ctx.fill();

          // Crisp bright walker bead
          ctx.beginPath();
          ctx.arc(wp.sx, wp.sy, 5.2, 0, Math.PI * 2);
          ctx.fillStyle = "#FFFDF5";
          ctx.fill();
          ctx.strokeStyle = "#171717";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }

      // 7. Depth-Sorted 3D Room Nodes, Teal YOU ARE HERE Pillar, & Bouncing Gold NEXT STOP Diamond
      const hitList: ScreenNodeHit[] = [];
      const sortedNodes = GEM_3D_POINTS.map((pt) => {
        const yFloor = TUNABLE_PARAMS.levelY[pt.level];
        const pFloor = proj({ x: pt.x, y: yFloor + 0.015, z: pt.z });
        return { pt, yFloor, pFloor };
      }).sort((a, b) => b.pFloor.camZ - a.pFloor.camZ);

      const pulsePhase = isReduced ? 0.45 : (timeSec * TUNABLE_PARAMS.pulseSpeed) % (Math.PI * 2);
      const pulseNorm = (Math.sin(pulsePhase) + 1) * 0.5;

      for (const item of sortedNodes) {
        const { pt, yFloor, pFloor } = item;
        const isFocusedFloor = data.focusFloor === "all" || data.focusFloor === pt.level;
        const isCurrent = pt.id === data.fromPt.id;
        const isNext = pt.id === data.toPt.id && data.fromPt.id !== data.toPt.id;
        const isUpcoming = data.upcomingSet.has(pt.id);
        const isHovered = data.hoveredNodeId === pt.id;
        const isSelected = data.selectedNodeId === pt.id;

        if (!isFocusedFloor && !isCurrent && !isNext) continue;

        const nodeAlpha = isFocusedFloor ? 1 : 0.45;
        hitList.push({ point: pt, sx: pFloor.sx, sy: pFloor.sy, camZ: pFloor.camZ });

        // Helper: project a 3D ring lying flat on the floor
        const drawFloorRing = (radiusWorld: number, color: string, lineWidth: number) => {
          const segs = 20;
          ctx.beginPath();
          for (let s = 0; s <= segs; s++) {
            const ang = (s / segs) * Math.PI * 2;
            const rp = proj({
              x: pt.x + Math.cos(ang) * radiusWorld,
              y: yFloor + 0.01,
              z: pt.z + Math.sin(ang) * radiusWorld,
            });
            if (s === 0) ctx.moveTo(rp.sx, rp.sy);
            else ctx.lineTo(rp.sx, rp.sy);
          }
          ctx.closePath();
          ctx.strokeStyle = color;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        };

        if (isCurrent) {
          // === YOU ARE HERE: Pulsing 3D Teal Light Pillar + Floor Ripples ===
          const ringR1 = 0.06 + (isReduced ? 0.04 : ((timeSec * 0.65) % 1) * 0.11);
          const ringAlpha1 = isReduced ? 0.55 : (1 - ((timeSec * 0.65) % 1)) * 0.78;
          drawFloorRing(ringR1, `rgba(15, 132, 138, ${ringAlpha1 * nodeAlpha})`, 2.0);
          drawFloorRing(0.055, `rgba(15, 92, 97, ${0.75 * nodeAlpha})`, 1.8);

          // Glowing 3D vertical teal pillar beam
          const pillarTop = proj({ x: pt.x, y: yFloor + 0.28, z: pt.z });
          const pillarGrad = ctx.createLinearGradient(pFloor.sx, pFloor.sy, pillarTop.sx, pillarTop.sy);
          pillarGrad.addColorStop(0, `rgba(15, 122, 128, ${0.88 * nodeAlpha})`);
          pillarGrad.addColorStop(0.55, `rgba(24, 168, 174, ${0.42 * nodeAlpha})`);
          pillarGrad.addColorStop(1, "rgba(24, 168, 174, 0)");

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(pFloor.sx - 6.5, pFloor.sy);
          ctx.lineTo(pFloor.sx + 6.5, pFloor.sy);
          ctx.lineTo(pillarTop.sx + 2.5, pillarTop.sy);
          ctx.lineTo(pillarTop.sx - 2.5, pillarTop.sy);
          ctx.closePath();
          ctx.fillStyle = pillarGrad;
          ctx.fill();

          // Crisp center laser spine
          ctx.beginPath();
          ctx.moveTo(pFloor.sx, pFloor.sy);
          ctx.lineTo(pillarTop.sx, pillarTop.sy);
          ctx.strokeStyle = `rgba(180, 245, 246, ${0.85 * nodeAlpha})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();

          // Teal glowing beacon orb on the floor plinth
          ctx.beginPath();
          ctx.arc(pFloor.sx, pFloor.sy, 7.2 + pulseNorm * 1.1, 0, Math.PI * 2);
          ctx.fillStyle = "#0F5C61";
          ctx.fill();
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Specular highlight inside orb
          ctx.beginPath();
          ctx.arc(pFloor.sx - 2.2, pFloor.sy - 2.2, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
          ctx.fill();
          ctx.restore();
        } else if (isNext) {
          // === NEXT STOP: Glowing Gold Beacon + Bouncing 3D Faceted Diamond Pin ===
          drawFloorRing(
            0.065 + pulseNorm * 0.045,
            `rgba(200, 157, 60, ${(0.85 - pulseNorm * 0.45) * nodeAlpha})`,
            2.1
          );
          drawFloorRing(0.045, `rgba(161, 98, 7, ${0.85 * nodeAlpha})`, 1.5);

          const bob = isReduced
            ? 0
            : Math.sin(timeSec * TUNABLE_PARAMS.diamondBobSpeed) * TUNABLE_PARAMS.diamondBobAmp;
          const beamTop = proj({ x: pt.x, y: yFloor + 0.16 + bob, z: pt.z });

          // Soft vertical golden beacon shaft
          const goldBeam = ctx.createLinearGradient(pFloor.sx, pFloor.sy, beamTop.sx, beamTop.sy);
          goldBeam.addColorStop(0, `rgba(200, 157, 60, ${0.72 * nodeAlpha})`);
          goldBeam.addColorStop(1, "rgba(231, 202, 121, 0.05)");
          ctx.beginPath();
          ctx.moveTo(pFloor.sx - 4.5, pFloor.sy);
          ctx.lineTo(pFloor.sx + 4.5, pFloor.sy);
          ctx.lineTo(beamTop.sx + 1.5, beamTop.sy);
          ctx.lineTo(beamTop.sx - 1.5, beamTop.sy);
          ctx.closePath();
          ctx.fillStyle = goldBeam;
          ctx.fill();

          // True 3D rotating octahedron diamond floating above the target!
          const dCenterY = yFloor + 0.19 + bob;
          const dRad = 0.062;
          const dHalfH = 0.092;
          const spin = isReduced ? 0.4 : timeSec * 1.35;

          const dTop = proj({ x: pt.x, y: dCenterY + dHalfH, z: pt.z });
          const dBot = proj({ x: pt.x, y: dCenterY - dHalfH, z: pt.z });
          const ringPts = [0, 1, 2, 3].map((k) => {
            const a = spin + (k * Math.PI) / 2;
            return proj({
              x: pt.x + Math.cos(a) * dRad,
              y: dCenterY,
              z: pt.z + Math.sin(a) * dRad,
            });
          });

          const diamondFaces: Array<{
            pts: [Projected, Projected, Projected];
            avgZ: number;
            fill: string;
          }> = [];
          for (let k = 0; k < 4; k++) {
            const nxt = (k + 1) % 4;
            const topAvg = (dTop.camZ + ringPts[k].camZ + ringPts[nxt].camZ) / 3;
            const botAvg = (dBot.camZ + ringPts[k].camZ + ringPts[nxt].camZ) / 3;
            diamondFaces.push({
              pts: [dTop, ringPts[k], ringPts[nxt]],
              avgZ: topAvg,
              fill: k % 2 === 0 ? "#F6E29D" : "#E7CA79",
            });
            diamondFaces.push({
              pts: [dBot, ringPts[nxt], ringPts[k]],
              avgZ: botAvg,
              fill: k % 2 === 0 ? "#C89D3C" : "#A16207",
            });
          }
          diamondFaces.sort((a, b) => b.avgZ - a.avgZ);

          ctx.save();
          for (const f of diamondFaces) {
            ctx.beginPath();
            ctx.moveTo(f.pts[0].sx, f.pts[0].sy);
            ctx.lineTo(f.pts[1].sx, f.pts[1].sy);
            ctx.lineTo(f.pts[2].sx, f.pts[2].sy);
            ctx.closePath();
            ctx.fillStyle = f.fill;
            ctx.fill();
            ctx.strokeStyle = "rgba(23, 23, 23, 0.72)";
            ctx.lineWidth = 1.05;
            ctx.stroke();
          }
          ctx.restore();
        } else {
          // === Upcoming Stop or Interactive Museum Hall Node ===
          const highlighted = isHovered || isSelected;
          const r = highlighted ? 6.4 : isUpcoming ? 5.2 : 3.8;

          if (highlighted) {
            drawFloorRing(0.052, "rgba(15, 92, 97, 0.65)", 1.6);
          }

          ctx.beginPath();
          ctx.arc(pFloor.sx, pFloor.sy, r, 0, Math.PI * 2);
          ctx.fillStyle = highlighted
            ? "#0F5C61"
            : isUpcoming
            ? "#E7CA79"
            : `rgba(87, 83, 78, ${0.62 * nodeAlpha})`;
          ctx.fill();
          ctx.strokeStyle = highlighted
            ? "#FFFFFF"
            : isUpcoming
            ? "#171717"
            : `rgba(255, 255, 255, ${0.9 * nodeAlpha})`;
          ctx.lineWidth = highlighted ? 2 : 1.3;
          ctx.stroke();
        }
      }

      // Save hit list ordered front-to-back so pointer clicks hit the front-most 3D node
      screenNodesRef.current = [...hitList].sort((a, b) => a.camZ - b.camZ);

      // 8. Priority-Deconflicted Floating 3D Badges (YOU ARE HERE, NEXT STOP, Hovered, & Key Rooms)
      const placedLabels: Rect2D[] = [];

      const drawFloatingBadge = (
        anchorX: number,
        anchorY: number,
        primaryText: string,
        eyebrowText: string | null,
        style: "current" | "next" | "inspect" | "room",
        forceDraw: boolean
      ) => {
        ctx.save();
        ctx.font =
          style === "current" || style === "next" || style === "inspect"
            ? "700 10.5px system-ui, -apple-system, sans-serif"
            : "600 9.5px system-ui, -apple-system, sans-serif";
        const mainW = ctx.measureText(primaryText).width;
        let eyebrowW = 0;
        if (eyebrowText) {
          ctx.font = "800 8px ui-monospace, SFMono-Regular, Menlo, monospace";
          eyebrowW = ctx.measureText(eyebrowText).width;
        }
        const padX = eyebrowText ? 9 : 7;
        const bw = Math.max(mainW, eyebrowW) + padX * 2;
        const bh = eyebrowText ? 29 : 18;
        const bx = clamp(anchorX - bw * 0.5, 6, cssW - bw - 6);
        const by = clamp(anchorY - bh, 6, cssH - bh - 6);
        const box: Rect2D = { x: bx, y: by, w: bw, h: bh };

        if (!forceDraw && placedLabels.some((r) => rectsOverlap(r, box))) {
          ctx.restore();
          return;
        }
        placedLabels.push(box);

        // Soft drop shadow for hero badges
        if (style === "current" || style === "next" || style === "inspect") {
          ctx.shadowColor = "rgba(23, 23, 23, 0.22)";
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 3;
        }

        drawRoundedPill(ctx, bx, by, bw, bh, eyebrowText ? 8 : 6);
        if (style === "current") {
          ctx.fillStyle = "#0F5C61";
          ctx.fill();
          ctx.shadowColor = "transparent";
          ctx.strokeStyle = "#FFFFFF";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else if (style === "next") {
          ctx.fillStyle = "#171717";
          ctx.fill();
          ctx.shadowColor = "transparent";
          ctx.strokeStyle = "#E7CA79";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (style === "inspect") {
          ctx.fillStyle = "#FFFFFF";
          ctx.fill();
          ctx.shadowColor = "transparent";
          ctx.strokeStyle = "#0F5C61";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = "rgba(255, 253, 248, 0.88)";
          ctx.fill();
          ctx.strokeStyle = "rgba(23, 23, 23, 0.14)";
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }

        ctx.shadowColor = "transparent";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        if (eyebrowText) {
          ctx.font = "800 8px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle =
            style === "current" ? "#BDF5F7" : style === "next" ? "#E7CA79" : "#0F5C61";
          ctx.fillText(eyebrowText, bx + bw * 0.5, by + 9.5);

          ctx.font = "700 10.5px system-ui, -apple-system, sans-serif";
          ctx.fillStyle =
            style === "current" || style === "next" ? "#FFFFFF" : "#171717";
          ctx.fillText(primaryText, bx + bw * 0.5, by + 21);
        } else {
          ctx.font = "600 9.5px system-ui, -apple-system, sans-serif";
          ctx.fillStyle = style === "inspect" ? "#0F5C61" : "#2B2825";
          ctx.fillText(primaryText, bx + bw * 0.5, by + bh * 0.5 + 0.5);
        }
        ctx.restore();
      };

      // Hero Badge 1: YOU ARE HERE (always shown cleanly above the teal pillar)
      const currTop = proj({
        x: data.fromPt.x,
        y: TUNABLE_PARAMS.levelY[data.fromPt.level] + 0.31,
        z: data.fromPt.z,
      });
      drawFloatingBadge(
        currTop.sx,
        currTop.sy,
        data.t(data.fromPt.shortEn, data.fromPt.shortAr),
        data.t("YOU ARE HERE", "موقعك الآن"),
        "current",
        true
      );

      // Hero Badge 2: NEXT STOP (always shown cleanly above the bouncing gold diamond)
      if (data.toPt.id !== data.fromPt.id) {
        const nextTop = proj({
          x: data.toPt.x,
          y: TUNABLE_PARAMS.levelY[data.toPt.level] + 0.34,
          z: data.toPt.z,
        });
        drawFloatingBadge(
          nextTop.sx,
          nextTop.sy,
          data.t(data.toPt.shortEn, data.toPt.shortAr),
          data.t("NEXT STOP", "المحطة التالية"),
          "next",
          true
        );
      }

      // Priority Badge 3: Hovered or Selected room
      const inspectTargetId = data.selectedNodeId ?? data.hoveredNodeId;
      if (
        inspectTargetId &&
        inspectTargetId !== data.fromPt.id &&
        inspectTargetId !== data.toPt.id
      ) {
        const iPt = pointById.get(inspectTargetId);
        if (iPt) {
          const ip = proj({
            x: iPt.x,
            y: TUNABLE_PARAMS.levelY[iPt.level] + 0.06,
            z: iPt.z,
          });
          drawFloatingBadge(
            ip.sx,
            ip.sy - 8,
            data.t(iPt.shortEn, iPt.shortAr),
            `L${iPt.level}`,
            "inspect",
            true
          );
        }
      }

      // Secondary Room Labels (only placed where non-overlapping, prioritizing upcoming stops)
      const secondaryCandidates = [...screenNodesRef.current]
        .filter(
          (h) =>
            h.point.id !== data.fromPt.id &&
            h.point.id !== data.toPt.id &&
            h.point.id !== inspectTargetId &&
            (data.focusFloor === "all" || data.focusFloor === h.point.level)
        )
        .sort((a, b) => {
          const aUp = data.upcomingSet.has(a.point.id) ? 0 : 1;
          const bUp = data.upcomingSet.has(b.point.id) ? 0 : 1;
          if (aUp !== bUp) return aUp - bUp;
          return a.camZ - b.camZ;
        });

      for (const h of secondaryCandidates) {
        drawFloatingBadge(
          h.sx,
          h.sy - 8,
          data.t(h.point.shortEn, h.point.shortAr),
          null,
          "room",
          false
        );
      }
    };

    const drawStaticFrame = () => {
      // Snap camera immediately when reduced motion is preferred, otherwise let RAF damp smoothly
      if (reducedMotionRef.current) {
        currentCamRef.current = { ...targetCamRef.current };
      }
      renderScene(animClockRef.current);
    };

    drawOnceRef.current = drawStaticFrame;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Damped spring-like camera interpolation
      const cur = currentCamRef.current;
      const tgt = targetCamRef.current;
      const factor = 1 - Math.pow(1 - TUNABLE_PARAMS.cameraLerp, dt * 60);
      cur.yaw = lerp(cur.yaw, tgt.yaw, factor);
      cur.pitch = lerp(cur.pitch, tgt.pitch, factor);
      cur.zoom = lerp(cur.zoom, tgt.zoom, factor);
      cur.focusY = lerp(cur.focusY, tgt.focusY, factor);

      animClockRef.current += dt;
      if (routeFlashRef.current > 0) {
        routeFlashRef.current = Math.max(0, routeFlashRef.current - dt);
      }

      renderScene(animClockRef.current);

      if (isVisibleRef.current && !reducedMotionRef.current) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const startLoopIfAllowed = () => {
      if (reducedMotionRef.current) {
        drawStaticFrame();
        return;
      }
      if (isVisibleRef.current && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    // Pause animation loop offscreen (IntersectionObserver guardrail)
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        isVisibleRef.current = visible;
        if (visible) startLoopIfAllowed();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    // Keep canvas razor-sharp on resize
    const ro = new ResizeObserver(() => {
      resizeCanvas();
      drawStaticFrame();
    });
    ro.observe(container);

    // React dynamically to OS prefers-reduced-motion changes
    const handleMotionPref = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      if (e.matches) {
        stopLoop();
        drawStaticFrame();
      } else {
        startLoopIfAllowed();
      }
    };
    mq.addEventListener("change", handleMotionPref);

    startLoopIfAllowed();

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      mq.removeEventListener("change", handleMotionPref);
    };
  }, []);

  // Hit-test projected 3D room nodes at canvas-relative pointer coordinates
  const findNodeAtPointer = useCallback((clientX: number, clientY: number): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    let bestId: string | null = null;
    let bestDist: number = TUNABLE_PARAMS.hitRadiusPx;
    for (const hit of screenNodesRef.current) {
      const d = Math.hypot(hit.sx - px, hit.sy - py);
      if (d <= bestDist) {
        bestDist = d;
        bestId = hit.point.id;
      }
    }
    return bestId;
  }, []);

  // Pointer drag-to-orbit + tap-to-inspect handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (d.active && d.pointerId === e.pointerId) {
      const dx = e.clientX - d.lastX;
      const dy = e.clientY - d.lastY;
      d.lastX = e.clientX;
      d.lastY = e.clientY;

      if (!d.moved && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 5) {
        d.moved = true;
        if (!hasInteracted) setHasInteracted(true);
      }

      if (d.moved) {
        targetCamRef.current.yaw += dx * 0.0095;
        targetCamRef.current.pitch = clamp(
          targetCamRef.current.pitch + dy * 0.0075,
          TUNABLE_PARAMS.minPitch,
          TUNABLE_PARAMS.maxPitch
        );
        if (reducedMotionRef.current) {
          drawOnceRef.current();
        }
      }
      return;
    }

    // Desktop hover inspection when not dragging
    if (e.pointerType === "mouse") {
      const hitId = findNodeAtPointer(e.clientX, e.clientY);
      if (hitId !== hoveredNodeId) {
        setHoveredNodeId(hitId);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (d.active && d.pointerId === e.pointerId) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      const wasClick = !d.moved;
      d.active = false;
      d.pointerId = null;

      if (wasClick) {
        const hitId = findNodeAtPointer(e.clientX, e.clientY);
        setSelectedNodeId((prev) => (hitId && prev === hitId ? null : hitId));
        if (hitId && !hasInteracted) setHasInteracted(true);
      }
    }
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.pointerId === e.pointerId) {
      dragRef.current.active = false;
      dragRef.current.pointerId = null;
    }
  };

  const handlePointerLeave = () => {
    if (!dragRef.current.active && hoveredNodeId !== null) {
      setHoveredNodeId(null);
    }
  };

  // Explicit toolbar actions (Rotate / Zoom / Reset)
  const rotateBy = (deltaRad: number) => {
    targetCamRef.current.yaw += deltaRad;
    setHasInteracted(true);
    if (reducedMotionRef.current) drawOnceRef.current();
  };

  const zoomBy = (delta: number) => {
    targetCamRef.current.zoom = clamp(
      targetCamRef.current.zoom + delta,
      TUNABLE_PARAMS.minZoom,
      TUNABLE_PARAMS.maxZoom
    );
    setHasInteracted(true);
    if (reducedMotionRef.current) drawOnceRef.current();
  };

  const resetCamera = () => {
    targetCamRef.current = {
      yaw: TUNABLE_PARAMS.defaultYaw,
      pitch:
        focusFloor === "all"
          ? TUNABLE_PARAMS.defaultPitch
          : TUNABLE_PARAMS.isolatedPitch,
      zoom: TUNABLE_PARAMS.defaultZoom,
      focusY: focusFloor === "all" ? 0 : TUNABLE_PARAMS.levelY[focusFloor],
    };
    setSelectedNodeId(null);
    if (reducedMotionRef.current) drawOnceRef.current();
  };

  return (
    <div className="rounded-3xl bg-white border border-black/10 p-4 sm:p-5 space-y-3.5 shadow-xs">
      {/* Header & Interactive 3D Orbit / Zoom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-teal font-semibold">
            {t("Interactive 3D Multi-Floor GEM Map", "خريطة المتحف ثلاثية الأبعاد التفاعلية")}
          </p>
          <p className="text-sm font-bold text-obsidian mt-0.5 tabular-nums">
            {t(fromPt.shortEn, fromPt.shortAr)} (L{fromPt.level}) →{" "}
            <span className="text-gold-text">{t(toPt.shortEn, toPt.shortAr)}</span> (L{toPt.level}) ·{" "}
            {walkMin}m
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => rotateBy(-0.42)}
            aria-label={t("Rotate 3D map left", "تدوير الخريطة لليسار")}
            title={t("Rotate Left", "تدوير لليسار")}
            className="min-h-[34px] min-w-[34px] px-2.5 rounded-full bg-alabaster border border-black/10 text-xs font-bold text-obsidian hover:border-obsidian cursor-pointer"
          >
            ↺
          </button>
          <button
            type="button"
            onClick={() => rotateBy(0.42)}
            aria-label={t("Rotate 3D map right", "تدوير الخريطة لليمين")}
            title={t("Rotate Right", "تدوير لليمين")}
            className="min-h-[34px] min-w-[34px] px-2.5 rounded-full bg-alabaster border border-black/10 text-xs font-bold text-obsidian hover:border-obsidian cursor-pointer"
          >
            ↻
          </button>
          <button
            type="button"
            onClick={() => zoomBy(-0.18)}
            aria-label={t("Zoom out 3D map", "تصغير الخريطة")}
            title={t("Zoom Out", "تصغير")}
            className="min-h-[34px] min-w-[34px] px-2.5 rounded-full bg-alabaster border border-black/10 text-sm font-bold text-obsidian hover:border-obsidian cursor-pointer"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => zoomBy(0.18)}
            aria-label={t("Zoom in 3D map", "تكبير الخريطة")}
            title={t("Zoom In", "تكبير")}
            className="min-h-[34px] min-w-[34px] px-2.5 rounded-full bg-alabaster border border-black/10 text-sm font-bold text-obsidian hover:border-obsidian cursor-pointer"
          >
            +
          </button>
          <button
            type="button"
            onClick={resetCamera}
            className="min-h-[34px] px-3 rounded-full bg-alabaster border border-black/10 text-[11px] font-semibold text-stone hover:text-obsidian hover:border-obsidian cursor-pointer"
          >
            {t("Reset", "إعادة")}
          </button>
        </div>
      </div>

      {/* Floor Isolation Pills */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Floor filter", "اختيار الطابق")}>
        {(
          [
            { id: "all", en: "All 3D Floors", ar: "كل الطوابق 3D" },
            { id: 0, en: "L0 · Ground", ar: "L0 · الأرضي" },
            { id: 1, en: "L1 · Staircase", ar: "L1 · الدرج العظيم" },
            { id: 2, en: "L2 · Galleries", ar: "L2 · القاعات" },
          ] as const
        ).map((f) => (
          <button
            key={String(f.id)}
            type="button"
            aria-pressed={focusFloor === f.id}
            onClick={() => setFocusFloor(f.id)}
            className={`min-h-[34px] px-3 rounded-full text-[11px] font-semibold border cursor-pointer ${
              focusFloor === f.id
                ? "bg-obsidian text-white border-obsidian"
                : "bg-alabaster text-stone border-black/10 hover:text-obsidian"
            }`}
          >
            {t(f.en, f.ar)}
          </button>
        ))}
      </div>

      {/* Real Interactive 3D HTML5 Canvas Viewport */}
      <div
        ref={containerRef}
        className="relative w-full h-[350px] sm:h-[410px] rounded-2xl overflow-hidden border border-black/12 bg-[#EFE7D5] select-none"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t(
            `Interactive 3D Grand Egyptian Museum map showing route from ${fromPt.shortEn} on Level ${fromPt.level} to ${toPt.shortEn} on Level ${toPt.level}. Drag to orbit or tap any hall.`,
            `خريطة ثلاثية الأبعاد تفاعلية للمتحف المصري الكبير تعرض المسار من ${fromPt.shortAr} إلى ${toPt.shortAr}. اسحب للتدوير أو اضغط على أي قاعة.`
          )}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onPointerLeave={handlePointerLeave}
          className={`block w-full h-full touch-none ${
            hoveredNodeId ? "cursor-pointer" : "cursor-grab active:cursor-grabbing"
          }`}
        />

        {/* Subtle Orbit & Tap Affordance Pill */}
        {!hasInteracted && !inspectedInfo && (
          <div className="pointer-events-none absolute top-3 end-3 rounded-full bg-obsidian/78 text-alabaster px-3 py-1 text-[10px] font-semibold tracking-wide backdrop-blur-xs">
            {t("Drag to orbit 3D · Tap any hall", "اسحب للتدوير 3D · اضغط على أي قاعة")}
          </div>
        )}

        {/* Accessible Interactive Room Inspector Overlay (Hover or Tap) */}
        {inspectedInfo && (
          <div className="absolute bottom-3 inset-x-3 sm:inset-x-auto sm:start-3 sm:max-w-xs rounded-xl bg-white/95 backdrop-blur-xs border border-teal/30 px-3.5 py-2.5 shadow-md flex items-start justify-between gap-2.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-obsidian text-gold-bright font-mono text-[9px] font-bold">
                  L{inspectedInfo.pt.level}
                </span>
                {inspectedInfo.isCurrent && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-teal text-white text-[9px] font-bold">
                    {t("YOU ARE HERE", "موقعك الآن")}
                  </span>
                )}
                {inspectedInfo.isNext && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-gold/25 text-gold-text text-[9px] font-bold">
                    {t("NEXT STOP", "المحطة التالية")}
                  </span>
                )}
                {!inspectedInfo.isCurrent && !inspectedInfo.isNext && inspectedInfo.isUpcoming && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-alabaster border border-gold/40 text-gold-text text-[9px] font-bold">
                    {t("Upcoming", "محطة قادمة")}
                  </span>
                )}
              </div>
              <p className="text-xs font-bold text-obsidian mt-1 truncate">
                {inspectedInfo.navNode
                  ? t(inspectedInfo.navNode.label_en, inspectedInfo.navNode.label_ar)
                  : t(inspectedInfo.pt.shortEn, inspectedInfo.pt.shortAr)}
              </p>
              <p className="text-[11px] text-stone mt-0.5 tabular-nums">
                {inspectedInfo.isCurrent
                  ? t("Current stop · Ready to explore", "موقعك الحالي · جاهز للاستكشاف")
                  : t(
                      `~${inspectedInfo.estMin} min walk from here${
                        inspectedInfo.navNode?.seating ? " · Seating available" : ""
                      }`,
                      `حوالي ${inspectedInfo.estMin} د سيراً من موقعك${
                        inspectedInfo.navNode?.seating ? " · توجد مقاعد" : ""
                      }`
                    )}
              </p>
            </div>
            {selectedNodeId && (
              <button
                type="button"
                onClick={() => setSelectedNodeId(null)}
                aria-label={t("Close room info", "إغلاق معلومات القاعة")}
                className="shrink-0 w-6 h-6 rounded-full bg-alabaster text-stone hover:text-obsidian text-xs font-bold flex items-center justify-center cursor-pointer"
              >
                ×
              </button>
            )}
          </div>
        )}
      </div>

      {/* Compact 3D Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-stone">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-teal border border-white ring-1 ring-teal/40 inline-block" />
          {t("You Are Here", "موقعك الآن")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rotate-45 bg-gold border border-obsidian inline-block" />
          {t("Next Stop", "المحطة التالية")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-2 rounded-xs bg-teal/25 border border-teal inline-block" />
          {t("Glass Lift & Grand Staircase", "المصعد الزجاجي والدرج العظيم")}
        </span>
      </div>

      {/* Live Dynamic Reroute Banner */}
      {routeChangeBanner && (
        <div className="animate-fade-soft rounded-xl bg-teal/10 border border-teal/25 px-3.5 py-2.5 text-xs font-semibold text-teal flex items-center gap-2">
          <span aria-hidden="true">✦</span>
          <span>{routeChangeBanner}</span>
        </div>
      )}

      {/* Clear Numbered Step-by-Step Walking Directions */}
      <ol className="space-y-1.5 bg-alabaster/80 rounded-2xl p-3.5 border border-black/8">
        {humanSteps.map((step, i) => (
          <li key={i} className="flex items-start gap-2.5 text-xs text-obsidian leading-relaxed">
            <span className="w-5 h-5 rounded-full bg-obsidian text-white font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
              {i + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
