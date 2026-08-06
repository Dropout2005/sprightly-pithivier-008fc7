import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut, Bar } from 'react-chartjs-2'
import { PackageCheck, AlertTriangle, Camera, Percent } from 'lucide-react'
import { getDashboardMetrics } from '../server/receiving.functions.js'
import { FINAL_STATUS_OPTIONS } from '../lib/checklist-defs.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

export const Route = createFileRoute('/dashboard')({
  loader: async () => ({ metrics: await getDashboardMetrics() }),
  component: Dashboard,
})

const STATUS_COLORS: Record<string, string> = {
  accepted_full: 'rgba(16, 185, 129, 0.8)',
  accepted_variance: 'rgba(14, 165, 233, 0.8)',
  partial_quarantine: 'rgba(249, 115, 22, 0.8)',
  full_hold: 'rgba(239, 68, 68, 0.8)',
  in_progress: 'rgba(245, 158, 11, 0.8)',
}

function statusLabel(status: string) {
  if (status === 'in_progress') return 'In Progress'
  return FINAL_STATUS_OPTIONS.find((o) => o.key === status)?.label ?? status
}

function Dashboard() {
  const { metrics } = Route.useLoaderData()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const statusLabels = Object.keys(metrics.statusCounts)
  const statusData = {
    labels: statusLabels.map(statusLabel),
    datasets: [
      {
        data: statusLabels.map((k) => metrics.statusCounts[k]),
        backgroundColor: statusLabels.map((k) => STATUS_COLORS[k]),
        borderWidth: 0,
      },
    ],
  }

  const itemsData = {
    labels: ['Items OK', 'Items Flagged'],
    datasets: [
      {
        data: [metrics.itemsChecked - metrics.itemsIssue, metrics.itemsIssue],
        backgroundColor: ['rgba(16, 185, 129, 0.8)', 'rgba(239, 68, 68, 0.8)'],
        borderRadius: 6,
      },
    ],
  }

  const stats = [
    { title: 'Total Shipments', value: metrics.total, icon: PackageCheck, color: 'bg-amber-500' },
    { title: 'Checklist Accuracy', value: `${metrics.accuracyRate}%`, icon: Percent, color: 'bg-emerald-500' },
    { title: 'Open Discrepancies', value: metrics.discrepancyCount, icon: AlertTriangle, color: 'bg-red-500' },
    { title: 'Photos Logged', value: metrics.photosLogged, icon: Camera, color: 'bg-sky-500' },
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-stone-900 mb-1">Receiving Dashboard</h1>
      <p className="text-stone-500 mb-6">
        Trackable metrics logged automatically from every Container Receiving Checklist.
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <div key={s.title} className="bg-white rounded-xl border border-stone-200 p-4">
            <div className={`${s.color} w-9 h-9 rounded-lg flex items-center justify-center mb-3`}>
              <s.icon className="w-4.5 h-4.5 text-white" />
            </div>
            <p className="text-xs text-stone-500">{s.title}</p>
            <p className="text-xl font-bold text-stone-900">{s.value}</p>
          </div>
        ))}
      </div>

      {mounted && metrics.total > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-stone-200 p-5">
            <h2 className="font-semibold text-stone-800 mb-3">Shipment Status</h2>
            <div className="max-w-xs mx-auto">
              <Doughnut data={statusData} options={{ plugins: { legend: { position: 'bottom' } } }} />
            </div>
          </div>
          <div className="bg-white rounded-xl border border-stone-200 p-5">
            <h2 className="font-semibold text-stone-800 mb-3">Checklist Items</h2>
            <Bar
              data={itemsData}
              options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }}
            />
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-stone-200 p-5">
        <h2 className="font-semibold text-stone-800 mb-4">Recent Shipments</h2>
        {metrics.recent.length === 0 ? (
          <p className="text-sm text-stone-400 italic">No shipments logged yet.</p>
        ) : (
          <div className="space-y-2">
            {metrics.recent.map((s) => (
              <Link
                key={s.id}
                to="/checklist/$id"
                params={{ id: String(s.id) }}
                className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-stone-50 border border-stone-100"
              >
                <div>
                  <p className="font-medium text-stone-800 text-sm">
                    {s.containerNumber || `Shipment #${s.id}`}
                  </p>
                  <p className="text-xs text-stone-500">{new Date(s.createdAt).toLocaleDateString()}</p>
                </div>
                <span className="text-xs font-medium text-stone-600">{statusLabel(s.finalStatus)}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
