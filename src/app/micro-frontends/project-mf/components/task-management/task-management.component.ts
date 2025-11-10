import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProjectService } from '../../services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { Project } from '../../../../shared/models/project.model';
import { Task, TaskStatus, TaskPriority } from '../../../../shared/models/task.model';
import { User } from '../../../../shared/models/user.model';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-task-management',
  templateUrl: './task-management.component.html',
  styleUrls: ['./task-management.component.scss']
})
export class TaskManagementComponent implements OnInit {
  tasks: Task[] = [];
  projects: Project[] = [];
  users: User[] = [];
  loading = false;
  error: string | null = null;
  
  displayedColumns: string[] = ['title', 'project', 'status', 'priority', 'assignedTo', 'dueDate', 'actions'];
  
  // Filtros
  selectedProject: string = 'all';
  selectedStatus: string = 'all';
  selectedUser: string = 'all';
  

  constructor(
    private projectService: ProjectService,
    private userService: UserService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.loadUsers();
    this.loadAllTasks();
  }

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects = projects;
      },
      error: (error) => {
        console.error('Error al cargar proyectos:', error);
      }
    });
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
      }
    });
  }

  loadAllTasks(): void {
    this.loading = true;
    this.error = null;

    // Cargar tareas de todos los proyectos
    this.projectService.getProjects().subscribe({
      next: (projects) => {
        if (projects.length === 0) {
          this.tasks = [];
          this.loading = false;
          return;
        }

        // Usar forkJoin para cargar todas las tareas en paralelo
        const taskObservables = projects.map(project => 
          this.projectService.getTasks(project.id)
        );

        forkJoin(taskObservables).subscribe({
          next: (taskArrays) => {
            this.tasks = taskArrays.flat().filter(task => task != null) as Task[];
            this.loading = false;
          },
          error: (error) => {
            console.error('Error al cargar tareas:', error);
            this.error = 'Error al cargar tareas';
            this.loading = false;
          }
        });
      },
      error: (error) => {
        console.error('Error al cargar proyectos:', error);
        this.error = 'Error al cargar proyectos';
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    // Los filtros se aplican en el template usando *ngFor con filtros
  }

  getFilteredTasks(): Task[] {
    let filtered = [...this.tasks];

    if (this.selectedProject !== 'all') {
      filtered = filtered.filter(task => task.projectId === this.selectedProject);
    }

    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(task => task.status === this.selectedStatus);
    }

    if (this.selectedUser !== 'all') {
      if (this.selectedUser === 'unassigned') {
        filtered = filtered.filter(task => !task.assignedToId);
      } else {
        filtered = filtered.filter(task => task.assignedToId === this.selectedUser);
      }
    }

    return filtered;
  }

  getProjectName(projectId: string): string {
    const project = this.projects.find(p => p.id === projectId);
    return project ? project.name : 'Proyecto desconocido';
  }

  getUserName(userId: string | undefined): string {
    if (!userId) return 'Sin asignar';
    const user = this.users.find(u => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : 'Usuario desconocido';
  }

  getStatusColor(status: TaskStatus): string {
    const colors: { [key: string]: string } = {
      'TODO': '#9e9e9e',
      'IN_PROGRESS': '#2196f3',
      'IN_REVIEW': '#ff9800',
      'DONE': '#4caf50',
      'BLOCKED': '#f44336'
    };
    return colors[status] || '#9e9e9e';
  }

  getPriorityColor(priority: TaskPriority): string {
    const colors: { [key: string]: string } = {
      'LOW': '#4caf50',
      'MEDIUM': '#ff9800',
      'HIGH': '#ff5722',
      'CRITICAL': '#f44336'
    };
    return colors[priority] || '#9e9e9e';
  }

  onCreateTask(): void {
    this.router.navigate(['/tasks/new']);
  }

  onEditTask(task: Task): void {
    this.router.navigate(['/tasks', task.id, 'edit'], { queryParams: { projectId: task.projectId } });
  }

  onDeleteTask(task: Task): void {
    if (confirm(`¿Estás seguro de eliminar la tarea "${task.title}"?`)) {
      this.projectService.deleteTask(task.projectId, task.id).subscribe({
        next: () => {
          this.snackBar.open('Tarea eliminada exitosamente', 'Cerrar', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top'
          });
          this.loadAllTasks();
        },
        error: (error) => {
          console.error('Error al eliminar tarea:', error);
          this.snackBar.open('Error al eliminar tarea', 'Cerrar', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  onViewTask(task: Task): void {
    this.router.navigate(['/projects', task.projectId, 'kanban']);
  }

  refreshTasks(): void {
    this.loadAllTasks();
  }

  getStatusOptions(): string[] {
    return Object.values(TaskStatus);
  }

  getPriorityOptions(): string[] {
    return Object.values(TaskPriority);
  }

  getDueDate(dueDate: Date | string | undefined): Date {
    if (!dueDate) return new Date();
    if (dueDate instanceof Date) return dueDate;
    return new Date(dueDate);
  }

  clearFilters(): void {
    this.selectedProject = 'all';
    this.selectedStatus = 'all';
    this.selectedUser = 'all';
  }
}

