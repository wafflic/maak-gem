"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "../lib/i18n";

type VoiceTone = "storyteller" | "curator" | "calm";

interface AiVoiceNarratorProps {
  title: string;
  scriptEn: string;
  scriptAr: string;
  badgeEn?: string;
  badgeAr?: string;
  compact?: boolean;
}

const ROBOTIC_VOICE_PATTERNS = [
  "espeak",
  "festival",
  "fred",
  "zarvox",
  "albert",
  "bells",
  "boing",
  "bubbles",
  "cellos",
  "trinoids",
  "whisper",
  "bad news",
  "good news",
  "compact",
];

function scoreVoiceQuality(v: SpeechSynthesisVoice, lang: "en" | "ar"): number {
  const name = v.name.toLowerCase();
  const vLang = v.lang.toLowerCase();
  let score = 0;

  if (ROBOTIC_VOICE_PATTERNS.some((bad) => name.includes(bad))) score -= 60;
  if (name.includes("online (natural)") || name.includes("natural")) score += 45;
  if (name.includes("neural") || name.includes("wavenet")) score += 40;
  if (name.includes("enhanced") || name.includes("premium") || name.includes("siri")) score += 34;

  const preferred =
    lang === "ar"
      ? ["salma", "shakir", "hamed", "zariyah", "maged", "laila", "tarik", "google"]
      : [
          "ava",
          "allison",
          "samantha",
          "aria",
          "jenny",
          "guy",
          "andrew",
          "emma",
          "daniel",
          "karen",
          "moira",
          "tessa",
          "google us english",
          "google uk english",
        ];

  for (let i = 0; i < preferred.length; i++) {
    if (name.includes(preferred[i])) {
      score += 30 - Math.min(18, i);
      break;
    }
  }

  // Prefer natural cloud/remote voices over low-grade offline synth when available
  if (!v.localService) score += 8;
  if (lang === "en" && (vLang === "en-us" || vLang === "en-gb")) score += 6;
  if (lang === "ar" && (vLang === "ar-eg" || vLang === "ar-sa")) score += 6;

  return score;
}

function rankNaturalVoices(
  voices: SpeechSynthesisVoice[],
  lang: "en" | "ar"
): SpeechSynthesisVoice[] {
  if (voices.length === 0) return [];
  const targetPrefix = lang === "ar" ? "ar" : "en";
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  const pool = matching.length > 0 ? matching : voices;
  return [...pool].sort((a, b) => scoreVoiceQuality(b, lang) - scoreVoiceQuality(a, lang));
}

function cleanVoiceLabel(name: string): string {
  return name
    .replace(/Microsoft |Google |Apple /gi, "")
    .replace(/Online \(Natural\)/gi, "Natural")
    .split(" - ")[0]
    .trim();
}

/**
 * Normalizes written museum prose into natural spoken sentences:
 * - Removes parenthetical technical/academic codes (e.g. "(FAQ-006)", "(Lipke, 1984)") from speech
 * - Expands metric abbreviations ("43.4m" -> "43.4 meters") and em-dashes into breath pauses
 * - Splits into individual sentences so browser TTS breathes naturally and never clips long blocks
 */
