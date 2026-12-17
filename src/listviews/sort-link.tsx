"use client";

// Interactive sort-header anchor for MULTI-sort mode. Kept tiny + purely presentational: ALL href
// computation lives server-side in MultiSortableHeader (via the pure sort-href.ts helpers), so this
// component only decides, per click, which precomputed href to route to.
//
// Behavior:
//  - Plain left-click → `plainHref` (sort by just this column), client-navigated with scroll preserved.
//  - Shift + left-click → `shiftHref` (add/cycle this column in the multi-sort). We preventDefault, which
//    also suppresses the browser's default shift-click "open in new window".
//  - ⌘/Ctrl-click, middle-click, right-click → left untouched, so open-in-new-tab still works (it opens
//    `plainHref`, i.e. a single-column sort — the sensible thing for a new tab).
//
// Progressive enhancement: the element is a real <a href={plainHref}>, so with JS disabled a plain click
// still sorts by the column (server-rendered). Only the shift-to-append affordance needs JS.

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";

export function SortLink({
  plainHref,
  shiftHref,
  className,
  title,
  children,
}: {
  plainHref: string;
  shiftHref: string;
  className?: string;
  title?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <a
      href={plainHref}
      className={className}
      title={title}
      onClick={(e) => {
        if (e.button !== 0) return; // middle/right: let the browser handle it
        if (e.metaKey || e.ctrlKey) return; // open-in-new-tab (plainHref): native
        e.preventDefault();
        router.push(e.shiftKey ? shiftHref : plainHref, { scroll: false });
      }}
    >
      {children}
    </a>
  );
}
