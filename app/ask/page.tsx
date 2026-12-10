"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useBardySession } from "../../lib/scrollStore";
import { findFastestNeedRelief } from "../../lib/artifactMatchingEngine";
import { buildUberDeepLink, EGYPT_NEXT_DESTINATIONS } from "../../lib/egyptNextDestinations";
import { searchGrounded } from "../../lib/search";
import { useLang } from "../../lib/i18n";
import { allNavNodes } from "../../lib/router";
import { formatClock, happeningAt } from "../../lib/scenicProfiles";
import { useNow } from "../../components/HappeningNowStrip";

const TODAY_RE = /happening|today|right now|schedule|event|اليوم|الآن|يحدث|عرض|فعاليات/i;
const HOLOLENS_RE = /hololens|holo lens|mixed reality|\bvr\b|\bmr\b|هولولنز|الواقع المختلط|الواقع الافتراضي/i;
const zoneLabel = new Map(allNavNodes.map((n) => [n.id, n]));
const FOOD_RE = /eat|food|hungry|restaurant|caf[eé]|coffee|lunch|snack|dining|أكل|طعام|جائع|جوعان|مطعم|مطاعم|مقهى|قهوة|غداء/i;
const RESTROOM_RE = /restroom|toilet|bathroom|\bwc\b|washroom|حمام|دورة مياه|دورات المياه|تواليت/i;
const MUST_SEE_RE = /miss|must[- ]see|highlight|best|top|لا يفوت|لا تفوت|أهم|أبرز|أفضل/i;
const MUMMY_RE = /mumm|مومياء|مومياوات|المومياوات/i;

/** "1 hour left" / "30 min" / "ساعة" / "نصف ساعة" → minutes, or null */
function parseMinutesLeft(q: string): number | null {
  const s = q.toLowerCase();
  if (!/left|remain|only|have|متبق|باقي|بقي|عندي|لدي|فقط/.test(s)) return null;
  if (/half an hour|نصف ساعة|نص ساعة/.test(s)) return 30;
  const h = s.match(/(\d+(?:\.\d+)?)\s*(?:h\b|hr|hour|ساعة|ساعات)/);
  if (h) return Math.round(Math.min(4, Math.max(0.25, parseFloat(h[1]))) * 60);
  const m = s.match(/(\d+)\s*(?:m\b|min|دقيقة|دقائق|د\b)/);
  if (m) return Math.min(240, Math.max(15, parseInt(m[1], 10)));
  if (/an hour|one hour|ساعة واحدة|ساعة/.test(s)) return 60;
  return null;
}

interface AssistCard {
  id: string;
  en: string;
  ar: string;
  action?: { en: string; ar: string; run?: () => void; href?: string };
}

