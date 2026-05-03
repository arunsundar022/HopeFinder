import api from "./axios";

export async function getWatchlist() {
  const { data } = await api.get("/watchlist");
  return data;
}

export async function addToWatchlist(trialId) {
  const { data } = await api.post("/watchlist", { trialId });
  return data;
}

export async function removeWatchlistTrial(id) {
  const { data } = await api.delete(`/watchlist/${id}`);
  return data;
}

export async function exportWatchlist() {
  const { data } = await api.get("/watchlist/export", {
    responseType: "blob",
  });
  return data;
}
