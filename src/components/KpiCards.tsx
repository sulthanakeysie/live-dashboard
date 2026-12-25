import { useMemo } from "react";
import { Activity, CheckCircle, AlertTriangle, XCircle } from "lucide-react";
import type { StreamEvent } from "../types/event";

interface KpiCardsProps {
  events: StreamEvent[];
}

export default function KpiCards({ events }: KpiCardsProps) {
  const metrics = useMemo(() => {
    const counts = events.reduce(
      (acc, event) => {
        acc[event.type]++;
        return acc;
      },
      { success: 0, warning: 0, error: 0 },
    );

    return [
      {
        title: "Total Events",
        value: events.length,
        icon: Activity,
        color: "text-blue-600",
      },
      {
        title: "Success",
        value: counts.success,
        icon: CheckCircle,
        color: "text-green-600",
      },
      {
        title: "Warnings",
        value: counts.warning,
        icon: AlertTriangle,
        color: "text-yellow-600",
      },
      {
        title: "Errors",
        value: counts.error,
        icon: XCircle,
        color: "text-red-600",
      },
    ];
  }, [events]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map(({ title, value, icon: Icon, color }) => (
        <div
          key={title}
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{title}</p>
            <Icon size={20} className={color} />
          </div>

          <p className="mt-3 text-2xl font-semibold text-gray-900">
            {value.toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}
