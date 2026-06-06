import { cn } from "@/lib/utils";

/** Brand mark — a rising "wave" of AI adoption ending in a node. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-violet-700 shadow-lg shadow-violet-900/40 ring-1 ring-inset ring-white/15",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path
          d="M3 16c2.5 0 3.2-9 5.5-9S11 14 13 14s2.2-6 4-6"
          stroke="white"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19.5" cy="7.5" r="2.1" fill="white" />
      </svg>
    </div>
  );
}

export function BrandBlock() {
  return (
    <div className="flex items-center gap-3">
      <LogoMark />
      <div className="leading-tight">
        <p className="text-sm font-semibold tracking-tight text-text">
          Atlas<span className="text-violet-400"> IA</span>
        </p>
        <p className="text-[11px] text-muted">O cotidiano com IA · Brasil</p>
      </div>
    </div>
  );
}
