"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

function TodayRoutineContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryPlanId = searchParams.get("planId");

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Today's Session Tracker
  const [todayPlanId, setTodayPlanId] = useState("REST");
  const [todayStatuses, setTodayStatuses] = useState({});
  const [submittingToday, setSubmittingToday] = useState(false);
  const [viewingWorkout, setViewingWorkout] = useState(null);

  const fetchPlans = useCallback(async () => {
    try {
      const res = await fetch(`/api/user/plans?t=${Date.now()}`, {
        headers: {
          "Cache-Control": "no-cache",
          "Pragma": "no-cache"
        }
      });
      if (res.ok) {
        const data = await res.json();
        setPlans(data);
        
        // Handle pre-selected plan from query params
        if (queryPlanId && data.some(p => p.id === queryPlanId)) {
          setTodayPlanId(queryPlanId);
        }
      }
    } catch (err) {
      setError("Failed to fetch workout plans.");
    } finally {
      setLoading(false);
    }
  }, [queryPlanId]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const handleToggleExerciseStatus = (exerciseId, status) => {
    setTodayStatuses(prev => ({
      ...prev,
      [exerciseId]: status
    }));
  };

  const handleFinishTodaySession = async (e) => {
    e.preventDefault();
    setSubmittingToday(true);
    setError("");
    setSuccessMsg("");

    try {
      if (todayPlanId === "REST") {
        const res = await fetch("/api/user/logs/workouts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "REST",
            details: "Rest Day",
            date: new Date().toISOString()
          })
        });

        if (!res.ok) throw new Error("Failed to log rest day.");
        setSuccessMsg("Today was logged as a Rest Day! 😴");
      } else {
        const selectedPlan = plans.find(p => p.id === todayPlanId);
        if (!selectedPlan) {
          throw new Error("Selected workout plan not found.");
        }
        if (selectedPlan.workouts.length === 0) {
          throw new Error(`The folder "${selectedPlan.name}" is empty. Please add workouts first!`);
        }

        const logPromises = selectedPlan.workouts.map(w => {
          const status = todayStatuses[w.id] || "SKIPPED";
          return fetch("/api/user/logs/workouts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              status,
              details: w.name,
              date: new Date().toISOString()
            })
          });
        });

        const responses = await Promise.all(logPromises);
        const failed = responses.filter(r => !r.ok);
        if (failed.length > 0) {
          throw new Error("Failed to log one or more exercises in today's session.");
        }

        setSuccessMsg(`Today's session "${selectedPlan.name}" successfully logged for analysis! 🎉`);
      }

      // Reset
      setTodayPlanId("REST");
      setTodayStatuses({});
      // Clear query params
      router.push("/user/today");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingToday(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading Today's Routine...
      </div>
    );
  }

  const activePlan = plans.find(p => p.id === todayPlanId);

  return (
    <div>
      <header className="page-header" style={{ marginBottom: "28px" }}>
        <div>
          <h1 className="page-title">📅 Today's Routine Player</h1>
          <p className="page-subtitle">Track your session exercises, log completions, or register a rest day for health analysis.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {successMsg && <div className="alert success">{successMsg}</div>}

      <div className="tracker-card" style={{ border: "1px solid rgba(99, 102, 241, 0.2)", position: "relative" }}>
        <h3 className="tracker-title" style={{ fontSize: "18px", color: "var(--primary)", borderBottom: "1px solid var(--border-color)", paddingBottom: "12px", marginBottom: "16px" }}>
          Active Session Tracker
        </h3>
        
        <form onSubmit={handleFinishTodaySession} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
            <label className="form-label" style={{ margin: 0, fontWeight: "700" }}>Choose Today's Plan:</label>
            <select
              className="select-filter"
              style={{ flexGrow: 1, minWidth: "220px", height: "42px", padding: "8px 16px" }}
              value={todayPlanId}
              onChange={(e) => {
                setTodayPlanId(e.target.value);
                setTodayStatuses({});
              }}
            >
              <option value="REST">Rest Day (No Workouts) / Reset</option>
              {plans.map(p => (
                <option key={p.id} value={p.id}>📂 {p.name} ({p.workouts.length} Exercises)</option>
              ))}
            </select>

            {todayPlanId !== "REST" && (
              <button
                type="button"
                className="btn-logout"
                style={{ width: "auto", padding: "0 16px", height: "42px", color: "var(--text-secondary)" }}
                onClick={() => {
                  setTodayPlanId("REST");
                  setTodayStatuses({});
                  router.push("/user/today");
                }}
              >
                Reset to Rest Day 🔄
              </button>
            )}
          </div>

          {/* Active Workouts List */}
          {todayPlanId !== "REST" && activePlan && (
            <div style={{
              backgroundColor: "rgba(255, 255, 255, 0.01)",
              border: "1px solid var(--border-color)",
              borderRadius: "12px",
              padding: "20px"
            }}>
              <h4 style={{ fontSize: "16px", fontWeight: "700", marginBottom: "16px", color: "#fff", borderBottom: "1px solid var(--border-color)", paddingBottom: "8px" }}>
                Routine: {activePlan.name}
              </h4>

              {activePlan.workouts.length === 0 ? (
                <p style={{ color: "var(--danger)", fontSize: "13px", textAlign: "center", padding: "20px 0" }}>
                  ⚠️ This folder has no exercises. Go to the Workouts page to add exercises to this plan folder first!
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {activePlan.workouts.map((w) => {
                    const status = todayStatuses[w.id] || "SKIPPED";
                    return (
                      <div
                        key={w.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "16px",
                          backgroundColor: "var(--bg-primary)",
                          border: "1px solid var(--border-color)",
                          borderRadius: "8px"
                        }}
                      >
                        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                          <img src={w.image} alt={w.name} style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "6px" }} />
                          <div>
                            <span style={{ fontWeight: "700", color: "#fff", fontSize: "15px", display: "block" }}>{w.name}</span>
                            <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>{w.muscles}</span>
                          </div>
                        </div>

                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            className="btn-action primary"
                            style={{
                              margin: 0,
                              padding: "8px 16px",
                              fontWeight: "600"
                            }}
                            onClick={() => setViewingWorkout(w)}
                          >
                            👁️ View
                          </button>
                          <button
                            type="button"
                            className="btn-action"
                            style={{
                              margin: 0,
                              padding: "8px 16px",
                              backgroundColor: status === "COMPLETED" ? "rgba(16, 185, 129, 0.2)" : "transparent",
                              borderColor: status === "COMPLETED" ? "var(--success)" : "var(--border-color)",
                              color: status === "COMPLETED" ? "var(--success)" : "var(--text-secondary)",
                              fontWeight: "600"
                            }}
                            onClick={() => handleToggleExerciseStatus(w.id, "COMPLETED")}
                          >
                            🟢 Completed
                          </button>
                          <button
                            type="button"
                            className="btn-action"
                            style={{
                              margin: 0,
                              padding: "8px 16px",
                              backgroundColor: status === "SKIPPED" ? "rgba(239, 68, 68, 0.2)" : "transparent",
                              borderColor: status === "SKIPPED" ? "var(--danger)" : "var(--border-color)",
                              color: status === "SKIPPED" ? "var(--danger)" : "var(--text-secondary)",
                              fontWeight: "600"
                            }}
                            onClick={() => handleToggleExerciseStatus(w.id, "SKIPPED")}
                          >
                            🔴 Skipped
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Rest Day Message */}
          {todayPlanId === "REST" && (
            <div style={{
              backgroundColor: "rgba(245, 158, 11, 0.05)",
              border: "1px dashed var(--warning)",
              borderRadius: "12px",
              padding: "24px",
              textAlign: "center"
            }}>
              <span style={{ fontSize: "36px" }}>😴</span>
              <h4 style={{ fontSize: "16px", fontWeight: "700", color: "var(--warning)", marginTop: "12px", marginBottom: "8px" }}>
                Rest Day Scheduled
              </h4>
              <p style={{ fontSize: "13px", color: "var(--text-secondary)", maxWidth: "480px", margin: "0 auto", lineHeight: "1.6" }}>
                Resting is key to repairing muscles, restoring energy levels, and avoiding physical burnout. Click the button below to record today as a Rest Day in your progress analysis.
              </p>
            </div>
          )}

          <button
            type="submit"
            className="btn-submit"
            style={{
              background: todayPlanId === "REST" ? "linear-gradient(135deg, var(--warning), #d97706)" : "linear-gradient(135deg, var(--primary), var(--primary-hover))",
              boxShadow: todayPlanId === "REST" ? "0 4px 12px rgba(245, 158, 11, 0.2)" : "0 4px 12px var(--primary-glow)",
              fontSize: "15px",
              fontWeight: "700",
              height: "48px"
            }}
            disabled={submittingToday}
          >
            {submittingToday
              ? "Logging Session..."
              : todayPlanId === "REST"
                ? "😴 Log Rest Day"
                : "💾 Finish Today's Session"
            }
          </button>
        </form>
      </div>

      {/* Premium Modal Detail View (Focused Workout Inspector) */}
      {viewingWorkout && (
        <div className="modal-backdrop" onClick={() => setViewingWorkout(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: "20px", fontWeight: "800", color: "#10b981", display: "flex", alignItems: "center", gap: "8px" }}>
                <span>👁️</span> Workout Inspector
              </h3>
              <button className="modal-close-btn" onClick={() => setViewingWorkout(null)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: "flex", flexDirection: "column", gap: "24px", width: "100%" }}>
                <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", alignItems: "flex-start" }}>
                  <img
                    src={viewingWorkout.image}
                    alt={viewingWorkout.name}
                    style={{
                      width: "200px",
                      height: "200px",
                      objectFit: "cover",
                      borderRadius: "12px",
                      border: "2px solid var(--border-color)",
                      backgroundColor: "var(--bg-primary)"
                    }}
                  />
                  <div style={{ flex: "1", minWidth: "240px" }}>
                    <h2 style={{ fontSize: "22px", fontWeight: "800", color: "#fff", marginBottom: "8px" }}>
                      {viewingWorkout.name}
                    </h2>
                    
                    <div style={{ marginBottom: "12px" }}>
                      <span className="badge user" style={{ fontSize: "10px", padding: "4px 8px" }}>
                        Muscle: {viewingWorkout.muscles || "N/A"}
                      </span>
                    </div>

                    <div style={{ backgroundColor: "rgba(99, 102, 241, 0.05)", padding: "12px", borderRadius: "8px", borderLeft: "3px solid var(--primary)", fontSize: "13px", lineHeight: "1.5" }}>
                      <strong style={{ color: "#818cf8", display: "block", marginBottom: "2px" }}>⚡ Uses & Primary Benefits:</strong>
                      <span style={{ color: "#f3f4f6" }}>{viewingWorkout.usage || "No usage details provided."}</span>
                    </div>
                  </div>
                </div>

                <div style={{ backgroundColor: "rgba(255, 255, 255, 0.02)", padding: "16px", borderRadius: "8px", border: "1px solid var(--border-color)", fontSize: "13px", lineHeight: "1.6" }}>
                  <strong style={{ color: "var(--text-secondary)", display: "block", marginBottom: "6px" }}>📝 Form & Execution Instructions:</strong>
                  <p style={{ color: "var(--text-secondary)", whiteSpace: "pre-wrap" }}>
                    {viewingWorkout.description || "No description provided."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TodayRoutine() {
  return (
    <Suspense fallback={
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading Page...
      </div>
    }>
      <TodayRoutineContent />
    </Suspense>
  );
}
