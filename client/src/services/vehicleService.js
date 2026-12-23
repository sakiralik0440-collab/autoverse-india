import api from "./api";

export async function searchVehicles(params = {}) {
  const response = await api.get("/vehicles", { params });
  return response.data;
}

export async function getVehicle(slug) {
  const response = await api.get(
    `/vehicles/${encodeURIComponent(slug)}`
  );
  return response.data;
}