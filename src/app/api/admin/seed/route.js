import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req) {
  try {
    // Check if seeding is already done to avoid duplicates
    const userCount = await prisma.user.count();
    if (userCount > 0) {
      // Allow force reseed
      const { force } = await req.json().catch(() => ({}));
      if (!force) {
        return NextResponse.json({ 
          message: "Database already has data. Seeding skipped.", 
          alreadySeeded: true 
        });
      }
    }

    console.log("Seeding database via API...");
    // Clear existing
    try {
      await prisma.waterLog.deleteMany({});
      await prisma.foodLog.deleteMany({});
      await prisma.workoutLog.deleteMany({});
      await prisma.exercise.deleteMany({});
      await prisma.workoutCategory.deleteMany({});
      await prisma.user.deleteMany({});
    } catch (err) {
      console.log("Delete failed, proceeding:", err.message);
    }

    // Seed Categories
    const catStrength = await prisma.workoutCategory.create({
      data: {
        name: 'Strength Training',
        exercises: {
          create: [
            { name: 'Bench Press' },
            { name: 'Squat' },
            { name: 'Deadlift' },
            { name: 'Overhead Press' },
          ],
        },
      },
    });

    const catCardio = await prisma.workoutCategory.create({
      data: {
        name: 'Cardio Workout',
        exercises: {
          create: [
            { name: 'Treadmill Running' },
            { name: 'Stationary Cycling' },
            { name: 'Rowing Machine' },
            { name: 'Jump Rope' },
          ],
        },
      },
    });

    const catFlexibility = await prisma.workoutCategory.create({
      data: {
        name: 'Flexibility & Core',
        exercises: {
          create: [
            { name: 'Vinyasa Yoga' },
            { name: 'Abdominal Plank' },
            { name: 'Hamstring Stretch' },
            { name: 'Pilates Core Work' },
          ],
        },
      },
    });

    // Seed Users
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash("AdminPassword123", salt);
    const userPassword = await bcrypt.hash("UserPassword123", salt);

    const admin = await prisma.user.create({
      data: {
        name: 'GymPulse Admin',
        email: 'admin@gympulse.com',
        password: adminPassword,
        role: 'ADMIN',
        registrationNumber: 'GP-ADMIN',
        status: 'ACTIVE',
        lastLogin: new Date(Date.now() - 30 * 60 * 1000)
      },
    });

    const user1 = await prisma.user.create({
      data: {
        name: 'John Doe',
        email: 'john@example.com',
        password: userPassword,
        role: 'USER',
        registrationNumber: 'GP-1001',
        status: 'ACTIVE',
        lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000)
      },
    });

    const user2 = await prisma.user.create({
      data: {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: userPassword,
        role: 'USER',
        registrationNumber: 'GP-1002',
        status: 'ACTIVE',
        lastLogin: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
      },
    });

    const user3 = await prisma.user.create({
      data: {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: userPassword,
        role: 'USER',
        registrationNumber: 'GP-1003',
        status: 'DISABLED',
        lastLogin: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
      },
    });

    const user4 = await prisma.user.create({
      data: {
        name: 'Alice Brown',
        email: 'alice@example.com',
        password: userPassword,
        role: 'USER',
        registrationNumber: 'GP-1004',
        status: 'ACTIVE',
        lastLogin: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000)
      },
    });

    // Helper times
    const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);
    const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

    // John Doe Logs
    await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Bench Press, Squat', date: hoursAgo(4) } });
    await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Treadmill Running', date: daysAgo(2) } });
    await prisma.workoutLog.create({ data: { userId: user1.id, status: 'SKIPPED', details: 'Vinyasa Yoga', date: daysAgo(4) } });
    await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Deadlift', date: daysAgo(8) } });
    await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Treadmill Running', date: daysAgo(12) } });
    await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Stationary Cycling', date: daysAgo(25) } });

    await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 500, date: hoursAgo(1) } });
    await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 1000, date: hoursAgo(5) } });
    await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 2000, date: daysAgo(1) } });
    await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 1500, date: daysAgo(3) } });
    await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 1800, date: daysAgo(5) } });

    await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Oatmeal with Banana', calories: 350, date: hoursAgo(6) } });
    await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Grilled Chicken Salad', calories: 550, date: hoursAgo(3) } });
    await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Whey Protein Shake', calories: 200, date: hoursAgo(1) } });
    await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Brown Rice & Salmon', calories: 650, date: daysAgo(1) } });

    // Jane Smith Logs
    await prisma.workoutLog.create({ data: { userId: user2.id, status: 'COMPLETED', details: 'Vinyasa Yoga', date: daysAgo(3) } });
    await prisma.workoutLog.create({ data: { userId: user2.id, status: 'SKIPPED', details: 'Stationary Cycling', date: daysAgo(5) } });
    await prisma.waterLog.create({ data: { userId: user2.id, amountMl: 2500, date: daysAgo(3) } });
    await prisma.foodLog.create({ data: { userId: user2.id, foodName: 'Avocado Toast', calories: 400, date: daysAgo(3) } });

    // Bob Johnson Logs
    await prisma.workoutLog.create({ data: { userId: user3.id, status: 'COMPLETED', details: 'Rowing Machine', date: daysAgo(10) } });
    await prisma.waterLog.create({ data: { userId: user3.id, amountMl: 1000, date: daysAgo(10) } });
    await prisma.foodLog.create({ data: { userId: user3.id, foodName: 'Pasta Carbonara', calories: 800, date: daysAgo(10) } });

    // Alice Brown Logs
    await prisma.workoutLog.create({ data: { userId: user4.id, status: 'SKIPPED', details: 'Bench Press', date: daysAgo(25) } });
    await prisma.waterLog.create({ data: { userId: user4.id, amountMl: 1500, date: daysAgo(25) } });

    return NextResponse.json({
      message: "Database seeded successfully. You can now log in with email: admin@gympulse.com and password: AdminPassword123, or user email: john@example.com and password: UserPassword123",
      seeded: true
    });
  } catch (error) {
    console.error("Database seeding error:", error);
    return NextResponse.json({ error: "Failed to seed database" }, { status: 500 });
  }
}
