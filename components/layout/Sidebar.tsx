"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav";
import { BrandBlock } from "./Logo";

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-surface/70 backdrop-blur-xl lg:flex">
      {/* Brand */}
      <div className="px-5 py-5">
        <BrandBlock />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-sm transition-all duration-200",
                active
                  ? "border-violet-500 bg-violet-700/10 text-violet-300 shadow-[inset_0_0_20px_-12px_rgba(124,58,237,0.8)]"
                  : "border-transparent text-muted hover:translate-x-0.5 hover:bg-surface2 hover:text-text"
              )}
            >
              <Icon
                size={18}
                strokeWidth={1.75}
                className={cn(
                  "transition-transform",
                  active ? "scale-105" : "group-hover:scale-110"
                )}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-border px-5 py-4">
        <a
          href="https://yamaji.studio"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-violet-400"
        >
          Yamaji Studio
          <ExternalLink size={12} />
        </a>
      </div>
    </aside>
  );
}
