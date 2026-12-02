import type { CustomerDeleteResult, DeleteBlocker } from "@fcr/core/records";
type Props = {
    customerSfId: string;
    customerName: string;
    blockers: DeleteBlocker[];
    deleteAction: (customerSfId: string) => Promise<CustomerDeleteResult>;
    restoreAction: (customerSfId: string) => Promise<{
        ok: boolean;
    }>;
};
export default function CustomerDeletePanel({ customerSfId, customerName, blockers, deleteAction, restoreAction }: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=CustomerDeletePanel.d.ts.map