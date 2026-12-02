import type { DeletableKind } from "@fcr/core/records";
type Props = {
    kind: DeletableKind;
    id: string;
    sfId: string | null;
    customerSfId: string | null;
    unitNumber: string | null;
    deletedBy: string | null;
    purgeAt: string | null;
    restoreUnitAction: (kind: "truck" | "trailer", id: string) => Promise<{
        ok: boolean;
    }>;
    restoreContactAction: (contactId: string, contactSfId: string, customerSfId: string) => Promise<{
        ok: boolean;
    }>;
    restoreCustomerAction: (customerSfId: string) => Promise<{
        ok: boolean;
    }>;
};
export default function DeletedRow({ kind, id, sfId, customerSfId, unitNumber, deletedBy, purgeAt, restoreUnitAction, restoreContactAction, restoreCustomerAction, }: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=DeletedRow.d.ts.map