import { NextResponse } from "next/server";

function buildFallbackPlan(tasks, availableHours, focusGoal = "") {
  const priorityScore = { High: 3, Medium: 2, Low: 1 };
  const goalWords = focusGoal
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3);

  const matchesGoal = (task) => {
    if (goalWords.length === 0) return false;
    const hay = `${task.title} ${task.course} ${task.notes || ""}`.toLowerCase();
    return goalWords.some((word) => hay.includes(word));
  };

  const pending = [...tasks]
    .filter((t) => t.status !== "Completed")
    .sort((a, b) => {
      const aMatch = matchesGoal(a) ? 1 : 0;
      const bMatch = matchesGoal(b) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      const dateDiff = new Date(a.dueDate) - new Date(b.dueDate);
      if (dateDiff !== 0) return dateDiff;
      return (priorityScore[b.priority] || 1) - (priorityScore[a.priority] || 1);
    });

  const totalHours = Number(availableHours) || 4;
  let remaining = totalHours;
  const maxPerTask = totalHours >= 2 ? 1 : totalHours;
  const blocks = [];

  for (const task of pending) {
    if (remaining <= 0) break;
    const cap = Math.min(Number(task.estimatedHours) || 1, maxPerTask, remaining);
    const allocated = Number(cap.toFixed(1));
    if (allocated <= 0) continue;

    blocks.push({
      taskTitle: task.title,
      course: task.course,
      priority: task.priority,
      allocatedHours: allocated,
      dueDate: task.dueDate,
      reason: matchesGoal(task)
        ? `Matches your focus goal ("${focusGoal}") · Due ${task.dueDate}`
        : `Due ${task.dueDate} with ${task.priority} priority.`,
    });
    remaining = Number((remaining - allocated).toFixed(1));
  }

  return {
    source: "Smart Scheduler (Fallback - add OPENAI_API_KEY in .env.local for live AI)",
    summary:
      blocks.length > 0
        ? `Split your ${totalHours}-hour session across ${blocks.length} topic(s) prioritizing your goal and nearest deadlines.`
        : "You have no pending tasks to schedule right now. Great job!",
    blocks,
    tips: [
      "Work in 50-minute focus blocks with 10-minute breaks.",
      "Switch subjects after each block to keep retention high.",
      "Mark tasks Completed as you finish to keep your workload accurate.",
    ],
  };
}

export async function POST(request) {
  try {
    const { tasks = [], availableHours = 4, focusGoal = "" } =
      await request.json();

    const apiKey = process.env.OPENAI_API_KEY;
    const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

    if (!apiKey || apiKey === "your_openai_api_key_here") {
      return NextResponse.json(
        buildFallbackPlan(tasks, availableHours, focusGoal),
        { status: 200 }
      );
    }

    const prompt = `You are CampusFlow, an AI study planner. Given the student's tasks and available study time (${availableHours} hours) and optional goal ("${focusGoal}"), return ONLY valid JSON with this exact shape:
{
  "summary": "short 1-2 sentence strategy",
  "blocks": [
    {
      "taskTitle": "exact task title",
      "course": "course name",
      "priority": "High|Medium|Low",
      "allocatedHours": 1.0,
      "dueDate": "YYYY-MM-DD",
      "reason": "why this goes here"
    }
  ],
  "tips": ["tip 1", "tip 2", "tip 3"]
}

Tasks: ${JSON.stringify(tasks.filter((t) => t.status !== "Completed"))}`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              "You return strictly valid JSON with no markdown code fences.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.4,
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        buildFallbackPlan(tasks, availableHours, focusGoal),
        { status: 200 }
      );
    }

    const data = await response.json();
    const raw = data?.choices?.[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw);

    return NextResponse.json(
      {
        source: `OpenAI (${model})`,
        summary: parsed.summary || "Here is your prioritized study plan.",
        blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
        tips: Array.isArray(parsed.tips) ? parsed.tips : [],
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Unable to generate study plan right now." },
      { status: 500 }
    );
  }
}
