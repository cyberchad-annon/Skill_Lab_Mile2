import { Suspense } from "react";
import "./globals.css";
import { TaskProvider } from "@/context/TaskContext";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "CampusFlow — Student Workload Planner",
  description:
    "Juggle deadlines, track coursework, and get AI-powered study plans.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <TaskProvider>
          <Navbar />
          <main className="min-h-screen px-4 py-6 sm:px-6 md:ml-64 md:px-8">
            <div className="mx-auto max-w-5xl">
              <Suspense
                fallback={
                  <p className="text-sm text-slate-500">Loading page...</p>
                }
              >
                {children}
              </Suspense>
            </div>
          </main>
        </TaskProvider>
      </body>
    </html>
  );
}
