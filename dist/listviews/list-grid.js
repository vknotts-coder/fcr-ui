import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import Link from "next/link";
import { renderCell, dateInputValue, defaultFormatters } from "../cells.js";
import { sortQuery } from "./sort-href.js";
import { EditableCell } from "./editable-cell.js";
import { TableScroll } from "./table-scroll.js";
const thBase = "px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-fcr-steel border-b border-fcr-line whitespace-nowrap";
// Width (px) of the frozen leading rowAction cell, so the first DATA column's sticky offset lines up exactly
// behind it. Only used when stickyFirstColumn + rowAction are both on.
const STICKY_LEAD_W = 52;
// Base classes for a frozen (sticky-left) cell: opaque background so scrolled content can't show through.
const STICKY_CELL = "sticky z-10 bg-white";
/** Header cell: a link that sorts by this column. Clicking the already-active column flips direction;
 *  a new column starts ascending. Carries aria-sort for assistive tech. The sort href preserves `status`
 *  (the dropdown selection) AND every entry in `baseParams` — the consumer's other querystring params
 *  (a selected list view, an account/team filter, a search term) — so sorting doesn't reset them.
 *  `baseParams` is set first, then `status`/`sort`/`dir` win on any key collision. Empty/undefined values
 *  are skipped. A consumer whose page state is entirely in the path (e.g. `/list/[object]/[view]`) passes
 *  nothing and gets the prior behavior. */
