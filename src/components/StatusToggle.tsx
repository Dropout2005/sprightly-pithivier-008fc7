import { Check, AlertTriangle } from 'lucide-react'
import type { ItemStatus } from '../lib/checklist-defs.js'

export function StatusToggle({
  status,
  onChange,
}: {
  status: ItemStatus
  onChange: (next: ItemStatus) => void
}) {
  const isIssue = status === 'issue'

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isIssue}
      onClick={() => onChange(isIssue ? 'ok' : 'issue')}
      className={`relative inline-flex h-8 w-[104px] items-center rounded-full px-1 transition-colors duration-200 shrink-0 ${
        isIssue ? 'bg-red-100 justify-end' : 'bg-emerald-100 justify-start'
      }`}
    >
      <span
        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          isIssue ? 'bg-red-500 text-white' : 'bg-emerald-500 text-white'
        }`}
      >
        {isIssue ? (
          <>
            <AlertTriangle className="w-3.5 h-3.5" /> Issue
          </>
        ) : (
          <>
            <Check className="w-3.5 h-3.5" /> OK
          </>
        )}
      </span>
    </button>
  )
}
