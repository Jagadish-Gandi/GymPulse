import { NextResponse } from "next/server";
import { mockDb } from "@/lib/mockDb";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const plans = mockDb.getPlans();
    return NextResponse.json(plans);
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch workout plans" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { name } = await req.json();

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Workout Plan name is required" }, { status: 400 });
    }

    const newPlan = mockDb.addPlan(name.trim());
    return NextResponse.json(newPlan, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: "Failed to create workout plan" }, { status: 500 });
  }
}
