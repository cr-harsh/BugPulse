import axiosInstance from './axiosInstance';

/**
 * Get all projects belonging to the logged-in user.
 * @returns {Promise<Array>}
 */
export const getProjects = async () => {
  const response = await axiosInstance.get('/projects');
  return response.data.data;
};

/**
 * Get details for a specific project.
 * @param {string} id - The project ID.
 * @returns {Promise<Object>}
 */
export const getProjectById = async (id) => {
  const response = await axiosInstance.get(`/projects/${id}`);
  return response.data.data;
};

/**
 * Create a new project.
 * @param {Object} projectData 
 * @param {string} projectData.name 
 * @param {string} [projectData.description] 
 * @param {string} [projectData.environment] 
 * @returns {Promise<Object>}
 */
export const createProject = async (projectData) => {
  const response = await axiosInstance.post('/projects', projectData);
  return response.data.data;
};

/**
 * Update project information.
 * @param {string} id 
 * @param {Object} projectData 
 * @returns {Promise<Object>}
 */
export const updateProject = async (id, projectData) => {
  const response = await axiosInstance.put(`/projects/${id}`, projectData);
  return response.data.data;
};

/**
 * Delete a project.
 * @param {string} id 
 * @returns {Promise<Object>}
 */
export const deleteProject = async (id) => {
  const response = await axiosInstance.delete(`/projects/${id}`);
  return response.data;
};

/**
 * Regenerate the API key for a project.
 * @param {string} id 
 * @returns {Promise<Object>}
 */
export const regenerateApiKey = async (id) => {
  const response = await axiosInstance.post(`/projects/${id}/regenerate-key`);
  return response.data.data;
};
