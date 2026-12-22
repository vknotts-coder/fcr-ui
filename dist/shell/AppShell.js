import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { ShellTabs } from "./ShellTabs.js";
export function AppShell({ brandWord, logoSrc, logoAlt, homeHref = "/", helpHref = "/help", tabs, userName, searchSlot, signOutSlot, firstRunSlot, favorites, quickActions, recent, children, }) {
    return (
    // PRINT: the shell chrome (top bar, tab strip, left rail) must not print — the app's print surfaces are
    // purpose-built single-page sheets (`print:block` content) that assume ALL surrounding chrome is
    // `print:hidden` (e.g. fcr-estimating's #77 Yard walk-sheet, takeoff-print, MoneyPrintDoc). globals.css
    // only SIZES the named pages; it never suppresses chrome. So the shell neutralizes itself for print:
    // header + rail go `print:hidden`, and the outer/main wrappers drop their screen min-height/padding/flex
    // so the sheet prints at full width on one page. Without this, flipping an app's *_SHELL_LIVE flag prints
    // the nav/rail alongside the sheet and pushes it to extra pages.
    _jsxs("div", { className: "min-h-screen flex flex-col print:block print:min-h-0 print:bg-white", children: [_jsxs("header", { className: "bg-fcr-ink text-white print:hidden", children: [_jsxs("div", { className: "px-3 sm:px-6 py-3 flex items-center gap-4 sm:gap-6 flex-wrap", children: [_jsxs(Link, { href: homeHref, className: "flex items-center gap-3 sm:gap-4 shrink-0 hover:opacity-90", children: [_jsx("img", { src: logoSrc, alt: logoAlt, className: "h-9 sm:h-10 w-auto shrink-0" }), _jsx("span", { className: "font-display text-2xl sm:text-3xl leading-none tracking-wide", children: brandWord })] }), searchSlot && (_jsx("div", { className: "order-last lg:order-none basis-full lg:basis-0 lg:flex-1 lg:min-w-0 lg:max-w-xl", children: searchSlot })), _jsxs("div", { className: "flex items-center gap-3 sm:gap-4 ml-auto shrink-0", children: [_jsxs(Link, { href: helpHref, className: "inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-fcr-fog hover:text-white", children: [_jsx("span", { "aria-hidden": true, className: "inline-flex items-center justify-center w-4 h-4 rounded-full border border-current text-[10px] leading-none", children: "?" }), _jsx("span", { className: "hidden sm:inline", children: "Help" })] }), userName && (_jsxs("span", { className: "hidden sm:flex items-center gap-2", children: [_jsx("span", { "aria-hidden": true, className: "w-7 h-7 rounded-full bg-fcr-orange text-white flex items-center justify-center text-[11px] font-bold", children: initials(userName) }), _jsx("span", { className: "text-sm text-fcr-fog font-semibold", children: userName.split(" ")[0] })] })), signOutSlot] })] }), _jsx("div", { className: "bg-fcr-ink-2 border-t border-[#232b40]", children: _jsx("div", { className: "px-2 sm:px-6", children: _jsx(ShellTabs, { tabs: tabs }) }) })] }), firstRunSlot && _jsx("div", { className: "print:hidden", children: firstRunSlot }), _jsxs("main", { className: "w-full px-3 sm:px-6 py-5 flex flex-col lg:flex-row gap-5 items-start flex-1 print:block print:p-0 print:gap-0", children: [_jsxs("aside", { className: "w-full lg:w-60 shrink-0 flex flex-col gap-4 print:hidden", children: [_jsx(RailSection, { title: "Favorites", icon: _jsx(StarIcon, {}), children: favorites.length === 0 ? (_jsx(EmptyHint, { children: "Star a record or list view to pin it here." })) : (_jsx("div", { className: "flex flex-col gap-0.5", children: favorites.map((f) => (_jsxs(Link, { href: f.href, className: "flex items-center gap-2 py-1.5 px-1 rounded-md hover:bg-fcr-paper text-sm text-fcr-ink-2 min-w-0", children: [_jsx("span", { className: "text-fcr-orange shrink-0", "aria-hidden": true, children: _jsx(StarIcon, {}) }), _jsx("span", { className: "truncate", children: f.label })] }, f.ref))) })) }), _jsx(RailSection, { title: "Quick Actions", icon: _jsx(BoltIcon, {}), children: _jsx("div", { className: "flex flex-col gap-2", children: quickActions.map((a) => (_jsx(QuickAction, { href: a.href, label: a.label, primary: a.primary, icon: a.icon }, a.href))) }) }), _jsx(RailSection, { title: "Recently Viewed", icon: _jsx(ClockIcon, {}), children: recent.length === 0 ? (_jsx(EmptyHint, { children: "Records you open will appear here." })) : (_jsx("div", { className: "flex flex-col gap-0.5", children: recent.map((u) => (_jsxs(Link, { href: u.href, className: "flex items-center gap-2 py-1.5 px-1 rounded-md hover:bg-fcr-paper text-sm text-fcr-ink-2 min-w-0", children: [_jsx("span", { className: `text-[9px] font-bold tracking-wider px-1 py-0.5 rounded text-white shrink-0 ${u.badgeClassName}`, children: u.badge }), _jsx("span", { className: "truncate", children: u.label })] }, u.key))) })) })] }), _jsx("div", { className: "flex-1 min-w-0 w-full", children: children })] })] }));
}
function initials(name) {
    const parts = name.trim().split(/\s+/);
    return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}
