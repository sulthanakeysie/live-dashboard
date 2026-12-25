import { memo } from "react";
import { Radio, CheckCircle2, Pause, Play, RefreshCw } from "lucide-react";
import type { ConnectionStatus } from "../types/event";

interface ConnectionBarProps {
  status: ConnectionStatus;
  onPause: () => void;
  onResume: () => void;
}

function ConnectionBar({
  status,
  onPause,
  onResume,
}: ConnectionBarProps) {
  const isLive = status === "live";
  const isPaused = status === "paused";

  const statusStyles: Record<ConnectionStatus, string> = {
    connecting: "bg-amber-100 text-amber-700",
    live: "bg-green-600 text-white",
    paused: "bg-slate-200 text-slate-700",
    reconnecting: "bg-orange-100 text-orange-700",
    error: "bg-red-100 text-red-700",
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-green-200 bg-green-50/80 px-5 py-4">
      <div className="flex flex-wrap items-center gap-4 sm:gap-6">
        <Radio size={25} className="text-green-600" />

        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-900">
            Connection:
          </span>

          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${statusStyles[status]}`}>
            {status}
          </span>
        </div>

        <div className="hidden h-7 w-px bg-green-200 sm:block" />

        <div className="flex items-center gap-2 text-sm text-green-800">
          {isLive ? (
            <>
              <CheckCircle2 size={17} />
              <span className="font-medium">Connected</span>
            </>
          ) : (
            <span className="font-medium">
              {isPaused ? "Stream paused" : status === "error" ? "Connection failed" : "Connecting..."}
            </span>
          )}
        </div>
      </div>

      <div>
        {isLive && (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-200"
          >
            <Pause size={17} />
            Pause
          </button>
        )}

        {isPaused && (
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-200"
          >
            <Play size={17} />
            Resume
          </button>
        )}

        {status === "reconnecting" && (
          <span className="inline-flex items-center gap-2 text-sm font-medium text-orange-700">
            <RefreshCw size={16} className="animate-spin" />
            Reconnecting...
          </span>
        )}
      </div>
    </div>
  );
}

export default memo(ConnectionBar);
