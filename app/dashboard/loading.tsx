import { ChartSkeleton } from "@/components/charts/ChartFrame";
import { Card } from "@/components/ui/Card";

function KpiSkeleton() {
  return (
    <Card className="h-[104px]">
      <div className="space-y-3">
        <div className="h-3 w-24 animate-pulse rounded bg-surface2" />
        <div className="h-8 w-20 animate-pulse rounded bg-surface2" />
        <div className="h-3 w-28 animate-pulse rounded bg-surface2" />
      </div>
    </Card>
  );
}

export default function DashboardLoading() {
  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <KpiSkeleton key={i} />
        ))}
      </section>
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartSkeleton height={300} />
        <ChartSkeleton height={300} />
      </section>
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartSkeleton height={280} />
        <ChartSkeleton height={280} />
      </section>
    </div>
  );
}
