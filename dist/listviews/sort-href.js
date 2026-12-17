// The querystring a column-sort link points at — pure so it's unit-testable without rendering the grid.
// Order matters: `baseParams` (the consumer's other params — selected view, account/team filter, search)
// is applied FIRST, then status/sort/dir win on any key collision. Empty/undefined baseParams values are
// skipped so a blank filter doesn't pin an empty param. Consumers whose state is entirely in the route
// path pass no baseParams and get just status/sort/dir.
export function sortQuery(colKey, nextDir, status, baseParams) {
    const params = new URLSearchParams();
    if (baseParams)
        for (const [k, v] of Object.entries(baseParams))
            if (v != null && v !== "")
                params.set(k, v);
    if (status)
        params.set("status", status);
    params.set("sort", colKey);
    params.set("dir", nextDir);
    return params.toString();
}
/** Default cap on how many sort keys a multi-sort can hold. This MUST equal @fcr/core's `MAX_SORTS` (the
 *  server caps the ORDER BY there); they live in separate packages, so keep them in sync by hand — both are
 *  4 (verified against @fcr/core v0.70.0). A consumer can also pass `maxSorts` through from the core
 *  constant to avoid relying on this copy. */
export const MAX_SORT_KEYS = 4;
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
export function parseSorts(param, allowed) {
    if (!param)
        return [];
    const allow = allowed ? new Set(allowed) : null;
    const out = [];
    const seen = new Set();
    for (const part of param.split(",")) {
        const i = part.indexOf(":");
        const field = (i === -1 ? part : part.slice(0, i)).trim();
        const dir = i === -1 ? "" : part.slice(i + 1).trim();
        if (!field || (dir !== "asc" && dir !== "desc"))
            continue;
        if (allow && !allow.has(field))
            continue; // drop any field outside the caller's column whitelist
        if (seen.has(field))
            continue;
        seen.add(field);
        out.push({ field, dir });
    }
    return out;
}
/** Encode an ordered sort list back to `field:dir,field:dir`. */
export function encodeSorts(sorts) {
    return sorts.map((s) => `${s.field}:${s.dir}`).join(",");
}
/** The querystring a MULTI-sort header link points at: `baseParams` first, then `status`, then one `sort`
 *  param carrying the whole ordered list. An EMPTY list omits `sort` entirely (back to the default order).
 *  No `dir` param — direction rides each key. Mirrors sortQuery's precedence (status/sort win on collision). */
export function multiSortQuery(sorts, status, baseParams) {
    const params = new URLSearchParams();
    if (baseParams)
        for (const [k, v] of Object.entries(baseParams))
            if (v != null && v !== "")
                params.set(k, v);
    if (status)
        params.set("status", status);
    const enc = encodeSorts(sorts);
    if (enc)
        params.set("sort", enc);
    return params.toString();
}
/** Plain-click intent (no modifier): if the clicked column is the SOLE current key, flip its direction;
 *  otherwise replace the whole sort with just this column, ascending. */
export function plainClickSort(current, field) {
    const only = current.length === 1 ? current[0] : undefined;
    if (only && only.field === field) {
        return [{ field, dir: only.dir === "asc" ? "desc" : "asc" }];
    }
    return [{ field, dir: "asc" }];
}
/** Shift-click intent (build up a multi-key sort): a field not in the list is APPENDED ascending (up to
 *  `maxKeys`; at the cap it's a no-op); a field already present CYCLES asc → desc → removed, keeping its
 *  position, so a key can be dropped without resetting the whole sort. */
export function shiftClickSort(current, field, maxKeys = MAX_SORT_KEYS) {
    const idx = current.findIndex((s) => s.field === field);
    const existing = idx === -1 ? undefined : current[idx];
    if (!existing) {
        if (current.length >= maxKeys)
            return current;
        return [...current, { field, dir: "asc" }];
    }
    if (existing.dir === "asc") {
        const next = current.slice();
        next[idx] = { field, dir: "desc" };
        return next;
    }
    return current.filter((_, i) => i !== idx);
}
