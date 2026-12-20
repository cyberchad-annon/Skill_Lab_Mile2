"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  LayoutDashboard,
  ListTodo,
  Sparkles,
  CalendarDays,
  Clock,
  ClipboardCheck,
  FileCheck2,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/attendance", label: "Attendance", icon: ClipboardCheck },
  { href: "/submissions", label: "Submissions", icon: FileCheck2 },
  { href: "/study-plan", label: "AI Study Plan", icon: Sparkles },
  { href: "/calendar", label: "Academic Calendar", icon: CalendarDays },
  { href: "/timetable", label: "Timetable", icon: Clock },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Left Vertical Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white md:flex">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <div>
            <p className="text-base font-bold leading-tight text-slate-900">
              CampusFlow
            </p>
            <p className="text-xs text-slate-500">III Sem · 2026–27</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-indigo-50 p-3">
            <p className="text-xs font-semibold text-indigo-800">
              Exam Alert
            </p>
            <p className="mt-0.5 text-xs text-indigo-700">
              SEE Theory starts Dec 30, 2026
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur md:hidden">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <BookOpen className="h-4 w-4" />
          </span>
          <span className="text-base">CampusFlow</span>
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                title={label}
                className={`shrink-0 rounded-lg p-2 transition ${
                  active
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Icon className="h-4 w-4" />
              </Link>
            );
          })}
        </nav>
      </header>
    </>
  );
}
