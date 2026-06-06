import { cn } from "@/lib/utils";

interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional centered label rendered over the line. */
  label?: string;
}

export function Separator({ label, className, ...props }: SeparatorProps) {
  if (!label) {
    return (
      <div
        role="separator"
        className={cn("h-px w-full bg-border", className)}
        {...props}
      />
    );
  }

  return (
    <div
      role="separator"
      className={cn("flex items-center gap-3", className)}
      {...props}
    >
      <span className="h-px flex-1 bg-border" />
      <span className="text-xs font-medium uppercase tracking-wide text-muted">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
