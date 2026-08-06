import { db } from '../../db/index.js'
import { shipments, discrepancies } from '../../db/schema.js'
import { desc, eq, sql } from 'drizzle-orm'
import { getStore } from '@netlify/blobs'
import { CHECKLIST_SECTIONS, TOTAL_ITEM_COUNT } from '../lib/checklist-defs.js'

function photoStore() {
  return getStore('receiving-photos')
}

export async function dbCreateShipment() {
  const [row] = await db.insert(shipments).values({}).returning()
  return row
}

export async function dbGetShipment(id: number) {
  const [row] = await db.select().from(shipments).where(eq(shipments.id, id))
  if (!row) return null
  const items = await db
    .select()
    .from(discrepancies)
    .where(eq(discrepancies.shipmentId, id))
    .orderBy(desc(discrepancies.createdAt))
  return { ...row, discrepancies: items }
}

export async function dbUpdateShipmentFields(id: number, fields: Record<string, unknown>) {
  const [row] = await db
    .update(shipments)
    .set({ ...fields, updatedAt: sql`now()` })
    .where(eq(shipments.id, id))
    .returning()
  return row
}

export async function dbUpdateChecklistItem(
  id: number,
  itemKey: string,
  status: string,
  note: string,
) {
  const current = await dbGetShipment(id)
  if (!current) throw new Error('Shipment not found')
  const checklist = { ...(current.checklist as Record<string, unknown>) }
  checklist[itemKey] = { status, note }
  return dbUpdateShipmentFields(id, { checklist })
}

export async function dbAddDiscrepancy(data: {
  shipmentId: number
  sku: string
  description: string
  expectedQty: string
  receivedQty: string
  type: string
  note: string
}) {
  const [row] = await db.insert(discrepancies).values(data).returning()
  return row
}

export async function dbDeleteDiscrepancy(id: number) {
  await db.delete(discrepancies).where(eq(discrepancies.id, id))
}

export async function dbListShipments() {
  return db.select().from(shipments).orderBy(desc(shipments.createdAt))
}

export async function dbSavePhoto(shipmentId: number, category: string, file: File) {
  const store = photoStore()
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const key = `${shipmentId}/${category}/${Date.now()}-${safeName}`
  const buffer = await file.arrayBuffer()
  await store.set(key, buffer, { metadata: { contentType: file.type || 'image/jpeg' } })

  const current = await dbGetShipment(shipmentId)
  if (!current) throw new Error('Shipment not found')
  const photos = { ...(current.photos as Record<string, string[]>) }
  const existing = photos[category] ?? []
  const multiple = category === 'offload' || category === 'damage'
  photos[category] = multiple ? [...existing, key] : [key]
  await dbUpdateShipmentFields(shipmentId, { photos })
  return key
}

export async function dbGetPhoto(key: string) {
  const store = photoStore()
  const blob = await store.getWithMetadata(key, { type: 'arrayBuffer' })
  if (!blob) return null
  return { data: blob.data as ArrayBuffer, contentType: (blob.metadata?.contentType as string) || 'image/jpeg' }
}

export async function dbGetDashboardMetrics() {
  const all = await db.select().from(shipments).orderBy(desc(shipments.createdAt))
  const allDiscrepancies = await db.select().from(discrepancies)

  const total = all.length
  const completed = all.filter((s) => s.finalStatus !== 'in_progress')
  const acceptedFull = all.filter((s) => s.finalStatus === 'accepted_full').length
  const onHold = all.filter((s) => s.finalStatus === 'full_hold').length
  const inProgress = all.filter((s) => s.finalStatus === 'in_progress').length

  let itemsChecked = 0
  let itemsOk = 0
  let itemsIssue = 0
  for (const s of all) {
    const checklist = (s.checklist as Record<string, { status: string }>) || {}
    for (const section of CHECKLIST_SECTIONS) {
      for (const item of section.items) {
        const entry = checklist[item.key]
        if (entry) {
          itemsChecked += 1
          if (entry.status === 'issue') itemsIssue += 1
          else itemsOk += 1
        }
      }
    }
  }

  let photosLogged = 0
  for (const s of all) {
    const photos = (s.photos as Record<string, string[]>) || {}
    for (const key of Object.keys(photos)) photosLogged += photos[key]?.length ?? 0
  }

  const accuracyRate = itemsChecked > 0 ? Math.round((itemsOk / itemsChecked) * 1000) / 10 : 100

  const statusCounts: Record<string, number> = {
    accepted_full: 0,
    accepted_variance: 0,
    partial_quarantine: 0,
    full_hold: 0,
    in_progress: 0,
  }
  for (const s of all) {
    statusCounts[s.finalStatus] = (statusCounts[s.finalStatus] ?? 0) + 1
  }

  return {
    total,
    completedCount: completed.length,
    acceptedFull,
    onHold,
    inProgress,
    discrepancyCount: allDiscrepancies.length,
    photosLogged,
    accuracyRate,
    itemsChecked,
    itemsIssue,
    totalItemsPerShipment: TOTAL_ITEM_COUNT,
    statusCounts,
    recent: all.slice(0, 8),
  }
}
