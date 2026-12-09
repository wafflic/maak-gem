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

/**
 * Picks the highest-quality neural / natural voice available on the user's OS/browser
 * (Microsoft Natural Online, Google Neural, Apple Enhanced) before falling back.
 */
function pickBestNeuralVoice(
  voices: SpeechSynthesisVoice[],
  lang: "en" | "ar"
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;
  const targetPrefix = lang === "ar" ? "ar" : "en";
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(targetPrefix));
  if (matching.length === 0) return voices[0] ?? null;

  const preferredKeywords =
    lang === "ar"
      ? ["natural", "salma", "shakir", "hamed", "zariyah", "google", "maged"]
      : ["natural", "aria", "jenny", "guy", "google us english", "samantha", "daniel", "neural"];

  for (const kw of preferredKeywords) {
    const hit = matching.find((v) => v.name.toLowerCase().includes(kw));
    if (hit) return hit;
  }
  return matching[0] ?? null;
}

const WAVE_BARS = [0.35, 0.72, 0.52, 0.92, 0.64, 0.85, 0.44, 0.96, 0.58, 0.78, 0.42, 0.68];

/**
 * Museum Voice Guide: uses the OS/browser's best natural voice (works offline, $0/visitor, no API keys).
 * Live animated waveform, Play/Pause/Stop, tone/speed controls & accessible captions.
 */
export function AiVoiceNarrator({
  title,
  scriptEn,
  scriptAr,
  badgeEn = "AI Voice Guide · Neural Audio",
  badgeAr = "المرشد الصوتي الذكي · صوت طبيعي",
  compact = false,
}: AiVoiceNarratorProps) {
  const { lang, t } = useLang();
  const [status, setStatus] = useState<"idle" | "loading" | "playing" | "paused">("idle");
  const [tone, setTone] = useState<VoiceTone>("storyteller");
  const [speed, setSpeed] = useState<0.9 | 1 | 1.15>(1);
  const [showCaptions, setShowCaptions] = useState(false);
  const [activeVoiceName, setActiveVoiceName] = useState<string>("");
  const [unsupported, setUnsupported] = useState(false);

  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  const fullScript = useMemo(
    () => (lang === "ar" ? scriptAr : scriptEn),
    [lang, scriptAr, scriptEn]
  );

  // Preload available neural voices
  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const syncVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.("voiceschanged", syncVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  // Stop cleanly when navigating to a different hall/script
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStatus("idle");
  }, [fullScript]);

  const stopPlayback = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setStatus("idle");
  }, []);

  const startPlayback = useCallback(() => {
    if (!fullScript.trim()) return;

    // Zero-Latency Offline / Device Neural Voice Engine
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setUnsupported(true);
      setShowCaptions(true);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(fullScript);
    utterance.lang = lang === "ar" ? "ar-EG" : "en-US";
    const voices = voicesRef.current.length
      ? voicesRef.current
      : window.speechSynthesis.getVoices();
    const best = pickBestNeuralVoice(voices, lang);
    if (best) {
      utterance.voice = best;
      setActiveVoiceName(best.name.replace(/Microsoft |Google /g, "").split("(")[0].trim());
    } else {
      setActiveVoiceName(lang === "ar" ? "Arabic Voice" : "Museum Narrator");
    }

    const toneRate = tone === "calm" ? 0.88 : tone === "curator" ? 0.96 : 1.0;
    utterance.rate = Number((toneRate * speed).toFixed(2));
    utterance.pitch = tone === "storyteller" ? 1.03 : tone === "calm" ? 0.94 : 0.98;
    utterance.onend = () => setStatus("idle");
    utterance.onerror = () => setStatus("idle");

    window.speechSynthesis.speak(utterance);
    setStatus("playing");
  }, [fullScript, lang, speed, tone]);

  const handlePrimaryToggle = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      startPlayback();
      return;
    }
    if (status === "playing") {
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
            disabled={status === "loading"}
            aria-label={
              status === "playing"
                ? t("Pause AI Voice Guide", "إيقاف المرشد الصوتي مؤقتاً")
                : t("Play AI Voice Guide", "تشغيل المرشد الصوتي الذكي")
            }
            className="w-12 h-12 rounded-full bg-gold-bright text-obsidian hover:bg-white flex items-center justify-center shrink-0 cursor-pointer shadow-md disabled:opacity-60"
          >
            {status === "loading" ? (
              <span className="text-xs font-mono font-bold">…</span>
            ) : status === "playing" ? (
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
              🎙 {t(badgeEn, badgeAr)}
              {activeVoiceName ? ` · ${activeVoiceName}` : ""}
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

      {/* Voice Tone, Speed & Live Captions Row */}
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setSpeed((s) => (s === 0.9 ? 1 : s === 1 ? 1.15 : 0.9))
            }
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
        <p className="animate-fade-soft text-xs text-white/90 leading-relaxed bg-white/8 rounded-xl p-3 border border-white/10">
          {fullScript}
        </p>
      )}
    </div>
  );
}
