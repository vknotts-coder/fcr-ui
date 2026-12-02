"use client";

// @fcr/ui/records — shared Delete-customer control for a customer page (#537). Extracted from fcr-dispatch
// (2026-12-02, #537 port). A customer is deletable ONLY when clean — no trucks, trailers, contacts, or photo
// estimates; when blocked the panel lists what's in the way and the button is disabled. Server actions injected
// per app; visibility is the page's call (the record-delete gate) and the action re-gates. Inline Undo on
// delete; durable restore is on the Deleted-Records list.

import { useState, useTransition } from "react";
import type { CustomerDeleteResult, DeleteBlocker } from "@fcr/core/records";

type Props = {
  customerSfId: string;
  customerName: string;
  blockers: DeleteBlocker[];
  deleteAction: (customerSfId: string) => Promise<CustomerDeleteResult>;
  restoreAction: (customerSfId: string) => Promise<{ ok: boolean }>;
};

type Phase =
  | { phase: "idle" }
  | { phase: "confirm" }
  | { phase: "error"; message: string }
  | { phase: "deleted" }
  | { phase: "restored" };

export default function CustomerDeletePanel({ customerSfId, customerName, blockers, deleteAction, restoreAction }: Props) {
  const [state, setState] = useState<Phase>({ phase: "idle" });
  const [pending, start] = useTransition();
  const blocked = blockers.length > 0;

  function runDelete() {
    start(async () => {
      try {
        const r: CustomerDeleteResult = await deleteAction(customerSfId);
        if (r.ok) setState({ phase: "deleted" });
        else if (r.reason === "blocked")
          setState({ phase: "error", message: `Can't delete — now has ${r.blockers.map((b) => `${b.count} ${b.label}`).join(", ")}. Remove those first.` });
        else setState({ phase: "error", message: "That customer no longer exists." });
      } catch {
        setState({ phase: "error", message: "Delete failed — please retry." });
      }
    });
  }

  function runRestore() {
    start(async () => {
      try {
        const r = await restoreAction(customerSfId);
        setState(r.ok ? { phase: "restored" } : { phase: "error", message: "Could not restore — may already be purged." });
      } catch {
        setState({ phase: "error", message: "Restore failed." });
      }
    });
  }

  return (
    <section className="bg-white border border-fcr-line rounded-xl px-4 py-4">
      <div className="text-[10px] uppercase tracking-widest font-bold text-fcr-steel mb-3">Danger zone</div>

      {state.phase === "deleted" ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-fcr-steel">Customer deleted · recoverable for 30 days.</span>
          <button onClick={runRestore} disabled={pending} className="text-sm underline text-fcr-steel disabled:opacity-50">
            {pending ? "Restoring…" : "Undo"}
          </button>
        </div>
      ) : state.phase === "restored" ? (
        <span className="text-sm text-fcr-steel">Customer restored.</span>
      ) : blocked ? (
        <div className="space-y-2">
          <p className="text-sm text-fcr-ink">
            This customer can&apos;t be deleted while records exist under it:
          </p>
          <ul className="text-sm text-fcr-steel list-disc pl-5">
            {blockers.map((b) => (
              <li key={b.label}><span className="tabular-nums font-semibold text-fcr-ink">{b.count}</span> {b.label}</li>
            ))}
          </ul>
          <p className="text-[12px] text-fcr-steel italic">
            Delete or reassign those first. Only a clean customer (a mistaken or duplicate entry with nothing under
            it) can be deleted.
          </p>
          <button disabled className="px-3 py-1.5 rounded-lg border-2 border-fcr-line bg-white text-sm font-semibold text-fcr-steel opacity-50 cursor-not-allowed">
            Delete customer
          </button>
        </div>
      ) : state.phase === "confirm" ? (
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-red-50/60 border border-red-200 px-3 py-2">
          <span className="text-sm text-fcr-ink">Delete <span className="font-semibold">{customerName}</span>? Recoverable for 30 days, then removed from Salesforce.</span>
          <button onClick={runDelete} disabled={pending} className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-50">
            {pending ? "Working…" : "Delete"}
          </button>
          <button onClick={() => setState({ phase: "idle" })} disabled={pending} className="text-sm text-fcr-steel underline">Cancel</button>
        </div>
      ) : (
        <div className="space-y-2">
          {state.phase === "error" && <p className="text-sm text-red-700">{state.message}</p>}
          <button
            onClick={() => setState({ phase: "confirm" })}
            disabled={pending}
            className="px-3 py-1.5 rounded-lg border-2 border-red-300 bg-white text-sm font-semibold text-red-700 disabled:opacity-50"
          >
            Delete customer
          </button>
        </div>
      )}
    </section>
  );
}
