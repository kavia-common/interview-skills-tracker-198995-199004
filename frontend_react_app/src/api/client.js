/**
 * Optional API adapter.
 * The app works fully offline using localStorage, but this client can be used if/when
 * a backend is available.
 */

const API_BASE =
  process.env.REACT_APP_API_BASE ||
  process.env.REACT_APP_BACKEND_URL ||
  "";

// PUBLIC_INTERFACE
export function getApiBase() {
  /** Returns the configured API base URL (may be empty). */
  return API_BASE;
}

async function request(path, options = {}) {
  if (!API_BASE) {
    const err = new Error("API base URL not configured. Using local storage mode.");
    err.code = "NO_API_BASE";
    throw err;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    ...options
  });

  if (!res.ok) {
    const text = await res.text();
    const error = new Error(`API request failed: ${res.status} ${res.statusText}`);
    error.status = res.status;
    error.body = text;
    throw error;
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return res.json();
  return res.text();
}

// PUBLIC_INTERFACE
export async function apiGet(path) {
  /** Performs a GET request to the configured API base. */
  return request(path, { method: "GET" });
}

// PUBLIC_INTERFACE
export async function apiPost(path, body) {
  /** Performs a POST request to the configured API base. */
  return request(path, { method: "POST", body: JSON.stringify(body) });
}

// PUBLIC_INTERFACE
export async function apiPut(path, body) {
  /** Performs a PUT request to the configured API base. */
  return request(path, { method: "PUT", body: JSON.stringify(body) });
}

// PUBLIC_INTERFACE
export async function apiDelete(path) {
  /** Performs a DELETE request to the configured API base. */
  return request(path, { method: "DELETE" });
}
