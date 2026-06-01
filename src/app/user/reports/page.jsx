"use client";

import React, { useEffect, useState } from "react";

export default function UserReports() {
  const [workouts, setWorkouts] = useState([]);
  const [water, setWater] = useState([]);
  const [food, setFood] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Timeframe state: "week" (7 days) or "month" (30 days)
  const [timeframe, setTimeframe] = useState("week");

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
        setError("Failed to fetch reports historical data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Generating fitness reports...
      </div>
    );
  }

  // Determine loop length based on timeframe selection
  const daysCount = timeframe === "week" ? 7 : 30;
  const dailyData = [];

  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateString = d.toDateString();

    const dailyWorkouts = workouts.filter(w => new Date(w.date).toDateString() === dateString);
    const dailyWater = water.filter(w => new Date(w.date).toDateString() === dateString);
    const dailyFood = food.filter(f => new Date(f.date).toDateString() === dateString);

    const completed = dailyWorkouts.filter(w => w.status === "COMPLETED").length;
    const skipped = dailyWorkouts.filter(w => w.status === "SKIPPED").length;
    const rest = dailyWorkouts.filter(w => w.status === "REST").length;
    
    const waterVol = dailyWater.reduce((sum, item) => sum + item.amountMl, 0);
    const foodKcal = dailyFood.reduce((sum, item) => sum + item.calories, 0);

    const dateLabel = timeframe === "week"
      ? d.toLocaleDateString("en-US", { weekday: "short" })
      : `${d.getDate()}/${d.getMonth() + 1}`;

    dailyData.push({
      date: dateLabel,
      formattedDate: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      completed,
      skipped,
      rest,
      waterVol,
      foodKcal,
      workoutsList: dailyWorkouts,
      waterList: dailyWater,
      foodList: dailyFood,
      rawDate: d
    });
  }

  // Cumulative calculations for the selected timeframe
  const timeframeCompleted = dailyData.reduce((sum, d) => sum + d.completed, 0);
  const timeframeSkipped = dailyData.reduce((sum, d) => sum + d.skipped, 0);
  const timeframeRest = dailyData.reduce((sum, d) => sum + d.rest, 0);
  const timeframeWater = dailyData.reduce((sum, d) => sum + d.waterVol, 0);
  const timeframeFood = dailyData.reduce((sum, d) => sum + d.foodKcal, 0);

  const avgWater = Math.round(timeframeWater / daysCount);
  const avgKcal = Math.round(timeframeFood / daysCount);

  // Lifetime counts (global stats)
  const totalCompleted = workouts.filter(w => w.status === "COMPLETED").length;
  const totalSkipped = workouts.filter(w => w.status === "SKIPPED").length;
  const totalRest = workouts.filter(w => w.status === "REST").length;
  const totalWaterIntake = water.reduce((sum, item) => sum + item.amountMl, 0);
  const totalMealLogs = food.length;

  // Chart scaling calculations
  const maxWater = Math.max(...dailyData.map(d => d.waterVol), 2000);
  const maxKcal = Math.max(...dailyData.map(d => d.foodKcal), 2000);

  const width = 500;
  const height = 200;
  const paddingLeft = 45;
  const paddingRight = 15;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // SVG Line coordinates for Calorie Trend
  const caloriePoints = dailyData.map((d, index) => {
    const x = paddingLeft + (index * (chartWidth / (dailyData.length - 1 || 1)));
    const y = paddingTop + chartHeight - (d.foodKcal / maxKcal * chartHeight);
    return { x, y, val: d.foodKcal, label: d.date };
  });
  const caloriePath = caloriePoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  // AI Coach Insights Calculation
  const allTimeframeWorkouts = dailyData.flatMap(d => d.workoutsList);
  const completedCount = allTimeframeWorkouts.filter(w => w.status === "COMPLETED").length;
  const skippedCount = allTimeframeWorkouts.filter(w => w.status === "SKIPPED").length;

  const allTimeframeFood = dailyData.flatMap(d => d.foodList);
  let maxCalorieFood = null;
  if (allTimeframeFood.length > 0) {
    maxCalorieFood = [...allTimeframeFood].sort((a, b) => b.calories - a.calories)[0];
  }

  const getCoachInsights = () => {
    const insights = [];
    
    // Workout consistency insights
    if (completedCount === 0 && skippedCount === 0) {
      insights.push({
        type: "workout",
        title: "Workout consistency",
        message: "No workouts logged for this period. Try scheduling your first session in 'Today's Routine'!",
        status: "info"
      });
    } else {
      const rate = Math.round((completedCount / (completedCount + skippedCount || 1)) * 100);
      if (rate >= 80) {
        insights.push({
          type: "workout",
          title: "Workout Consistency",
          message: `🔥 Outstanding consistency! You've completed ${rate}% of your workouts. Your muscles are adapting and growing. Keep it up!`,
          status: "success"
        });
      } else if (rate >= 50) {
        insights.push({
          type: "workout",
          title: "Workout Consistency",
          message: `⚡ Good progress, you completed ${rate}% of your workouts. Focus on reducing skipped days by planning your workouts ahead.`,
          status: "warning"
        });
      } else {
        insights.push({
          type: "workout",
          title: "Workout Consistency",
          message: `⚠️ Low workout completion rate (${rate}%). It is important to stay regular. Try focusing on shorter, more manageable sessions to rebuild habit loops.`,
          status: "danger"
        });
      }
    }

    // Hydration insights
    const avgWaterLit = (avgWater / 1000).toFixed(2);
    if (avgWater >= 3000) {
      insights.push({
        type: "water",
        title: "Hydration Intake",
        message: `💧 Peak hydration! Your average of ${avgWaterLit}L per day is perfect. High water intake improves protein synthesis, joint lubrication, and cognitive focus.`,
        status: "success"
      });
    } else if (avgWater >= 2000) {
      insights.push({
        type: "water",
        title: "Hydration Intake",
        message: `💧 Healthy water consumption! Your average of ${avgWaterLit}L meets the baseline targets. Keep drinking regularly, especially during workouts.`,
        status: "success"
      });
    } else {
      insights.push({
        type: "water",
        title: "Hydration Intake",
        message: `⚠️ Dehydration warning! Averaging only ${avgWaterLit}L per day is below the recommended 2.0L minimum. Set reminders to drink water at regular intervals to maintain metabolic health.`,
        status: "warning"
      });
    }

    // Nutrition insights
    if (avgKcal > 0) {
      const topFoodText = maxCalorieFood 
        ? ` Your highest-calorie meal was "${maxCalorieFood.foodName}" containing ${maxCalorieFood.calories} kcal.` 
        : "";
      
      if (avgKcal > 2600) {
        insights.push({
          type: "food",
          title: "Nutrition & Diet",
          message: `🍎 Caloric surplus profile. Averaging ${avgKcal} kcal/day is great if you are in a muscle-building bulking phase.${topFoodText} Monitor protein and macros to minimize excess fat gain.`,
          status: "info"
        });
      } else if (avgKcal >= 1800) {
        insights.push({
          type: "food",
          title: "Nutrition & Diet",
          message: `🍎 Lean maintenance profile. Averaging ${avgKcal} kcal/day is optimal for body recomposition and steady energy levels.${topFoodText}`,
          status: "success"
        });
      } else {
        insights.push({
          type: "food",
          title: "Nutrition & Diet",
          message: `⚠️ Caloric deficit profile. Averaging ${avgKcal} kcal/day. Ensure you are getting enough micronutrients and high-quality protein to protect muscle mass during weight loss.${topFoodText}`,
          status: "warning"
        });
      }
    } else {
      insights.push({
        type: "food",
        title: "Nutrition & Diet",
        message: "🍎 No meal logs found. Logging your daily meals helps track protein and energy balances to hit your body composition goals.",
        status: "info"
      });
    }

    return insights;
  };

  const reversedDailyData = [...dailyData].reverse();

  return (
    <div>
      <header className="page-header" style={{ marginBottom: "20px" }}>
        <div>
          <h1 className="page-title">Personal Reports</h1>
          <p className="page-subtitle">Historical visualization of your water intake, workout execution, and meals.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      {/* Timeframe selector dropdown */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: "28px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", backgroundColor: "var(--bg-secondary)", padding: "8px 16px", borderRadius: "10px", border: "1px solid var(--border-color)" }}>
          <span style={{ fontSize: "13px", color: "var(--text-secondary)", fontWeight: "600" }}>Time Period:</span>
          <select
            className="select-filter"
            style={{ width: "160px", padding: "6px 12px", border: "1px solid var(--border-color)", borderRadius: "6px" }}
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
          >
            <option value="week">📅 Last 7 Days (Week)</option>
            <option value="month">📅 Last 30 Days (Month)</option>
          </select>
        </div>
      </div>

      {/* Lifetime/Global stats grid */}
      <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px" }}>Cumulative Fitness Stats</h2>
      <section className="metrics-grid" style={{ marginBottom: "32px" }}>
        <div className="metric-card success">
          <span className="metric-title">Completed Workouts</span>
          <span className="metric-value">{totalCompleted}</span>
          <span className="metric-footer">Lifetime logged</span>
        </div>
        <div className="metric-card danger">
          <span className="metric-title">Skipped Workouts</span>
          <span className="metric-value">{totalSkipped}</span>
          <span className="metric-footer">Keep this number low!</span>
        </div>
        <div className="metric-card warning">
          <span className="metric-title">Rest Days Logged</span>
          <span className="metric-value">{totalRest}</span>
          <span className="metric-footer">Lifetime rest sessions</span>
        </div>
        <div className="metric-card info">
          <span className="metric-title">Total Hydration</span>
          <span className="metric-value">{(totalWaterIntake / 1000).toFixed(1)} L</span>
          <span className="metric-footer">Lifetime logged water</span>
        </div>
      </section>

      {/* Timeframe analysis report summary card */}
      <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px" }}>
        {timeframe === "week" ? "Weekly" : "Monthly"} Report Analysis
      </h2>
      <div className="tracker-card" style={{ marginBottom: "32px", border: "1px solid #374151" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "24px" }}>
          <div>
            <h4 style={{ fontSize: "12px", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "8px", fontWeight: "600" }}>🏋️ Workout Summary</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Completed:</span>
                <strong style={{ color: "var(--success)" }}>{timeframeCompleted} workouts</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Skipped:</span>
                <strong style={{ color: "var(--danger)" }}>{timeframeSkipped} workouts</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Rest Days:</span>
                <strong style={{ color: "var(--warning)" }}>{timeframeRest} days</strong>
              </div>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: "12px", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "8px", fontWeight: "600" }}>💧 Water Volume consumed</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Total Intake:</span>
                <strong style={{ color: "var(--info)" }}>{(timeframeWater / 1000).toFixed(2)} L</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Daily Avg:</span>
                <strong style={{ color: "var(--info)" }}>{(avgWater / 1000).toFixed(2)} L/day</strong>
              </div>
            </div>
          </div>
          <div>
            <h4 style={{ fontSize: "12px", color: "var(--text-secondary)", textTransform: "uppercase", marginBottom: "8px", fontWeight: "600" }}>🍎 Nutritional Intake</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Total Calories:</span>
                <strong style={{ color: "var(--danger)" }}>{timeframeFood.toLocaleString()} kcal</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px" }}>
                <span style={{ color: "var(--text-secondary)" }}>Daily Avg:</span>
                <strong style={{ color: "var(--danger)" }}>{avgKcal} kcal/day</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Charts Trend lines */}
      <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px" }}>
        {timeframe === "week" ? "7-Day" : "30-Day"} Progress Trend Charts
      </h2>
      <div className="charts-grid" style={{ marginBottom: "32px" }}>
        {/* Water Intake Bar Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Water Volume Consumed (ml)</h3>
          </div>
          <svg viewBox={`0 0 ${width} ${height}`} className="svg-chart">
            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = paddingTop + chartHeight - (ratio * chartHeight);
              const label = Math.round(ratio * maxWater);
              return (
                <g key={i}>
                  <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} className="svg-grid-line" />
                  <text x={paddingLeft - 8} y={y + 4} textAnchor="end" className="svg-text">{label}</text>
                </g>
              );
            })}

            {/* Bars */}
            {dailyData.map((d, index) => {
              const secWidth = chartWidth / dailyData.length;
              const barW = Math.max(secWidth * 0.5, 2.5);
              const barX = paddingLeft + (index * secWidth) + (secWidth - barW) / 2;
              const barH = (d.waterVol / maxWater) * chartHeight;
              const barY = paddingTop + chartHeight - barH;

              const showLabel = timeframe === "week" ? true : (index % 5 === 0);
              const showVal = timeframe === "week" ? (d.waterVol > 0) : (index % 5 === 0 && d.waterVol > 0);

              return (
                <g key={index}>
                  <rect
                    x={barX}
                    y={barY}
                    width={barW}
                    height={barH}
                    fill="var(--info)"
                    rx="1.5"
                    className="svg-bar"
                  />
                  {showVal && (
                    <text x={barX + barW / 2} y={barY - 6} textAnchor="middle" className="svg-text" style={{ fill: "var(--info)", fontWeight: "600", fontSize: timeframe === "week" ? "10px" : "9px" }}>
                      {d.waterVol}
                    </text>
                  )}
                  {showLabel && (
                    <text x={paddingLeft + (index * secWidth) + (secWidth / 2)} y={height - 10} textAnchor="middle" className="svg-text">
                      {d.date}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Calories Line Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Calorie Logs (kcal)</h3>
          </div>
          <svg viewBox={`0 0 ${width} ${height}`} className="svg-chart">
            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
              const y = paddingTop + chartHeight - (ratio * chartHeight);
              const label = Math.round(ratio * maxKcal);
              return (
                <g key={i}>
                  <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} className="svg-grid-line" />
                  <text x={paddingLeft - 8} y={y + 4} textAnchor="end" className="svg-text">{label}</text>
                </g>
              );
            })}

            {/* Line Path */}
            <path d={caloriePath} className="svg-line" style={{ stroke: "var(--danger)" }} />

            {/* Dots */}
            {caloriePoints.map((p, i) => {
              const showLabel = timeframe === "week" ? true : (i % 5 === 0);
              const showVal = timeframe === "week" ? (p.val > 0) : (i % 5 === 0 && p.val > 0);

              return (
                <g key={i}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={timeframe === "week" ? "5" : "3.5"}
                    fill="var(--danger)"
                    stroke="var(--bg-primary)"
                    strokeWidth="1.5"
                  />
                  {showVal && (
                    <text x={p.x} y={p.y - 10} textAnchor="middle" className="svg-text" style={{ fill: "#f87171", fontWeight: "bold", fontSize: timeframe === "week" ? "10px" : "9px" }}>
                      {p.val}
                    </text>
                  )}
                  {showLabel && (
                    <text x={p.x} y={height - 10} textAnchor="middle" className="svg-text">{p.label}</text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Smart Analysis and Insights */}
      <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
        <span>🧠</span> AI Coach Analysis & Insights
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "20px", marginBottom: "32px" }}>
        {getCoachInsights().map((insight, index) => {
          let badgeColor = "var(--text-primary)";
          let bgColor = "var(--bg-secondary)";
          let borderCol = "var(--border-color)";

          if (insight.status === "success") {
            badgeColor = "var(--success)";
            bgColor = "var(--success-glow)";
            borderCol = "rgba(16, 185, 129, 0.3)";
          } else if (insight.status === "warning") {
            badgeColor = "var(--warning)";
            bgColor = "rgba(245, 158, 11, 0.05)";
            borderCol = "rgba(245, 158, 11, 0.3)";
          } else if (insight.status === "danger") {
            badgeColor = "var(--danger)";
            bgColor = "var(--danger-glow)";
            borderCol = "rgba(239, 68, 68, 0.3)";
          } else if (insight.status === "info") {
            badgeColor = "var(--info)";
            bgColor = "rgba(6, 182, 212, 0.05)";
            borderCol = "rgba(6, 182, 212, 0.3)";
          }

          return (
            <div 
              key={index} 
              className="tracker-card" 
              style={{ 
                backgroundColor: bgColor, 
                border: `1px solid ${borderCol}`,
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                padding: "16px",
                borderRadius: "10px"
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: "13px", fontWeight: "700", color: badgeColor, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  {insight.title}
                </span>
                <span style={{ fontSize: "14px" }}>
                  {insight.type === "workout" ? "🏋️" : insight.type === "water" ? "💧" : "🍎"}
                </span>
              </div>
              <p style={{ fontSize: "13.5px", lineHeight: "1.5", color: "var(--text-primary)" }}>
                {insight.message}
              </p>
            </div>
          );
        })}
      </div>

      {/* Day-by-Day Activity Diary */}
      <h2 style={{ fontSize: "18px", fontWeight: "700", marginBottom: "16px", display: "flex", alignItems: "center", gap: "8px" }}>
        <span>📅</span> Day-by-Day Activity Diary
      </h2>
      
      <div className="tracker-card" style={{ padding: "20px", marginBottom: "32px", border: "1px solid var(--border-color)" }}>
        <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginBottom: "20px" }}>
          Detailed daily breakdown of your workouts, hydration, and nutritional intake for the selected timeframe.
        </p>
        
        <div style={{ 
          maxHeight: "550px", 
          overflowY: "auto", 
          display: "flex", 
          flexDirection: "column", 
          gap: "16px",
          paddingRight: "8px"
        }}>
          {reversedDailyData.map((day, index) => {
            // Determine border color/status class based on workouts
            let borderLeftColor = "var(--border-color)";
            let dayStatusLabel = "Rest Day";
            let statusClass = "warning"; // default rest

            const dayWorkouts = day.workoutsList;
            const completedCount = dayWorkouts.filter(w => w.status === "COMPLETED").length;
            const skippedCount = dayWorkouts.filter(w => w.status === "SKIPPED").length;
            const restCount = dayWorkouts.filter(w => w.status === "REST").length;

            if (completedCount > 0) {
              borderLeftColor = "var(--success)";
              dayStatusLabel = "Active Training";
              statusClass = "success";
            } else if (skippedCount > 0) {
              borderLeftColor = "var(--danger)";
              dayStatusLabel = "Skipped Session";
              statusClass = "danger";
            } else if (restCount > 0) {
              borderLeftColor = "var(--warning)";
              dayStatusLabel = "Rest Day (Logged)";
              statusClass = "warning";
            } else {
              borderLeftColor = "var(--text-muted)";
              dayStatusLabel = "Rest Day";
              statusClass = "muted";
            }

            const waterLit = (day.waterVol / 1000).toFixed(2);
            // Water target color coding
            let waterColor = "var(--text-secondary)";
            let waterBadge = "";
            if (day.waterVol >= 3000) {
              waterColor = "var(--info)";
              waterBadge = "💧 3L+ Met";
            } else if (day.waterVol >= 2000) {
              waterColor = "var(--success)";
              waterBadge = "💧 2L+ Met";
            } else if (day.waterVol > 0) {
              waterColor = "var(--warning)";
              waterBadge = "💧 Under 2L";
            } else {
              waterColor = "var(--text-muted)";
              waterBadge = "No logs";
            }

            return (
              <div 
                key={index} 
                style={{ 
                  backgroundColor: "var(--bg-primary)", 
                  borderLeft: `4px solid ${borderLeftColor}`,
                  borderRadius: "8px", 
                  padding: "16px", 
                  borderTop: "1px solid var(--border-color)",
                  borderRight: "1px solid var(--border-color)",
                  borderBottom: "1px solid var(--border-color)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px"
                }}
              >
                {/* Day Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.05)", paddingBottom: "8px" }}>
                  <h4 style={{ fontSize: "15px", fontWeight: "600", color: "var(--text-primary)" }}>
                    {day.formattedDate}
                  </h4>
                  <span style={{ 
                    fontSize: "11px", 
                    fontWeight: "600", 
                    textTransform: "uppercase",
                    backgroundColor: `var(--${statusClass}-glow, rgba(156, 163, 175, 0.1))`,
                    color: statusClass === "muted" ? "var(--text-secondary)" : `var(--${statusClass})`,
                    padding: "4px 8px",
                    borderRadius: "20px",
                    border: `1px solid ${statusClass === "muted" ? "var(--border-color)" : `var(--${statusClass})`}`
                  }}>
                    {dayStatusLabel}
                  </span>
                </div>

                {/* Day Metrics Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
                  
                  {/* Workout Info */}
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>
                      🏋️ Workouts Status
                    </span>
                    {dayWorkouts.length > 0 ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        {dayWorkouts.map((w, wIdx) => (
                          <div key={wIdx} style={{ fontSize: "13px", display: "flex", alignItems: "baseline", gap: "6px" }}>
                            <span style={{ 
                              width: "6px", 
                              height: "6px", 
                              borderRadius: "50%", 
                              backgroundColor: w.status === "COMPLETED" ? "var(--success)" : w.status === "SKIPPED" ? "var(--danger)" : "var(--warning)",
                              display: "inline-block" 
                            }}></span>
                            <span style={{ color: "var(--text-primary)" }}>
                              <strong style={{ color: w.status === "COMPLETED" ? "var(--success)" : w.status === "SKIPPED" ? "var(--danger)" : "var(--warning)" }}>{w.status}:</strong> {w.details || "Workout Session"}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span style={{ fontSize: "13px", color: "var(--text-muted)", fontStyle: "italic" }}>
                        Rest Day (No activity logged)
                      </span>
                    )}
                  </div>

                  {/* Water Info */}
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>
                      💧 Water Consume
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "16px", fontWeight: "700", color: waterColor }}>
                        {waterLit} Liters
                      </span>
                      {waterBadge && (
                        <span style={{ 
                          fontSize: "10px", 
                          color: waterColor, 
                          backgroundColor: "rgba(255,255,255,0.03)", 
                          padding: "2px 6px", 
                          borderRadius: "4px",
                          border: `1px solid rgba(255,255,255,0.05)`
                        }}>
                          {waterBadge}
                        </span>
                      )}
                    </div>
                    {day.waterList.length > 0 && (
                      <span style={{ fontSize: "11px", color: "var(--text-muted)", display: "block", marginTop: "2px" }}>
                        Logs: {day.waterList.map(w => `${w.amountMl}ml`).join(", ")}
                      </span>
                    )}
                  </div>

                  {/* Food Info */}
                  <div>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)", textTransform: "uppercase", display: "block", marginBottom: "4px" }}>
                      🍎 Nutritions Intake
                    </span>
                    <span style={{ fontSize: "15px", fontWeight: "700", color: day.foodKcal > 0 ? "var(--text-primary)" : "var(--text-muted)", display: "block" }}>
                      {day.foodKcal > 0 ? `${day.foodKcal.toLocaleString()} kcal` : "No meals logged"}
                    </span>
                    {day.foodList.length > 0 ? (
                      <div style={{ 
                        fontSize: "12px", 
                        color: "var(--text-secondary)", 
                        overflow: "hidden", 
                        textOverflow: "ellipsis", 
                        whiteSpace: "nowrap",
                        marginTop: "2px"
                      }} title={day.foodList.map(f => `${f.foodName} (${f.calories} kcal)`).join(", ")}>
                        {day.foodList.map(f => f.foodName).join(", ")}
                      </div>
                    ) : null}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
