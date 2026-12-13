import api from "./api";

// Fetch all incidents belonging to the logged-in user
export const getIncidents = async () => {
  const response = await api.get("/incidents");
  return response.data.incidents;
};

// Resolve an incident
export const resolveIncident = async (id) => {
  const response = await api.patch(`/incidents/${id}/resolve`);
  return response.data;
};