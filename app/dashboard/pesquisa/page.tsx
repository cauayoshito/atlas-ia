import { Bot, ShieldQuestion, TrendingUp, Users, Zap } from "lucide-react";
import { KpiCard } from "@/components/kpi/KpiCard";
import { ChartFrame } from "@/components/charts/ChartFrame";
import { SectorBar } from "@/components/charts/SectorBar";
import { ImpactBar } from "@/components/charts/ImpactBar";
import { Card } from "@/components/ui/Card";
import { RespondentsTable } from "@/components/tables/RespondentsTable";
import {
  getOverviewKpis,
  getProductivityImpact,
  getRespondents,
  getSectorGrowth,
  getTotalRespondents,
} from "@/services/survey.service";
import { formatPct } from "@/lib/format";

export const revalidate = 3600;

export default async function PesquisaPage() {
  const [kpis, total, sector, impact, respondents] = await Promise.all([
    getOverviewKpis(),
    getTotalRespondents(),
    getSectorGrowth(),
    getProductivityImpact(),
    getRespondents(),
  ]);

  return (
    <div className="animate-fade-up space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Respondentes"
          value={String(total)}
          hint="amostra por conveniência"
          icon={Users}
          accent="violet"
        />
        <KpiCard
          label="Uso diário"
          value={formatPct(kpis.dailyUsagePct)}
          hint="ao menos 1×/dia"
          icon={Zap}
          accent="violet"
        />
        <KpiCard
          label="Impacto médio"
          value={`${kpis.avgImpact.toString().replace(".", ",")}/5`}
          hint="produtividade"
          icon={TrendingUp}
          accent="green"
        />
        <KpiCard
          label="Confiança condicional"
          value={formatPct(kpis.conditionalTrustPct)}
          hint='"depende do contexto"'
          icon={ShieldQuestion}
          accent="gold"
        />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartFrame
          title="Onde a IA vai crescer mais"
          subtitle="Setor de maior crescimento esperado"
          height={280}
        >
          <SectorBar data={sector} />
        </ChartFrame>
        <ChartFrame
          title="Impacto na produtividade"
          subtitle="Distribuição das notas (1–5)"
          height={280}
        >
          <ImpactBar data={impact} />
        </ChartFrame>
      </section>

      <Card>
        <div className="mb-4 flex items-center gap-2">
          <Bot size={16} className="text-violet-400" />
          <h3 className="text-sm font-medium text-text">
            Respondentes da pesquisa
          </h3>
          <span className="ml-auto text-xs text-muted">
            identificados só por código anônimo
          </span>
        </div>
        <RespondentsTable data={respondents} />
      </Card>
    </div>
  );
}
