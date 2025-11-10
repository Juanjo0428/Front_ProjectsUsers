import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, map } from 'rxjs';
import { AppState } from '../../store/app.state';
import { User, Role } from '../../shared/models/user.model';

export enum Permission {
  // Proyectos
  PROJECT_CREATE = 'project:create',
  PROJECT_READ = 'project:read',
  PROJECT_UPDATE = 'project:update',
  PROJECT_DELETE = 'project:delete',
  
  // Tareas
  TASK_CREATE = 'task:create',
  TASK_READ = 'task:read',
  TASK_UPDATE = 'task:update',
  TASK_DELETE = 'task:delete',
  TASK_ASSIGN = 'task:assign',
  
  // Usuarios
  USER_CREATE = 'user:create',
  USER_READ = 'user:read',
  USER_UPDATE = 'user:update',
  USER_DELETE = 'user:delete',
  
  // Analytics
  ANALYTICS_READ = 'analytics:read',
  ANALYTICS_EXPORT = 'analytics:export',
  
  // Administración
  ADMIN_ALL = 'admin:all',
  ADMIN_ROLES = 'admin:roles',
  ADMIN_SETTINGS = 'admin:settings'
}

export enum UserRole {
  ADMIN = 'ADMIN',
  PROJECT_MANAGER = 'PROJECT_MANAGER',
  TEAM_LEAD = 'TEAM_LEAD',
  DEVELOPER = 'DEVELOPER',
  VIEWER = 'VIEWER'
}

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private rolePermissions: Record<UserRole, Permission[]> = {
    [UserRole.ADMIN]: [
      Permission.ADMIN_ALL,
      Permission.PROJECT_CREATE,
      Permission.PROJECT_READ,
      Permission.PROJECT_UPDATE,
      Permission.PROJECT_DELETE,
      Permission.TASK_CREATE,
      Permission.TASK_READ,
      Permission.TASK_UPDATE,
      Permission.TASK_DELETE,
      Permission.TASK_ASSIGN,
      Permission.USER_CREATE,
      Permission.USER_READ,
      Permission.USER_UPDATE,
      Permission.USER_DELETE,
      Permission.ANALYTICS_READ,
      Permission.ANALYTICS_EXPORT
    ],
    [UserRole.PROJECT_MANAGER]: [
      Permission.PROJECT_CREATE,
      Permission.PROJECT_READ,
      Permission.PROJECT_UPDATE,
      Permission.TASK_CREATE,
      Permission.TASK_READ,
      Permission.TASK_UPDATE,
      Permission.TASK_DELETE,
      Permission.TASK_ASSIGN,
      Permission.USER_READ,
      Permission.ANALYTICS_READ
    ],
    [UserRole.TEAM_LEAD]: [
      Permission.PROJECT_READ,
      Permission.TASK_CREATE,
      Permission.TASK_READ,
      Permission.TASK_UPDATE,
      Permission.TASK_ASSIGN,
      Permission.USER_READ
    ],
    [UserRole.DEVELOPER]: [
      Permission.PROJECT_READ,
      Permission.TASK_READ,
      Permission.TASK_UPDATE
    ],
    [UserRole.VIEWER]: [
      Permission.PROJECT_READ,
      Permission.TASK_READ,
      Permission.ANALYTICS_READ
    ]
  };

  constructor(private store: Store<AppState>) {}

  getCurrentUser$(): Observable<User | null> {
    return this.store.select(state => state.auth.user);
  }

  getUserRoles$(): Observable<string[]> {
    return this.getCurrentUser$().pipe(
      map(user => user?.roles || [])
    );
  }

  hasPermission$(permission: Permission): Observable<boolean> {
    return this.getCurrentUser$().pipe(
      map(user => {
        if (!user || !user.roles || user.roles.length === 0) {
          return false;
        }

        // Si tiene rol ADMIN, tiene todos los permisos
        if (user.roles.includes(UserRole.ADMIN)) {
          return true;
        }

        // Verificar permisos por roles
        const userRoles = user.roles as UserRole[];
        return userRoles.some(role => {
          const permissions = this.rolePermissions[role] || [];
          return permissions.includes(permission) || permissions.includes(Permission.ADMIN_ALL);
        });
      })
    );
  }

  hasAnyPermission$(permissions: Permission[]): Observable<boolean> {
    return this.getCurrentUser$().pipe(
      map(user => {
        if (!user || !user.roles || user.roles.length === 0) {
          return false;
        }

        if (user.roles.includes(UserRole.ADMIN)) {
          return true;
        }

        const userRoles = user.roles as UserRole[];
        return userRoles.some(role => {
          const rolePermissions = this.rolePermissions[role] || [];
          return permissions.some(permission => 
            rolePermissions.includes(permission) || rolePermissions.includes(Permission.ADMIN_ALL)
          );
        });
      })
    );
  }

  hasRole$(role: UserRole): Observable<boolean> {
    return this.getUserRoles$().pipe(
      map(roles => roles.includes(role))
    );
  }

  hasAnyRole$(rolesToCheck: UserRole[]): Observable<boolean> {
    return this.getUserRoles$().pipe(
      map(roles => rolesToCheck.some(role => roles.includes(role)))
    );
  }

  getPermissionsForRole(role: UserRole): Permission[] {
    return this.rolePermissions[role] || [];
  }
}

