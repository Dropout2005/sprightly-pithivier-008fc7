CREATE TABLE "discrepancies" (
	"id" serial PRIMARY KEY,
	"shipment_id" integer NOT NULL,
	"sku" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"expected_qty" text DEFAULT '' NOT NULL,
	"received_qty" text DEFAULT '' NOT NULL,
	"type" text DEFAULT 'shortage' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipments" (
	"id" serial PRIMARY KEY,
	"container_number" text DEFAULT '' NOT NULL,
	"seal_number" text DEFAULT '' NOT NULL,
	"supplier" text DEFAULT '' NOT NULL,
	"po_number" text DEFAULT '' NOT NULL,
	"bill_of_lading" text DEFAULT '' NOT NULL,
	"carrier_vehicle" text DEFAULT '' NOT NULL,
	"driver_name" text DEFAULT '' NOT NULL,
	"arrival_time" text DEFAULT '' NOT NULL,
	"unloading_start" text DEFAULT '' NOT NULL,
	"unloading_end" text DEFAULT '' NOT NULL,
	"departure_time" text DEFAULT '' NOT NULL,
	"warehouse_manager" text DEFAULT '' NOT NULL,
	"receiving_supervisor" text DEFAULT '' NOT NULL,
	"inventory_controller" text DEFAULT '' NOT NULL,
	"checklist" jsonb DEFAULT '{}' NOT NULL,
	"photos" jsonb DEFAULT '{}' NOT NULL,
	"final_status" text DEFAULT 'in_progress' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "discrepancies" ADD CONSTRAINT "discrepancies_shipment_id_shipments_id_fkey" FOREIGN KEY ("shipment_id") REFERENCES "shipments"("id");