import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { CheckCircle2, ClipboardList, PlusCircle, Trash2 } from 'lucide-react'
import {
  getShipment,
  updateShipmentFields,
  updateChecklistItem,
  addDiscrepancy,
  deleteDiscrepancy,
} from '../server/receiving.functions.js'
import {
  CHECKLIST_SECTIONS,
  PHOTO_CATEGORIES,
  FINAL_STATUS_OPTIONS,
  DISCREPANCY_TYPES,
  type ItemStatus,
} from '../lib/checklist-defs.js'
import { StatusToggle } from '../components/StatusToggle.js'
import { PhotoUpload } from '../components/PhotoUpload.js'

export const Route = createFileRoute('/checklist/$id')({
  loader: async ({ params }) => {
    const shipment = await getShipment({ data: { id: Number(params.id) } })
    if (!shipment) throw new Error('Shipment not found')
    return { shipment }
  },
  component: ChecklistPage,
})

type ChecklistState = Record<string, { status: ItemStatus; note: string }>
type PhotosState = Record<string, string[]>

const DETAIL_FIELDS: { key: string; label: string; type?: string }[] = [
  { key: 'containerNumber', label: 'Container Number' },
  { key: 'sealNumber', label: 'Seal Number' },
  { key: 'supplier', label: 'Supplier' },
  { key: 'poNumber', label: 'Purchase Order' },
  { key: 'billOfLading', label: 'Bill of Lading' },
  { key: 'carrierVehicle', label: 'Carrier / Vehicle No.' },
  { key: 'driverName', label: 'Driver Name' },
  { key: 'arrivalTime', label: 'Arrival Time', type: 'time' },
  { key: 'unloadingStart', label: 'Unloading Start', type: 'time' },
  { key: 'unloadingEnd', label: 'Unloading End', type: 'time' },
  { key: 'departureTime', label: 'Departure Time', type: 'time' },
  { key: 'warehouseManager', label: 'Warehouse Manager' },
  { key: 'receivingSupervisor', label: 'Receiving Supervisor' },
  { key: 'inventoryController', label: 'Inventory Controller' },
]

