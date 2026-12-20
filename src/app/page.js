"use client";

import Link from "next/link";
import { useTasks } from "@/context/TaskContext";
import StatsBar from "@/components/StatsBar";
import TaskCard from "@/components/TaskCard";
import EmptyState from "@/components/EmptyState";
import { ArrowRight, Sparkles } from "lucide-react";

export default function DashboardPage() {
  const { tasks, loading, error, modifyTask, removeTask, setEditingTask } =
    useTasks();

  const upcoming = [...tasks]
    .filter((t) => t.status !== "Completed")
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4);

  const handleToggleComplete = (task) => {
    modifyTask(task.id, {
      status: task.status === "Completed" ? "Todo" : "Completed",
    });
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 rounded-3xl bg-indigo-600 p-6 text-white sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Stay ahead of every deadline.
          </h1>
          <p className="mt-1 max-w-xl text-sm text-indigo-100">
            CampusFlow organizes your coursework and uses AI to recommend the
            smartest order to study next.
          </p>
        </div>
        <Link
          href="/study-plan"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
        >
          <Sparkles className="h-4 w-4" />
          Open AI Study Plan
        </Link>
      </section>

      <StatsBar />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Upcoming Deadlines
          </h2>
          <Link
            href="/tasks"
            className="flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            Manage all tasks
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading your tasks...</p>
        ) : error ? (
          <p className="rounded-xl bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </p>
        ) : upcoming.length === 0 ? (
          <EmptyState message="All caught up! Add a new task to get started." />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {upcoming.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onEdit={setEditingTask}
                onDelete={removeTask}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
