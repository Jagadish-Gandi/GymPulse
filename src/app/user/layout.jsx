"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";

export default function UserLayout({ children }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", path: "/user/dashboard", icon: "🏠" },
    { name: "Workouts", path: "/user/workouts", icon: "💪" },
    { name: "Today's Routine", path: "/user/today", icon: "📅" },
    { name: "Water Tracker", path: "/user/water", icon: "💧" },
    { name: "Food Tracker", path: "/user/food", icon: "🍎" },
    { name: "Reports", path: "/user/reports", icon: "📊" },
    { name: "Profile", path: "/user/profile", icon: "👤" },
  ];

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

  return (
    <div className="layout-container">
      {/* Mobile Top Header */}
      <header className="mobile-header">
        <div className="sidebar-logo" style={{ marginBottom: 0, paddingLeft: 0 }}>
          <span>⚡</span> GymPulse
        </div>
        <button 
          className="mobile-menu-btn" 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </header>

      {/* Sidebar Backdrop overlay on mobile */}
      {mobileMenuOpen && (
        <div className="sidebar-backdrop" onClick={() => setMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${mobileMenuOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-logo">
          <span>⚡</span> GymPulse
        </div>
        
        <div className="sidebar-label">Fitness Tracker</div>
        
        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const isActive = pathname === item.path; // Exact match for subpages
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`sidebar-link ${isActive ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <span>{item.icon}</span> {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {session?.user && (
            <div className="user-profile-badge">
              <div className="user-avatar">
                {getInitials(session.user.name)}
              </div>
              <div className="user-info">
                <span className="user-name">{session.user.name}</span>
                <span className="user-role">{session.user.registrationNumber || "USER"}</span>
              </div>
            </div>
          )}
          <button className="btn-logout" onClick={handleLogout}>
            <span>🚪</span> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Page Content */}
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
