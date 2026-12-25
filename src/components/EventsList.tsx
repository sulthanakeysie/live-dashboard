
import { useMemo, useState } from "react";
import type { StreamEvent } from "../types/event";

interface EventsListProps {
  events: StreamEvent[];
}

type EventFilter = "all" | StreamEvent["type"];

export default function EventsList({ events }: EventsListProps) {
  const [filter, setFilter] = useState<EventFilter>("all");

  const filteredEvents = useMemo(() => {
    return events
      .filter((event) => filter === "all" || event.type === filter)
      .slice()
      .reverse();
  }, [events, filter]);

  const badgeStyles: Record<StreamEvent["type"], string> = {
    success: "bg-green-100 text-green-700",
    warning: "bg-yellow-100 text-yellow-700",
    error: "bg-red-100 text-red-700",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900">
          Recent Events
        </h2>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as EventFilter)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          aria-label="Filter events"
        >
          <option value="all">All events</option>
          <option value="success">Success</option>
          <option value="warning">Warning</option>
          <option value="error">Error</option>
        </select>
      </div>

      {filteredEvents.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-500">
          No events found.
        </p>
      ) : (
        <div className="max-h-[400px] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-gray-50 text-gray-500">
              <tr>
                <th className="p-3">Time</th>
                <th className="p-3">Type</th>
                <th className="p-3">Message</th>
                <th className="p-3">Value</th>
              </tr>
            </thead>

            <tbody>
              {filteredEvents.map((event) => (
                <tr key={event.id} className="border-t border-gray-100">
                  <td className="whitespace-nowrap p-3 text-gray-500">
                    {new Date(event.timestamp).toLocaleTimeString()}
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${badgeStyles[event.type]}`}
                    >
                      {event.type}
                    </span>
                  </td>
                  <td className="p-3 text-gray-700">
                    {event.message}
                  </td>
                  <td className="p-3 font-medium text-gray-900">
                    {event.value}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
