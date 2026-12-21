import { createClient } from "@/lib/supabase/server";
import type {
  AgeBracket,
  ConcernAnalysis,
  ConcernCategory,
  ConcernQuote,
  DistributionBucket,
  FrequencyImpact,
  Gender,
  GrowthSector,
  ImpactBucket,
  ImpactScore,
  SurveyRespondent,
  TermWeight,
  TrustLevel,
  UsageFrequency,
  YearAdoption,
} from "@/types/atlas";
import {
  AGE_LABELS,
  FREQUENCY_LABELS,
  GENDER_LABELS,
  SECTOR_LABELS,
  TRUST_LABELS,
} from "@/lib/constants";

// ------------------------------------------------------------
// Row mapping (snake_case DB -> camelCase domain)
// ------------------------------------------------------------

// Colunas lidas explicitamente (nunca `select *`). A lista só contém
// campos sem identificação direta e existe tanto no schema antigo quanto
// no anonimizado (migration 005), então o app não expõe nomes mesmo que
// rode antes da migration ser aplicada.
const SURVEY_COLUMNS =
  "id, age_bracket, gender, start_year, first_tool, frequency, environments, tools, productivity_impact, growth_sector, trust, main_concern";

interface SurveyRow {
  id: number;
  age_bracket: string;
  gender: string;
  start_year: number;
  first_tool: string | null;
  frequency: string;
  environments: string[];
  tools: string[];
  productivity_impact: number;
  growth_sector: string;
  trust: string;
  main_concern: string | null;
}

/** Mesmo formato da coluna gerada `respondent_code` no banco: R001, R002… */
export function toRespondentCode(id: number): string {
  return `R${String(id).padStart(3, "0")}`;
}

function mapRow(r: SurveyRow): SurveyRespondent {
  return {
    id: r.id,
    respondentCode: toRespondentCode(r.id),
    ageBracket: r.age_bracket as AgeBracket,
    gender: r.gender as Gender,
    startYear: r.start_year,
    firstTool: r.first_tool ?? "",
    frequency: r.frequency as UsageFrequency,
    environments: r.environments ?? [],
    tools: r.tools ?? [],
    productivityImpact: r.productivity_impact as ImpactScore,
    growthSector: r.growth_sector as GrowthSector,
    trust: r.trust as TrustLevel,
    mainConcern: r.main_concern ?? "",
  };
}

async function fetchAll(): Promise<SurveyRespondent[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("survey_respondents")
    .select(SURVEY_COLUMNS)
    .order("id", { ascending: true });

  if (error) throw new Error(`survey.service: ${error.message}`);
  return (data as SurveyRow[]).map(mapRow);
}

// Generic counter -> sorted distribution with percentages.
function distribution<T extends string>(
  rows: SurveyRespondent[],
  pick: (r: SurveyRespondent) => T,
  label: (key: T) => string
): DistributionBucket<T>[] {
  const total = rows.length || 1;
  const counts = new Map<T, number>();
  for (const r of rows) {
    const k = pick(r);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([key, count]) => ({
      key,
      label: label(key),
      count,
      percent: Math.round((count / total) * 1000) / 10,
    }))
    .sort((a, b) => b.count - a.count);
}

// ------------------------------------------------------------
// Public service functions
// ------------------------------------------------------------

export async function getTotalRespondents(): Promise<number> {
  const supabase = createClient();
  const { count, error } = await supabase
    .from("survey_respondents")
    .select("id", { count: "exact", head: true });
  if (error) throw new Error(`survey.service: ${error.message}`);
  return count ?? 0;
}

export async function getFrequencyDistribution(): Promise<
  DistributionBucket<UsageFrequency>[]
> {
  const rows = await fetchAll();
  return distribution(rows, (r) => r.frequency, (k) => FREQUENCY_LABELS[k]);
}

export async function getTrustDistribution(): Promise<
  DistributionBucket<TrustLevel>[]
> {
  const rows = await fetchAll();
  return distribution(rows, (r) => r.trust, (k) => TRUST_LABELS[k]);
}

export async function getSectorGrowth(): Promise<
  DistributionBucket<GrowthSector>[]
