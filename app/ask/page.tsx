"use client";

import { useMemo, useState } from "react";
import { searchGrounded } from "../../lib/search";
import { useLang } from "../../lib/i18n";
import { allNavNodes } from "../../lib/router";
import { formatClock, happeningAt } from "../../lib/scenicProfiles";
import { useNow } from "../../components/HappeningNowStrip";

const TODAY_RE = /happening|today|right now|schedule|event|اليوم|الآن|يحدث|عرض|فعاليات/i;
const HOLOLENS_RE = /hololens|holo lens|mixed reality|\bvr\b|\bmr\b|هولولنز|الواقع المختلط|الواقع الافتراضي/i;
const zoneLabel = new Map(allNavNodes.map((n) => [n.id, n]));

const SAMPLE_QUERIES = [
  { en: "Are the Royal Mummies at GEM?", ar: "هل المومياوات الملكية في المتحف؟" },
  { en: "Wheelchair accessible?", ar: "هل المتحف مجهز للكراسي المتحركة؟" },
  { en: "Evening hours", ar: "ما الأيام المسائية؟" },
  { en: "Photography rules", ar: "قواعد التصوير داخل القاعات" },
  { en: "Restaurants and food", ar: "المطاعم والمقاهي" },
  { en: "Tutankhamun mask", ar: "القناع الذهبي لتوت عنخ آمون" },
  { en: "What is happening today?", ar: "ماذا يحدث اليوم؟" },
  { en: "Where is HoloLens?", ar: "أين تجربة هولولنز؟" },
];

export default function AskPage() {
  const { lang, t } = useLang();
  const [customQuery, setCustomQuery] = useState<string | null>(null);

  const effectiveQuery =
    customQuery !== null
      ? customQuery
      : lang === "ar"
      ? SAMPLE_QUERIES[0].ar
      : SAMPLE_QUERIES[0].en;

  const results = useMemo(() => searchGrounded(effectiveQuery, 4), [effectiveQuery]);
  const now = useNow();
  const wantsHololens = HOLOLENS_RE.test(effectiveQuery);
  // Same single source as the home & /journey strips (lib/scenicProfiles TODAY_AT_GEM)
  const todayHits =
    now && (wantsHololens || TODAY_RE.test(effectiveQuery))
      ? happeningAt(now).filter((h) => !wantsHololens || h.event.id === "mr_pyramids")
      : [];

  return (
    <div className="space-y-8">
      <div className="space-y-1.5 pb-6 border-b border-black/8">
        <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight text-obsidian">
          {t("Offline Verified Fact Finder", "باحث الحقائق الموثقة بدون إنترنت")}
        </h1>
        <p className="text-sm text-stone max-w-2xl">
          {t(
            "Zero AI chatbot, $0 API cost. Searches strictly over approved GEM FAQs & R1 artifact records—and abstains rather than guessing.",
            "بدون شات بوت وبتكلفة صفرية. يبحث حصرياً في سجلات المتحف المعتمدة ويمتنع تماماً عند غياب المصدر."
          )}
        </p>
      </div>

      <div className="gallery-sheet rounded-2xl p-5 sm:p-6 space-y-4">
        <input
          type="search"
          value={effectiveQuery}
          onChange={(e) => setCustomQuery(e.target.value)}
          placeholder={t("Search in English or Arabic…", "ابحث بالعربية أو الإنجليزية…")}
          className="w-full min-h-[48px] rounded-xl border border-black/12 bg-alabaster px-4 py-2.5 text-sm text-obsidian placeholder:text-stone/70"
        />
        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUERIES.map((sq) => {
            const label = t(sq.en, sq.ar);
            const active = effectiveQuery === label;
            return (
              <button
                key={sq.en}
                type="button"
                onClick={() => setCustomQuery(label)}
                className={`min-h-[40px] px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? "bg-obsidian text-white border-obsidian"
                    : "bg-alabaster text-obsidian border-black/10 hover:border-gold-text"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="divide-y divide-black/8 gallery-sheet rounded-2xl overflow-hidden">
        {todayHits.length > 0 && (
          <article className="p-5 sm:p-6 space-y-2">
            <span className="font-mono text-xs font-semibold text-teal uppercase">
              {t("Today at GEM · live schedule", "اليوم في المتحف · الجدول المباشر")}
            </span>
            <ul className="space-y-1.5">
              {todayHits.map(({ event, nextStartMin, liveNow }) => {
                const where = event.zoneId ? zoneLabel.get(event.zoneId) : undefined;
                return (
                  <li key={event.id} className="text-sm text-stone leading-relaxed">
                    <span className="font-mono tabular-nums font-semibold text-obsidian me-2">
                      {liveNow ? t("Now", "الآن") : formatClock(nextStartMin)}
                    </span>
                    <strong className="text-obsidian">{t(event.title_en, event.title_ar)}</strong>
                    {where && t(` — ${where.label_en}`, ` — ${where.label_ar}`)}
                    {". "}
                    {t(event.note_en, event.note_ar)}
                  </li>
                );
              })}
            </ul>
          </article>
        )}
        {effectiveQuery.trim().length > 0 && results.length === 0 && todayHits.length === 0 ? (
          <div className="p-6 space-y-1.5">
            <h2 className="font-editorial font-bold text-lg text-obsidian">
              {t("Abstention — No Verified Source Match", "امتناع — لا يوجد مصدر موثق مطابق")}
            </h2>
            <p className="text-sm text-stone max-w-[65ch]">
              {t(
                "To prevent historical misinformation (R1), BARDY never invents answers outside approved GEM records. Check tickets.gem.eg or ask a GEM staff member.",
                "حرصاً على الدقة التاريخية، لا يخترع بردي إجابات خارج السجلات المعتمدة. راجع tickets.gem.eg أو اسأل فريق المتحف."
              )}
            </p>
          </div>
        ) : (
          results.map((hit) => (
            <article key={hit.id} className="p-5 sm:p-6 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-teal uppercase">
                  {hit.source_type} · {hit.id}
                </span>
                <span className="font-mono text-stone tabular-nums">
                  {Math.round(hit.score * 100)}% {t("match", "تطابق")}
                </span>
              </div>
              <h2 className="font-editorial font-bold text-lg text-obsidian">
                {t(hit.title_en, hit.title_ar)}
              </h2>
              <p className="text-sm text-stone leading-relaxed max-w-[68ch]">
                {t(hit.body_en, hit.body_ar)}
              </p>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
