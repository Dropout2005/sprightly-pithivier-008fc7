import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { ClipboardCheck, PackageSearch, ArrowRight, Container } from 'lucide-react'
import { listShipments, createShipment } from '../server/receiving.functions.js'
import { FINAL_STATUS_OPTIONS } from '../lib/checklist-defs.js'

export const Route = createFileRoute('/')({
  loader: async () => ({ shipments: await listShipments() }),
  component: Home,
})

const STATUS_STYLES: Record<string, string> = {
  in_progress: 'bg-amber-100 text-amber-800',
  accepted_full: 'bg-emerald-100 text-emerald-800',
  accepted_variance: 'bg-sky-100 text-sky-800',
  partial_quarantine: 'bg-orange-100 text-orange-800',
  full_hold: 'bg-red-100 text-red-800',
}

function statusLabel(status: string) {
  if (status === 'in_progress') return 'In Progress'
  return FINAL_STATUS_OPTIONS.find((o) => o.key === status)?.label ?? status
}

function Home() {
  const { shipments } = Route.useLoaderData()
  const navigate = useNavigate()
  const [starting, setStarting] = useState(false)

  async function startNew() {
    setStarting(true)
    const shipment = await createShipment()
    navigate({ to: '/checklist/$id', params: { id: String(shipment.id) } })
  }

  return (
    <div className="min-h-[calc(100vh-52px)] flex flex-col">
      <section className="bg-[#1c1815] text-white">
        <div className="max-w-3xl mx-auto px-4 pt-10 pb-8">
          <p className="text-amber-500 text-xs font-semibold tracking-widest uppercase mb-2">
            Warehouse Standard Operating Procedure
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold leading-tight">
            Container Receiving & Inbound Processing
          </h1>
          <p className="text-stone-400 mt-2 max-w-xl">
            A guided checklist so every stage — seal inspection, unloading, reconciliation, and
            put-away — is completed the same way, no matter who is on shift.
          </p>
          <button
            onClick={startNew}
            disabled={starting}
            className="mt-6 inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#1c1815] font-semibold px-5 py-3 rounded-lg transition-colors"
          >
            <Container className="w-5 h-5" />
            {starting ? 'Starting…' : 'Start New Receiving Checklist'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      <section className="flex-1 bg-stone-100">
        <div className="max-w-3xl mx-auto px-4 py-8">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardCheck className="w-5 h-5 text-stone-500" />
            <h2 className="text-lg font-semibold text-stone-800">Recent Shipments</h2>
          </div>

          {shipments.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-xl p-8 text-center text-stone-500">
              <PackageSearch className="w-8 h-8 mx-auto mb-2 text-stone-400" />
              No shipments logged yet. Start a new checklist above.
            </div>
          ) : (
            <div className="space-y-2">
              {shipments.map((s) => (
                <Link
                  key={s.id}
                  to="/checklist/$id"
                  params={{ id: String(s.id) }}
                  className="flex items-center justify-between bg-white border border-stone-200 rounded-lg px-4 py-3 hover:border-stone-300 hover:shadow-sm transition"
                >
                  <div>
                    <p className="font-medium text-stone-800">
                      {s.containerNumber || `Shipment #${s.id}`}
                      {s.supplier && <span className="text-stone-400 font-normal"> · {s.supplier}</span>}
                    </p>
                    <p className="text-xs text-stone-500">
                      Created {new Date(s.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${STATUS_STYLES[s.finalStatus] ?? 'bg-stone-100 text-stone-700'}`}
                  >
                    {statusLabel(s.finalStatus)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
