// @fcr/ui/shell — the shared Salesforce-style application shell (epic robert83976/fcr-dispatch#645 S2):
// the AppShell layout + object-tab strip + persistent left rail, extracted from fcr-sales. App-specifics
// (brand, tabs, the search/sign-out/first-run widgets, and the rail data) are injected as props + slots, so
// the frame renders identically across apps while each app wires its own content. Pairs with
// @fcr/ui/personalization (the Follow/Favorite controls) + @fcr/core/{favorites,follow,recently-viewed}.
export { AppShell, PlusIcon, UserIcon, CameraIcon } from "./AppShell.js";
export type { RailFavorite, QuickActionItem, RecentEntry } from "./AppShell.js";
export { ShellTabs } from "./ShellTabs.js";
export type { ShellTab } from "./ShellTabs.js";
