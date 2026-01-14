import React from "react";

// PUBLIC_INTERFACE
export default function TopBar({ title, subtitle, onOpenNav, actions }) {
  /** Sticky top bar for page title + optional action buttons. */
  return (
    <header className="TopBar">
      <button className="Btn BtnSmall MobileNavBtn" onClick={onOpenNav} aria-label="Open navigation">
        Menu
      </button>

      <div className="TopBarTitle">
        <h1>{title || "Interview Skills Tracker"}</h1>
        <p>{subtitle || "Track skills, sessions, goals and progress."}</p>
      </div>

      <div className="TopBarActions">{actions}</div>
    </header>
  );
}
