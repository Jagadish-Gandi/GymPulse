import { NextResponse } from "next/server";
import prisma, { runQuery } from "@/lib/prisma";
import { mockDb } from "@/lib/mockDb";

const MOCK_USER_ID = "60c72b2f9b1d8a001f8e1001"; // Hardcoded demo session ID

export async function GET(req) {
  try {
    const queryFn = async () => {
      const logs = await prisma.foodLog.findMany({
        where: { userId: MOCK_USER_ID },
        orderBy: { date: "desc" }
      });
      return NextResponse.json(logs);
    };

    const fallbackFn = () => {
      return NextResponse.json(mockDb.getFoodLogs(MOCK_USER_ID).reverse());
    };

    return await runQuery(queryFn, fallbackFn);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch food logs" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { foodName, calories, date } = await req.json();

    if (!foodName || !calories || typeof calories !== "number" || calories <= 0) {
      return NextResponse.json({ error: "Invalid food name or calories" }, { status: 400 });
    }

    const queryFn = async () => {
      const newLog = await prisma.foodLog.create({
        data: {
          userId: MOCK_USER_ID,
          foodName,
          calories,
          date: date ? new Date(date) : new Date()
        }
      });
      return NextResponse.json(newLog, { status: 201 });
    };

    const fallbackFn = () => {
      const mockLog = mockDb.addFoodLog({
        userId: MOCK_USER_ID,
        foodName,
        calories,
        date: date ? new Date(date).toISOString() : new Date().toISOString()
      });
      return NextResponse.json(mockLog, { status: 201 });
    };

    return await runQuery(queryFn, fallbackFn);
  } catch (error) {
    return NextResponse.json({ error: "Failed to log food" }, { status: 500 });
  }
}
