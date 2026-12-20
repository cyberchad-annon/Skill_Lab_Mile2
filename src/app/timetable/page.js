"use client";

import { useState, useEffect } from "react";
import { Clock, Plus, Trash2, X } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const defaultSchedule = [
  { id: "m-1", day: "Monday", time: "08:30 – 10:30", subject: "BIS308S1 Skill Lab (SB)", room: "LH 207" },
  { id: "m-2", day: "Monday", time: "10:45 – 12:45", subject: "DLD / OOC / DSA Lab (B1/B2/B3)", room: "Lab" },
  { id: "m-3", day: "Monday", time: "01:30 – 02:30", subject: "BIS303G1 OOC Java (SK)", room: "LH 207" },
  { id: "m-4", day: "Monday", time: "02:30 – 03:30", subject: "BIS304T1 CO (VR)", room: "LH 207" },
  { id: "t-1", day: "Tuesday", time: "08:30 – 09:30", subject: "BIS303G1 OOC Java (SK)", room: "LH 207" },
  { id: "t-2", day: "Tuesday", time: "09:30 – 10:30", subject: "BIS305T1 DSA (AB)", room: "LH 207" },
  { id: "t-3", day: "Tuesday", time: "10:45 – 12:45", subject: "ZENKEN", room: "LH 207" },
  { id: "t-4", day: "Tuesday", time: "01:30 – 03:30", subject: "DLD / OOC / DSA Lab (B2/B3/B1)", room: "Lab" },
  { id: "t-5", day: "Tuesday", time: "03:30 – 05:00", subject: "BIS307A1 AEC Practice", room: "LH 207" },
  { id: "w-1", day: "Wednesday", time: "08:30 – 09:30", subject: "BIS305T1 DSA (AB)", room: "LH 207" },
  { id: "w-2", day: "Wednesday", time: "09:30 – 10:30", subject: "BMA301TC1 CMATHS (AY)", room: "LH 207" },
  { id: "w-3", day: "Wednesday", time: "10:45 – 11:45", subject: "BIS304T1 CO (VR)", room: "LH 207" },
  { id: "w-4", day: "Wednesday", time: "11:45 – 12:45", subject: "BIS302G1 LD (PR)", room: "LH 207" },
  { id: "w-5", day: "Wednesday", time: "01:30 – 03:30", subject: "DLD / OOC / DSA Lab (B3/B1/B2)", room: "Lab" },
  { id: "th-1", day: "Thursday", time: "08:30 – 10:30", subject: "BIS303G1 OOC Java (SK)", room: "LH 207" },
  { id: "th-2", day: "Thursday", time: "10:45 – 11:45", subject: "BIS302G1 LD (PR)", room: "LH 207" },
  { id: "th-3", day: "Thursday", time: "11:45 – 12:45", subject: "BMA301TC1 CMATHS (AY)", room: "LH 207" },
  { id: "th-4", day: "Thursday", time: "01:30 – 02:30", subject: "BIS304T1 CO (VR)", room: "LH 207" },
  { id: "th-5", day: "Thursday", time: "02:30 – 03:30", subject: "Remedial Class", room: "LH 207" },
  { id: "th-6", day: "Thursday", time: "03:30 – 05:00", subject: "DIPMATHS", room: "LH 207" },
  { id: "f-1", day: "Friday", time: "08:30 – 09:30", subject: "BMA301TC1 CMATHS (AY)", room: "LH 207" },
  { id: "f-2", day: "Friday", time: "09:30 – 10:30", subject: "BIS305T1 DSA (AB)", room: "LH 207" },
  { id: "f-3", day: "Friday", time: "10:45 – 12:45", subject: "BIS307A1 AEC", room: "LH 207" },
  { id: "f-4", day: "Friday", time: "01:30 – 02:30", subject: "BIS302G1 LD (PR)", room: "LH 207" },
  { id: "f-5", day: "Friday", time: "02:30 – 03:30", subject: "Remedial Class", room: "LH 207" },
  { id: "f-6", day: "Friday", time: "03:30 – 05:00", subject: "ZENKEN", room: "LH 207" },
  { id: "s-1", day: "Saturday", time: "08:30 – 09:30", subject: "BIS304T1 CO (VR)", room: "LH 207" },
  { id: "s-2", day: "Saturday", time: "09:30 – 10:30", subject: "BIS302G1 LD (PR)", room: "LH 207" },
  { id: "s-3", day: "Saturday", time: "10:45 – 11:45", subject: "BMA301TC1 CMATHS (AY)", room: "LH 207" },
  { id: "s-4", day: "Saturday", time: "11:45 – 12:45", subject: "Mentor – Mentee Activity", room: "LH 207" },
  { id: "s-5", day: "Saturday", time: "01:30 – 02:30", subject: "BIS305T1 DSA (AB)", room: "LH 207" },
  { id: "s-6", day: "Saturday", time: "02:30 – 04:30", subject: "BIS309P1 Community Project", room: "LH 207" },
];

export default function TimetablePage() {
  const [slots, setSlots] = useState(defaultSchedule);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ day: "Monday", time: "08:30 – 09:30", subject: "", room: "LH 207" });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("campusflow_timetable_3b_v1");
      if (saved) setSlots(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("campusflow_timetable_3b_v1", JSON.stringify(slots));
    } catch {}
  }, [slots]);

  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.time.trim()) return;
    setSlots((prev) => [
      ...prev,
      { id: `tt-${Date.now()}`, day: form.day, time: form.time.trim(), subject: form.subject.trim(), room: form.room.trim() || "LH 207" },
    ]);
    setForm((prev) => ({ ...prev, subject: "" }));
    setShowForm(false);
  };

  const handleDelete = (id) => {
    setSlots((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Section 3B Timetable (LH 207)
          </h1>
          <p className="text-sm text-slate-500">
            Sahyadri College · Dept. of ISE · 2026–27 Odd Sem (Mon–Sat; Sunday is a holiday).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Close" : "Add Class"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAdd}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm sm:grid-cols-5"
        >
          <select
            value={form.day}
            onChange={(e) => setForm({ ...form, day: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            {DAYS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
          <input
            type="text"
            value={form.time}
            onChange={(e) => setForm({ ...form, time: e.target.value })}
            placeholder="08:30 – 09:30"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Subject / Activity"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={form.room}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
            placeholder="Room / Lab"
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Save Class
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {DAYS.map((day) => {
          const daySlots = slots.filter((s) => s.day === day);
          const isToday = day === todayName;
          return (
            <section
              key={day}
              className={`rounded-2xl border bg-white p-4 shadow-sm ${
                isToday ? "border-indigo-400 ring-1 ring-indigo-200" : "border-slate-200"
              }`}
            >
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">{day}</h2>
                {isToday && (
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                    Today
                  </span>
                )}
              </div>

              <div className="space-y-2.5">
                {daySlots.map((slot) => (
                  <div
                    key={slot.id}
                    className="flex items-start justify-between gap-2 rounded-xl bg-slate-50 p-3"
                  >
                    <div>
                      <p className="flex items-center gap-1 text-xs font-medium text-indigo-600">
                        <Clock className="h-3 w-3" />
                        {slot.time}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900">
                        {slot.subject}
                      </p>
                      <p className="text-xs text-slate-500">{slot.room}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(slot.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Remove class"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
