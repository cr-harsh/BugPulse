import axiosInstance from './axiosInstance';

export const getDashboardSummary = async () => {
  const response = await axiosInstance.get('/dashboard/summary');
  return response.data.data; // { projectCount, issueCount, eventCount, aiCount }
};

export const getErrorsOverTime = async () => {
  const response = await axiosInstance.get('/dashboard/errors-over-time');
  return response.data.data;
};

export const getSeverityDistribution = async () => {
  const response = await axiosInstance.get('/dashboard/severity-distribution');
  return response.data.data;
};

export const getRecentIssues = async () => {
  const response = await axiosInstance.get('/dashboard/recent-issues');
  return response.data.data;
};
