import api from "./axios";

export async function getProfile() {
  const { data } = await api.get("/profile");
  return data;
}

export async function upsertProfile(payload) {
  const { data } = await api.put("/profile", payload);
  return data;
}

export async function updateProfileWeights(payload) {
  const { data } = await api.patch("/profile/weights", payload);
  return data;
}

export async function deleteAccount() {
  const { data } = await api.delete("/auth/account");
  return data;
}
