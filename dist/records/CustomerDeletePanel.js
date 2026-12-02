"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// @fcr/ui/records — shared Delete-customer control for a customer page (#537). Extracted from fcr-dispatch
// (2026-12-02, #537 port). A customer is deletable ONLY when clean — no trucks, trailers, contacts, or photo
// estimates; when blocked the panel lists what's in the way and the button is disabled. Server actions injected
// per app; visibility is the page's call (the record-delete gate) and the action re-gates. Inline Undo on
// delete; durable restore is on the Deleted-Records list.
import { useState, useTransition } from "react";
export default function CustomerDeletePanel({ customerSfId, customerName, blockers, deleteAction, restoreAction }) {
    const [state, setState] = useState({ phase: "idle" });
    const [pending, start] = useTransition();
    const blocked = blockers.length > 0;
    function runDelete() {
        start(async () => {
            try {
                const r = await deleteAction(customerSfId);
                if (r.ok)
                    setState({ phase: "deleted" });
                else if (r.reason === "blocked")
                    setState({ phase: "error", message: `Can't delete — now has ${r.blockers.map((b) => `${b.count} ${b.label}`).join(", ")}. Remove those first.` });
                else
                    setState({ phase: "error", message: "That customer no longer exists." });
            }
            catch {
                setState({ phase: "error", message: "Delete failed — please retry." });
            }
        });
    }
    function runRestore() {
        start(async () => {
            try {
                const r = await restoreAction(customerSfId);
                setState(r.ok ? { phase: "restored" } : { phase: "error", message: "Could not restore — may already be purged." });
            }
            catch {
                setState({ phase: "error", message: "Restore failed." });
            }
        });
    }
    return (_jsxs("section", { className: "bg-white border border-fcr-line rounded-xl px-4 py-4", children: [_jsx("div", { className: "text-[10px] uppercase tracking-widest font-bold text-fcr-steel mb-3", children: "Danger zone" }), state.phase === "deleted" ? (_jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [_jsx("span", { className: "text-sm text-fcr-steel", children: "Customer deleted \u00B7 recoverable for 30 days." }), _jsx("button", { onClick: runRestore, disabled: pending, className: "text-sm underline text-fcr-steel disabled:opacity-50", children: pending ? "Restoring…" : "Undo" })] })) : state.phase === "restored" ? (_jsx("span", { className: "text-sm text-fcr-steel", children: "Customer restored." })) : blocked ? (_jsxs("div", { className: "space-y-2", children: [_jsx("p", { className: "text-sm text-fcr-ink", children: "This customer can't be deleted while records exist under it:" }), _jsx("ul", { className: "text-sm text-fcr-steel list-disc pl-5", children: blockers.map((b) => (_jsxs("li", { children: [_jsx("span", { className: "tabular-nums font-semibold text-fcr-ink", children: b.count }), " ", b.label] }, b.label))) }), _jsx("p", { className: "text-[12px] text-fcr-steel italic", children: "Delete or reassign those first. Only a clean customer (a mistaken or duplicate entry with nothing under it) can be deleted." }), _jsx("button", { disabled: true, className: "px-3 py-1.5 rounded-lg border-2 border-fcr-line bg-white text-sm font-semibold text-fcr-steel opacity-50 cursor-not-allowed", children: "Delete customer" })] })) : state.phase === "confirm" ? (_jsxs("div", { className: "flex flex-wrap items-center gap-3 rounded-lg bg-red-50/60 border border-red-200 px-3 py-2", children: [_jsxs("span", { className: "text-sm text-fcr-ink", children: ["Delete ", _jsx("span", { className: "font-semibold", children: customerName }), "? Recoverable for 30 days, then removed from Salesforce."] }), _jsx("button", { onClick: runDelete, disabled: pending, className: "px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-50", children: pending ? "Working…" : "Delete" }), _jsx("button", { onClick: () => setState({ phase: "idle" }), disabled: pending, className: "text-sm text-fcr-steel underline", children: "Cancel" })] })) : (_jsxs("div", { className: "space-y-2", children: [state.phase === "error" && _jsx("p", { className: "text-sm text-red-700", children: state.message }), _jsx("button", { onClick: () => setState({ phase: "confirm" }), disabled: pending, className: "px-3 py-1.5 rounded-lg border-2 border-red-300 bg-white text-sm font-semibold text-red-700 disabled:opacity-50", children: "Delete customer" })] }))] }));
}