export function SortableHeader({ col, sort, status, baseParams, className, style }) {
    const active = sort.field === col.key;
    const nextDir = active && sort.dir === "asc" ? "desc" : "asc";
    const ariaSort = active ? (sort.dir === "asc" ? "ascending" : "descending") : "none";
    const caret = active ? (sort.dir === "asc" ? "▲" : "▼") : "";
    return (_jsx("th", { className: `${thBase}${className ? ` ${className}` : ""}`, scope: "col", "aria-sort": ariaSort, style: { textAlign: col.numeric ? "right" : "left", ...style }, children: _jsxs(Link, { href: `?${sortQuery(col.key, nextDir, status, baseParams)}`, className: `inline-flex items-center gap-1 hover:text-fcr-red ${active ? "text-fcr-red" : ""}`, scroll: false, children: [col.label, _jsx("span", { "aria-hidden": true, className: "text-[8px]", children: caret })] }) }));
}
export default function ListGrid({ result, sort, status, baseParams, fmt = defaultFormatters, dateFormat = "iso", editable, rowAction, stickyFirstColumn = false, topScrollbar = false, density = "comfortable", }) {
    // Left offset (px) the first DATA column sticks at: behind the frozen rowAction lead cell when there is one.
    const firstColLeft = rowAction ? STICKY_LEAD_W : 0;
    // Body-cell density. "comfortable" reproduces the prior cellTd/cellTdNum exactly; "compact" tightens the
    // vertical padding + text so more rows fit without scrolling. Header stays comfortable (one row, no gain).
    const pad = density === "compact" ? "px-2 py-1 text-xs" : "px-3 py-1.5 text-sm";
    const bodyTd = `${pad} text-fcr-ink border-b border-fcr-line/60 whitespace-nowrap`;
    const bodyTdNum = `${pad} text-fcr-ink text-right tabular-nums border-b border-fcr-line/60 whitespace-nowrap`;
    if (result.rows.length === 0) {
        return _jsx("p", { className: "py-10 text-center text-sm text-fcr-steel", children: "No records match this view." });
    }
    // Dev-only guard: a duplicate row key makes React reuse rows by slot and silently resurrects the
    // frozen-editable-cell bug. Collect keys as we render and warn (never in prod) if editable.rowId
    // isn't unique across the result set.
    const seenRowKeys = process.env.NODE_ENV !== "production" && (editable || rowAction) ? new Set() : null;
    const table = (_jsxs("table", { className: "min-w-full border-collapse", children: [_jsx("thead", { children: _jsxs("tr", { children: [rowAction && (_jsx("th", { className: `${thBase}${stickyFirstColumn ? ` ${STICKY_CELL} left-0` : ""}`, scope: "col", style: stickyFirstColumn ? { width: STICKY_LEAD_W, minWidth: STICKY_LEAD_W } : undefined, children: _jsx("span", { className: "sr-only", children: rowAction.headerLabel ?? "Actions" }) })), result.columns.map((c, ci) => (_jsx(SortableHeader, { col: c, sort: sort, status: status, baseParams: baseParams, className: ci === 0 && stickyFirstColumn ? `${STICKY_CELL} border-r border-fcr-line` : undefined, style: ci === 0 && stickyFirstColumn ? { left: firstColLeft } : undefined }, c.key)))] }) }), _jsx("tbody", { children: result.rows.map((row, i) => {
                    const href = result.hrefs[i];
                    // STABLE row id — computed ONCE per row and used for BOTH the <tr> key and the editable cell's
                    // commit target, so React's row identity and the cell's write target can never diverge.
                    // Never the array index: sorting/filtering re-requests the page and returns rows in a new order;
                    // an index key makes React reuse the <tr> (and its stateful EditableCell children) at each
                    // POSITION, so an editable cell keeps the prior row's value and the column appears frozen while
                    // read-only columns move (fcr-trailers #88, go-live revert 2026-11-03). A stable id makes React
                    // MOVE the row + its cells to the new position. Falls back to href, then index, for a row with
                    // no id (which is never editable — see EditableConfig.rowId).
                    const rid = editable?.rowId(row, href ?? null) ?? null;
                    // The per-row-action id is derived the same way; it keys the <tr> when there is no editable id,
                    // so a stateful rendered control (a client follow toggle) can't be reused by slot on a re-sort.
                    const actionId = rowAction?.rowId(row, href ?? null) ?? null;
                    const rowKey = rid ?? actionId ?? href ?? `row-${i}`;
                    if (seenRowKeys) {
                        if (seenRowKeys.has(rowKey)) {
                            // eslint-disable-next-line no-console
                            console.warn(`[ListGrid] duplicate row key "${rowKey}" — editable cells / row actions can freeze on sort; rowId must return a unique, stable id per row.`);
                        }
                        seenRowKeys.add(rowKey);
                    }
                    return (_jsxs("tr", { className: "hover:bg-fcr-paper/60", children: [rowAction && (_jsx("td", { className: `${bodyTd}${stickyFirstColumn ? ` ${STICKY_CELL} left-0` : ""}`, style: stickyFirstColumn ? { width: STICKY_LEAD_W, minWidth: STICKY_LEAD_W } : undefined, children: actionId ? rowAction.render(actionId, row) : null })), result.columns.map((c, ci) => {
                                const text = renderCell(row[c.key] ?? null, c, fmt, dateFormat);
                                const linked = ci === 0 && href && text !== "—";
                                // The first (record-link) column stays navigable; every other column may be editable.
                                const spec = !linked ? editable?.specFor(c) ?? null : null;
                                // Reuse the row-level `rid` (one rowId() call per row) as the cell's commit target.
                                if (spec && rid) {
                                    const v = row[c.key];
                                    // A date column binds a YYYY-MM-DD calendar string to its <input type="date">. A
                                    // neon-hydrated Date String()'d here would be a locale toString ("Sat Sep 11 2026 …") —
                                    // blank input + mangled resting display — so normalize date cells like the display path.
                                    const initialRaw = c.type === "date" ? dateInputValue(v ?? null) : v == null ? "" : String(v);
                                    return (_jsx(EditableCell, { rowId: rid, col: c, spec: spec, initialRaw: initialRaw, onCommit: editable.onCommit, dateFormat: dateFormat }, c.key));
                                }
                                // The frozen first column: override nowrap so a long name wraps (with a bounded width so
                                // the wrap actually engages), stick it left behind any rowAction cell, and give it an
                                // opaque bg + right border to read as a pinned column.
                                const stickyFirst = ci === 0 && stickyFirstColumn;
                                const cellClass = stickyFirst
                                    ? `${pad} text-fcr-ink border-b border-fcr-line/60 whitespace-normal break-words ${STICKY_CELL} border-r border-fcr-line`
                                    : c.numeric
                                        ? bodyTdNum
                                        : bodyTd;
                                const cellStyle = stickyFirst
                                    ? { left: firstColLeft, minWidth: 150, maxWidth: 240 }
                                    : undefined;
                                return (_jsx("td", { className: cellClass, style: cellStyle, children: linked ? (_jsx(Link, { href: href, className: "text-fcr-red hover:underline font-medium", children: text })) : (text) }, c.key));
                            })] }, rowKey));
                }) })] }));
    // topScrollbar wraps the table in a scroll container that also exposes a synced top bar; otherwise the
    // table sits in a plain horizontally-scrolling div (prior behavior). Either way the body container is the
    // sticky-column scroll port.
    return topScrollbar ? _jsx(TableScroll, { children: table }) : _jsx("div", { className: "overflow-x-auto", children: table });
}
