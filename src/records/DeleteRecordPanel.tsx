"use client";

// @fcr/ui/records — shared "Danger zone" delete control for a unit record page (#537). Extracted from
// fcr-dispatch/src/components/records/DeleteRecordPanel.tsx (2026-12-02, #537 three-app port) so dispatch,
// estimating and sales render the SAME delete affordance. The app-specific pieces are INJECTED as props: the
// server actions (each app wires its own, re-gating + running the shared @fcr/core/records logic over its pool)
// and the two record hrefs (apps differ: dispatch/estimating use /records/<kind>, sales uses /units). Visibility
// is the page's call (the record-delete gate); the server action re-gates regardless. Type-to-confirm (NEVER a
// browser confirm() dialog). Shows block reasons when the unit has history, and an immediate Undo after delete.

import { useState, useTransition } from "react";
import Link from "next/link";
import type { DeleteResult, DeleteBlocker, UnitKind } from "@fcr/core/records";

type Props = {
  kind: UnitKind;
  id: string;
  unitNumber: string;
  deleteAction: (kind: UnitKind, id: string) => Promise<DeleteResult>;
  restoreAction: (kind: UnitKind, id: string) => Promise<{ ok: boolean }>;
  /** Back-to-list link (e.g. `/records/truck`). */
  recordsHref: string;
  /** Reload-this-record link (e.g. `/records/truck/<id>`). */
  recordHref: string;
};

export default function DeleteRecordPanel({ kind, id, unitNumber, deleteAction, restoreAction, recordsHref, recordHref }: Props) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [pending, start] = useTransition();
  const [blockers, setBlockers] = useState<DeleteBlocker[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<null | { purgeAt: string }>(null);
  const [restored, setRestored] = useState(false);

  const confirmMatches = typed.trim().toUpperCase() === unitNumber.trim().toUpperCase();

  function doDelete() {
    setError(null);
    setBlockers(null);
    start(async () => {
      try {
        const r: DeleteResult = await deleteAction(kind, id);
        if (r.ok) setDone({ purgeAt: r.purgeAt });
        else if (r.reason === "blocked") setBlockers(r.blockers);
        else setError("That record no longer exists or was already deleted.");
      } catch {
        setError("Delete failed — please retry. If it keeps failing, flag it.");
      }
    });
  }

  function doRestore() {
    setError(null);
    start(async () => {
      try {
        const r = await restoreAction(kind, id);
        if (r.ok) setRestored(true);
        else setError("Could not restore — it may have already been purged.");
      } catch {
        setError("Restore failed — please retry.");
      }
    });
  }

  const purgeLabel = done ? new Date(done.purgeAt).toLocaleDateString() : "";

  return (
    <section className="rounded-2xl border-2 border-red-200 bg-red-50/60 p-5">
      <div className="text-[10px] uppercase tracking-widest font-bold text-red-700 mb-1">Danger zone</div>

      {done && !restored && (
        <div className="space-y-3">
          <p className="text-sm text-fcr-ink">
            <span className="font-semibold">Deleted.</span> {kind === "truck" ? "Truck" : "Trailer"}{" "}
            <span className="font-mono">{unitNumber}</span> is hidden and recoverable until{" "}
            <span className="font-semibold">{purgeLabel}</span> (30 days), after which it is removed from
            Salesforce too.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={doRestore}
              disabled={pending}
              className="px-3 py-1.5 rounded-lg border-2 border-fcr-line bg-white text-sm font-semibold disabled:opacity-50"
            >
              {pending ? "Undoing…" : "Undo"}
            </button>
            <Link href={recordsHref} className="text-sm text-fcr-steel underline">
              Back to records
            </Link>
          </div>
          {error && <p className="text-sm text-red-700">{error}</p>}
        </div>
      )}

      {restored && (
        <p className="text-sm text-fcr-ink">
          <span className="font-semibold">Restored.</span>{" "}
          <Link href={recordHref} className="text-fcr-steel underline">
            Reload the record
          </Link>
          .
        </p>
      )}

      {!done && !restored && (
        <>
          <p className="text-sm text-fcr-steel mb-3">
            Delete this {kind}. It is hidden immediately and recoverable for 30 days; after that it is removed
            from Salesforce. A unit with dispatch, payroll, charge, or photo history can’t be deleted.
          </p>

          {!open && (
            <button
              onClick={() => {
                setOpen(true);
                setBlockers(null);
                setError(null);
              }}
              className="px-3 py-1.5 rounded-lg border-2 border-red-300 bg-white text-sm font-semibold text-red-700"
            >
              Delete this {kind}
            </button>
          )}

          {open && (
            <div className="space-y-3">
              {blockers && blockers.length > 0 ? (
                <div className="rounded-lg bg-white border border-red-200 p-3">
                  <p className="text-sm font-semibold text-red-700 mb-1">
                    Can’t delete — this {kind} has history:
                  </p>
                  <ul className="text-sm text-fcr-ink list-disc pl-5">
                    {blockers.map((b) => (
                      <li key={b.label}>
                        {b.count} {b.label}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-fcr-steel mt-2">
                    Records with history are kept, not deleted. (Archiving isn’t built yet.)
                  </p>
                </div>
              ) : (
                <label className="block text-sm text-fcr-ink">
                  Type <span className="font-mono font-semibold">{unitNumber}</span> to confirm:
                  <input
                    value={typed}
                    onChange={(e) => setTyped(e.target.value)}
                    className="mt-1 block w-full max-w-xs rounded-lg border-2 border-fcr-line px-2 py-1 font-mono"
                    autoComplete="off"
                    spellCheck={false}
                  />
                </label>
              )}

              {error && <p className="text-sm text-red-700">{error}</p>}

              <div className="flex items-center gap-3">
                {!(blockers && blockers.length > 0) && (
                  <button
                    onClick={doDelete}
                    disabled={!confirmMatches || pending}
                    className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-40"
                  >
                    {pending ? "Deleting…" : "Delete"}
                  </button>
                )}
                <button
                  onClick={() => {
                    setOpen(false);
                    setTyped("");
                    setBlockers(null);
                    setError(null);
                  }}
                  disabled={pending}
                  className="px-3 py-1.5 rounded-lg border-2 border-fcr-line bg-white text-sm font-semibold disabled:opacity-50"
                >
                  {blockers && blockers.length > 0 ? "Close" : "Cancel"}
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
