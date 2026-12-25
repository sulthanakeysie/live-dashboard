import { memo, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Activity } from "lucide-react";
import type { StreamEvent } from "../types/event";

interface LiveChartProps {
  events: StreamEvent[];
}

function LiveChart({ events }: LiveChartProps) {
  const chartData = useMemo(
    () =>
      events.map((event) => ({
        time: new Date(event.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
        value: event.value,
      })),
    [events],
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Activity className="text-blue-600" size={21} />
          Live Event Metrics
        </h2>

        <span className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600">
          Last 15 minutes
        </span>
      </div>

      {chartData.length === 0 ? (
        <div className="flex h-75 items-center justify-center text-sm text-slate-400">
          Waiting for incoming events...
        </div>
      ) : (
        <div className="h-75 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid
                stroke="#E2E8F0"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="time"
                tick={{ fill: "#64748B", fontSize: 12 }}
                tickLine={false}
                axisLine={{ stroke: "#CBD5E1" }}
                minTickGap={30}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "#64748B", fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}

export default memo(LiveChart);
