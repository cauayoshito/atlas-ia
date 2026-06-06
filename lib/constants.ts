import type {
  AgeBracket,
  Gender,
  GrowthSector,
  ImpactScore,
  TrustLevel,
  UsageFrequency,
} from "@/types/atlas";

// ============================================================
// Color palette (hex — for Recharts/SVG where Tailwind classes
// don't apply). Mirrors tailwind.config.ts tokens.
// ============================================================

export const COLORS = {
  bg: "#0e0e1a",
  surface: "#16162a",
  surface2: "#1e1e35",
  border: "#1e1e35",
  text: "#f1f0ff",
  muted: "#6b6b8a",
  violet400: "#a78bfa",
  violet500: "#8b5cf6",
  violet600: "#7c3aed",
  violet700: "#6d28d9",
  green: "#10b981",
  red: "#ef4444",
  gold: "#c9a84c",
} as const;

// ============================================================
// Global Recharts config (shared across every chart — BLOCO 5)
// ============================================================

export const CHART = {
  grid: { stroke: COLORS.border, strokeDasharray: "3 3" },
  axisTick: { fill: COLORS.muted, fontSize: 11 },
  tooltipContentStyle: {
    background: COLORS.surface,
    border: `1px solid ${COLORS.border}`,
    borderRadius: "8px",
    color: COLORS.text,
  },
} as const;

// ============================================================
// Enum labels (display strings)
// ============================================================

export const FREQUENCY_LABELS: Record<UsageFrequency, string> = {
  "Várias vezes ao dia": "Várias vezes ao dia",
  "Uma vez por dia": "Uma vez por dia",
  "Algumas vezes por semana": "Algumas vezes por semana",
  "Algumas vezes por mês": "Algumas vezes por mês",
  Raramente: "Raramente",
};

export const TRUST_LABELS: Record<TrustLevel, string> = {
  "Sim, totalmente": "Sim, totalmente",
  "Parcialmente, depende do contexto": "Parcialmente",
  "Ainda não confio": "Ainda não confio",
  "Não confio": "Não confio",
};

export const SECTOR_LABELS: Record<GrowthSector, string> = {
  "Trabalho e automação": "Trabalho e automação",
  "Arte e criatividade": "Arte e criatividade",
  Saúde: "Saúde",
  Entretenimento: "Entretenimento",
  Segurança: "Segurança",
  Educação: "Educação",
};

export const AGE_LABELS: Record<AgeBracket, string> = {
  "Menos de 18 anos": "<18",
  "18 a 24 anos": "18–24",
  "25 a 34 anos": "25–34",
  "35 a 44 anos": "35–44",
  "45 a 54 anos": "45–54",
  "55 anos ou mais": "55+",
};

export const GENDER_LABELS: Record<Gender, string> = {
  Homem: "Homem",
  Mulher: "Mulher",
  Outro: "Outro",
  "Prefiro não dizer": "Prefiro não dizer",
};

// ============================================================
// Chart color maps per enum
// ============================================================

export const TRUST_COLORS: Record<TrustLevel, string> = {
  "Parcialmente, depende do contexto": COLORS.violet600,
  "Sim, totalmente": COLORS.green,
  "Não confio": COLORS.red,
  "Ainda não confio": COLORS.muted,
};

export const SECTOR_COLORS: Record<GrowthSector, string> = {
  "Trabalho e automação": COLORS.violet600,
  "Arte e criatividade": COLORS.gold,
  Saúde: COLORS.muted,
  Entretenimento: COLORS.muted,
  Segurança: COLORS.muted,
  Educação: COLORS.muted,
};

export const IMPACT_COLORS: Record<ImpactScore, string> = {
  1: COLORS.muted,
  2: COLORS.muted,
  3: COLORS.gold,
  4: COLORS.violet600,
  5: COLORS.violet600,
};

// ============================================================
// Survey metadata
// ============================================================

export const SURVEY_META = {
  total: 50,
  location: "Salvador, BA",
  periodStart: "2022-11",
  periodEnd: "2026-04",
  waveMonths: 42,
} as const;

// ============================================================
// AI milestone categories (Ondas page) — color per modality
// ============================================================

export interface CategoryStyle {
  /** Badge classes (bg/text/border). */
  badge: string;
  /** Solid dot/hex color for charts and legends. */
  dot: string;
}

export const EVENT_CATEGORY_STYLE: Record<string, CategoryStyle> = {
  Texto: { badge: "bg-violet-600/10 text-violet-300 border-violet-600/30", dot: COLORS.violet500 },
  Imagem: { badge: "bg-pink-500/10 text-pink-300 border-pink-500/30", dot: "#ec4899" },
  "Código aberto": { badge: "bg-green/10 text-green border-green/30", dot: COLORS.green },
  Vídeo: { badge: "bg-sky-500/10 text-sky-300 border-sky-500/30", dot: "#0ea5e9" },
  Multimodal: { badge: "bg-gold/10 text-gold border-gold/30", dot: COLORS.gold },
  Raciocínio: { badge: "bg-indigo-500/10 text-indigo-300 border-indigo-500/30", dot: "#6366f1" },
  "Baixo custo": { badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30", dot: "#10b981" },
  Agentes: { badge: "bg-orange-500/10 text-orange-300 border-orange-500/30", dot: "#f97316" },
};

export const CATEGORY_FALLBACK: CategoryStyle = {
  badge: "bg-surface2 text-muted border-border",
  dot: COLORS.muted,
};

export function categoryStyle(category: string): CategoryStyle {
  return EVENT_CATEGORY_STYLE[category] ?? CATEGORY_FALLBACK;
}
