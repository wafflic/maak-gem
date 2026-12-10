"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { allNavNodes } from "../../lib/router";
import { useLang } from "../../lib/i18n";
import {
  downloadWrappedPapyrusPng,
  useBardySession,
} from "../../lib/scrollStore";
import { getZonePhoto } from "../../lib/zonePhotos";
import {
  GARDINER_MAP,
  matchKindredPharaoh,
  transliterateToCartouche,
} from "../../lib/hieroglyphs";
import { buildWrappedScrollStats } from "../../lib/artifactMatchingEngine";
import { SCENIC_ZONE_META, VIBE_STAMPS } from "../../lib/scenicProfiles";
import { PHYSICAL_STATIONS } from "../../lib/physicalStations";
import { buildPersonalizedWrappedCopy, getAssignedKingById } from "../../lib/assignedKings";
import { GlowingBardyPapyrus } from "../../components/GlowingBardyPapyrus";
import { LiveMathDrawer } from "../../components/LiveMathDrawer";
import { TransitGuideCard } from "../../components/TransitGuideCard";
import { EgyptNextDestinationsCard } from "../../components/EgyptNextDestinationsCard";
import { AiVoiceNarrator } from "../../components/AiVoiceNarrator";

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));

export default function MyBardyPage() {
  const router = useRouter();
  const { lang, t } = useLang();
  const { state, plan, artifactMatch, signature, crewScore, setVisitorName, startVisit2 } =
    useBardySession();

  const [scrollUnrolled, setScrollUnrolled] = useState(true);
  const [showRosetta, setShowRosetta] = useState(false);
  const [decodeGuess, setDecodeGuess] = useState("");
  const [cipherSolved, setCipherSolved] = useState(false);
  const [decodeError, setDecodeError] = useState(false);
  const [orderedPrinted, setOrderedPrinted] = useState(false);
  const [reservedMerch, setReservedMerch] = useState<Record<string, boolean>>({});
  const [downloadingPng, setDownloadingPng] = useState(false);

  const wrappedStats = useMemo(
    () => buildWrappedScrollStats(plan, state.sentimentByZone, state.activePivot),
    [plan, state.sentimentByZone, state.activePivot]
  );

  const curatedStops = useMemo(() => {
    const filtered = plan.stops.filter((s) => state.sentimentByZone[s.zoneId] !== "disliked");
    return filtered.length > 0 ? filtered : plan.stops;
  }, [plan.stops, state.sentimentByZone]);

  const primaryKing = getAssignedKingById(
    state.crewMembers[0]?.assignedKingId ?? "khufu"
  );
  const topStopNode = curatedStops[0] ? nodeMap.get(curatedStops[0].zoneId) : undefined;
  const selfiesCount = state.crewMembers.filter((m) => m.selfieZoneId !== null).length;
  const wrappedCopy = useMemo(
    () =>
      buildPersonalizedWrappedCopy({
        visitorName: state.visitorName,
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
        estKm: String(wrappedStats.estKm),
        selfiesCount,
      }),
    [
      state.visitorName,
      state.nationality,
      state.career,
      state.hobby,
      state.input.groupChip,
      state.input.accessibilityFlags.stepFree,
      state.crewMembers,
      primaryKing,
      topStopNode,
      state.stampedStationCodes.length,
      wrappedStats.estKm,
      selfiesCount,
    ]
  );

  const kindred = useMemo(
    () =>
      matchKindredPharaoh(
        plan.classification.primary.id,
        curatedStops.map((s) => s.zoneId),
        {
          nationality: state.nationality,
          career: state.career,
          hobby: state.hobby,
          groupChip: state.input.groupChip,
          stepFree: state.input.accessibilityFlags.stepFree,
          lowSensory: state.input.accessibilityFlags.lowSensory,
          isVisit2: state.input.isVisit2,
          topArtifactZoneId: artifactMatch.ranked[0]?.artifact.zoneId,
        }
      ),
    [
      plan.classification.primary.id,
      curatedStops,
      state.nationality,
      state.career,
      state.hobby,
      state.input.groupChip,
      state.input.accessibilityFlags.stepFree,
      state.input.accessibilityFlags.lowSensory,
      state.input.isVisit2,
      artifactMatch.ranked,
    ]
  );

  const rosettaEntries = useMemo(() => {
    const needed = Array.from(new Set([...kindred.cipherLetters.split(""), "N", "L", "B"])).sort();
    return needed.map((letter) => ({
      letter,
      ...(GARDINER_MAP[letter] ?? GARDINER_MAP.A),
    }));
  }, [kindred.cipherLetters]);

  const handleCheckCipher = () => {
    const normalized = decodeGuess.trim().toUpperCase().replace(/[^A-Z]/g, "");
    if (
      normalized === kindred.answer ||
      normalized.includes(kindred.answer) ||
      (kindred.answer === "TUT" && normalized.includes("TUTANKHAMUN"))
    ) {
      setCipherSolved(true);
      setDecodeError(false);
    } else {
      setDecodeError(true);
    }
  };

  const handleDownloadPng = async () => {
    if (downloadingPng) return;
    setDownloadingPng(true);
    try {
      await downloadWrappedPapyrusPng(plan, state, signature, lang, state.visitorName);
    } finally {
      setDownloadingPng(false);
    }
  };

  const handlePrintPocketCard = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const visitorGlyphs = useMemo(
    () =>
      transliterateToCartouche(state.visitorName || "TRAVELER")
        .map((g) => g.glyph)
        .join(" "),
    [state.visitorName]
  );
  const cipherGlyphs = useMemo(
    () =>
      transliterateToCartouche(kindred.cipherLetters)
        .map((g) => g.glyph)
        .join(" "),
    [kindred.cipherLetters]
  );
  const vibeMap = useMemo(
    () => new Map(VIBE_STAMPS.map((v) => [v.id, v])),
    []
  );

  return (
    <div className="space-y-14">
      {/* 1. BEAUTIFUL, ENGAGING DIGITAL GALLERY OF THE AREAS YOU VISITED */}
      <section className="space-y-6 no-print">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-obsidian">
              {t("Where You Walked Today", "الأماكن التي زرتها اليوم")}
            </h1>
            <p className="text-sm text-stone">
              {t(
                "Your personal photo trail across the Grand Egyptian Museum.",
                "رحلتك المصوّرة عبر قاعات المتحف المصري الكبير."
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-stone tabular-nums">
            <span className="font-semibold text-teal">
              {plan.stops.length} {t("areas", "قاعات")}
            </span>
            <span>·</span>
            <span>{plan.totalWalkMin + plan.totalDwellMin}m</span>
          </div>
        </div>

        {/* Engaging Winding Visual Photo Trail */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {plan.stops.map((stop, idx) => {
            const node = nodeMap.get(stop.zoneId);
            const photo = getZonePhoto(stop.zoneId);
            const sentiment = state.sentimentByZone[stop.zoneId];
            return (
              <div
                key={stop.zoneId}
                className={`gallery-sheet rounded-2xl overflow-hidden transition-all ${
                  sentiment === "liked"
                    ? "ring-2 ring-gold"
                    : sentiment === "disliked"
                    ? "opacity-55"
                    : ""
                }`}
              >
                <div className="relative h-44 w-full bg-obsidian overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={t(photo.alt_en, photo.alt_ar)}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-transparent" />
                  <span className="absolute top-3 start-3 w-7 h-7 rounded-full bg-obsidian/85 text-gold-bright font-mono text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  {sentiment === "liked" && (
                    <span className="absolute top-3 end-3 px-2.5 py-1 rounded-full bg-gold-bright text-obsidian text-[11px] font-bold">
                      ♥ {t("Loved", "أعجبني")}
                    </span>
                  )}
                  <div className="absolute bottom-3 inset-x-4 text-white">
                    <p className="font-editorial font-bold text-base leading-tight">
                      {node ? t(node.label_en, node.label_ar) : stop.zoneId}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. THE AUTHENTIC HANDMADE BARDY PAPYRUS SCROLL (REAL DIMENSIONS & ANCIENT AESTHETIC) */}
      <section className="space-y-6 pt-8 border-t border-black/8 no-print">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="font-editorial text-3xl sm:text-4xl font-bold text-obsidian">
            {t("Your Authentic BARDY Papyrus", "برديتك الملكية الأصلية")}
          </h2>
          <p className="text-sm text-stone">
            {t(
              "Hand-inked royal aesthetic over genuine El-Qaramous papyrus proportions—with your Royal Cartouche, Wrapped stats & hidden Kindred Pharaoh cipher.",
              "بتصميم وأبعاد ورق البردي المصري الأصلي—مع خرطوشك الملكي، ملخص رحلتك ولغز الملك."
            )}
          </p>

          {/* Clean Name Input Sitting Outside the Papyrus */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5 no-print">
            <label htmlFor="cartouche-name" className="text-xs font-medium text-stone">
              {t("Inscribe your name:", "انقش اسمك:")}
            </label>
            <input
              id="cartouche-name"
              type="text"
              maxLength={12}
              value={state.visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="SARAH"
              className="min-h-[40px] w-36 rounded-full border border-black/15 bg-white px-4 text-xs font-mono font-semibold uppercase tracking-wider text-obsidian text-center"
            />
          </div>
        </div>

        {/* AI Voice Recap of the Visitor's Personal GEM Journey */}
        <div className="max-w-[500px] mx-auto no-print">
          <AiVoiceNarrator
            compact
            title={t(
              `Listen to ${state.visitorName}'s Personal GEM Wrapped Recap`,
              `استمع لملخص رحلة ${state.visitorName} في المتحف`
            )}
            scriptEn={`Welcome back, ${state.visitorName}. Today you walked ${curatedStops.length} specially matched halls across the Grand Egyptian Museum, earning a rare royal scroll inscribed with your own cartouche. Along your path you discovered ${curatedStops
              .slice(0, 3)
              .map((s) => nodeMap.get(s.zoneId)?.label_en ?? s.zoneId)
              .join(", ")}. Before leaving Gate 2, try decoding your Kindred Pharaoh cipher below to unlock your second visit.`}
            scriptAr={`أهلاً بك يا ${state.visitorName}. استكشفت اليوم ${curatedStops.length} قاعات مخصصة لك في المتحف المصري الكبير، ونقشت اسمك بالهيروغليفية على بردية BARDY الخاصة بك. قبل مغادرة بوابة 2، جرّب فك شفرة الملك المرتبط برحلتك بالأسفل.`}
            badgeEn="AI Voice Recap · My GEM Wrapped"
            badgeAr="ملخص صوتي ذكي · برديتي"
          />
        </div>

        <GlowingBardyPapyrus
          plan={plan}
          state={state}
          signature={signature}
          crewScoreTotal={crewScore.total}
          isUnrolled={scrollUnrolled}
          onToggleUnroll={() => setScrollUnrolled((o) => !o)}
          t={t}
        />

        {/* Clean Companion Actions BELOW the Papyrus (Never Cluttering the Paper!) */}
        <div className="max-w-[520px] mx-auto space-y-5 pt-2 no-print">
          {/* Interactive Kindred Pharaoh Decoder (Cleanly Outside Paper) */}
          <div className="gallery-sheet rounded-2xl p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-editorial font-bold text-base text-obsidian">
                {t("Decode Your Kindred Pharaoh", "فك شفرة الملك المرتبط بك")}
              </h3>
              <button
                type="button"
                onClick={() => setShowRosetta((v) => !v)}
                className="min-h-[36px] px-3 rounded-full text-xs font-semibold border border-black/15 text-teal hover:border-teal cursor-pointer"
              >
                {showRosetta ? t("Hide Rosetta Key", "إخفاء المفتاح") : t("Show Rosetta Key", "مفتاح رشيد")}
              </button>
            </div>

            <p className="text-xs text-stone">
              {lang === "ar" ? kindred.clues_ar[0] : kindred.clues_en[0]}
            </p>

            {showRosetta && (
              <div className="flex flex-wrap gap-1.5 bg-alabaster rounded-xl p-3" dir="ltr">
                {rosettaEntries.map((entry) => (
                  <span
                    key={entry.letter}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-black/8 text-xs"
                  >
                    <span className="text-gold-text">{entry.glyph}</span>
                    <span className="font-mono font-bold text-obsidian">={entry.letter}</span>
                  </span>
                ))}
              </div>
            )}

            {!cipherSolved ? (
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={decodeGuess}
                  onChange={(e) => {
                    setDecodeGuess(e.target.value);
                    setDecodeError(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCheckCipher();
                  }}
                  placeholder={t("Type decoded royal name…", "اكتب اسم الملك…")}
                  className="flex-1 min-w-[160px] min-h-[42px] rounded-full border border-black/15 bg-alabaster px-4 text-xs font-mono uppercase text-obsidian"
                />
                <button
                  type="button"
                  onClick={handleCheckCipher}
                  className="min-h-[42px] px-4 rounded-full bg-obsidian text-white hover:bg-teal text-xs font-semibold cursor-pointer"
                >
                  {t("Decode", "تأكيد")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDecodeGuess(kindred.answer);
                    setCipherSolved(true);
                  }}
                  className="min-h-[42px] px-3.5 rounded-full border border-black/12 text-xs text-stone hover:text-obsidian cursor-pointer"
                >
                  {t("Reveal", "كشف")}
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-teal/10 border border-teal/25 p-3.5 space-y-1">
                <p className="font-editorial font-bold text-sm text-teal">
                  ✓ {t(kindred.displayName_en, kindred.displayName_ar)}
                </p>
                <p className="text-xs text-obsidian/85">
                  {t(kindred.connection_en, kindred.connection_ar)}
                </p>
              </div>
            )}
            {decodeError && (
              <p className="text-xs text-terracotta">
                {t("Try again—tap Show Rosetta Key above!", "حاول مجدداً باستخدام مفتاح رشيد بالأعلى!")}
              </p>
            )}
          </div>

          {/* Buy Printed Papyrus at Gate 2 + Download + Uber Back to Hotel */}
          <div className="gallery-sheet rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-editorial font-bold text-base text-obsidian">
                {t("Collect This Printed Papyrus at Gate 2", "اطبع هذه البردية الأصلية عند بوابة 2")}
              </p>
              <span className="font-mono text-sm font-bold text-teal">220 EGP</span>
            </div>
            <p className="text-xs text-stone">
              {t(
                "Authentic El-Qaramous Egyptian papyrus fitted with openable gold scroll rollers—printed in 8 seconds as you exit.",
                "ورق بردي مصري أصلي من القراموص بأطراف ذهبية قابلة للفتح يُطبع في 8 ثوانٍ عند الخروج."
              )}
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setOrderedPrinted(true)}
                className="min-h-[46px] rounded-full bg-obsidian text-gold-bright hover:bg-teal hover:text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                {orderedPrinted
                  ? t("✓ Ready at Gate 2 Print Bar", "✓ جاهز عند بوابة 2")
                  : t("Order Printed Scroll (220 EGP)", "اطلب البردية المطبوعة (220 ج.م)")}
              </button>
              <button
                type="button"
                disabled={downloadingPng}
                onClick={handleDownloadPng}
                className="min-h-[46px] rounded-full bg-white text-obsidian border border-black/15 hover:border-obsidian text-xs font-semibold cursor-pointer transition-colors disabled:opacity-60"
              >
                {downloadingPng
                  ? t("Rendering Wide Papyrus PNG…", "جاري تجهيز البردية العريضة…")
                  : t("Save Wide Printed Scroll (PNG)", "حفظ البردية العريضة للطباعة (PNG)")}
              </button>
            </div>
            <button
              type="button"
              onClick={handlePrintPocketCard}
              className="w-full min-h-[44px] rounded-full bg-alabaster text-obsidian border border-black/12 hover:border-obsidian text-xs font-semibold cursor-pointer transition-colors"
            >
              🖨 {t("Print Wide Landscape Papyrus Broadsheet", "طباعة البردية العريضة (نسخة ورقية أفقية)")}
            </button>
          </div>

          {/* GEM Boutique: Custom Cartouche Necklace & Bracelet Mockups */}
          <div className="gallery-sheet rounded-2xl p-5 space-y-4">
            <div className="space-y-1">
              <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-gold-text">
                ✦ {t("GEM Boutique · Wear Your Personal Cartouche", "متجر المتحف · ارتدِ خرطوشك الملكي")}
              </p>
              <h3 className="font-editorial font-bold text-lg text-obsidian">
                {t(
                  `Handcrafted Gold Jewelry Engraved with ${state.visitorName.toUpperCase()}'s Cartouche`,
                  `مجوهرات ذهبية منقوشة بخرطوش ${state.visitorName.toUpperCase()} الشخصي`
                )}
              </h3>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {/* Cartouche Gold Necklace Mockup */}
              <div className="rounded-xl border border-black/10 bg-alabaster/70 overflow-hidden flex flex-col">
                <div className="relative aspect-[4/3] w-full bg-obsidian overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/merch-cartouche-necklace.jpg"
                    alt={t("18k Gold Cartouche Necklace mockup", "تصميم قلادة الخرطوش الذهبي")}
                    className="w-full h-full object-cover"
                  />
                  {/* Live Personal Hieroglyphic Cartouche Preview engraved vertically */}
                  <div
                    dir="ltr"
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <span
                      className="px-2 py-1 rounded-full bg-[#3D2608]/55 backdrop-blur-[1px] text-[#F7DC94] text-sm tracking-[0.18em] font-semibold shadow-sm"
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.65)" }}
                    >
                      {visitorGlyphs}
                    </span>
                  </div>
                </div>
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-editorial font-bold text-sm text-obsidian">
                        {t("18k Gold Cartouche Necklace", "قلادة الخرطوش الذهبي")}
                      </p>
                      <span className="font-mono text-xs font-bold text-teal">1,450 EGP</span>
                    </div>
                    <p className="text-[11px] text-stone mt-0.5">
                      {t(
                        "Hammered gold-vermeil cartouche engraved with your hieroglyphic name at Gate 2.",
                        "خرطوش مطلي بالذهب منقوش باسمك الهيروغليفي عند بوابة 2."
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setReservedMerch((prev) => ({ ...prev, necklace: !prev.necklace }))
                    }
                    className={`w-full min-h-[40px] rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      reservedMerch.necklace
                        ? "bg-teal text-white"
                        : "bg-obsidian text-gold-bright hover:bg-teal hover:text-white"
                    }`}
                  >
                    {reservedMerch.necklace
                      ? t("✓ Reserved at Gate 2 Boutique", "✓ محجوزة في متجر بوابة 2")
                      : t("Reserve Necklace at Gate 2", "احجز القلادة عند بوابة 2")}
                  </button>
                </div>
              </div>

              {/* Cartouche Gold & Lapis Bracelet Mockup */}
              <div className="rounded-xl border border-black/10 bg-alabaster/70 overflow-hidden flex flex-col">
                <div className="relative aspect-[4/3] w-full bg-obsidian overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/merch-cartouche-bracelet.jpg"
                    alt={t("Gold and Lapis Cartouche Bracelet mockup", "تصميم سوار الخرطوش بالذهب واللازورد")}
                    className="w-full h-full object-cover"
                  />
                  <div
                    dir="ltr"
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                  >
                    <span
                      className="px-2.5 py-1 rounded-full bg-[#142C40]/65 backdrop-blur-[1px] text-[#F7DC94] text-sm tracking-[0.18em] font-semibold shadow-sm"
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.65)" }}
                    >
                      {visitorGlyphs}
                    </span>
                  </div>
                </div>
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="font-editorial font-bold text-sm text-obsidian">
                        {t("Gold & Lapis Cartouche Cuff", "سوار الخرطوش بالذهب واللازورد")}
                      </p>
                      <span className="font-mono text-xs font-bold text-teal">1,850 EGP</span>
                    </div>
                    <p className="text-[11px] text-stone mt-0.5">
                      {t(
                        "Artisanal Egyptian gold cuff inlaid with deep lapis lazuli and your personal cartouche.",
                        "سوار ذهبي مطعّم باللازورد الأزرق يحمل خرطوشك الشخصي."
                      )}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setReservedMerch((prev) => ({ ...prev, bracelet: !prev.bracelet }))
                    }
                    className={`w-full min-h-[40px] rounded-full text-xs font-bold cursor-pointer transition-colors ${
                      reservedMerch.bracelet
                        ? "bg-teal text-white"
                        : "bg-obsidian text-gold-bright hover:bg-teal hover:text-white"
                    }`}
                  >
                    {reservedMerch.bracelet
                      ? t("✓ Reserved at Gate 2 Boutique", "✓ محجوز في متجر بوابة 2")
                      : t("Reserve Bracelet at Gate 2", "احجز السوار عند بوابة 2")}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Where to Go in Egypt Next — Personalized Post-GEM Suggestions + 1-Tap Advance Uber */}
          <EgyptNextDestinationsCard />

          {/* Leaving GEM Gate 2: Advance Return Uber + Cairo Metro Back to Hotel */}
          <TransitGuideCard direction="from_gem" />
          <p className="text-[11px] text-stone text-center leading-relaxed px-2">
            {t(
              "Gate 2 Rideshare Bay (Remayah Sq) · Parking at Gates 3–6 (EGOTH) · Single Entry — No Re-entry once you exit Gate 2.",
              "موقف أوبر وكريم عند بوابة 2 (ميدان الرماية) · مواقف السيارات عند بوابات 3–6 (إيجوث) · التذكرة لدخول واحد فقط بدون إعادة دخول."
            )}
          </p>

          {/* Plan Visit #2 */}
          <button
            type="button"
            onClick={() => {
              startVisit2();
              router.push("/journey");
            }}
            className="w-full min-h-[48px] rounded-full bg-white text-teal border border-teal/40 hover:bg-teal hover:text-white text-xs font-semibold cursor-pointer"
          >
            {t("Plan My Visit #2 (Unlock Unvisited Halls) →", "خطط لزيارتي الثانية (اكتشف قاعات جديدة) ←")}
          </button>
        </div>
      </section>

      {/* A5: WIDE LANDSCAPE PRINTED PAPYRUS BROADSHEET (Shown cleanly on window.print() in landscape) */}
      <section
        aria-label={t("Wide Landscape Printed Papyrus Broadsheet", "البردية المطبوعة العريضة")}
        className="hidden print-only-card relative overflow-hidden rounded-xl border-2 border-[#6B4716] text-[#241609]"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgba(246,232,197,0.88) 0%, rgba(235,213,167,0.9) 50%, rgba(244,228,191,0.92) 100%), url('/images/papyrus_texture.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Top Printed Egyptian Temple Frieze */}
        <div
          aria-hidden="true"
          className="h-3 w-full border-b border-[#6B4716]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #1D3E5E 0 18px, #8E3D22 18px 36px, #2B5B4A 36px 54px, #B07D26 54px 72px)",
          }}
        />

        <div className="p-5 space-y-4">
          {/* Broadsheet Masthead */}
          <div className="flex items-center justify-between border-b-2 border-[#7A541C]/60 pb-2.5">
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#6B4716] font-bold">
                MA&apos;AK GEM · BARDY · {t("WIDE PRINTED PAPYRUS EDITION", "إصدار البردية العريضة المطبوعة")}
              </p>
              <div className="flex items-baseline gap-3 mt-0.5">
                <h2 className="font-editorial text-2xl font-bold text-[#1E1308] tracking-wide">
                  {(state.visitorName || "TRAVELER").toUpperCase()}
                </h2>
                <span
                  dir="ltr"
                  className="text-lg tracking-[0.22em] text-[#5C3A10] px-2.5 py-0.5 rounded-full border border-[#8A611C] bg-[#FBF4E2]/90"
                >
                  {visitorGlyphs}
                </span>
              </div>
              <p className="text-[11px] font-bold text-[#13425B] mt-0.5">
                {t(wrappedCopy.royalHeadlineEn, wrappedCopy.royalHeadlineAr)} ·{" "}
                {t(wrappedCopy.contributionBadgeEn, wrappedCopy.contributionBadgeAr)}
              </p>
              <p className="text-[9.5px] text-[#5C3A10]">
                {t(wrappedCopy.contributionSubtitleEn, wrappedCopy.contributionSubtitleAr)}
              </p>
            </div>

            <div className="text-end font-mono text-[10px] text-[#3B260F] bg-[#FBF4E2]/85 border border-[#8A611C]/60 rounded-lg px-3 py-1.5">
              <p className="font-bold text-[#1E1308]">
                {signature.scrollCode} · {state.crewAlias}
              </p>
              <p>
                {t("Score", "النقاط")}: {crewScore.total}/1000 · {curatedStops.length}{" "}
                {t("stops", "محطات")} · {plan.totalWalkMin + plan.totalDwellMin}m
              </p>
              <p className="text-[9px] text-[#6B4716]">
                {t("Only", "فقط")} {wrappedStats.titleRarityPct}% {t("of today's visitors share this path", "من زوار اليوم شاركوا هذا المسار")}
              </p>
            </div>
          </div>

          {/* 12-Column Wide Landscape Body */}
          <div className="grid grid-cols-12 gap-4 items-stretch">
            {/* LEFT 4 COLUMNS: Scribe Chronicle Ledger + Mystery Pharaoh Cipher */}
            <div className="col-span-4 flex flex-col justify-between gap-3">
              {/* 2x2 Scribe Chronicle */}
              <div className="rounded-lg border border-[#7A541C]/70 bg-[#FBF4E2]/85 p-3 space-y-2">
                <p className="font-mono text-[9px] uppercase tracking-[0.18em] font-bold text-[#6B4716]">
                  {t("My GEM Wrapped · Scribe Chronicle", "ملخص زيارتك · سجل الكاتب")}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      v: `${wrappedStats.estKm} km`,
                      l: t(`Top ${wrappedStats.walkTopPct}% Walked`, `أعلى ${wrappedStats.walkTopPct}% مشياً`),
                    },
                    {
                      v: `-${wrappedStats.queueSavedMin}m`,
                      l: t("Queues Dodged", "طوابير تم تفاديها"),
                    },
                    {
                      v: t(wrappedStats.discoveryHeadlineEn, wrappedStats.discoveryHeadlineAr),
                      l: t(wrappedStats.discoverySubEn, wrappedStats.discoverySubAr),
                    },
                    {
                      v: `+${wrappedStats.calmerPct}%`,
                      l: t("Calmer Pace", "إيقاع أهدأ"),
                    },
                  ].map((m) => (
                    <div
                      key={m.l}
                      className="rounded border border-[#8A611C]/45 bg-[#F4E6C4]/75 px-2 py-1.5 text-center"
                    >
                      <p className="font-editorial text-sm font-bold text-[#1E1308]">{m.v}</p>
                      <p className="text-[9px] text-[#5C3A10] leading-tight">{m.l}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Embedded King Selfies + S1–S7 Stations Strip for Print */}
              <div className="rounded-lg border border-[#7A541C]/70 bg-[#FBF4E2]/90 p-2.5 space-y-2">
                <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] font-bold text-[#6B4716]">
                  {t(wrappedCopy.selfieSectionTitleEn, wrappedCopy.selfieSectionTitleAr)}
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {state.crewMembers.slice(0, 2).map((m) => {
                    const k = getAssignedKingById(m.assignedKingId);
                    return (
                      <div key={m.id} className="rounded border border-[#8A611C]/60 bg-white p-1 text-center">
                        {m.selfieDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={m.selfieDataUrl}
                            alt={`${m.name} × ${k.name_en}`}
                            className="w-full h-16 object-cover rounded-xs"
                          />
                        ) : (
                          <div className="h-16 flex items-center justify-center bg-[#F4E6C4]/70 text-[9px] text-[#6B4716] px-1">
                            {t(`${k.name_en} Slot`, `خانة ${k.name_ar}`)}
                          </div>
                        )}
                        <p className="text-[8px] font-bold text-[#1E1308] truncate mt-0.5">
                          {m.name} × {k.name_en}
                        </p>
                      </div>
                    );
                  })}
                </div>
                {state.stampedStationCodes.length > 0 && (
                  <p className="font-mono text-[8px] text-[#5C3A10] text-center">
                    {PHYSICAL_STATIONS.filter((st) =>
                      state.stampedStationCodes.includes(st.code)
                    )
                      .map((st) => t(st.title_en, st.title_ar))
                      .join(" ✦ ")}
                  </p>
                )}
              </div>

              {/* Kindred Pharaoh Mystery Cipher */}
              <div className="rounded-lg border border-[#7A541C]/70 bg-[#1B2B3F] text-[#F6E9C8] p-3 space-y-1.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#E6C26E] font-bold">
                  {t("Mystery Cipher · Decode Your Kindred Pharaoh", "الشفرة الغامضة · فك اسم الملك المرتبط بك")}
                </p>
                <p className="text-xl tracking-[0.26em] text-[#F7DC94]" dir="ltr">
                  {cipherGlyphs}
                </p>
                <p className="text-[10px] leading-snug text-[#F6E9C8]/90">
                  {lang === "ar" ? kindred.clues_ar[0] : kindred.clues_en[0]}
                </p>
                <p
                  className="font-mono text-[9px] text-[#E6C26E]/90 border-t border-[#E6C26E]/30 pt-1"
                  dir="ltr"
                >
                  {rosettaEntries.map((e) => `${e.glyph}=${e.letter}`).join(" · ")}
                </p>
              </div>
            </div>

            {/* RIGHT 8 COLUMNS: Horizontal Wide Printed Journey Strip + Gate 2 Exit Ribbon */}
            <div className="col-span-8 flex flex-col justify-between gap-3">
              <div className="rounded-lg border border-[#7A541C]/70 bg-[#FBF4E2]/80 p-3 space-y-2.5 flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] font-bold text-[#6B4716]">
                    {t(
                      "Your Walked GEM Panorama · Archival Destination Plates & Dry-Emboss Seals",
                      "بانوراما رحلتك في المتحف · لوحات المحطات وأختام الضغط"
                    )}
                  </p>
                  <span className="font-mono text-[9px] text-[#5C3A10]">
                    {plan.unseenVisit2Zones.length} {t("Visit #2 panels await", "فصول لزيارتك الثانية")}
                  </span>
                </div>

                {/* Horizontal Archival Printed Destination Plates */}
                <div className="relative">
                  {/* Printed Nile Connecting Line */}
                  <div
                    aria-hidden="true"
                    className="absolute left-4 right-4 top-1/2 -translate-y-1/2 border-t-2 border-dashed border-[#2C6C7D]/60"
                  />
                  <div className="relative grid grid-cols-5 gap-2">
                    {curatedStops.slice(0, 5).map((stop, idx) => {
                      const node = nodeMap.get(stop.zoneId);
                      const meta = SCENIC_ZONE_META[stop.zoneId];
                      const photo = getZonePhoto(stop.zoneId);
                      const vibe = state.vibeStampsByZone[stop.zoneId]
                        ? vibeMap.get(state.vibeStampsByZone[stop.zoneId])
                        : undefined;
                      const isLiked = state.sentimentByZone[stop.zoneId] === "liked";
                      return (
                        <div
                          key={stop.zoneId}
                          className="rounded-md border border-[#7A541C] bg-[#FBF4E2] p-1.5 flex flex-col justify-between shadow-sm"
                        >
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm border border-[#8A611C]/60 bg-[#E6D3A7]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.src}
                              alt={node ? t(node.label_en, node.label_ar) : stop.zoneId}
                              className="w-full h-full object-cover"
                              style={{ filter: "sepia(0.18) contrast(1.04) saturate(0.92)" }}
                            />
                            <span className="absolute top-1 left-1 w-4 h-4 rounded-full bg-[#1E1308] text-[#F6E9C8] font-mono text-[9px] font-bold flex items-center justify-center">
                              {idx + 1}
                            </span>
                            {isLiked && (
                              <span className="absolute top-1 right-1 px-1 rounded bg-[#8E3D22] text-[#FBF4E2] text-[8px] font-bold">
                                ★
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 space-y-0.5">
                            <p className="text-[10px] font-bold leading-tight text-[#1E1308] line-clamp-2">
                              {node ? t(node.label_en, node.label_ar) : stop.zoneId}
                            </p>
                            <p className="font-mono text-[8px] text-[#6B4716] flex items-center justify-between">
                              <span>
                                {meta?.stationCode ?? stop.zoneId} · {stop.dwellMin}m
                              </span>
                              <span>☐</span>
                            </p>
                            {vibe && (
                              <p className="text-[8px] italic text-[#2B5B4A] truncate">
                                {t(vibe.en, vibe.ar)}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Wide Printed Gate 2 Exit & Rules Strip */}
              <div className="rounded-lg border border-dashed border-[#7A541C] bg-[#F4E6C4]/85 px-3 py-2 flex items-center justify-between gap-4 text-[9.5px] text-[#3B260F]">
                <div className="space-y-0.5">
                  <p className="font-mono text-[8.5px] uppercase font-bold text-[#6B4716]">
                    {t("Gate 2 Exit & Essential GEM Rules", "الخروج من بوابة 2 والقواعد الأساسية")}
                  </p>
                  <p>
                    • {t("Uber/Careem Bay: Gate 2 (Remayah Sq) · Parking: Gates 3–6 (EGOTH) · Single Entry (No Re-entry) · Cashless · FAQ-006 Photo Rules.", "أوبر وكريم: بوابة 2 (ميدان الرماية) · المواقف: بوابات 3–6 · دخول لمرة واحدة فقط · بدون نقد · قواعد التصوير FAQ-006.")}
                  </p>
                </div>
                <div className="text-end font-mono text-[8.5px] shrink-0 text-[#5C3A10]">
                  <p className="font-bold">GEM Helpline: +20 2 35317344</p>
                  <p>tickets.gem.eg · [Simulated Benchmark]</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Printed Egyptian Temple Frieze */}
        <div
          aria-hidden="true"
          className="h-3 w-full border-t border-[#6B4716]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #1D3E5E 0 18px, #8E3D22 18px 36px, #2B5B4A 36px 54px, #B07D26 54px 72px)",
          }}
        />
      </section>

      {/* Builder / Judge View ONLY */}
      {state.viewMode === "builder" && (
        <div className="no-print">
          <LiveMathDrawer
            plan={plan}
            sentimentByZone={state.sentimentByZone}
            forcedOpen={true}
            t={t}
          />
        </div>
      )}
    </div>
  );
}
