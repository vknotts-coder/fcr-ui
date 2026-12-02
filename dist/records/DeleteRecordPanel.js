"use client";
import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// @fcr/ui/records — shared "Danger zone" delete control for a unit record page (#537). Extracted from
// fcr-dispatch/src/components/records/DeleteRecordPanel.tsx (2026-12-02, #537 three-app port) so dispatch,
// estimating and sales render the SAME delete affordance. The app-specific pieces are INJECTED as props: the
// server actions (each app wires its own, re-gating + running the shared @fcr/core/records logic over its pool)
// and the two record hrefs (apps differ: dispatch/estimating use /records/<kind>, sales uses /units). Visibility
// is the page's call (the record-delete gate); the server action re-gates regardless. Type-to-confirm (NEVER a
// browser confirm() dialog). Shows block reasons when the unit has history, and an immediate Undo after delete.
import { useState, useTransition } from "react";
import Link from "next/link";
export default function DeleteRecordPanel({ kind, id, unitNumber, deleteAction, restoreAction, recordsHref, recordHref }) {
    const [open, setOpen] = useState(false);
    const [typed, setTyped] = useState("");
    const [pending, start] = useTransition();
    const [blockers, setBlockers] = useState(null);
    const [error, setError] = useState(null);
    const [done, setDone] = useState(null);
    const [restored, setRestored] = useState(false);
    const confirmMatches = typed.trim().toUpperCase() === unitNumber.trim().toUpperCase();
    function doDelete() {
        setError(null);
        setBlockers(null);
        start(async () => {
            try {
                const r = await deleteAction(kind, id);
                if (r.ok)
                    setDone({ purgeAt: r.purgeAt });
                else if (r.reason === "blocked")
                    setBlockers(r.blockers);
                else
                    setError("That record no longer exists or was already deleted.");
            }
            catch {
                setError("Delete failed — please retry. If it keeps failing, flag it.");
            }
        });
    }
    function doRestore() {
        setError(null);
        start(async () => {
            try {
                const r = await restoreAction(kind, id);
                if (r.ok)
                    setRestored(true);
                else
                    setError("Could not restore — it may have already been purged.");
            }
            catch {
                setError("Restore failed — please retry.");
            }
        });
    }
    const purgeLabel = done ? new Date(done.purgeAt).toLocaleDateString() : "";
    return (_jsxs("section", { className: "rounded-2xl border-2 border-red-200 bg-red-50/60 p-5", children: [_jsx("div", { className: "text-[10px] uppercase tracking-widest font-bold text-red-700 mb-1", children: "Danger zone" }), done && !restored && (_jsxs("div", { className: "space-y-3", children: [_jsxs("p", { className: "text-sm text-fcr-ink", children: [_jsx("span", { className: "font-semibold", children: "Deleted." }), " ", kind === "truck" ? "Truck" : "Trailer", " ", _jsx("span", { className: "font-mono", children: unitNumber }), " is hidden and recoverable until", " ", _jsx("span", { className: "font-semibold", children: purgeLabel }), " (30 days), after which it is removed from Salesforce too."] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("button", { onClick: doRestore, disabled: pending, className: "px-3 py-1.5 rounded-lg border-2 border-fcr-line bg-white text-sm font-semibold disabled:opacity-50", children: pending ? "Undoing…" : "Undo" }), _jsx(Link, { href: recordsHref, className: "text-sm text-fcr-steel underline", children: "Back to records" })] }), error && _jsx("p", { className: "text-sm text-red-700", children: error })] })), restored && (_jsxs("p", { className: "text-sm text-fcr-ink", children: [_jsx("span", { className: "font-semibold", children: "Restored." }), " ", _jsx(Link, { href: recordHref, className: "text-fcr-steel underline", children: "Reload the record" }), "."] })), !done && !restored && (_jsxs(_Fragment, { children: [_jsxs("p", { className: "text-sm text-fcr-steel mb-3", children: ["Delete this ", kind, ". It is hidden immediately and recoverable for 30 days; after that it is removed from Salesforce. A unit with dispatch, payroll, charge, or photo history can\u2019t be deleted."] }), !open && (_jsxs("button", { onClick: () => {
                            setOpen(true);
                            setBlockers(null);
                            setError(null);
                        }, className: "px-3 py-1.5 rounded-lg border-2 border-red-300 bg-white text-sm font-semibold text-red-700", children: ["Delete this ", kind] })), open && (_jsxs("div", { className: "space-y-3", children: [blockers && blockers.length > 0 ? (_jsxs("div", { className: "rounded-lg bg-white border border-red-200 p-3", children: [_jsxs("p", { className: "text-sm font-semibold text-red-700 mb-1", children: ["Can\u2019t delete \u2014 this ", kind, " has history:"] }), _jsx("ul", { className: "text-sm text-fcr-ink list-disc pl-5", children: blockers.map((b) => (_jsxs("li", { children: [b.count, " ", b.label] }, b.label))) }), _jsx("p", { className: "text-xs text-fcr-steel mt-2", children: "Records with history are kept, not deleted. (Archiving isn\u2019t built yet.)" })] })) : (_jsxs("label", { className: "block text-sm text-fcr-ink", children: ["Type ", _jsx("span", { className: "font-mono font-semibold", children: unitNumber }), " to confirm:", _jsx("input", { value: typed, onChange: (e) => setTyped(e.target.value), className: "mt-1 block w-full max-w-xs rounded-lg border-2 border-fcr-line px-2 py-1 font-mono", autoComplete: "off", spellCheck: false })] })), error && _jsx("p", { className: "text-sm text-red-700", children: error }), _jsxs("div", { className: "flex items-center gap-3", children: [!(blockers && blockers.length > 0) && (_jsx("button", { onClick: doDelete, disabled: !confirmMatches || pending, className: "px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm font-semibold disabled:opacity-40", children: pending ? "Deleting…" : "Delete" })), _jsx("button", { onClick: () => {
                                            setOpen(false);
                                            setTyped("");
                                            setBlockers(null);
                                            setError(null);
                                        }, disabled: pending, className: "px-3 py-1.5 rounded-lg border-2 border-fcr-line bg-white text-sm font-semibold disabled:opacity-50", children: blockers && blockers.length > 0 ? "Close" : "Cancel" })] })] }))] }))] }));
}
