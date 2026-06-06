import { cn } from "@/lib/utils";

type BadgeVariant =
  | "neutral"
  | "frequency"
  | "age"
  | "sector"
  | "violet"
  | "green"
  | "gold"
  | "red";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const VARIANTS: Record<BadgeVariant, string> = {
  neutral: "bg-surface2 text-muted border-border",
  frequency: "bg-violet-600/10 text-violet-400 border-violet-600/30",
  age: "bg-gold/10 text-gold border-gold/30",
  sector: "bg-green/10 text-green border-green/30",
  violet: "bg-violet-600/10 text-violet-400 border-violet-600/30",
  green: "bg-green/10 text-green border-green/30",
  gold: "bg-gold/10 text-gold border-gold/30",
  red: "bg-red/10 text-red border-red/30",
};

export function Badge({
  variant = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium",
        VARIANTS[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
