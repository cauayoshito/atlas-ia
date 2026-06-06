import { cn } from "@/lib/utils";

type CardVariant = "default" | "highlight";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
}

const VARIANTS: Record<CardVariant, string> = {
  default:
    "border-border bg-surface hover:border-violet-600/30 hover:shadow-[0_8px_30px_-12px_rgba(0,0,0,0.6)]",
  highlight:
    "border-violet-600/50 bg-gradient-to-b from-violet-600/[0.07] to-surface shadow-[0_0_0_1px_rgba(124,58,237,0.18),0_10px_40px_-16px_rgba(124,58,237,0.35)]",
};

export function Card({
  variant = "default",
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border p-5 transition-all duration-200",
        VARIANTS[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("mb-4 flex items-start justify-between", className)} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn("text-sm font-medium text-text", className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={cn("text-xs text-muted", className)} {...props}>
      {children}
    </p>
  );
}
