
import api from "./api";

// Fetch all applications belonging to the logged-in user.
export const getApplications = async () => {
  const response = await api.get("/applications");
  return response.data.applications;
};

// Create a new application.
export const createApplication = async (applicationData) => {
  const response = await api.post(
    "/applications",
    applicationData
  );

  return response.data.application;
};

// Update an existing application.
export const updateApplication = async (id, applicationData) => {
  const response = await api.put(
    `/applications/${id}`,
    applicationData
  );

  return response.data.application;
};

// Delete an application.
export const deleteApplication = async (id) => {
  const response = await api.delete(`/applications/${id}`);
  return response.data;
};

// Trigger a manual monitoring check.
export const checkApplication = async (id) => {
  const response = await api.post(`/monitoring/${id}/check`);
  return response.data;
};

// Fetch monitoring history.
export const getMonitoringHistory = async (id) => {
  const response = await api.get(`/monitoring/${id}/history`);
  return response.data.logs;
};
