import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProjectService } from '../../services/project.service';
import { UserService } from '../../../../core/services/user.service';
import { Task, TaskStatus, TaskPriority } from '../../../../shared/models/task.model';
import { Project } from '../../../../shared/models/project.model';
import { User } from '../../../../shared/models/user.model';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss']
})
export class TaskFormComponent implements OnInit {
  taskForm: FormGroup;
  isEditMode = false;
  taskId: string = '';
  projectId: string = '';
  
  projects: Project[] = [];
  users: User[] = [];
  loading = false;
  error: string | null = null;

  statusOptions = Object.values(TaskStatus);
  priorityOptions = Object.values(TaskPriority);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private projectService: ProjectService,
    private userService: UserService,
    private snackBar: MatSnackBar
  ) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
      description: ['', [Validators.maxLength(2000)]],
      status: [TaskStatus.TODO, [Validators.required]],
      priority: [TaskPriority.MEDIUM, [Validators.required]],
      projectId: ['', [Validators.required]],
      assignedToId: [null],
      dueDate: [null],
      estimatedHours: [null, [Validators.min(0)]],
      tags: ['']
    });
  }

  ngOnInit(): void {
    // Cargar proyectos y usuarios en paralelo
    this.loading = true;
    forkJoin([
      this.projectService.getProjects(),
      this.userService.getUsers()
    ]).subscribe({
      next: ([projects, users]) => {
        this.projects = projects;
        this.users = users;
        this.loading = false;
        this.initializeForm();
      },
      error: (error) => {
        console.error('Error al cargar datos iniciales:', error);
        this.error = 'Error al cargar proyectos o usuarios';
        this.loading = false;
        this.snackBar.open(this.error, 'Cerrar', {
          duration: 5000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  initializeForm(): void {
    // Obtener projectId de query params o route params
    this.route.queryParams.subscribe(params => {
      if (params['projectId']) {
        this.projectId = params['projectId'];
        this.taskForm.patchValue({ projectId: this.projectId });
      }
    });

    this.route.params.subscribe(params => {
      this.taskId = params['id'];
      this.isEditMode = !!this.taskId;

      if (this.isEditMode) {
        // Obtener projectId de query params
        this.route.queryParams.subscribe(qParams => {
          if (qParams['projectId']) {
            this.projectId = qParams['projectId'];
            this.loadTask();
          }
        });
      }
    });
  }

  loadTask(): void {
    if (!this.projectId || !this.taskId) return;

    this.loading = true;
    this.projectService.getTasks(this.projectId).subscribe({
      next: (tasks) => {
        const task = tasks.find(t => t.id === this.taskId);
        if (task) {
          this.taskForm.patchValue({
            title: task.title,
            description: task.description,
            status: task.status,
            priority: task.priority,
            projectId: task.projectId,
            assignedToId: task.assignedToId || null,
            dueDate: task.dueDate ? new Date(task.dueDate) : null,
            estimatedHours: task.estimatedHours,
            tags: task.tags ? task.tags.join(', ') : ''
          });
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar tarea:', error);
        this.error = 'Error al cargar tarea';
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      this.loading = true;
      this.error = null;

      const formValue = this.taskForm.value;
      
      // Formatear fecha para el backend (YYYY-MM-DD)
      let dueDate: string | undefined = undefined;
      if (formValue.dueDate) {
        const date = formValue.dueDate instanceof Date ? formValue.dueDate : new Date(formValue.dueDate);
        dueDate = date.toISOString().split('T')[0]; // Formato YYYY-MM-DD
      }
      
      const taskData: Partial<Task> = {
        title: formValue.title,
        description: formValue.description || '',
        status: formValue.status,
        priority: formValue.priority,
        projectId: formValue.projectId,
        assignedToId: formValue.assignedToId || undefined,
        dueDate: dueDate as any, // El backend espera LocalDate (string en formato YYYY-MM-DD)
        estimatedHours: formValue.estimatedHours || undefined,
        tags: formValue.tags ? formValue.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag.length > 0) : []
      };

      // Obtener nombre del usuario asignado
      if (taskData.assignedToId) {
        const user = this.users.find(u => u.id === taskData.assignedToId);
        if (user) {
          taskData.assignedToName = `${user.firstName} ${user.lastName}`;
        }
      } else {
        // Si no hay usuario asignado, asegurar que assignedToName sea null
        taskData.assignedToName = undefined;
      }

      const projectId = taskData.projectId!;

      if (this.isEditMode) {
        this.projectService.updateTask(projectId, this.taskId, taskData).subscribe({
          next: () => {
            this.loading = false;
            this.snackBar.open('Tarea actualizada exitosamente', 'Cerrar', {
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'top'
            });
            this.router.navigate(['/tasks']);
          },
          error: (error) => {
            this.loading = false;
            console.error('Error al actualizar tarea:', error);
            this.error = this.getErrorMessage(error);
            this.snackBar.open(this.error || 'Error al actualizar tarea', 'Cerrar', {
              duration: 5000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            });
          }
        });
      } else {
        this.projectService.createTask(projectId, taskData).subscribe({
          next: () => {
            this.loading = false;
            this.snackBar.open('Tarea creada exitosamente', 'Cerrar', {
              duration: 3000,
              horizontalPosition: 'end',
              verticalPosition: 'top'
            });
            this.router.navigate(['/tasks']);
          },
          error: (error) => {
            this.loading = false;
            console.error('Error al crear tarea:', error);
            this.error = this.getErrorMessage(error);
            this.snackBar.open(this.error || 'Error al crear tarea', 'Cerrar', {
              duration: 5000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            });
          }
        });
      }
    } else {
      // Marcar todos los campos como touched para mostrar los errores
      Object.keys(this.taskForm.controls).forEach(key => {
        this.taskForm.get(key)?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/tasks']);
  }

  getErrorMessage(error: any): string {
    if (error.error && error.error.message) {
      return error.error.message;
    } else if (error.error && error.error.error) {
      return error.error.error;
    } else if (error.message) {
      return error.message;
    }
    return 'Error al procesar la solicitud';
  }

  getUserName(userId: string | undefined): string {
    if (!userId) return '';
    const user = this.users.find(u => u.id === userId);
    return user ? `${user.firstName} ${user.lastName}` : '';
  }
}
