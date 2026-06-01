"use client";

import React, { useState } from "react";

export default function AdminSettings() {
  const [systemName, setSystemName] = useState("GymPulse Core");
  const [maintenance, setMaintenance] = useState(false);
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [success, setSuccess] = useState("");
  const [seeding, setSeeding] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSuccess("Settings saved successfully!");
    setTimeout(() => setSuccess(""), 3000);
  };

  const handleClearData = async () => {
    if (!confirm("Are you sure you want to delete all workout, food, and water logs from the system? Registered user accounts will remain, but all fitness history will be wiped.")) {
      return;
    }
    setSeeding(true);
    try {
      // Direct call to database clear endpoint or similar
      const res = await fetch("/api/admin/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force: true }) // seeding resets and clears, which clears logs and recreates defaults
      });
      if (res.ok) {
        setSuccess("Database cleared and default admin / mock data reset successfully!");
        setTimeout(() => setSuccess(""), 4000);
      } else {
        throw new Error("Failed to reset database");
      }
    } catch (e) {
      alert(e.message);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">Admin Settings</h1>
          <p className="page-subtitle">Configure system parameters, registration constraints, and data controls.</p>
        </div>
      </header>

      {success && <div className="alert success">{success}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}>
        {/* Left Side: Settings Form */}
        <div className="chart-card">
          <h3 className="chart-title" style={{ marginBottom: "20px" }}>General Configuration</h3>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Application Display Name</label>
              <input
                type="text"
                className="form-input"
                value={systemName}
                onChange={(e) => setSystemName(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "24px" }}>
              <input
                type="checkbox"
                id="regToggle"
                style={{ width: "20px", height: "20px", cursor: "pointer" }}
                checked={allowRegistration}
                onChange={(e) => setAllowRegistration(e.target.checked)}
              />
              <label htmlFor="regToggle" style={{ fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>
                Allow New User Registrations
              </label>
            </div>

            <div className="form-group" style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "16px" }}>
              <input
                type="checkbox"
                id="maintenanceToggle"
                style={{ width: "20px", height: "20px", cursor: "pointer" }}
                checked={maintenance}
                onChange={(e) => setMaintenance(e.target.checked)}
              />
              <label htmlFor="maintenanceToggle" style={{ fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>
                Enable Under Maintenance Mode
              </label>
            </div>

            <button type="submit" className="btn-submit" style={{ marginTop: "24px", maxWidth: "200px" }}>
              Save Settings
            </button>
          </form>
        </div>

        {/* Right Side: Operations Control */}
        <div className="chart-card" style={{ border: "1px solid rgba(239, 68, 68, 0.3)" }}>
          <h3 className="chart-title" style={{ color: "#ef4444", marginBottom: "16px" }}>Dangerous Operations</h3>
          <p style={{ fontSize: "13px", color: "#9ca3af", lineHeight: "1.5", marginBottom: "24px" }}>
            These actions affect global data storage. Please exercise caution when triggering these endpoints on a production server.
          </p>

          <button
            className="btn-logout"
            style={{ width: "100%", padding: "12px", color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.5)" }}
            onClick={handleClearData}
            disabled={seeding}
          >
            🧹 Reset & Clear Database
          </button>
        </div>
      </div>
    </div>
  );
}