> {
  const rows = await fetchAll();
  return distribution(
    rows,
    (r) => r.growthSector,
    (k) => SECTOR_LABELS[k] ?? k
  );
}

export async function getAgeDistribution(): Promise<
  DistributionBucket<AgeBracket>[]
> {
  const rows = await fetchAll();
  return distribution(rows, (r) => r.ageBracket, (k) => AGE_LABELS[k] ?? k);
}

export async function getGenderDistribution(): Promise<
  DistributionBucket<Gender>[]
> {
  const rows = await fetchAll();
  return distribution(rows, (r) => r.gender, (k) => GENDER_LABELS[k] ?? k);
}

export async function getAdoptionByYear(): Promise<YearAdoption[]> {
  const rows = await fetchAll();
  const counts = new Map<number, number>();
  for (const r of rows) counts.set(r.startYear, (counts.get(r.startYear) ?? 0) + 1);
  return Array.from(counts.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => a.year - b.year);
}

export async function getProductivityImpact(): Promise<ImpactBucket[]> {
  const rows = await fetchAll();
  const counts = new Map<ImpactScore, number>();
  for (const r of rows)
    counts.set(r.productivityImpact, (counts.get(r.productivityImpact) ?? 0) + 1);
  const scores: ImpactScore[] = [1, 2, 3, 4, 5];
  return scores.map((score) => ({ score, count: counts.get(score) ?? 0 }));
}

/** Full list (for tables / filters in BLOCO 6). */
export async function getRespondents(): Promise<SurveyRespondent[]> {
  return fetchAll();
}

export interface OverviewKpis {
  /** % que usa IA pelo menos uma vez ao dia. */
  dailyUsagePct: number;
  /** Impacto médio na produtividade (1–5). */
  avgImpact: number;
  /** % com confiança condicional ("Parcialmente"). */
  conditionalTrustPct: number;
  /** Setor de maior crescimento esperado + sua %. */
  topSector: string;
  topSectorPct: number;
}

const DAILY: UsageFrequency[] = ["Várias vezes ao dia", "Uma vez por dia"];
const round1 = (n: number) => Math.round(n * 10) / 10;

export async function getOverviewKpis(): Promise<OverviewKpis> {
  const rows = await fetchAll();
  const total = rows.length || 1;

  const daily = rows.filter((r) => DAILY.includes(r.frequency)).length;
  const avg =
    rows.reduce((sum, r) => sum + r.productivityImpact, 0) / total;
  const conditional = rows.filter(
    (r) => r.trust === "Parcialmente, depende do contexto"
  ).length;

  const sectorCounts = new Map<string, number>();
  for (const r of rows)
    sectorCounts.set(r.growthSector, (sectorCounts.get(r.growthSector) ?? 0) + 1);
  const [topSector, topCount] = Array.from(sectorCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  )[0];

  return {
    dailyUsagePct: round1((daily / total) * 100),
    avgImpact: Math.round(avg * 100) / 100,
    conditionalTrustPct: round1((conditional / total) * 100),
    topSector,
    topSectorPct: round1((topCount / total) * 100),
  };
}

// ------------------------------------------------------------
// Cross analysis: usage frequency × productivity impact
// ------------------------------------------------------------

const FREQUENCY_ORDER: UsageFrequency[] = [
  "Várias vezes ao dia",
  "Uma vez por dia",
  "Algumas vezes por semana",
  "Algumas vezes por mês",
  "Raramente",
];

export async function getFrequencyImpact(): Promise<FrequencyImpact[]> {
  const rows = await fetchAll();
  return FREQUENCY_ORDER.map((frequency) => {
    const group = rows.filter((r) => r.frequency === frequency);
    const avg =
      group.length === 0
        ? 0
        : group.reduce((s, r) => s + r.productivityImpact, 0) / group.length;
    return {
      frequency,
      label: FREQUENCY_LABELS[frequency],
      count: group.length,
      avgImpact: Math.round(avg * 100) / 100,
    };
  });
}

// ------------------------------------------------------------
// Concern analysis: classify open-text, extract terms + quotes
// ------------------------------------------------------------

