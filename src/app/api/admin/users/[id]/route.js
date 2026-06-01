import { NextResponse } from "next/server";
import prisma, { runQuery } from "@/lib/prisma";
import { mockDb } from "@/lib/mockDb";

export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const queryFn = async () => {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          registrationNumber: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          lastLogin: true
        }
      });

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const completedWorkouts = await prisma.workoutLog.count({
        where: { userId: id, status: "COMPLETED" }
      });
      const skippedWorkouts = await prisma.workoutLog.count({
        where: { userId: id, status: "SKIPPED" }
      });
      const waterAggregate = await prisma.waterLog.aggregate({
        _sum: { amountMl: true },
        where: { userId: id }
      });
      const totalWaterIntake = waterAggregate._sum.amountMl || 0;
      const totalFoodsConsumed = await prisma.foodLog.count({
        where: { userId: id }
      });

      const recentWorkoutLogs = await prisma.workoutLog.findMany({
        where: { userId: id },
        orderBy: { date: "desc" },
        take: 5
      });
      const recentWaterLogs = await prisma.waterLog.findMany({
        where: { userId: id },
        orderBy: { date: "desc" },
        take: 5
      });
      const recentFoodLogs = await prisma.foodLog.findMany({
        where: { userId: id },
        orderBy: { date: "desc" },
        take: 5
      });

      return NextResponse.json({
        user,
        stats: { completedWorkouts, skippedWorkouts, totalWaterIntake, totalFoodsConsumed },
        recentLogs: { workouts: recentWorkoutLogs, water: recentWaterLogs, food: recentFoodLogs }
      });
    };

    const fallbackFn = () => {
      const mockUser = mockDb.getUserById(id);
      if (!mockUser) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      const mockWorkouts = mockDb.getWorkoutLogs(id);
      const mockWater = mockDb.getWaterLogs(id);
      const mockFood = mockDb.getFoodLogs(id);

      const completedWorkouts = mockWorkouts.filter(w => w.status === "COMPLETED").length;
      const skippedWorkouts = mockWorkouts.filter(w => w.status === "SKIPPED").length;
      const totalWaterIntake = mockWater.reduce((sum, item) => sum + item.amountMl, 0);
      const totalFoodsConsumed = mockFood.length;

      return NextResponse.json({
        user: mockUser,
        stats: { completedWorkouts, skippedWorkouts, totalWaterIntake, totalFoodsConsumed },
        recentLogs: {
          workouts: mockWorkouts.slice(0, 5),
          water: mockWater.slice(0, 5),
          food: mockFood.slice(0, 5)
        }
      });
    };

    return await runQuery(queryFn, fallbackFn);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch user details" }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  try {
    const { id } = await params;
    const { status } = await req.json();

    if (!status || !["ACTIVE", "DISABLED"].includes(status)) {
      return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    const queryFn = async () => {
      const updatedUser = await prisma.user.update({
        where: { id },
        data: { status },
        select: { id: true, name: true, status: true }
      });
      return NextResponse.json({
        message: `Account has been successfully ${status === "ACTIVE" ? "enabled" : "disabled"}`,
        user: updatedUser
      });
    };

    const fallbackFn = () => {
      const updated = mockDb.updateUserStatus(id, status);
      return NextResponse.json({
        message: `Account has been successfully ${status === "ACTIVE" ? "enabled" : "disabled"} (Mock Mode)`,
        user: updated
      });
    };

    return await runQuery(queryFn, fallbackFn);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update user status" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    const queryFn = async () => {
      await prisma.user.delete({ where: { id } });
      return NextResponse.json({ message: "User account deleted successfully" });
    };

    const fallbackFn = () => {
      mockDb.deleteUser(id);
      return NextResponse.json({ message: "User account deleted successfully (Mock Mode)" });
    };

    return await runQuery(queryFn, fallbackFn);
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
  }
}
