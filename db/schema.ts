import { pgTable, serial, text, integer, timestamp, jsonb } from 'drizzle-orm/pg-core'

export const shipments = pgTable('shipments', {
  id: serial().primaryKey(),
  containerNumber: text('container_number').notNull().default(''),
  sealNumber: text('seal_number').notNull().default(''),
  supplier: text('supplier').notNull().default(''),
  poNumber: text('po_number').notNull().default(''),
  billOfLading: text('bill_of_lading').notNull().default(''),
  carrierVehicle: text('carrier_vehicle').notNull().default(''),
  driverName: text('driver_name').notNull().default(''),
  arrivalTime: text('arrival_time').notNull().default(''),
  unloadingStart: text('unloading_start').notNull().default(''),
  unloadingEnd: text('unloading_end').notNull().default(''),
  departureTime: text('departure_time').notNull().default(''),
  warehouseManager: text('warehouse_manager').notNull().default(''),
  receivingSupervisor: text('receiving_supervisor').notNull().default(''),
  inventoryController: text('inventory_controller').notNull().default(''),
  // { [itemKey]: { status: 'ok' | 'issue' | 'na', note: string } }
  checklist: jsonb('checklist').notNull().default({}),
  // { seal: string[], doorOpen: string[], offload: string[], damage: string[] }
  photos: jsonb('photos').notNull().default({}),
  finalStatus: text('final_status').notNull().default('in_progress'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const discrepancies = pgTable('discrepancies', {
  id: serial().primaryKey(),
  shipmentId: integer('shipment_id').notNull().references(() => shipments.id),
  sku: text('sku').notNull().default(''),
  description: text('description').notNull().default(''),
  expectedQty: text('expected_qty').notNull().default(''),
  receivedQty: text('received_qty').notNull().default(''),
  type: text('type').notNull().default('shortage'),
  note: text('note').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
