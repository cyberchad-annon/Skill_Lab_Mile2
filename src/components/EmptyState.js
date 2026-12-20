import { ClipboardList } from "lucide-react";

export default function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <ClipboardList className="h-10 w-10 text-slate-400" />
      <p className="mt-3 text-sm font-medium text-slate-600">
        {message || "No tasks match your current filters."}
      </p>
    </div>
  );
}
