import StudyPlanPanel from "@/components/StudyPlanPanel";

export default function StudyPlanPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">AI Study Plan</h1>
        <p className="text-sm text-slate-500">
          Turn your task list into a prioritized schedule for today.
        </p>
      </div>
      <StudyPlanPanel />
    </div>
  );
}
