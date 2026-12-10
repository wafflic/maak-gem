import { allNavNodes } from "./router";
import type { BardyJourneyPlan, ScrollSignature } from "./bardyMath";
import type { BardySessionState } from "./scrollStore";
import {
  matchKindredPharaoh,
  transliterateToCartouche,
} from "./hieroglyphs";
import { getZonePhoto } from "./zonePhotos";
import { buildWrappedScrollStats } from "./artifactMatchingEngine";
import { PHYSICAL_STATIONS } from "./physicalStations";
import { buildPersonalizedWrappedCopy, getAssignedKingById } from "./assignedKings";

const nodeLookup = new Map(allNavNodes.map((n) => [n.id, n]));

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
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

/**
 * Generates & downloads the WIDE LANDSCAPE (1920x1080) Printed Horizontal Egyptian Papyrus Scroll PNG:
 * - Authentic unrolled horizontal Egyptian scroll with Left & Right turned dark-walnut & antique-brass dowels
 * - Real woven El-Qaramous papyrus texture + subtle archival letterpress ink grain across the entire broadsheet
 * - Top & Bottom hand-printed Egyptian temple frieze bands
 * - Left Column: Royal Cartouche, 2x2 Scribe Chronicle Ledger & Mystery Pharaoh Cipher
 * - Right Wide Panorama: Horizontal Winding Nile Footpath connecting lithograph-printed destination plates
 */
