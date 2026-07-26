import Project from '../models/Project.js';
import Issue from '../models/Issue.js';
import ErrorEvent from '../models/ErrorEvent.js';
import ApiError from '../utils/ApiError.js';
import { generateApiKey } from '../utils/apiKey.js';

/**
 * Get all projects belonging to a user.
 * @param {string} userId 
 * @returns {Promise<Array>}
 */
export const getProjectsByUser = async (userId) => {
  return Project.find({ user: userId }).sort({ createdAt: -1 });
};

/**
 * Get a specific project by ID after verifying user ownership.
 * @param {string} projectId 
 * @param {string} userId 
 * @returns {Promise<Object>}
 */
export const getProjectById = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  if (project.user.toString() !== userId.toString()) {
    throw new ApiError(403, 'Not authorized to access this project');
  }

  return project;
};

/**
 * Create a new project.
 * @param {string} userId 
 * @param {Object} projectData 
 * @returns {Promise<Object>}
 */
export const createProject = async (userId, projectData) => {
  const { name, description, environment } = projectData;

  if (!name) {
    throw new ApiError(400, 'Project name is required');
  }

  const apiKey = generateApiKey();

  const project = new Project({
    name,
    description: description || '',
    environment: environment || 'production',
    apiKey,
    user: userId,
  });

  return project.save();
};

/**
 * Update project details (name, description, environment).
 * Does not allow updating apiKey or user directly.
 * @param {string} projectId 
 * @param {string} userId 
 * @param {Object} updateData 
 * @returns {Promise<Object>}
 */
export const updateProject = async (projectId, userId, updateData) => {
  const project = await getProjectById(projectId, userId);

  const { name, description, environment } = updateData;

  if (name !== undefined) project.name = name;
  if (description !== undefined) project.description = description;
  if (environment !== undefined) project.environment = environment;

  return project.save();
};

/**
 * Delete a project and cascading delete all associated issues and error events.
 * @param {string} projectId 
 * @param {string} userId 
 * @returns {Promise<Object>} The deleted project
 */
export const deleteProject = async (projectId, userId) => {
  const project = await getProjectById(projectId, userId);

  // Cascade delete issues and error events
  await Issue.deleteMany({ project: projectId });
  await ErrorEvent.deleteMany({ project: projectId });

  // Delete the project itself
  await Project.deleteOne({ _id: projectId });

  return project;
};

/**
 * Regenerate a new API key for a project.
 * @param {string} projectId 
 * @param {string} userId 
 * @returns {Promise<Object>} The updated project
 */
export const regenerateApiKey = async (projectId, userId) => {
  const project = await getProjectById(projectId, userId);

  project.apiKey = generateApiKey();
  return project.save();
};
