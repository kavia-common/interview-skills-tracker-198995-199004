import React from "react";

// PUBLIC_INTERFACE
export default function EmptyState({ title, description, action }) {
  /** Reusable empty state panel with optional action. */
  return (
    <div className="EmptyState">
      <div style={{ fontWeight: 900, color: "var(--text)" }}>{title || "Nothing here yet"}</div>
      {description ? <div style={{ marginTop: 6 }}>{description}</div> : null}
      {action ? <div style={{ marginTop: 12 }}>{action}</div> : null}
    </div>
  );
}
