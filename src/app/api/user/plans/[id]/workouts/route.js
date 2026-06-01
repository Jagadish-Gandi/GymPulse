import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";

export async function POST(req, { params }) {
  try {
    const { id: planId } = await params;
    const { name, description, usage, muscles, image } = await req.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Workout name is required" }, { status: 400 });
    }

    const newWorkout = mockDb.addWorkoutToPlan(planId, {
      name: name.trim(),
      description: description || "",
      usage: usage || "",
      muscles: muscles || "",
      image: image || ""
    });

    if (!newWorkout) {
      return NextResponse.json({ error: "Workout Plan folder not found" }, { status: 404 });
    }

    return NextResponse.json(newWorkout, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Failed to add workout to plan" }, { status: 500 });
  }
}
