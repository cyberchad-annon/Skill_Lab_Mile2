"use client";

import { useState } from "react";
import { academicCalendars } from "@/lib/academicEvents";
import { useTasks } from "@/context/TaskContext";
import { CalendarDays, Plus, Check, Clock } from "lucide-react";

const badgeStyles = {
  Exam: "bg-rose-50 text-rose-700 border-rose-200",
  Academic: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Holiday: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Event: "bg-amber-50 text-amber-700 border-amber-200",
};

const categories = ["All", "Exam", "Academic", "Holiday", "Event"];

export default function CalendarPage() {
  const { createTask } = useTasks();
  const [selectedYear, setSelectedYear] = useState("sem-3");
  const [filter, setFilter] = useState("All");
  const [addedIds, setAddedIds] = useState([]);

  const currentCalendar = academicCalendars[selectedYear];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingExam = currentCalendar.events.find(
    (e) => e.category === "Exam" && new Date(e.date) >= today
  );

  const daysUntilExam = upcomingExam
    ? Math.ceil((new Date(upcomingExam.date) - today) / 86400000)
    : null;

  const filtered = currentCalendar.events.filter(
    (e) => filter === "All" || e.category === filter
  );

  const handleConvertToTask = async (ev) => {
    try {
      await createTask({
        title: `Prepare for ${ev.label}`,
        course: ev.category === "Exam" ? "Exam Prep" : "Academic Milestone",
        dueDate: ev.date,
        priority: ev.category === "Exam" ? "High" : "Medium",
        status: "Todo",
        estimatedHours: ev.category === "Exam" ? 4 : 1.5,
        notes: `Scheduled from ${selectedYear} Academic Calendar (${ev.displayDate}).`,
      });
      setAddedIds((prev) => [...prev, ev.id]);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Academic Calendar
          </h1>
          <p className="text-sm text-slate-500">{currentCalendar.subtitle}</p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          {Object.keys(academicCalendars).map((yearKey) => (
            <button
              key={yearKey}
              type="button"
              onClick={() => setSelectedYear(yearKey)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                selectedYear === yearKey
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {academicCalendars[yearKey].label}
            </button>
          ))}
        </div>
      </div>

      {selectedYear !== "sem-3" && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-800">
          Projected dates are estimated from the 2026–27 academic cycle to help
          plan ahead. Update them once the official 2027–28 college circular is
          published.
        </p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              filter === cat
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {upcomingExam && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl bg-indigo-600 p-5 text-white sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-200">
              <Clock className="h-3.5 w-3.5" />
              Next Major Exam ({selectedYear})
            </p>
            <h2 className="mt-1 text-xl font-bold">{upcomingExam.label}</h2>
            <p className="text-sm text-indigo-100">{upcomingExam.displayDate}</p>
          </div>
          <div className="rounded-2xl bg-white/15 px-5 py-3 text-center backdrop-blur">
            <p className="text-3xl font-extrabold">{daysUntilExam}</p>
            <p className="text-xs font-medium text-indigo-100">days left</p>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((ev) => {
          const isPast = new Date(ev.date) < today;
          const isAdded = addedIds.includes(ev.id);
          return (
            <div
              key={ev.id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center ${
                isPast ? "border-slate-200 opacity-60" : "border-slate-200"
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 rounded-xl bg-slate-100 p-2 text-slate-600">
                  <CalendarDays className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {ev.label}
                  </p>
                  <p className="text-xs text-slate-500">{ev.displayDate}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                    badgeStyles[ev.category] || badgeStyles.Academic
                  }`}
                >
                  {ev.category}
                </span>

                {ev.category !== "Holiday" && !isPast && (
                  <button
                    type="button"
                    disabled={isAdded}
                    onClick={() => handleConvertToTask(ev)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      isAdded
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                    }`}
                  >
                    {isAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" />
                        Add Prep Task
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
