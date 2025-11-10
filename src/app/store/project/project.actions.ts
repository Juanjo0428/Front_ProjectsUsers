import { createAction, props } from '@ngrx/store';
import { Project } from '../../shared/models/project.model';
import { Task } from '../../shared/models/task.model';

export const loadProjects = createAction('[Project] Load Projects');

export const loadProjectsSuccess = createAction(
  '[Project] Load Projects Success',
  props<{ projects: Project[] }>()
);

export const loadProjectsFailure = createAction(
  '[Project] Load Projects Failure',
  props<{ error: string }>()
);

export const loadProject = createAction(
  '[Project] Load Project',
  props<{ id: string }>()
);

export const loadProjectSuccess = createAction(
  '[Project] Load Project Success',
  props<{ project: Project }>()
);

export const createProject = createAction(
  '[Project] Create Project',
  props<{ project: Partial<Project> }>()
);

export const createProjectSuccess = createAction(
  '[Project] Create Project Success',
  props<{ project: Project }>()
);

export const updateProject = createAction(
  '[Project] Update Project',
  props<{ id: string; project: Partial<Project> }>()
);

export const updateProjectSuccess = createAction(
  '[Project] Update Project Success',
  props<{ project: Project }>()
);

export const deleteProject = createAction(
  '[Project] Delete Project',
  props<{ id: string }>()
);

export const deleteProjectSuccess = createAction(
  '[Project] Delete Project Success',
  props<{ id: string }>()
);

export const loadTasks = createAction(
  '[Project] Load Tasks',
  props<{ projectId: string }>()
);

export const loadTasksSuccess = createAction(
  '[Project] Load Tasks Success',
  props<{ tasks: Task[] }>()
);

export const updateTask = createAction(
  '[Project] Update Task',
  props<{ projectId: string; taskId: string; task: Partial<Task> }>()
);

export const updateTaskSuccess = createAction(
  '[Project] Update Task Success',
  props<{ task: Task }>()
);

