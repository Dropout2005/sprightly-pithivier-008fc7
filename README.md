# Dwellings Container Receiving

A Standard Operating Procedure (SOP) checklist app for Dwellings' warehouse container receiving
and inbound processing. It turns the "Container Receiving SOP" document into a guided, mobile-
friendly form so every stage — pre-arrival, documentation, seal inspection, unloading,
reconciliation, and put-away — is completed the same way regardless of who is on shift.

## Features

- **Start a new receiving checklist** for each container/shipment, with shipment details (PO,
  container/seal number, carrier, times, sign-off names).
- **Swipeable OK/Issue checklist** across the six SOP sections from Appendix A — every item
  defaults to OK; tap to flag an issue and add a note.
- **Required photo documentation**: lock/seal inspection, initial door open, staged offload
  photos (add as many as needed), and damage/discrepancy evidence.
- **Variance / Damage log** for structured discrepancy notes (SKU, expected vs. received qty,
  type, notes) — only logged when an actual issue is found.
- **Final shipment status** (Accepted in Full / Accepted with Variance / Partially Quarantined /
  Full Shipment on Hold).
- **Dashboard** with trackable metrics: total shipments, checklist accuracy rate, open
  discrepancies, photos logged, shipment status breakdown, and recent shipment activity.

## Tech Stack

- [TanStack Start](https://tanstack.com/start) (React 19 + Vite 7) for routing and server
  functions
- Tailwind CSS 4 for styling
- Chart.js / react-chartjs-2 for the dashboard charts
- [Netlify Database](https://docs.netlify.com/database) (managed Postgres) via Drizzle ORM for
  shipment and discrepancy records
- [Netlify Blobs](https://docs.netlify.com/blobs) for storing uploaded/captured photos

## Running locally

```bash
npm install
npm run dev
```

This uses the Netlify CLI's local emulation for the database and blob store when run via
`netlify dev`; run `netlify dev` instead of `npm run dev` if you need local Netlify Database /
Blobs emulation.

Any time the schema in `db/schema.ts` changes, generate a migration:

```bash
npx drizzle-kit generate --name <descriptive_name>
```

## Project structure

See `AGENTS.md` for a full breakdown of the directory structure, data model, and conventions.
