import { useCallback, useMemo, useState } from "react";

function uid() {
  return `toast_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

// PUBLIC_INTERFACE
export function useToasts() {
  /** Toast state + helpers for showing small user notifications. */
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback((toast) => {
    const id = uid();
    const item = {
      id,
      title: toast.title || "Notice",
      message: toast.message || "",
      variant: toast.variant || "primary", // primary | accent | danger
      timeoutMs: toast.timeoutMs ?? 3200
    };

    setToasts((prev) => [item, ...prev]);

    if (item.timeoutMs > 0) {
      window.setTimeout(() => remove(id), item.timeoutMs);
    }
  }, [remove]);

  const api = useMemo(() => ({ toasts, push, remove }), [toasts, push, remove]);
  return api;
}
