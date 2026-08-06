// Source of truth for the SOP checklist, mirrored from Appendix A of the
// Container Receiving SOP. Every item defaults to "ok" — the user swipes/taps
// to flag an issue rather than ticking each item off one by one.

export type ItemStatus = 'ok' | 'issue' | 'na'

export interface ChecklistItem {
  key: string
  label: string
}

export interface ChecklistSection {
  key: string
  title: string
  description: string
  items: ChecklistItem[]
}

export const CHECKLIST_SECTIONS: ChecklistSection[] = [
  {
    key: 'pre_arrival',
    title: 'Pre-Arrival & Safety',
    description: 'Confirm the bay, team, and equipment are ready before the container arrives.',
    items: [
      { key: 'bay_prepared', label: 'Bay allocated and Receiving Holding Area / quarantine space prepared' },
      { key: 'team_briefed', label: 'Receiving team assigned and briefed; certified forklift operator assigned' },
      { key: 'equipment_inspected', label: 'Forklift and pallet jacks inspected' },
      { key: 'ppe_worn', label: 'Required PPE worn by all staff' },
    ],
  },
  {
    key: 'documents',
    title: 'Documents & Gate Entry',
    description: 'Verify driver identity, carrier, and shipping documents.',
    items: [
      { key: 'driver_verified', label: 'Driver identity and carrier verified; vehicle/trailer recorded' },
      { key: 'docs_received', label: 'Bill of Lading, Commercial Invoice, Packing List, and PO received' },
      { key: 'customs_verified', label: 'Customs Release and Delivery Order / Gate Pass verified' },
      { key: 'container_number_verified', label: 'Container number verified against documents' },
    ],
  },
  {
    key: 'container_seal',
    title: 'Container, Seal & Opening',
    description: 'Inspect the container and seal before breaking it, then assess the interior.',
    items: [
      { key: 'exterior_inspected', label: 'Container exterior inspected; damage (if any) photographed' },
      { key: 'seal_intact', label: 'Seal intact, matches documents, and photographed before removal' },
      { key: 'interior_photographed', label: 'Seal removal witnessed; container interior photographed before unloading' },
      { key: 'cargo_condition_checked', label: 'Cargo checked for water, pests, mold, fumes, or leakage' },
    ],
  },
  {
    key: 'unloading',
    title: 'Unloading & Empty-Container Check',
    description: 'Count and inspect cargo while unloading, then sweep the empty container.',
    items: [
      { key: 'packages_counted', label: 'Packages counted and visually inspected while unloading' },
      { key: 'damage_segregated', label: 'Damaged goods photographed and segregated before further movement' },
      { key: 'empty_container_swept', label: 'Empty container swept and photographed' },
      { key: 'carrier_docs_signed', label: 'Carrier documents signed with qualified wording (subject to count/inspection)' },
    ],
  },
  {
    key: 'reconciliation',
    title: 'Reconciliation & System Receipt',
    description: 'Reconcile physical counts and enter the verified receipt in Odoo.',
    items: [
      { key: 'count_reconciled', label: 'Physical count reconciled to PO, Packing List, and Bill of Lading' },
      { key: 'variances_recounted', label: 'Variances independently recounted; Variance/Damage Report opened if needed' },
      { key: 'quarantine_tagged', label: 'Quarantine items tagged (date, PO, SKU, qty, reason, initials)' },
      { key: 'odoo_receipt_entered', label: 'Odoo receipt entered from verified counts and validated by Warehouse Manager' },
    ],
  },
  {
    key: 'putaway',
    title: 'Put-Away & Close-Out',
    description: 'Move accepted stock to its final location and sign off the event.',
    items: [
      { key: 'stock_put_away', label: 'Accepted stock moved to assigned locations and confirmed in Odoo' },
      { key: 'quarantine_segregated', label: 'Quarantine stock remains physically and electronically segregated' },
      { key: 'area_cleared', label: 'Receiving area cleared; photo folder complete' },
      { key: 'manager_signoff', label: 'Warehouse Manager final walkthrough and sign-off' },
    ],
  },
]

export const TOTAL_ITEM_COUNT = CHECKLIST_SECTIONS.reduce((n, s) => n + s.items.length, 0)

export type PhotoCategory = 'seal' | 'doorOpen' | 'offload' | 'damage'

export const PHOTO_CATEGORIES: { key: PhotoCategory; label: string; helper: string; multiple: boolean }[] = [
  { key: 'seal', label: 'Lock / Seal Inspection', helper: 'Photograph the container number and the seal before it is broken.', multiple: false },
  { key: 'doorOpen', label: 'Initial Door Open', helper: 'Photograph the interior and cargo face before anything is moved.', multiple: false },
  { key: 'offload', label: 'Offload Progress', helper: 'Add a photo at each stage as the container is unloaded.', multiple: true },
  { key: 'damage', label: 'Damage / Discrepancy Evidence', helper: 'Photograph any damaged or short/over items as they are found.', multiple: true },
]

export const FINAL_STATUS_OPTIONS = [
  { key: 'accepted_full', label: 'Accepted in Full' },
  { key: 'accepted_variance', label: 'Accepted with Variance' },
  { key: 'partial_quarantine', label: 'Partially Quarantined' },
  { key: 'full_hold', label: 'Full Shipment on Hold' },
] as const

export const DISCREPANCY_TYPES = ['shortage', 'overage', 'damage', 'wrong_item', 'other'] as const
