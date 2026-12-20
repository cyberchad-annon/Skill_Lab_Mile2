"use client";

import { Calendar, Clock, Pencil, Trash2, CheckCircle2 } from "lucide-react";

const priorityStyles = {
  High: "bg-rose-50 text-rose-700 border-rose-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function TaskCard({ task, onToggleComplete, onEdit, onDelete }) {
  const { id, title, course, dueDate, priority, status, estimatedHours, notes } =
    task;
  const isDone = status === "Completed";

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md ${
        isDone ? "border-emerald-200 opacity-80" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            {course}
          </span>
          <h3
            className={`mt-1 text-base font-semibold ${
              isDone ? "text-slate-500 line-through" : "text-slate-900"
            }`}
          >
            {title}
          </h3>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
            priorityStyles[priority] || priorityStyles.Medium
          }`}
        >
          {priority}
        </span>
      </div>

      {notes && <p className="mt-2 text-sm text-slate-600">{notes}</p>}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            Due {dueDate}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {estimatedHours}h
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
            {status}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleComplete(task)}
            className="rounded-lg p-1.5 text-emerald-600 transition hover:bg-emerald-50"
            title={isDone ? "Mark as Todo" : "Mark as Completed"}
          >
            <CheckCircle2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-100"
            title="Edit Task"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(id)}
            className="rounded-lg p-1.5 text-rose-600 transition hover:bg-rose-50"
            title="Delete Task"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
