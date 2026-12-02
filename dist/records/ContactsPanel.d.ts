import type { ContactRow, ContactDeleteResult } from "@fcr/core/records";
type Props = {
    customerSfId: string;
    contacts: ContactRow[];
    deleteAction: (contactId: string, contactSfId: string, replacementSfId: string | null, customerSfId: string) => Promise<ContactDeleteResult>;
    restoreAction: (contactId: string, contactSfId: string, customerSfId: string) => Promise<{
        ok: boolean;
    }>;
};
export default function ContactsPanel({ customerSfId, contacts, deleteAction, restoreAction }: Props): import("react").JSX.Element;
export {};
//# sourceMappingURL=ContactsPanel.d.ts.map