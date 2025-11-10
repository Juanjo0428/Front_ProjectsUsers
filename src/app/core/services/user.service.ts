import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../../shared/models/user.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class UserService extends ApiService {
  constructor(http: HttpClient) {
    super(http);
    // Usar API Gateway para usuarios
    this.baseUrl = environment.apiGatewayUrl;
  }

  getUsers(page: number = 0, size: number = 20): Observable<User[]> {
    // El endpoint es /api/users porque el API Gateway tiene una ruta específica para /api/users/**
    // que enruta al auth-service donde el UserController tiene @RequestMapping("/users")
    return this.get<User[]>(`/api/users?page=${page}&size=${size}`);
  }

  getUserById(id: string): Observable<User> {
    return this.get<User>(`/api/users/${id}`);
  }

  updateUser(id: string, user: Partial<User>): Observable<User> {
    return this.put<User>(`/api/users/${id}`, user);
  }

  assignRole(userId: string, role: string): Observable<void> {
    return this.post<void>(`/api/users/${userId}/roles`, { role });
  }

  removeRole(userId: string, roleName: string): Observable<void> {
    return this.delete<void>(`/api/users/${userId}/roles/${roleName}`);
  }

  createUser(userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
  }): Observable<any> {
    // Usar el endpoint de registro, pero sin hacer login automático
    // El backend siempre devuelve un AuthResponse, pero solo necesitamos el usuario
    return this.post<any>(`/api/auth/register`, userData);
  }
}

