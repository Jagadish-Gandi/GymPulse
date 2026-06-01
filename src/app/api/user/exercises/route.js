import { NextResponse } from "next/server";
import prisma, { runQuery } from "@/lib/prisma";
import { mockDb } from "@/lib/mockDb";

export async function GET(req) {
  try {
    const queryFn = async () => {
      const categories = await prisma.workoutCategory.findMany({
        include: { exercises: true }
      });
      return NextResponse.json(categories);
    };

    const fallbackFn = () => {
      return NextResponse.json(mockDb.getCategories());
    };

    return await runQuery(queryFn, fallbackFn);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch exercises" }, { status: 500 });
  }
}
