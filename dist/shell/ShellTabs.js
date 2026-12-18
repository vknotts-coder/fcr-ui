"use client";
import { jsx as _jsx } from "react/jsx-runtime";
import Link from "next/link";
import { usePathname } from "next/navigation";
function isActive(pathname, prefixes) {
    return prefixes.some((p) => (p === "/" ? pathname === "/" : pathname === p || pathname.startsWith(p + "/")));
}
export function ShellTabs({ tabs }) {
    const pathname = usePathname() ?? "/";
    return (_jsx("nav", { "aria-label": "Primary", className: "flex items-center gap-1 flex-wrap", children: tabs.map((t) => {
            const active = isActive(pathname, t.prefixes);
            return (_jsx(Link, { href: t.href, "aria-current": active ? "page" : undefined, className: `px-3 sm:px-4 py-3 min-h-[44px] inline-flex items-center text-xs sm:text-[13px] font-semibold uppercase tracking-wider border-b-[3px] ${active
                    ? "text-white border-fcr-orange"
                    : "text-fcr-fog/70 border-transparent hover:text-white"}`, children: t.label }, t.href));
        }) }));
}
