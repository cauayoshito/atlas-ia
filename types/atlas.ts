// ============================================================
// Atlas IA — domain types
// ============================================================

// ----- Enums (string unions matching survey data) -----

export type AgeBracket =
  | "Menos de 18 anos"
  | "18 a 24 anos"
  | "25 a 34 anos"
  | "35 a 44 anos"
  | "45 a 54 anos"
  | "55 anos ou mais";

export type Gender = "Homem" | "Mulher" | "Outro" | "Prefiro não dizer";

export type UsageFrequency =
  | "Várias vezes ao dia"
  | "Uma vez por dia"
  | "Algumas vezes por semana"
  | "Algumas vezes por mês"
  | "Raramente";

export type TrustLevel =
  | "Sim, totalmente"
  | "Parcialmente, depende do contexto"
  | "Ainda não confio"
  | "Não confio";

export type GrowthSector =
  | "Trabalho e automação"
  | "Arte e criatividade"
  | "Saúde"
  | "Entretenimento"
  | "Segurança"
  | "Educação";

/** Productivity impact, 1–5 Likert scale. */
export type ImpactScore = 1 | 2 | 3 | 4 | 5;

// ----- Core entities -----

export interface SurveyRespondent {
  id: number;
  /** Código anônimo estável (R001…R065). Nunca armazenamos nomes. */
  respondentCode: string;
  ageBracket: AgeBracket;
  gender: Gender;
  startYear: number;
  firstTool: string;
  frequency: UsageFrequency;
  environments: string[];
  tools: string[];
  productivityImpact: ImpactScore;
  growthSector: GrowthSector;
  trust: TrustLevel;
  mainConcern: string;
}

export type WavePhase = 1 | 2 | 3 | 4;

export interface WaveDataPoint {
  /** ISO month, e.g. "2022-11". */
  month: string;
  /** Relative search/adoption interest, 0–100. */
  value: number;
  phase: WavePhase;
}

export interface EventMarker {
  id: number;
  /** ISO month the event lands on. */
  month: string;
  label: string;
  description: string;
  /** Modality / theme, e.g. "Texto", "Imagem", "Código aberto". */
  category: string;
  phase: WavePhase;
  /** True for the milestone that defines the phase (drives chart markers). */
  isPrimary: boolean;
}

// ----- Aggregations returned by services -----

export interface DistributionBucket<T extends string = string> {
  key: T;
  label: string;
  count: number;
  percent: number;
}

export interface YearAdoption {
  year: number;
  count: number;
}

export interface ImpactBucket {
  score: ImpactScore;
  count: number;
}

export interface CrossTab {
  rowKey: string;
  colKey: string;
  count: number;
}

// ----- Concerns (BLOCO 6) -----

export type ConcernCategory =
  | "Emprego / Substituição"
  | "Privacidade / Dados"
  | "Qualidade da informação"
  | "Dependência"
  | "Outros";

export interface TermWeight {
  text: string;
  weight: number;
}

/**
 * Citação de preocupação. Exibida sem código nem atributos do
 * respondente, para que o texto livre não possa ser ligado a uma
 * linha da tabela de respondentes.
 */
export interface ConcernQuote {
  id: number;
  text: string;
  category: ConcernCategory;
}

export interface ConcernAnalysis {
  categories: DistributionBucket<ConcernCategory>[];
  terms: TermWeight[];
  quotes: ConcernQuote[];
}

// ----- Cross analysis (BLOCO 6) -----

export interface FrequencyImpact {
  frequency: UsageFrequency;
  label: string;
  count: number;
  avgImpact: number;
}

// ----- Wave phases (BLOCO 6) -----

export interface PhaseSummary {
  phase: WavePhase;
  name: string;
  periodStart: string;
  periodEnd: string;
  triggerLabel: string;
  triggerDescription: string;
  /** All milestones that happened during the phase. */
  milestones: { label: string; category: string }[];
  /** Average wave interest during the phase. */
  avgInterest: number;
  /** Interest delta from phase start to end. */
  searchLift: number;
}
