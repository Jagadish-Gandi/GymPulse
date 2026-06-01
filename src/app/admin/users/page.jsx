"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function UserManagement() {
  const { data: session } = useSession();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Search & Filter state
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (query) params.set("query", query);
      if (statusFilter) params.set("status", statusFilter);
      if (roleFilter) params.set("role", roleFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load users list");
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleStatus = async (id, currentStatus) => {
    setError("");
    setSuccess("");
    const newStatus = currentStatus === "ACTIVE" ? "DISABLED" : "ACTIVE";
    
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Failed to update account status");
      
      setSuccess(data.message);
      fetchUsers(); // Refresh table
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (!confirm(`Are you absolutely sure you want to delete ${name}'s account and all associated fitness logs? This action is permanent.`)) {
      return;
    }
    
    setError("");
    setSuccess("");
    
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      
      if (!res.ok) throw new Error(data.error || "Failed to delete user");
      
      setSuccess(data.message);
      fetchUsers(); // Refresh table
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">View, search, enable/disable, and delete registered GymPulse users.</p>
        </div>
      </header>

      {error && <div className="alert error">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      {/* Table Management (Search / Filters) */}
      <div className="table-container">
        <div className="table-header-row">
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search name, email, reg number..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <select
              className="select-filter"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="">All Roles</option>
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </select>

            <select
              className="select-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="DISABLED">Disabled</option>
            </select>

            <button className="btn-quick" onClick={() => { setQuery(""); setStatusFilter(""); setRoleFilter(""); }}>
              Reset Filters
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "40px", color: "#9ca3af" }}>
            Loading users list...
          </div>
        ) : users.length === 0 ? (
          <div style={{ display: "flex", justifyContent: "center", padding: "40px", color: "#9ca3af" }}>
            No matching users found.
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>Registration No</th>
                <th>Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Account Status</th>
                <th>Joined Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => {
                const isSelf = session?.user?.id === user.id;
                return (
                  <tr key={user.id}>
                    <td style={{ fontFamily: "monospace", fontWeight: "600" }}>{user.registrationNumber}</td>
                    <td style={{ fontWeight: "600" }}>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge ${user.role.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${user.status.toLowerCase()}`}>
                        {user.status}
                      </span>
                    </td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link href={`/admin/users/${user.id}`} className="btn-action primary">
                        👁️ View Details
                      </Link>

                      <button
                        className={`btn-action ${user.status === "ACTIVE" ? "danger" : ""}`}
                        onClick={() => handleToggleStatus(user.id, user.status)}
                        disabled={isSelf}
                        title={isSelf ? "You cannot disable your own admin account" : ""}
                      >
                        {user.status === "ACTIVE" ? "🚫 Disable" : "✅ Enable"}
                      </button>

                      <button
                        className="btn-action danger"
                        onClick={() => handleDeleteUser(user.id, user.name)}
                        disabled={isSelf}
                        title={isSelf ? "You cannot delete your own admin account" : ""}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
