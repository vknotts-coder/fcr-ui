"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// @fcr/ui/records — one row in the Deleted-Records restore list (units + contacts + customers). Extracted from
// fcr-dispatch (2026-12-02, #537 port). Restore calls the same gated action the record-page / customer-page Undo
// uses; only works while still pending. The three restore actions are injected per app.
import { useState, useTransition } from "react";
export default function DeletedRow({ kind, id, sfId, customerSfId, unitNumber, deletedBy, purgeAt, restoreUnitAction, restoreContactAction, restoreCustomerAction, }) {
    const [pending, start] = useTransition();
    const [restored, setRestored] = useState(false);
    const [error, setError] = useState(null);
    function doRestore() {
        setError(null);
        start(async () => {
            try {
                const r = kind === "contact"
                    ? sfId
                        ? await restoreContactAction(id, sfId, customerSfId ?? "")
                        : { ok: false }
                    : kind === "customer"
                        ? sfId
                            ? await restoreCustomerAction(sfId)
                            : { ok: false }
                        : await restoreUnitAction(kind, id);
                if (r.ok)
                    setRestored(true);
                else
                    setError("Already purged or restored.");
            }
            catch {
                setError("Restore failed — please retry.");
            }
        });
    }
    const purgeLabel = purgeAt ? new Date(purgeAt).toLocaleDateString() : "—";
    return (_jsxs("li", { className: "flex items-center justify-between gap-3 rounded-xl border-2 border-fcr-line bg-white px-4 py-3", children: [_jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "font-mono font-semibold text-fcr-ink truncate", children: [unitNumber ?? "(no number)", " ", _jsx("span", { className: "text-[11px] uppercase tracking-wider text-fcr-steel", children: kind })] }), _jsxs("div", { className: "text-[11px] text-fcr-steel", children: ["deleted by ", deletedBy ?? "—", " \u00B7 scheduled for Salesforce removal on ", purgeLabel] }), error && _jsx("div", { className: "text-[11px] text-red-700", children: error })] }), restored ? (_jsx("span", { className: "text-sm font-semibold text-fcr-steel shrink-0", children: "Restored" })) : (_jsx("button", { onClick: doRestore, disabled: pending, className: "shrink-0 px-3 py-1.5 rounded-lg border-2 border-fcr-line bg-white text-sm font-semibold disabled:opacity-50", children: pending ? "Restoring…" : "Restore" }))] }));
}
