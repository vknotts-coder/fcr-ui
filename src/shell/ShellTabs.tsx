"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// The AppShell's object-tab strip (shared shell, epic robert83976/fcr-dispatch#645 S2; extracted verbatim
// from fcr-sales). Client-only so it can highlight the active tab from the live pathname — the server AppShell
// decides WHICH tabs exist (each app flag/role gates them) and passes them here as plain data. Each tab's
// `prefixes` are matched against the pathname: "/" is an exact match (Home), every other prefix matches that
// path and anything under it.
//
// `badge` is an optional to-do count a consuming app can attach to a tab (e.g. estimating's Photo Estimates
// red "N to do" pill). The app computes the number server-side and passes it as plain data; the strip renders
// a red pill only when it's > 0. Kept generic (a number, styled here) so the shell owns one consistent pill
// across apps and no consumer re-implements the markup. Falsy/absent/0 → no pill.
export type ShellTab = { label: string; href: string; prefixes: string[]; badge?: number };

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
            {t.badge ? (
              <span
                className="ml-1.5 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-fcr-red px-1 text-[10px] font-bold leading-none text-white normal-case tracking-normal"
                aria-label={`${t.badge} to do`}
              >
                {t.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
