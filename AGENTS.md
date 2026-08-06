# AGENTS.md

This document orients AI agents and developers working on this codebase.

## Project Overview

Dwellings Container Receiving is a mobile-friendly Standard Operating Procedure (SOP) checklist
for warehouse container receiving and inbound processing. It digitizes Appendix A of the
"Container Receiving SOP" document: shipment details, a swipeable OK/Issue checklist across six
process sections, required photo capture (seal inspection, initial door open, staged offload
photos, damage evidence), a variance/discrepancy log, and a final shipment status. A dashboard
surfaces trackable metrics (shipment counts, checklist accuracy, open discrepancies, photos
logged) computed from logged data.

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Icons | lucide-react |
| Charts | Chart.js + react-chartjs-2 |
| Database | Netlify Database (Postgres) via Drizzle ORM |
| File storage | Netlify Blobs (photo uploads) |
| Language | TypeScript |
| Deployment | Netlify |

## Directory Structure

```
├── db/
│   ├── schema.ts        # Drizzle schema: shipments, discrepancies
│   └── index.ts         # Drizzle client (Netlify Database adapter)
├── netlify/database/migrations/   # Auto-generated SQL migrations (drizzle-kit generate)
├── drizzle.config.ts    # Drizzle Kit config (out -> netlify/database/migrations)
├── src/
│   ├── lib/
│   │   └── checklist-defs.ts   # Source of truth for checklist sections/items/photo categories,
│   │                            # mirrored from Appendix A of the SOP document
│   ├── server/
│   │   ├── receiving.server.ts    # DB + Blobs helpers (server-only)
│   │   └── receiving.functions.ts # createServerFn wrappers called from routes/components
│   ├── components/
│   │   ├── StatusToggle.tsx  # OK / Issue pill toggle for each checklist item
│   │   └── PhotoUpload.tsx   # Photo capture/upload widget, single or multi-photo
│   └── routes/
│       ├── __root.tsx           # Root layout: Dwellings header/nav
│       ├── index.tsx            # Landing page: start new checklist, recent shipments
│       ├── checklist.$id.tsx    # Main SOP checklist form for one shipment
│       ├── dashboard.tsx        # Metrics dashboard
│       └── api/photos.$.tsx     # Streams uploaded photos back out of Netlify Blobs
└── netlify.toml
```

## Data Model

- `shipments` — one row per container/shipment. Shipment detail fields (container number, seal
  number, supplier, PO, carrier, times, sign-off names), a `checklist` JSONB column keyed by
  checklist item key (`{ status: 'ok' | 'issue' | 'na', note }`), a `photos` JSONB column keyed by
  photo category (arrays of Blob keys), and `finalStatus`.
- `discrepancies` — one row per logged variance/damage entry, linked to a shipment. Only created
  when an actual discrepancy is found (SKU, expected/received qty, type, note).

Checklist items and photo categories are defined once in `src/lib/checklist-defs.ts` and are not
stored redundantly per-shipment — only the per-item status/note is persisted, keyed by item key.

Photos are stored as raw files in the `receiving-photos` Netlify Blobs store, keyed
`${shipmentId}/${category}/${timestamp}-${filename}`; the shipment row only stores the Blob keys.

## Conventions

- Every checklist item defaults to "OK" — a user taps the toggle to flip it to "Issue" and log a
  note, matching the SOP's audit-by-exception intent.
- Server-only DB/Blobs logic lives in `*.server.ts`; the public RPC surface used by
  components/routes lives in `*.functions.ts` (`createServerFn`), per the TanStack Start
  server-functions convention.
- Any schema change requires a new Drizzle migration: `npx drizzle-kit generate --name <change>`.

## Development Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
```
