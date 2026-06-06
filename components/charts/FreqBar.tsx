"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DistributionBucket, UsageFrequency } from "@/types/atlas";
import { COLORS, CHART } from "@/lib/constants";

interface FreqBarProps {
  data: DistributionBucket<UsageFrequency>[];
}

// Opacity decreases as frequency decreases (data arrives sorted desc by count).
const OPACITIES = [1, 0.8, 0.6, 0.45, 0.3];

export function FreqBar({ data }: FreqBarProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 4, right: 48, bottom: 4, left: 8 }}
        barCategoryGap={10}
      >
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          tick={{ ...CHART.axisTick, width: 120 }}
          axisLine={false}
          tickLine={false}
          width={130}
        />
        <Tooltip
          cursor={{ fill: COLORS.surface2 }}
          contentStyle={CHART.tooltipContentStyle}
          formatter={(value, _name, item) => [
            `${value} (${(item.payload as DistributionBucket).percent}%)`,
            "Respondentes",
          ]}
        />
        <Bar dataKey="count" radius={[0, 4, 4, 0]}>
          {data.map((_, i) => (
            <Cell
              key={i}
              fill={COLORS.violet600}
              fillOpacity={OPACITIES[i] ?? 0.3}
            />
          ))}
          <LabelList
            dataKey="count"
            position="right"
            fill={COLORS.text}
            fontSize={12}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
