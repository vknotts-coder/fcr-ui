// @fcr/ui/records — the shared React UI for in-app record delete (#537), consumed by fcr-dispatch,
// fcr-estimating and fcr-sales. Each is a "use client" panel whose app-specific server actions (and, for the
// unit panel, the record hrefs) are injected as props, so the delete affordance renders identically across apps
// while each app wires its own actions over the shared @fcr/core/records logic. Pairs with @fcr/core/records
// (the logic + types) — same split as @fcr/ui/board ↔ @fcr/core/catalog.
export { default as DeleteRecordPanel } from "./DeleteRecordPanel.js";
export { default as CustomerDeletePanel } from "./CustomerDeletePanel.js";
export { default as ContactsPanel } from "./ContactsPanel.js";
export { default as DeletedRow } from "./DeletedRow.js";
