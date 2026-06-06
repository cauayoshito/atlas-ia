import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { WaveChart } from "@/components/charts/WaveChart";
import {
  getEventMarkers,
  getPhases,
  getWaveTimeline,
} from "@/services/waves.service";
import { formatMonthLong } from "@/lib/format";
import { categoryStyle } from "@/lib/constants";
import { cn } from "@/lib/utils";

export const revalidate = 3600;

function CategoryTag({ category }: { category: string }) {
  const s = categoryStyle(category);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] font-medium",
        s.badge
      )}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: s.dot }}
      />
      {category}
    </span>
  );
}

export default async function OndasPage() {
  const [timeline, events, phases] = await Promise.all([
    getWaveTimeline(),
    getEventMarkers(),
    getPhases(),
  ]);

  const categories = Array.from(new Set(events.map((e) => e.category)));

  return (
    <div className="animate-fade-up space-y-6">
      <ChartFrame
        title="A onda da IA no cotidiano"
        subtitle="Interesse relativo de adoção · nov/2022 – abr/2026 · linhas marcam os marcos que abrem cada fase"
        height={400}
      >
        <WaveChart data={timeline} events={events} />
      </ChartFrame>

      {/* Category legend — shows the breadth beyond a single model */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted">Modalidades:</span>
        {categories.map((c) => (
          <CategoryTag key={c} category={c} />
        ))}
      </div>

      {/* Phase cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {phases.map((p) => (
          <Card key={p.phase} variant={p.phase === 4 ? "highlight" : "default"}>
            <div className="mb-2 flex items-center justify-between">
              <Badge variant="violet">Fase {p.phase}</Badge>
              <span className="text-xs text-muted">
                {formatMonthLong(p.periodStart)} – {formatMonthLong(p.periodEnd)}
              </span>
            </div>
            <h3 className="text-base font-semibold text-text">{p.name}</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              {p.triggerDescription}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.milestones.map((m) => (
                <span
                  key={m.label}
                  className="inline-flex items-center gap-1 text-[11px] text-text"
                  title={m.category}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ background: categoryStyle(m.category).dot }}
                  />
                  {m.label}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-end justify-between border-t border-border pt-3">
              <div>
                <p className="text-[11px] text-muted">Interesse médio</p>
                <p className="text-lg font-bold text-text">{p.avgInterest}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] text-muted">Variação no período</p>
                <p className="text-lg font-bold text-green">
                  {p.searchLift >= 0 ? "+" : ""}
                  {p.searchLift}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </section>

      {/* Milestones table */}
      <Card>
        <h3 className="mb-1 text-sm font-medium text-text">
          Os grandes marcos da IA
        </h3>
        <p className="mb-4 text-xs text-muted">
          De vários atores — OpenAI, Meta, Midjourney, DeepSeek — em texto,
          imagem, vídeo, código aberto, raciocínio e agentes.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-surface2 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Data</th>
                <th className="px-4 py-3 text-left font-medium">Marco</th>
                <th className="px-4 py-3 text-left font-medium">Categoria</th>
                <th className="px-4 py-3 text-left font-medium">Impacto</th>
                <th className="px-4 py-3 text-center font-medium">Fase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {events.map((e) => (
                <tr key={e.id} className="bg-surface transition-colors hover:bg-surface2/40">
                  <td className="whitespace-nowrap px-4 py-3 text-text">
                    {formatMonthLong(e.month)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-text">
                    {e.label}
                    {e.isPrimary && (
                      <span className="ml-2 align-middle text-[10px] uppercase tracking-wide text-violet-400">
                        marco-chave
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <CategoryTag category={e.category} />
                  </td>
                  <td className="px-4 py-3 text-muted">{e.description}</td>
                  <td className="px-4 py-3 text-center">
                    <Badge variant="violet">{e.phase}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
