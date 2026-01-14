import React, { useEffect } from "react";

// PUBLIC_INTERFACE
export default function Modal({ open, title, description, children, footer, onClose }) {
  /** Accessible modal dialog wrapper. */
  useEffect(() => {
    if (!open) return;

    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="ModalOverlay"
      role="dialog"
      aria-modal="true"
      aria-label={title || "Dialog"}
      onMouseDown={(e) => {
        // Close only when clicking the overlay (not the modal content)
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="Modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="ModalHeader">
          <div>
            <h2>{title || "Edit"}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          <button className="Btn BtnSmall" onClick={onClose} aria-label="Close dialog">
            Close
          </button>
        </div>
        <div className="ModalBody">{children}</div>
        {footer ? <div className="ModalFooter">{footer}</div> : null}
      </div>
    </div>
  );
}
