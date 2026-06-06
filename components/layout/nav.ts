import {
  Activity,
  AlertTriangle,
  BarChart3,
  LayoutDashboard,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
  { href: "/dashboard/ondas", label: "Ondas", icon: Activity },
  { href: "/dashboard/pesquisa", label: "Pesquisa", icon: Users },
  { href: "/dashboard/frequencia", label: "Frequência", icon: BarChart3 },
  { href: "/dashboard/preocupacoes", label: "Preocupações", icon: AlertTriangle },
];

/** Page title resolved from the current pathname (used by the topbar). */
export function titleForPath(pathname: string): string {
  const exact = NAV_ITEMS.find((i) => i.href === pathname);
  if (exact) return exact.label;
  const nested = NAV_ITEMS.filter((i) => i.href !== "/dashboard").find((i) =>
    pathname.startsWith(i.href)
  );
  return nested?.label ?? "Visão geral";
}
