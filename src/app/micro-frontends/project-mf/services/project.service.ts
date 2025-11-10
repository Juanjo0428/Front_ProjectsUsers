import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Project } from '../../../shared/models/project.model';
import { Task } from '../../../shared/models/task.model';
import { ApiService } from '../../../core/services/api.service';

@Injectable({
  providedIn: 'root'
})
export class ProjectService extends ApiService {
  constructor(http: HttpClient) {
    super(http);
    // Usar API Gateway para proyectos
    this.baseUrl = environment.apiGatewayUrl;
  }

  getProjects(): Observable<Project[]> {
    return this.get<Project[]>('/api/projects');
  }

  getProject(id: string): Observable<Project> {
    return this.get<Project>(`/api/projects/${id}`);
  }

  createProject(project: Partial<Project>): Observable<Project> {
    return this.post<Project>('/api/projects', project);
  }

  updateProject(id: string, project: Partial<Project>): Observable<Project> {
    return this.put<Project>(`/api/projects/${id}`, project);
  }

  deleteProject(id: string): Observable<void> {
    return this.delete<void>(`/api/projects/${id}`);
  }

  getTasks(projectId: string): Observable<Task[]> {
    return this.get<Task[]>(`/api/projects/${projectId}/tasks`);
  }

  createTask(projectId: string, task: Partial<Task>): Observable<Task> {
    return this.post<Task>(`/api/projects/${projectId}/tasks`, task);
  }

  updateTask(projectId: string, taskId: string, task: Partial<Task>): Observable<Task> {
    return this.put<Task>(`/api/projects/${projectId}/tasks/${taskId}`, task);
  }

  deleteTask(projectId: string, taskId: string): Observable<void> {
    return this.delete<void>(`/api/projects/${projectId}/tasks/${taskId}`);
  }
}

