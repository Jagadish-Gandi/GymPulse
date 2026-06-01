"use client";

import React from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";

export default function Unauthorized() {
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      height: "100vh",
      backgroundColor: "#0a0e17",
      color: "#f3f4f6",
      fontFamily: "sans-serif",
      textAlign: "center",
      padding: "20px"
    }}>
      <div style={{ fontSize: "72px", marginBottom: "20px" }}>🚫</div>
      <h1 style={{ fontSize: "32px", fontWeight: "800", marginBottom: "12px", color: "#ef4444" }}>
        Access Denied
      </h1>
      <p style={{ color: "#9ca3af", maxWidth: "460px", marginBottom: "32px", lineHeight: "1.6" }}>
        You do not have the administrative privileges required to access this section. 
        If you believe this is a mistake, please contact your system administrator.
      </p>
      <div style={{ display: "flex", gap: "16px" }}>
        <Link href="/user/dashboard" style={{
          padding: "12px 24px",
          backgroundColor: "#6366f1",
          color: "#fff",
          textDecoration: "none",
          fontWeight: "600",
          borderRadius: "8px",
          transition: "background 0.2s"
        }}>
          Go to Dashboard
        </Link>
        <button onClick={() => signOut({ callbackUrl: "/login" })} style={{
          padding: "12px 24px",
          backgroundColor: "transparent",
          border: "1px solid #374151",
          color: "#9ca3af",
          cursor: "pointer",
          fontWeight: "600",
          borderRadius: "8px",
          transition: "background 0.2s"
        }}>
          Sign Out
        </button>
      </div>
    </div>
  );
}