function ChecklistPage() {
  const { shipment } = Route.useLoaderData()
  const id = shipment.id

  const [fields, setFields] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const f of DETAIL_FIELDS) initial[f.key] = (shipment as any)[f.key] ?? ''
    return initial
  })
  const [checklist, setChecklist] = useState<ChecklistState>(
    (shipment.checklist as ChecklistState) || {},
  )
  const [photos, setPhotos] = useState<PhotosState>((shipment.photos as PhotosState) || {})
  const [finalStatus, setFinalStatus] = useState(shipment.finalStatus)
  const [discrepancies, setDiscrepancies] = useState(shipment.discrepancies)
  const [savedField, setSavedField] = useState<string | null>(null)
  const [showDiscForm, setShowDiscForm] = useState(false)

  function statusOf(itemKey: string): ItemStatus {
    return checklist[itemKey]?.status ?? 'ok'
  }
  function noteOf(itemKey: string): string {
    return checklist[itemKey]?.note ?? ''
  }

  async function toggleItem(itemKey: string, next: ItemStatus) {
    const note = noteOf(itemKey)
    setChecklist((c) => ({ ...c, [itemKey]: { status: next, note } }))
    await updateChecklistItem({ data: { id, itemKey, status: next, note } })
  }

  async function updateNote(itemKey: string, note: string) {
    setChecklist((c) => ({ ...c, [itemKey]: { status: statusOf(itemKey), note } }))
  }

  async function saveNote(itemKey: string) {
    await updateChecklistItem({ data: { id, itemKey, status: statusOf(itemKey), note: noteOf(itemKey) } })
  }

  async function saveField(key: string) {
    await updateShipmentFields({ data: { id, [key]: fields[key] } as any })
    setSavedField(key)
    setTimeout(() => setSavedField((s) => (s === key ? null : s)), 1200)
  }

  async function savePhotos(category: string, keys: string[]) {
    const next = { ...photos, [category]: keys }
    setPhotos(next)
    await updateShipmentFields({ data: { id } as any })
    // photos are persisted server-side by uploadPhoto itself; this call just bumps updatedAt
  }

  async function saveFinalStatus(status: string) {
    setFinalStatus(status)
    await updateShipmentFields({ data: { id, finalStatus: status } })
  }

  const totalItems = CHECKLIST_SECTIONS.reduce((n, s) => n + s.items.length, 0)
  const issueCount = Object.values(checklist).filter((v) => v.status === 'issue').length
  const completedItems = Object.keys(checklist).length

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 pb-24">
      <div className="flex items-center justify-between mb-2">
        <Link to="/" className="text-sm text-stone-500 hover:text-stone-800">
          ← All shipments
        </Link>
        <span className="text-sm text-stone-500">
          {completedItems}/{totalItems} items reviewed
          {issueCount > 0 && <span className="text-red-600 font-medium"> · {issueCount} issue{issueCount > 1 ? 's' : ''}</span>}
        </span>
      </div>
      <h1 className="text-2xl font-semibold text-stone-900 mb-1">
        {fields.containerNumber || `Shipment #${id}`}
      </h1>
      <p className="text-stone-500 mb-6">Container Receiving Checklist · Appendix A</p>

      {/* Shipment details */}
      <section className="bg-white border border-stone-200 rounded-xl p-5 mb-6">
        <h2 className="font-semibold text-stone-800 mb-4">Shipment Details</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {DETAIL_FIELDS.map((f) => (
            <label key={f.key} className="block">
              <span className="text-xs font-medium text-stone-500">{f.label}</span>
              <input
                type={f.type ?? 'text'}
                value={fields[f.key]}
                onChange={(e) => setFields((s) => ({ ...s, [f.key]: e.target.value }))}
                onBlur={() => saveField(f.key)}
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              {savedField === f.key && (
                <span className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-3 h-3" /> Saved
                </span>
              )}
            </label>
          ))}
        </div>
      </section>

      {/* Photo documentation */}
      <section className="mb-6">
        <h2 className="font-semibold text-stone-800 mb-3 flex items-center gap-2">
          <ClipboardList className="w-4 h-4" /> Photo Documentation
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PHOTO_CATEGORIES.map((cat) => (
            <PhotoUpload
              key={cat.key}
              shipmentId={id}
              category={cat.key}
              label={cat.label}
              helper={cat.helper}
              multiple={cat.multiple}
              keys={photos[cat.key] ?? []}
              onUploaded={(keys) => savePhotos(cat.key, keys)}
            />
          ))}
        </div>
      </section>

      {/* Checklist sections */}
      {CHECKLIST_SECTIONS.map((section) => (
        <section key={section.key} className="bg-white border border-stone-200 rounded-xl p-5 mb-4">
          <h2 className="font-semibold text-stone-800">{section.title}</h2>
          <p className="text-sm text-stone-500 mb-4">{section.description}</p>
          <div className="space-y-3">
            {section.items.map((item) => {
              const status = statusOf(item.key)
              return (
                <div key={item.key} className="border border-stone-100 rounded-lg p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-stone-800">{item.label}</p>
                    <StatusToggle status={status} onChange={(next) => toggleItem(item.key, next)} />
                  </div>
                  {status === 'issue' && (
                    <textarea
                      placeholder="Describe the discrepancy or issue and who was notified…"
                      value={noteOf(item.key)}
                      onChange={(e) => updateNote(item.key, e.target.value)}
                      onBlur={() => saveNote(item.key)}
                      className="mt-2 w-full rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                      rows={2}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </section>
      ))}

      {/* Discrepancy log */}
      <section className="bg-white border border-stone-200 rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="font-semibold text-stone-800">Variance / Damage Log</h2>
            <p className="text-sm text-stone-500">
              Only log an entry if a shortage, overage, wrong item, or damage was found.
            </p>
          </div>
          <button
            onClick={() => setShowDiscForm((v) => !v)}
            className="inline-flex items-center gap-1 text-sm font-medium text-amber-700 hover:text-amber-800"
          >
            <PlusCircle className="w-4 h-4" /> Add Entry
          </button>
        </div>

        {showDiscForm && (
          <DiscrepancyForm
            shipmentId={id}
            onAdded={(d) => {
              setDiscrepancies((list) => [d, ...list])
              setShowDiscForm(false)
            }}
          />
        )}

        {discrepancies.length === 0 ? (
          <p className="text-sm text-stone-400 italic">No discrepancies logged.</p>
        ) : (
          <ul className="space-y-2">
            {discrepancies.map((d) => (
              <li
                key={d.id}
                className="flex items-start justify-between gap-3 border border-stone-100 rounded-lg p-3 text-sm"
              >
                <div>
                  <p className="font-medium text-stone-800">
                    {d.sku || 'SKU n/a'} — {d.description || 'No description'}
                  </p>
                  <p className="text-stone-500">
                    Expected {d.expectedQty || '—'} · Received {d.receivedQty || '—'} ·{' '}
                    <span className="capitalize">{d.type.replace('_', ' ')}</span>
                  </p>
                  {d.note && <p className="text-stone-600 mt-1">{d.note}</p>}
                </div>
                <button
                  onClick={async () => {
                    await deleteDiscrepancy({ data: { id: d.id } })
                    setDiscrepancies((list) => list.filter((x) => x.id !== d.id))
                  }}
                  className="text-stone-400 hover:text-red-500"
                  aria-label="Remove entry"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Final status */}
      <section className="bg-white border border-stone-200 rounded-xl p-5">
        <h2 className="font-semibold text-stone-800 mb-3">Final Status</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {FINAL_STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => saveFinalStatus(opt.key)}
              className={`text-sm font-medium rounded-lg px-3 py-2.5 border transition-colors ${
                finalStatus === opt.key
                  ? 'bg-amber-500 border-amber-500 text-[#1c1815]'
                  : 'border-stone-300 text-stone-600 hover:bg-stone-50'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

function DiscrepancyForm({
  shipmentId,
  onAdded,
}: {
  shipmentId: number
  onAdded: (d: any) => void
}) {
  const [values, setValues] = useState({
    sku: '',
    description: '',
    expectedQty: '',
    receivedQty: '',
    type: 'shortage',
    note: '',
  })
  const [saving, setSaving] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const result = await addDiscrepancy({ data: { shipmentId, ...values } })
    setSaving(false)
    onAdded(result)
  }

  return (
    <form onSubmit={submit} className="border border-stone-200 rounded-lg p-4 mb-4 bg-stone-50 space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <input
          placeholder="SKU"
          value={values.sku}
          onChange={(e) => setValues((v) => ({ ...v, sku: e.target.value }))}
          className="rounded-md border border-stone-300 px-2.5 py-1.5 text-sm"
        />
        <input
          placeholder="Expected Qty"
          value={values.expectedQty}
          onChange={(e) => setValues((v) => ({ ...v, expectedQty: e.target.value }))}
          className="rounded-md border border-stone-300 px-2.5 py-1.5 text-sm"
        />
        <input
          placeholder="Received Qty"
          value={values.receivedQty}
          onChange={(e) => setValues((v) => ({ ...v, receivedQty: e.target.value }))}
          className="rounded-md border border-stone-300 px-2.5 py-1.5 text-sm"
        />
        <select
          value={values.type}
          onChange={(e) => setValues((v) => ({ ...v, type: e.target.value }))}
          className="rounded-md border border-stone-300 px-2.5 py-1.5 text-sm capitalize"
        >
          {DISCREPANCY_TYPES.map((t) => (
            <option key={t} value={t} className="capitalize">
              {t.replace('_', ' ')}
            </option>
          ))}
        </select>
      </div>
      <input
        placeholder="Item description"
        value={values.description}
        onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
        className="w-full rounded-md border border-stone-300 px-2.5 py-1.5 text-sm"
      />
      <textarea
        placeholder="Notes — e.g. inaccurate count, packaging condition, action taken…"
        value={values.note}
        onChange={(e) => setValues((v) => ({ ...v, note: e.target.value }))}
        className="w-full rounded-md border border-stone-300 px-2.5 py-1.5 text-sm"
        rows={2}
      />
      <button
        type="submit"
        disabled={saving}
        className="text-sm font-medium bg-[#1c1815] text-white px-4 py-2 rounded-md disabled:opacity-60"
      >
        {saving ? 'Saving…' : 'Log Discrepancy'}
      </button>
    </form>
  )
}
