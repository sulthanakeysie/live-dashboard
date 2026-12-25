# Live Dashboard

A real-time monitoring dashboard built with React and TypeScript. A simulated stream feeds events into the UI, which shows connection state, summary counts, a live chart, an event mix, and a filterable event list.

## What you see

- **Connection bar** — status is `connecting`, `live`, `paused`, `reconnecting`, or `error`, with a short status line (`Connected`, `Stream paused`, `Connecting...`, or `Connection failed`). Pause stops new events from being accepted and cancels a pending reconnect. Resume continues an open connection, or starts a new one if the stream is down.
- **KPI cards** — total events, plus success, warning, and error counts for the events currently kept in memory. Each card also shows a static “vs last 5 min” trend label; those percentages are not calculated from the stream.
- **Live chart** — a line chart of each retained event’s value (0–100) over time. The “Last 15 minutes” label is display text; the series is the latest events held in memory, not a 15-minute window. Empty state: “Waiting for incoming events...”.
- **Event distribution** — a donut chart of success, warning, and error counts, with a total in the center and a count plus percentage for each type. Empty state: “No events available”. On wide screens it sits beside the line chart.
- **Recent events** — newest first, with a filter for all, success, warning, or error.

## How the stream works

`streamClient` emits a random event every 500ms (`value` from 0 through 100), then ends the connection after 15 seconds. `useLiveStream` treats that as a disconnect and reconnects with exponential backoff (1s, then doubling, capped at 10s). After 5 failed attempts the status becomes `error` and retries stop. A fatal stream error also sets `error` immediately, with no retry. The backoff counter resets after the connection stays up for 10 seconds.

Incoming payloads pass through `validateEvent`. Invalid events are dropped. A valid event is copied with only `id`, `timestamp`, `type`, `message`, and `value`; any extra fields are discarded. Valid events are buffered and flushed into React state every 250ms. The UI keeps the latest 200 events; the buffer itself holds at most 1000 before older buffered items are discarded.

Each event has:

| Field | Meaning |
| --- | --- |
| `id` | String that is not blank after trimming, at most 100 characters |
| `timestamp` | Positive finite number (milliseconds), at most 5 minutes ahead of now |
| `type` | `success`, `warning`, or `error` |
| `message` | String that is not blank after trimming, at most 500 characters |
| `value` | Finite number from 0 to 100 |

## Project layout

```
src/
  App.tsx                      dashboard layout
  components/
    ConnectionBar.tsx        status and pause / resume
    KpiCards.tsx             summary counts
    LiveChart.tsx            value-over-time line chart
    EventDistribution.tsx    success / warning / error donut
    EventsList.tsx           filterable event table
  hooks/useLiveStream.ts       connection, pause, buffer, and retry
  services/streamClient.ts     simulated event source
  utils/validate.ts            event shape checks
  types/event.ts               StreamEvent and ConnectionStatus
  test/setup.ts                Vitest setup (DOM matchers and cleanup)
```

Tests sit next to the code they cover: `utils/validate.test.ts`, `hooks/useLiveStream.test.ts`, and `components/EventsList.test.tsx`.

## Stack

- React 19 and TypeScript
- Vite
- Tailwind CSS 4
- Recharts
- Lucide React
- Vitest, Testing Library, and jsdom

## Tests

Vitest runs in jsdom. `src/test/setup.ts` loads the Testing Library DOM matchers and unmounts rendered components after each test. Mocks are cleared between tests.

| File | What it checks |
| --- | --- |
| `validate.test.ts` | Valid events, rejected shapes, blank ids, bad timestamps and values, and extra fields being dropped |
| `useLiveStream.test.ts` | Live status, accepting events, pause and resume, reconnect, and keeping only the latest 200 events |
| `EventsList.test.tsx` | Rendering rows, filtering by type, the empty state, and showing message text as text rather than HTML |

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
| `npm test` | Run Vitest in watch mode |
| `npm run test:run` | Run the test suite once |
