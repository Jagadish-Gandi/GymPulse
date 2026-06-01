import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";

export async function PUT(req, { params }) {
  try {
    const { id: planId, workoutId } = await params;
    const { name, description, usage, muscles, image } = await req.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Workout name is required" }, { status: 400 });
    }

    const updated = mockDb.updateWorkoutInPlan(planId, workoutId, {
      name: name.trim(),
      description: description || "",
      usage: usage || "",
      muscles: muscles || "",
      image: image || ""
    });

    if (!updated) {
      return NextResponse.json({ error: "Workout exercise not found in plan" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (e) {
    return NextResponse.json({ error: "Failed to update workout exercise" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id: planId, workoutId } = await params;
    const success = mockDb.deleteWorkoutFromPlan(planId, workoutId);

    if (!success) {
      return NextResponse.json({ error: "Workout exercise not found in plan" }, { status: 404 });
    }

    return NextResponse.json({ message: "Workout exercise deleted successfully" });
  } catch (e) {
    return NextResponse.json({ error: "Failed to delete workout exercise" }, { status: 500 });
  }
}
