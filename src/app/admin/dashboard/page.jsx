"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [seeding, setSeeding] = useState(false);
  const [seedSuccess, setSeedSuccess] = useState("");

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

  const handleSeed = async () => {
    setSeeding(true);
    setSeedSuccess("");
    setError("");
    try {
      const res = await fetch("/api/admin/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to seed");
      
      setSeedSuccess(data.message);
      // Reload stats
      fetchStats();
    } catch (err) {
      setError(err.message);
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading Admin Dashboard...
      </div>
    );
  }

  const { summary, analytics } = stats || {};
  const isDbEmpty = !summary || summary.totalUsers <= 1; // Only Admin or 0 users

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Overview of system health, active users, and data summaries.</p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button className="btn-quick" onClick={fetchStats}>
            🔄 Refresh
          </button>
          <button className="btn-submit" style={{ width: "auto" }} onClick={handleSeed} disabled={seeding}>
            {seeding ? "Seeding..." : "⚡ Seed Mock Data"}
          </button>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {seedSuccess && <div className="alert success">{seedSuccess}</div>}

      {isDbEmpty && (
        <div className="seed-banner">
          <div>
            <strong>📦 Empty Database Detected:</strong> Seed sample active users and log histories to test system dashboards and analytics.
          </div>
          <button onClick={handleSeed} disabled={seeding}>
            {seeding ? "Running Seed..." : "Seed Database"}
          </button>
        </div>
      )}

      {/* Stats Counters Grid */}
      <section className="metrics-grid">
        <div className="metric-card info">
          <span className="metric-title">Total Users</span>
          <span className="metric-value">{summary?.totalUsers || 0}</span>
          <span className="metric-footer">Registered accounts</span>
        </div>
        <div className="metric-card success">
          <span className="metric-title">Active Users</span>
          <span className="metric-value">{summary?.activeUsers || 0}</span>
          <span className="metric-footer">Logged in / Active today</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Workout Categories</span>
          <span className="metric-value">{summary?.totalCategories || 0}</span>
          <span className="metric-footer">Strength, Cardio, etc.</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Total Exercises</span>
          <span className="metric-value">{summary?.totalExercises || 0}</span>
          <span className="metric-footer">Workout definitions</span>
        </div>
        <div className="metric-card">
          <span className="metric-title">Workout Logs</span>
          <span className="metric-value">{summary?.totalWorkoutLogs || 0}</span>
          <span className="metric-footer">Completed or skipped</span>
        </div>
        <div className="metric-card warning">
          <span className="metric-title">Water Logs</span>
          <span className="metric-value">{summary?.totalWaterLogs || 0}</span>
          <span className="metric-footer">Hydration entries</span>
        </div>
        <div className="metric-card danger">
          <span className="metric-title">Food Logs</span>
          <span className="metric-value">{summary?.totalFoodLogs || 0}</span>
          <span className="metric-footer">Calorie entries</span>
        </div>
      </section>

      {/* User Activity Dashboard */}
      <h2 style={{ fontSize: "20px", fontWeight: "700", marginBottom: "16px" }}>User Engagement</h2>
      <section className="metrics-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", marginBottom: "32px" }}>
        <div className="metric-card info" style={{ backgroundColor: "#1e1b4b" }}>
          <span className="metric-title" style={{ color: "#c7d2fe" }}>Daily Active Users (DAU)</span>
          <span className="metric-value" style={{ color: "#818cf8" }}>{analytics?.dau || 0}</span>
          <span className="metric-footer" style={{ color: "#a5b4fc" }}>Active in the last 24 hours</span>
        </div>
        <div className="metric-card success" style={{ backgroundColor: "#064e3b" }}>
          <span className="metric-title" style={{ color: "#a7f3d0" }}>Weekly Active Users (WAU)</span>
          <span className="metric-value" style={{ color: "#34d399" }}>{analytics?.wau || 0}</span>
          <span className="metric-footer" style={{ color: "#6ee7b7" }}>Active in the last 7 days</span>
        </div>
        <div className="metric-card warning" style={{ backgroundColor: "#78350f" }}>
          <span className="metric-title" style={{ color: "#fde68a" }}>Monthly Active Users (MAU)</span>
          <span className="metric-value" style={{ color: "#fbbf24" }}>{analytics?.mau || 0}</span>
          <span className="metric-footer" style={{ color: "#fcd34d" }}>Active in the last 30 days</span>
        </div>
      </section>

      {/* Quick Links / Actions */}
      <section className="chart-card">
        <h3 className="chart-title" style={{ marginBottom: "16px" }}>Quick Administration Access</h3>
        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <Link href="/admin/users" className="btn-action primary" style={{ padding: "12px 24px", fontSize: "14px" }}>
            👥 Manage User Accounts
          </Link>
          <Link href="/admin/analytics" className="btn-action" style={{ padding: "12px 24px", fontSize: "14px" }}>
            📈 View Engagement Trends
          </Link>
          <Link href="/admin/settings" className="btn-action" style={{ padding: "12px 24px", fontSize: "14px" }}>
            ⚙️ System Settings
          </Link>
        </div>
      </section>
    </div>
  );
}
