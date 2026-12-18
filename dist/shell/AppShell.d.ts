import type { ReactNode } from "react";
import { type ShellTab } from "./ShellTabs.js";
export type RailFavorite = {
    ref: string;
    label: string;
    href: string;
};
export type QuickActionItem = {
    href: string;
    label: string;
    primary?: boolean;
    icon?: ReactNode;
};
export type RecentEntry = {
    key: string;
    href: string;
    badge: string;
    badgeClassName: string;
    label: string;
};
export declare function AppShell({ brandWord, logoSrc, logoAlt, homeHref, helpHref, tabs, userName, searchSlot, signOutSlot, firstRunSlot, favorites, quickActions, recent, children, }: {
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
}): import("react").JSX.Element;
export declare function PlusIcon(): import("react").JSX.Element;
export declare function UserIcon(): import("react").JSX.Element;
export declare function CameraIcon(): import("react").JSX.Element;
//# sourceMappingURL=AppShell.d.ts.map