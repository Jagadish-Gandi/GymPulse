"use client";

import React, { useEffect, useState } from "react";

export default function SystemAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/admin/stats");
      if (!res.ok) throw new Error("Failed to load statistics");
      const data = await res.json();
      setStats(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading System Analytics...
      </div>
    );
  }

  const { analytics } = stats || {};
  const trend = analytics?.trend || [];
  const categorySplit = analytics?.categorySplit || [];

  // Line Chart Parameters (Active Users)
  const maxActiveUsers = Math.max(...trend.map(t => t.activeUsers), 5);
  const width = 500;
  const height = 200;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const points = trend.map((t, index) => {
    const x = paddingLeft + (index * (chartWidth / (trend.length - 1 || 1)));
    const y = paddingTop + chartHeight - (t.activeUsers / maxActiveUsers * chartHeight);
    return { x, y, val: t.activeUsers, date: t.date };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  // Bar Chart Parameters (Completed vs Skipped Workouts)
  const maxWorkoutLogs = Math.max(...trend.map(t => Math.max(t.workoutsCompleted, t.workoutsSkipped)), 5);

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">System Analytics</h1>
          <p className="page-subtitle">Track trends in active membership, categories, and logs activity.</p>
        </div>
        <button className="btn-quick" onClick={fetchStats}>
          🔄 Refresh
        </button>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="charts-grid">
        {/* Chart 1: Active Users Trend (Line) */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">7-Day Active Users (DAU) Trend</h3>
          </div>
          
          <div style={{ position: "relative" }}>
            <svg viewBox={`0 0 ${width} ${height}`} className="svg-chart">
              {/* Y Axis Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = paddingTop + chartHeight - (ratio * chartHeight);
                const label = Math.round(ratio * maxActiveUsers);
                return (
                  <g key={i}>
                    <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} className="svg-grid-line" />
                    <text x={paddingLeft - 10} y={y + 4} textAnchor="end" className="svg-text">{label}</text>
                  </g>
                );
              })}

              {/* Line path */}
              {trend.length > 1 && (
                <path d={linePath} className="svg-line" />
              )}

              {/* Dots and Tooltips */}
              {points.map((p, i) => (
                <g key={i} className="chart-dot-group">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    fill="#6366f1"
                    stroke="#0a0e17"
                    strokeWidth="2"
                    style={{ cursor: "pointer" }}
                  />
                  <text x={p.x} y={p.y - 10} textAnchor="middle" className="svg-text" style={{ fill: "#fff", fontWeight: "bold" }}>
                    {p.val}
                  </text>
                  <text x={p.x} y={height - 10} textAnchor="middle" className="svg-text">{p.date}</text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Chart 2: Workouts Completed vs Skipped (Grouped Bar Chart) */}
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Workout Activities (Completed vs Skipped)</h3>
          </div>
          
          <div>
            <svg viewBox={`0 0 ${width} ${height}`} className="svg-chart">
              {/* Y Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = paddingTop + chartHeight - (ratio * chartHeight);
                const label = Math.round(ratio * maxWorkoutLogs);
                return (
                  <g key={i}>
                    <line x1={paddingLeft} y1={y} x2={width - paddingRight} y2={y} className="svg-grid-line" />
                    <text x={paddingLeft - 10} y={y + 4} textAnchor="end" className="svg-text">{label}</text>
                  </g>
                );
              })}

              {/* Bars */}
              {trend.map((t, index) => {
                const sectionWidth = chartWidth / trend.length;
                const sectionX = paddingLeft + (index * sectionWidth);
                
                // Completed Bar
                const compBarHeight = (t.workoutsCompleted / maxWorkoutLogs) * chartHeight;
                const compBarX = sectionX + (sectionWidth * 0.15);
                const compBarY = paddingTop + chartHeight - compBarHeight;

                // Skipped Bar
                const skipBarHeight = (t.workoutsSkipped / maxWorkoutLogs) * chartHeight;
                const skipBarX = sectionX + (sectionWidth * 0.5);
                const skipBarY = paddingTop + chartHeight - skipBarHeight;

                const barWidth = sectionWidth * 0.3;

                return (
                  <g key={index}>
                    {/* Completed Bar */}
                    <rect
                      x={compBarX}
                      y={compBarY}
                      width={barWidth}
                      height={compBarHeight}
                      className="svg-bar completed"
                      rx="2"
                    />
                    <text x={compBarX + barWidth/2} y={compBarY - 4} textAnchor="middle" className="svg-text" style={{ fill: "#34d399", fontSize: "8px" }}>
                      {t.workoutsCompleted}
                    </text>

                    {/* Skipped Bar */}
                    <rect
                      x={skipBarX}
                      y={skipBarY}
                      width={barWidth}
                      height={skipBarHeight}
                      className="svg-bar skipped"
                      rx="2"
                    />
                    <text x={skipBarX + barWidth/2} y={skipBarY - 4} textAnchor="middle" className="svg-text" style={{ fill: "#f87171", fontSize: "8px" }}>
                      {t.workoutsSkipped}
                    </text>

                    {/* X Label */}
                    <text x={sectionX + sectionWidth/2} y={height - 10} textAnchor="middle" className="svg-text">{t.date}</text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: "16px", marginTop: "8px", fontSize: "11px" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><span style={{ display: "inline-block", width: "12px", height: "12px", borderRadius: "2px", backgroundColor: "#10b981" }}></span> Completed</span>
            <span style={{ display: "flex", alignItems: "center", gap: "6px" }}><span style={{ display: "inline-block", width: "12px", height: "12px", borderRadius: "2px", backgroundColor: "#ef4444" }}></span> Skipped</span>
          </div>
        </div>
      </div>

      {/* Chart 3: Category Workouts Split */}
      <section className="chart-card">
        <h3 className="chart-title" style={{ marginBottom: "20px" }}>Workouts Seeded & Logged by Category</h3>
        
        {categorySplit.length === 0 ? (
          <p style={{ color: "#6b7280", fontSize: "14px" }}>No categories configured in the database yet.</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px" }}>
            {categorySplit.map((cat, i) => (
              <div key={i} style={{ padding: "16px", border: "1px solid #374151", borderRadius: "8px", backgroundColor: "#0a0e17" }}>
                <h4 style={{ fontWeight: "700", fontSize: "15px", color: "#fff", marginBottom: "8px" }}>{cat.name}</h4>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#9ca3af", marginBottom: "6px" }}>
                  <span>Seeded Exercises:</span>
                  <span style={{ color: "#fff", fontWeight: "600" }}>{cat.exercisesCount}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "#9ca3af", marginBottom: "12px" }}>
                  <span>Total Workouts Logged:</span>
                  <span style={{ color: "#6366f1", fontWeight: "600" }}>{cat.loggedWorkouts}</span>
                </div>
                
                {/* Progress Visual */}
                <div style={{ width: "100%", height: "8px", backgroundColor: "#1f2937", borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{
                    width: `${Math.min(cat.loggedWorkouts * 10, 100)}%`,
                    height: "100%",
                    backgroundColor: "#6366f1",
                    borderRadius: "4px",
                    boxShadow: "0 0 8px rgba(99, 102, 241, 0.6)"
                  }}></div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