export async function downloadWrappedPapyrusPng(
  plan: BardyJourneyPlan,
  state: BardySessionState,
  signature: ScrollSignature,
  lang: "en" | "ar",
  visitorName?: string
): Promise<void> {
  if (typeof document === "undefined") return;
  const W = 1920;
  const H = 1080;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const displayName = (visitorName ?? state.visitorName).trim() || "TRAVELER";
  const userGlyphs = transliterateToCartouche(displayName);

  const wrapped = buildWrappedScrollStats(plan, state.sentimentByZone, state.activePivot);
  const stops = wrapped.curatedStops;
  const walkedIds = stops.map((s) => s.zoneId);
  const primaryKing = getAssignedKingById(state.crewMembers[0]?.assignedKingId ?? "khufu");
  const topStopNode = stops[0] ? nodeLookup.get(stops[0].zoneId) : undefined;
  const selfiesCount = state.crewMembers.filter((m) => m.selfieZoneId !== null).length;
  const wrappedCopy = buildPersonalizedWrappedCopy({
    visitorName: displayName,
    nationality: state.nationality,
    career: state.career,
    hobby: state.hobby,
    groupChip: state.input.groupChip,
    stepFree: state.input.accessibilityFlags.stepFree,
    crewNames: state.crewMembers.map((m) => m.name),
    primaryKing,
    topHallLabelEn: topStopNode?.label_en ?? "Khufu's Solar Boat",
    topHallLabelAr: topStopNode?.label_ar ?? "مركب خوفو",
    stampedCount: state.stampedStationCodes.length,
    estKm: String(wrapped.estKm),
    selfiesCount,
  });

  const kindred = matchKindredPharaoh(plan.classification.primary.id, walkedIds, {
    nationality: state.nationality,
    career: state.career,
    hobby: state.hobby,
    groupChip: state.input.groupChip,
    stepFree: state.input.accessibilityFlags.stepFree,
    lowSensory: state.input.accessibilityFlags.lowSensory,
    isVisit2: state.input.isVisit2,
  });
  const kindredGlyphs = transliterateToCartouche(kindred.cipherLetters);

  // Preload real El-Qaramous papyrus texture + every visited destination's real photo + first captured King Selfie
  const firstSelfieMember = state.crewMembers.find((m) => m.selfieDataUrl);
  const [papyrusImg, selfieImg, ...stopImages] = await Promise.all([
    loadCanvasImage("/images/papyrus_texture.jpg"),
    firstSelfieMember?.selfieDataUrl
      ? loadCanvasImage(firstSelfieMember.selfieDataUrl)
      : Promise.resolve(null),
    ...stops.map((s) => loadCanvasImage(getZonePhoto(s.zoneId).src)),
  ]);

  // 1. Wide Woven El-Qaramous Papyrus Sheet (Tiled horizontally so reeds stay crisp & unstretched!)
  if (papyrusImg) {
    ctx.drawImage(papyrusImg, 0, 0, W / 2, H);
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(papyrusImg, 0, 0, W / 2, H);
    ctx.restore();
  } else {
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#F5E7C4");
    bg.addColorStop(0.5, "#EBD6A7");
    bg.addColorStop(1, "#DFC289");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
  }

  // Aged Parchment Edge Tone + Warm Sunlit Print Surface (Keeps raw woven reeds visible in margins!)
  const outerVig = ctx.createRadialGradient(W / 2, H / 2, H * 0.28, W / 2, H / 2, W * 0.56);
  outerVig.addColorStop(0, "rgba(253, 248, 234, 0.42)");
  outerVig.addColorStop(0.75, "rgba(232, 206, 156, 0.26)");
  outerVig.addColorStop(1, "rgba(104, 68, 18, 0.44)");
  ctx.fillStyle = outerVig;
  ctx.fillRect(0, 0, W, H);

  // Subtle Ivory-Parchment Printed Broadsheet Field (Leaves raw papyrus borders + >10:1 print readability!)
  ctx.fillStyle = "rgba(253, 248, 236, 0.78)";
  ctx.fillRect(102, 74, W - 204, H - 148);

  // Physical Cylindrical Paper-Curl Shadows beside the Left & Right Vertical Scroll Dowels
  const leftCurl = ctx.createLinearGradient(76, 0, 156, 0);
  leftCurl.addColorStop(0, "rgba(56, 34, 8, 0.48)");
  leftCurl.addColorStop(0.35, "rgba(84, 54, 14, 0.16)");
  leftCurl.addColorStop(1, "rgba(84, 54, 14, 0)");
  ctx.fillStyle = leftCurl;
  ctx.fillRect(76, 20, 80, H - 40);

  const rightCurl = ctx.createLinearGradient(W - 76, 0, W - 156, 0);
  rightCurl.addColorStop(0, "rgba(56, 34, 8, 0.48)");
  rightCurl.addColorStop(0.35, "rgba(84, 54, 14, 0.16)");
  rightCurl.addColorStop(1, "rgba(84, 54, 14, 0)");
  ctx.fillStyle = rightCurl;
  ctx.fillRect(W - 156, 20, 80, H - 40);

  // 2. Top & Bottom Hand-Printed Egyptian Temple Frieze Bands (Soaked into papyrus via multiply!)
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  const drawHorizontalFrieze = (y: number, xStart: number, xEnd: number) => {
    const stripH = 22;
    const colors = ["#17445E", "#B88728", "#8B3219", "rgba(232,208,155,0.45)"];
    let cx = xStart;
    let idx = 0;
    while (cx < xEnd) {
      const w = idx % 2 === 1 ? 8 : 26;
      ctx.fillStyle = colors[idx % colors.length];
      ctx.fillRect(cx, y, Math.min(w, xEnd - cx), stripH);
      cx += w;
      idx++;
    }
    ctx.strokeStyle = "#5C3D0E";
    ctx.lineWidth = 2;
    ctx.strokeRect(xStart, y, xEnd - xStart, stripH);
  };
  drawHorizontalFrieze(40, 88, W - 88);
  drawHorizontalFrieze(H - 62, 88, W - 88);

  // Fine Letterpress Double Border Frame + Registration Corner Ticks
  ctx.strokeStyle = "#7D5614";
  ctx.lineWidth = 3;
  ctx.strokeRect(102, 74, W - 204, H - 148);
  ctx.strokeStyle = "rgba(125, 86, 20, 0.5)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(112, 84, W - 224, H - 168);
  ctx.restore();

  // 3. Left & Right Vertical Turned Dark-Walnut Hardwood & Antique-Brass Scroll Dowels
  const drawVerticalWalnutRoller = (x: number) => {
    const wood = ctx.createLinearGradient(x, 0, x + 58, 0);
    wood.addColorStop(0, "#2A180B");
    wood.addColorStop(0.26, "#6D4627");
    wood.addColorStop(0.4, "#8C5D37");
    wood.addColorStop(0.68, "#52321A");
    wood.addColorStop(0.9, "#26150A");
    wood.addColorStop(1, "#180C05");
    ctx.fillStyle = wood;
    ctx.fillRect(x, 62, 58, H - 124);
    ctx.strokeStyle = "#201207";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 62, 58, H - 124);

    // Center Brass Band & Top/Bottom Brass Finials
    const brass = ctx.createLinearGradient(x, 0, x + 58, 0);
    brass.addColorStop(0, "#6A4910");
    brass.addColorStop(0.32, "#F2DC92");
    brass.addColorStop(0.68, "#B7882B");
    brass.addColorStop(1, "#472E08");

    ctx.fillStyle = brass;
    ctx.fillRect(x, H / 2 - 58, 58, 116);

    const drawCap = (cy: number, dir: -1 | 1) => {
      const collarY = dir === -1 ? cy - 22 : cy;
      ctx.fillStyle = brass;
      ctx.fillRect(x - 5, collarY, 68, 22);
      ctx.strokeStyle = "#4A3108";
      ctx.lineWidth = 2;
      ctx.strokeRect(x - 5, collarY, 68, 22);

      ctx.beginPath();
      ctx.arc(x + 29, dir === -1 ? collarY - 12 : collarY + 34, 18, 0, Math.PI * 2);
      ctx.fillStyle = brass;
      ctx.fill();
      ctx.stroke();
    };
    drawCap(62, -1);
    drawCap(H - 62, 1);
  };
  drawVerticalWalnutRoller(18);
  drawVerticalWalnutRoller(W - 76);

  // ============================================================================
  // LEFT COLUMN (x = 136..626): ROYAL SEAL, SCRIBE CHRONICLE & MYSTERY CIPHER
  // ============================================================================
  const leftCx = 382;
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.textAlign = "center";

  // Museum Header
  ctx.fillStyle = "#724E11";
  ctx.font = "700 18px Georgia, serif";
  ctx.fillText(
    lang === "ar"
      ? "❖ المتحف المصري الكبير · الجيزة ❖"
      : "❖ GRAND EGYPTIAN MUSEUM · GIZA ❖",
    leftCx,
    134
  );

  // Visitor Name
  ctx.fillStyle = "#142C40";
  ctx.font = "700 58px Georgia, serif";
  ctx.fillText(displayName.toUpperCase(), leftCx, 204);

  // Winged Sun-Disk Cartouche
  const cartY = 228;
  const drawWing = (dir: 1 | -1) => {
    ctx.beginPath();
    ctx.moveTo(leftCx + dir * 102, cartY + 22);
    ctx.quadraticCurveTo(leftCx + dir * 172, cartY - 2, leftCx + dir * 224, cartY + 12);
    ctx.quadraticCurveTo(leftCx + dir * 165, cartY + 34, leftCx + dir * 102, cartY + 30);
    ctx.closePath();
    ctx.fillStyle = "#C29230";
    ctx.fill();
    ctx.strokeStyle = "#5C3D0E";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(leftCx + dir * 106, cartY + 32);
    ctx.quadraticCurveTo(leftCx + dir * 158, cartY + 33, leftCx + dir * 198, cartY + 41);
    ctx.quadraticCurveTo(leftCx + dir * 148, cartY + 43, leftCx + dir * 106, cartY + 39);
    ctx.closePath();
    ctx.fillStyle = "#17445E";
    ctx.fill();
  };
  drawWing(-1);
  drawWing(1);

  drawRoundedRectPath(ctx, leftCx - 104, cartY, 208, 52, 26);
  ctx.strokeStyle = "#724E11";
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.fillStyle = "#1E1409";
  ctx.font = "600 32px 'Segoe UI Historic', 'Noto Sans Egyptian Hieroglyphs', serif";
  ctx.fillText(userGlyphs.map((g) => g.glyph).join(" "), leftCx, cartY + 37);

  // Personalized Royal Headline & GEM Contributor Subtitle
  ctx.fillStyle = "#13425B";
  ctx.font = "700 20px Georgia, serif";
  const titleText = lang === "ar" ? wrappedCopy.royalHeadlineAr : wrappedCopy.royalHeadlineEn;
  ctx.fillText(titleText, leftCx, 318, 468);

  ctx.fillStyle = "#8B3219";
  ctx.font = "700 14px monospace";
  ctx.fillText(
    lang === "ar" ? wrappedCopy.contributionBadgeAr : wrappedCopy.contributionBadgeEn,
    leftCx,
    344,
    468
  );

  ctx.fillStyle = "#543A12";
  ctx.font = "600 13.5px system-ui, sans-serif";
  ctx.fillText(
    lang === "ar"
      ? `لقد ساهمت في تجربة المتحف المصري الكبير · ${signature.scrollCode}`
      : `You contributed to the GEM experience · ${signature.scrollCode}`,
    leftCx,
    368,
    468
  );

  // 2x2 Printed Personalized Scribe Chronicle Grid
  const gridX = 148;
  const gridY = 390;
  const gridW = 468;
  const gridH = 210;
  ctx.fillStyle = "rgba(23, 68, 94, 0.08)";
  ctx.fillRect(gridX, gridY, gridW, gridH);
  ctx.strokeStyle = "#724E11";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(gridX, gridY, gridW, gridH);
  ctx.beginPath();
  ctx.moveTo(gridX, gridY + gridH / 2);
  ctx.lineTo(gridX + gridW, gridY + gridH / 2);
  ctx.moveTo(gridX + gridW / 2, gridY);
  ctx.lineTo(gridX + gridW / 2, gridY + gridH);
  ctx.stroke();

  const stats = [
    {
      val: lang === "ar" ? `أفضل ${wrapped.walkTopPct}%` : `Top ${wrapped.walkTopPct}%`,
      sub: lang === "ar" ? wrappedCopy.statWalkLabelAr : wrappedCopy.statWalkLabelEn,
      color: "#142C40",
    },
    {
      val: `-${wrapped.queueSavedMin}m`,
      sub: lang === "ar" ? wrappedCopy.statMatchLabelAr : wrappedCopy.statMatchLabelEn,
      color: "#8B3219",
    },
    {
      val: `${state.stampedStationCodes.length} / 7`,
      sub: lang === "ar" ? wrappedCopy.statStationsLabelAr : wrappedCopy.statStationsLabelEn,
      color: "#142C40",
    },
    {
      val: `${selfiesCount > 0 ? "✓ " : ""}${primaryKing.name_en.replace(/^(King|Queen)\s+/i, "")}`,
      sub: lang === "ar" ? wrappedCopy.statKingLabelAr : wrappedCopy.statKingLabelEn,
      color: "#13425B",
    },
  ];
  stats.forEach((st, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cx = gridX + (col + 0.5) * (gridW / 2);
    const cy = gridY + row * (gridH / 2);
    ctx.fillStyle = st.color;
    ctx.font = "700 28px Georgia, serif";
    ctx.fillText(st.val, cx, cy + 48, gridW / 2 - 18);
    ctx.fillStyle = "#4C320D";
    ctx.font = "600 13.5px system-ui, sans-serif";
    ctx.fillText(st.sub, cx, cy + 80, gridW / 2 - 18);
  });

  // ONLY Completed Hands-On Stations (never show missed stations!)
  const stY = 616;
  const doneStations = PHYSICAL_STATIONS.filter((st) =>
    state.stampedStationCodes.includes(st.code)
  );
  if (doneStations.length > 0) {
    ctx.fillStyle = "#8B3219";
    ctx.font = "700 12.5px Georgia, serif";
    const stationLine = doneStations
      .map((st) => (lang === "ar" ? st.title_ar : st.title_en))
      .join("  ✦  ");
    ctx.fillText(stationLine, leftCx, stY + 14, gridW);
  }

  // Bottom-Left: Embedded King Selfie Polaroid + Kindred Cipher Plate
  const ciphY = 648;
  const ciphH = 294;
  ctx.fillStyle = "rgba(23, 68, 94, 0.10)";
  ctx.fillRect(gridX, ciphY, gridW, ciphH);
  ctx.strokeStyle = "#724E11";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(gridX, ciphY, gridW, ciphH);

  ctx.restore();

  // Draw crisp embedded King Selfie Polaroid (outside multiply so colors stay vivid!)
  const polX = gridX + 18;
  const polY = ciphY + 18;
  const polW = 166;
  const polH = 204;
  ctx.fillStyle = "#FFFDF6";
  ctx.fillRect(polX, polY, polW, polH);
  ctx.strokeStyle = "#8A6118";
  ctx.lineWidth = 2;
  ctx.strokeRect(polX, polY, polW, polH);
  if (selfieImg) {
    ctx.drawImage(selfieImg, polX + 8, polY + 8, polW - 16, 146);
  } else {
    ctx.fillStyle = "#F4EAD2";
    ctx.fillRect(polX + 8, polY + 8, polW - 16, 146);
    ctx.fillStyle = "#6B4A14";
    ctx.textAlign = "center";
    ctx.font = "700 13px Georgia, serif";
    ctx.fillText(primaryKing.name_en, polX + polW / 2, polY + 76, polW - 24);
    ctx.font = "600 11px system-ui, sans-serif";
    ctx.fillText("Selfie Slot · Visit #2", polX + polW / 2, polY + 98, polW - 24);
  }
  ctx.fillStyle = "#1E1409";
  ctx.textAlign = "center";
  ctx.font = "700 11.5px Georgia, serif";
  const selfieCaption = firstSelfieMember
    ? `✓ ${firstSelfieMember.name} × ${getAssignedKingById(firstSelfieMember.assignedKingId).name_en}`
    : `${displayName} · ${primaryKing.name_en}`;
  ctx.fillText(selfieCaption, polX + polW / 2, polY + 182, polW - 14);

  // Right side of bottom-left box: Kindred Cipher + Visit #2
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.textAlign = "center";
  const rightCiphCx = gridX + 332;
  ctx.fillStyle = "#8B3219";
  ctx.font = "700 13px Georgia, serif";
  ctx.fillText(
    lang === "ar" ? "شفرة الملك" : "KINDRED PHARAOH CIPHER",
    rightCiphCx,
    ciphY + 48,
    256
  );
  ctx.fillStyle = "#142C40";
  ctx.font = "600 32px 'Segoe UI Historic', 'Noto Sans Egyptian Hieroglyphs', serif";
  ctx.fillText(kindredGlyphs.map((g) => g.glyph).join(" "), rightCiphCx, ciphY + 108, 256);
  ctx.fillStyle = "#3F290C";
  ctx.font = "600 14px system-ui, sans-serif";
  ctx.fillText(
    lang === "ar"
      ? `${plan.unseenVisit2Zones.length} قاعات جديدة للزيارة الثانية`
      : `${plan.unseenVisit2Zones.length} Unseen Halls for Visit #2`,
    rightCiphCx,
    ciphY + 162,
    256
  );
  ctx.fillStyle = "#6B4A14";
  ctx.font = "500 12.5px monospace";
  ctx.fillText(`SESH (𓏞) · ${signature.scrollCode}`, rightCiphCx, ciphY + 258, 440);

  // Vertical Hand-Inked Column Divider Rule
  ctx.strokeStyle = "rgba(114, 78, 17, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(648, 114);
  ctx.lineTo(648, H - 114);
  ctx.moveTo(656, 114);
  ctx.lineTo(656, H - 114);
  ctx.stroke();

  // ============================================================================
  // RIGHT WIDE PANORAMA (x = 682..1796): HORIZONTAL WINDING PRINTED JOURNEY MAP
  // ============================================================================
  const mapLeft = 696;
  const mapRight = 1776;
  const mapMidX = (mapLeft + mapRight) / 2;
  const mapMidY = 556;

  ctx.fillStyle = "#3B260A";
  ctx.font = "700 25px Georgia, serif";
  ctx.fillText(
    lang === "ar"
      ? `✦ ${wrappedCopy.trailSectionTitleAr} ✦`
      : `✦ ${wrappedCopy.trailSectionTitleEn} ✦`,
    mapMidX - 24,
    144,
    1000
  );
  ctx.fillStyle = "#724E11";
  ctx.font = "600 17px system-ui, sans-serif";
  ctx.fillText(
    lang === "ar"
      ? "مسار موثّق بالترتيب الذي سرته اليوم — من البوابة حتى الختام"
      : "CHRONOLOGICAL ROUTE BROADSHEET — INKED IN THE EXACT ORDER YOU WALKED TODAY",
    mapMidX - 24,
    176
  );

  // Hand-Printed Scarab Compass Rose (Top-Right of Map)
  const compX = 1732;
  const compY = 156;
  ctx.beginPath();
  ctx.arc(compX, compY, 38, 0, Math.PI * 2);
  ctx.strokeStyle = "#724E11";
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const drawNeedle = (dx: number, dy: number, color: string) => {
    ctx.beginPath();
    ctx.moveTo(compX + dx * 42, compY + dy * 42);
    ctx.lineTo(compX - dy * 9, compY + dx * 9);
    ctx.lineTo(compX + dy * 9, compY - dx * 9);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  drawNeedle(0, -1, "#8B3219");
  drawNeedle(0, 1, "#17445E");
  drawNeedle(-1, 0, "#C29230");
  drawNeedle(1, 0, "#C29230");
  ctx.beginPath();
  ctx.arc(compX, compY, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#17445E";
  ctx.fill();

  // Horizontal Watercolor Nile Stream Flowing Left -> Right Across the Map
  ctx.beginPath();
  ctx.moveTo(mapLeft - 10, mapMidY + 18);
  ctx.bezierCurveTo(
    mapLeft + 260,
    mapMidY - 120,
    mapMidX - 60,
    mapMidY + 140,
    mapMidX + 180,
    mapMidY - 40
  );
  ctx.bezierCurveTo(
    mapRight - 220,
    mapMidY - 150,
    mapRight - 80,
    mapMidY + 80,
    mapRight + 10,
    mapMidY - 10
  );
  ctx.strokeStyle = "rgba(40, 132, 148, 0.24)";
  ctx.lineWidth = 46;
  ctx.lineCap = "round";
  ctx.stroke();
  ctx.restore();

  // Compute Horizontal Winding Pin Positions (Left -> Right alternating Upper / Lower)
  const count = Math.max(1, stops.length);
  const colStep = count > 1 ? (mapRight - mapLeft - 140) / (count - 1) : 0;
  const pinPts = stops.map((_, idx) => {
    const isTop = idx % 2 === 0;
    return {
      x: count === 1 ? mapMidX : mapLeft + 70 + idx * colStep,
      y: isTop ? mapMidY - 24 : mapMidY + 24,
      isTop,
    };
  });

  // Draw Horizontal Dashed Inked Footpath Connecting Every Stop
  if (pinPts.length >= 2) {
    ctx.save();
    ctx.globalCompositeOperation = "multiply";
    ctx.beginPath();
    ctx.moveTo(pinPts[0].x, pinPts[0].y);
    for (let i = 1; i < pinPts.length; i++) {
      const p0 = pinPts[i - 1];
      const p1 = pinPts[i];
      const midX = (p0.x + p1.x) / 2;
      const swingY = i % 2 === 1 ? mapMidY - 82 : mapMidY + 82;
      ctx.bezierCurveTo(midX - 30, swingY, midX + 30, swingY, p1.x, p1.y);
    }
    ctx.strokeStyle = "rgba(125, 86, 20, 0.22)";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.setLineDash([11, 10]);
    ctx.strokeStyle = "#6B450C";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Draw Crisp Lithograph-Printed Destination Plates Above & Below the Winding Path
  stops.forEach((stop, idx) => {
    const node = nodeLookup.get(stop.zoneId);
    const label = lang === "ar" ? node?.label_ar ?? stop.zoneId : node?.label_en ?? stop.zoneId;
    const liked = state.sentimentByZone[stop.zoneId] === "liked";
    const pt = pinPts[idx];
    const img = stopImages[idx];

    const cardW = 248;
    const cardH = 226;
    const cardX = Math.max(mapLeft - 14, Math.min(mapRight - cardW + 14, pt.x - cardW / 2));
    const cardY = pt.isTop ? pt.y - cardH - 58 : pt.y + 52;

    // Fine connector ink line from pin to plate
    ctx.save();
    ctx.strokeStyle = "#7D5614";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.isTop ? pt.y - 26 : pt.y + 22);
    ctx.lineTo(pt.x, pt.isTop ? cardY + cardH : cardY);
    ctx.stroke();
    ctx.restore();

    // Printed Cream Archival Plate (Flat physical paper plate, subtle ink frame — NO digital drop shadow!)
    drawRoundedRectPath(ctx, cardX, cardY, cardW, cardH, 6);
    ctx.fillStyle = "#FCF7E8";
    ctx.fill();
    ctx.strokeStyle = "#8C6214";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.strokeStyle = "rgba(140, 98, 20, 0.42)";
    ctx.lineWidth = 1;
    ctx.strokeRect(cardX + 5, cardY + 5, cardW - 10, cardH - 10);

    // Crisp Full-Color Lithograph-Warmed Destination Photo
    const pX = cardX + 12;
    const pY = cardY + 12;
    const pW = cardW - 24;
    const pH = 148;

    ctx.save();
    ctx.beginPath();
    ctx.rect(pX, pY, pW, pH);
    ctx.clip();
    if (img) {
      const imgAspect = img.width / Math.max(1, img.height);
      const boxAspect = pW / pH;
      let sx = 0;
      let sy = 0;
      let sw = img.width;
      let sh = img.height;
      if (imgAspect > boxAspect) {
        sw = img.height * boxAspect;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxAspect;
        sy = (img.height - sh) / 2;
      }
      ctx.filter = "sepia(14%) contrast(104%) saturate(94%)";
      ctx.drawImage(img, sx, sy, sw, sh, pX, pY, pW, pH);
      ctx.filter = "none";
    }
    ctx.restore();

    // Hairline ink border around printed photo plate
    ctx.strokeStyle = "rgba(92, 61, 14, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(pX, pY, pW, pH);

    // Crisp Serif Printed Caption Below Photo (never orphans a lone ★ on line 2)
    ctx.textAlign = "center";
    ctx.fillStyle = "#1E1409";
    ctx.font = "700 15.5px Georgia, serif";
    const starSuffix = liked ? " ★" : "";
    const fullText = `${idx + 1}. ${label}${starSuffix}`;
    const maxCaptionW = cardW - 22;
    if (ctx.measureText(fullText).width <= maxCaptionW) {
      ctx.fillText(fullText, cardX + cardW / 2, cardY + 195);
    } else {
      const words = `${idx + 1}. ${label}`.split(" ");
      let line1 = "";
      let i = 0;
      while (i < words.length) {
        const candidate = line1 ? `${line1} ${words[i]}` : words[i];
        if (ctx.measureText(candidate).width <= maxCaptionW && i < words.length - 1) {
          line1 = candidate;
          i++;
        } else {
          break;
        }
      }
      if (!line1) {
        line1 = words[0];
        i = 1;
      }
      const line2 = `${words.slice(i).join(" ")}${starSuffix}`;
      ctx.fillText(line1, cardX + cardW / 2, cardY + 185, maxCaptionW);
      ctx.fillText(line2, cardX + cardW / 2, cardY + 207, maxCaptionW);
    }

    // Hand-Inked Numbered Pin along the Horizontal Path
    ctx.save();
    ctx.translate(pt.x, pt.y);
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fillStyle = "#D6A845";
    ctx.fill();
    ctx.strokeStyle = "#4A2F0A";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#142C40";
    ctx.fill();

    ctx.fillStyle = "#FFFDF6";
    ctx.font = "700 16px monospace";
    ctx.fillText(String(idx + 1), 0, 6);
    ctx.restore();
  });

  // Subtle Printed Footer Colophon across Bottom-Right
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.textAlign = "center";
  ctx.fillStyle = "#6B4A14";
  ctx.font = "600 15px Georgia, serif";
  ctx.fillText(
    lang === "ar"
      ? "طُبعت هذه البردية الفريدة لك عند بوابة 2 · المتحف المصري الكبير · سِش (𓏞)"
      : "HAND-PRESSED EL-QARAMOUS PAPYRUS PRINT EDITION · COLLECT AT GEM GATE 2 · SESH (𓏞) & BARDY",
    mapMidX,
    H - 102
  );
  ctx.restore();

  const filename = `BARDY-Wide-Print-${signature.scrollCode}.png`;
  if (typeof canvas.toBlob === "function") {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = filename;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, "image/png");
  } else {
    const link = document.createElement("a");
    link.download = filename;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }
}
