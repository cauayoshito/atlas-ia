import { Card } from "@/components/ui/Card";

interface ChartFrameProps {
  title: string;
  subtitle?: string;
  /** Chart body height in pixels. */
  height?: number;
  children: React.ReactNode;
}

/** Card wrapper that gives every chart a fixed-height body. */
export function ChartFrame({
  title,
  subtitle,
  height = 260,
  children,
}: ChartFrameProps) {
  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-sm font-medium text-text">{title}</h3>
        {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
      </div>
      <div style={{ height }}>{children}</div>
    </Card>
  );
}

/** Animated placeholder shown while a chart loads (Suspense fallback). */
export function ChartSkeleton({ height = 260 }: { height?: number }) {
  return (
    <Card>
      <div className="mb-4 space-y-2">
        <div className="h-4 w-40 animate-pulse rounded bg-surface2" />
        <div className="h-3 w-24 animate-pulse rounded bg-surface2" />
      </div>
      <div
        className="animate-pulse rounded-lg bg-surface2"
        style={{ height }}
      />
    </Card>
  );
}
