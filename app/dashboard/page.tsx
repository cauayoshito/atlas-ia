import { Suspense } from "react";
import { Bot, ShieldQuestion, TrendingUp, Zap } from "lucide-react";
import { KpiCard } from "@/components/kpi/KpiCard";
import { ChartFrame, ChartSkeleton } from "@/components/charts/ChartFrame";
import { WaveChart } from "@/components/charts/WaveChart";
import { FreqBar } from "@/components/charts/FreqBar";
import { AdoptionBar } from "@/components/charts/AdoptionBar";
import { TrustDonut, TrustLegend } from "@/components/charts/TrustDonut";
import { Card } from "@/components/ui/Card";
import {
  getAdoptionByYear,
  getFrequencyDistribution,
  getOverviewKpis,
  getTrustDistribution,
} from "@/services/survey.service";
import { getEventMarkers, getWaveTimeline } from "@/services/waves.service";
import { formatPct } from "@/lib/format";

export const revalidate = 3600;

// Each section fetches its own data so the shell + KPIs stream first,
// and each chart pops in as its query resolves (React Suspense streaming).

async function KpiSection() {
  const kpis = await getOverviewKpis();
  return (
    <section className="stagger grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Uso diário de IA"
        value={formatPct(kpis.dailyUsagePct)}
        hint="ao menos uma vez por dia"
        icon={Zap}
        accent="violet"
      />
      <KpiCard
        label="Impacto médio na produtividade"
        value={`${kpis.avgImpact.toString().replace(".", ",")}/5`}
        hint="escala 1–5"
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
      <KpiCard
        label="Maior crescimento esperado"
        value={formatPct(kpis.topSectorPct)}
        hint={kpis.topSector}
        icon={Bot}
        accent="violet"
      />
    </section>
  );
}

async function WaveSection() {
  const [timeline, events] = await Promise.all([
    getWaveTimeline(),
    getEventMarkers(),
  ]);
  return (
    <ChartFrame
      title="A onda da IA no cotidiano"
      subtitle="Interesse relativo · nov/2022 – abr/2026"
      height={300}
    >
      <WaveChart data={timeline} events={events} />
    </ChartFrame>
  );
}

async function FreqSection() {
  const freq = await getFrequencyDistribution();
  return (
    <ChartFrame
      title="Frequência de uso"
      subtitle="Respondentes por frequência"
      height={300}
    >
      <FreqBar data={freq} />
    </ChartFrame>
  );
}

async function AdoptionSection() {
  const adoption = await getAdoptionByYear();
  return (
    <ChartFrame
      title="Quando começaram a usar IA"
      subtitle="Ano de início · 2025 em destaque"
      height={280}
    >
      <AdoptionBar data={adoption} highlightYear={2025} />
    </ChartFrame>
  );
}

async function TrustSection() {
  const trust = await getTrustDistribution();
  const conditional =
    trust.find((b) => b.key === "Parcialmente, depende do contexto")?.percent ??
    0;
  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-sm font-medium text-text">
          Confiança para decisões importantes
        </h3>
        <p className="text-xs text-muted">Distribuição das respostas</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="h-[220px]">
          <TrustDonut data={trust} centerValue={`${Math.round(conditional)}%`} />
        </div>
        <TrustLegend data={trust} />
      </div>
    </Card>
  );
}

function KpiSkeletonRow() {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="h-[104px]">
          <div className="space-y-3">
            <div className="h-3 w-24 animate-pulse rounded bg-surface2" />
            <div className="h-8 w-20 animate-pulse rounded bg-surface2" />
            <div className="h-3 w-28 animate-pulse rounded bg-surface2" />
          </div>
        </Card>
      ))}
    </section>
  );
}

export default function OverviewPage() {
  return (
    <div className="animate-fade-up space-y-6">
      <Suspense fallback={<KpiSkeletonRow />}>
        <KpiSection />
      </Suspense>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Suspense fallback={<ChartSkeleton height={300} />}>
          <WaveSection />
        </Suspense>
        <Suspense fallback={<ChartSkeleton height={300} />}>
          <FreqSection />
        </Suspense>
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Suspense fallback={<ChartSkeleton height={280} />}>
          <AdoptionSection />
        </Suspense>
        <Suspense fallback={<ChartSkeleton height={280} />}>
          <TrustSection />
        </Suspense>
      </section>
    </div>
  );
}
