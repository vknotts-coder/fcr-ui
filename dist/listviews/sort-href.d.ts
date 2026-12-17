export declare function sortQuery(colKey: string, nextDir: "asc" | "desc", status?: string | null, baseParams?: Record<string, string | undefined>): string;
export type SortDir = "asc" | "desc";
export type SortKey = {
    field: string;
    dir: SortDir;
};
/** Default cap on how many sort keys a multi-sort can hold. This MUST equal @fcr/core's `MAX_SORTS` (the
 *  server caps the ORDER BY there); they live in separate packages, so keep them in sync by hand — both are
 *  4 (verified against @fcr/core v0.70.0). A consumer can also pass `maxSorts` through from the core
 *  constant to avoid relying on this copy. */
export declare const MAX_SORT_KEYS = 4;
/** Parse the compact multi-sort param `field:dir,field:dir` into an ordered list. Malformed entries and
 *  bad directions are skipped; a repeated field keeps its FIRST occurrence (priority order).
 *
 *  This is ONLY the new compact encoding — a legacy single-sort URL (`?sort=col&dir=asc`) parses to [] here;
 *  a consumer migrating a view from single to multi sort should fall back to the single `sort`/`dir` pair
 *  when the param has no `:` (so old bookmarks keep sorting). Field keys are assumed to be safe identifiers
 *  (snake_case, no `,` or `:`) — the FCR registry guarantees this; a key containing a separator won't
 *  round-trip.
 *
 *  `parseSorts` does NOT establish a trust boundary: it will return any `field:dir` it's given. Pass
 *  `allowed` (the viewer's selected/offered column keys) so an unknown or crafted field is DROPPED here, and
 *  rely on the server engine (@fcr/core `validateReport` rejects a sort key that isn't a selected column;
 *  the runner only emits a term for a field that resolves in the registry) as the hard floor. */
export declare function parseSorts(param: string | null | undefined, allowed?: Iterable<string>): SortKey[];
/** Encode an ordered sort list back to `field:dir,field:dir`. */
export declare function encodeSorts(sorts: SortKey[]): string;
/** The querystring a MULTI-sort header link points at: `baseParams` first, then `status`, then one `sort`
 *  param carrying the whole ordered list. An EMPTY list omits `sort` entirely (back to the default order).
 *  No `dir` param — direction rides each key. Mirrors sortQuery's precedence (status/sort win on collision). */
export declare function multiSortQuery(sorts: SortKey[], status?: string | null, baseParams?: Record<string, string | undefined>): string;
/** Plain-click intent (no modifier): if the clicked column is the SOLE current key, flip its direction;
 *  otherwise replace the whole sort with just this column, ascending. */
export declare function plainClickSort(current: SortKey[], field: string): SortKey[];
/** Shift-click intent (build up a multi-key sort): a field not in the list is APPENDED ascending (up to
 *  `maxKeys`; at the cap it's a no-op); a field already present CYCLES asc → desc → removed, keeping its
 *  position, so a key can be dropped without resetting the whole sort. */
export declare function shiftClickSort(current: SortKey[], field: string, maxKeys?: number): SortKey[];
//# sourceMappingURL=sort-href.d.ts.map