"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, CheckCircle2, Calendar, AlertCircle } from "lucide-react";

const defaultSubmissions = [
  {
    id: "work-1",
    title: "Module 2 Pipelining Assignment",
    subject: "Computer Organization",
    type: "Assignment",
    dueDate: "2026-12-22",
    status: "Pending",
  },
  {
    id: "work-2",
    title: "DSA Lab Record (Programs 1–10)",
    subject: "Data Structures & Algorithms",
    type: "Record",
    dueDate: "2026-12-24",
    status: "In Progress",
  },
  {
    id: "work-3",
    title: "CampusFlow Full-Stack Milestone 2",
    subject: "Full Stack Development",
    type: "Project",
    dueDate: "2026-12-26",
    status: "In Progress",
  },
  {
    id: "work-4",
    title: "Java Exception & Collections Lab Record",
    subject: "Java Programming",
    type: "Record",
    dueDate: "2026-12-18",
    status: "Submitted",
  },
];

const typeBadge = {
  Assignment: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Record: "bg-amber-50 text-amber-700 border-amber-200",
  Project: "bg-purple-50 text-purple-700 border-purple-200",
};

const statusBadge = {
  Pending: "bg-rose-50 text-rose-700",
  "In Progress": "bg-amber-50 text-amber-700",
  Submitted: "bg-emerald-50 text-emerald-700",
};

export default function SubmissionsPage() {
  const [items, setItems] = useState(defaultSubmissions);
  const [loaded, setLoaded] = useState(false);
  const [typeFilter, setTypeFilter] = useState("All");
  const [form, setForm] = useState({
    title: "",
    subject: "",
    type: "Assignment",
    dueDate: "",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("campusflow_submissions");
      if (saved) setItems(JSON.parse(saved));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("campusflow_submissions", JSON.stringify(items));
    } catch {}
  }, [items, loaded]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.subject.trim() || !form.dueDate) return;
    setItems((prev) => [
      {
        id: `work-${Date.now()}`,
        title: form.title.trim(),
        subject: form.subject.trim(),
        type: form.type,
        dueDate: form.dueDate,
        status: "Pending",
      },
      ...prev,
    ]);
    setForm({ title: "", subject: "", type: "Assignment", dueDate: "" });
  };

  const cycleStatus = (id) => {
    const order = ["Pending", "In Progress", "Submitted"];
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const next = order[(order.indexOf(item.status) + 1) % order.length];
        return { ...item, status: next };
      })
    );
  };

  const deleteItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filtered = items.filter(
    (item) => typeFilter === "All" || item.type === typeFilter
  );

  const pendingCount = items.filter((i) => i.status !== "Submitted").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Submissions Tracker
          </h1>
          <p className="text-sm text-slate-500">
            Keep track of assignments, lab records, and project deliverables.
          </p>
        </div>

        <span className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm">
          {pendingCount} pending submission{pendingCount === 1 ? "" : "s"}
        </span>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-5"
      >
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Work title"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none sm:col-span-2"
        />
        <input
          type="text"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          placeholder="Subject"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option>Assignment</option>
          <option>Record</option>
          <option>Project</option>
        </select>
        <input
          type="date"
          value={form.dueDate}
          onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:col-span-5"
        >
          <Plus className="h-4 w-4" />
          Add Submission
        </button>
      </form>

      <div className="flex flex-wrap gap-1.5">
        {["All", "Assignment", "Record", "Project"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              typeFilter === t
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((item) => {
          const isOverdue =
            item.status !== "Submitted" && new Date(item.dueDate) < today;
          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between gap-3 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row sm:items-center ${
                isOverdue ? "border-rose-300" : "border-slate-200"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      typeBadge[item.type] || typeBadge.Assignment
                    }`}
                  >
                    {item.type}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {item.subject}
                  </span>
                  {isOverdue && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                      <AlertCircle className="h-3 w-3" />
                      Overdue
                    </span>
                  )}
                </div>
                <p
                  className={`mt-1 text-sm font-semibold ${
                    item.status === "Submitted"
                      ? "text-slate-400 line-through"
                      : "text-slate-900"
                  }`}
                >
                  {item.title}
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="h-3 w-3" />
                  Due {item.dueDate}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => cycleStatus(item.id)}
                  className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition hover:opacity-85 ${
                    statusBadge[item.status]
                  }`}
                  title="Click to update status"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {item.status}
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem(item.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title="Delete submission"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
