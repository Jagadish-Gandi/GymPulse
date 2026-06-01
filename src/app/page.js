"use client";

import React from "react";
import Link from "next/link";

export default function HomePage() {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      minHeight: "100vh",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#0a0e17",
      color: "#f3f4f6",
      fontFamily: "var(--font-geist-sans), sans-serif",
      padding: "20px",
      textAlign: "center"
    }}>
      <header style={{ marginBottom: "48px" }}>
        <h1 style={{ fontSize: "40px", fontWeight: "800", marginBottom: "12px", letterSpacing: "-1px" }}>
          ⚡ GymPulse Core
        </h1>
        <p style={{ color: "#9ca3af", fontSize: "16px", maxWidth: "600px", margin: "0 auto", lineHeight: "1.6" }}>
          Welcome to the authentication-free GymPulse demonstration. 
          Both portals are fully loaded with local mock fallback configurations.
        </p>
      </header>

      <div style={{
        display: "flex",
        gap: "24px",
        flexWrap: "wrap",
        justifyContent: "center",
        maxWidth: "900px",
        width: "100%"
      }}>
        {/* User Card */}
        <Link href="/user/dashboard" style={{
          flex: "1",
          minWidth: "280px",
          maxWidth: "400px",
          backgroundColor: "#111827",
          border: "1px solid #374151",
          borderRadius: "16px",
          padding: "40px 32px",
          textDecoration: "none",
          color: "inherit",
          textAlign: "left",
          transition: "transform 0.2s, border-color 0.2s",
          cursor: "pointer",
          boxShadow: "0 4px 20px rgba(0,0,0,0.2)"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.borderColor = "#10b981";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "none";
          e.currentTarget.style.borderColor = "#374151";
        }}
        >
          <div style={{ fontSize: "40px", marginBottom: "20px" }}>💪</div>
          <h2 style={{ fontSize: "22px", fontWeight: "700", marginBottom: "12px" }}>User Portal</h2>
          <p style={{ color: "#9ca3af", fontSize: "14px", lineHeight: "1.6", marginBottom: "24px" }}>
            Track daily hydration, log meals/calories, record workout sets, and view personal progress graphs.
          </p>
          <span style={{ color: "#10b981", fontWeight: "600", fontSize: "14px" }}>Enter Portal ➡️</span>
        </Link>

        {/* Admin Card */}
        <Link href="/admin/dashboard" style={{
          flex: "1",
          minWidth: "280px",
          maxWidth: "400px",
          backgroundColor: "#111827",
          border: "1px solid #374151",
          borderRadius: "16px",
          padding: "40px 32px",
          textDecoration: "none",
          color: "inherit",
          textAlign: "left",
          transition: "transform 0.2s, border-color 0.2s",
          cursor: "pointer",
          boxShadow: "0 4px 20px rgba(0,0,0,0.2)"
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "translateY(-4px)";
          e.currentTarget.style.borderColor = "#6366f1";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "none";
          e.currentTarget.style.borderColor = "#374151";
        }}
        >
          <div style={{ fontSize: "40px", marginBottom: "20px" }}>🛡️</div>
          <h2 style={{ fontSize: "22px", fontWeight: "700", marginBottom: "12px" }}>Admin Panel</h2>
          <p style={{ color: "#9ca3af", fontSize: "14px", lineHeight: "1.6", marginBottom: "24px" }}>
            Monitor total registrations, analyze WAU/MAU engagement, disable/enable user accounts, and track metrics.
          </p>
          <span style={{ color: "#6366f1", fontWeight: "600", fontSize: "14px" }}>Enter Admin Panel ➡️</span>
        </Link>
      </div>

      <footer style={{ marginTop: "64px", fontSize: "12px", color: "#6b7280" }}>
        GymPulse Demo System &copy; 2026
      </footer>
    </div>
  );
}
