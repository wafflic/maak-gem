import faqData from "../data/gem/faqs_and_quizzes.json";
import artifactData from "../data/gem/artifacts.json";

export interface GroundedAnswer {
  id: string;
  source_type: "faq" | "artifact";
  title_en: string;
  title_ar: string;
  body_en: string;
  body_ar: string;
  score: number;
}

const TOKEN_RE = /[\w\u0600-\u06FF]+/g;

function tokenize(text: string): Set<string> {
  const matches = text.toLowerCase().match(TOKEN_RE) ?? [];
  return new Set(matches.filter((t) => t.length > 1));
}

function overlapScore(queryTokens: Set<string>, docTokens: Set<string>): number {
  if (queryTokens.size === 0) return 0;
  let hits = 0;
  for (const token of queryTokens) {
    if (docTokens.has(token)) hits += 1;
  }
  return hits / queryTokens.size;
}

export function searchGrounded(query: string, limit = 3): GroundedAnswer[] {
  const qTokens = tokenize(query);
  if (qTokens.size === 0) return [];

  const candidates: GroundedAnswer[] = [];

  for (const faq of faqData.faqs) {
    const doc = `${faq.category} ${faq.q_en} ${faq.a_en} ${faq.q_ar} ${faq.a_ar}`;
    const score = overlapScore(qTokens, tokenize(doc));
    if (score >= 0.25) {
      candidates.push({
        id: faq.id,
        source_type: "faq",
        title_en: faq.q_en,
        title_ar: faq.q_ar,
        body_en: faq.a_en,
        body_ar: faq.a_ar,
        score,
      });
    }
  }

  for (const art of artifactData.artifacts) {
    const doc = `${art.name_en} ${art.name_ar} ${art.section} ${art.period} ${art.tags.join(" ")} ${art.description_en} ${art.description_ar}`;
    const score = overlapScore(qTokens, tokenize(doc));
    if (score >= 0.25) {
      candidates.push({
        id: art.id,
        source_type: "artifact",
        title_en: `${art.name_en} (${art.zone_id})`,
        title_ar: `${art.name_ar} (${art.zone_id})`,
        body_en: art.audio_en,
        body_ar: art.audio_ar,
        score,
      });
    }
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, limit);
}
