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
  ARCHETYPE_ROYAL_TITLES,
  GARDINER_MAP,
  matchKindredPharaoh,
  transliterateToCartouche,
} from "../../lib/hieroglyphs";
import { buildWrappedScrollStats } from "../../lib/artifactMatchingEngine";
import { SCENIC_ZONE_META, VIBE_STAMPS } from "../../lib/scenicProfiles";
import { GlowingBardyPapyrus } from "../../components/GlowingBardyPapyrus";
import { LiveMathDrawer } from "../../components/LiveMathDrawer";
import { TransitGuideCard } from "../../components/TransitGuideCard";
import { AiVoiceNarrator } from "../../components/AiVoiceNarrator";

const nodeMap = new Map(allNavNodes.map((n) => [n.id, n]));

export default function MyBardyPage() {
  const router = useRouter();
  const { lang, t } = useLang();
  const { state, plan, signature, crewScore, setVisitorName, startVisit2 } =
    useBardySession();

  const [scrollUnrolled, setScrollUnrolled] = useState(true);
  const [showRosetta, setShowRosetta] = useState(false);
  const [decodeGuess, setDecodeGuess] = useState("");
  const [cipherSolved, setCipherSolved] = useState(false);
  const [decodeError, setDecodeError] = useState(false);
  const [orderedPrinted, setOrderedPrinted] = useState(false);
  const [downloadingPng, setDownloadingPng] = useState(false);

  const wrappedStats = useMemo(
    () => buildWrappedScrollStats(plan, state.sentimentByZone, state.activePivot),
    [plan, state.sentimentByZone, state.activePivot]
  );

  const royalTitle =
    ARCHETYPE_ROYAL_TITLES[plan.classification.primary.id] ??
    ARCHETYPE_ROYAL_TITLES.icon_chaser;

  const curatedStops = useMemo(() => {
    const filtered = plan.stops.filter((s) => state.sentimentByZone[s.zoneId] !== "disliked");
    return filtered.length > 0 ? filtered : plan.stops;
  }, [plan.stops, state.sentimentByZone]);

  const kindred = useMemo(
    () =>
      matchKindredPharaoh(
        plan.classification.primary.id,
        curatedStops.map((s) => s.zoneId)
      ),
    [plan.classification.primary.id, curatedStops]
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
              {t("Where You Walked Today", "Ø§Ù„Ø£Ù…Ø§ÙƒÙ† Ø§Ù„ØªÙŠ Ø²Ø±ØªÙ‡Ø§ Ø§Ù„ÙŠÙˆÙ…")}
            </h1>
            <p className="text-sm text-stone">
              {t(
                "Your personal photo trail across the Grand Egyptian Museum.",
                "Ø±Ø­Ù„ØªÙƒ Ø§Ù„Ù…ØµÙˆÙ‘Ø±Ø© Ø¹Ø¨Ø± Ù‚Ø§Ø¹Ø§Øª Ø§Ù„Ù…ØªØ­Ù Ø§Ù„Ù…ØµØ±ÙŠ Ø§Ù„ÙƒØ¨ÙŠØ±."
              )}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-stone tabular-nums">
            <span className="font-semibold text-teal">
              {plan.stops.length} {t("areas", "Ù‚Ø§Ø¹Ø§Øª")}
            </span>
            <span>Â·</span>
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
                      â™¥ {t("Loved", "Ø£Ø¹Ø¬Ø¨Ù†ÙŠ")}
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
            {t("Your Authentic BARDY Papyrus", "Ø¨Ø±Ø¯ÙŠØªÙƒ Ø§Ù„Ù…Ù„ÙƒÙŠØ© Ø§Ù„Ø£ØµÙ„ÙŠØ©")}
          </h2>
          <p className="text-sm text-stone">
            {t(
              "Hand-inked royal aesthetic over genuine El-Qaramous papyrus proportionsâ€”with your Royal Cartouche, Wrapped stats & hidden Kindred Pharaoh cipher.",
              "Ø¨ØªØµÙ…ÙŠÙ… ÙˆØ£Ø¨Ø¹Ø§Ø¯ ÙˆØ±Ù‚ Ø§Ù„Ø¨Ø±Ø¯ÙŠ Ø§Ù„Ù…ØµØ±ÙŠ Ø§Ù„Ø£ØµÙ„ÙŠâ€”Ù…Ø¹ Ø®Ø±Ø·ÙˆØ´Ùƒ Ø§Ù„Ù…Ù„ÙƒÙŠØŒ Ù…Ù„Ø®Øµ Ø±Ø­Ù„ØªÙƒ ÙˆÙ„ØºØ² Ø§Ù„Ù…Ù„Ùƒ."
            )}
          </p>

          {/* Clean Name Input Sitting Outside the Papyrus */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5 no-print">
            <label htmlFor="cartouche-name" className="text-xs font-medium text-stone">
              {t("Inscribe your name:", "Ø§Ù†Ù‚Ø´ Ø§Ø³Ù…Ùƒ:")}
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
              `Ø§Ø³ØªÙ…Ø¹ Ù„Ù…Ù„Ø®Øµ Ø±Ø­Ù„Ø© ${state.visitorName} ÙÙŠ Ø§Ù„Ù…ØªØ­Ù`
            )}
            scriptEn={`Welcome back, ${state.visitorName}. Today you walked ${curatedStops.length} specially matched halls across the Grand Egyptian Museum, earning a rare royal scroll inscribed with your own cartouche. Along your path you discovered ${curatedStops
              .slice(0, 3)
              .map((s) => nodeMap.get(s.zoneId)?.label_en ?? s.zoneId)
              .join(", ")}. Before leaving Gate 2, try decoding your Kindred Pharaoh cipher below to unlock your second visit.`}
            scriptAr={`Ø£Ù‡Ù„Ø§Ù‹ Ø¨Ùƒ ÙŠØ§ ${state.visitorName}. Ø§Ø³ØªÙƒØ´ÙØª Ø§Ù„ÙŠÙˆÙ… ${curatedStops.length} Ù‚Ø§Ø¹Ø§Øª Ù…Ø®ØµØµØ© Ù„Ùƒ ÙÙŠ Ø§Ù„Ù…ØªØ­Ù Ø§Ù„Ù…ØµØ±ÙŠ Ø§Ù„ÙƒØ¨ÙŠØ±ØŒ ÙˆÙ†Ù‚Ø´Øª Ø§Ø³Ù…Ùƒ Ø¨Ø§Ù„Ù‡ÙŠØ±ÙˆØºÙ„ÙŠÙÙŠØ© Ø¹Ù„Ù‰ Ø¨Ø±Ø¯ÙŠØ© BARDY Ø§Ù„Ø®Ø§ØµØ© Ø¨Ùƒ. Ù‚Ø¨Ù„ Ù…ØºØ§Ø¯Ø±Ø© Ø¨ÙˆØ§Ø¨Ø© 2ØŒ Ø¬Ø±Ù‘Ø¨ ÙÙƒ Ø´ÙØ±Ø© Ø§Ù„Ù…Ù„Ùƒ Ø§Ù„Ù…Ø±ØªØ¨Ø· Ø¨Ø±Ø­Ù„ØªÙƒ Ø¨Ø§Ù„Ø£Ø³ÙÙ„.`}
            badgeEn="AI Voice Recap Â· My GEM Wrapped"
            badgeAr="Ù…Ù„Ø®Øµ ØµÙˆØªÙŠ Ø°ÙƒÙŠ Â· Ø¨Ø±Ø¯ÙŠØªÙŠ"
          />
        </div>

        <GlowingBardyPapyrus
          plan={plan}
          state={state}
          signature={signature}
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
                {t("Decode Your Kindred Pharaoh", "ÙÙƒ Ø´ÙØ±Ø© Ø§Ù„Ù…Ù„Ùƒ Ø§Ù„Ù…Ø±ØªØ¨Ø· Ø¨Ùƒ")}
              </h3>
              <button
                type="button"
                onClick={() => setShowRosetta((v) => !v)}
                className="min-h-[36px] px-3 rounded-full text-xs font-semibold border border-black/15 text-teal hover:border-teal cursor-pointer"
              >
                {showRosetta ? t("Hide Rosetta Key", "Ø¥Ø®ÙØ§Ø¡ Ø§Ù„Ù…ÙØªØ§Ø­") : t("Show Rosetta Key", "Ù…ÙØªØ§Ø­ Ø±Ø´ÙŠØ¯")}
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
                  placeholder={t("Type decoded royal nameâ€¦", "Ø§ÙƒØªØ¨ Ø§Ø³Ù… Ø§Ù„Ù…Ù„Ùƒâ€¦")}
                  className="flex-1 min-w-[160px] min-h-[42px] rounded-full border border-black/15 bg-alabaster px-4 text-xs font-mono uppercase text-obsidian"
                />
                <button
                  type="button"
                  onClick={handleCheckCipher}
                  className="min-h-[42px] px-4 rounded-full bg-obsidian text-white hover:bg-teal text-xs font-semibold cursor-pointer"
                >
                  {t("Decode", "ØªØ£ÙƒÙŠØ¯")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDecodeGuess(kindred.answer);
                    setCipherSolved(true);
                  }}
                  className="min-h-[42px] px-3.5 rounded-full border border-black/12 text-xs text-stone hover:text-obsidian cursor-pointer"
                >
                  {t("Reveal", "ÙƒØ´Ù")}
                </button>
              </div>
            ) : (
              <div className="rounded-xl bg-teal/10 border border-teal/25 p-3.5 space-y-1">
                <p className="font-editorial font-bold text-sm text-teal">
                  âœ“ {t(kindred.displayName_en, kindred.displayName_ar)}
                </p>
                <p className="text-xs text-obsidian/85">
                  {t(kindred.connection_en, kindred.connection_ar)}
                </p>
              </div>
            )}
            {decodeError && (
              <p className="text-xs text-terracotta">
                {t("Try againâ€”tap Show Rosetta Key above!", "Ø­Ø§ÙˆÙ„ Ù…Ø¬Ø¯Ø¯Ø§Ù‹ Ø¨Ø§Ø³ØªØ®Ø¯Ø§Ù… Ù…ÙØªØ§Ø­ Ø±Ø´ÙŠØ¯ Ø¨Ø§Ù„Ø£Ø¹Ù„Ù‰!")}
              </p>
            )}
          </div>

          {/* Buy Printed Papyrus at Gate 2 + Download + Uber Back to Hotel */}
          <div className="gallery-sheet rounded-2xl p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-editorial font-bold text-base text-obsidian">
                {t("Collect This Printed Papyrus at Gate 2", "Ø§Ø·Ø¨Ø¹ Ù‡Ø°Ù‡ Ø§Ù„Ø¨Ø±Ø¯ÙŠØ© Ø§Ù„Ø£ØµÙ„ÙŠØ© Ø¹Ù†Ø¯ Ø¨ÙˆØ§Ø¨Ø© 2")}
              </p>
              <span className="font-mono text-sm font-bold text-teal">220 EGP</span>
            </div>
            <p className="text-xs text-stone">
              {t(
                "Authentic El-Qaramous Egyptian papyrus fitted with openable gold scroll rollersâ€”printed in 8 seconds as you exit.",
                "ÙˆØ±Ù‚ Ø¨Ø±Ø¯ÙŠ Ù…ØµØ±ÙŠ Ø£ØµÙ„ÙŠ Ù…Ù† Ø§Ù„Ù‚Ø±Ø§Ù…ÙˆØµ Ø¨Ø£Ø·Ø±Ø§Ù Ø°Ù‡Ø¨ÙŠØ© Ù‚Ø§Ø¨Ù„Ø© Ù„Ù„ÙØªØ­ ÙŠÙØ·Ø¨Ø¹ ÙÙŠ 8 Ø«ÙˆØ§Ù†Ù Ø¹Ù†Ø¯ Ø§Ù„Ø®Ø±ÙˆØ¬."
              )}
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setOrderedPrinted(true)}
                className="min-h-[46px] rounded-full bg-obsidian text-gold-bright hover:bg-teal hover:text-white text-xs font-semibold cursor-pointer transition-colors"
              >
                {orderedPrinted
                  ? t("âœ“ Ready at Gate 2 Print Bar", "âœ“ Ø¬Ø§Ù‡Ø² Ø¹Ù†Ø¯ Ø¨ÙˆØ§Ø¨Ø© 2")
                  : t("Order Printed Scroll (220 EGP)", "Ø§Ø·Ù„Ø¨ Ø§Ù„Ø¨Ø±Ø¯ÙŠØ© Ø§Ù„Ù…Ø·Ø¨ÙˆØ¹Ø© (220 Ø¬.Ù…)")}
              </button>
              <button
                type="button"
                disabled={downloadingPng}
                onClick={handleDownloadPng}
                className="min-h-[46px] rounded-full bg-white text-obsidian border border-black/15 hover:border-obsidian text-xs font-semibold cursor-pointer transition-colors disabled:opacity-60"
              >
                {downloadingPng
                  ? t("Rendering Wide Papyrus PNGâ€¦", "Ø¬Ø§Ø±ÙŠ ØªØ¬Ù‡ÙŠØ² Ø§Ù„Ø¨Ø±Ø¯ÙŠØ© Ø§Ù„Ø¹Ø±ÙŠØ¶Ø©â€¦")
                  : t("Save Wide Printed Scroll (PNG)", "Ø­ÙØ¸ Ø§Ù„Ø¨Ø±Ø¯ÙŠØ© Ø§Ù„Ø¹Ø±ÙŠØ¶Ø© Ù„Ù„Ø·Ø¨Ø§Ø¹Ø© (PNG)")}
              </button>
            </div>
            <button
              type="button"
              onClick={handlePrintPocketCard}
              className="w-full min-h-[44px] rounded-full bg-alabaster text-obsidian border border-black/12 hover:border-obsidian text-xs font-semibold cursor-pointer transition-colors"
            >
              ðŸ–¨ {t("Print Wide Landscape Papyrus Broadsheet", "Ø·Ø¨Ø§Ø¹Ø© Ø§Ù„Ø¨Ø±Ø¯ÙŠØ© Ø§Ù„Ø¹Ø±ÙŠØ¶Ø© (Ù†Ø³Ø®Ø© ÙˆØ±Ù‚ÙŠØ© Ø£ÙÙ‚ÙŠØ©)")}
            </button>
          </div>

          {/* Leaving GEM Gate 2: Uber Fare Estimator + Cairo Metro Back to Hotel */}
          <TransitGuideCard direction="from_gem" />
          <p className="text-[11px] text-stone text-center leading-relaxed px-2">
            {t(
              "Gate 2 Rideshare Bay (Remayah Sq) Â· Parking at Gates 3â€“6 (EGOTH) Â· Single Entry â€” No Re-entry once you exit Gate 2.",
              "Ù…ÙˆÙ‚Ù Ø£ÙˆØ¨Ø± ÙˆÙƒØ±ÙŠÙ… Ø¹Ù†Ø¯ Ø¨ÙˆØ§Ø¨Ø© 2 (Ù…ÙŠØ¯Ø§Ù† Ø§Ù„Ø±Ù…Ø§ÙŠØ©) Â· Ù…ÙˆØ§Ù‚Ù Ø§Ù„Ø³ÙŠØ§Ø±Ø§Øª Ø¹Ù†Ø¯ Ø¨ÙˆØ§Ø¨Ø§Øª 3â€“6 (Ø¥ÙŠØ¬ÙˆØ«) Â· Ø§Ù„ØªØ°ÙƒØ±Ø© Ù„Ø¯Ø®ÙˆÙ„ ÙˆØ§Ø­Ø¯ ÙÙ‚Ø· Ø¨Ø¯ÙˆÙ† Ø¥Ø¹Ø§Ø¯Ø© Ø¯Ø®ÙˆÙ„."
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
            {t("Plan My Visit #2 (Unlock Unvisited Halls) â†’", "Ø®Ø·Ø· Ù„Ø²ÙŠØ§Ø±ØªÙŠ Ø§Ù„Ø«Ø§Ù†ÙŠØ© (Ø§ÙƒØªØ´Ù Ù‚Ø§Ø¹Ø§Øª Ø¬Ø¯ÙŠØ¯Ø©) â†")}
          </button>
        </div>
      </section>

      {/* A5: WIDE LANDSCAPE PRINTED PAPYRUS BROADSHEET (Shown cleanly on window.print() in landscape) */}
      <section
        aria-label={t("Wide Landscape Printed Papyrus Broadsheet", "Ø§Ù„Ø¨Ø±Ø¯ÙŠØ© Ø§Ù„Ù…Ø·Ø¨ÙˆØ¹Ø© Ø§Ù„Ø¹Ø±ÙŠØ¶Ø©")}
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
                MA&apos;AK GEM Â· BARDY Â· {t("WIDE PRINTED PAPYRUS EDITION", "Ø¥ØµØ¯Ø§Ø± Ø§Ù„Ø¨Ø±Ø¯ÙŠØ© Ø§Ù„Ø¹Ø±ÙŠØ¶Ø© Ø§Ù„Ù…Ø·Ø¨ÙˆØ¹Ø©")}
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
              <p className="text-[11px] font-semibold text-[#5C3A10] mt-0.5">
                {lang === "ar" ? royalTitle.ar : royalTitle.en} Â·{" "}
                {t(plan.classification.primary.name_en, plan.classification.primary.name_ar)}
              </p>
            </div>

            <div className="text-end font-mono text-[10px] text-[#3B260F] bg-[#FBF4E2]/85 border border-[#8A611C]/60 rounded-lg px-3 py-1.5">
              <p className="font-bold text-[#1E1308]">
                {signature.scrollCode} Â· {state.crewAlias}
              </p>
              <p>
                {t("Score", "Ø§Ù„Ù†Ù‚Ø§Ø·")}: {crewScore.total}/1000 Â· {curatedStops.length}{" "}
                {t("stops", "Ù…Ø­Ø·Ø§Øª")} Â· {plan.totalWalkMin + plan.totalDwellMin}m
              </p>
              <p className="text-[9px] text-[#6B4716]">
                {t("Only", "ÙÙ‚Ø·")} {wrappedStats.titleRarityPct}% {t("of today's visitors share this path", "Ù…Ù† Ø²ÙˆØ§Ø± Ø§Ù„ÙŠÙˆÙ… Ø´Ø§Ø±ÙƒÙˆØ§ Ù‡Ø°Ø§ Ø§Ù„Ù…Ø³Ø§Ø±")}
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
                  {t("My GEM Wrapped Â· Scribe Chronicle", "Ù…Ù„Ø®Øµ Ø²ÙŠØ§Ø±ØªÙƒ Â· Ø³Ø¬Ù„ Ø§Ù„ÙƒØ§ØªØ¨")}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    {
                      v: `${wrappedStats.estKm} km`,
                      l: t(`Top ${wrappedStats.walkTopPct}% Walked`, `Ø£Ø¹Ù„Ù‰ ${wrappedStats.walkTopPct}% Ù…Ø´ÙŠØ§Ù‹`),
                    },
                    {
                      v: `-${wrappedStats.queueSavedMin}m`,
                      l: t("Queues Dodged", "Ø·ÙˆØ§Ø¨ÙŠØ± ØªÙ… ØªÙØ§Ø¯ÙŠÙ‡Ø§"),
                    },
                    {
                      v: t(wrappedStats.discoveryHeadlineEn, wrappedStats.discoveryHeadlineAr),
                      l: t(wrappedStats.discoverySubEn, wrappedStats.discoverySubAr),
                    },
                    {
                      v: `+${wrappedStats.calmerPct}%`,
                      l: t("Calmer Pace", "Ø¥ÙŠÙ‚Ø§Ø¹ Ø£Ù‡Ø¯Ø£"),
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

              {/* Kindred Pharaoh Mystery Cipher */}
              <div className="rounded-lg border border-[#7A541C]/70 bg-[#1B2B3F] text-[#F6E9C8] p-3 space-y-1.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#E6C26E] font-bold">
                  {t("Mystery Cipher Â· Decode Your Kindred Pharaoh", "Ø§Ù„Ø´ÙØ±Ø© Ø§Ù„ØºØ§Ù…Ø¶Ø© Â· ÙÙƒ Ø§Ø³Ù… Ø§Ù„Ù…Ù„Ùƒ Ø§Ù„Ù…Ø±ØªØ¨Ø· Ø¨Ùƒ")}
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
                  {rosettaEntries.map((e) => `${e.glyph}=${e.letter}`).join(" Â· ")}
                </p>
              </div>
            </div>

            {/* RIGHT 8 COLUMNS: Horizontal Wide Printed Journey Strip + Gate 2 Exit Ribbon */}
            <div className="col-span-8 flex flex-col justify-between gap-3">
              <div className="rounded-lg border border-[#7A541C]/70 bg-[#FBF4E2]/80 p-3 space-y-2.5 flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] font-bold text-[#6B4716]">
                    {t(
                      "Your Walked GEM Panorama Â· Archival Destination Plates & Dry-Emboss Seals",
                      "Ø¨Ø§Ù†ÙˆØ±Ø§Ù…Ø§ Ø±Ø­Ù„ØªÙƒ ÙÙŠ Ø§Ù„Ù…ØªØ­Ù Â· Ù„ÙˆØ­Ø§Øª Ø§Ù„Ù…Ø­Ø·Ø§Øª ÙˆØ£Ø®ØªØ§Ù… Ø§Ù„Ø¶ØºØ·"
                    )}
                  </p>
                  <span className="font-mono text-[9px] text-[#5C3A10]">
                    {plan.unseenVisit2Zones.length} {t("Visit #2 panels await", "ÙØµÙˆÙ„ Ù„Ø²ÙŠØ§Ø±ØªÙƒ Ø§Ù„Ø«Ø§Ù†ÙŠØ©")}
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
                                â˜…
                              </span>
                            )}
                          </div>
                          <div className="mt-1.5 space-y-0.5">
                            <p className="text-[10px] font-bold leading-tight text-[#1E1308] line-clamp-2">
                              {node ? t(node.label_en, node.label_ar) : stop.zoneId}
                            </p>
                            <p className="font-mono text-[8px] text-[#6B4716] flex items-center justify-between">
                              <span>
                                {meta?.stationCode ?? stop.zoneId} Â· {stop.dwellMin}m
                              </span>
                              <span>â˜</span>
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
                    {t("Gate 2 Exit & Essential GEM Rules", "Ø§Ù„Ø®Ø±ÙˆØ¬ Ù…Ù† Ø¨ÙˆØ§Ø¨Ø© 2 ÙˆØ§Ù„Ù‚ÙˆØ§Ø¹Ø¯ Ø§Ù„Ø£Ø³Ø§Ø³ÙŠØ©")}
                  </p>
                  <p>
                    â€¢ {t("Uber/Careem Bay: Gate 2 (Remayah Sq) Â· Parking: Gates 3â€“6 (EGOTH) Â· Single Entry (No Re-entry) Â· Cashless Â· FAQ-006 Photo Rules.", "Ø£ÙˆØ¨Ø± ÙˆÙƒØ±ÙŠÙ…: Ø¨ÙˆØ§Ø¨Ø© 2 (Ù…ÙŠØ¯Ø§Ù† Ø§Ù„Ø±Ù…Ø§ÙŠØ©) Â· Ø§Ù„Ù…ÙˆØ§Ù‚Ù: Ø¨ÙˆØ§Ø¨Ø§Øª 3â€“6 Â· Ø¯Ø®ÙˆÙ„ Ù„Ù…Ø±Ø© ÙˆØ§Ø­Ø¯Ø© ÙÙ‚Ø· Â· Ø¨Ø¯ÙˆÙ† Ù†Ù‚Ø¯ Â· Ù‚ÙˆØ§Ø¹Ø¯ Ø§Ù„ØªØµÙˆÙŠØ± FAQ-006.")}
                  </p>
                </div>
                <div className="text-end font-mono text-[8.5px] shrink-0 text-[#5C3A10]">
                  <p className="font-bold">GEM Helpline: +20 2 35317344</p>
                  <p>tickets.gem.eg Â· [Simulated Benchmark]</p>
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
