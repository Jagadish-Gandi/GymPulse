"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function UserDashboard() {
  const { data: session } = useSession();
  
  const [workouts, setWorkouts] = useState([]);
  const [water, setWater] = useState([]);
  const [food, setFood] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [workoutsRes, waterRes, foodRes] = await Promise.all([
          fetch("/api/user/logs/workouts"),
          fetch("/api/user/logs/water"),
          fetch("/api/user/logs/food")
        ]);

        if (workoutsRes.ok) setWorkouts(await workoutsRes.json());
        if (waterRes.ok) setWater(await waterRes.json());
        if (foodRes.ok) setFood(await foodRes.json());
      } catch (err) {
        console.error("Failed to load dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading fitness dashboard...
      </div>
    );
  }

  // Filter today's items
  const todayStr = new Date().toDateString();

  const todayWorkouts = workouts.filter(w => new Date(w.date).toDateString() === todayStr);
  const todayWater = water.filter(w => new Date(w.date).toDateString() === todayStr);
  const todayFood = food.filter(f => new Date(f.date).toDateString() === todayStr);

  const completedToday = todayWorkouts.filter(w => w.status === "COMPLETED").length;
  const skippedToday = todayWorkouts.filter(w => w.status === "SKIPPED").length;
  
  const totalWaterToday = todayWater.reduce((sum, item) => sum + item.amountMl, 0);
  const totalCaloriesToday = todayFood.reduce((sum, item) => sum + item.calories, 0);

  // Variation, Skip & Rest calculations (All-time or past 30 days)
  const completedLogs = workouts.filter(w => w.status === "COMPLETED");
  const skippedLogs = workouts.filter(w => w.status === "SKIPPED");
  const restLogs = workouts.filter(w => w.status === "REST");
  const isRestDayToday = todayWorkouts.some(w => w.status === "REST");

  // Unique variation names
  const uniqueVariations = Array.from(new Set(completedLogs.filter(l => l.details !== "Rest Day").map(l => l.details)));
  
  // Skipped list details
  const uniqueSkips = Array.from(new Set(skippedLogs.map(l => l.details)));

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {session?.user?.name || "Athlete"}</h1>
          <p className="page-subtitle">Track your daily progress, variations, and calorie intakes.</p>
        </div>
      </header>

      {/* Daily Progress Counters */}
      <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px" }}>Today's Performance</h2>
      <section className="metrics-grid">
        <div className="metric-card success">
          <span className="metric-title">Workouts Completed</span>
          <span className="metric-value">{isRestDayToday ? "REST" : completedToday}</span>
          <span className="metric-footer">
            {isRestDayToday 
              ? "Today is a logged Rest Day 😴" 
              : `${skippedToday} workouts skipped today`}
          </span>
        </div>

        <div className="metric-card warning">
          <span className="metric-title">Hydration Intake</span>
          <span className="metric-value">{totalWaterToday} ml</span>
          <span className="metric-footer">Target: 2500 ml</span>
        </div>

        <div className="metric-card danger">
          <span className="metric-title">Calories Consumed</span>
          <span className="metric-value">{totalCaloriesToday} kcal</span>
          <span className="metric-footer">Goal: 2000 kcal</span>
        </div>
      </section>

      {/* Workout Analytics - Variations vs Skips */}
      <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px", marginTop: "32px" }}>Workout Variations & Skips Summary</h2>
      <section className="metrics-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", marginBottom: "32px" }}>
        <div className="metric-card info" style={{ backgroundColor: "#1e1b4b" }}>
          <span className="metric-title" style={{ color: "#c7d2fe" }}>Exercise Variations Done</span>
          <span className="metric-value" style={{ color: "#818cf8" }}>{uniqueVariations.length}</span>
          <span className="metric-footer" style={{ color: "#a5b4fc" }}>Unique exercises completed</span>
        </div>
        <div className="metric-card success" style={{ backgroundColor: "#064e3b" }}>
          <span className="metric-title" style={{ color: "#a7f3d0" }}>Completed Logs</span>
          <span className="metric-value" style={{ color: "#34d399" }}>{completedLogs.length}</span>
          <span className="metric-footer" style={{ color: "#6ee7b7" }}>Overall active entries</span>
        </div>
        <div className="metric-card danger" style={{ backgroundColor: "#7f1d1d" }}>
          <span className="metric-title" style={{ color: "#fca5a5" }}>Skipped Logs</span>
          <span className="metric-value" style={{ color: "#f87171" }}>{skippedLogs.length}</span>
          <span className="metric-footer" style={{ color: "#fca5a5" }}>Routine exercises skipped</span>
        </div>
        <div className="metric-card warning" style={{ backgroundColor: "#78350f" }}>
          <span className="metric-title" style={{ color: "#fde68a" }}>Rest Days Taken</span>
          <span className="metric-value" style={{ color: "#fbbf24" }}>{restLogs.length}</span>
          <span className="metric-footer" style={{ color: "#fde68a" }}>Recovery sessions logged</span>
        </div>
      </section>

      {/* Detailed Variations & Skips breakdowns */}
      <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "24px", marginBottom: "32px" }}>
        {/* Completed list */}
        <div className="chart-card">
          <h3 className="chart-title" style={{ color: "#34d399", marginBottom: "16px" }}>🏆 My Workout Variations ({uniqueVariations.length})</h3>
          {uniqueVariations.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "14px" }}>No variations completed yet. Set a customized routine and check off exercises!</p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {uniqueVariations.map((v, idx) => (
                <span key={idx} className="badge user" style={{
                  textTransform: "none",
                  fontSize: "12px",
                  padding: "6px 12px",
                  backgroundColor: "rgba(16, 185, 129, 0.1)",
                  color: "#34d399",
                  borderColor: "rgba(16, 185, 129, 0.3)"
                }}>
                  💪 {v}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Skipped list */}
        <div className="chart-card">
          <h3 className="chart-title" style={{ color: "#f87171", marginBottom: "16px" }}>⚠️ What I Am Skipping ({uniqueSkips.length})</h3>
          {uniqueSkips.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "14px" }}>Perfect execution! You have skipped 0 exercises so far.</p>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {uniqueSkips.map((v, idx) => (
                <span key={idx} className="badge disabled" style={{
                  textTransform: "none",
                  fontSize: "12px",
                  padding: "6px 12px",
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                  color: "#f87171",
                  borderColor: "rgba(239, 68, 68, 0.3)"
                }}>
                  ❌ {v}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Grid for Quick Actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "24px" }}>
        {/* Recent logs review */}
        <div className="chart-card">
          <h3 className="chart-title" style={{ marginBottom: "16px" }}>Recent Activity Stream</h3>
          {workouts.length === 0 && water.length === 0 && food.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "14px" }}>No activities recorded yet. Tap a tab in the sidebar to start logging!</p>
          ) : (
            <div className="log-list" style={{ maxHeight: "300px" }}>
              {workouts.slice(0, 3).map(w => (
                <div key={w.id} className="log-item">
                  <div>
                    <span className="log-info-title">🏋️ Workout: {w.details || "Session"}</span>
                    <div className="log-info-date">{new Date(w.date).toLocaleString()}</div>
                  </div>
                  <span className={`badge ${w.status === "COMPLETED" ? "active" : "disabled"}`}>{w.status}</span>
                </div>
              ))}
              {water.slice(0, 3).map(wa => (
                <div key={wa.id} className="log-item">
                  <div>
                    <span className="log-info-title">💧 Hydration log</span>
                    <div className="log-info-date">{new Date(wa.date).toLocaleString()}</div>
                  </div>
                  <span className="log-amount">+{wa.amountMl} ml</span>
                </div>
              ))}
              {food.slice(0, 3).map(f => (
                <div key={f.id} className="log-item">
                  <div>
                    <span className="log-info-title">🍎 Food: {f.foodName}</span>
                    <div className="log-info-date">{new Date(f.date).toLocaleString()}</div>
                  </div>
                  <span className="log-amount success">+{f.calories} kcal</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Shortcuts */}
        <div className="chart-card">
          <h3 className="chart-title" style={{ marginBottom: "20px" }}>Quick Fitness Tools</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <Link href="/user/workouts" className="btn-action primary" style={{ display: "block", textAlign: "center", padding: "12px" }}>
              🏋️ Go to Personalized Workouts
            </Link>
            <Link href="/user/water" className="btn-action warning" style={{ display: "block", textAlign: "center", padding: "12px", color: "#f59e0b", borderColor: "rgba(245,158,11,0.3)" }}>
              💧 Add Water Intake
            </Link>
            <Link href="/user/food" className="btn-action danger" style={{ display: "block", textAlign: "center", padding: "12px", color: "#ef4444", borderColor: "rgba(239,68,68,0.3)" }}>
              🍎 Log Meal Calories
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
