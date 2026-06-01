"use client";

import React, { useEffect, useState } from "react";

export default function UserFood() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [foodName, setFoodName] = useState("");
  const [calories, setCalories] = useState("");

  const fetchLogs = async () => {
    try {
      const res = await fetch("/api/user/logs/food");
      if (!res.ok) throw new Error("Failed to load calorie history");
      setLogs(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleLogFood = async (e) => {
    e.preventDefault();
    setError("");

    const kcal = parseInt(calories);

    if (!foodName.trim()) {
      setError("Please enter a description for the food consumed.");
      return;
    }

    if (isNaN(kcal) || kcal <= 0) {
      setError("Please enter a valid positive calorie count.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/user/logs/food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ foodName, calories: kcal })
      });

      if (!res.ok) throw new Error("Failed to log food entry");

      setFoodName("");
      setCalories("");
      fetchLogs(); // Reload logs
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading food tracker...
      </div>
    );
  }

  // Calculate today's total calories
  const todayStr = new Date().toDateString();
  const totalCaloriesToday = logs
    .filter(log => new Date(log.date).toDateString() === todayStr)
    .reduce((sum, item) => sum + item.calories, 0);

  const goalCalories = 2000;
  const progressPercent = Math.min((totalCaloriesToday / goalCalories) * 100, 100);

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Food & Calorie Tracker</h1>
          <p className="page-subtitle">Manage your energy intake to keep your nutrition aligned with your goals.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="tracker-container">
        {/* Left Side: Logger & Progress */}
        <div className="tracker-card">
          <h3 className="tracker-title">🍎 Nutrition Logs</h3>

          {/* Daily Progress */}
          <div style={{ padding: "16px 0", marginBottom: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "14px" }}>
              <span>Daily Calorie Budget</span>
              <strong>{totalCaloriesToday} kcal / {goalCalories} kcal ({progressPercent.toFixed(0)}%)</strong>
            </div>
            
            <div style={{ width: "100%", height: "16px", backgroundColor: "#1f2937", borderRadius: "8px", overflow: "hidden", border: "1px solid #374151" }}>
              <div style={{
                width: `${progressPercent}%`,
                height: "100%",
                background: "linear-gradient(90deg, #ef4444, #f59e0b)",
                borderRadius: "8px",
                transition: "width 0.4s ease-out",
                boxShadow: "0 0 10px rgba(239, 68, 68, 0.5)"
              }}></div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleLogFood} style={{ borderTop: "1px solid #374151", paddingTop: "24px" }}>
            <h4 style={{ fontSize: "14px", fontWeight: "700", marginBottom: "16px" }}>Add New Food Item</h4>
            
            <div className="form-group">
              <label className="form-label">Food Name / Description</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Grilled Chicken Breast, Oatmeal"
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Calories (kcal)</label>
              <input
                type="number"
                className="form-input"
                placeholder="e.g. 450"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                disabled={submitting}
                required
              />
            </div>

            <button type="submit" className="btn-submit" disabled={submitting}>
              {submitting ? "Logging Food..." : "Add Food Log"}
            </button>
          </form>
        </div>

        {/* Right Side: Log History */}
        <div className="tracker-card">
          <h3 className="tracker-title">📋 Meal History Today / Past Days</h3>
          {logs.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "14px" }}>No meals logged yet. Fuel your body and record your intake!</p>
          ) : (
            <div className="log-list" style={{ maxHeight: "350px" }}>
              {logs.map((log) => (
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
  );
}
