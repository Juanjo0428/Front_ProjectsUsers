import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AppState } from '../../../../store/app.state';
import { loadProjects } from '../../../../store/project/project.actions';
import { Project, ProjectStatus } from '../../../../shared/models/project.model';
import { Task, TaskStatus } from '../../../../shared/models/task.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  projects$: Observable<Project[]>;
  loading$: Observable<boolean>;
  
  // KPIs
  totalProjects$: Observable<number>;
  activeProjects$: Observable<number>;
  completedProjects$: Observable<number>;
  totalTasks$: Observable<number>;
  tasksInProgress$: Observable<number>;
  tasksCompleted$: Observable<number>;
  
  // Datos para gráficas
  projectsByStatus$: Observable<any[]>;
  tasksByStatus$: Observable<any[]>;
  projectsTimeline$: Observable<any[]>;
  
  // Opciones de gráficas
  view: [number, number] = [700, 400];
  colorScheme = {
    domain: ['#5AA454', '#A10A28', '#C7B42C', '#AAAAAA', '#3f51b5']
  };

  constructor(
    private store: Store<AppState>,
    private router: Router
  ) {
    this.projects$ = this.store.select(state => state.project.projects);
    this.loading$ = this.store.select(state => state.project.loading);
    
    // KPIs calculados
    this.totalProjects$ = this.projects$.pipe(
      map(projects => projects.length)
    );
    
    this.activeProjects$ = this.projects$.pipe(
      map(projects => projects.filter(p => p.status === ProjectStatus.IN_PROGRESS).length)
    );
    
    this.completedProjects$ = this.projects$.pipe(
      map(projects => projects.filter(p => p.status === ProjectStatus.COMPLETED).length)
    );
    
    this.totalTasks$ = this.store.select(state => state.project.tasks).pipe(
      map(tasks => tasks.length)
    );
    
    this.tasksInProgress$ = this.store.select(state => state.project.tasks).pipe(
      map(tasks => tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length)
    );
    
    this.tasksCompleted$ = this.store.select(state => state.project.tasks).pipe(
      map(tasks => tasks.filter(t => t.status === TaskStatus.DONE).length)
    );
    
    // Datos para gráficas
    this.projectsByStatus$ = this.projects$.pipe(
      map(projects => {
        const statusCount = projects.reduce((acc, project) => {
          acc[project.status] = (acc[project.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
        
        return Object.keys(statusCount).map(status => ({
          name: status,
          value: statusCount[status]
        }));
      })
    );
    
    this.tasksByStatus$ = this.store.select(state => state.project.tasks).pipe(
      map(tasks => {
        const statusCount = tasks.reduce((acc, task) => {
          acc[task.status] = (acc[task.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);
        
        return Object.keys(statusCount).map(status => ({
          name: status,
          value: statusCount[status]
        }));
      })
    );
    
    this.projectsTimeline$ = this.projects$.pipe(
      map(projects => {
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const timeline = months.reduce((acc, month) => {
          acc[month] = 0;
          return acc;
        }, {} as Record<string, number>);
        
        projects.forEach(project => {
          const month = new Date(project.startDate).getMonth();
          const monthName = months[month];
          if (timeline[monthName] !== undefined) {
            timeline[monthName]++;
          }
        });
        
        return Object.keys(timeline).map(month => ({
          name: month,
          value: timeline[month]
        }));
      })
    );
  }

  ngOnInit(): void {
    this.store.dispatch(loadProjects());
  }

  onResize(event: any): void {
    this.view = [event.target.innerWidth / 1.3, 400];
  }
}
