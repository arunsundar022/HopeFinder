import api from "./axios";

export async function fetchUsers() {
  const { data } = await api.get("/admin/users");
  return data;
}

export async function updateUserStatus(id, status) {
  const { data } = await api.patch(`/admin/users/${id}`, { status });
  return data;
}

export async function fetchLogs() {
  const { data } = await api.get("/admin/logs");
  return data;
}

export async function exportLogs(params = {}) {
  const { data } = await api.get("/admin/logs/export", {
    params,
    responseType: "blob",
  });
  return data;
}
