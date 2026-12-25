import { memo } from "react";
import { Activity, Pause, Play, RefreshCw } from "lucide-react";
import type { ConnectionStatus } from "../types/event";

interface ConnectionBarProps {
  status: ConnectionStatus;
  onPause: () => void;
  onResume: () => void;
}

function ConnectionBar({ status, onPause, onResume }: ConnectionBarProps) {
  const statusStyles: Record<ConnectionStatus, string> = {
    connecting: "bg-yellow-100 text-yellow-700",
    live: "bg-green-100 text-green-700",
    paused: "bg-gray-100 text-gray-700",
    reconnecting: "bg-orange-100 text-orange-700",
    error: "bg-red-100 text-red-700",
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-3">
        <Activity size={20} className="text-blue-600" />

        <span className="text-sm font-medium text-gray-700">Connection:</span>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[status]}`}
        >
          {status}
        </span>
      </div>

      <div>
        {status === "paused" ? (
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Play size={16} />
            Resume
          </button>
        ) : status === "live" ? (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
          >
            <Pause size={16} />
            Pause
          </button>
        ) : status === "reconnecting" ? (
          <span className="inline-flex items-center gap-2 text-sm text-orange-600">
            <RefreshCw size={16} className="animate-spin" />
            Reconnecting...
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default memo(ConnectionBar);
