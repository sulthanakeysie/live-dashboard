import { memo, useMemo } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import type { StreamEvent } from "../types/event";

interface KpiCardsProps {
  events: StreamEvent[];
}

function KpiCards({ events }: KpiCardsProps) {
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
        iconStyle: "bg-blue-50 text-blue-600",
        trend: "+12.4%",
        trendUp: true,
      },
      {
        title: "Success",
        value: counts.success,
        icon: CheckCircle2,
        iconStyle: "bg-green-50 text-green-600",
        trend: "+14.8%",
        trendUp: true,
      },
      {
        title: "Warnings",
        value: counts.warning,
        icon: AlertTriangle,
        iconStyle: "bg-amber-50 text-amber-600",
        trend: "+5.0%",
        trendUp: true,
      },
      {
        title: "Errors",
        value: counts.error,
        icon: XCircle,
        iconStyle: "bg-red-50 text-red-600",
        trend: "-8.2%",
        trendUp: false,
      },
    ];
  }, [events]);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;
        const TrendIcon = metric.trendUp ? TrendingUp : TrendingDown;

        return (
          <div
            key={metric.title}
            className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex min-w-0 items-center gap-4">
              <div className={`shrink-0 rounded-xl p-3 ${metric.iconStyle}`}>
                <Icon size={25} />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-500">
                  {metric.title}
                </p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                  {metric.value.toLocaleString()}
                </p>
              </div>
            </div>

            <div className="hidden shrink-0 text-right sm:block">
              <div
                className={`flex items-center justify-end gap-1 text-sm font-semibold ${
                  metric.trendUp ? "text-green-600" : "text-red-600"
                }`}
              >
                <TrendIcon size={15} />
                {metric.trend}
              </div>
              <p className="mt-1 text-xs text-slate-400">vs last 5 min</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default memo(KpiCards);