// Ordered by priority — first matching category wins.
const CONCERN_RULES: { category: ConcernCategory; patterns: RegExp }[] = [
  {
    category: "Privacidade / Dados",
    patterns: /privacidad|dados|vazament|seguran|roub(o|ar) (de|os) dad/i,
  },
  {
    category: "Qualidade da informação",
    patterns:
      /informa|verdad|erro|errad|equivocad|fake|fale? news|fato|credibilidad|manipula|vi[eé]s|descrimina|atualiza|enganos|condizem|contexto|raciocínio próprio/i,
  },
  {
    category: "Dependência",
    patterns:
      /depend|controle|abus|exagerad|v[ií]cio|criativ|burr|aprofund|autonomia|preguiç|capacidad/i,
  },
  {
    category: "Emprego / Substituição",
    patterns:
      /substitu|emprego|desemprego|mercado|trabalh|profiss|humano|homem|m[aã]o de obra|lugar|vaga|extint|presencial|descart/i,
  },
];

function classifyConcern(text: string): ConcernCategory {
  for (const { category, patterns } of CONCERN_RULES) {
    if (patterns.test(text)) return category;
  }
  return "Outros";
}

const STOPWORDS = new Set([
  "a","o","os","as","de","da","do","das","dos","e","em","no","na","nos","nas",
  "que","com","para","por","um","uma","uns","umas","se","ao","aos","à","às",
  "the","of","mais","menos","muito","ser","será","sua","seu","suas","seus",
  "como","não","nao","sem","ou","pode","podem","está","ela","ele","eles","elas",
  "minha","meu","meus","isso","esse","essa","ter","tem","sobre","certa","forma",
  "algumas","alguns","pessoas","gente","coisas","fica","mais","nenhum","nenhuma",
  "vida","sei","tenho","preocupação","preocupacao","ia",
]);

const NORMALIZE: Record<string, string> = {
  substituir: "substituição",
  substituição: "substituição",
  substituido: "substituição",
  empregos: "emprego",
  dado: "dados",
  trabalhos: "trabalho",
  profissões: "profissão",
  profissionais: "profissão",
  humanos: "humano",
};

function extractTerms(texts: string[], limit = 22): TermWeight[] {
  const counts = new Map<string, number>();
  for (const raw of texts) {
    const words = raw
      .toLowerCase()
      .normalize("NFC")
      .replace(/[^\p{L}\s]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
    for (const w of words) {
      const term = NORMALIZE[w] ?? w;
      counts.set(term, (counts.get(term) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([text, weight]) => ({ text, weight }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, limit);
}

export async function getConcernAnalysis(): Promise<ConcernAnalysis> {
  const rows = await fetchAll();
  const withText = rows.filter((r) => r.mainConcern.trim().length > 0);
  const total = withText.length || 1;

  const counts = new Map<ConcernCategory, number>();
  const byCategory = new Map<ConcernCategory, ConcernQuote[]>();
  for (const r of withText) {
    const category = classifyConcern(r.mainConcern);
    counts.set(category, (counts.get(category) ?? 0) + 1);
    const list = byCategory.get(category) ?? [];
    list.push({ id: r.id, text: r.mainConcern, category });
    byCategory.set(category, list);
  }

  const ORDER: ConcernCategory[] = [
    "Emprego / Substituição",
    "Qualidade da informação",
    "Privacidade / Dados",
    "Dependência",
    "Outros",
  ];

  const categories = ORDER.filter((c) => (counts.get(c) ?? 0) > 0).map((key) => ({
    key,
    label: key,
    count: counts.get(key) ?? 0,
    percent: Math.round(((counts.get(key) ?? 0) / total) * 1000) / 10,
  }));

  // One representative quote per category (longest, most substantive).
  const quotes: ConcernQuote[] = ORDER.flatMap((c) => {
    const list = (byCategory.get(c) ?? [])
      .filter((q) => q.text.length > 14)
      .sort((a, b) => b.text.length - a.text.length);
    return list.slice(0, 2);
  });

  return {
    categories,
    terms: extractTerms(withText.map((r) => r.mainConcern)),
    quotes,
  };
}
