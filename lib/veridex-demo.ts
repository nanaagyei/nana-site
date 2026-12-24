/**
 * A browser-sized version of two Veridex steps: sparse (TF-IDF) retrieval and the citation check.
 * Questions and reference answers come from Veridex's evals/benchmark.json, passages from its sample corpus.
 */
export type Passage = { id: string; source: string; text: string };

export const PASSAGES: Passage[] = [
  {
    id: "ghana-ncd",
    source: "research.md",
    text: "In Ghana, with its limited healthcare resources, hypertension is already the leading cause of death, contributing to 15.3% of total deaths.",
  },
  {
    id: "diabetes",
    source: "diabetes_adherence.md",
    text: "Consistent adherence helps maintain glucose control. It is often improved by simple dosing plans, reminder systems, patient education, and affordable access to medication.",
  },
  {
    id: "covid-stress",
    source: "effects_of_covid-19.md",
    text: "Of the 195 students, 138 (71%) indicated increased stress and anxiety due to the COVID-19 outbreak.",
  },
  {
    id: "ehealth",
    source: "what-is-ehealth.md",
    text: "e-health is an emerging field in the intersection of medical informatics, public health and business.",
  },
  {
    id: "hypertension",
    source: "hypertension_basics.md",
    text: "Communities can reduce risk by encouraging lower sodium diets, regular physical activity, routine blood pressure screening, and follow-up care.",
  },
  {
    id: "social-media",
    source: "social-media-use-in-the-us.md",
    text: "Among Internet users, 5% participated in an online support group, 7% reported blogging, and 23% used a social networking site.",
  },
];

export type Question = { id: string; short: string; question: string; answer: string; cites: string; planted: string };

export const QUESTIONS: Question[] = [
  {
    id: "q1",
    short: "Hypertension",
    question: "What are practical steps communities can take to reduce hypertension risk?",
    answer:
      "Encourage lower sodium diets, promote regular physical activity, implement routine blood pressure screening, and ensure follow-up care.",
    cites: "hypertension",
    planted: "social-media",
  },
  {
    id: "q4",
    short: "Student stress",
    question: "What percentage of college students reported increased stress and anxiety during COVID-19?",
    answer: "71% (138 out of 195) of college students surveyed reported increased stress and anxiety due to COVID-19.",
    cites: "covid-stress",
    planted: "ehealth",
  },
  {
    id: "q3",
    short: "Diabetes",
    question: "What factors improve medication adherence in diabetes patients?",
    answer:
      "Simple dosing plans, reminder systems, patient education, and affordable access to medication all improve adherence.",
    cites: "diabetes",
    planted: "covid-stress",
  },
];

export const TOP_K = 3;

const STOP = new Set(
  "a an and are as at be by can during due for from in is it its of on or that the their to was were what which with".split(" "),
);

const tokens = (text: string) =>
  (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 1 && !STOP.has(w));

function weigh(words: string[], idf: Map<string, number>): Map<string, number> {
  const v = new Map<string, number>();
  for (const w of words) v.set(w, (v.get(w) ?? 0) + (idf.get(w) ?? 0));
  const norm = Math.hypot(...v.values()) || 1;
  for (const [w, x] of v) v.set(w, x / norm);
  return v;
}

export type Hit = { passage: Passage; score: number };

/** Ranks every passage by cosine similarity of its TF-IDF vector with the question's. */
export function retrieve(question: string, passages: Passage[] = PASSAGES): Hit[] {
  const docs = passages.map((p) => tokens(p.text));
  const idf = new Map<string, number>();
  for (const w of new Set(docs.flat())) {
    const n = docs.filter((d) => d.includes(w)).length;
    idf.set(w, Math.log((1 + docs.length) / (1 + n)) + 1);
  }
  const q = weigh(tokens(question), idf);
  return passages
    .map((passage, i) => {
      const d = weigh(docs[i]!, idf);
      let score = 0;
      for (const [w, x] of q) score += x * (d.get(w) ?? 0);
      return { passage, score };
    })
    .sort((a, b) => b.score - a.score);
}

/** What the model gets to see: the best few, leaving out passages that share nothing with the question. */
export const topHits = (hits: Hit[]) => hits.slice(0, TOP_K).filter((h) => h.score > 0);

/** A citation is valid only if the passage it names was actually retrieved. */
export function checkCitations(cited: string[], hits: Hit[]) {
  const seen = new Set(hits.map((h) => h.passage.id));
  return cited.map((id) => ({ id, valid: seen.has(id) }));
}