function prepareSpokenSentences(raw: string, lang: "en" | "ar"): string[] {
  const cleaned = raw
    .replace(/\((?:FAQ-\d+|ART-\d+|Z\d+)[^)]*\)/gi, "")
    .replace(/\([A-Z][A-Za-zÀ-ÿ\s&.-]+,\s*\d{4}(?:[–-]\d{4})?(?:;\s*[A-Z][A-Za-zÀ-ÿ\s&.-]+,\s*\d{4}(?:[–-]\d{4})?)*\)/g, "")
    .replace(/~(\d)/g, lang === "ar" ? "نحو $1" : "about $1")
    .replace(/(\d+(?:\.\d+)?)m\b/g, lang === "ar" ? "$1 متراً" : "$1 meters")
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (!cleaned) return [];
  return cleaned
    .split(/(?<=[.!?؟])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

const WAVE_BARS = [0.35, 0.72, 0.52, 0.92, 0.64, 0.85, 0.44, 0.96, 0.58, 0.78, 0.42, 0.68];

/**
 * Museum Voice Guide: sentence-by-sentence prosody with breath pauses, neural voice ranking,
 * optional voice selector, live animated waveform, Play/Pause/Stop & synchronized script captions.
 */
export function AiVoiceNarrator({
  title,
  scriptEn,
  scriptAr,
  badgeEn = "AI Voice Guide · Natural Docent",
  badgeAr = "المرشد الصوتي الذكي · صوت طبيعي",
  compact = false,
}: AiVoiceNarratorProps) {
  const { lang, t } = useLang();
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [tone, setTone] = useState<VoiceTone>("storyteller");
  const [speed, setSpeed] = useState<0.9 | 1 | 1.15>(1);
  const [showCaptions, setShowCaptions] = useState(false);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");
  const [activeSentenceIdx, setActiveSentenceIdx] = useState<number>(-1);
  const [unsupported, setUnsupported] = useState(false);

  const runIdRef = useRef(0);
  const pauseTimerRef = useRef<number | null>(null);

  const fullScript = useMemo(
    () => (lang === "ar" ? scriptAr : scriptEn),
    [lang, scriptAr, scriptEn]
  );

  const sentences = useMemo(
    () => prepareSpokenSentences(fullScript, lang),
    [fullScript, lang]
  );

  const rankedVoices = useMemo(
    () => rankNaturalVoices(availableVoices, lang).slice(0, 5),
    [availableVoices, lang]
  );

  const chosenVoice = useMemo(() => {
    if (rankedVoices.length === 0) return null;
    if (selectedVoiceURI) {
      const match = rankedVoices.find((v) => v.voiceURI === selectedVoiceURI);
      if (match) return match;
    }
    return rankedVoices[0];
  }, [rankedVoices, selectedVoiceURI]);

  const clearPauseTimer = useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    runIdRef.current += 1;
    clearPauseTimer();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setActiveSentenceIdx(-1);
    setStatus("idle");
  }, [clearPauseTimer]);

  // Preload available natural/neural voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const syncVoices = () => {
      setAvailableVoices(window.speechSynthesis.getVoices());
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", syncVoices);
      clearPauseTimer();
      window.speechSynthesis.cancel();
    };
  }, [clearPauseTimer]);

  // Stop cleanly when navigating to a different hall/script
  useEffect(() => {
    runIdRef.current += 1;
    clearPauseTimer();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveSentenceIdx(-1);
    setStatus("idle");
  }, [fullScript, clearPauseTimer]);

  const startPlayback = useCallback(() => {
    if (sentences.length === 0) return;

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setUnsupported(true);
      setShowCaptions(true);
      return;
    }

    clearPauseTimer();
    window.speechSynthesis.cancel();
    const nextRunId = runIdRef.current + 1;
    runIdRef.current = nextRunId;

    const liveVoices =
      availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();
    const voice = chosenVoice ?? rankNaturalVoices(liveVoices, lang)[0] ?? null;

    const speakFrom = (idx: number) => {
      if (nextRunId !== runIdRef.current) return;
      if (idx >= sentences.length) {
        setActiveSentenceIdx(-1);
        setStatus("idle");
        return;
      }

      const text = sentences[idx];
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === "ar" ? "ar-EG" : "en-US";
      if (voice) utterance.voice = voice;

      // Subtle organic per-sentence prosody modulation so delivery feels human, not monotone
      const baseRate = tone === "calm" ? 0.86 : tone === "curator" ? 0.95 : 0.93;
      const basePitch = tone === "storyteller" ? 1.01 : tone === "calm" ? 0.95 : 0.98;
      const isQuestion = text.endsWith("?") || text.endsWith("؟");
      const inflection = isQuestion ? 0.03 : idx % 2 === 0 ? 0.01 : -0.015;

      utterance.rate = Number(Math.max(0.72, Math.min(1.3, baseRate * speed)).toFixed(2));
      utterance.pitch = Number(Math.max(0.85, Math.min(1.15, basePitch + inflection)).toFixed(2));

      utterance.onstart = () => {
        if (nextRunId === runIdRef.current) setActiveSentenceIdx(idx);
      };

      utterance.onend = () => {
        if (nextRunId !== runIdRef.current) return;
        const breathMs = isQuestion || text.endsWith("!") ? 380 : 260;
        pauseTimerRef.current = window.setTimeout(() => {
          pauseTimerRef.current = null;
          speakFrom(idx + 1);
        }, breathMs);
      };

      utterance.onerror = () => {
        if (nextRunId === runIdRef.current) {
          setActiveSentenceIdx(-1);
          setStatus("idle");
        }
      };

      setActiveSentenceIdx(idx);
      window.speechSynthesis.speak(utterance);
    };

    setStatus("playing");
    speakFrom(0);
  }, [availableVoices, chosenVoice, clearPauseTimer, lang, sentences, speed, tone]);

  const handlePrimaryToggle = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      startPlayback();
      return;
    }
    if (status === "playing") {
      clearPauseTimer();
      window.speechSynthesis.pause();
      setStatus("paused");
      return;
    }
    if (status === "paused") {
      window.speechSynthesis.resume();
      setStatus("playing");
      return;
    }
    startPlayback();
  };

  const activeVoiceLabel = chosenVoice
    ? cleanVoiceLabel(chosenVoice.name)
    : lang === "ar"
    ? "صوت عربي طبيعي"
    : "Museum Docent";

  return (
    <div
      className={`rounded-2xl bg-obsidian text-white border border-gold/35 ${
        compact ? "p-4 space-y-3" : "p-5 space-y-4"
      } shadow-sm`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {/* Play / Pause Button */}
          <button
            type="button"
            onClick={handlePrimaryToggle}
            aria-label={
              status === "playing"
                ? t("Pause AI Voice Guide", "إيقاف المرشد الصوتي مؤقتاً")
                : t("Play AI Voice Guide", "تشغيل المرشد الصوتي الذكي")
            }
            className="w-12 h-12 rounded-full bg-gold-bright text-obsidian hover:bg-white flex items-center justify-center shrink-0 cursor-pointer shadow-md"
          >
            {status === "playing" ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.14v14l11-7-11-7Z" />
              </svg>
            )}
          </button>

          <div className="min-w-0">
            <p className="text-[10px] font-mono uppercase tracking-wider text-gold-bright font-semibold">
              🎙 {t(badgeEn, badgeAr)} · {activeVoiceLabel}
            </p>
            <p className="font-editorial text-sm sm:text-base font-bold text-white truncate">
              {title}
            </p>
          </div>
        </div>

        {/* Live Animated Waveform + Stop */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-0.5 h-7 px-2" aria-hidden="true">
            {WAVE_BARS.map((h, i) => (
              <span
                key={i}
                className={`w-1 rounded-full transition-all duration-300 ${
                  status === "playing" ? "bg-gold-bright animate-pulse" : "bg-white/25"
                }`}
                style={{
                  height: status === "playing" ? `${Math.round(h * 26)}px` : `${Math.round(h * 11)}px`,
                  animationDelay: `${i * 90}ms`,
                }}
              />
            ))}
          </div>

          {status !== "idle" && (
            <button
              type="button"
              onClick={stopPlayback}
              className="min-h-[32px] px-2.5 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-semibold text-white cursor-pointer"
            >
              ■ {t("Stop", "إيقاف")}
            </button>
          )}
        </div>
      </div>

      {/* Voice Tone, Natural Voice Selector, Speed & Live Captions Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "storyteller", en: "Storyteller", ar: "راوي قصصي" },
              { id: "curator", en: "Curator", ar: "أمين متحف" },
              { id: "calm", en: "Calm Slow", ar: "هادئ بطيء" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTone(item.id);
                if (status === "playing") stopPlayback();
              }}
              className={`min-h-[28px] px-2.5 rounded-full font-semibold cursor-pointer ${
                tone === item.id
                  ? "bg-gold-bright text-obsidian"
                  : "bg-white/10 text-white/80 hover:bg-white/20"
              }`}
            >
              {t(item.en, item.ar)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {rankedVoices.length > 1 && (
            <select
              aria-label={t("Choose narrator voice", "اختر صوت الراوي")}
              value={chosenVoice?.voiceURI ?? ""}
              onChange={(e) => {
                setSelectedVoiceURI(e.target.value);
                if (status === "playing") stopPlayback();
              }}
              className="min-h-[28px] max-w-[140px] px-2 rounded-full bg-white/10 text-white text-[11px] font-medium border border-white/15 cursor-pointer"
            >
              {rankedVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI} className="text-obsidian">
                  {cleanVoiceLabel(v.name)}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            onClick={() => {
              setSpeed((s) => (s === 0.9 ? 1 : s === 1 ? 1.15 : 0.9));
              if (status === "playing") stopPlayback();
            }}
            className="min-h-[28px] px-2.5 rounded-full bg-white/10 hover:bg-white/20 font-mono text-white tabular-nums cursor-pointer"
          >
            {speed}x
          </button>
          <button
            type="button"
            onClick={() => setShowCaptions((v) => !v)}
            className="min-h-[28px] px-2.5 rounded-full bg-white/10 hover:bg-white/20 font-semibold text-white/90 cursor-pointer"
          >
            {showCaptions ? t("Hide Script", "إخفاء النص") : t("Live Script", "النص المباشر")}
          </button>
        </div>
      </div>

      {unsupported && (
        <p className="text-[11px] text-amber-200">
          {t(
            "Audio playback isn't supported in this browser—live captions are open below.",
            "التشغيل الصوتي غير مدعوم هنا—النص الكامل معروض أدناه."
          )}
        </p>
      )}

      {showCaptions && (
        <div className="animate-fade-soft text-xs text-white/90 leading-relaxed bg-white/8 rounded-xl p-3 border border-white/10 space-y-1">
          {sentences.map((s, idx) => (
            <span
              key={idx}
              className={
                idx === activeSentenceIdx
                  ? "bg-gold-bright/25 text-white font-semibold rounded px-1"
                  : "text-white/80"
              }
            >
              {s}{" "}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
