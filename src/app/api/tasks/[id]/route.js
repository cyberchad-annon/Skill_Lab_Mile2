import { NextResponse } from "next/server";
import { updateTask, deleteTask } from "@/lib/taskStore";

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updated = updateTask(id, body);

    if (!updated) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }
    return NextResponse.json({ task: updated }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update task." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const removed = deleteTask(id);

    if (!removed) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete task." },
      { status: 500 }
    );
  }
}
