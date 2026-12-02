"use client";

// @fcr/ui/records — shared Contacts section for a customer page (#537). Extracted from fcr-dispatch (2026-12-02,
// #537 port). Each contact is deletable via reassign-then-delete: when a contact is referenced by units the
// delete returns `needs_reassign` and this panel shows a picker to move those units to another of the customer's
// Active contacts first. Server actions injected per app; visibility is the page's call and the action re-gates.

import { useState, useTransition } from "react";
import type { ContactRow, ContactDeleteResult, ContactRef } from "@fcr/core/records";

type Props = {
  customerSfId: string;
  contacts: ContactRow[];
  deleteAction: (contactId: string, contactSfId: string, replacementSfId: string | null, customerSfId: string) => Promise<ContactDeleteResult>;
  restoreAction: (contactId: string, contactSfId: string, customerSfId: string) => Promise<{ ok: boolean }>;
};

type RowState =
  | { phase: "idle" }
  | { phase: "confirm" }
  | { phase: "reassign"; references: ContactRef[]; replacement: string }
  | { phase: "error"; message: string }
  | { phase: "deleted" }
  | { phase: "restored" };

export default function ContactsPanel({ customerSfId, contacts, deleteAction, restoreAction }: Props) {
  const [state, setState] = useState<Record<string, RowState>>({});
  const [pending, start] = useTransition();

  const set = (id: string, s: RowState) => setState((m) => ({ ...m, [id]: s }));
  const stateOf = (id: string): RowState => state[id] ?? { phase: "idle" };

  function runDelete(c: ContactRow, replacement: string | null) {
    if (!c.sfId) return set(c.id, { phase: "error", message: "This contact isn't synced to Salesforce yet." });
    start(async () => {
      try {
        const r: ContactDeleteResult = await deleteAction(c.id, c.sfId!, replacement, customerSfId);
        if (r.ok) set(c.id, { phase: "deleted" });
        else if (r.reason === "needs_reassign") set(c.id, { phase: "reassign", references: r.references, replacement: "" });
        else if (r.reason === "cross_customer")
          set(c.id, { phase: "error", message: `Used by a unit on another customer (${r.units.map((u) => `${u.kind} ${u.unitNumber ?? ""}`.trim()).join(", ")}) — reassign that unit from its own customer first.` });
        else if (r.reason === "reassign_failed")
          set(c.id, { phase: "error", message: `${r.errors.join(" · ")}${r.reassigned.length ? ` (already moved: ${r.reassigned.map((u) => `${u.kind} ${u.unitNumber ?? ""}`.trim()).join(", ")})` : ""}` });
        else set(c.id, { phase: "error", message: "That contact no longer exists." });
      } catch {
        set(c.id, { phase: "error", message: "Delete failed — please retry." });
      }
    });
  }

  function runRestore(c: ContactRow) {
    if (!c.sfId) return;
    start(async () => {
      try {
        const r = await restoreAction(c.id, c.sfId!, customerSfId);
        set(c.id, r.ok ? { phase: "restored" } : { phase: "error", message: "Could not restore." });
      } catch {
        set(c.id, { phase: "error", message: "Restore failed." });
      }
    });
  }

  if (contacts.length === 0) {
    return (
      <section className="bg-white border border-fcr-line rounded-xl px-4 py-6">
        <SectionHead />
        <p className="text-sm text-fcr-steel italic">No contacts on record for this customer.</p>
      </section>
    );
  }

  return (
    <section className="bg-white border border-fcr-line rounded-xl overflow-hidden">
      <div className="px-4 pt-4">
        <SectionHead />
      </div>
      <ul className="divide-y divide-fcr-line">
        {contacts.map((c) => {
          const s = stateOf(c.id);
          // Only Active contacts are valid reassignment targets (saveRecordEdit's validator requires it) — a
          // non-Active one offered here would bounce with an opaque error (#540 r2). Also exclude any contact
          // just soft-deleted in its own row this session (#31 review): its server prop still reads Active, but
          // reassigning onto a now-deleted contact would only be caught by an opaque server re-gate.
          const others = contacts.filter((o) => o.id !== c.id && o.sfId && o.status === "Active" && stateOf(o.id).phase !== "deleted");
          return (
            <li key={c.id} className="px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold text-fcr-ink truncate">
                    {c.name ?? "(no name)"}
                    {c.role && <span className="ml-2 text-[11px] uppercase tracking-wider text-fcr-steel">{c.role}</span>}
                  </div>
                  <div className="text-[12px] text-fcr-steel truncate">{[c.phone, c.email].filter(Boolean).join(" · ") || "—"}</div>
                </div>

                {s.phase === "deleted" ? (
                  <div className="flex items-center gap-2 shrink-0" title="Restores the contact record only — any units reassigned off it stay on their new contact.">
                    <span className="text-sm text-fcr-steel">Deleted · recoverable 30d</span>
                    <button onClick={() => runRestore(c)} disabled={pending} className="text-sm underline text-fcr-steel disabled:opacity-50">Restore contact</button>
                  </div>
                ) : s.phase === "restored" ? (
                  <span className="text-sm text-fcr-steel shrink-0">Restored</span>
                ) : s.phase === "idle" || s.phase === "error" ? (
                  <button
                    onClick={() => set(c.id, { phase: "confirm" })}
                    disabled={pending}
                    className="shrink-0 px-3 py-1.5 rounded-lg border-2 border-red-300 bg-white text-sm font-semibold text-red-700 disabled:opacity-50"
                  >
                    Delete
                  </button>
                ) : null}
              </div>

              {s.phase === "error" && <p className="mt-2 text-sm text-red-700">{s.message}</p>}

              {s.phase === "confirm" && (
                <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-red-50/60 border border-red-200 px-3 py-2">
                  <span className="text-sm text-fcr-ink">Delete this contact? It is recoverable for 30 days.</span>
                  <button onClick={() => runDelete(c, null)} disabled={pending} className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-50">
                    {pending ? "Working…" : "Delete"}
                  </button>
                  <button onClick={() => set(c.id, { phase: "idle" })} disabled={pending} className="text-sm text-fcr-steel underline">Cancel</button>
                </div>
              )}

              {s.phase === "reassign" && (
                <div className="mt-3 rounded-lg bg-fcr-paper border border-fcr-line px-3 py-3 space-y-2">
                  <p className="text-sm text-fcr-ink">
                    {s.references.length} unit{s.references.length === 1 ? "" : "s"} still use this contact
                    {" "}({s.references.map((r) => `${r.kind} ${r.unitNumber ?? ""}`.trim()).join(", ")}). Reassign them to the
                    contact below — <span className="font-semibold">this move is permanent</span> (a later Restore brings the
                    contact back but leaves those units on the new contact):
                  </p>
                  {others.length === 0 ? (
                    <p className="text-sm text-red-700">No other contact on this customer to reassign to — add one first.</p>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={s.replacement}
                        onChange={(e) => set(c.id, { ...s, replacement: e.target.value })}
                        className="rounded-lg border-2 border-fcr-line px-2 py-1 text-sm"
                      >
                        <option value="">Pick a contact…</option>
                        {others.map((o) => (
                          <option key={o.id} value={o.sfId!}>{o.name ?? o.sfId}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => runDelete(c, s.replacement)}
                        disabled={pending || !s.replacement}
                        className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-40"
                      >
                        {pending ? "Working…" : `Reassign ${s.references.length} & delete`}
                      </button>
                      <button onClick={() => set(c.id, { phase: "idle" })} disabled={pending} className="text-sm text-fcr-steel underline">Cancel</button>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SectionHead() {
  return <div className="text-[10px] uppercase tracking-widest font-bold text-fcr-steel mb-2">Contacts</div>;
}
