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
import type { YearAdoption } from "@/types/atlas";
import { COLORS, CHART } from "@/lib/constants";

interface AdoptionBarProps {
  data: YearAdoption[];
  /** Year to highlight in solid violet. */
  highlightYear?: number;
}

export function AdoptionBar({ data, highlightYear = 2025 }: AdoptionBarProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 20, right: 8, bottom: 4, left: -20 }}>
        <XAxis
          dataKey="year"
          tick={CHART.axisTick}
          axisLine={false}
          tickLine={false}
        />
        <YAxis tick={CHART.axisTick} axisLine={false} tickLine={false} width={32} />
        <Tooltip
          cursor={{ fill: COLORS.surface2 }}
          contentStyle={CHART.tooltipContentStyle}
          formatter={(value) => [`${value}`, "Iniciantes"]}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
          {data.map((d) => {
            const on = d.year === highlightYear;
            return (
              <Cell
                key={d.year}
                fill={on ? COLORS.violet600 : COLORS.surface2}
                stroke={on ? "none" : COLORS.violet600}
                strokeOpacity={on ? 0 : 0.4}
              />
            );
          })}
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
