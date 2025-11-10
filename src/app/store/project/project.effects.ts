import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, catchError, switchMap } from 'rxjs/operators';
import { ProjectService } from '../../micro-frontends/project-mf/services/project.service';
import * as ProjectActions from './project.actions';

@Injectable()
export class ProjectEffects {
  private actions$ = inject(Actions);
  private projectService = inject(ProjectService);

  loadProjects$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ProjectActions.loadProjects),
      switchMap(() =>
        this.projectService.getProjects().pipe(
          map((projects) => ProjectActions.loadProjectsSuccess({ projects })),
          catchError((error) => of(ProjectActions.loadProjectsFailure({
            error: error.message || 'Error al cargar proyectos'
          })))
        )
      )
    );
  });

  loadProject$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ProjectActions.loadProject),
      switchMap(({ id }) =>
        this.projectService.getProject(id).pipe(
          map((project) => ProjectActions.loadProjectSuccess({ project })),
          catchError((error) => of(ProjectActions.loadProjectsFailure({
            error: error.message || 'Error al cargar proyecto'
          })))
        )
      )
    );
  });

  createProject$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ProjectActions.createProject),
      switchMap(({ project }) =>
        this.projectService.createProject(project).pipe(
          map((createdProject) => ProjectActions.createProjectSuccess({ project: createdProject })),
          catchError((error) => of(ProjectActions.loadProjectsFailure({
            error: error.message || 'Error al crear proyecto'
          })))
        )
      )
    );
  });

  updateProject$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ProjectActions.updateProject),
      switchMap(({ id, project }) =>
        this.projectService.updateProject(id, project).pipe(
          map((updatedProject) => ProjectActions.updateProjectSuccess({ project: updatedProject })),
          catchError((error) => of(ProjectActions.loadProjectsFailure({
            error: error.message || 'Error al actualizar proyecto'
          })))
        )
      )
    );
  });

  deleteProject$ = createEffect(() => {
    return this.actions$.pipe(
      ofType(ProjectActions.deleteProject),
      switchMap(({ id }) =>
        this.projectService.deleteProject(id).pipe(
          map(() => ProjectActions.deleteProjectSuccess({ id })),
          catchError((error) => of(ProjectActions.loadProjectsFailure({
            error: error.message || 'Error al eliminar proyecto'
          })))
        )
      )
    );
  });
}
