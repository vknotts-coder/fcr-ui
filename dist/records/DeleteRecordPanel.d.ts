import type { DeleteResult, UnitKind } from "@fcr/core/records";
type Props = {
    kind: UnitKind;
    id: string;
    unitNumber: string;
    deleteAction: (kind: UnitKind, id: string) => Promise<DeleteResult>;
    restoreAction: (kind: UnitKind, id: string) => Promise<{
        ok: boolean;
    }>;
    /** Back-to-list link (e.g. `/records/truck`). */
    recordsHref: string;
    /** Reload-this-record link (e.g. `/records/truck/<id>`). */
    recordHref: string;
};
export default function DeleteRecordPanel({ kind, id, unitNumber, deleteAction, restoreAction, recordsHref, recordHref }: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=DeleteRecordPanel.d.ts.map