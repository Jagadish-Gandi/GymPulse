import { NextResponse } from "next/server";
import prisma, { runQuery } from "@/lib/prisma";
import { mockDb } from "@/lib/mockDb";

export async function GET(req) {
  try {
    const queryFn = async () => {
      const totalUsers = await prisma.user.count();
      const totalCategories = await prisma.workoutCategory.count();
      const totalExercises = await prisma.exercise.count();
      const totalWorkoutLogs = await prisma.workoutLog.count();
      const totalFoodLogs = await prisma.foodLog.count();
      const totalWaterLogs = await prisma.waterLog.count();

      const getActiveUserCount = async (days) => {
        const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
        const usersByLogin = await prisma.user.findMany({ where: { lastLogin: { gte: cutoff } }, select: { id: true } });
        const usersByWorkout = await prisma.workoutLog.findMany({ where: { date: { gte: cutoff } }, select: { userId: true } });
        const usersByFood = await prisma.foodLog.findMany({ where: { date: { gte: cutoff } }, select: { userId: true } });
        const usersByWater = await prisma.waterLog.findMany({ where: { date: { gte: cutoff } }, select: { userId: true } });

        const activeIds = new Set([
          ...usersByLogin.map(u => u.id),
          ...usersByWorkout.map(w => w.userId),
          ...usersByFood.map(f => f.userId),
          ...usersByWater.map(wa => wa.userId)
        ]);
        return activeIds.size;
      };

      const dau = await getActiveUserCount(1);
      const wau = await getActiveUserCount(7);
      const mau = await getActiveUserCount(30);

      const trend = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const start = new Date(d);
        const end = new Date(d);
        end.setDate(end.getDate() + 1);

        const dailyLogins = await prisma.user.findMany({ where: { lastLogin: { gte: start, lt: end } }, select: { id: true } });
        const dailyWorkouts = await prisma.workoutLog.findMany({ where: { date: { gte: start, lt: end } }, select: { userId: true } });
        const dailyFood = await prisma.foodLog.findMany({ where: { date: { gte: start, lt: end } }, select: { userId: true } });
        const dailyWater = await prisma.waterLog.findMany({ where: { date: { gte: start, lt: end } }, select: { userId: true } });

        const uniqueActive = new Set([
          ...dailyLogins.map(u => u.id),
          ...dailyWorkouts.map(w => w.userId),
          ...dailyFood.map(f => f.userId),
          ...dailyWater.map(wa => wa.userId)
        ]);

        const completed = await prisma.workoutLog.count({ where: { date: { gte: start, lt: end }, status: "COMPLETED" } });
        const skipped = await prisma.workoutLog.count({ where: { date: { gte: start, lt: end }, status: "SKIPPED" } });

        trend.push({
          date: d.toLocaleDateString("en-US", { weekday: "short" }),
          activeUsers: uniqueActive.size,
          workoutsCompleted: completed,
          workoutsSkipped: skipped
        });
      }

      const categories = await prisma.workoutCategory.findMany({ include: { exercises: true } });
      const categorySplit = await Promise.all(
        categories.map(async (cat) => {
          const exerciseNames = cat.exercises.map(e => e.name);
          let count = 0;
          if (exerciseNames.length > 0) {
            const logs = await prisma.workoutLog.findMany({
              where: {
                status: "COMPLETED",
                OR: exerciseNames.map(name => ({ details: { contains: name, mode: "insensitive" } }))
              }
            });
            count = logs.length;
          }
          return { name: cat.name, exercisesCount: cat.exercises.length, loggedWorkouts: count };
        })
      );

      return NextResponse.json({
        summary: { totalUsers, totalCategories, totalExercises, totalWorkoutLogs, totalFoodLogs, totalWaterLogs, activeUsers: dau },
        analytics: { dau, wau, mau, trend, categorySplit }
      });
    };

    const fallbackFn = () => {
      const usersList = mockDb.getUsers();
      const categoriesList = mockDb.getCategories();
      const workoutLogsList = mockDb.getWorkoutLogs();
      const waterLogsList = mockDb.getWaterLogs();
      const foodLogsList = mockDb.getFoodLogs();

      const totalUsers = usersList.length;
      const totalCategories = categoriesList.length;
      const totalExercises = categoriesList.reduce((sum, c) => sum + c.exercises.length, 0);
      const totalWorkoutLogs = workoutLogsList.length;
      const totalFoodLogs = foodLogsList.length;
      const totalWaterLogs = waterLogsList.length;

      const getActiveUserCountMock = (days) => {
        const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
        const activeIds = new Set();

        usersList.forEach(u => {
          if (u.lastLogin && new Date(u.lastLogin).getTime() >= cutoff) activeIds.add(u.id);
        });
        workoutLogsList.forEach(l => {
          if (new Date(l.date).getTime() >= cutoff) activeIds.add(l.userId);
        });
        waterLogsList.forEach(l => {
          if (new Date(l.date).getTime() >= cutoff) activeIds.add(l.userId);
        });
        foodLogsList.forEach(l => {
          if (new Date(l.date).getTime() >= cutoff) activeIds.add(l.userId);
        });

        return activeIds.size;
      };

      const dau = getActiveUserCountMock(1);
      const wau = getActiveUserCountMock(7);
      const mau = getActiveUserCountMock(30);

      const trend = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayStr = d.toDateString();

        const dailyActive = new Set();
        workoutLogsList.forEach(l => {
          if (new Date(l.date).toDateString() === dayStr) dailyActive.add(l.userId);
        });
        waterLogsList.forEach(l => {
          if (new Date(l.date).toDateString() === dayStr) dailyActive.add(l.userId);
        });
        foodLogsList.forEach(l => {
          if (new Date(l.date).toDateString() === dayStr) dailyActive.add(l.userId);
        });

        const completed = workoutLogsList.filter(l => new Date(l.date).toDateString() === dayStr && l.status === "COMPLETED").length;
        const skipped = workoutLogsList.filter(l => new Date(l.date).toDateString() === dayStr && l.status === "SKIPPED").length;

        trend.push({
          date: d.toLocaleDateString("en-US", { weekday: "short" }),
          activeUsers: Math.max(dailyActive.size, completed > 0 ? 1 : 0),
          workoutsCompleted: completed,
          workoutsSkipped: skipped
        });
      }

      const categorySplit = categoriesList.map(cat => {
        const exerciseNames = cat.exercises.map(e => e.name.toLowerCase());
        const loggedCount = workoutLogsList.filter(l => 
          l.status === "COMPLETED" && 
          exerciseNames.some(name => l.details && l.details.toLowerCase().includes(name))
        ).length;

        return { name: cat.name, exercisesCount: cat.exercises.length, loggedWorkouts: loggedCount };
      });

      return NextResponse.json({
        summary: { totalUsers, totalCategories, totalExercises, totalWorkoutLogs, totalFoodLogs, totalWaterLogs, activeUsers: dau },
        analytics: { dau, wau, mau, trend, categorySplit }
      });
    };

    return await runQuery(queryFn, fallbackFn);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch dashboard stats" }, { status: 500 });
  }
}
