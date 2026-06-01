"use client";

import React, { useEffect, useState, useCallback } from "react";

export default function UserWorkouts() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Plan selection
  const [selectedPlanId, setSelectedPlanId] = useState("");
  const [activePlan, setActivePlan] = useState(null);

  // Form: Create Plan
  const [newPlanName, setNewPlanName] = useState("");
  const [creatingPlan, setCreatingPlan] = useState(false);

  // Inline Edit: Plan Name
  const [editingPlanId, setEditingPlanId] = useState("");
  const [editingPlanName, setEditingPlanName] = useState("");

  // Form: Add Workout
  const [workoutName, setWorkoutName] = useState("");
  const [workoutMuscles, setWorkoutMuscles] = useState("");
  const [workoutUsage, setWorkoutUsage] = useState("");
  const [workoutDesc, setWorkoutDesc] = useState("");
  const [workoutImageBase64, setWorkoutImageBase64] = useState("");
  const [addingWorkout, setAddingWorkout] = useState(false);

  // Form: Edit Workout (Modal/Inline state)
  const [editingWorkoutId, setEditingWorkoutId] = useState("");
  const [editWorkoutName, setEditWorkoutName] = useState("");
  const [editWorkoutMuscles, setEditWorkoutMuscles] = useState("");
  const [editWorkoutUsage, setEditWorkoutUsage] = useState("");
  const [editWorkoutDesc, setEditWorkoutDesc] = useState("");
  const [editWorkoutImageBase64, setEditWorkoutImageBase64] = useState("");
  const [updatingWorkout, setUpdatingWorkout] = useState(false);

  // CRUD Read: Detail View state for a single workout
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
        if (selectedPlanId) {
          const updated = data.find(p => p.id === selectedPlanId);
          if (updated) {
            setActivePlan(updated);
          } else {
            setActivePlan(null);
            setSelectedPlanId("");
          }
        }
      }
    } catch (err) {
      setError("Failed to fetch workout plans.");
    } finally {
      setLoading(false);
    }
  }, [selectedPlanId]);

  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  // Create Plan Folder
  const handleCreatePlan = async (e) => {
    e.preventDefault();
    if (!newPlanName.trim()) return;
    setCreatingPlan(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/user/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newPlanName })
      });

      if (!res.ok) throw new Error("Failed to create workout plan folder.");

      const newPlan = await res.json();
      setPlans([...plans, newPlan]);
      setSuccessMsg(`Folder "${newPlanName}" created successfully!`);
      setNewPlanName("");
      setSelectedPlanId(newPlan.id);
      setActivePlan(newPlan);
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingPlan(false);
    }
  };

  // Start Inline Editing Plan Name
  const startEditPlan = (p) => {
    setEditingPlanId(p.id);
    setEditingPlanName(p.name);
  };

  // Save Inline Edited Plan Name
  const handleSavePlanName = async (id) => {
    if (!editingPlanName.trim()) return;
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch(`/api/user/plans/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingPlanName })
      });

      if (!res.ok) throw new Error("Failed to rename plan folder.");

      const updated = await res.json();
      setEditingPlanId("");
      setSuccessMsg("Folder renamed successfully!");
      fetchPlans();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete Plan Folder
  const handleDeletePlan = async (id, name) => {
    if (!confirm(`Are you sure you want to delete the plan folder "${name}" and all of its workouts?`)) {
      return;
    }
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch(`/api/user/plans/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete plan folder.");

      setSuccessMsg("Folder deleted successfully!");
      if (selectedPlanId === id) {
        setSelectedPlanId("");
        setActivePlan(null);
      }
      fetchPlans();
    } catch (err) {
      setError(err.message);
    }
  };

  // File Upload Helper (Base64 conversion)
  const handleFileChange = (e, setBase64State) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 400;
        const MAX_HEIGHT = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        // Compress as image/jpeg at 0.75 quality (takes ~20-30KB)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
        setBase64State(dataUrl);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Add Custom Workout to Folder
  const handleAddWorkout = async (e) => {
    e.preventDefault();
    if (!activePlan) return;
    if (!workoutName.trim()) {
      setError("Workout Name is required.");
      return;
    }

    setAddingWorkout(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch(`/api/user/plans/${activePlan.id}/workouts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: workoutName.trim(),
          description: workoutDesc,
          usage: workoutUsage,
          muscles: workoutMuscles,
          image: workoutImageBase64 || "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500" // placeholder
        })
      });

      if (!res.ok) throw new Error("Failed to add workout exercise.");

      setSuccessMsg(`Workout "${workoutName}" added successfully!`);
      setWorkoutName("");
      setWorkoutMuscles("");
      setWorkoutUsage("");
      setWorkoutDesc("");
      setWorkoutImageBase64("");

      const fileInput = document.getElementById("workout-image-file");
      if (fileInput) fileInput.value = "";

      fetchPlans();
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingWorkout(false);
    }
  };

  // Load workout details into the edit state
  const startEditWorkout = (w) => {
    setEditingWorkoutId(w.id);
    setEditWorkoutName(w.name);
    setEditWorkoutMuscles(w.muscles);
    setEditWorkoutUsage(w.usage);
    setEditWorkoutDesc(w.description);
    setEditWorkoutImageBase64(w.image);
    setViewingWorkout(null); // Close detail view if editing
    setError("");
    setSuccessMsg("");
  };

  // Update workout exercise details
  const handleUpdateWorkout = async (e) => {
    e.preventDefault();
    if (!activePlan || !editingWorkoutId) return;

    setUpdatingWorkout(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch(`/api/user/plans/${activePlan.id}/workouts/${editingWorkoutId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editWorkoutName,
          description: editWorkoutDesc,
          usage: editWorkoutUsage,
          muscles: editWorkoutMuscles,
          image: editWorkoutImageBase64
        })
      });

      if (!res.ok) throw new Error("Failed to update workout exercise details.");

      setSuccessMsg(`Workout "${editWorkoutName}" updated successfully!`);
      setEditingWorkoutId("");
      fetchPlans();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingWorkout(false);
    }
  };

  // Delete workout from plan folder
  const handleDeleteWorkout = async (workoutId, name) => {
    if (!confirm(`Are you sure you want to delete "${name}" from this folder?`)) {
      return;
    }
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch(`/api/user/plans/${activePlan.id}/workouts/${workoutId}`, {
        method: "DELETE"
      });

      if (!res.ok) throw new Error("Failed to delete workout exercise.");

      setSuccessMsg("Workout deleted successfully!");
      if (viewingWorkout?.id === workoutId) {
        setViewingWorkout(null);
      }
      fetchPlans();
    } catch (err) {
      setError(err.message);
    }
  };

  const openPlanFolder = (plan) => {
    setSelectedPlanId(plan.id);
    setActivePlan(plan);
    setEditingWorkoutId("");
    setViewingWorkout(null);
    setError("");
    setSuccessMsg("");
  };

  const closePlanFolder = () => {
    setSelectedPlanId("");
    setActivePlan(null);
    setEditingWorkoutId("");
    setViewingWorkout(null);
    setError("");
    setSuccessMsg("");
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading Workout Plans...
      </div>
    );
  }

  return (
    <div>
      <header className="page-header" style={{ marginBottom: "28px" }}>
        <div>
          <h1 className="page-title">Personalized Workout Plans</h1>
          <p className="page-subtitle">Create folders, upload custom workouts, and view, edit, or delete items inside.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {successMsg && <div className="alert success">{successMsg}</div>}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "24px", alignItems: "start" }}>
        
        {/* Left Column: Plans (Folders) List & Creation */}
        <div className="tracker-card">
          <h3 className="tracker-title" style={{ marginBottom: "16px" }}>📁 Create Workout Folder</h3>
          <form onSubmit={handleCreatePlan} style={{ display: "flex", gap: "12px", marginBottom: "32px" }}>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Chest, Back, Shoulders..."
              value={newPlanName}
              onChange={(e) => setNewPlanName(e.target.value)}
              required
            />
            <button type="submit" className="btn-submit" style={{ width: "140px" }} disabled={creatingPlan}>
              {creatingPlan ? "Creating..." : "Create Folder"}
            </button>
          </form>

          <h3 className="tracker-title" style={{ marginBottom: "16px" }}>Available Folders ({plans.length})</h3>
          {plans.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "14px" }}>No workout plans created yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {plans.map((p) => {
                const isSelected = selectedPlanId === p.id;
                const isEditing = editingPlanId === p.id;
                return (
                  <div
                    key={p.id}
                    style={{
                      padding: "16px",
                      backgroundColor: isSelected ? "rgba(99, 102, 241, 0.05)" : "#111827",
                      border: `1px solid ${isSelected ? "#6366f1" : "#374151"}`,
                      borderRadius: "12px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px"
                    }}
                  >
                    <div className="folder-card-row">
                      <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                        <span style={{ fontSize: "28px" }}>📂</span>
                        {isEditing ? (
                          <input
                            type="text"
                            className="form-input"
                            style={{ padding: "4px 8px", fontSize: "14px", width: "160px" }}
                            value={editingPlanName}
                            onChange={(e) => setEditingPlanName(e.target.value)}
                          />
                        ) : (
                          <div>
                            <h4 style={{ fontWeight: "700", color: "#fff", fontSize: "15px" }}>{p.name}</h4>
                            <span style={{ fontSize: "12px", color: "#9ca3af" }}>{p.workouts.length} Workouts</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Action buttons */}
                      <div className="folder-card-actions">
                        {isEditing ? (
                          <>
                            <button className="btn-action primary" onClick={() => handleSavePlanName(p.id)} style={{ padding: "4px 8px" }}>Save</button>
                            <button className="btn-action" onClick={() => setEditingPlanId("")} style={{ padding: "4px 8px" }}>Cancel</button>
                          </>
                        ) : (
                          <>
                            <button className="btn-action primary" onClick={() => openPlanFolder(p)} style={{ padding: "4px 8px" }}>Open</button>
                            <button className="btn-action" onClick={() => startEditPlan(p)} style={{ padding: "4px 8px" }}>✏️ Edit</button>
                            <button className="btn-action danger" onClick={() => handleDeletePlan(p.id, p.name)} style={{ padding: "4px 8px" }}>🗑️ Delete</button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Workouts inside Selected Folder */}
        <div>
          {activePlan ? (
            <div className="tracker-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderBottom: "1px solid #374151", paddingBottom: "12px" }}>
                <div>
                  <h3 className="tracker-title" style={{ fontSize: "20px", color: "#6366f1" }}>📂 Folder Workouts: {activePlan.name}</h3>
                  <span style={{ fontSize: "13px", color: "#9ca3af" }}>Create, view details, edit, or delete workouts inside this folder.</span>
                </div>
                <button className="btn-logout" style={{ padding: "6px 12px", width: "auto" }} onClick={closePlanFolder}>
                  Close Folder ❌
                </button>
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

              {/* Add / Edit Workout Form */}
              {editingWorkoutId ? (
                /* Workout Editor Form */
                <div style={{ padding: "16px", border: "1px solid #6366f1", borderRadius: "10px", backgroundColor: "#0a0e17", marginBottom: "24px" }}>
                  <h4 style={{ fontSize: "15px", fontWeight: "700", color: "#6366f1", marginBottom: "12px" }}>✏️ Edit Workout: {editWorkoutName}</h4>
                  <form onSubmit={handleUpdateWorkout}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div className="form-group">
                        <label className="form-label">Workout Name</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editWorkoutName}
                          onChange={(e) => setEditWorkoutName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Target Muscles</label>
                        <input
                          type="text"
                          className="form-input"
                          value={editWorkoutMuscles}
                          onChange={(e) => setEditWorkoutMuscles(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Usage / Primary Benefits</label>
                      <input
                        type="text"
                        className="form-input"
                        value={editWorkoutUsage}
                        onChange={(e) => setEditWorkoutUsage(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Description / Form Instructions</label>
                      <textarea
                        className="form-input"
                        rows="2"
                        style={{ fontFamily: "inherit", resize: "none" }}
                        value={editWorkoutDesc}
                        onChange={(e) => setEditWorkoutDesc(e.target.value)}
                      />
                    </div>

                    <div className="form-group" style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                      <div style={{ flexGrow: 1 }}>
                        <label className="form-label">Change Image File</label>
                        <input
                          type="file"
                          accept="image/*"
                          className="form-input"
                          onChange={(e) => handleFileChange(e, setEditWorkoutImageBase64)}
                          style={{ padding: "6px" }}
                        />
                      </div>
                      {editWorkoutImageBase64 && (
                        <img
                          src={editWorkoutImageBase64}
                          alt="Edit Preview"
                          style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "4px", border: "1px solid #6366f1" }}
                        />
                      )}
                    </div>

                    <div style={{ display: "flex", gap: "12px", marginTop: "16px" }}>
                      <button type="submit" className="btn-submit" disabled={updatingWorkout}>
                        {updatingWorkout ? "Saving..." : "Save Changes"}
                      </button>
                      <button type="button" className="btn-logout" style={{ width: "120px" }} onClick={() => setEditingWorkoutId("")}>
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* Workout Creator Form */
                <div style={{ padding: "16px", border: "1px solid #374151", borderRadius: "10px", backgroundColor: "#0a0e17", marginBottom: "24px" }}>
                  <h4 style={{ fontSize: "15px", fontWeight: "700", color: "#10b981", marginBottom: "12px" }}>➕ Add Custom Workout Exercise</h4>
                  <form onSubmit={handleAddWorkout}>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                      <div className="form-group">
                        <label className="form-label">Workout Name</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Incline Dumbbell Press"
                          value={workoutName}
                          onChange={(e) => setWorkoutName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Target Muscles</label>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="e.g. Upper Chest, Delts"
                          value={workoutMuscles}
                          onChange={(e) => setWorkoutMuscles(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Uses / Primary Benefits</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Chest thickness, pressing size"
                        value={workoutUsage}
                        onChange={(e) => setWorkoutUsage(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Description / Instructions</label>
                      <textarea
                        className="form-input"
                        rows="2"
                        style={{ fontFamily: "inherit", resize: "none" }}
                        placeholder="Describe form or execution guide..."
                        value={workoutDesc}
                        onChange={(e) => setWorkoutDesc(e.target.value)}
                      />
                    </div>

                    <div className="form-group" style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                      <div style={{ flexGrow: 1 }}>
                        <label className="form-label">Upload Image File</label>
                        <input
                          type="file"
                          id="workout-image-file"
                          accept="image/*"
                          className="form-input"
                          onChange={(e) => handleFileChange(e, setWorkoutImageBase64)}
                          style={{ padding: "6px" }}
                        />
                      </div>
                      {workoutImageBase64 && (
                        <img
                          src={workoutImageBase64}
                          alt="Preview"
                          style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "4px", border: "1px solid #10b981" }}
                        />
                      )}
                    </div>

                    <button type="submit" className="btn-submit" style={{ backgroundColor: "#10b981" }} disabled={addingWorkout}>
                      {addingWorkout ? "Saving..." : "💾 Add Workout to Folder"}
                    </button>
                  </form>
                </div>
              )}

              {/* List of Workouts inside selection */}
              <h3 className="chart-title" style={{ marginBottom: "16px" }}>Exercises in Folder ({activePlan.workouts.length})</h3>
              
              {activePlan.workouts.length === 0 ? (
                <p style={{ color: "#6b7280", fontSize: "14px", padding: "16px 0", textAlign: "center" }}>
                  This folder is currently empty. Use the form above to add custom exercises!
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {activePlan.workouts.map((w) => (
                    <div
                      key={w.id}
                      className={`workout-exercise-card ${viewingWorkout?.id === w.id ? "active" : ""}`}
                    >
                      <img
                        src={w.image}
                        alt={w.name}
                      />
                      <div className="workout-exercise-details">
                        <div className="workout-exercise-header">
                          <h4 style={{ fontWeight: "700", color: "#fff", fontSize: "15px" }}>{w.name}</h4>
                          
                          <div className="workout-exercise-actions">
                            <button className="btn-action primary" onClick={() => setViewingWorkout(w)} style={{ padding: "3px 8px", fontSize: "11px" }}>👁️ View</button>
                            <button className="btn-action" onClick={() => startEditWorkout(w)} style={{ padding: "3px 6px", fontSize: "11px" }}>✏️ Edit</button>
                            <button className="btn-action danger" onClick={() => handleDeleteWorkout(w.id, w.name)} style={{ padding: "3px 6px", fontSize: "11px" }}>🗑️ Delete</button>
                          </div>
                        </div>
                        <span className="badge user" style={{ fontSize: "9px", marginBottom: "6px" }}>{w.muscles}</span>
                        <p style={{ fontSize: "12px", color: "#9ca3af", lineHeight: "1.4", marginBottom: "6px", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap", maxWidth: "300px" }}>
                          {w.description}
                        </p>
                        <div style={{ fontSize: "11px", color: "#6366f1" }}>
                          <strong>Uses:</strong> {w.usage}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="tracker-card" style={{ textAlign: "center", padding: "80px 20px", color: "#6b7280" }}>
              <span style={{ fontSize: "48px", display: "block", marginBottom: "16px" }}>📂</span>
              <h3 style={{ fontWeight: "700", color: "#fff", marginBottom: "8px" }}>No Workout Folder Selected</h3>
              <p style={{ fontSize: "14px", maxWidth: "320px", margin: "0 auto", lineHeight: "1.5" }}>
                Click **"Open"** on one of your folders in the left panel to list, add, view details, edit, or delete its workouts.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
