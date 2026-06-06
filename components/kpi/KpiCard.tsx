import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

type KpiAccent = "violet" | "green" | "gold" | "red";

interface KpiCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  accent?: KpiAccent;
}

const ACCENT: Record<KpiAccent, { text: string; bg: string; bar: string }> = {
  violet: {
    text: "text-violet-400",
    bg: "bg-violet-600/10",
    bar: "from-violet-500 to-violet-700",
  },
  green: { text: "text-green", bg: "bg-green/10", bar: "from-emerald-400 to-green" },
  gold: { text: "text-gold", bg: "bg-gold/10", bar: "from-amber-300 to-gold" },
  red: { text: "text-red", bg: "bg-red/10", bar: "from-rose-400 to-red" },
};

export function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "violet",
}: KpiCardProps) {
  const c = ACCENT[accent];
  return (
    <Card className="group relative overflow-hidden hover:-translate-y-0.5">
      {/* accent bar */}
      <span
        className={cn(
          "absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r opacity-70 transition-opacity group-hover:opacity-100",
          c.bar
        )}
      />
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <p className="text-xs text-muted">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-text [font-variant-numeric:tabular-nums]">
            {value}
          </p>
          {hint && <p className="mt-1 truncate text-xs text-muted">{hint}</p>}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset ring-white/5 transition-transform group-hover:scale-110",
            c.bg
          )}
        >
          <Icon size={20} className={c.text} strokeWidth={1.75} />
        </div>
      </div>
    </Card>
  );
}
