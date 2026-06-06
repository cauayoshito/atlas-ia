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
import type { DistributionBucket, GrowthSector } from "@/types/atlas";
import { COLORS, CHART, SECTOR_COLORS } from "@/lib/constants";

interface SectorBarProps {
  data: DistributionBucket<GrowthSector>[];
}

export function SectorBar({ data }: SectorBarProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 4, right: 40, bottom: 4, left: 8 }}
        barCategoryGap={10}
      >
        <XAxis type="number" hide />
        <YAxis
          type="category"
          dataKey="label"
          tick={CHART.axisTick}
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
          {data.map((d) => (
            <Cell key={d.key} fill={SECTOR_COLORS[d.key] ?? COLORS.muted} />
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
