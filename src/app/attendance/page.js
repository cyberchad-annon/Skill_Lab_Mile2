"use client";

import { useState, useEffect } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Calendar,
  BookOpen,
  FlaskConical,
  Sun,
} from "lucide-react";

const TARGET = 85;

const SUBJECTS = [
  { id: "sub-cmaths", code: "BMA301TC1", name: "Computational Discrete Mathematics", short: "CMATHS", category: "Theory", perWeek: "4 classes/wk", semesterTotal: 44 },
  { id: "sub-dld", code: "BIS302G1", name: "Digital Logic Design", short: "DLD", category: "Theory", perWeek: "4 classes/wk", semesterTotal: 44 },
  { id: "sub-ooc", code: "BIS303G1", name: "Object Oriented Programming using Java", short: "OOC (Java)", category: "Theory", perWeek: "4 classes/wk", semesterTotal: 44 },
  { id: "sub-co", code: "BIS304T1", name: "Computer Organization and Architecture", short: "CO", category: "Theory", perWeek: "4 classes/wk", semesterTotal: 44 },
  { id: "sub-dsa", code: "BIS305T1", name: "Data Structures and Applications", short: "DSA", category: "Theory", perWeek: "4 classes/wk", semesterTotal: 44 },
  { id: "lab-skill", code: "BIS308S1", name: "Skill Lab", short: "Skill Lab", category: "Lab", perWeek: "1 class/wk · 2 hrs", semesterTotal: 8 },
  { id: "lab-dld", code: "BIS302G1-L", name: "DLD Lab", short: "DLD Lab", category: "Lab", perWeek: "1 class/wk · 2 hrs", semesterTotal: 12 },
  { id: "lab-ooc", code: "BIS303G1-L", name: "Java (OOC) Lab", short: "OOC Lab", category: "Lab", perWeek: "1 class/wk · 2 hrs", semesterTotal: 12 },
  { id: "lab-dsa", code: "BIS306L1", name: "DSA Lab", short: "DSA Lab", category: "Lab", perWeek: "1 class/wk · 2 hrs", semesterTotal: 12 },
];

// Batch rotation for the 2-hr lab slot (Mon / Tue / Wed) from Section 3B timetable
const BATCH_LABS = {
  B1: { Monday: "lab-dld", Tuesday: "lab-dsa", Wednesday: "lab-ooc" },
  B2: { Monday: "lab-ooc", Tuesday: "lab-dld", Wednesday: "lab-dsa" },
  B3: { Monday: "lab-dsa", Tuesday: "lab-ooc", Wednesday: "lab-dld" },
};

function getDaySchedule(dayName, batch) {
  if (dayName === "Sunday") return [];
  const labForDay = BATCH_LABS[batch]?.[dayName];

  const base = {
    Monday: [
      { key: "mon-skill", subjectId: "lab-skill", time: "8:30–10:30" },
      ...(labForDay ? [{ key: "mon-lab", subjectId: labForDay, time: "10:45–12:45" }] : []),
      { key: "mon-ooc", subjectId: "sub-ooc", time: "1:30–2:30" },
      { key: "mon-co", subjectId: "sub-co", time: "2:30–3:30" },
    ],
    Tuesday: [
      { key: "tue-ooc", subjectId: "sub-ooc", time: "8:30–9:30" },
      { key: "tue-dsa", subjectId: "sub-dsa", time: "9:30–10:30" },
      ...(labForDay ? [{ key: "tue-lab", subjectId: labForDay, time: "1:30–3:30" }] : []),
    ],
    Wednesday: [
      { key: "wed-dsa", subjectId: "sub-dsa", time: "8:30–9:30" },
      { key: "wed-cmaths", subjectId: "sub-cmaths", time: "9:30–10:30" },
      { key: "wed-co", subjectId: "sub-co", time: "10:45–11:45" },
      { key: "wed-dld", subjectId: "sub-dld", time: "11:45–12:45" },
      ...(labForDay ? [{ key: "wed-lab", subjectId: labForDay, time: "1:30–3:30" }] : []),
    ],
    Thursday: [
      { key: "thu-ooc-1", subjectId: "sub-ooc", time: "8:30–9:30" },
      { key: "thu-ooc-2", subjectId: "sub-ooc", time: "9:30–10:30" },
      { key: "thu-dld", subjectId: "sub-dld", time: "10:45–11:45" },
      { key: "thu-cmaths", subjectId: "sub-cmaths", time: "11:45–12:45" },
      { key: "thu-co", subjectId: "sub-co", time: "1:30–2:30" },
    ],
    Friday: [
      { key: "fri-cmaths", subjectId: "sub-cmaths", time: "8:30–9:30" },
      { key: "fri-dsa", subjectId: "sub-dsa", time: "9:30–10:30" },
      { key: "fri-dld", subjectId: "sub-dld", time: "1:30–2:30" },
    ],
    Saturday: [
      { key: "sat-co", subjectId: "sub-co", time: "8:30–9:30" },
      { key: "sat-dld", subjectId: "sub-dld", time: "9:30–10:30" },
      { key: "sat-cmaths", subjectId: "sub-cmaths", time: "10:45–11:45" },
      { key: "sat-dsa", subjectId: "sub-dsa", time: "1:30–2:30" },
    ],
  };

  return base[dayName] || [];
}

