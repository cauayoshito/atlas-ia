"use client";

import { usePathname } from "next/navigation";
import { MapPin } from "lucide-react";
import { SURVEY_META } from "@/lib/constants";
import { titleForPath } from "./nav";
import { MobileNav } from "./MobileNav";

export function Topbar() {
  const pathname = usePathname();
  const title = titleForPath(pathname);

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/70 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <MobileNav />
          <span className="hidden h-4 w-1 rounded-full bg-gradient-to-b from-violet-400 to-violet-700 sm:block" />
          <h1 className="truncate text-base font-semibold tracking-tight text-text sm:text-lg">
            {title}
          </h1>
        </div>
        <div className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface/80 py-1 pl-2.5 pr-2 text-xs sm:pr-3">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-500 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-violet-400" />
          </span>
          <span className="font-medium text-text">
            {SURVEY_META.total} respostas
          </span>
          <span className="hidden text-border sm:inline">|</span>
          <span className="hidden items-center gap-1 text-muted sm:inline-flex">
            <MapPin size={11} className="text-violet-400" />
            {SURVEY_META.location}
          </span>
        </div>
      </div>
    </header>
  );
}
