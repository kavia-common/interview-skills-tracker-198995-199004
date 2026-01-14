import React from "react";
import { Link } from "react-router-dom";
import Card from "../components/Card";

// PUBLIC_INTERFACE
export default function NotFoundPage() {
  /** Fallback route for unknown URLs. */
  return (
    <Card title="Page not found" subtitle="The link may be broken, or the page moved.">
      <p style={{ margin: 0, color: "var(--muted)" }}>
        Go back to the <Link to="/">Dashboard</Link>.
      </p>
    </Card>
  );
}
