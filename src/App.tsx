import { Activity } from "lucide-react";
import { useLiveStream } from "./hooks/useLiveStream";
import KpiCards from "./components/KpiCards";
import LiveChart from "./components/LiveChart";
import EventsList from "./components/EventsList";
import ConnectionBar from "./components/ConnectionBar";

function App() {
  const { events, status, pause, resume } = useLiveStream();

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-600 p-2 text-white">
            <Activity size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Live Monitoring Dashboard
            </h1>
            <p className="text-sm text-gray-500">
              Real-time system activity and performance
            </p>
          </div>
        </header>

        <ConnectionBar status={status} onPause={pause} onResume={resume} />
        <KpiCards events={events} />
        <LiveChart events={events} />
        <EventsList events={events} />
      </div>
    </main>
  );
}

export default App;
