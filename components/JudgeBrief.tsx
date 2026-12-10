"use client";

import { useRef } from "react";
import { useLang } from "../lib/i18n";
import { simulateSurgeImpact } from "../lib/bardyMath";

type Line = readonly [en: string, ar: string];

const BUILT: Line[] = [
  ["Personal journey planner: 10-archetype cosine + 24D IDF artifact matcher + time-budgeted orienteering. Deterministic, runs on the phone, $0 per query.", "مخطط رحلة شخصي: تصنيف 10 أنماط + مطابقة آثار بـ24 بُعداً + تحسين مسار حسب الوقت. حتمي، يعمل على الهاتف، بتكلفة صفرية."],
  ["Adapts to time, interests, age, group, accessibility and Visit #2, and replans mid-visit: hungry, tired, crowded, running out of time, changed my mind.", "يتكيف مع الوقت والاهتمامات والعمر والمجموعة وإتاحة الوصول والزيارة الثانية، ويعيد التخطيط أثناء الزيارة."],
  ["Step-free scenic Dijkstra over an 18-node GEM indoor graph behind a HERE Indoor Routing–ready adapter.", "توجيه ميسّر على رسم داخلي من 18 نقطة عبر واجهة جاهزة لـ HERE."],
  ["\"What's happening now\" schedule and a grounded Q&A that abstains instead of guessing.", "جدول \"ماذا يحدث الآن\" وأسئلة وأجوبة موثقة تمتنع بدلاً من التخمين."],
  ["Offline PWA (all 5 screens and images precached), full EN/AR RTL, large text.", "تطبيق ويب يعمل دون إنترنت بالكامل، عربي/إنجليزي، خط كبير."],
  ["1-of-1 BARDY papyrus keepsake (PNG + print) with an FNV-1a signature.", "بردية BARDY فريدة (صورة وطباعة) بتوقيع رقمي."],
];

const SIMULATED: Line[] = [
  ["Ticket checkout and Gate 2 QR (decorative), Uber bookings (deep link only), Google sign-in (3 sample profiles, no real OAuth).", "الدفع ورمز QR (شكلي)، حجز أوبر (رابط فقط)، تسجيل جوجل (3 ملفات تجريبية)."],
  ["Photo compass uses graph bearings + device compass (no UWB yet). Voice uses the browser's speech engine, not a cloud AI.", "بوصلة الصور تعتمد على الرسم وبوصلة الجهاز (بدون UWB بعد). الصوت من محرك المتصفح."],
  ["Crowd levels, leaderboard ranks and event session times are sample data.", "مستويات الزحام والترتيب ومواعيد الجلسات بيانات تجريبية."],
];

const CONCEPTUAL: Line[] = [
  ["HERE Indoor SDK live positioning and UWB anchors in galleries.", "تحديد الموقع المباشر عبر HERE ومراسي UWB."],
  ["tickets.gem.eg booking webhook and a live GEM events feed.", "ربط حجز tickets.gem.eg وبث مباشر لفعاليات المتحف."],
  ["Anonymous live crowd feed (Wi-Fi counts), Gate 2 BARDY print bar and jewelry engraving partner.", "بث زحام مجهول الهوية، ركن طباعة البردية عند بوابة 2، وشريك نقش المجوهرات."],
];

const PRICES: Line[] = [
  ["Printed BARDY papyrus — 220 EGP", "بردية BARDY مطبوعة — 220 ج.م"],
  ["Cartouche necklace — 390 EGP everyday / 1,450 EGP 18k gold", "قلادة خرطوش — 390 ج.م يومية / 1,450 ج.م ذهب 18"],
  ["Cartouche cuff — 450 EGP everyday / 1,850 EGP 18k gold", "سوار خرطوش — 450 ج.م يومي / 1,850 ج.م ذهب 18"],
  ["Gate 2 bundle (25% off) — 890 EGP everyday / 2,650 EGP 18k gold", "باقة بوابة 2 (خصم 25%) — 890 ج.م / 2,650 ج.م"],
];

