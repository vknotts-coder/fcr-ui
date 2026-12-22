import Link from "next/link";
import type { ReactNode } from "react";
import { ShellTabs, type ShellTab } from "./ShellTabs.js";

// Salesforce-style application shell (shared shell, epic robert83976/fcr-dispatch#645 S2; extracted from
// fcr-sales' AppShell). The LAYOUT, the object-tab strip, and the persistent left rail (Favorites · Quick
// Actions · Recently Viewed) are the reusable parts and live here. Everything app-specific is INJECTED:
//   • the brand word + logo, the tab list, and the Help/home hrefs (data);
//   • the top-bar widgets — global search, sign-out, first-run welcome — as SLOTS (each app's own
//     "use client" component, which this package cannot own);
//   • the rail CONTENTS as data — `favorites`, `quickActions`, and `recent` (each app builds its own hrefs
//     and badges, so e.g. one app's recent link is /units/<type>/<id> and another's is /trucks/<id>).
// The consuming app computes which tabs/actions exist (its flag/role gates) and fetches the rail data, then
// renders <AppShell …>{page}</AppShell>. Pure presentation: no data fetching, no app imports, not async.

export type RailFavorite = { ref: string; label: string; href: string };
export type QuickActionItem = { href: string; label: string; primary?: boolean; icon?: ReactNode };
export type RecentEntry = { key: string; href: string; badge: string; badgeClassName: string; label: string };

