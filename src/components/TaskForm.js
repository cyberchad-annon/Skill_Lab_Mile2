"use client";

import { useState, useEffect } from "react";
import { useTasks } from "@/context/TaskContext";

const defaultForm = {
  title: "",
  course: "",
  dueDate: "",
  priority: "Medium",
  status: "Todo",
  estimatedHours: 2,
  notes: "",
};

export default function TaskForm() {
  const { createTask, modifyTask, editingTask, setEditingTask } = useTasks();
  const [form, setForm] = useState(defaultForm);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title || "",
        course: editingTask.course || "",
        dueDate: editingTask.dueDate || "",
        priority: editingTask.priority || "Medium",
        status: editingTask.status || "Todo",
        estimatedHours: editingTask.estimatedHours ?? 1,
        notes: editingTask.notes || "",
      });
    } else {
      setForm(defaultForm);
    }
    setFormError("");
  }, [editingTask]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.course.trim() || !form.dueDate) {
      setFormError("Please fill in Title, Course, and Due Date.");
      return;
    }
    if (Number(form.estimatedHours) <= 0) {
      setFormError("Estimated hours must be greater than 0.");
      return;
    }

    setSubmitting(true);
    setFormError("");
    try {
      if (editingTask) {
        await modifyTask(editingTask.id, form);
        setEditingTask(null);
      } else {
        await createTask(form);
      }
      setForm(defaultForm);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          {editingTask ? "Edit Task" : "Add New Task"}
        </h2>
        {editingTask && (
          <button
            type="button"
            onClick={() => setEditingTask(null)}
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            Cancel
          </button>
        )}
      </div>

      {formError && (
        <p className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          {formError}
        </p>
      )}

      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Task Title *
          </label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g., Finish Operating Systems Essay"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Course / Subject *
            </label>
            <input
              type="text"
              name="course"
              value={form.course}
              onChange={handleChange}
              placeholder="e.g., Operating Systems"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Due Date *
            </label>
            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Priority
            </label>
            <select
              name="priority"
              value={form.priority}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option>Todo</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">
              Hours
            </label>
            <input
              type="number"
              name="estimatedHours"
              min="0.5"
              step="0.5"
              value={form.estimatedHours}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Notes (optional)
          </label>
          <textarea
            name="notes"
            rows={2}
            value={form.notes}
            onChange={handleChange}
            placeholder="Key chapters, rubric hints, or sub-tasks..."
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting
            ? "Saving..."
            : editingTask
            ? "Save Changes"
            : "Add Task to Planner"}
        </button>
      </div>
    </form>
  );
}
