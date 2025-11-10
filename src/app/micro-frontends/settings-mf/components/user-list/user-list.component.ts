import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../../shared/models/user.model';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  users: User[] = [];
  loading = false;
  error: string | null = null;
  displayedColumns: string[] = ['name', 'email', 'roles', 'enabled', 'createdAt', 'actions'];

  constructor(
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = null;

    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al cargar usuarios:', error);
        this.error = 'Error al cargar usuarios. Por favor, intenta de nuevo.';
        this.loading = false;

        if (error.status === 403) {
          this.error = 'No tienes permisos para ver la lista de usuarios.';
        } else if (error.status === 0) {
          this.error = 'No se pudo conectar con el servidor. Por favor, verifica tu conexión.';
        }
      }
    });
  }

  getFullName(user: User): string {
    return `${user.firstName} ${user.lastName}`;
  }

  getRolesDisplay(roles: string[]): string {
    return roles.join(', ');
  }

  onEditUser(user: User): void {
    // TODO: Implementar edición de usuario
    console.log('Editar usuario:', user);
  }

  onAssignRole(user: User): void {
    // TODO: Implementar asignación de rol
    console.log('Asignar rol a usuario:', user);
  }

  onToggleEnabled(user: User): void {
    // TODO: Implementar habilitar/deshabilitar usuario
    console.log('Cambiar estado de usuario:', user);
  }

  refreshUsers(): void {
    this.loadUsers();
  }
}

