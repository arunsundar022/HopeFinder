import api from "./axios";

export async function getRankedTrials(condition, options = {}) {
  const { data } = await api.get("/trials/rank", {
    params: {
      condition,
      ...options,
    },
  });
  return data;
}

export async function getTrial(nctId) {
  const { data } = await api.get(`/trials/${encodeURIComponent(nctId)}`);
  return data;
}
