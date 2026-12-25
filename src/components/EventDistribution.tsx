
import { memo, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Clock } from "lucide-react";
import type { StreamEvent } from "../types/event";

interface EventDistributionProps {
  events: StreamEvent[];
}

const COLORS = ["#16A34A", "#EAB308", "#DC2626"];

function EventDistribution({ events }: EventDistributionProps) {
  const distribution = useMemo(() => {
    const counts = events.reduce(
      (acc, event) => {
        acc[event.type]++;
        return acc;
      },
      { success: 0, warning: 0, error: 0 },
    );

    return [
      { name: "Success", value: counts.success },
      { name: "Warning", value: counts.warning },
      { name: "Error", value: counts.error },
    ];
  }, [events]);

  const total = events.length;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-900">
        <Clock size={21} className="text-blue-600" />
        Event Distribution
      </h2>

      {total === 0 ? (
        <div className="flex h-65 items-center justify-center text-sm text-slate-400">
          No events available
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative h-55 w-full min-w-0 sm:w-1/2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={65}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="none"
                >
                  {distribution.map((item, index) => (
                    <Cell key={item.name} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-slate-900">
                {total.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">Events</span>
            </div>
          </div>

          <div className="w-full space-y-4 sm:w-1/2">
            {distribution.map((item, index) => {
              const percentage = ((item.value / total) * 100).toFixed(1);

              return (
                <div key={item.name} className="flex items-center justify-between gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-sm"
                      style={{ backgroundColor: COLORS[index] }}
                    />
                    <span className="text-slate-600">{item.name}</span>
                  </div>

                  <span className="font-medium text-slate-900">
                    {item.value.toLocaleString()} ({percentage}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}

export default memo(EventDistribution);
