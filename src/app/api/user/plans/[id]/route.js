import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";

export async function PUT(req, { params }) {
  try {
    const { id } = await params;
    const { name } = await req.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const updated = mockDb.updatePlanName(id, name.trim());
    if (!updated) {
      return NextResponse.json({ error: "Workout Plan not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (e) {
    return NextResponse.json({ error: "Failed to update plan" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;
    mockDb.deletePlan(id);
    return NextResponse.json({ message: "Workout Plan folder deleted successfully" });
  } catch (e) {
    return NextResponse.json({ error: "Failed to delete plan" }, { status: 500 });
  }
}