function getWeekdayName(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "long" });
}

export default function AttendancePage() {
  const [batch, setBatch] = useState("B1");
  const [selectedDate, setSelectedDate] = useState("");
  const [dailyLogs, setDailyLogs] = useState({});
  const [semTotals, setSemTotals] = useState({});
  const [filter, setFilter] = useState("All");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    setSelectedDate(`${yyyy}-${mm}-${dd}`);

    try {
      const saved = localStorage.getItem("campusflow_attendance_3b_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.batch) setBatch(parsed.batch);
        if (parsed.dailyLogs) setDailyLogs(parsed.dailyLogs);
        if (parsed.semTotals) setSemTotals(parsed.semTotals);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        "campusflow_attendance_3b_v1",
        JSON.stringify({ batch, dailyLogs, semTotals })
      );
    } catch {}
  }, [batch, dailyLogs, semTotals, loaded]);

  const dayName = getWeekdayName(selectedDate);
  const isSunday = dayName === "Sunday";
  const todaysClasses = getDaySchedule(dayName, batch);
  const todayEntry = dailyLogs[selectedDate] || {};

  const toggleSlot = (slotKey, subjectId, status) => {
    if (!selectedDate || isSunday) return;
    setDailyLogs((prev) => {
      const day = { ...(prev[selectedDate] || {}) };
      if (day[slotKey]?.status === status) {
        delete day[slotKey];
      } else {
        day[slotKey] = { subjectId, status };
      }
      return { ...prev, [selectedDate]: day };
    });
  };

  const updateSemTotal = (id, val) => {
    const num = Math.min(60, Math.max(1, Number(val) || 12));
    setSemTotals((prev) => ({ ...prev, [id]: num }));
  };

  // Calculate subject totals from logged daily ticks (skipping Sundays)
  const stats = SUBJECTS.map((sub) => {
    let attended = 0;
    let total = 0;
    for (const [dateStr, entries] of Object.entries(dailyLogs)) {
      if (getWeekdayName(dateStr) === "Sunday") continue;
      for (const rec of Object.values(entries)) {
        if (rec?.subjectId === sub.id) {
          total += 1;
          if (rec.status === "present") attended += 1;
        }
      }
    }

    const semesterTotal = semTotals[sub.id] ?? sub.semesterTotal;
    const pct = total > 0 ? (attended / total) * 100 : 100;
    const isLow = total > 0 && pct < TARGET;
    const remaining = Math.max(0, semesterTotal - total);
    const needToAttend = isLow
      ? Math.max(0, Math.ceil((17 * total - 20 * attended) / 3))
      : 0;
    const canSkip =
      !isLow && total > 0
        ? Math.max(0, Math.floor((20 * attended - 17 * total) / 17))
        : 0;

    return {
      ...sub,
      attended,
      total,
      semesterTotal,
      pct,
      isLow,
      remaining,
      needToAttend,
      canSkip,
    };
  });

  const visibleStats = stats.filter(
    (s) => filter === "All" || s.category === filter
  );
  const lowSubjects = stats.filter((s) => s.isLow);
  const totalAttended = stats.reduce((sum, s) => sum + s.attended, 0);
  const totalTaken = stats.reduce((sum, s) => sum + s.total, 0);
  const overallPct =
    totalTaken > 0 ? ((totalAttended / totalTaken) * 100).toFixed(1) : "—";

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Daily Attendance Tracker · 3B
          </h1>
          <p className="text-sm text-slate-500">
            Live calendar synced to your Mon–Sat Section 3B timetable (Sundays excluded) · {TARGET}% target.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
            <label className="block text-[10px] font-semibold uppercase text-slate-500">
              Lab Batch
            </label>
            <select
              value={batch}
              onChange={(e) => setBatch(e.target.value)}
              className="text-sm font-bold text-indigo-700 focus:outline-none"
            >
              <option value="B1">Batch B1</option>
              <option value="B2">Batch B2</option>
              <option value="B3">Batch B3</option>
            </select>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-right shadow-sm">
            <p className="text-xs font-medium text-slate-500">
              Overall ({totalAttended}/{totalTaken})
            </p>
            <p
              className={`text-2xl font-bold ${
                totalTaken === 0
                  ? "text-slate-700"
                  : Number(overallPct) < TARGET
                  ? "text-rose-600"
                  : "text-emerald-600"
              }`}
            >
              {totalTaken === 0 ? "—" : `${overallPct}%`}
            </p>
          </div>
        </div>
      </div>

      {lowSubjects.length > 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-rose-900 shadow-sm">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="text-sm font-bold">
              Shortage Alert — Go to Class! ({lowSubjects.length} below {TARGET}%)
            </p>
            <p className="mt-1 text-xs text-rose-700">
              {lowSubjects.map((s) => `${s.short} (${s.pct.toFixed(1)}%)`).join(" · ")}. Do not skip these upcoming classes.
            </p>
          </div>
        </div>
      )}

      {/* Live Day-Synced Register */}
      <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Calendar className="h-4 w-4 text-indigo-600" />
              {dayName || "Select Date"} Schedule ({selectedDate})
            </h2>
            <p className="text-xs text-slate-500">
              Only classes scheduled on {dayName} in Section 3B are shown (max 4 theory classes/week per subject).
            </p>
          </div>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {isSunday ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-8 text-center">
            <Sun className="h-8 w-8 text-amber-500" />
            <p className="mt-2 text-base font-bold text-amber-900">
              Sunday — Holiday (No Classes)
            </p>
            <p className="mt-1 text-xs text-amber-700">
              Sundays are excluded from attendance counts. Pick Monday–Saturday to mark classes.
            </p>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {todaysClasses.map((slot) => {
              const sub = SUBJECTS.find((s) => s.id === slot.subjectId);
              if (!sub) return null;
              const rec = todayEntry[slot.key];
              const isLab = sub.category === "Lab";
              return (
                <div
                  key={slot.key}
                  className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-2.5">
                    {isLab ? (
                      <FlaskConical className="h-4 w-4 shrink-0 text-purple-500" />
                    ) : (
                      <BookOpen className="h-4 w-4 shrink-0 text-indigo-500" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {sub.name}
                        </p>
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                          {slot.time}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500">
                        {sub.code} · {sub.perWeek}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSlot(slot.key, sub.id, "present")}
                      className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        rec?.status === "present"
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Present
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSlot(slot.key, sub.id, "absent")}
                      className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                        rec?.status === "absent"
                          ? "bg-rose-600 text-white shadow-sm"
                          : "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      }`}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", "Theory", "Lab"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`rounded-xl px-4 py-1.5 text-xs font-semibold transition ${
              filter === tab
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Subject Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleStats.map((sub) => (
          <article
            key={sub.id}
            className={`rounded-2xl border bg-white p-5 shadow-sm ${
              sub.isLow ? "border-rose-300 ring-1 ring-rose-100" : "border-slate-200"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900">
                    {sub.short}
                  </h3>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                      sub.category === "Lab"
                        ? "bg-purple-50 text-purple-700"
                        : "bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {sub.category} · {sub.perWeek}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  {sub.code} · Attended {sub.attended}/{sub.total} ({sub.remaining} left of {sub.semesterTotal})
                </p>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-sm font-bold ${
                  sub.total === 0
                    ? "bg-slate-100 text-slate-600"
                    : sub.isLow
                    ? "bg-rose-50 text-rose-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                {sub.total === 0 ? "—" : `${sub.pct.toFixed(1)}%`}
              </span>
            </div>

            <div className="relative mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  sub.isLow ? "bg-rose-500" : "bg-emerald-500"
                }`}
                style={{ width: `${Math.min(100, sub.total === 0 ? 0 : sub.pct)}%` }}
              />
              <div
                className="absolute inset-y-0 w-0.5 bg-slate-700"
                style={{ left: "85%" }}
                title="85% target"
              />
            </div>

            <p
              className={`mt-2.5 text-xs font-semibold ${
                sub.isLow ? "text-rose-600" : "text-slate-600"
              }`}
            >
              {sub.total === 0
                ? "Tick Mon–Sat classes above to track attendance."
                : sub.isLow
                ? `GO TO CLASS: Attend next ${sub.needToAttend} class${sub.needToAttend === 1 ? "" : "es"} in a row to hit ${TARGET}%.`
                : sub.canSkip > 0
                ? `Safe (${TARGET}%+): Can skip up to ${sub.canSkip} class${sub.canSkip === 1 ? "" : "es"}.`
                : `Right at ${TARGET}% — attend the next class.`}
            </p>

            <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3 text-xs text-slate-600">
              <span>Semester total:</span>
              <input
                type="number"
                min={1}
                max={60}
                value={sub.semesterTotal}
                onChange={(e) => updateSemTotal(sub.id, e.target.value)}
                className="w-16 rounded-lg border border-slate-300 px-2 py-1 text-xs font-semibold focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
