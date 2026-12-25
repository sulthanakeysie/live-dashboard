# Live Dashboard

A real-time monitoring dashboard built with React and TypeScript. A simulated stream feeds events into the UI, which shows connection state, summary counts, a live chart, and a filterable event list.

## What you see

- **Connection bar** — status is `connecting`, `live`, `paused`, or `reconnecting`. Pause stops new events from being accepted; resume continues the current connection.
- **KPI cards** — total events, plus success, warning, and error counts for the events currently kept in memory.
- **Live chart** — a line chart of each event’s numeric value over time.
- **Recent events** — newest first, with a filter for all, success, warning, or error.

## How the stream works

`streamClient` emits a random event about every 500ms, then drops the connection after 15 seconds. `useLiveStream` reconnects with exponential backoff (1s, then doubling, capped at 10s) and resets that delay after the connection stays up for 10 seconds.

Incoming payloads pass through `validateEvent`. Invalid events are dropped. Valid ones are buffered and flushed into React state every 250ms. The UI keeps the latest 200 events; the buffer itself holds at most 1000 before older buffered items are discarded.

Each event has:

| Field | Meaning |
| --- | --- |
| `id` | Unique string, 1–100 characters |
| `timestamp` | Positive finite number (milliseconds) |
| `type` | `success`, `warning`, or `error` |
| `message` | Non-empty string, at most 500 characters |
| `value` | Finite number from 0 to 100 |

## Project layout

```
src/
  App.tsx                 dashboard layout
  components/             connection bar, KPIs, chart, event table
  hooks/useLiveStream.ts  connection, pause, buffer, and retry
  services/streamClient.ts  simulated event source
  utils/validate.ts       event shape checks
  types/event.ts          StreamEvent and ConnectionStatus
```

## Stack

- React 19 and TypeScript
- Vite
- Tailwind CSS 4
- Recharts
- Lucide React

## Prerequisites

- Node.js 20 or newer
- npm

## Scripts

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Typecheck and build for production |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
