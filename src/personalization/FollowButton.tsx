"use client";

import { useState, useTransition } from "react";

// Per-user Follow toggle on a record — shared shell-personalization control (epic robert83976/fcr-dispatch#645
// S1b), extracted verbatim from fcr-sales. Optimistic: flips immediately, reverts on a server error. The
// toggle action is INJECTED per app (`onToggle`) — same pattern as @fcr/ui/records — so each app wires its own
// "use server" action over the shared @fcr/core/follow logic (which re-gates + persists to
// fcr_core.record_follow, app-owned, not SF-synced). The valid record-type SET is an app concern (sales:
// truck/trailer/customer/contact; parts: truck), so the component is GENERIC over it (`T extends string`):
// each app passes its own closed union as `type` and T flows through to `onToggle`, preserving the app's
// compile-time validation end-to-end (and matching the strongly-typed injected-action convention in
// @fcr/ui/records) without this package importing any app enum.
export function FollowButton<T extends string>({
  type,
  id,
  initialFollowing,
  compact = false,
  onToggle,
}: {
  type: T;
  id: string;
  initialFollowing: boolean;
  /** Compact = a star-icon-only toggle (no "Follow"/"Following" label, no min-height), so a dense list row
   *  isn't forced tall by the button. The full labeled button is the default. */
  compact?: boolean;
  /** The app's follow/unfollow action (a "use server" action passed as a prop). Called with the record
   *  type (the app's own union T), its id, and the desired follow state. */
  onToggle: (type: T, id: string, follow: boolean) => Promise<void>;
}) {
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, startTransition] = useTransition();

  function toggle() {
    const next = !following;
    setFollowing(next); // optimistic
    startTransition(async () => {
      try {
        await onToggle(type, id, next);
      } catch {
        setFollowing(!next); // revert on failure
      }
    });
  }

  const star = (size: number) => (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden
      fill={following ? "#cc5500" : "none"} stroke={following ? "#cc5500" : "currentColor"} strokeWidth="2">
      <path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z" />
    </svg>
  );

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={following}
        aria-label={following ? "Following — click to unfollow" : "Follow this record"}
        title={following ? "Following" : "Follow"}
        className={`inline-flex items-center justify-center p-1 rounded disabled:opacity-60 ${
          following ? "text-fcr-orange" : "text-fcr-steel hover:text-fcr-orange"
        }`}
      >
        {star(16)}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-pressed={following}
      className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-lg text-sm font-semibold border disabled:opacity-60 ${
        following
          ? "bg-fcr-ink text-white border-fcr-ink hover:bg-fcr-graphite"
          : "bg-white text-fcr-ink-2 border-fcr-line hover:border-fcr-orange hover:text-fcr-orange"
      }`}
    >
      {star(15)}
      {following ? "Following" : "Follow"}
    </button>
  );
}
