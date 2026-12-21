import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getConcernAnalysis } from "@/services/survey.service";
import type { TermWeight } from "@/types/atlas";

export const revalidate = 3600;

// Map a term weight to a font size (px) within the cloud.
function cloudStyle(term: TermWeight, max: number, min: number) {
  const t = max === min ? 1 : (term.weight - min) / (max - min);
  const size = 13 + Math.round(t * 26); // 13–39px
  const opacity = 0.5 + t * 0.5;
  const color = t > 0.66 ? "var(--violet-400)" : t > 0.33 ? "var(--gold)" : "var(--muted)";
  return { fontSize: size, opacity, color };
}

const CATEGORY_VARIANT = {
  "Emprego / Substituição": "violet",
  "Qualidade da informação": "gold",
  "Privacidade / Dados": "green",
  Dependência: "red",
  Outros: "neutral",
} as const;

export default async function PreocupacoesPage() {
  const { categories, terms, quotes } = await getConcernAnalysis();
  const max = Math.max(...terms.map((t) => t.weight));
  const min = Math.min(...terms.map((t) => t.weight));

  return (
    <div className="animate-fade-up space-y-6">
      {/* Word cloud */}
      <Card>
        <h3 className="mb-1 text-sm font-medium text-text">
          O que mais preocupa
        </h3>
        <p className="mb-5 text-xs text-muted">
          Termos mais recorrentes nas respostas abertas
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 px-4 py-6">
          {terms.map((term) => {
            const s = cloudStyle(term, max, min);
            return (
              <span
                key={term.text}
                className="font-semibold leading-none transition-transform hover:scale-110"
                style={{ fontSize: s.fontSize, opacity: s.opacity, color: s.color }}
                title={`${term.weight}×`}
              >
                {term.text}
              </span>
            );
          })}
        </div>
      </Card>

      {/* Categories */}
      <Card>
        <h3 className="mb-4 text-sm font-medium text-text">
          Preocupações por categoria
        </h3>
        <div className="space-y-3">
          {categories.map((c) => (
            <div key={c.key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-text">
                  <Badge variant={CATEGORY_VARIANT[c.key]}>{c.count}</Badge>
                  {c.label}
                </span>
                <span className="text-muted">{c.percent}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface2">
                <div
                  className="h-full rounded-full bg-violet-600"
                  style={{ width: `${c.percent}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quotes */}
      <section>
        <h3 className="mb-3 text-sm font-medium text-text">
          Nas palavras dos respondentes
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {quotes.map((q) => (
            <div
              key={q.id}
              className="rounded-r-lg border-l-2 border-violet-500 bg-surface px-4 py-3"
            >
              <p className="text-sm italic text-text">“{q.text}”</p>
              <p className="mt-2 text-xs text-muted">
                — respondente anônimo · {q.category}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
