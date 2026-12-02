"use client";

// @fcr/ui/records — one row in the Deleted-Records restore list (units + contacts + customers). Extracted from
// fcr-dispatch (2026-12-02, #537 port). Restore calls the same gated action the record-page / customer-page Undo
// uses; only works while still pending. The three restore actions are injected per app.

import { useState, useTransition } from "react";
import type { DeletableKind } from "@fcr/core/records";

type Props = {
  kind: DeletableKind;
  id: string;
  sfId: string | null;
  customerSfId: string | null;
  unitNumber: string | null;
  deletedBy: string | null;
  purgeAt: string | null;
  restoreUnitAction: (kind: "truck" | "trailer", id: string) => Promise<{ ok: boolean }>;
  restoreContactAction: (contactId: string, contactSfId: string, customerSfId: string) => Promise<{ ok: boolean }>;
  restoreCustomerAction: (customerSfId: string) => Promise<{ ok: boolean }>;
};

export default function DeletedRow({
  kind,
  id,
  sfId,
  customerSfId,
  unitNumber,
  deletedBy,
  purgeAt,
  restoreUnitAction,
  restoreContactAction,
  restoreCustomerAction,
}: Props) {
  const [pending, start] = useTransition();
  const [restored, setRestored] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function doRestore() {
    setError(null);
    start(async () => {
      try {
        const r =
          kind === "contact"
            ? sfId
              ? await restoreContactAction(id, sfId, customerSfId ?? "")
              : { ok: false }
            : kind === "customer"
              ? sfId
                ? await restoreCustomerAction(sfId)
                : { ok: false }
              : await restoreUnitAction(kind, id);
        if (r.ok) setRestored(true);
        else setError("Already purged or restored.");
      } catch {
        setError("Restore failed — please retry.");
      }
    });
  }

  const purgeLabel = purgeAt ? new Date(purgeAt).toLocaleDateString() : "—";

  return (
    <li className="flex items-center justify-between gap-3 rounded-xl border-2 border-fcr-line bg-white px-4 py-3">
      <div className="min-w-0">
        <div className="font-mono font-semibold text-fcr-ink truncate">
          {unitNumber ?? "(no number)"} <span className="text-[11px] uppercase tracking-wider text-fcr-steel">{kind}</span>
        </div>
        <div className="text-[11px] text-fcr-steel">
          deleted by {deletedBy ?? "—"} · scheduled for Salesforce removal on {purgeLabel}
        </div>
        {error && <div className="text-[11px] text-red-700">{error}</div>}
      </div>
      {restored ? (
        <span className="text-sm font-semibold text-fcr-steel shrink-0">Restored</span>
      ) : (
        <button
          onClick={doRestore}
          disabled={pending}
          className="shrink-0 px-3 py-1.5 rounded-lg border-2 border-fcr-line bg-white text-sm font-semibold disabled:opacity-50"
        >
          {pending ? "Restoring…" : "Restore"}
        </button>
      )}
    </li>
  );
}