const SAMPLE_QUERIES = [
  { en: "Are the Royal Mummies at GEM?", ar: "هل المومياوات الملكية في المتحف؟" },
  { en: "Wheelchair accessible?", ar: "هل المتحف مجهز للكراسي المتحركة؟" },
  { en: "Evening hours", ar: "ما الأيام المسائية؟" },
  { en: "Photography rules", ar: "قواعد التصوير داخل القاعات" },
  { en: "Restaurants and food", ar: "المطاعم والمقاهي" },
  { en: "Tutankhamun mask", ar: "القناع الذهبي لتوت عنخ آمون" },
  { en: "What is happening today?", ar: "ماذا يحدث اليوم؟" },
  { en: "Where is HoloLens?", ar: "أين تجربة هولولنز؟" },
  { en: "Where can I eat?", ar: "أين يمكنني الأكل؟" },
  { en: "I only have 1 hour left", ar: "تبقى لي ساعة واحدة فقط" },
  { en: "What shouldn't I miss?", ar: "ما الذي لا يجب أن يفوتني؟" },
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
  const router = useRouter();
  const { plan, state, artifactMatch, triggerPivot, replanRemaining, updateInput } = useBardySession();

  // Where the visitor is now: last walked stop, else the first stop of their plan
  const lastIdx = plan.stops.map((s) => state.completedZoneIds.includes(s.zoneId)).lastIndexOf(true);
  const hereIdx = Math.max(0, lastIdx);
  const hereZone = plan.stops[hereIdx]?.zoneId ?? "GATE2";
  const walked = plan.stops.slice(0, lastIdx + 1).map((s) => s.zoneId);
  const name = (id: string) => {
    const n = zoneLabel.get(id);
    return n ? { en: n.label_en, ar: n.label_ar } : { en: id, ar: id };
  };

  const assists: AssistCard[] = [];
  const q = effectiveQuery;
  if (FOOD_RE.test(q)) {
    const relief = findFastestNeedRelief(hereZone, "hungry", state.input.accessibilityFlags.stepFree, state.completedZoneIds);
    const to = name(relief?.zoneId ?? "COMM");
    assists.push({
      id: "food",
      en: `10 cafés and restaurants (Zooba, 30 North and more) are inside the complex. Nearest from ${name(hereZone).en}: ${to.en}.`,
      ar: `يضم المجمع 10 مقاهٍ ومطاعم (زوبة و30 نورث وغيرها). الأقرب من ${name(hereZone).ar}: ${to.ar}.`,
      action: relief
        ? {
            en: `Route to ${to.en} now (${relief.walkMin} min)`,
            ar: `اذهب إلى ${to.ar} الآن (${relief.walkMin} د)`,
            run: () => {
              triggerPivot("hungry", hereZone, hereIdx);
              router.push("/journey/");
            },
          }
        : undefined,
    });
  }
  const minutesLeft = parseMinutesLeft(q);
  if (minutesLeft) {
    assists.push({
      id: "time",
      en: `With ${minutesLeft} min left, SESH keeps only your highest-value remaining halls and protects the walk back to Gate 2.`,
      ar: `مع ${minutesLeft} دقيقة متبقية، يحتفظ سِش بأهم القاعات المتبقية لك ويضمن وقت العودة إلى بوابة 2.`,
      action: {
        en: `Trim my walk to ${minutesLeft} min`,
        ar: `اختصر جولتي إلى ${minutesLeft} دقيقة`,
        run: () => {
          replanRemaining(walked, { minutesLeft });
          router.push("/journey/");
        },
      },
    });
  }
  if (MUST_SEE_RE.test(q)) {
    const top = plan.stops.filter((s) => !s.isRestBreak).sort((a, b) => b.utilityScore - a.utilityScore).slice(0, 3);
    const topArtifactZone = artifactMatch.ranked[0]?.artifact.zoneId;
    const missing = topArtifactZone && !plan.stops.some((s) => s.zoneId === topArtifactZone) ? topArtifactZone : null;
    assists.push({
      id: "must",
      en: `Your must-sees today, ranked for your profile: ${top.map((s) => name(s.zoneId).en).join(", ")}.`,
      ar: `أهم ما يجب أن تراه اليوم حسب ملفك: ${top.map((s) => name(s.zoneId).ar).join("، ")}.`,
      action: missing
        ? {
            en: `Add ${name(missing).en} (your #1 artifact match) to my walk`,
            ar: `أضف ${name(missing).ar} (أعلى تطابق لك) إلى جولتي`,
            run: () => updateInput({ addedZoneIds: [...(state.input.addedZoneIds ?? []), missing] }),
          }
        : { en: "Open my walk", ar: "افتح جولتي", run: () => router.push("/journey/") },
    });
  }
  if (MUMMY_RE.test(q)) {
    const nmec = EGYPT_NEXT_DESTINATIONS.find((d) => d.id === "nmec_mummies");
    if (nmec) {
      assists.push({
        id: "nmec",
        en: `The Royal Mummies are at NMEC in Fustat, not at GEM (separate ticket). It is about ${nmec.driveMin} by car from Gate 2.`,
        ar: `المومياوات الملكية في المتحف القومي للحضارة بالفسطاط وليست في المتحف الكبير (تذكرة منفصلة). المسافة حوالي ${nmec.driveMin} بالسيارة من بوابة 2.`,
        action: {
          en: "Book an Uber to NMEC Fustat",
          ar: "احجز أوبر إلى متحف الحضارة بالفسطاط",
          href: buildUberDeepLink({ direction: "from_gem", placeLabel: nmec.name_en, lat: nmec.lat, lng: nmec.lng }),
        },
      });
    }
  }
  if (RESTROOM_RE.test(q)) {
    assists.push({
      id: "restroom",
      en: "GEM has accessible restrooms (FAQ-007), but exact restroom locations are not in SESH's verified offline data yet, so we won't guess. Any GEM staff member at a gallery entrance can point you to the nearest one.",
      ar: "يوفر المتحف دورات مياه ميسّرة، لكن مواقعها الدقيقة غير موجودة بعد في بيانات سِش الموثقة، لذلك لن نخمّن. أي موظف عند مدخل القاعة سيرشدك إلى الأقرب.",
    });
  }
  const now = useNow();
  const wantsHololens = HOLOLENS_RE.test(effectiveQuery);
  // Same single source as the home & /journey strips (lib/scenicProfiles TODAY_AT_GEM)
  const todayHits =
    now && (wantsHololens || TODAY_RE.test(effectiveQuery))
      ? happeningAt(now).filter((h) => !wantsHololens || h.event.id === "mr_pyramids")
      : [];
  // When an intent card already answers, drop weak keyword-overlap hits (e.g. stopword matches)
  const shownResults = assists.length > 0 || todayHits.length > 0 ? results.filter((r) => r.score >= 0.5) : results;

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
        {assists.map((a) => (
          <article key={a.id} className="p-5 sm:p-6 space-y-3">
            <p className="text-sm text-obsidian leading-relaxed max-w-[68ch]">{t(a.en, a.ar)}</p>
            {a.action?.href ? (
              <a
                href={a.action.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] px-4 rounded-full text-xs font-semibold bg-obsidian text-white"
              >
                {t(a.action.en, a.action.ar)}
              </a>
            ) : a.action ? (
              <button
                type="button"
                onClick={a.action.run}
                className="min-h-[44px] px-4 rounded-full text-xs font-semibold bg-obsidian text-white cursor-pointer"
              >
                {t(a.action.en, a.action.ar)}
              </button>
            ) : null}
          </article>
        ))}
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
        {effectiveQuery.trim().length > 0 && results.length === 0 && todayHits.length === 0 && assists.length === 0 ? (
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
          shownResults.map((hit) => (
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
