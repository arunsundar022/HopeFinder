import { api } from './api';

export async function getSynonyms(orphacode) {
  const { data } = await api.get(`/integrate/synonyms/${encodeURIComponent(orphacode)}`);
  return data;
}

export async function getDefinition(orphacode) {
  const { data } = await api.get(`/integrate/definition/${encodeURIComponent(orphacode)}`);
  return data;
}
