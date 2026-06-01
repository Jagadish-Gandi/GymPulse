"use client";

import React, { useEffect, useState, use, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function UserDetails({ params }) {
  const router = useRouter();
  const { id } = use(params);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUserDetails = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/users/${id}`);
      if (!res.ok) {
        if (res.status === 404) throw new Error("User not found");
        throw new Error("Failed to load user details");
      }
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchUserDetails();
  }, [fetchUserDetails]);

  const handleToggleStatus = async () => {
    if (!data?.user) return;
    setError("");
    setSuccess("");
    const newStatus = data.user.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
    
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      const resData = await res.json();
      
      if (!res.ok) throw new Error(resData.error || "Failed to update account status");
      
      setSuccess(resData.message);
      fetchUserDetails(); // Refresh data
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading user details...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: "40px" }}>
        <div className="alert error">{error}</div>
        <Link href="/admin/users" className="btn-action primary">
          ⬅️ Back to User List
        </Link>
      </div>
    );
  }

  const { user, stats, recentLogs } = data;

  return (
    <div>
      <header className="page-header" style={{ marginBottom: "24px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
            <Link href="/admin/users" style={{ textDecoration: "none", color: "#6366f1", fontWeight: "600", fontSize: "14px" }}>
              ⬅️ Users List
            </Link>
            <span style={{ color: "#6b7280" }}>/</span>
            <span style={{ color: "#9ca3af", fontSize: "14px" }}>User Details</span>
          </div>
          <h1 className="page-title">{user.name}</h1>
          <p className="page-subtitle">Registration ID: {user.registrationNumber}</p>
        </div>
        <div>
          <button
            className={`btn-submit ${user.status === "ACTIVE" ? "danger" : "success"}`}
            style={{ width: "auto", background: user.status === "ACTIVE" ? "#ef4444" : "#10b981" }}
            onClick={handleToggleStatus}
          >
            {user.status === "ACTIVE" ? "🚫 Disable Account" : "✅ Enable Account"}
          </button>
        </div>
      </header>

      {success && <div className="alert success">{success}</div>}

      <div className="detail-grid">
        {/* Left Column: Profile Summary */}
        <section className="profile-card">
          <div className="profile-avatar-large">
            {user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)}
          </div>
          <h2 className="profile-name">{user.name}</h2>
          <p className="profile-email">{user.email}</p>
          
          <span className={`badge ${user.status.toLowerCase()}`} style={{ fontSize: "12px", padding: "6px 12px" }}>
            {user.status}
          </span>

          <div className="profile-meta-list">
            <div className="meta-item">
              <span className="meta-label">Registration ID:</span>
              <span className="meta-value" style={{ fontFamily: "monospace" }}>{user.registrationNumber}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Account Role:</span>
              <span className="meta-value">{user.role}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Join Date:</span>
              <span className="meta-value">{new Date(user.createdAt).toLocaleDateString("en-US", { dateStyle: "long" })}</span>
            </div>
            <div className="meta-item">
              <span className="meta-label">Last Login:</span>
              <span className="meta-value">
                {user.lastLogin 
                  ? new Date(user.lastLogin).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
                  : "Never logged in"}
              </span>
            </div>
          </div>
        </section>

        {/* Right Column: Fitness Logs Totals & History */}
        <div>
          {/* Totals Grid */}
          <section className="metrics-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "24px" }}>
            <div className="metric-card success" style={{ padding: "16px" }}>
              <span className="metric-title" style={{ fontSize: "11px" }}>Workouts Completed</span>
              <span className="metric-value" style={{ fontSize: "28px" }}>{stats.completedWorkouts}</span>
            </div>
            <div className="metric-card danger" style={{ padding: "16px" }}>
              <span className="metric-title" style={{ fontSize: "11px" }}>Workouts Skipped</span>
              <span className="metric-value" style={{ fontSize: "28px" }}>{stats.skippedWorkouts}</span>
            </div>
            <div className="metric-card warning" style={{ padding: "16px" }}>
              <span className="metric-title" style={{ fontSize: "11px" }}>Total Water Intake</span>
              <span className="metric-value" style={{ fontSize: "24px" }}>{(stats.totalWaterIntake / 1000).toFixed(1)} L</span>
            </div>
            <div className="metric-card info" style={{ padding: "16px" }}>
              <span className="metric-title" style={{ fontSize: "11px" }}>Foods Logged</span>
              <span className="metric-value" style={{ fontSize: "28px" }}>{stats.totalFoodsConsumed}</span>
            </div>
          </section>

          {/* Recent Workout Logs */}
          <div className="chart-card" style={{ marginBottom: "20px" }}>
            <h3 className="chart-title" style={{ marginBottom: "12px" }}>Recent Workout Activity</h3>
            {recentLogs.workouts.length === 0 ? (
              <p style={{ color: "#6b7280", fontSize: "13px" }}>No workouts logged yet.</p>
            ) : (
              <div className="log-list">
                {recentLogs.workouts.map((log) => (
                  <div key={log.id} className="log-item">
                    <div>
                      <span className="log-info-title">{log.details || "Workout Session"}</span>
                      <div className="log-info-date">{new Date(log.date).toLocaleString()}</div>
                    </div>
                    <span className={`badge ${log.status === "COMPLETED" ? "active" : "disabled"}`}>
                      {log.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Water and Food Logs (Split Row) */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div className="chart-card">
              <h3 className="chart-title" style={{ marginBottom: "12px" }}>Recent Water Entries</h3>
              {recentLogs.water.length === 0 ? (
                <p style={{ color: "#6b7280", fontSize: "13px" }}>No water logged yet.</p>
              ) : (
                <div className="log-list">
                  {recentLogs.water.map((log) => (
                    <div key={log.id} className="log-item">
                      <div>
                        <span className="log-info-title">Drank Water</span>
                        <div className="log-info-date">{new Date(log.date).toLocaleString()}</div>
                      </div>
                      <span className="log-amount">{log.amountMl} ml</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="chart-card">
              <h3 className="chart-title" style={{ marginBottom: "12px" }}>Recent Food Logs</h3>
              {recentLogs.food.length === 0 ? (
                <p style={{ color: "#6b7280", fontSize: "13px" }}>No foods logged yet.</p>
              ) : (
                <div className="log-list">
                  {recentLogs.food.map((log) => (
                    <div key={log.id} className="log-item">
                      <div>
                        <span className="log-info-title">{log.foodName}</span>
                        <div className="log-info-date">{new Date(log.date).toLocaleString()}</div>
                      </div>
                      <span className="log-amount success">+{log.calories} kcal</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
