import { describe, it, expect } from "vitest";
import {
  sortQuery,
  parseSorts,
  encodeSorts,
  multiSortQuery,
  plainClickSort,
  shiftClickSort,
  type SortKey,
} from "./sort-href.js";

const parse = (qs: string) => Object.fromEntries(new URLSearchParams(qs));

describe("sortQuery — the column-sort link preserves filter params (#107 Slice 3 fix)", () => {
  it("with no baseParams, carries only status/sort/dir (prior behavior)", () => {
    expect(parse(sortQuery("status", "asc", "Approved"))).toEqual({ status: "Approved", sort: "status", dir: "asc" });
    expect(parse(sortQuery("status", "desc"))).toEqual({ sort: "status", dir: "desc" }); // no status
  });

  it("preserves the consumer's baseParams (view/account/team/q) so sorting doesn't reset them", () => {
    const q = parse(sortQuery("days_in_status", "desc", null, { view: "past_due", account: "acc1", team: "Sparta", q: "1234" }));
    expect(q).toEqual({ view: "past_due", account: "acc1", team: "Sparta", q: "1234", sort: "days_in_status", dir: "desc" });
  });

  it("skips empty/undefined baseParams (a blank filter pins no param)", () => {
    const q = parse(sortQuery("sf_name", "asc", null, { view: "trailers", account: "", team: undefined, q: "" }));
    expect(q).toEqual({ view: "trailers", sort: "sf_name", dir: "asc" });
  });

  it("status/sort/dir win over a colliding baseParams key", () => {
    const q = parse(sortQuery("sf_name", "asc", "Approved", { status: "STALE", sort: "STALE", dir: "STALE" }));
    expect(q).toEqual({ status: "Approved", sort: "sf_name", dir: "asc" });
  });
});

describe("parseSorts / encodeSorts — compact multi-sort param round-trip", () => {
  it("parses field:dir,field:dir in order", () => {
    expect(parseSorts("customer:asc,status:desc")).toEqual([
      { field: "customer", dir: "asc" },
      { field: "status", dir: "desc" },
    ]);
  });

  it("empty / null / undefined → []", () => {
    expect(parseSorts("")).toEqual([]);
    expect(parseSorts(null)).toEqual([]);
    expect(parseSorts(undefined)).toEqual([]);
  });

  it("skips malformed entries (missing or bad direction) and keeps the valid ones", () => {
    expect(parseSorts("customer:asc,bogus,status:sideways,name:desc")).toEqual([
      { field: "customer", dir: "asc" },
      { field: "name", dir: "desc" },
    ]);
  });

  it("dedupes a repeated field, keeping the first (priority) occurrence", () => {
    expect(parseSorts("customer:asc,customer:desc")).toEqual([{ field: "customer", dir: "asc" }]);
  });

  it("with an `allowed` set, drops any field outside the whitelist (a crafted/unknown field)", () => {
    expect(parseSorts("customer:asc,evil_col:asc,status:desc", ["customer", "status"])).toEqual([
      { field: "customer", dir: "asc" },
      { field: "status", dir: "desc" },
    ]);
    // no allowed set → unchanged (no whitelist applied)
    expect(parseSorts("evil_col:asc")).toEqual([{ field: "evil_col", dir: "asc" }]);
  });

  it("encodeSorts is the inverse", () => {
    const s: SortKey[] = [{ field: "customer", dir: "asc" }, { field: "status", dir: "desc" }];
    expect(encodeSorts(s)).toBe("customer:asc,status:desc");
    expect(parseSorts(encodeSorts(s))).toEqual(s);
  });
});

describe("multiSortQuery — carries the whole ordered list in one `sort` param", () => {
  it("encodes the list; no `dir` param; preserves baseParams + status", () => {
    const q = parse(multiSortQuery(
      [{ field: "customer", dir: "asc" }, { field: "status", dir: "asc" }],
      "Approved",
      { view: "trucks", q: "wal" },
    ));
    expect(q).toEqual({ view: "trucks", q: "wal", status: "Approved", sort: "customer:asc,status:asc" });
  });

  it("an EMPTY list omits `sort` entirely (default order)", () => {
    expect(parse(multiSortQuery([], null, { view: "trucks" }))).toEqual({ view: "trucks" });
  });
});

describe("plainClickSort — click with no modifier", () => {
  it("replaces the whole sort with just this column, ascending", () => {
    expect(plainClickSort([{ field: "status", dir: "desc" }, { field: "name", dir: "asc" }], "customer")).toEqual([
      { field: "customer", dir: "asc" },
    ]);
  });

  it("flips direction when the column is already the SOLE key", () => {
    expect(plainClickSort([{ field: "customer", dir: "asc" }], "customer")).toEqual([{ field: "customer", dir: "desc" }]);
    expect(plainClickSort([{ field: "customer", dir: "desc" }], "customer")).toEqual([{ field: "customer", dir: "asc" }]);
  });

  it("does NOT flip when the column is active but not the sole key (it resets to single asc)", () => {
    expect(plainClickSort([{ field: "customer", dir: "desc" }, { field: "status", dir: "asc" }], "customer")).toEqual([
      { field: "customer", dir: "asc" },
    ]);
  });
});

describe("shiftClickSort — build up / cycle a multi-key sort", () => {
  it("appends a new field ascending, preserving the existing order", () => {
    expect(shiftClickSort([{ field: "customer", dir: "asc" }], "status")).toEqual([
      { field: "customer", dir: "asc" },
      { field: "status", dir: "asc" },
    ]);
  });

  it("cycles an existing key asc → desc in place (keeps priority)", () => {
    expect(shiftClickSort([{ field: "customer", dir: "asc" }, { field: "status", dir: "asc" }], "customer")).toEqual([
      { field: "customer", dir: "desc" },
      { field: "status", dir: "asc" },
    ]);
  });

  it("cycles desc → removed (drops the key without resetting the rest)", () => {
    expect(shiftClickSort([{ field: "customer", dir: "desc" }, { field: "status", dir: "asc" }], "customer")).toEqual([
      { field: "status", dir: "asc" },
    ]);
  });

  it("is a no-op when at the key cap and the field is new", () => {
    const atCap: SortKey[] = [
      { field: "a", dir: "asc" }, { field: "b", dir: "asc" }, { field: "c", dir: "asc" }, { field: "d", dir: "asc" },
    ];
    expect(shiftClickSort(atCap, "e", 4)).toBe(atCap);
    // but cycling an EXISTING key at the cap still works
    expect(shiftClickSort(atCap, "a", 4)).toEqual([
      { field: "a", dir: "desc" }, { field: "b", dir: "asc" }, { field: "c", dir: "asc" }, { field: "d", dir: "asc" },
    ]);
  });
});
