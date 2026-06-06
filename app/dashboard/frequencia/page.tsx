import { ChartFrame } from "@/components/charts/ChartFrame";
import { FreqBar } from "@/components/charts/FreqBar";
import { Card } from "@/components/ui/Card";
import { Separator } from "@/components/ui/Separator";
import {
  getAgeDistribution,
  getFrequencyDistribution,
  getFrequencyImpact,
  getGenderDistribution,
} from "@/services/survey.service";

export const revalidate = 3600;

export default async function FrequenciaPage() {
  const [freq, age, gender, cross] = await Promise.all([
    getFrequencyDistribution(),
    getAgeDistribution(),
    getGenderDistribution(),
    getFrequencyImpact(),
  ]);

  return (
    <div className="animate-fade-up space-y-6">
      <ChartFrame
        title="Frequência de uso de IA"
        subtitle="Respondentes por frequência"
        height={300}
      >
        <FreqBar data={freq} />
      </ChartFrame>

      {/* Breakdowns */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 text-sm font-medium text-text">
            Por faixa etária
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {age.map((a) => (
              <div
                key={a.key}
                className="rounded-lg border border-border bg-surface2/40 p-3 text-center"
              >
                <p className="text-2xl font-bold text-text">{a.count}</p>
                <p className="text-xs text-muted">{a.label}</p>
                <p className="mt-1 text-[11px] text-violet-400">{a.percent}%</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <h3 className="mb-4 text-sm font-medium text-text">Por gênero</h3>
          <div className="space-y-3">
            {gender.map((g) => (
              <div key={g.key}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-text">{g.label}</span>
                  <span className="text-muted">
                    {g.count} · {g.percent}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface2">
                  <div
                    className="h-full rounded-full bg-violet-600"
                    style={{ width: `${g.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* Cross analysis */}
      <Card>
        <h3 className="text-sm font-medium text-text">
          Frequência × impacto na produtividade
        </h3>
        <p className="mb-4 text-xs text-muted">
          Impacto médio (1–5) declarado por grupo de frequência
        </p>
        <Separator className="mb-4" />
        <div className="space-y-4">
          {cross.map((c) => (
            <div key={c.frequency} className="flex items-center gap-2 sm:gap-4">
              <span className="w-24 shrink-0 truncate text-xs text-muted sm:w-44 sm:whitespace-normal">
                {c.label}
              </span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-surface2">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-700 to-violet-500"
                  style={{ width: `${(c.avgImpact / 5) * 100}%` }}
                />
              </div>
              <span className="w-12 shrink-0 text-right text-sm font-semibold text-text">
                {c.avgImpact.toString().replace(".", ",")}
              </span>
              <span className="w-16 shrink-0 text-right text-xs text-muted">
                n={c.count}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
