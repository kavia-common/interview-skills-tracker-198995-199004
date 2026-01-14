import React from "react";

function variantClass(variant) {
  if (variant === "accent") return "Toast ToastAccent";
  if (variant === "danger") return "Toast ToastDanger";
  return "Toast ToastPrimary";
}

// PUBLIC_INTERFACE
export default function ToastHost({ toasts, onDismiss }) {
  /** Renders toast notifications anchored to bottom-right. */
  return (
    <div className="ToastHost" aria-live="polite" aria-relevant="additions removals">
      {toasts.map((t) => (
        <div key={t.id} className={variantClass(t.variant)} role="status">
          <div className="ToastTitle">{t.title}</div>
          {t.message ? <div className="ToastMsg">{t.message}</div> : null}
          <div style={{ marginTop: 8, display: "flex", justifyContent: "flex-end" }}>
            <button className="Btn BtnSmall" onClick={() => onDismiss(t.id)}>
              Dismiss
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
