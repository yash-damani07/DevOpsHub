
import api from "./api";

export const getApplications = async () => {
  const response = await api.get("/applications");
  return response.data.applications;
};

export const createApplication = async (applicationData) => {
  const response = await api.post("/applications", applicationData);
  return response.data.application;
};

export const updateApplication = async (id, applicationData) => {
  const response = await api.put(`/applications/${id}`, applicationData);
  return response.data.application;
};

export const deleteApplication = async (id) => {
  const response = await api.delete(`/applications/${id}`);
  return response.data;
};

export const checkApplication = async (id) => {
  const response = await api.post(`/monitoring/${id}/check`);
  return response.data;
};

export const getMonitoringHistory = async (id) => {
  const response = await api.get(`/monitoring/${id}/history`);
  return response.data.logs;
};
