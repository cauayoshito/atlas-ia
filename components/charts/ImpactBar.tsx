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
import type { ImpactBucket, ImpactScore } from "@/types/atlas";
import { COLORS, CHART, IMPACT_COLORS } from "@/lib/constants";

interface ImpactBarProps {
  data: ImpactBucket[];
}

export function ImpactBar({ data }: ImpactBarProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 20, right: 8, bottom: 4, left: -20 }}>
        <XAxis
          dataKey="score"
          tick={CHART.axisTick}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `Nota ${v}`}
        />
        <YAxis tick={CHART.axisTick} axisLine={false} tickLine={false} width={32} />
        <Tooltip
          cursor={{ fill: COLORS.surface2 }}
          contentStyle={CHART.tooltipContentStyle}
          labelFormatter={(v) => `Nota ${v}`}
          formatter={(value) => [`${value}`, "Respondentes"]}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {data.map((d) => (
            <Cell
              key={d.score}
              fill={IMPACT_COLORS[d.score as ImpactScore] ?? COLORS.muted}
            />
          ))}
          <LabelList
            dataKey="count"
            position="top"
            fill={COLORS.muted}
            fontSize={11}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
