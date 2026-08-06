import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import {
  dbCreateShipment,
  dbGetShipment,
  dbUpdateShipmentFields,
  dbUpdateChecklistItem,
  dbAddDiscrepancy,
  dbDeleteDiscrepancy,
  dbListShipments,
  dbSavePhoto,
  dbGetDashboardMetrics,
} from './receiving.server.js'

export const createShipment = createServerFn({ method: 'POST' }).handler(async () => {
  return dbCreateShipment()
})

export const getShipment = createServerFn({ method: 'GET' })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    return dbGetShipment(data.id)
  })

export const listShipments = createServerFn({ method: 'GET' }).handler(async () => {
  return dbListShipments()
})

export const getDashboardMetrics = createServerFn({ method: 'GET' }).handler(async () => {
  return dbGetDashboardMetrics()
})

const ShipmentFieldsSchema = z.object({
  id: z.number(),
  containerNumber: z.string().optional(),
  sealNumber: z.string().optional(),
  supplier: z.string().optional(),
  poNumber: z.string().optional(),
  billOfLading: z.string().optional(),
  carrierVehicle: z.string().optional(),
  driverName: z.string().optional(),
  arrivalTime: z.string().optional(),
  unloadingStart: z.string().optional(),
  unloadingEnd: z.string().optional(),
  departureTime: z.string().optional(),
  warehouseManager: z.string().optional(),
  receivingSupervisor: z.string().optional(),
  inventoryController: z.string().optional(),
  finalStatus: z.string().optional(),
})

export const updateShipmentFields = createServerFn({ method: 'POST' })
  .inputValidator(ShipmentFieldsSchema)
  .handler(async ({ data }) => {
    const { id, ...fields } = data
    return dbUpdateShipmentFields(id, fields)
  })

export const updateChecklistItem = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      id: z.number(),
      itemKey: z.string(),
      status: z.enum(['ok', 'issue', 'na']),
      note: z.string().default(''),
    }),
  )
  .handler(async ({ data }) => {
    return dbUpdateChecklistItem(data.id, data.itemKey, data.status, data.note)
  })

export const addDiscrepancy = createServerFn({ method: 'POST' })
  .inputValidator(
    z.object({
      shipmentId: z.number(),
      sku: z.string().default(''),
      description: z.string().default(''),
      expectedQty: z.string().default(''),
      receivedQty: z.string().default(''),
      type: z.string().default('shortage'),
      note: z.string().default(''),
    }),
  )
  .handler(async ({ data }) => {
    return dbAddDiscrepancy(data)
  })

export const deleteDiscrepancy = createServerFn({ method: 'POST' })
  .inputValidator((data: { id: number }) => data)
  .handler(async ({ data }) => {
    await dbDeleteDiscrepancy(data.id)
    return { success: true }
  })

export const uploadPhoto = createServerFn({ method: 'POST' })
  .inputValidator((formData: FormData) => formData)
  .handler(async ({ data: formData }) => {
    const shipmentId = Number(formData.get('shipmentId'))
    const category = String(formData.get('category'))
    const file = formData.get('file') as File
    if (!shipmentId || !category || !file) throw new Error('Missing upload data')
    const key = await dbSavePhoto(shipmentId, category, file)
    return { key }
  })
