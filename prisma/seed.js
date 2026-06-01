const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Clearing database...');
  try {
    await prisma.waterLog.deleteMany({});
    await prisma.foodLog.deleteMany({});
    await prisma.workoutLog.deleteMany({});
    await prisma.exercise.deleteMany({});
    await prisma.workoutCategory.deleteMany({});
    await prisma.user.deleteMany({});
    console.log('Database cleared.');
  } catch (err) {
    console.log('Clear skipped or failed:', err.message);
  }

  console.log('Seeding categories and exercises...');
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

  console.log('Seeding users...');
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('AdminPassword123', salt);
  const userPassword = await bcrypt.hash('UserPassword123', salt);

  const admin = await prisma.user.create({
    data: {
      name: 'GymPulse Admin',
      email: 'admin@gympulse.com',
      password: adminPassword,
      role: 'ADMIN',
      registrationNumber: 'GP-ADMIN',
      status: 'ACTIVE',
      lastLogin: new Date(Date.now() - 30 * 60 * 1000), // 30 mins ago
    },
  });

  // User 1: High activity, active today (DAU, WAU, MAU)
  const user1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      password: userPassword,
      role: 'USER',
      registrationNumber: 'GP-1001',
      status: 'ACTIVE',
      lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    },
  });

  // User 2: Medium activity, active 3 days ago (WAU, MAU)
  const user2 = await prisma.user.create({
    data: {
      name: 'Jane Smith',
      email: 'jane@example.com',
      password: userPassword,
      role: 'USER',
      registrationNumber: 'GP-1002',
      status: 'ACTIVE',
      lastLogin: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    },
  });

  // User 3: Disabled user, active 10 days ago (MAU)
  const user3 = await prisma.user.create({
    data: {
      name: 'Bob Johnson',
      email: 'bob@example.com',
      password: userPassword,
      role: 'USER',
      registrationNumber: 'GP-1003',
      status: 'DISABLED',
      lastLogin: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
    },
  });

  // User 4: Low activity, active 25 days ago (MAU)
  const user4 = await prisma.user.create({
    data: {
      name: 'Alice Brown',
      email: 'alice@example.com',
      password: userPassword,
      role: 'USER',
      registrationNumber: 'GP-1004',
      status: 'ACTIVE',
      lastLogin: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), // 25 days ago
    },
  });

  console.log('Seeding workout, food, and water logs...');

  // Helper for generating dates
  const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);
  const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

  // John Doe Logs (GP-1001)
  // Workouts
  await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Bench Press, Squat', date: hoursAgo(4) } });
  await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Treadmill Running', date: daysAgo(2) } });
  await prisma.workoutLog.create({ data: { userId: user1.id, status: 'SKIPPED', details: 'Yoga', date: daysAgo(4) } });
  await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Deadlift', date: daysAgo(8) } });
  await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Running', date: daysAgo(12) } });
  await prisma.workoutLog.create({ data: { userId: user1.id, status: 'COMPLETED', details: 'Cycling', date: daysAgo(25) } });

  // Water logs
  await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 500, date: hoursAgo(1) } });
  await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 1000, date: hoursAgo(5) } });
  await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 2000, date: daysAgo(1) } });
  await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 1500, date: daysAgo(3) } });
  await prisma.waterLog.create({ data: { userId: user1.id, amountMl: 1800, date: daysAgo(5) } });

  // Food logs
  await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Oatmeal with Banana', calories: 350, date: hoursAgo(6) } });
  await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Grilled Chicken Salad', calories: 550, date: hoursAgo(3) } });
  await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Whey Protein Shake', calories: 200, date: hoursAgo(1) } });
  await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Brown Rice & Salmon', calories: 650, date: daysAgo(1) } });
  await prisma.foodLog.create({ data: { userId: user1.id, foodName: 'Greek Yogurt', calories: 150, date: daysAgo(2) } });

  // Jane Smith Logs (GP-1002)
  // Workouts
  await prisma.workoutLog.create({ data: { userId: user2.id, status: 'COMPLETED', details: 'Yoga stretching', date: daysAgo(3) } });
  await prisma.workoutLog.create({ data: { userId: user2.id, status: 'SKIPPED', details: 'Stationary Cycling', date: daysAgo(5) } });

  // Water logs
  await prisma.waterLog.create({ data: { userId: user2.id, amountMl: 2500, date: daysAgo(3) } });
  await prisma.waterLog.create({ data: { userId: user2.id, amountMl: 1200, date: daysAgo(4) } });

  // Food logs
  await prisma.foodLog.create({ data: { userId: user2.id, foodName: 'Avocado Toast', calories: 400, date: daysAgo(3) } });
  await prisma.foodLog.create({ data: { userId: user2.id, foodName: 'Mixed Berries Smoothie', calories: 250, date: daysAgo(3) } });

  // Bob Johnson Logs (GP-1003)
  await prisma.workoutLog.create({ data: { userId: user3.id, status: 'COMPLETED', details: 'Rowing Machine', date: daysAgo(10) } });
  await prisma.waterLog.create({ data: { userId: user3.id, amountMl: 1000, date: daysAgo(10) } });
  await prisma.foodLog.create({ data: { userId: user3.id, foodName: 'Pasta Carbonara', calories: 800, date: daysAgo(10) } });

  // Alice Brown Logs (GP-1004)
  await prisma.workoutLog.create({ data: { userId: user4.id, status: 'SKIPPED', details: 'Bench Press', date: daysAgo(25) } });
  await prisma.waterLog.create({ data: { userId: user4.id, amountMl: 1500, date: daysAgo(25) } });

  console.log('Seeding complete successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
