"use client";

import { useTasks } from "@/context/TaskContext";
import { CheckCircle2, Clock, Flame, ListChecks } from "lucide-react";

export default function StatsBar() {
  const { tasks } = useTasks();

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const highPriority = tasks.filter(
    (t) => t.priority === "High" && t.status !== "Completed"
  ).length;
  const pendingHours = tasks
    .filter((t) => t.status !== "Completed")
    .reduce((sum, t) => sum + (Number(t.estimatedHours) || 0), 0);

  const cards = [
    { label: "Total Tasks", value: total, icon: ListChecks, color: "text-indigo-600 bg-indigo-50" },
    { label: "High Priority Pending", value: highPriority, icon: Flame, color: "text-rose-600 bg-rose-50" },
    { label: "Completed", value: completed, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
    { label: "Hours Remaining", value: `${pendingHours.toFixed(1)}h`, icon: Clock, color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <div
          key={label}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
            <span className={`rounded-lg p-2 ${color}`}>
              <Icon className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
        </div>
      ))}
    </section>
  );
}
