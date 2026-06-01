"use client";

import React, { useEffect, useState } from "react";

export default function UserWater() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const [customAmount, setCustomAmount] = useState("");

  const fetchLogs = async () => {
    try {
      const res = await fetch("/api/user/logs/water");
      if (!res.ok) throw new Error("Failed to load hydration history");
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

  const handleLogWater = async (amount) => {
    setError("");
    const parsedAmount = parseInt(amount);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setError("Please enter a valid positive water volume (ml).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/user/logs/water", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountMl: parsedAmount })
      });

      if (!res.ok) throw new Error("Failed to log water intake");

      setCustomAmount("");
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
        Loading water tracker...
      </div>
    );
  }

  // Calculate today's total hydration
  const todayStr = new Date().toDateString();
  const totalWaterToday = logs
    .filter(log => new Date(log.date).toDateString() === todayStr)
    .reduce((sum, item) => sum + item.amountMl, 0);

  const targetMl = 2500;
  const progressPercent = Math.min((totalWaterToday / targetMl) * 100, 100);

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Water Tracker</h1>
          <p className="page-subtitle">Track your hydration throughout the day to optimize recovery.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}

      <div className="tracker-container">
        {/* Left Card: Logger and Progress */}
        <div className="tracker-card">
          <h3 className="tracker-title">💧 Hydration Intake</h3>
          
          {/* Progress Circle/Bar */}
          <div style={{ padding: "16px 0", marginBottom: "24px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "14px" }}>
              <span>Daily Target Progress</span>
              <strong>{totalWaterToday} ml / {targetMl} ml ({progressPercent.toFixed(0)}%)</strong>
            </div>
            
            <div style={{ width: "100%", height: "16px", backgroundColor: "#1f2937", borderRadius: "8px", overflow: "hidden", border: "1px solid #374151" }}>
              <div style={{
                width: `${progressPercent}%`,
                height: "100%",
                background: "linear-gradient(90deg, #6366f1, #06b6d4)",
                borderRadius: "8px",
                transition: "width 0.4s ease-out",
                boxShadow: "0 0 10px rgba(6, 182, 212, 0.5)"
              }}></div>
            </div>
          </div>

          {/* Quick Log Buttons */}
          <h4 style={{ fontSize: "13px", fontWeight: "600", color: "#9ca3af", marginBottom: "8px" }}>Quick Log Volume</h4>
          <div className="tracker-quick-log">
            <button className="btn-quick" onClick={() => handleLogWater(250)} disabled={submitting}>+250 ml (Glass)</button>
            <button className="btn-quick" onClick={() => handleLogWater(500)} disabled={submitting}>+500 ml (Bottle)</button>
            <button className="btn-quick" onClick={() => handleLogWater(750)} disabled={submitting}>+750 ml (Shaker)</button>
            <button className="btn-quick" onClick={() => handleLogWater(1000)} disabled={submitting}>+1.0 L (Flask)</button>
          </div>

          {/* Manual Input */}
          <div style={{ marginTop: "24px", paddingTop: "24px", borderTop: "1px solid #374151" }}>
            <h4 style={{ fontSize: "13px", fontWeight: "600", color: "#9ca3af", marginBottom: "8px" }}>Custom Volume</h4>
            <div style={{ display: "flex", gap: "12px" }}>
              <input
                type="number"
                className="form-input"
                placeholder="Volume in ml (e.g. 350)"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                disabled={submitting}
              />
              <button
                onClick={() => handleLogWater(customAmount)}
                className="btn-submit"
                style={{ width: "120px", display: "flex", alignItems: "center", justifyContent: "center" }}
                disabled={submitting}
              >
                Log Intake
              </button>
            </div>
          </div>
        </div>

        {/* Right Card: Hydration History */}
        <div className="tracker-card">
          <h3 className="tracker-title">📋 Hydration Logs Today / Past Sessions</h3>
          {logs.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "14px" }}>No water logs. Stay hydrated and log your first glass!</p>
          ) : (
            <div className="log-list" style={{ maxHeight: "350px" }}>
              {logs.map((log) => (
                <div key={log.id} className="log-item">
                  <div>
                    <span className="log-info-title">Drank Water</span>
                    <div className="log-info-date">{new Date(log.date).toLocaleString()}</div>
                  </div>
                  <span className="log-amount">+{log.amountMl} ml</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
