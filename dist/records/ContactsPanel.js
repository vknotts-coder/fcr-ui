"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// @fcr/ui/records — shared Contacts section for a customer page (#537). Extracted from fcr-dispatch (2026-12-02,
// #537 port). Each contact is deletable via reassign-then-delete: when a contact is referenced by units the
// delete returns `needs_reassign` and this panel shows a picker to move those units to another of the customer's
// Active contacts first. Server actions injected per app; visibility is the page's call and the action re-gates.
import { useState, useTransition } from "react";
export default function ContactsPanel({ customerSfId, contacts, deleteAction, restoreAction }) {
    const [state, setState] = useState({});
    const [pending, start] = useTransition();
    const set = (id, s) => setState((m) => ({ ...m, [id]: s }));
    const stateOf = (id) => state[id] ?? { phase: "idle" };
    function runDelete(c, replacement) {
        if (!c.sfId)
            return set(c.id, { phase: "error", message: "This contact isn't synced to Salesforce yet." });
        start(async () => {
            try {
                const r = await deleteAction(c.id, c.sfId, replacement, customerSfId);
                if (r.ok)
                    set(c.id, { phase: "deleted" });
                else if (r.reason === "needs_reassign")
                    set(c.id, { phase: "reassign", references: r.references, replacement: "" });
                else if (r.reason === "cross_customer")
                    set(c.id, { phase: "error", message: `Used by a unit on another customer (${r.units.map((u) => `${u.kind} ${u.unitNumber ?? ""}`.trim()).join(", ")}) — reassign that unit from its own customer first.` });
                else if (r.reason === "reassign_failed")
                    set(c.id, { phase: "error", message: `${r.errors.join(" · ")}${r.reassigned.length ? ` (already moved: ${r.reassigned.map((u) => `${u.kind} ${u.unitNumber ?? ""}`.trim()).join(", ")})` : ""}` });
                else
                    set(c.id, { phase: "error", message: "That contact no longer exists." });
            }
            catch {
                set(c.id, { phase: "error", message: "Delete failed — please retry." });
            }
        });
    }
    function runRestore(c) {
        if (!c.sfId)
            return;
        start(async () => {
            try {
                const r = await restoreAction(c.id, c.sfId, customerSfId);
                set(c.id, r.ok ? { phase: "restored" } : { phase: "error", message: "Could not restore." });
            }
            catch {
                set(c.id, { phase: "error", message: "Restore failed." });
            }
        });
    }
    if (contacts.length === 0) {
        return (_jsxs("section", { className: "bg-white border border-fcr-line rounded-xl px-4 py-6", children: [_jsx(SectionHead, {}), _jsx("p", { className: "text-sm text-fcr-steel italic", children: "No contacts on record for this customer." })] }));
    }
    return (_jsxs("section", { className: "bg-white border border-fcr-line rounded-xl overflow-hidden", children: [_jsx("div", { className: "px-4 pt-4", children: _jsx(SectionHead, {}) }), _jsx("ul", { className: "divide-y divide-fcr-line", children: contacts.map((c) => {
                    const s = stateOf(c.id);
                    // Only Active contacts are valid reassignment targets (saveRecordEdit's validator requires it) — a
                    // non-Active one offered here would bounce with an opaque error (#540 r2). Also exclude any contact
                    // just soft-deleted in its own row this session (#31 review): its server prop still reads Active, but
                    // reassigning onto a now-deleted contact would only be caught by an opaque server re-gate.
                    const others = contacts.filter((o) => o.id !== c.id && o.sfId && o.status === "Active" && stateOf(o.id).phase !== "deleted");
                    return (_jsxs("li", { className: "px-4 py-3", children: [_jsxs("div", { className: "flex items-center justify-between gap-3", children: [_jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "font-semibold text-fcr-ink truncate", children: [c.name ?? "(no name)", c.role && _jsx("span", { className: "ml-2 text-[11px] uppercase tracking-wider text-fcr-steel", children: c.role })] }), _jsx("div", { className: "text-[12px] text-fcr-steel truncate", children: [c.phone, c.email].filter(Boolean).join(" · ") || "—" })] }), s.phase === "deleted" ? (_jsxs("div", { className: "flex items-center gap-2 shrink-0", title: "Restores the contact record only \u2014 any units reassigned off it stay on their new contact.", children: [_jsx("span", { className: "text-sm text-fcr-steel", children: "Deleted \u00B7 recoverable 30d" }), _jsx("button", { onClick: () => runRestore(c), disabled: pending, className: "text-sm underline text-fcr-steel disabled:opacity-50", children: "Restore contact" })] })) : s.phase === "restored" ? (_jsx("span", { className: "text-sm text-fcr-steel shrink-0", children: "Restored" })) : s.phase === "idle" || s.phase === "error" ? (_jsx("button", { onClick: () => set(c.id, { phase: "confirm" }), disabled: pending, className: "shrink-0 px-3 py-1.5 rounded-lg border-2 border-red-300 bg-white text-sm font-semibold text-red-700 disabled:opacity-50", children: "Delete" })) : null] }), s.phase === "error" && _jsx("p", { className: "mt-2 text-sm text-red-700", children: s.message }), s.phase === "confirm" && (_jsxs("div", { className: "mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-red-50/60 border border-red-200 px-3 py-2", children: [_jsx("span", { className: "text-sm text-fcr-ink", children: "Delete this contact? It is recoverable for 30 days." }), _jsx("button", { onClick: () => runDelete(c, null), disabled: pending, className: "px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-50", children: pending ? "Working…" : "Delete" }), _jsx("button", { onClick: () => set(c.id, { phase: "idle" }), disabled: pending, className: "text-sm text-fcr-steel underline", children: "Cancel" })] })), s.phase === "reassign" && (_jsxs("div", { className: "mt-3 rounded-lg bg-fcr-paper border border-fcr-line px-3 py-3 space-y-2", children: [_jsxs("p", { className: "text-sm text-fcr-ink", children: [s.references.length, " unit", s.references.length === 1 ? "" : "s", " still use this contact", " ", "(", s.references.map((r) => `${r.kind} ${r.unitNumber ?? ""}`.trim()).join(", "), "). Reassign them to the contact below \u2014 ", _jsx("span", { className: "font-semibold", children: "this move is permanent" }), " (a later Restore brings the contact back but leaves those units on the new contact):"] }), others.length === 0 ? (_jsx("p", { className: "text-sm text-red-700", children: "No other contact on this customer to reassign to \u2014 add one first." })) : (_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsxs("select", { value: s.replacement, onChange: (e) => set(c.id, { ...s, replacement: e.target.value }), className: "rounded-lg border-2 border-fcr-line px-2 py-1 text-sm", children: [_jsx("option", { value: "", children: "Pick a contact\u2026" }), others.map((o) => (_jsx("option", { value: o.sfId, children: o.name ?? o.sfId }, o.id)))] }), _jsx("button", { onClick: () => runDelete(c, s.replacement), disabled: pending || !s.replacement, className: "px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-40", children: pending ? "Working…" : `Reassign ${s.references.length} & delete` }), _jsx("button", { onClick: () => set(c.id, { phase: "idle" }), disabled: pending, className: "text-sm text-fcr-steel underline", children: "Cancel" })] }))] }))] }, c.id));
                }) })] }));
}
function SectionHead() {
    return _jsx("div", { className: "text-[10px] uppercase tracking-widest font-bold text-fcr-steel mb-2", children: "Contacts" });
}
