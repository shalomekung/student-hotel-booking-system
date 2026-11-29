export async function adminApi(path, options = {}) {
  const token = localStorage.getItem("adminToken");
  const res = await fetch(`/api/admin${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") {
    localStorage.removeItem("adminToken");
    window.location.href = "/admin/login";
  }
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}