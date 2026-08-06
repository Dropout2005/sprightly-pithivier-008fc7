import { useRef, useState } from 'react'
import { Camera, X, Loader2 } from 'lucide-react'
import { uploadPhoto } from '../server/receiving.functions.js'

export function PhotoUpload({
  shipmentId,
  category,
  label,
  helper,
  multiple,
  keys,
  onUploaded,
}: {
  shipmentId: number
  category: string
  label: string
  helper: string
  multiple: boolean
  keys: string[]
  onUploaded: (keys: string[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setBusy(true)
    try {
      const next = [...keys]
      for (const file of Array.from(files)) {
        const formData = new FormData()
        formData.set('shipmentId', String(shipmentId))
        formData.set('category', category)
        formData.set('file', file)
        const result = await uploadPhoto({ data: formData })
        if (multiple) next.push(result.key)
        else {
          next.length = 0
          next.push(result.key)
        }
      }
      onUploaded(next)
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  function removeAt(index: number) {
    const next = keys.filter((_, i) => i !== index)
    onUploaded(next)
  }

  return (
    <div className="border border-stone-200 rounded-lg p-4 bg-white">
      <p className="font-medium text-stone-800">{label}</p>
      <p className="text-sm text-stone-500 mb-3">{helper}</p>

      {keys.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {keys.map((key, i) => (
            <div key={key} className="relative w-20 h-20 rounded-md overflow-hidden border border-stone-200 group">
              <img
                src={`/api/photos/${encodeURIComponent(key)}`}
                alt={`${label} ${i + 1}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(i)}
                className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Remove photo"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="inline-flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-md border border-stone-300 bg-stone-50 hover:bg-stone-100 disabled:opacity-60 text-stone-700"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
        {busy ? 'Uploading…' : keys.length > 0 && multiple ? 'Add another photo' : 'Take / upload photo'}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  )
}
