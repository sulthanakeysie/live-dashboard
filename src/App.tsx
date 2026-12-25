import { useLiveStream } from "./hooks/useLiveStream";
import KpiCards from "./components/KpiCards";
import LiveChart from "./components/LiveChart";
import EventsList from "./components/EventsList";
import ConnectionBar from "./components/ConnectionBar";
import EventDistribution from "./components/EventDistribution";

function App() {
  const { events, status, pause, resume } = useLiveStream();

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-5">
        <header className="flex items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Live Monitoring Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Real-time system activity and performance
            </p>
          </div>
        </header>

        <ConnectionBar status={status} onPause={pause} onResume={resume} />
        <KpiCards events={events} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <div className="min-w-0 xl:col-span-2">
            <LiveChart events={events} />
          </div>
          <div className="min-w-0">
            <EventDistribution events={events} />
          </div>
        </div>
        <EventsList events={events} />
      </div>
    </main>
  );
}

export default App;
