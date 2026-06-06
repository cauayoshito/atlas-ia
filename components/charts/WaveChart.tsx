"use client";

import {
  Area,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { EventMarker, WaveDataPoint } from "@/types/atlas";
import { COLORS, CHART } from "@/lib/constants";
import { formatMonth, formatMonthLong } from "@/lib/format";

interface WaveChartProps {
  data: WaveDataPoint[];
  events: EventMarker[];
}

export function WaveChart({ data, events }: WaveChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 16, right: 12, bottom: 4, left: -16 }}>
        <defs>
          <linearGradient id="waveFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS.violet600} stopOpacity={0.18} />
            <stop offset="100%" stopColor={COLORS.violet600} stopOpacity={0.02} />
          </linearGradient>
        </defs>

        <XAxis
          dataKey="month"
          tickFormatter={formatMonth}
          tick={CHART.axisTick}
          axisLine={false}
          tickLine={false}
          minTickGap={28}
        />
        <YAxis
          domain={[0, 100]}
          tick={CHART.axisTick}
          axisLine={false}
          tickLine={false}
          width={36}
        />

        <Tooltip
          contentStyle={CHART.tooltipContentStyle}
          labelFormatter={(v) => formatMonthLong(String(v))}
          formatter={(value) => [`${value}`, "Interesse"]}
        />

        {events
          .filter((e) => e.isPrimary)
          .map((e) => (
          <ReferenceLine
            key={e.id}
            x={e.month}
            stroke={COLORS.muted}
            strokeDasharray="4 4"
            label={{
              value: e.label,
              position: "insideTopRight",
              fill: COLORS.muted,
              fontSize: 10,
              angle: 0,
            }}
          />
        ))}

        <Area
          type="monotone"
          dataKey="value"
          stroke="none"
          fill="url(#waveFill)"
          isAnimationActive={false}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={COLORS.violet600}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
