import type { ReactNode, CSSProperties } from "react";
import type { CellValue, ReportColumn, TabularResult } from "@fcr/core/reports";
import type { ReportSort } from "@fcr/core/reports/definition";
import { type CellFormatters, type DateStyle } from "../cells.js";
import { type SortKey } from "./sort-href.js";
import { type EditInput, type EditCommit } from "./editable-cell.js";
export type { EditInput, EditCommit } from "./editable-cell.js";
/** Opt-in inline editing for a list grid. When provided, a cell whose column `specFor` returns a non-null
 *  input spec (and whose row resolves to a record id) renders as an editable cell wired to `onCommit`. Omit
 *  the prop for the default read-only grid. The consumer owns all policy: which columns are editable, the
 *  gated commit action, and how a row maps to its record id. The first (record-link) column stays a
 *  navigation link and is never made editable. */
export type EditableConfig = {
    specFor: (col: ReportColumn) => EditInput | null;
    onCommit: EditCommit;
    /** Maps a row to its STABLE, UNIQUE record id — used both as the React key for the <tr> and as the commit
     *  target for an editable cell. It MUST be (a) unique across the whole result set and (b) stable for a
     *  given record across a re-sort/re-query: derive it from the record's own id, never from sort position or
     *  a non-unique column. A duplicate or position-derived id makes React reuse rows by slot and silently
     *  reintroduces the frozen-editable-cell bug this grid's stable keying fixes. Return null only for a row
     *  that is never editable (its key then falls back to href, then index). */
    rowId: (row: Record<string, CellValue>, href: string | null) => string | null;
};
/** Opt-in per-row action slot. When provided, the grid renders ONE extra LEADING cell per row, containing
 *  whatever `render(id, row)` returns (e.g. a follow/star toggle) for a row whose `rowId` resolves to a
 *  non-null id; a row with a null id gets an empty lead cell so columns stay aligned. The grid stays
 *  generic — it knows nothing about what the cell does. `rowId` carries the SAME stable-unique contract as
 *  EditableConfig.rowId: it is used as the <tr> key when provided, so a STATEFUL rendered control (a client
 *  toggle holding useState) can't be reused by slot on a re-sort and show the wrong row's state — the same
 *  freeze-on-sort bug class the editable keying fixes. Omit the prop for no lead column. */
export type RowAction = {
    rowId: (row: Record<string, CellValue>, href: string | null) => string | null;
    render: (id: string, row: Record<string, CellValue>) => ReactNode;
    /** Visually-hidden header label for the lead column (accessibility). Default: "Actions". */
    headerLabel?: string;
};
/** Header cell: a link that sorts by this column. Clicking the already-active column flips direction;
 *  a new column starts ascending. Carries aria-sort for assistive tech. The sort href preserves `status`
 *  (the dropdown selection) AND every entry in `baseParams` — the consumer's other querystring params
 *  (a selected list view, an account/team filter, a search term) — so sorting doesn't reset them.
 *  `baseParams` is set first, then `status`/`sort`/`dir` win on any key collision. Empty/undefined values
 *  are skipped. A consumer whose page state is entirely in the path (e.g. `/list/[object]/[view]`) passes
 *  nothing and gets the prior behavior. */
export declare function SortableHeader({ col, sort, status, baseParams, className, style }: {
    col: ReportColumn;
    sort: ReportSort;
    status?: string | null;
    baseParams?: Record<string, string | undefined>;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
/** Header cell for MULTI-column sort (opt-in via ListGrid's `sorts` prop). Plain click sorts by just this
 *  column; SHIFT-click adds/cycles it in the sort stack (asc → desc → removed) via the client `SortLink`.
 *  An active column shows its direction caret and — when more than one key is active — a small priority
 *  index (1, 2, …) so the user can read "customer, then status". Both hrefs are computed server-side from
 *  the pure sort-href helpers, so the client component stays dumb. `maxSorts` caps the stack. */
export declare function MultiSortableHeader({ col, sorts, status, baseParams, maxSorts, className, style, }: {
    col: ReportColumn;
    sorts: SortKey[];
    status?: string | null;
    baseParams?: Record<string, string | undefined>;
    maxSorts?: number;
    className?: string;
    style?: CSSProperties;
}): import("react").JSX.Element;
export default function ListGrid({ result, sort, sorts, maxSorts, status, baseParams, fmt, dateFormat, editable, rowAction, stickyFirstColumn, topScrollbar, density, }: {
    result: TabularResult;
    sort: ReportSort;
    /** Opt-in MULTI-column sort: the active ordered sort list (highest-priority first). When provided and
     *  non-empty, headers switch to shift-click multi-sort (MultiSortableHeader) and `sort` is ignored for
     *  the header UI. Omit it for the default single-column behavior — existing consumers are untouched. */
    sorts?: SortKey[];
    /** Cap on the multi-sort stack (should match the @fcr/core MAX_SORTS the server enforces). */
    maxSorts?: number;
    status?: string | null;
    /** Extra querystring params to preserve on every column-sort link (a selected view, account/team filter,
     *  search term). See SortableHeader. Omit when all page state lives in the route path. */
    baseParams?: Record<string, string | undefined>;
    fmt?: CellFormatters;
    /** How date cells render: `"iso"` (YYYY-MM-DD, default), `"us"` (MM/DD/YY) or `"us-long"` (MM/DD/YYYY). Serializable, so a server
     *  page can set it (unlike `fmt`). Also threaded into editable date cells so an edited date reads the same. */
    dateFormat?: DateStyle;
    /** Opt-in inline editing. Omit for the default read-only grid. See EditableConfig. */
    editable?: EditableConfig;
    /** Opt-in per-row action slot (a leading cell). Omit for no lead column. See RowAction. */
    rowAction?: RowAction;
    /** Opt-in: freeze the first column as the table scrolls horizontally, and let that column's text wrap
     *  (so a long record name stacks instead of forcing the table wide). The frozen zone is the first DATA
     *  column plus the leading rowAction cell when present. Off by default, so other consumers' tables are
     *  unchanged. Sticky cells get an opaque background, so they don't pick up the row-hover tint. */
    stickyFirstColumn?: boolean;
    /** Opt-in: also expose the horizontal scrollbar at the TOP of the table (a synced strip above it), not only
     *  at the bottom. Off by default. Composes with stickyFirstColumn. See TableScroll. */
    topScrollbar?: boolean;
    /** Row density. "comfortable" (default) is the standard row height; "compact" tightens body-row padding +
     *  text so more rows fit on screen without scrolling. The header row is unchanged. Default is identical to
     *  the prior output, so every existing consumer is untouched. */
    density?: "comfortable" | "compact";
}): import("react").JSX.Element;
//# sourceMappingURL=list-grid.d.ts.map