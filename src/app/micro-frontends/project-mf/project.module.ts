import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { SharedModule } from '../../shared/shared.module';
import { ProjectListComponent } from './components/project-list/project-list.component';
import { ProjectDetailComponent } from './components/project-detail/project-detail.component';
import { ProjectFormComponent } from './components/project-form/project-form.component';
import { TaskListComponent } from './components/task-list/task-list.component';
import { TaskFormComponent } from './components/task-form/task-form.component';
import { TaskManagementComponent } from './components/task-management/task-management.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { KanbanBoardComponent } from './components/kanban-board/kanban-board.component';
import { CalendarViewComponent } from './components/calendar-view/calendar-view.component';
import { ProjectService } from './services/project.service';

const routes: Routes = [
  {
    path: '',
    component: DashboardComponent
  },
  {
    path: 'list',
    component: ProjectListComponent
  },
  {
    path: 'projects',
    redirectTo: 'list',
    pathMatch: 'full'
  },
  {
    path: 'new',
    component: ProjectFormComponent
  },
  {
    path: 'projects/new',
    redirectTo: 'new',
    pathMatch: 'full'
  },
  // Rutas de tareas - deben estar antes de rutas dinámicas
  {
    path: 'tasks/new',
    component: TaskFormComponent
  },
  {
    path: 'tasks/:id/edit',
    component: TaskFormComponent
  },
  {
    path: 'tasks',
    component: TaskManagementComponent
  },
  // Rutas de proyectos - deben estar después de rutas específicas
  {
    path: ':id/edit',
    component: ProjectFormComponent
  },
  {
    path: ':id/kanban',
    component: KanbanBoardComponent
  },
  {
    path: ':id/calendar',
    component: CalendarViewComponent
  },
  {
    path: ':id',
    component: ProjectDetailComponent
  }
];

@NgModule({
  declarations: [
    ProjectListComponent,
    ProjectDetailComponent,
    ProjectFormComponent,
    TaskListComponent,
    TaskFormComponent,
    TaskManagementComponent,
    DashboardComponent,
    KanbanBoardComponent,
    CalendarViewComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    DragDropModule,
    SharedModule,
    RouterModule.forChild(routes)
  ],
  providers: [
    ProjectService
  ]
})
export class ProjectModule { }

