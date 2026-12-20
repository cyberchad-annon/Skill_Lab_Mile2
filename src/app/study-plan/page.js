"use client";

import { useState, useEffect } from "react";
import { useTasks } from "@/context/TaskContext";
import {
  Sparkles,
  Clock,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Circle,
  Coffee,
  Lightbulb,
  BookOpen,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function StudyPlanPage() {
  const { tasks } = useTasks();
  const [availableHours, setAvailableHours] = useState(2);
  const [startTime, setStartTime] = useState("18:00");
  const [energy, setEnergy] = useState("Medium");
  const [focusGoal, setFocusGoal] = useState("");
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkedSteps, setCheckedSteps] = useState({});
  const [seenTaskIds, setSeenTaskIds] = useState([]);

  // Focus timer state
  const [activeBlockIdx, setActiveBlockIdx] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const handleGenerate = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    setTimerRunning(false);
    setActiveBlockIdx(null);
    setCheckedSteps({});

    try {
      const res = await fetch("/api/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks,
          availableHours: Number(availableHours) || 2,
          startTime,
          energy,
          focusGoal,
          excludeTaskIds: seenTaskIds,
          rotationSeed: Date.now(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate plan");
      setPlan(data);

      const newIds = (data.blocks || []).map((b) => b.id).filter(Boolean);
      setSeenTaskIds((prev) => (data.cycled ? newIds : [...new Set([...prev, ...newIds])]));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleSubtask = (blockIdx, stepIdx) => {
    const key = `${blockIdx}-${stepIdx}`;
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const startFocusTimer = (idx, minutes) => {
    if (activeBlockIdx === idx) {
      setTimerRunning((prev) => !prev);
      return;
    }
    setActiveBlockIdx(idx);
    setSecondsLeft(Math.max(1, (minutes || 45) * 60));
    setTimerRunning(true);
  };

  const resetFocusTimer = (minutes) => {
    setTimerRunning(false);
    setSecondsLeft(Math.max(1, (minutes || 45) * 60));
  };

  const totalSubtasks = plan
    ? plan.blocks.reduce((sum, b) => sum + (b.subtasks?.length || 0), 0)
    : 0;
  const completedSubtasks = Object.values(checkedSteps).filter(Boolean).length;
  const progressPct =
    totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Study Plan</h1>
        <p className="text-sm text-slate-500">
          Simple synopsis, formula sheet, YouTube tutorial, and fresh subject rotation every time you tap generate.
        </p>
      </div>

      {/* Generator Form */}
      <form
        onSubmit={handleGenerate}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="flex items-center gap-2 text-indigo-700">
          <Sparkles className="h-5 w-5" />
          <h2 className="text-base font-bold">Build Your Study Session</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Available Hours
            </label>
            <input
              type="number"
              min="0.5"
              max="12"
              step="0.5"
              value={availableHours}
              onChange={(e) => setAvailableHours(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Start Time
            </label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Energy Level
            </label>
            <select
              value={energy}
              onChange={(e) => setEnergy(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="High">High (longer blocks)</option>
              <option value="Medium">Medium (balanced)</option>
              <option value="Low">Low (shorter & easier)</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Focus Goal (optional)
            </label>
            <input
              type="text"
              value={focusGoal}
              onChange={(e) => setFocusGoal(e.target.value)}
              placeholder="e.g., Math & Java"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {plan ? (
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {loading
            ? "Picking Fresh Subjects..."
            : plan
            ? "Generate Again (Different Subjects)"
            : "Generate Study Plan"}
        </button>

        {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
      </form>

      {/* Output Plan */}
      {plan && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Your Study Schedule
                </h2>
                <p className="text-sm text-slate-600">{plan.summary}</p>
              </div>
              <span className="inline-flex w-fit rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                {plan.source}
              </span>
            </div>

            {totalSubtasks > 0 && (
              <div className="mt-4">
                <div className="mb-1 flex justify-between text-xs font-medium text-slate-600">
                  <span>Session progress</span>
                  <span>
                    {completedSubtasks}/{totalSubtasks} steps ({progressPct}%)
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            {plan.blocks.map((block, idx) => {
              const mins =
                block.durationMinutes ||
                Math.round((Number(block.allocatedHours) || 1) * 60);
              const isActive = activeBlockIdx === idx;

              return (
                <div key={`${block.id || idx}-${idx}`} className="space-y-2">
                  <article
                    className={`rounded-2xl border bg-white p-5 shadow-sm transition ${
                      isActive
                        ? "border-indigo-400 ring-1 ring-indigo-200"
                        : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700">
                            <Clock className="h-3 w-3" />
                            {block.timeSlot || `Block ${idx + 1}`}
                          </span>
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-slate-700">
                            {block.technique || "Active Recall"}
                          </span>
                          <span className="text-slate-500">{block.course}</span>
                        </div>

                        <h3 className="mt-2 text-base font-bold text-slate-900">
                          {block.taskTitle}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {block.reason}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {isActive && (
                          <span className="rounded-lg bg-slate-900 px-2.5 py-1.5 font-mono text-xs font-bold text-white">
                            {formatTimer(secondsLeft)}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => startFocusTimer(idx, mins)}
                          className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            isActive && timerRunning
                              ? "bg-amber-500 text-white hover:bg-amber-600"
                              : "bg-indigo-600 text-white hover:bg-indigo-700"
                          }`}
                        >
                          {isActive && timerRunning ? (
                            <>
                              <Pause className="h-3.5 w-3.5" />
                              Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" />
                              {isActive ? "Resume" : `Focus ${mins}m`}
                            </>
                          )}
                        </button>
                        {isActive && (
                          <button
                            type="button"
                            onClick={() => resetFocusTimer(mins)}
                            className="rounded-xl border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Reset timer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Easy Synopsis & Formula Sheet Box */}
                    {(block.synopsis || (Array.isArray(block.formulas) && block.formulas.length > 0)) && (
                      <div className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-indigo-800">
                            <BookOpen className="h-3.5 w-3.5" />
                            Simple Synopsis &amp; Formula Sheet
                          </p>
                          {block.youtubeUrl && (
                            <a
                              href={block.youtubeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-rose-700"
                            >
                              Watch on YouTube
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>

                        {block.synopsis && (
                          <p className="mt-2 text-xs leading-relaxed text-slate-700">
                            {block.synopsis}
                          </p>
                        )}

                        {Array.isArray(block.formulas) && block.formulas.length > 0 && (
                          <ul className="mt-2.5 space-y-1">
                            {block.formulas.map((f, fIdx) => (
                              <li
                                key={fIdx}
                                className="rounded-lg bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-indigo-950 border border-indigo-100"
                              >
                                {f}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}

                    {/* Actionable Subtasks */}
                    {Array.isArray(block.subtasks) && block.subtasks.length > 0 && (
                      <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                        {block.subtasks.map((step, sIdx) => {
                          const done = !!checkedSteps[`${idx}-${sIdx}`];
                          return (
                            <li key={sIdx}>
                              <button
                                type="button"
                                onClick={() => toggleSubtask(idx, sIdx)}
                                className="flex w-full items-start gap-2 text-left text-xs transition hover:text-indigo-700"
                              >
                                {done ? (
                                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                ) : (
                                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                                )}
                                <span
                                  className={
                                    done
                                      ? "text-slate-400 line-through"
                                      : "text-slate-700"
                                  }
                                >
                                  {step}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </article>

                  {block.breakAfter > 0 && (
                    <div className="flex items-center gap-2 px-4 py-1 text-xs font-medium text-emerald-700">
                      <Coffee className="h-3.5 w-3.5" />
                      <span>
                        {block.breakAfter}-minute break — stretch, hydrate, away from screens
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {Array.isArray(plan.tips) && plan.tips.length > 0 && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-800">
                <Lightbulb className="h-4 w-4" />
                Easy Study Tips
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-900">
                {plan.tips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
