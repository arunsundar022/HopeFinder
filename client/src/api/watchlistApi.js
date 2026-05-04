import api from "./axios";

export async function getWatchlist() {
  const { data } = await api.get("/profile/watchlist");
  return data;
}

export async function addToWatchlist(trialId, trialData) {
  const { data } = await api.post("/profile/watchlist", { trialId, trialData });
  return data;
}

export async function removeWatchlistTrial(trialId) {
  const { data } = await api.delete(`/profile/watchlist/${trialId}`);
  return data;
}

export async function exportWatchlist() {
  const { data } = await api.get("/watchlist/export", {
    responseType: "blob",
  });
  return data;
}
