"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// The AppShell's object-tab strip (shared shell, epic robert83976/fcr-dispatch#645 S2; extracted verbatim
// from fcr-sales). Client-only so it can highlight the active tab from the live pathname — the server AppShell
// decides WHICH tabs exist (each app flag/role gates them) and passes them here as plain data. Each tab's
// `prefixes` are matched against the pathname: "/" is an exact match (Home), every other prefix matches that
// path and anything under it.
export type ShellTab = { label: string; href: string; prefixes: string[] };

function isActive(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(p + "/")));
}

export function ShellTabs({ tabs }: { tabs: ShellTab[] }) {
  const pathname = usePathname() ?? "/";
  return (
    <nav aria-label="Primary" className="flex items-center gap-1 flex-wrap">
      {tabs.map((t) => {
        const active = isActive(pathname, t.prefixes);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`px-3 sm:px-4 py-3 min-h-[44px] inline-flex items-center text-xs sm:text-[13px] font-semibold uppercase tracking-wider border-b-[3px] ${
              active
                ? "text-white border-fcr-orange"
                : "text-fcr-fog/70 border-transparent hover:text-white"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
