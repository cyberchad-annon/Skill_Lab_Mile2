import { NextResponse } from "next/server";
import { getTasks, addTask } from "@/lib/taskStore";

export async function GET() {
  try {
    const tasks = getTasks();
    return NextResponse.json({ tasks }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load tasks." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (!body.title?.trim() || !body.course?.trim() || !body.dueDate) {
      return NextResponse.json(
        { error: "Title, course, and due date are required." },
        { status: 400 }
      );
    }

    const task = addTask(body);
    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create task." },
      { status: 500 }
    );
  }
}
