import React from "react";
import { NavLink } from "react-router-dom";

const items = [
  { to: "/", label: "Dashboard", icon: "D" },
  { to: "/skills", label: "Skills", icon: "S" },
  { to: "/sessions", label: "Practice Sessions", icon: "P" },
  { to: "/feedback", label: "Feedback", icon: "F" },
  { to: "/goals", label: "Goals", icon: "G" },
  { to: "/progress", label: "Progress", icon: "R" }
];

// PUBLIC_INTERFACE
export default function Sidebar({ open, onClose }) {
  /** Left navigation sidebar with responsive overlay behavior on mobile. */
  return (
    <aside className={`Sidebar ${open ? "SidebarOpen" : ""}`} aria-label="Sidebar navigation">
      <div className="SidebarBrand">
        <div className="BrandMark">
          <div className="BrandDot" aria-hidden="true" />
          <div className="BrandTitle">
            <strong>Interview Skills</strong>
            <span>Tracker</span>
          </div>
        </div>

        <button className="Btn BtnSmall MobileNavBtn" onClick={onClose} aria-label="Close navigation">
          Close
        </button>
      </div>

      <nav className="SidebarNav">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.to === "/"}
            className={({ isActive }) => `NavItem ${isActive ? "NavItemActive" : ""}`}
            onClick={() => onClose?.()}
          >
            <span className="NavIcon" aria-hidden="true">
              {it.icon}
            </span>
            <span style={{ fontWeight: 800 }}>{it.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="SidebarFooter">
        <div>
          Tip: Use <span className="Kbd">Add</span> buttons to capture quick updates after each practice session.
        </div>
      </div>
    </aside>
  );
}
