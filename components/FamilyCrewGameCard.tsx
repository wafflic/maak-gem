"use client";

import { useRef, useState } from "react";
import {
  ASSIGNED_GEM_KINGS,
  CREW_COLORS,
  getAssignedKingById,
  pickAssignedKingsForRoute,
} from "../lib/assignedKings";
import { transliterateToCartouche } from "../lib/hieroglyphs";
import { getZoneChallenge } from "../lib/zoneChallenges";
import { getZonePhoto } from "../lib/zonePhotos";
import { allNavNodes } from "../lib/router";
import type { CrewMemberState, CrewZoneRoundResult } from "../lib/scrollStore";

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));

async function resizeSelfieFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 320;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => resolve(String(reader.result));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

async function generateDemoSelfiePolaroid(
  zoneId: string,
  memberName: string,
  kingName: string
): Promise<string> {
  const w = 320;
  const h = 320;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const photoSrc = getZonePhoto(zoneId).src;
  const img = await new Promise<HTMLImageElement | null>((resolve) => {
    const el = new Image();
    el.crossOrigin = "anonymous";
    el.onload = () => resolve(el);
    el.onerror = () => resolve(null);
    el.src = photoSrc;
  });

  // Polaroid warm archival background
  ctx.fillStyle = "#FFFDF6";
  ctx.fillRect(0, 0, w, h);

  // Photo frame
  const pad = 16;
  const photoH = 236;
  if (img) {
    const aspect = img.width / Math.max(1, img.height);
    const boxAspect = (w - pad * 2) / photoH;
    let sx = 0;
    let sy = 0;
    let sw = img.width;
    let sh = img.height;
    if (aspect > boxAspect) {
      sw = img.height * boxAspect;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / boxAspect;
      sy = (img.height - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, pad, pad, w - pad * 2, photoH);
  } else {
    ctx.fillStyle = "#17445E";
    ctx.fillRect(pad, pad, w - pad * 2, photoH);
  }

  // Subtle gold corner seal + selfie badge
  ctx.fillStyle = "rgba(18, 16, 13, 0.72)";
  ctx.fillRect(pad + 8, pad + 8, 152, 24);
  ctx.fillStyle = "#F5D782";
  ctx.font = "700 11px monospace";
  ctx.fillText("✦ ROYAL SELFIE VERIFIED", pad + 16, pad + 24);

  // Polaroid caption strip
  ctx.fillStyle = "#1E1409";
  ctx.font = "700 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(`${memberName} × ${kingName}`, w / 2, 282, w - 24);

  ctx.fillStyle = "#6B4A14";
  ctx.font = "600 11px monospace";
  ctx.fillText(`GEM ${zoneId} · LOCAL DEMO SNAP`, w / 2, 303);

  return canvas.toDataURL("image/jpeg", 0.82);
}

export interface FamilyCrewGameCardProps {
  currentZoneId: string;
  routeZoneIds: string[];
  crewAlias: string;
  crewMembers: CrewMemberState[];
  crewScoreTotal: number;
  roundResult: CrewZoneRoundResult | undefined;
  hasAnyScore: boolean;
  onSetCrewMembers: (members: CrewMemberState[]) => void;
  onRecordKingSelfie: (memberId: string, zoneId: string, dataUrl: string) => void;
  onRecordCrewRound: (zoneId: string, picksByMemberId: Record<string, number>) => void;
  t: (en: string, ar: string) => string;
}

export function FamilyCrewGameCard({
  currentZoneId,
  routeZoneIds,
  crewAlias,
  crewMembers,
  crewScoreTotal,
  roundResult,
  hasAnyScore,
  onSetCrewMembers,
  onRecordKingSelfie,
  onRecordCrewRound,
  t,
}: FamilyCrewGameCardProps) {
  const [activeMemberId, setActiveMemberId] = useState<string>(
    crewMembers[0]?.id ?? "crew-1"
  );
  const [editingCrew, setEditingCrew] = useState(false);
  const [selfieFeedback, setSelfieFeedback] = useState<{
    tone: "ok" | "clue" | "no_photo";
    text: string;
  } | null>(null);
  const [capturingDemo, setCapturingDemo] = useState(false);
  const [draftPicks, setDraftPicks] = useState<Record<string, number>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const safeActiveMember =
    crewMembers.find((m) => m.id === activeMemberId) ?? crewMembers[0];
  const activeKing = getAssignedKingById(safeActiveMember?.assignedKingId ?? "khufu");
  const activeGlyphs = transliterateToCartouche(activeKing.cartoucheLetters)
    .map((g) => g.glyph)
    .join(" ");

  const challenge = getZoneChallenge(currentZoneId);
  const effectivePicks = roundResult?.picksByMemberId ?? draftPicks;

  const estimatedRank = Math.max(12, Math.round(1420 * (1 - crewScoreTotal / 1080)));
  const topPct = Math.max(1, Math.round((estimatedRank / 1420) * 100));

  const isZ08NoPhoto = currentZoneId === "Z08";
  const kingMatchesHere = activeKing.validZoneIds.includes(currentZoneId);

  const handleAddMember = () => {
    if (crewMembers.length >= 4) return;
    const usedKingIds = new Set(crewMembers.map((m) => m.assignedKingId));
    const pool = pickAssignedKingsForRoute(routeZoneIds, 4);
    const nextKing =
      pool.find((k) => !usedKingIds.has(k.id)) ??
      ASSIGNED_GEM_KINGS.find((k) => !usedKingIds.has(k.id)) ??
      ASSIGNED_GEM_KINGS[0];
    const idx = crewMembers.length;
    onSetCrewMembers([
      ...crewMembers,
      {
        id: `crew-${Date.now()}`,
        name: `Player ${idx + 1}`,
        color: CREW_COLORS[idx % CREW_COLORS.length],
        assignedKingId: nextKing.id,
        selfieZoneId: null,
        selfieDataUrl: null,
        verifiedAtMs: null,
      },
    ]);
  };

  const handleRemoveMember = (id: string) => {
    if (crewMembers.length <= 1) return;
    const next = crewMembers.filter((m) => m.id !== id);
    onSetCrewMembers(next);
    if (activeMemberId === id && next[0]) {
      setActiveMemberId(next[0].id);
    }
  };

  const handleUpdateMember = (id: string, patch: Partial<CrewMemberState>) => {
    onSetCrewMembers(
      crewMembers.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  };

  const handleFoundKingClick = () => {
    if (!safeActiveMember) return;
    if (isZ08NoPhoto) {
      setSelfieFeedback({
        tone: "no_photo",
        text: t(
          "No Photos in Tutankhamun Galleries (FAQ-006). Your assigned King is in a 100% photo-permitted hall — use the Flash-Free Cradle (S4) here instead!",
          "ممنوع التصوير في قاعات توت عنخ آمون (FAQ-006). ملكك المعيّن موجود في قاعة يُسمح فيها بالتصوير — استخدم حاضنة الحماية (S4) هنا!"
        ),
      });
      return;
    }
    if (!kingMatchesHere) {
      setSelfieFeedback({
        tone: "clue",
        text: t(
          `${activeKing.name_en} isn't in this hall — ${activeKing.clue_en}`,
          `${activeKing.name_ar} ليس في هذه القاعة — ${activeKing.clue_ar}`
        ),
      });
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !safeActiveMember) return;
    const dataUrl = await resizeSelfieFileToDataUrl(file);
    onRecordKingSelfie(safeActiveMember.id, currentZoneId, dataUrl);
    setSelfieFeedback({
      tone: "ok",
      text: t(
        `✓ ${safeActiveMember.name} × ${activeKing.name_en} verified! +300 Crew pts & added to My GEM Wrapped (stored locally in browser only).`,
        `✓ تم توثيق سيلفي ${safeActiveMember.name} مع ${activeKing.name_ar}! +300 نقطة وأُضيف إلى برديتك (محفوظ محلياً فقط).`
      ),
    });
  };

  const handleDemoSelfie = async () => {
    if (!safeActiveMember || capturingDemo) return;
    if (isZ08NoPhoto) {
      setSelfieFeedback({
        tone: "no_photo",
        text: t(
          "No Photos in Tutankhamun Galleries (FAQ-006). Head to your King's photo-permitted hall to snap your selfie!",
          "ممنوع التصوير في قاعات توت عنخ آمون (FAQ-006). توجّه إلى قاعة ملكك المسموح فيها بالتصوير!"
        ),
      });
      return;
    }
    if (!kingMatchesHere) {
      setSelfieFeedback({
        tone: "clue",
        text: t(
          `${activeKing.name_en} isn't here yet — ${activeKing.clue_en}`,
          `${activeKing.name_ar} ليس هنا بعد — ${activeKing.clue_ar}`
        ),
      });
      return;
    }
    setCapturingDemo(true);
    try {
      const dataUrl = await generateDemoSelfiePolaroid(
        currentZoneId,
        safeActiveMember.name,
        activeKing.name_en
      );
      onRecordKingSelfie(safeActiveMember.id, currentZoneId, dataUrl);
      setSelfieFeedback({
        tone: "ok",
        text: t(
          `✓ Demo Selfie snapped with ${activeKing.name_en}! +300 Crew pts & embedded onto your BARDY Wrapped.`,
          `✓ تم التقاط السيلفي التجريبي مع ${activeKing.name_ar}! +300 نقطة وأُضيف إلى بردية BARDY.`
        ),
      });
    } finally {
      setCapturingDemo(false);
    }
  };

  const handlePickOption = (accuracy: number) => {
    if (!safeActiveMember) return;
    const next = { ...effectivePicks, [safeActiveMember.id]: accuracy };
    setDraftPicks(next);
    onRecordCrewRound(currentZoneId, next);
  };

  const winnerMember = roundResult?.winnerMemberId
    ? crewMembers.find((m) => m.id === roundResult.winnerMemberId)
    : null;

  return (
    <div className="rounded-2xl bg-alabaster/90 border border-black/10 p-4 sm:p-5 space-y-4">
      {/* Header: Crew Score + Daily Rank */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-0.5">
          <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-teal">
            ✦ {t("Find Your Assigned King & Family Challenge ·", "ابحث عن ملكك المعيّن وتحدي العائلة ·")} {crewAlias}
          </p>
          <h2 className="font-editorial text-base sm:text-lg font-bold text-obsidian">
            {t("Real GEM Monarch Hunt + Closer Guess", "مطاردة ملوك المتحف + التحدي التفاعلي")}
          </h2>
        </div>

        <div className="text-end shrink-0">
          {hasAnyScore ? (
            <>
              <p className="font-mono text-sm font-bold text-obsidian tabular-nums">
                {crewScoreTotal} / 1,000 pts
              </p>
              <p className="text-[10px] text-stone tabular-nums">
                {t(
                  `#${estimatedRank} of 1,420 Crews Today · Top ${topPct}% [Simulated Daily Benchmark]`,
                  `المركز #${estimatedRank} من 1,420 مجموعة اليوم · أفضل ${topPct}% [محاكاة يومية]`
                )}
              </p>
            </>
          ) : (
            <>
              <p className="font-mono text-sm font-bold text-stone tabular-nums">
                0 / 1,000 pts
              </p>
              <p className="text-[10px] text-stone">
                {t("Find your King or guess to score", "ابحث عن ملكك أو خمّن لحساب النقاط")}
              </p>
            </>
          )}
        </div>
      </div>

      {/* Crew Selector Pills (1–4 Players) */}
      <div className="flex flex-wrap items-center gap-2">
        {crewMembers.map((m) => {
          const isSelected = m.id === safeActiveMember?.id;
          const k = getAssignedKingById(m.assignedKingId);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setActiveMemberId(m.id);
                setSelfieFeedback(null);
              }}
              className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold border flex items-center gap-2 cursor-pointer transition-colors ${
                isSelected
                  ? "bg-obsidian text-white border-obsidian"
                  : "bg-white text-obsidian border-black/12 hover:border-obsidian"
              }`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: m.color }}
              />
              <span>{m.name}</span>
              <span className="text-[10px] opacity-80">
                {m.selfieZoneId ? "✓ 📸" : `· ${t(k.name_en.replace(/^(King|Queen)\s+/i, ""), k.name_ar.replace(/^(الملك|الملكة)\s+/, ""))}`}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setEditingCrew((v) => !v)}
          className="min-h-[40px] px-3 rounded-full text-[11px] font-semibold bg-white border border-black/12 text-teal hover:border-teal cursor-pointer"
        >
          {editingCrew ? t("Done Editing", "تم") : t("✎ Edit Crew / Kings", "✎ تعديل الفريق والملوك")}
        </button>
      </div>

      {/* Editable Crew Panel (1–4 Players + Pick Any of the 10 Real GEM Monarchs) */}
      {editingCrew && (
        <div className="rounded-xl bg-white border border-black/10 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-obsidian">
              {t("Crew Members (1–4) & Assigned Real GEM Monarchs", "أعضاء الفريق (1–4) والملوك الحقيقيون داخل المتحف")}
            </p>
            {crewMembers.length < 4 && (
              <button
                type="button"
                onClick={handleAddMember}
                className="min-h-[34px] px-3 rounded-full bg-teal text-white text-[11px] font-bold cursor-pointer"
              >
                + {t("Add Player", "إضافة لاعب")}
              </button>
            )}
          </div>
          <div className="space-y-2">
            {crewMembers.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: m.color }}
                />
                <input
                  type="text"
                  maxLength={14}
                  value={m.name}
                  onChange={(e) => handleUpdateMember(m.id, { name: e.target.value })}
                  aria-label={t("Player name", "اسم اللاعب")}
                  className="min-h-[38px] w-32 rounded-lg border border-black/15 px-2.5 text-xs font-semibold text-obsidian"
                />
                <select
                  value={m.assignedKingId}
                  onChange={(e) =>
                    handleUpdateMember(m.id, {
                      assignedKingId: e.target.value,
                      selfieZoneId: null,
                      selfieDataUrl: null,
                    })
                  }
                  aria-label={t("Assigned GEM King", "الملك المعيّن")}
                  className="min-h-[38px] flex-1 min-w-[180px] rounded-lg border border-black/15 px-2.5 text-xs text-obsidian bg-alabaster"
                >
                  {ASSIGNED_GEM_KINGS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {t(k.name_en, k.name_ar)} ({k.validZoneIds.join("/")})
                      {k.isNiche ? " · Niche GEM Ruler" : ""}
                    </option>
                  ))}
                </select>
                {crewMembers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(m.id)}
                    className="min-h-[38px] px-2.5 rounded-lg border border-black/12 text-xs text-stone hover:text-terracotta cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Player's Assigned Real King Royal Mission Banner */}
      {safeActiveMember && (
        <div className="rounded-xl bg-white border border-gold/45 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 flex-1 min-w-[200px]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-gold-text">
                  {t(
                    `${safeActiveMember.name}'s Assigned King`,
                    `الملك المعيّن لـ ${safeActiveMember.name}`
                  )}
                </span>
                {activeKing.isNiche && (
                  <span className="px-2 py-0.5 rounded-full bg-teal/12 text-teal text-[10px] font-bold">
                    {t("Niche GEM Ruler", "ملك مميز داخل المتحف")}
                  </span>
                )}
                {kingMatchesHere && !isZ08NoPhoto && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-800 text-[10px] font-bold">
                    ● {t("In This Hall Now!", "في هذه القاعة الآن!")}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-baseline gap-2">
                <p className="font-editorial text-lg font-bold text-obsidian">
                  {t(activeKing.name_en, activeKing.name_ar)}
                </p>
                <span dir="ltr" className="text-base tracking-[0.18em] text-gold-text">
                  {activeGlyphs}
                </span>
              </div>

              <p className="text-xs text-stone leading-relaxed">
                {t(activeKing.monument_en, activeKing.monument_ar)} ·{" "}
                <span className="font-mono text-[10px] text-teal">
                  {activeKing.validZoneIds
                    .map((zid) => {
                      const n = nodeMap.get(zid);
                      return n ? `${t(n.label_en, n.label_ar)} (${zid})` : zid;
                    })
                    .join(" / ")}
                </span>
              </p>
              <p className="text-xs text-obsidian/85 leading-relaxed">
                {t(activeKing.clue_en, activeKing.clue_ar)}
              </p>
            </div>

            {safeActiveMember.selfieDataUrl && (
              <div className="w-20 shrink-0 rounded-lg border border-gold bg-papyrus p-1 shadow-xs text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeActiveMember.selfieDataUrl}
                  alt={`${safeActiveMember.name} selfie with ${activeKing.name_en}`}
                  className="w-full h-16 object-cover rounded-sm"
                />
                <p className="text-[9px] font-mono font-bold text-teal mt-1">✓ +300</p>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={handleFileChange}
            className="hidden"
          />

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleFoundKingClick}
              className="min-h-[44px] px-5 rounded-full bg-obsidian text-gold-bright hover:bg-teal hover:text-white text-xs font-bold cursor-pointer transition-colors"
            >
              📸{" "}
              {safeActiveMember.selfieZoneId
                ? t("Retake King Selfie", "إعادة التقاط السيلفي")
                : t("I Found My King — Take Selfie!", "وجدت ملكي — التقط سيلفي!")}
            </button>

            <button
              type="button"
              disabled={capturingDemo}
              onClick={handleDemoSelfie}
              className="text-xs font-semibold text-teal underline underline-offset-4 hover:text-obsidian cursor-pointer disabled:opacity-60"
            >
              {capturingDemo
                ? t("Snapping preview…", "جاري الالتقاط…")
                : t("On a laptop? Try instant preview snap", "على الكمبيوتر؟ جرّب سيلفي تجريبي")}
            </button>
          </div>

          {selfieFeedback && (
            <p
              role="status"
              className={`animate-fade-soft text-xs font-medium rounded-lg px-3 py-2 ${
                selfieFeedback.tone === "ok"
                  ? "bg-teal/10 text-teal"
                  : selfieFeedback.tone === "no_photo"
                  ? "bg-terracotta/12 text-terracotta"
                  : "bg-gold/18 text-obsidian"
              }`}
            >
              {selfieFeedback.text}
            </p>
          )}
        </div>
      )}

      {/* Concrete Hall Round: Closer Guess (Multi-Player Color-Coded Picks) */}
      <div className="space-y-2.5 pt-1 border-t border-black/8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold text-obsidian">
            {t("Closer Guess Round:", "جولة التخمين الدقيق:")}{" "}
            <span className="font-normal text-obsidian/90">
              {t(challenge.questionEn, challenge.questionAr)}
            </span>
          </p>
          {safeActiveMember && (
            <span className="text-[10px] font-mono text-stone">
              {t(`Picking as ${safeActiveMember.name}`, `تختار باسم ${safeActiveMember.name}`)}
            </span>
          )}
        </div>

        <div className="grid sm:grid-cols-3 gap-2">
          {challenge.options.map((opt) => {
            const pickedBy = crewMembers.filter(
              (m) => effectivePicks[m.id] === opt.accuracy
            );
            const activePicked =
              safeActiveMember && effectivePicks[safeActiveMember.id] === opt.accuracy;
            return (
              <button
                key={`${currentZoneId}-${opt.labelEn}`}
                type="button"
                onClick={() => handlePickOption(opt.accuracy)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold border text-start cursor-pointer flex flex-col justify-between gap-1 ${
                  activePicked
                    ? opt.accuracy === 100
                      ? "bg-teal text-white border-teal"
                      : "bg-gold/25 text-obsidian border-gold"
                    : "bg-white text-obsidian border-black/12 hover:border-obsidian"
                }`}
              >
                <span>{t(opt.labelEn, opt.labelAr)}</span>
                {pickedBy.length > 0 && (
                  <span className="flex flex-wrap gap-1">
                    {pickedBy.map((pm) => (
                      <span
                        key={pm.id}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-white/90 text-obsidian border border-black/10"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: pm.color }}
                        />
                        {pm.name}
                      </span>
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {roundResult && (
          <p className="animate-fade-soft text-xs text-teal font-medium leading-relaxed">
            {winnerMember
              ? t(
                  `🏆 Round Leader: ${winnerMember.name} (${roundResult.bestAccuracyPct}% accuracy)! `,
                  `🏆 متصدر الجولة: ${winnerMember.name} (دقة ${roundResult.bestAccuracyPct}%)! `
                )
              : ""}
            {t(challenge.revealEn, challenge.revealAr)}{" "}
            <span className="font-mono text-[10px] text-stone">[{challenge.sourceRef}]</span>
          </p>
        )}
      </div>
    </div>
  );
}
