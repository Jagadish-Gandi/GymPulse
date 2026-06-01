// In-memory mock database for GymPulse session.
// Preserves state during runtime and supports full CRUD on Workout Plans (folders) and Exercises.

let users = [
  {
    id: "60c72b2f9b1d8a001f8e1001",
    registrationNumber: "GP-1001",
    name: "John Doe",
    email: "john@example.com",
    role: "USER",
    status: "ACTIVE",
    createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString(),
    lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  }
];

import fs from "fs";
import path from "path";

const STORAGE_FILE = path.join(process.cwd(), "src/lib/workout_plans_db.json");

const loadPlansFromFile = () => {
  try {
    if (fs.existsSync(STORAGE_FILE)) {
      const data = fs.readFileSync(STORAGE_FILE, "utf8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Failed to read workout plans storage file:", err);
  }
  return [
    {
      id: "plan-1",
      name: "Chest Plan",
      workouts: [
        {
          id: "w-1",
          name: "Flat Barbell Bench Press",
          description: "Lie flat on a bench, lower the barbell to mid-chest, then push it back up vertically until elbows lock.",
          usage: "Building chest thickness, upper-body pressing strength, and pushing power.",
          muscles: "Pectoralis Major, Front Deltoids, Triceps",
          image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=600&q=80"
        },
        {
          id: "w-2",
          name: "Incline Dumbbell Press",
          description: "Set bench to 30-45 degrees, press dumbbells upwards from shoulders until arms lock out, squeeze chest.",
          usage: "Targeting upper chest fibers and front shoulder stability.",
          muscles: "Upper Pectoralis, Anterior Deltoids, Triceps",
          image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=600&q=80"
        }
      ]
    },
    {
      id: "plan-2",
      name: "Shoulders + Abs",
      workouts: [
        {
          id: "w-3",
          name: "Dumbbell Lateral Raise",
          description: "Raise dumbbells to sides with slight arm bend until parallel to ground. Lower with control.",
          usage: "Developing lateral deltoid definition and V-taper proportions.",
          muscles: "Lateral Deltoids (Side Shoulders)",
          image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=600&q=80"
        }
      ]
    }
  ];
};

const savePlansToFile = (plans) => {
  try {
    const dir = path.dirname(STORAGE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(plans, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to write workout plans storage file:", err);
  }
};

let workoutPlans = loadPlansFromFile();

// Generate rich fallback data relative to current date to keep reports populated
const generateMockData = () => {
  const water = [];
  const food = [];
  const workouts = [];
  const userId = "60c72b2f9b1d8a001f8e1001";
  
  const foodItems = [
    { name: "Oatmeal with Almonds", calories: 350 },
    { name: "Grilled Chicken & Quinoa", calories: 650 },
    { name: "Whey Protein & Banana", calories: 280 },
    { name: "Salmon with Asparagus", calories: 580 },
    { name: "Greek Yogurt & Berries", calories: 180 },
    { name: "Avocado Toast with Egg", calories: 420 },
    { name: "Beef Stir Fry with Rice", calories: 720 },
    { name: "Peanut Butter Rice Cakes", calories: 220 }
  ];

  const workoutDetails = [
    "Bench Press & Incline Press (Chest)",
    "Squat & Leg Press (Legs)",
    "Deadlift & Pull-ups (Back)",
    "Overhead Press & Lateral Raise (Shoulders)",
    "Bicep Curls & Tricep Pushdowns (Arms)",
    "Abdominal Planks & Crunches (Core)",
    "HIIT Treadmill Run (Cardio)",
    "Stationary Bike Sprint (Cardio)"
  ];

  // Loop over last 30 days
  for (let i = 29; i >= 0; i--) {
    const logDate = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const dayOfWeek = logDate.getDay(); // 0: Sunday, 6: Saturday
    
    // Water logs: 2-3 logs per day, ranging from 1500 to 3200 ml total per day
    const waterDailyTotal = 1500 + Math.floor(Math.random() * 1700); // 1500 - 3200
    // split into 2-3 logs
    water.push({
      id: `wat-seed-${i}-1`,
      userId,
      amountMl: Math.floor(waterDailyTotal / 2),
      date: new Date(logDate.getTime() - 4 * 60 * 60 * 1000).toISOString()
    });
    water.push({
      id: `wat-seed-${i}-2`,
      userId,
      amountMl: Math.ceil(waterDailyTotal / 2),
      date: new Date(logDate.getTime() - 1 * 60 * 60 * 1000).toISOString()
    });

    // Food logs: 3-4 meals per day
    const mealCount = 3 + (i % 2); // 3 or 4 meals
    for (let m = 0; m < mealCount; m++) {
      const itemIdx = (i * 3 + m) % foodItems.length;
      const foodItem = foodItems[itemIdx];
      food.push({
        id: `foo-seed-${i}-${m}`,
        userId,
        foodName: foodItem.name,
        calories: foodItem.calories + (Math.floor(Math.random() * 11) - 5) * 10, // add a bit of randomness (-50 to +50)
        date: new Date(logDate.getTime() - (8 - m * 2) * 60 * 60 * 1000).toISOString()
      });
    }

    // Workout logs: 5 days active, 2 days rest per week
    // e.g., Rest on Wednesday (3) and Sunday (0)
    if (dayOfWeek === 3 || dayOfWeek === 0) {
      workouts.push({
        id: `wlog-seed-${i}`,
        userId,
        status: "REST",
        details: "Rest Day",
        date: new Date(logDate.getTime() - 2 * 60 * 60 * 1000).toISOString()
      });
    } else {
      // Completed or Skipped
      const isCompleted = Math.random() > 0.15; // 85% completion rate
      const workoutName = workoutDetails[(i) % workoutDetails.length];
      workouts.push({
        id: `wlog-seed-${i}`,
        userId,
        status: isCompleted ? "COMPLETED" : "SKIPPED",
        details: workoutName,
        date: new Date(logDate.getTime() - 2 * 60 * 60 * 1000).toISOString()
      });
    }
  }

  return { water, food, workouts };
};

const seeds = generateMockData();
let waterLogs = seeds.water;
let foodLogs = seeds.food;
let workoutLogs = seeds.workouts;

export const mockDb = {
  getUsers: () => users,
  
  // Workout Plans CRUD
  getPlans: () => loadPlansFromFile(),
  addPlan: (name) => {
    const plans = loadPlansFromFile();
    const newPlan = {
      id: `plan-${Date.now()}`,
      name,
      workouts: []
    };
    plans.push(newPlan);
    savePlansToFile(plans);
    return newPlan;
  },
  updatePlanName: (id, name) => {
    const plans = loadPlansFromFile();
    const plan = plans.find(p => p.id === id);
    if (plan) {
      plan.name = name;
      savePlansToFile(plans);
    }
    return plan;
  },
  deletePlan: (id) => {
    let plans = loadPlansFromFile();
    plans = plans.filter(p => p.id !== id);
    savePlansToFile(plans);
    return true;
  },

  // Workouts CRUD inside a Plan
  addWorkoutToPlan: (planId, workout) => {
    const plans = loadPlansFromFile();
    const plan = plans.find(p => p.id === planId);
    if (!plan) return null;
    const newWorkout = {
      id: `w-${Date.now()}-${Math.random()}`,
      ...workout
    };
    plan.workouts.push(newWorkout);
    savePlansToFile(plans);
    return newWorkout;
  },
  updateWorkoutInPlan: (planId, workoutId, updatedWorkout) => {
    const plans = loadPlansFromFile();
    const plan = plans.find(p => p.id === planId);
    if (!plan) return null;
    const workoutIdx = plan.workouts.findIndex(w => w.id === workoutId);
    if (workoutIdx === -1) return null;
    
    plan.workouts[workoutIdx] = {
      ...plan.workouts[workoutIdx],
      ...updatedWorkout
    };
    savePlansToFile(plans);
    return plan.workouts[workoutIdx];
  },
  deleteWorkoutFromPlan: (planId, workoutId) => {
    const plans = loadPlansFromFile();
    const plan = plans.find(p => p.id === planId);
    if (!plan) return false;
    plan.workouts = plan.workouts.filter(w => w.id !== workoutId);
    savePlansToFile(plans);
    return true;
  },

  // Logs APIs
  getWaterLogs: (userId) => waterLogs.filter(l => l.userId === userId),
  addWaterLog: (log) => {
    const newLog = { id: `wat-${Date.now()}`, ...log };
    waterLogs.push(newLog);
    return newLog;
  },
  
  getFoodLogs: (userId) => foodLogs.filter(l => l.userId === userId),
  addFoodLog: (log) => {
    const newLog = { id: `foo-${Date.now()}`, ...log };
    foodLogs.push(newLog);
    return newLog;
  },

  getWorkoutLogs: (userId) => workoutLogs.filter(l => l.userId === userId),
  addWorkoutLog: (log) => {
    const newLog = { id: `wlog-${Date.now()}-${Math.random()}`, ...log };
    workoutLogs.push(newLog);
    return newLog;
  }
};
