import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';
import { AppState } from '../../../../store/app.state';
import { ProjectService } from '../../services/project.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Project, ProjectStatus } from '../../../../shared/models/project.model';
import { User } from '../../../../shared/models/user.model';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-project-form',
  templateUrl: './project-form.component.html',
  styleUrls: ['./project-form.component.scss']
})
export class ProjectFormComponent implements OnInit {
  projectForm: FormGroup;
  isEditMode = false;
  projectId: string = '';
  statusOptions = Object.values(ProjectStatus);
  loading = false;
  error: string | null = null;
  
  currentUser$: Observable<User | null>;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private store: Store<AppState>,
    private projectService: ProjectService,
    private authService: AuthService,
    private snackBar: MatSnackBar
  ) {
    // Usar AuthService que ya maneja localStorage y el store
    this.currentUser$ = this.authService.getCurrentUser();
    
    this.projectForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(200)]],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
      status: [ProjectStatus.PLANNING, [Validators.required]],
      startDate: [new Date(), [Validators.required]],
      endDate: [null]
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.projectId = params['id'];
      this.isEditMode = !!this.projectId && this.route.snapshot.url.some(segment => segment.path === 'edit');

      if (this.isEditMode) {
        this.loadProject();
      }
    });
  }

  loadProject(): void {
    if (!this.projectId) return;

    this.loading = true;
    this.error = null;

    this.projectService.getProject(this.projectId).subscribe({
      next: (project) => {
        this.projectForm.patchValue({
          name: project.name,
          description: project.description,
          status: project.status,
          startDate: project.startDate ? new Date(project.startDate) : new Date(),
          endDate: project.endDate ? new Date(project.endDate) : null
        });
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar proyecto:', error);
        this.error = 'Error al cargar proyecto';
        this.loading = false;
        this.snackBar.open('Error al cargar proyecto', 'Cerrar', {
          duration: 5000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  onSubmit(): void {
    if (this.projectForm.valid) {
      this.loading = true;
      this.error = null;

      // Obtener usuario actual - primero intentar del observable, si no está disponible, obtenerlo directamente del localStorage
      this.currentUser$.pipe(
        take(1)
      ).subscribe({
        next: (user) => {
          // Si el usuario no está en el observable, intentar obtenerlo directamente del localStorage
          let currentUser = user;
          if (!currentUser) {
            try {
              const userStr = localStorage.getItem('tcc_user');
              if (userStr) {
                currentUser = JSON.parse(userStr);
              }
            } catch (error) {
              console.error('Error al obtener usuario del localStorage:', error);
            }
          }

          if (!currentUser) {
            this.error = 'No se pudo obtener la información del usuario. Por favor, inicia sesión nuevamente.';
            this.loading = false;
            this.snackBar.open('Error: No se pudo obtener la información del usuario. Por favor, inicia sesión nuevamente.', 'Cerrar', {
              duration: 5000,
              horizontalPosition: 'end',
              verticalPosition: 'top',
              panelClass: ['error-snackbar']
            });
            // Redirigir al login si no hay usuario
            this.router.navigate(['/auth/login']);
            return;
          }

          const formValue = this.projectForm.value;
          
          // Formatear fechas para el backend (YYYY-MM-DD)
          let startDate: string;
          if (formValue.startDate instanceof Date) {
            startDate = formValue.startDate.toISOString().split('T')[0];
          } else {
            startDate = new Date(formValue.startDate).toISOString().split('T')[0];
          }

          let endDate: string | undefined = undefined;
          if (formValue.endDate) {
            if (formValue.endDate instanceof Date) {
              endDate = formValue.endDate.toISOString().split('T')[0];
            } else {
              endDate = new Date(formValue.endDate).toISOString().split('T')[0];
            }
          }

          const projectData: Partial<Project> = {
            name: formValue.name,
            description: formValue.description,
            status: formValue.status,
            startDate: startDate as any, // El backend espera LocalDate (string en formato YYYY-MM-DD)
            endDate: endDate as any, // El backend espera LocalDate (string en formato YYYY-MM-DD)
            ownerId: currentUser.id,
            ownerName: `${currentUser.firstName} ${currentUser.lastName}`
          };

          if (this.isEditMode) {
            this.projectService.updateProject(this.projectId, projectData).subscribe({
              next: () => {
                this.loading = false;
                this.snackBar.open('Proyecto actualizado exitosamente', 'Cerrar', {
                  duration: 3000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top'
                });
                this.router.navigate(['/projects']);
              },
              error: (error) => {
                this.loading = false;
                console.error('Error al actualizar proyecto:', error);
                this.error = this.getErrorMessage(error);
                this.snackBar.open(this.error || 'Error al actualizar proyecto', 'Cerrar', {
                  duration: 5000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar']
                });
              }
            });
          } else {
            this.projectService.createProject(projectData).subscribe({
              next: () => {
                this.loading = false;
                this.snackBar.open('Proyecto creado exitosamente', 'Cerrar', {
                  duration: 3000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top'
                });
                this.router.navigate(['/projects']);
              },
              error: (error) => {
                this.loading = false;
                console.error('Error al crear proyecto:', error);
                this.error = this.getErrorMessage(error);
                this.snackBar.open(this.error || 'Error al crear proyecto', 'Cerrar', {
                  duration: 5000,
                  horizontalPosition: 'end',
                  verticalPosition: 'top',
                  panelClass: ['error-snackbar']
                });
              }
            });
          }
        },
        error: (error) => {
          this.loading = false;
          this.error = error.message || 'No se pudo obtener la información del usuario';
          this.snackBar.open(this.error || 'Error desconocido', 'Cerrar', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
        }
      });
    } else {
      // Marcar todos los campos como touched para mostrar los errores
      Object.keys(this.projectForm.controls).forEach(key => {
        this.projectForm.get(key)?.markAsTouched();
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/projects']);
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

  getStatusLabel(status: ProjectStatus): string {
    const labels: { [key: string]: string } = {
      'PLANNING': 'Planificación',
      'IN_PROGRESS': 'En Progreso',
      'ON_HOLD': 'En Pausa',
      'COMPLETED': 'Completado',
      'CANCELLED': 'Cancelado'
    };
    return labels[status] || status;
  }
}