function RailSection({ title, icon, children, }) {
    return (_jsxs("section", { className: "bg-white border border-fcr-line rounded-xl p-4", children: [_jsxs("h3", { className: "text-[11px] font-bold uppercase tracking-widest text-fcr-steel mb-2.5 flex items-center gap-1.5", children: [_jsx("span", { className: "text-fcr-orange", "aria-hidden": true, children: icon }), title] }), children] }));
}
function EmptyHint({ children }) {
    return _jsx("p", { className: "text-xs text-fcr-steel/80 leading-snug", children: children });
}
function QuickAction({ href, label, icon, primary = false, }) {
    return (_jsxs(Link, { href: href, className: `flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-lg text-[13px] font-semibold border ${primary
            ? "bg-fcr-orange border-fcr-orange text-white hover:bg-fcr-orange/90"
            : "bg-white border-fcr-line text-fcr-ink-2 hover:bg-fcr-paper"}`, children: [icon && _jsx("span", { "aria-hidden": true, className: "shrink-0", children: icon }), label] }));
}
/* ---- inline icons (decorative) ---- */
function StarIcon() {
    return _jsx("svg", { viewBox: "0 0 24 24", width: "13", height: "13", fill: "currentColor", "aria-hidden": true, children: _jsx("path", { d: "M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z" }) });
}
function BoltIcon() {
    return _jsx("svg", { viewBox: "0 0 24 24", width: "13", height: "13", fill: "currentColor", "aria-hidden": true, children: _jsx("path", { d: "M13 2L4 14h6l-1 8 9-12h-6z" }) });
}
function ClockIcon() {
    return _jsxs("svg", { viewBox: "0 0 24 24", width: "13", height: "13", fill: "none", stroke: "currentColor", strokeWidth: "2", "aria-hidden": true, children: [_jsx("circle", { cx: "12", cy: "12", r: "9" }), _jsx("path", { d: "M12 7v5l3 2" })] });
}
/* ---- quick-action icons: exported so consuming apps can reuse them in their quickActions data ---- */
export function PlusIcon() {
    return _jsx("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", stroke: "currentColor", strokeWidth: "2.2", "aria-hidden": true, children: _jsx("path", { d: "M12 5v14M5 12h14" }) });
}
export function UserIcon() {
    return _jsxs("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", stroke: "currentColor", strokeWidth: "2", "aria-hidden": true, children: [_jsx("circle", { cx: "12", cy: "8", r: "4" }), _jsx("path", { d: "M4 21a8 8 0 0 1 16 0" })] });
}
export function CameraIcon() {
    return _jsxs("svg", { viewBox: "0 0 24 24", width: "16", height: "16", fill: "none", stroke: "currentColor", strokeWidth: "2", "aria-hidden": true, children: [_jsx("path", { d: "M3 7h3l2-2h8l2 2h3v12H3z" }), _jsx("circle", { cx: "12", cy: "13", r: "3.5" })] });
}
