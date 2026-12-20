"use client";

import { useState } from "react";
import { useTasks } from "@/context/TaskContext";
import { Sparkles, Loader2, Lightbulb } from "lucide-react";

export default function StudyPlanPanel() {
  const { tasks } = useTasks();
  const [availableHours, setAvailableHours] = useState(4);
  const [focusGoal, setFocusGoal] = useState("");
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks, availableHours, focusGoal }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate plan.");
      setPlan(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleGenerate}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-slate-900">
            AI Study Plan Generator
          </h2>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Analyzes your pending tasks, deadlines, and priority levels to tell you
          what to study next.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Available Study Hours Today
            </label>
            <input
              type="number"
              min="1"
              max="16"
              step="0.5"
              value={availableHours}
              onChange={(e) => setAvailableHours(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Focus Goal (optional)
            </label>
            <input
              type="text"
              value={focusGoal}
              onChange={(e) => setFocusGoal(e.target.value)}
              placeholder="e.g., Prepare for tomorrow's DSA quiz"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating Plan...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Study Plan
            </>
          )}
        </button>

        {error && (
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}
      </form>

      {plan && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              Recommended Study Schedule
            </h3>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-indigo-700 shadow-sm">
              {plan.source}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-700">{plan.summary}</p>

          {plan.blocks?.length > 0 && (
            <div className="mt-4 space-y-3">
              {plan.blocks.map((block, idx) => (
                <div
                  key={`${block.taskTitle}-${idx}`}
                  className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-xs font-semibold uppercase text-indigo-600">
                      Step {idx + 1} · {block.course}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {block.taskTitle}
                    </p>
                    <p className="text-xs text-slate-500">{block.reason}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-bold text-indigo-700">
                    {block.allocatedHours}h
                  </span>
                </div>
              ))}
            </div>
          )}

          {plan.tips?.length > 0 && (
            <div className="mt-5 rounded-xl bg-white p-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase text-slate-600">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                Study Tips
              </p>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {plan.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
