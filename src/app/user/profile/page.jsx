"use client";

import React from "react";
import { useSession, signOut } from "next-auth/react";

export default function UserProfile() {
  const { data: session } = useSession();

  const handleLogout = () => {
    signOut({ callbackUrl: "/login" });
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (!session?.user) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px", color: "#9ca3af" }}>
        Loading user account profile...
      </div>
    );
  }

  const { name, email, role, registrationNumber } = session.user;

  return (
    <div>
      <header className="page-header">
        <div>
          <h1 className="page-title">My Account</h1>
          <p className="page-subtitle">View your profile details and registration credentials.</p>
        </div>
      </header>

      <div style={{ maxWidth: "550px", margin: "0 auto" }}>
        <section className="profile-card">
          <div className="profile-avatar-large">
            {getInitials(name)}
          </div>
          <h2 className="profile-name" style={{ marginBottom: "6px" }}>{name}</h2>
          <p className="profile-email" style={{ marginBottom: "20px" }}>{email}</p>

          <span className="badge user" style={{ fontSize: "12px", padding: "6px 12px" }}>
            {role || "USER"}
          </span>

          <div className="profile-meta-list" style={{ borderTop: "1px solid #374151", marginTop: "24px", paddingTop: "24px" }}>
            <div className="meta-item">
              <span className="meta-label">GymPulse ID:</span>
              <span className="meta-value" style={{ fontFamily: "monospace", color: "#6366f1", fontSize: "14px" }}>
                {registrationNumber || "GP-UNKNOWN"}
              </span>
            </div>
            
            <div className="meta-item">
              <span className="meta-label">Email Address:</span>
              <span className="meta-value">{email}</span>
            </div>

            <div className="meta-item">
              <span className="meta-label">Account Role:</span>
              <span className="meta-value" style={{ textTransform: "capitalize" }}>{role?.toLowerCase() || "user"}</span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="btn-logout"
            style={{ width: "100%", marginTop: "32px", padding: "12px", fontSize: "14px" }}
          >
            🚪 Sign Out of Account
          </button>
        </section>
      </div>
    </div>
  );
}
