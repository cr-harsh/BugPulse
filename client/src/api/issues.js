import axiosInstance from '../axiosInstance.js';

// Issues API
export const getIssues = async (params = {}) => {
  const response = await axiosInstance.get('/issues', { params });
  return response.data.data; // { issues, total, page, limit }
};

export const getIssueById = async (id) => {
  const response = await axiosInstance.get(`/issues/${id}`);
  return response.data.data;
};

export const patchIssueStatus = async (id, status) => {
  const response = await axiosInstance.patch(`/issues/${id}/status`, { status });
  return response.data.data;
};

export const getIssueEvents = async (id, limit = 10) => {
  const response = await axiosInstance.get(`/issues/${id}/events`, { params: { limit } });
  return response.data.data;
};

export const postIssueAIAnalysis = async (id) => {
  const response = await axiosInstance.post(`/issues/${id}/ai-analysis`);
  return response.data.data;
};
