// @fcr/ui/personalization — shared shell-personalization controls (epic robert83976/fcr-dispatch#645 S1b): the
// FollowButton + FavoriteButton extracted from fcr-sales. Each is a "use client" leaf whose app-specific
// server actions are INJECTED as props (same pattern as @fcr/ui/records), so the control renders identically
// across apps while each app wires its own actions over the shared @fcr/core/follow + /favorites logic. The
// rail sections + the AppShell frame graduate separately in S2 (they are currently inline in fcr-sales'
// AppShell).
export { FollowButton } from "./FollowButton.js";
export { FavoriteButton } from "./FavoriteButton.js";