export function AppShell({
  brandWord,
  logoSrc,
  logoAlt,
  homeHref = "/",
  helpHref = "/help",
  tabs,
  userName,
  searchSlot,
  signOutSlot,
  firstRunSlot,
  favorites,
  quickActions,
  recent,
  children,
}: {
  brandWord: string;
  logoSrc: string;
  logoAlt: string;
  homeHref?: string;
  helpHref?: string;
  tabs: ShellTab[];
  userName?: string;
  /** The app's global-search widget (a "use client" component), or null/undefined to omit the search box. */
  searchSlot?: ReactNode;
  /** The app's sign-out control. */
  signOutSlot: ReactNode;
  /** The app's first-run welcome, rendered under the header; omit if none. */
  firstRunSlot?: ReactNode;
  favorites: RailFavorite[];
  quickActions: QuickActionItem[];
  recent: RecentEntry[];
  children: ReactNode;
}) {
  return (
    // PRINT: the shell chrome (top bar, tab strip, left rail) must not print — the app's print surfaces are
    // purpose-built single-page sheets (`print:block` content) that assume ALL surrounding chrome is
    // `print:hidden` (e.g. fcr-estimating's #77 Yard walk-sheet, takeoff-print, MoneyPrintDoc). globals.css
    // only SIZES the named pages; it never suppresses chrome. So the shell neutralizes itself for print:
    // header + rail go `print:hidden`, and the outer/main wrappers drop their screen min-height/padding/flex
    // so the sheet prints at full width on one page. Without this, flipping an app's *_SHELL_LIVE flag prints
    // the nav/rail alongside the sheet and pushes it to extra pages.
    <div className="min-h-screen flex flex-col print:block print:min-h-0 print:bg-white">
      {/* ===== Top bar: brand + global search ===== */}
      <header className="bg-fcr-ink text-white print:hidden">
        <div className="px-3 sm:px-6 py-3 flex items-center gap-4 sm:gap-6 flex-wrap">
          <Link href={homeHref} className="flex items-center gap-3 sm:gap-4 shrink-0 hover:opacity-90">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} alt={logoAlt} className="h-9 sm:h-10 w-auto shrink-0" />
            <span className="font-display text-2xl sm:text-3xl leading-none tracking-wide">{brandWord}</span>
          </Link>
          {searchSlot && (
            <div className="order-last lg:order-none basis-full lg:basis-0 lg:flex-1 lg:min-w-0 lg:max-w-xl">
              {searchSlot}
            </div>
          )}
          <div className="flex items-center gap-3 sm:gap-4 ml-auto shrink-0">
            <Link
              href={helpHref}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold uppercase tracking-wider text-fcr-fog hover:text-white"
            >
              <span aria-hidden className="inline-flex items-center justify-center w-4 h-4 rounded-full border border-current text-[10px] leading-none">?</span>
              <span className="hidden sm:inline">Help</span>
            </Link>
            {userName && (
              <span className="hidden sm:flex items-center gap-2">
                <span aria-hidden className="w-7 h-7 rounded-full bg-fcr-orange text-white flex items-center justify-center text-[11px] font-bold">
                  {initials(userName)}
                </span>
                <span className="text-sm text-fcr-fog font-semibold">{userName.split(" ")[0]}</span>
              </span>
            )}
            {signOutSlot}
          </div>
        </div>
        {/* object tabs — divider uses an arbitrary value (not a theme token) so the shell needs no net-new
            consumer token: a token Tailwind JIT can't resolve emits nothing and the border would fall back to
            currentColor (white) on this dark header. #232b40 is the value sales/dispatch define for fcr-line-dark. */}
        <div className="bg-fcr-ink-2 border-t border-[#232b40]">
          <div className="px-2 sm:px-6">
            <ShellTabs tabs={tabs} />
          </div>
        </div>
      </header>

      {firstRunSlot && <div className="print:hidden">{firstRunSlot}</div>}

      {/* ===== Body: persistent left rail + page content ===== */}
      {/* <main> is a sibling of <header> (not its ancestor) so the <header> keeps its implicit banner
          landmark — per HTML-AAM a <header> inside main/article/aside/nav/section is NOT exposed as banner. */}
      <main className="w-full px-3 sm:px-6 py-5 flex flex-col lg:flex-row gap-5 items-start flex-1 print:block print:p-0 print:gap-0">
        <aside className="w-full lg:w-60 shrink-0 flex flex-col gap-4 print:hidden">
          <RailSection title="Favorites" icon={<StarIcon />}>
            {favorites.length === 0 ? (
              <EmptyHint>Star a record or list view to pin it here.</EmptyHint>
            ) : (
              <div className="flex flex-col gap-0.5">
                {favorites.map((f) => (
                  <Link key={f.ref} href={f.href} className="flex items-center gap-2 py-1.5 px-1 rounded-md hover:bg-fcr-paper text-sm text-fcr-ink-2 min-w-0">
                    <span className="text-fcr-orange shrink-0" aria-hidden><StarIcon /></span>
                    <span className="truncate">{f.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </RailSection>

          <RailSection title="Quick Actions" icon={<BoltIcon />}>
            <div className="flex flex-col gap-2">
              {quickActions.map((a) => (
                <QuickAction key={a.href} href={a.href} label={a.label} primary={a.primary} icon={a.icon} />
              ))}
            </div>
          </RailSection>

          <RailSection title="Recently Viewed" icon={<ClockIcon />}>
            {recent.length === 0 ? (
              <EmptyHint>Records you open will appear here.</EmptyHint>
            ) : (
              <div className="flex flex-col gap-0.5">
                {recent.map((u) => (
                  <Link key={u.key} href={u.href} className="flex items-center gap-2 py-1.5 px-1 rounded-md hover:bg-fcr-paper text-sm text-fcr-ink-2 min-w-0">
                    <span className={`text-[9px] font-bold tracking-wider px-1 py-0.5 rounded text-white shrink-0 ${u.badgeClassName}`}>
                      {u.badge}
                    </span>
                    <span className="truncate">{u.label}</span>
                  </Link>
                ))}
              </div>
            )}
          </RailSection>
        </aside>

        <div className="flex-1 min-w-0 w-full">{children}</div>
      </main>
    </div>
  );
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

function RailSection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="bg-white border border-fcr-line rounded-xl p-4">
      <h3 className="text-[11px] font-bold uppercase tracking-widest text-fcr-steel mb-2.5 flex items-center gap-1.5">
        <span className="text-fcr-orange" aria-hidden>{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

function EmptyHint({ children }: { children: ReactNode }) {
  return <p className="text-xs text-fcr-steel/80 leading-snug">{children}</p>;
}

function QuickAction({
  href,
  label,
  icon,
  primary = false,
}: {
  href: string;
  label: string;
  icon?: ReactNode;
  primary?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[44px] rounded-lg text-[13px] font-semibold border ${
        primary
          ? "bg-fcr-orange border-fcr-orange text-white hover:bg-fcr-orange/90"
          : "bg-white border-fcr-line text-fcr-ink-2 hover:bg-fcr-paper"
      }`}
    >
      {icon && <span aria-hidden className="shrink-0">{icon}</span>}
      {label}
    </Link>
  );
}

/* ---- inline icons (decorative) ---- */
function StarIcon() {
  return <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden><path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z" /></svg>;
}
function BoltIcon() {
  return <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden><path d="M13 2L4 14h6l-1 8 9-12h-6z" /></svg>;
}
function ClockIcon() {
  return <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
}

/* ---- quick-action icons: exported so consuming apps can reuse them in their quickActions data ---- */
export function PlusIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M12 5v14M5 12h14" /></svg>;
}
export function UserIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>;
}
export function CameraIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3 7h3l2-2h8l2 2h3v12H3z" /><circle cx="12" cy="13" r="3.5" /></svg>;
}
