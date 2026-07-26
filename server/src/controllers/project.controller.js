import * as projectService from '../services/project.service.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getProjects = asyncHandler(async (req, res) => {
  const projects = await projectService.getProjectsByUser(req.user.id);
  res.status(200).json({
    success: true,
    data: projects,
  });
});

export const getProjectById = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id, req.user.id);
  res.status(200).json({
    success: true,
    data: project,
  });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await projectService.createProject(req.user.id, req.body);
  res.status(201).json({
    success: true,
    data: project,
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.user.id, req.body);
  res.status(200).json({
    success: true,
    data: project,
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  await projectService.deleteProject(req.params.id, req.user.id);
  res.status(200).json({
    success: true,
    message: 'Project and all associated issues and events deleted successfully',
  });
});

export const regenerateApiKey = asyncHandler(async (req, res) => {
  const project = await projectService.regenerateApiKey(req.params.id, req.user.id);
  res.status(200).json({
    success: true,
    data: project,
  });
});
