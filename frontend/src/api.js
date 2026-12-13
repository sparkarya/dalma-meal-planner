import { describeError } from "./utils";

const BASE = import.meta.env.VITE_API_URL ?? "";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(describeError(body?.detail).message);
    err.info = describeError(body?.detail);
    throw err;
  }
  return body;
}

export const api = {
  options: () => request("/api/options"),
  create: (payload) => request("/api/plans", { method: "POST", body: JSON.stringify(payload) }),
  list: () => request("/api/plans?limit=10"),
  remove: (id) => request(`/api/plans/${id}`, { method: "DELETE" }),
  health: () => request("/health"),
};
