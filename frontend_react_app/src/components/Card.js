import React from "react";

// PUBLIC_INTERFACE
export default function Card({ title, subtitle, right, children }) {
  /** Reusable surface card container with optional header. */
  return (
    <section className="Card">
      {(title || subtitle || right) && (
        <div className="CardHeader">
          <div style={{ minWidth: 0 }}>
            {title && <h3 className="CardTitle">{title}</h3>}
            {subtitle && <p className="CardSubtitle">{subtitle}</p>}
          </div>
          {right ? <div>{right}</div> : null}
        </div>
      )}
      {children}
    </section>
  );
}
