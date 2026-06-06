"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { DistributionBucket, TrustLevel } from "@/types/atlas";
import { COLORS, CHART, TRUST_COLORS } from "@/lib/constants";

interface TrustDonutProps {
  data: DistributionBucket<TrustLevel>[];
  /** Big number rendered in the donut center (e.g. "82%"). */
  centerValue: string;
  centerLabel?: string;
}

export function TrustDonut({
  data,
  centerValue,
  centerLabel = "confiança condicional",
}: TrustDonutProps) {
  return (
    <div className="relative h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip
            contentStyle={CHART.tooltipContentStyle}
            formatter={(value, _name, item) => {
              const b = item.payload as DistributionBucket;
              return [`${value} (${b.percent}%)`, b.label];
            }}
          />
          <Pie
            data={data}
            dataKey="count"
            nameKey="label"
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            stroke="none"
            isAnimationActive={false}
          >
            {data.map((d) => (
              <Cell key={d.key} fill={TRUST_COLORS[d.key] ?? COLORS.muted} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-text">{centerValue}</span>
        <span className="max-w-[7rem] text-center text-[11px] leading-tight text-muted">
          {centerLabel}
        </span>
      </div>
    </div>
  );
}

/** Compact legend for the donut categories. */
export function TrustLegend({
  data,
}: {
  data: DistributionBucket<TrustLevel>[];
}) {
  return (
    <ul className="mt-4 space-y-1.5">
      {data.map((d) => (
        <li key={d.key} className="flex items-center gap-2 text-xs">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ background: TRUST_COLORS[d.key] ?? COLORS.muted }}
          />
          <span className="flex-1 text-muted">{d.label}</span>
          <span className="text-text">
            {d.count} · {d.percent}%
          </span>
        </li>
      ))}
    </ul>
  );
}
