import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';
import { Project, ProjectStatus } from '../../../../shared/models/project.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Store } from '@ngrx/store';
import { AppState } from '../../../../store/app.state';
import { loadProjects } from '../../../../store/project/project.actions';

@Component({
  selector: 'app-project-list',
  templateUrl: './project-list.component.html',
  styleUrls: ['./project-list.component.scss']
})
export class ProjectListComponent implements OnInit {
  projects: Project[] = [];
  filteredProjects: Project[] = [];
  loading = false;
  error: string | null = null;
  displayedColumns: string[] = ['name', 'status', 'owner', 'startDate', 'endDate', 'actions'];
  
  // Filtros
  selectedStatus: string = 'all';
  searchTerm: string = '';
  
  statusOptions = Object.values(ProjectStatus);

  constructor(
    private projectService: ProjectService,
    private router: Router,
    private snackBar: MatSnackBar,
    private store: Store<AppState>
  ) {}

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading = true;
    this.error = null;

    this.projectService.getProjects().subscribe({
      next: (projects) => {
        this.projects = projects;
        this.applyFilters();
        this.loading = false;
        // También actualizar el store
        this.store.dispatch(loadProjects());
      },
      error: (error) => {
        console.error('Error al cargar proyectos:', error);
        this.error = 'Error al cargar proyectos';
        this.loading = false;
        this.snackBar.open('Error al cargar proyectos', 'Cerrar', {
          duration: 5000,
          horizontalPosition: 'end',
          verticalPosition: 'top',
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.projects];

    // Filtro por estado
    if (this.selectedStatus !== 'all') {
      filtered = filtered.filter(project => project.status === this.selectedStatus);
    }

    // Filtro por búsqueda
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const search = this.searchTerm.toLowerCase().trim();
      filtered = filtered.filter(project => 
        project.name.toLowerCase().includes(search) ||
        project.description.toLowerCase().includes(search) ||
        project.ownerName.toLowerCase().includes(search)
      );
    }

    this.filteredProjects = filtered;
  }

  onStatusFilterChange(): void {
    this.applyFilters();
  }

  onSearchChange(): void {
    this.applyFilters();
  }

  clearFilters(): void {
    this.selectedStatus = 'all';
    this.searchTerm = '';
    this.applyFilters();
  }

  onViewProject(id: string): void {
    this.router.navigate(['/projects', id]);
  }

  onEditProject(id: string): void {
    this.router.navigate(['/projects', id, 'edit']);
  }

  onDeleteProject(project: Project): void {
    if (confirm(`¿Estás seguro de eliminar el proyecto "${project.name}"? Esta acción no se puede deshacer.`)) {
      this.projectService.deleteProject(project.id).subscribe({
        next: () => {
          this.snackBar.open('Proyecto eliminado exitosamente', 'Cerrar', {
            duration: 3000,
            horizontalPosition: 'end',
            verticalPosition: 'top'
          });
          this.loadProjects();
        },
        error: (error) => {
          console.error('Error al eliminar proyecto:', error);
          this.snackBar.open('Error al eliminar proyecto', 'Cerrar', {
            duration: 5000,
            horizontalPosition: 'end',
            verticalPosition: 'top',
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  onCreateProject(): void {
    this.router.navigate(['/projects/new']);
  }

  refreshProjects(): void {
    this.loadProjects();
  }

  getStatusColor(status: ProjectStatus): string {
    const colors: { [key: string]: string } = {
      'PLANNING': '#ffc107',
      'IN_PROGRESS': '#2196f3',
      'ON_HOLD': '#ff9800',
      'COMPLETED': '#4caf50',
      'CANCELLED': '#f44336'
    };
    return colors[status] || '#9e9e9e';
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