function List({ items }: { items: Line[] }) {
  const { t } = useLang();
  return (
    <ul className="list-disc ps-5 space-y-1 text-sm text-stone leading-relaxed">
      {items.map(([en, ar]) => (
        <li key={en}>{t(en, ar)}</li>
      ))}
    </ul>
  );
}

export function JudgeBrief() {
  const { t } = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const model = simulateSurgeImpact(20000);

  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="min-h-[32px] text-[11px] font-semibold text-stone underline hover:text-obsidian cursor-pointer"
      >
        {t("Judge & Architecture Brief", "ملخص التحكيم والبنية")}
      </button>
      <dialog
        ref={ref}
        aria-labelledby="judge-brief-title"
        className="w-[min(680px,calc(100vw-2rem))] max-h-[85vh] rounded-2xl p-0 backdrop:bg-black/50 m-auto"
      >
        <div className="p-5 sm:p-6 space-y-5 bg-alabaster text-obsidian">
          <div className="flex items-start justify-between gap-3">
            <h2 id="judge-brief-title" className="font-editorial text-2xl font-bold">
              {t("SESH (𓏞) & BARDY — Judge & Architecture Brief", "سِش (𓏞) وبردي — ملخص التحكيم والبنية")}
            </h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="min-h-[44px] min-w-[44px] rounded-full border border-black/12 bg-white text-sm font-semibold cursor-pointer"
              aria-label={t("Close", "إغلاق")}
            >
              ✕
            </button>
          </div>

          <section className="space-y-2">
            <h3 className="text-sm font-bold text-teal">{t("Built & live now", "منفّذ ويعمل الآن")}</h3>
            <List items={BUILT} />
          </section>
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-gold-text">{t("Simulated in this demo", "محاكاة في هذا العرض")}</h3>
            <List items={SIMULATED} />
          </section>
          <section className="space-y-2">
            <h3 className="text-sm font-bold text-terracotta">{t("Conceptual — needs GEM / partner integration", "مفاهيمي — يحتاج تكاملاً مع المتحف والشركاء")}</h3>
            <List items={CONCEPTUAL} />
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-bold">{t("Business & operational case", "الجدوى التجارية والتشغيلية")}</h3>
            <List items={PRICES} />
            <p className="text-sm text-stone leading-relaxed">
              {t(
                `Pilot hypothesis at 20,000 visitors/day (5.2M/yr): 5.5% BARDY conversion ≈ ${model.papyrusAnnualEgpM}M EGP/yr; a 20 EGP Gate 2 ride-hailing curb fee at 15% adoption ≈ ${model.uberAnnualEgpM}M EGP/yr. Running cost ≈ ${model.blendedCostPerVisitorEgp} EGP/visitor (static hosting, no AI API bill). All rates are assumptions to validate in a GEM pilot.`,
                `فرضية تجريبية عند 20,000 زائر يومياً (5.2 مليون سنوياً): تحويل 5.5% للبردية ≈ ${model.papyrusAnnualEgpM} مليون ج.م سنوياً؛ رسوم 20 ج.م لنقطة الركوب عند بوابة 2 بنسبة 15% ≈ ${model.uberAnnualEgpM} مليون ج.م. التكلفة ≈ ${model.blendedCostPerVisitorEgp} ج.م لكل زائر (استضافة ثابتة بلا فاتورة ذكاء اصطناعي). كل النسب افتراضات تُختبر في تجربة مع المتحف.`
              )}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-bold">{t("Scalability", "قابلية التوسع")}</h3>
            <p className="text-sm text-stone leading-relaxed">
              {t(
                "New galleries, exhibitions and events are data, not code: add a zone node, its edges and artifacts to the JSON files and an entry to the events schedule. No model training, no per-visitor server cost, and it keeps working offline.",
                "القاعات والمعارض والفعاليات الجديدة بيانات وليست برمجة: أضف نقطة وروابطها وآثارها إلى ملفات JSON وأضف الفعالية إلى الجدول. بلا تدريب نماذج ولا تكلفة خادم لكل زائر، ويعمل دون إنترنت."
              )}
            </p>
          </section>
        </div>
      </dialog>
    </>
  );
}
